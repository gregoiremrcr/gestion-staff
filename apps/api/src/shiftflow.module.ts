import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Request,
  Injectable,
  Module,
  SetMetadata,
} from '@nestjs/common';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { SupabaseService } from './supabase.service.js';

enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  STAFF = 'STAFF',
  SUPER_ADMIN = 'SUPER_ADMIN',
}
const Roles = (...roles: Role[]) => SetMetadata('roles', roles);

type Row = Record<string, any>;
type Req = { user: Row; ip?: string; headers?: Record<string, string> };
const safe = (u: Row) => {
  const { password_hash: _password, ...result } = u;
  return result;
};

@Injectable()
export class AuditService {
  constructor(private readonly db: SupabaseService) {}
  async write(
    actorId: string | undefined,
    action: string,
    resourceType: string,
    resourceId?: string,
    restaurantId?: string,
    before?: Row,
    after?: Row,
  ) {
    await this.db.query('audit_logs', {
      method: 'POST',
      body: {
        actor_id: actorId ?? null,
        action,
        resource_type: resourceType,
        resource_id: resourceId ?? null,
        restaurant_id: restaurantId ?? null,
        before_data: before ?? null,
        after_data: after ?? null,
      },
    });
  }
}

@Injectable()
export class ScopeService {
  constructor(private readonly db: SupabaseService) {}
  async assert(user: Row, restaurantId: string) {
    if (user.role === Role.SUPER_ADMIN) return;
    const memberships = await this.db.list('user_restaurants', {
      user_id: `eq.${user.id}`,
      restaurant_id: `eq.${restaurantId}`,
      active: 'eq.true',
    });
    if (!memberships.length)
      throw new ForbiddenException('Restaurant hors périmètre');
  }
  async ids(user: Row) {
    if (user.role === Role.SUPER_ADMIN) return undefined;
    const rows = await this.db.list<Row>('user_restaurants', {
      user_id: `eq.${user.id}`,
      active: 'eq.true',
      select: 'restaurant_id',
    });
    return rows.map((r) => String(r.restaurant_id));
  }
}

export class RestaurantDto {
  @IsString() name!: string;
  @IsString() code!: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() timezone?: string;
}
export class PositionDto {
  @IsUUID() restaurantId!: string;
  @IsString() name!: string;
}
export class AvailabilityDto {
  @IsUUID() restaurantId!: string;
  @IsDateString() date!: string;
  @IsString() startTime!: string;
  @IsString() endTime!: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() note?: string;
}
export class ShiftDto {
  @IsUUID() restaurantId!: string;
  @IsOptional() @IsUUID() employeeId?: string;
  @IsOptional() @IsUUID() positionId?: string;
  @IsDateString() date!: string;
  @IsString() startTime!: string;
  @IsString() endTime!: string;
  @IsOptional() @IsInt() @Min(0) breakMinutes?: number;
  @IsOptional() @IsString() breakStartTime?: string;
}
export class UserCreateDto {
  @IsString() name!: string;
  @IsString() email!: string;
  @IsEnum(Role) role!: Role;
  @IsOptional() @IsBoolean() active?: boolean;
}

