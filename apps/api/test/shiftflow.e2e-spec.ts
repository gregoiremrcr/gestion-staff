import { Test } from '@nestjs/testing';
import { INestApplication, NotFoundException } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import bcrypt from 'bcrypt';
import { AppModule, SupabaseService } from '../src/app.module.js';

process.env.JWT_SECRET = 'shiftflow-e2e-secret';
process.env.SUPABASE_URL = 'https://shiftflow-e2e.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'shiftflow-e2e-key';

const ids = {
  restaurantA: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  restaurantB: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  admin: '11111111-1111-1111-1111-111111111111',
  manager: '22222222-2222-2222-2222-222222222222',
  staff: '33333333-3333-3333-3333-333333333333',
  shift: '44444444-4444-4444-4444-444444444444',
  availability: '55555555-5555-5555-5555-555555555555',
  position: '66666666-6666-6666-6666-666666666666',
  publication: '77777777-7777-7777-7777-777777777777',
  audit: '88888888-8888-8888-8888-888888888888',
  notification: '99999999-9999-9999-9999-999999999999',
};

const users = {
  admin: { id: ids.admin, name: 'Admin', email: 'admin@shiftflow.test', role: 'ADMIN', active: true },
  manager: { id: ids.manager, name: 'Manager', email: 'manager@shiftflow.test', role: 'MANAGER', active: true },
  staff: { id: ids.staff, name: 'Staff', email: 'staff@shiftflow.test', role: 'STAFF', active: true },
};

