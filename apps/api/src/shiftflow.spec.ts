import { ForbiddenException } from '@nestjs/common';
import { validate } from 'class-validator';
import { AuditService, AvailabilityDto, ScopeService, ShiftDto } from './shiftflow.module.js';
import { SupabaseService } from './supabase.service.js';

describe('ShiftFlow authorization and DTO rules', () => {
  const db = { list: vi.fn(), query: vi.fn() };

  beforeEach(() => vi.clearAllMocks());

  it('refuses a restaurant outside the user scope', async () => {
    db.list.mockResolvedValue([]);
    const scope = new ScopeService(db as unknown as SupabaseService);

    await expect(scope.assert({ id: 'user-1', role: 'ADMIN' }, 'restaurant-b'))
      .rejects.toBeInstanceOf(ForbiddenException);
    expect(db.list).toHaveBeenCalledWith('user_restaurants', expect.objectContaining({
      user_id: 'eq.user-1',
      restaurant_id: 'eq.restaurant-b',
    }));
  });

  it('autorise le périmètre global du SUPER_ADMIN', async () => {
    const scope = new ScopeService(db as unknown as SupabaseService);
    await expect(scope.assert({ id: 'root', role: 'SUPER_ADMIN' }, 'anywhere')).resolves.toBeUndefined();
    expect(db.list).not.toHaveBeenCalled();
  });

  it('écrit un audit complet sans exposer de logique dans les contrôleurs', async () => {
    const audit = new AuditService(db as unknown as SupabaseService);
    await audit.write('actor-1', 'SHIFT_UPDATED', 'shift', 'shift-1', 'restaurant-1', { status: 'DRAFT' }, { status: 'PUBLISHED' });

    expect(db.query).toHaveBeenCalledWith('audit_logs', {
      method: 'POST',
      body: expect.objectContaining({
        actor_id: 'actor-1',
        action: 'SHIFT_UPDATED',
        resource_type: 'shift',
        resource_id: 'shift-1',
        restaurant_id: 'restaurant-1',
        before_data: { status: 'DRAFT' },
        after_data: { status: 'PUBLISHED' },
      }),
    });
  });

  it('valide strictement les dates/heures et les UUID de disponibilité', async () => {
    const dto = Object.assign(new AvailabilityDto(), {
      restaurantId: 'not-an-uuid', date: 'tomorrow', startTime: '17:00', endTime: '09:00', unknown: true,
    });
    const errors = await validate(dto);
    expect(errors.map((error) => error.property)).toEqual(expect.arrayContaining(['restaurantId', 'date']));
  });

  it('valide les champs structurants d’un shift', async () => {
    const dto = Object.assign(new ShiftDto(), {
      restaurantId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', date: '2026-12-10', startTime: '09:00', endTime: '17:00', breakMinutes: -1,
    });
    const errors = await validate(dto);
    expect(errors.map((error) => error.property)).toContain('breakMinutes');
  });
});