@Controller('users')
export class UsersController {
  constructor(
    private db: SupabaseService,
    private scope: ScopeService,
    private audit: AuditService,
  ) {}
  @Get('me') me(@Request() r: Req) {
    return safe(r.user);
  }
  @Get() async list(
    @Request() r: Req,
    @Query('restaurantId') restaurantId?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '25',
    @Query('search') search?: string,
  ) {
    const n = Math.min(Math.max(Number(limit) || 25, 1), 100),
      p = Math.max(Number(page) || 1, 1),
      ids = restaurantId ? [restaurantId] : await this.scope.ids(r.user);
    if (restaurantId) await this.scope.assert(r.user, restaurantId);
    const q: Record<string, string> = {
      select: 'id,name,email,role,active,must_change_password,created_at',
      order: 'name.asc',
      limit: String(n),
      offset: String((p - 1) * n),
    };
    if (search) q.or = `(name.ilike.*${search}*,email.ilike.*${search}*)`;
    const rows = await this.db.list<Row>('users', q);
    if (!ids || r.user.role === Role.SUPER_ADMIN) return rows.map(safe);
    const memberships = await this.db.list<Row>('user_restaurants', {
      restaurant_id: `in.(${ids.join(',')})`,
      active: 'eq.true',
      select: 'user_id',
    });
    const allowed = new Set(memberships.map((m) => String(m.user_id)));
    return rows.filter((u) => allowed.has(String(u.id))).map(safe);
  }
  @Get(':id') async get(@Param('id') id: string, @Request() r: Req) {
    const u = await this.db.one<Row>('users', { id: `eq.${id}` });
    if (r.user.role === Role.STAFF && id !== r.user.id)
      throw new ForbiddenException();
    return safe(u);
  }
  @Post() @Roles(Role.ADMIN, Role.SUPER_ADMIN) async create(
    @Body() d: UserCreateDto,
    @Request() r: Req,
  ) {
    if (r.user.role === Role.ADMIN && d.role === Role.SUPER_ADMIN)
      throw new ForbiddenException();
    const rows = await this.db.query<Row>('users', {
      method: 'POST',
      body: {
        name: d.name,
        email: d.email,
        role: d.role,
        active: d.active ?? true,
        must_change_password: true,
        password_hash: '$invitation$',
      },
    });
    const u = rows[0];
    await this.audit.write(r.user.id, 'USER_CREATED', 'user', u?.id);
    return safe(u);
  }
  @Patch(':id/status') @Roles(Role.ADMIN, Role.SUPER_ADMIN) async status(
    @Param('id') id: string,
    @Body() d: { active: boolean },
    @Request() r: Req,
  ) {
    const before = await this.db.one<Row>('users', { id: `eq.${id}` });
    const rows = await this.db.query<Row>('users', {
      method: 'PATCH',
      query: { id: `eq.${id}` },
      body: {
        active: d.active,
        disabled_at: d.active ? null : new Date().toISOString(),
      },
    });
    await this.audit.write(
      r.user.id,
      d.active ? 'USER_ACTIVATED' : 'USER_DISABLED',
      'user',
      id,
      undefined,
      before,
      rows[0],
    );
    return safe(rows[0]);
  }
  @Patch(':id/role') @Roles(Role.ADMIN, Role.SUPER_ADMIN) async role(
    @Param('id') id: string,
    @Body() d: { role: Role },
    @Request() r: Req,
  ) {
    if (r.user.role === Role.ADMIN && d.role === Role.SUPER_ADMIN)
      throw new ForbiddenException();
    const before = await this.db.one<Row>('users', { id: `eq.${id}` });
    const rows = await this.db.query<Row>('users', {
      method: 'PATCH',
      query: { id: `eq.${id}` },
      body: { role: d.role },
    });
    await this.audit.write(
      r.user.id,
      'USER_ROLE_CHANGED',
      'user',
      id,
      undefined,
      before,
      rows[0],
    );
    return safe(rows[0]);
  }
}

@Controller('restaurants')
export class RestaurantsController {
  constructor(
    private db: SupabaseService,
    private scope: ScopeService,
    private audit: AuditService,
  ) {}
  @Get() async list(@Request() r: Req) {
    const ids = await this.scope.ids(r.user);
    const rows = await this.db.list<Row>('restaurants', {
      active: 'eq.true',
      order: 'name.asc',
    });
    return ids ? rows.filter((x) => ids.includes(String(x.id))) : rows;
  }
  @Get(':id') async get(@Param('id') id: string, @Request() r: Req) {
    await this.scope.assert(r.user, id);
    return this.db.one('restaurants', { id: `eq.${id}`, active: 'eq.true' });
  }
  @Post() @Roles(Role.SUPER_ADMIN) async create(
    @Body() d: RestaurantDto,
    @Request() r: Req,
  ) {
    const rows = await this.db.query<Row>('restaurants', {
      method: 'POST',
      body: d,
    });
    await this.audit.write(
      r.user.id,
      'RESTAURANT_CREATED',
      'restaurant',
      rows[0]?.id,
    );
    return rows[0];
  }
  @Patch(':id') @Roles(Role.ADMIN, Role.SUPER_ADMIN) async update(
    @Param('id') id: string,
    @Body() d: Partial<RestaurantDto>,
    @Request() r: Req,
  ) {
    await this.scope.assert(r.user, id);
    const before = await this.db.one<Row>('restaurants', { id: `eq.${id}` });
    const rows = await this.db.query<Row>('restaurants', {
      method: 'PATCH',
      query: { id: `eq.${id}` },
      body: d,
    });
    await this.audit.write(
      r.user.id,
      'RESTAURANT_UPDATED',
      'restaurant',
      id,
      id,
      before,
      rows[0],
    );
    return rows[0];
  }
}