describe('ShiftFlow API routes (e2e)', () => {
  let app: INestApplication<App>;
  let db: { one: ReturnType<typeof vi.fn>; list: ReturnType<typeof vi.fn>; query: ReturnType<typeof vi.fn>; signInWithPassword: ReturnType<typeof vi.fn> };
  let passwordHash: string;

  beforeEach(async () => {
    passwordHash = await bcrypt.hash('Password123!', 4);
    db = {
      one: vi.fn(async (table: string, query: Record<string, string>) => {
        if (table === 'users') {
          if (query.id?.includes(ids.admin)) return { ...users.admin, password_hash: passwordHash };
          if (query.id?.includes(ids.manager)) return { ...users.manager, password_hash: passwordHash };
          if (query.id?.includes(ids.staff)) return { ...users.staff, password_hash: passwordHash };
          if (query.email?.includes('manager')) return { ...users.manager, password_hash: passwordHash };
          if (query.email?.includes('staff')) return { ...users.staff, password_hash: passwordHash };
          return { ...users.admin, password_hash: passwordHash };
        }
        if (table === 'shifts') return { id: ids.shift, restaurant_id: ids.restaurantA, employee_id: ids.staff, status: 'DRAFT', start_time: '09:00', end_time: '17:00' };
        if (table === 'availability') return { id: ids.availability, user_id: ids.staff, restaurant_id: ids.restaurantA };
        if (table === 'audit_logs') return { id: ids.audit, restaurant_id: ids.restaurantA, action: 'SHIFT_CREATED' };
        if (table === 'restaurants') return { id: ids.restaurantA, name: 'Restaurant A', code: 'A', active: true };
        throw new NotFoundException();
      }),
      list: vi.fn(async (table: string, query: Record<string, string> = {}) => {
        if (table === 'user_restaurants' && query.restaurant_id?.includes(ids.restaurantB)) return [];
        if (table === 'user_restaurants') return [{ user_id: ids.admin, restaurant_id: ids.restaurantA, active: true }, { user_id: ids.manager, restaurant_id: ids.restaurantA, active: true }, { user_id: ids.staff, restaurant_id: ids.restaurantA, active: true }];
        if (table === 'restaurants') return [{ id: ids.restaurantA, name: 'Restaurant A' }, { id: ids.restaurantB, name: 'Restaurant B' }];
        if (table === 'shifts') return [{ id: ids.shift, restaurant_id: ids.restaurantA, employee_id: ids.staff, status: 'DRAFT' }];
        if (table === 'notifications') return [{ id: ids.notification, recipient_id: ids.staff, read_at: null }];
        if (table === 'audit_logs') return [{ id: ids.audit, restaurant_id: ids.restaurantA, action: 'SHIFT_CREATED' }];
        return [];
      }),
      query: vi.fn(async (table: string) => {
        if (table === 'schedule_publications') return [{ id: ids.publication, restaurant_id: ids.restaurantA }];
        if (table === 'users') return [{ ...users.staff, must_change_password: true }];
        if (table === 'shifts') return [{ id: ids.shift, restaurant_id: ids.restaurantA, employee_id: ids.staff, status: 'PUBLISHED' }];
        if (table === 'notifications') return [{ id: ids.notification }];
        if (table === 'audit_logs') return [{ id: ids.audit }];
        return [{ id: ids.position, restaurant_id: ids.restaurantA, name: 'Cuisine' }];
      }),
      signInWithPassword: vi.fn(),
    };
    const module = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(SupabaseService).useValue(db).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => app.close());

  async function token(email = users.admin.email) {
    const response = await request(app.getHttpServer()).post('/api/auth/login').send({ email, password: 'Password123!' }).expect(201);
    return response.body.accessToken as string;
  }

  it('protège toutes les routes métier sans JWT', async () => {
    const routes = [
      ['get', '/api/users'], ['get', '/api/restaurants'], ['get', '/api/positions'], ['get', '/api/availability/me'],
      ['get', '/api/shifts'], ['get', '/api/shifts/my'], ['post', '/api/shifts'], ['post', '/api/schedules/publish'],
      ['get', '/api/notifications'], ['get', '/api/notifications/unread-count'], ['get', '/api/audit-logs'],
    ] as const;
    for (const [method, path] of routes) await request(app.getHttpServer())[method](path).expect(401);
  });

  it('couvre les routes utilisateurs et interdit les privilèges excessifs', async () => {
    const admin = await token();
    await request(app.getHttpServer()).get('/api/users/me').set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).get('/api/users?page=1&limit=10').set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).get(`/api/users/${ids.staff}`).set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).post('/api/users').set('Authorization', `Bearer ${admin}`).send({ name: 'New Staff', email: 'new@shiftflow.test', role: 'STAFF' }).expect(201);
    await request(app.getHttpServer()).patch(`/api/users/${ids.staff}/status`).set('Authorization', `Bearer ${admin}`).send({ active: false }).expect(200);
    await request(app.getHttpServer()).patch(`/api/users/${ids.staff}/role`).set('Authorization', `Bearer ${admin}`).send({ role: 'MANAGER' }).expect(200);
    const manager = await token(users.manager.email);
    await request(app.getHttpServer()).post('/api/users').set('Authorization', `Bearer ${manager}`).send({ name: 'Forbidden', email: 'forbidden@test', role: 'STAFF' }).expect(403);
    await request(app.getHttpServer()).patch(`/api/users/${ids.staff}/role`).set('Authorization', `Bearer ${admin}`).send({ role: 'SUPER_ADMIN' }).expect(403);
  });

  it('couvre restaurants et postes avec contrôle de périmètre', async () => {
    const admin = await token();
    await request(app.getHttpServer()).get('/api/restaurants').set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).get(`/api/restaurants/${ids.restaurantA}`).set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).patch(`/api/restaurants/${ids.restaurantA}`).set('Authorization', `Bearer ${admin}`).send({ name: 'Restaurant A+' }).expect(200);
    await request(app.getHttpServer()).get(`/api/restaurants/${ids.restaurantB}`).set('Authorization', `Bearer ${admin}`).expect(403);
    const superAdmin = await token();
    db.one.mockResolvedValueOnce({ id: ids.admin, name: 'Super', email: users.admin.email, role: 'SUPER_ADMIN', active: true, password_hash: passwordHash });
    await request(app.getHttpServer()).post('/api/restaurants').set('Authorization', `Bearer ${superAdmin}`).send({ name: 'Restaurant C', code: 'C' }).expect(201);
    await request(app.getHttpServer()).get(`/api/positions?restaurantId=${ids.restaurantA}`).set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).post('/api/positions').set('Authorization', `Bearer ${admin}`).send({ restaurantId: ids.restaurantA, name: 'Cuisine' }).expect(201);
    await request(app.getHttpServer()).patch(`/api/positions/${ids.position}/status`).set('Authorization', `Bearer ${admin}`).send({ active: false }).expect(200);
  });

  it('couvre disponibilités, shifts, archivage et publication', async () => {
    const admin = await token();
    const availability = { restaurantId: ids.restaurantA, date: '2026-12-10', startTime: '09:00', endTime: '17:00' };
    await request(app.getHttpServer()).get('/api/availability/me').set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).get(`/api/availability?restaurantId=${ids.restaurantA}`).set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).post('/api/availability').set('Authorization', `Bearer ${admin}`).send(availability).expect(201);
    await request(app.getHttpServer()).delete(`/api/availability/${ids.availability}`).set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).get('/api/shifts').set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).get('/api/shifts/my').set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).get(`/api/shifts/${ids.shift}`).set('Authorization', `Bearer ${admin}`).expect(200);
    await request(app.getHttpServer()).post('/api/shifts').set('Authorization', `Bearer ${admin}`).send({ restaurantId: ids.restaurantA, date: '2026-12-10', startTime: '09:00', endTime: '17:00' }).expect(201);
    await request(app.getHttpServer()).patch(`/api/shifts/${ids.shift}`).set('Authorization', `Bearer ${admin}`).send({ endTime: '18:00' }).expect(200);
    await request(app.getHttpServer()).post(`/api/shifts/${ids.shift}/archive`).set('Authorization', `Bearer ${admin}`).expect(201);
    await request(app.getHttpServer()).post('/api/schedules/publish').set('Authorization', `Bearer ${admin}`).send({ restaurantId: ids.restaurantA, from: '2026-12-08', to: '2026-12-14' }).expect(201);
    await request(app.getHttpServer()).get(`/api/schedules/publications?restaurantId=${ids.restaurantA}`).set('Authorization', `Bearer ${admin}`).expect(200);
  });

  it('couvre notifications, audit et filtrage STAFF', async () => {
    const staff = await token(users.staff.email);
    await request(app.getHttpServer()).get('/api/notifications?page=1&limit=10').set('Authorization', `Bearer ${staff}`).expect(200);
    await request(app.getHttpServer()).get('/api/notifications/unread-count').set('Authorization', `Bearer ${staff}`).expect(200);
    await request(app.getHttpServer()).patch(`/api/notifications/${ids.notification}/read`).set('Authorization', `Bearer ${staff}`).expect(200);
    await request(app.getHttpServer()).patch('/api/notifications/read-all').set('Authorization', `Bearer ${staff}`).expect(200);
    await request(app.getHttpServer()).get('/api/audit-logs').set('Authorization', `Bearer ${staff}`).expect(403);
    await request(app.getHttpServer()).get('/api/shifts?status=DRAFT').set('Authorization', `Bearer ${staff}`).expect(200);
    await request(app.getHttpServer()).post('/api/shifts').set('Authorization', `Bearer ${staff}`).send({ restaurantId: ids.restaurantA, date: '2026-12-10', startTime: '09:00', endTime: '17:00' }).expect(403);
  });
});