@Controller('positions')
export class PositionsController {
  constructor(
    private db: SupabaseService,
    private scope: ScopeService,
  ) {}
  @Get() async list(
    @Request() r: Req,
    @Query('restaurantId') restaurantId?: string,
  ) {
    if (restaurantId) await this.scope.assert(r.user, restaurantId);
    return this.db.list('positions', {
      ...(restaurantId ? { restaurant_id: `eq.${restaurantId}` } : {}),
      active: 'eq.true',
      order: 'name.asc',
    });
  }
  @Post() @Roles(Role.ADMIN, Role.SUPER_ADMIN) async create(
    @Body() d: PositionDto,
    @Request() r: Req,
  ) {
    await this.scope.assert(r.user, d.restaurantId);
    return this.db.query('positions', {
      method: 'POST',
      body: { restaurant_id: d.restaurantId, name: d.name },
    });
  }
  @Patch(':id/status') @Roles(Role.ADMIN, Role.SUPER_ADMIN) status(
    @Param('id') id: string,
    @Body() d: { active: boolean },
  ) {
    return this.db.query('positions', {
      method: 'PATCH',
      query: { id: `eq.${id}` },
      body: { active: d.active },
    });
  }
}

@Controller('availability')
export class AvailabilityController {
  constructor(
    private db: SupabaseService,
    private scope: ScopeService,
  ) {}
  @Get('me') me(
    @Request() r: Req,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.listRows(r.user.id, r.user, from, to);
  }
  @Get() async list(
    @Request() r: Req,
    @Query('userId') userId?: string,
    @Query('restaurantId') restaurantId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    if (restaurantId) await this.scope.assert(r.user, restaurantId);
    if (r.user.role === Role.STAFF && userId && userId !== r.user.id)
      throw new ForbiddenException();
    return this.listRows(userId, r.user, from, to, restaurantId);
  }
  private listRows(
    userId: string | undefined,
    user: Row,
    from?: string,
    to?: string,
    restaurantId?: string,
  ) {
    const q: Record<string, string> = {};
    if (userId) q.user_id = `eq.${userId}`;
    if (restaurantId) q.restaurant_id = `eq.${restaurantId}`;
    if (from) q.availability_date = `gte.${from}`;
    if (to) q.availability_date = `lte.${to}`;
    return this.db.list('availability', q);
  }
  @Post() async create(@Body() d: AvailabilityDto, @Request() r: Req) {
    await this.scope.assert(r.user, d.restaurantId);
    return this.db.query('availability', {
      method: 'POST',
      body: {
        user_id: r.user.id,
        restaurant_id: d.restaurantId,
        availability_date: d.date,
        start_time: d.startTime,
        end_time: d.endTime,
        status: d.status ?? 'AVAILABLE',
        note: d.note,
      },
    });
  }
  @Delete(':id') async remove(@Param('id') id: string, @Request() r: Req) {
    const row = await this.db.one<Row>('availability', { id: `eq.${id}` });
    if (row.user_id !== r.user.id && r.user.role === Role.STAFF)
      throw new ForbiddenException();
    return this.db.query('availability', {
      method: 'DELETE',
      query: { id: `eq.${id}` },
    });
  }
}

@Controller('shifts')
export class ShiftsController {
  constructor(
    private db: SupabaseService,
    private scope: ScopeService,
    private audit: AuditService,
  ) {}
  @Get('my') my(
    @Request() r: Req,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('status') status?: string,
  ) {
    return this.rows(r.user, {
      employee_id: `eq.${r.user.id}`,
      ...(from ? { shift_date: `gte.${from}` } : {}),
      ...(to ? { shift_date: `lte.${to}` } : {}),
      ...(status ? { status: `eq.${status}` } : {}),
      status: status ? `eq.${status}` : 'eq.PUBLISHED',
    });
  }
  @Get() async list(
    @Request() r: Req,
    @Query('restaurantId') restaurantId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '25',
  ) {
    if (restaurantId) await this.scope.assert(r.user, restaurantId);
    const n = Math.min(Math.max(Number(limit) || 25, 1), 100),
      q: Record<string, string> = {
        ...(restaurantId ? { restaurant_id: `eq.${restaurantId}` } : {}),
        ...(from ? { shift_date: `gte.${from}` } : {}),
        ...(to ? { shift_date: `lte.${to}` } : {}),
        ...(status ? { status: `eq.${status}` } : {}),
        limit: String(n),
        offset: String((Math.max(Number(page) || 1, 1) - 1) * n),
        order: 'shift_date.asc,start_time.asc',
      };
    if (r.user.role === Role.STAFF) {
      q.employee_id = `eq.${r.user.id}`;
      q.status = 'eq.PUBLISHED';
    }
    return this.db.list('shifts', q);
  }
  private rows(user: Row, q: Record<string, string>) {
    return this.db.list('shifts', q);
  }
  @Get(':id') async get(@Param('id') id: string, @Request() r: Req) {
    const s = await this.db.one<Row>('shifts', { id: `eq.${id}` });
    if (
      r.user.role === Role.STAFF &&
      (s.employee_id !== r.user.id || s.status !== 'PUBLISHED')
    )
      throw new NotFoundException();
    await this.scope.assert(r.user, s.restaurant_id);
    return s;
  }
  @Post() @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN) async create(
    @Body() d: ShiftDto,
    @Request() r: Req,
  ) {
    await this.scope.assert(r.user, d.restaurantId);
    const rows = await this.db.query<Row>('shifts', {
      method: 'POST',
      body: {
        restaurant_id: d.restaurantId,
        employee_id: d.employeeId ?? null,
        position_id: d.positionId ?? null,
        shift_date: d.date,
        start_time: d.startTime,
        end_time: d.endTime,
        break_minutes: d.breakMinutes ?? 0,
        break_start_time: d.breakStartTime ?? null,
        status: 'DRAFT',
        created_by: r.user.id,
        updated_by: r.user.id,
      },
    });
    await this.audit.write(
      r.user.id,
      'SHIFT_CREATED',
      'shift',
      rows[0]?.id,
      d.restaurantId,
    );
    return rows[0];
  }
  @Patch(':id') @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN) async update(
    @Param('id') id: string,
    @Body() d: Partial<ShiftDto>,
    @Request() r: Req,
  ) {
    const before = await this.get(id, r);
    const rows = await this.db.query<Row>('shifts', {
      method: 'PATCH',
      query: { id: `eq.${id}`, status: 'neq.ARCHIVED' },
      body: {
        ...(d.restaurantId ? { restaurant_id: d.restaurantId } : {}),
        ...(d.employeeId !== undefined ? { employee_id: d.employeeId } : {}),
        ...(d.date ? { shift_date: d.date } : {}),
        ...(d.startTime ? { start_time: d.startTime } : {}),
        ...(d.endTime ? { end_time: d.endTime } : {}),
        updated_by: r.user.id,
      },
    });
    await this.db.query('shift_change_log', {
      method: 'POST',
      body: {
        shift_id: id,
        actor_id: r.user.id,
        action: 'UPDATED',
        before_data: before,
        after_data: rows[0],
      },
    });
    await this.audit.write(
      r.user.id,
      'SHIFT_UPDATED',
      'shift',
      id,
      before.restaurant_id,
      before,
      rows[0],
    );
    return rows[0];
  }
  @Post(':id/archive')
  @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN)
  async archive(@Param('id') id: string, @Request() r: Req) {
    const before = await this.get(id, r);
    const rows = await this.db.query<Row>('shifts', {
      method: 'PATCH',
      query: { id: `eq.${id}` },
      body: {
        status: 'ARCHIVED',
        archived_at: new Date().toISOString(),
        updated_by: r.user.id,
      },
    });
    await this.audit.write(
      r.user.id,
      'SHIFT_ARCHIVED',
      'shift',
      id,
      before.restaurant_id,
      before,
      rows[0],
    );
    return rows[0];
  }
}

@Controller('schedules')
export class SchedulesController {
  constructor(
    private db: SupabaseService,
    private scope: ScopeService,
    private audit: AuditService,
  ) {}
  @Post('publish')
  @Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN)
  async publish(
    @Body() d: { restaurantId: string; from: string; to: string },
    @Request() r: Req,
  ) {
    await this.scope.assert(r.user, d.restaurantId);
    const shifts = await this.db.list<Row>('shifts', {
      restaurant_id: `eq.${d.restaurantId}`,
      and: `(shift_date.gte.${d.from},shift_date.lte.${d.to})`,
      status: 'eq.DRAFT',
    });
    await this.db.query<Row>('shifts', {
      method: 'PATCH',
      query: {
        restaurant_id: `eq.${d.restaurantId}`,
        and: `(shift_date.gte.${d.from},shift_date.lte.${d.to})`,
        status: 'eq.DRAFT',
      },
      body: {
        status: 'PUBLISHED',
        published_by: r.user.id,
        published_at: new Date().toISOString(),
      },
    });
    const pub = (
      await this.db.query<Row>('schedule_publications', {
        method: 'POST',
        body: {
          restaurant_id: d.restaurantId,
          period_start: d.from,
          period_end: d.to,
          published_by: r.user.id,
          shift_count: shifts.length,
          employee_count: new Set(
            shifts.map((s) => s.employee_id).filter(Boolean),
          ).size,
        },
      })
    )[0];
    for (const employeeId of new Set(
      shifts.map((s) => s.employee_id).filter(Boolean),
    ))
      await this.db.query('notifications', {
        method: 'POST',
        body: {
          recipient_id: employeeId,
          restaurant_id: d.restaurantId,
          type: 'SCHEDULE_PUBLISHED',
          title: 'Planning publié',
          body: 'Votre planning a été publié.',
          resource_type: 'schedule_publication',
          resource_id: pub?.id,
        },
      });
    await this.audit.write(
      r.user.id,
      'SCHEDULE_PUBLISHED',
      'schedule_publication',
      pub?.id,
      d.restaurantId,
    );
    return pub;
  }
  @Get('publications') async list(
    @Request() r: Req,
    @Query('restaurantId') restaurantId?: string,
  ) {
    if (restaurantId) await this.scope.assert(r.user, restaurantId);
    return this.db.list(
      'schedule_publications',
      restaurantId
        ? { restaurant_id: `eq.${restaurantId}`, order: 'created_at.desc' }
        : { order: 'created_at.desc', limit: '100' },
    );
  }
}

@Controller('notifications')
export class NotificationsController {
  constructor(private db: SupabaseService) {}
  @Get() list(
    @Request() r: Req,
    @Query('unreadOnly') unreadOnly?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '25',
  ) {
    const n = Math.min(Math.max(Number(limit) || 25, 1), 100);
    return this.db.list('notifications', {
      recipient_id: `eq.${r.user.id}`,
      ...(unreadOnly === 'true' ? { read_at: 'is.null' } : {}),
      order: 'created_at.desc',
      limit: String(n),
      offset: String((Math.max(Number(page) || 1, 1) - 1) * n),
    });
  }
  @Get('unread-count') async count(@Request() r: Req) {
    return {
      count: (
        await this.db.list('notifications', {
          recipient_id: `eq.${r.user.id}`,
          read_at: 'is.null',
        })
      ).length,
    };
  }
  @Patch(':id/read') read(@Param('id') id: string, @Request() r: Req) {
    return this.db.query('notifications', {
      method: 'PATCH',
      query: { id: `eq.${id}`, recipient_id: `eq.${r.user.id}` },
      body: { read_at: new Date().toISOString() },
    });
  }
  @Patch('read-all') all(@Request() r: Req) {
    return this.db.query('notifications', {
      method: 'PATCH',
      query: { recipient_id: `eq.${r.user.id}`, read_at: 'is.null' },
      body: { read_at: new Date().toISOString() },
    });
  }
}

@Controller('audit-logs')
export class AuditLogsController {
  constructor(
    private db: SupabaseService,
    private scope: ScopeService,
  ) {}
  @Get() async list(
    @Request() r: Req,
    @Query('restaurantId') restaurantId?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '25',
  ) {
    if (r.user.role !== Role.ADMIN && r.user.role !== Role.SUPER_ADMIN)
      throw new ForbiddenException();
    if (restaurantId) await this.scope.assert(r.user, restaurantId);
    const n = Math.min(Math.max(Number(limit) || 25, 1), 100);
    return this.db.list('audit_logs', {
      ...(restaurantId ? { restaurant_id: `eq.${restaurantId}` } : {}),
      limit: String(n),
      offset: String((Math.max(Number(page) || 1, 1) - 1) * n),
      order: 'created_at.desc',
    });
  }
  @Get(':id') async get(@Param('id') id: string, @Request() r: Req) {
    const row = await this.db.one<Row>('audit_logs', { id: `eq.${id}` });
    if (row.restaurant_id) await this.scope.assert(r.user, row.restaurant_id);
    return row;
  }
}

@Module({
  controllers: [
    UsersController,
    RestaurantsController,
    PositionsController,
    AvailabilityController,
    ShiftsController,
    SchedulesController,
    NotificationsController,
    AuditLogsController,
  ],
  providers: [SupabaseService, ScopeService, AuditService],
  exports: [ScopeService, AuditService],
})
export class ShiftFlowModule {}
