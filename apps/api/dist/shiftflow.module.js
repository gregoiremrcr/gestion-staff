var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, Patch, Post, Query, Request, Injectable, Module, SetMetadata, } from '@nestjs/common';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, IsString, IsUUID, Min, } from 'class-validator';
import { SupabaseService } from './supabase.service.js';
var Role;
(function (Role) {
    Role["ADMIN"] = "ADMIN";
    Role["MANAGER"] = "MANAGER";
    Role["STAFF"] = "STAFF";
    Role["SUPER_ADMIN"] = "SUPER_ADMIN";
})(Role || (Role = {}));
const Roles = (...roles) => SetMetadata('roles', roles);
const safe = (u) => {
    const { password_hash: _password, ...result } = u;
    return result;
};
let AuditService = class AuditService {
    db;
    constructor(db) {
        this.db = db;
    }
    async write(actorId, action, resourceType, resourceId, restaurantId, before, after) {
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
};
AuditService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [SupabaseService])
], AuditService);
export { AuditService };
let ScopeService = class ScopeService {
    db;
    constructor(db) {
        this.db = db;
    }
    async assert(user, restaurantId) {
        if (user.role === Role.SUPER_ADMIN)
            return;
        const memberships = await this.db.list('user_restaurants', {
            user_id: `eq.${user.id}`,
            restaurant_id: `eq.${restaurantId}`,
            active: 'eq.true',
        });
        if (!memberships.length)
            throw new ForbiddenException('Restaurant hors périmètre');
    }
    async ids(user) {
        if (user.role === Role.SUPER_ADMIN)
            return undefined;
        const rows = await this.db.list('user_restaurants', {
            user_id: `eq.${user.id}`,
            active: 'eq.true',
            select: 'restaurant_id',
        });
        return rows.map((r) => String(r.restaurant_id));
    }
};
ScopeService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [SupabaseService])
], ScopeService);
export { ScopeService };
export class RestaurantDto {
    name;
    code;
    address;
    timezone;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], RestaurantDto.prototype, "name", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], RestaurantDto.prototype, "code", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], RestaurantDto.prototype, "address", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], RestaurantDto.prototype, "timezone", void 0);
export class PositionDto {
    restaurantId;
    name;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], PositionDto.prototype, "restaurantId", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], PositionDto.prototype, "name", void 0);
export class AvailabilityDto {
    restaurantId;
    date;
    startTime;
    endTime;
    status;
    note;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], AvailabilityDto.prototype, "restaurantId", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], AvailabilityDto.prototype, "date", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], AvailabilityDto.prototype, "startTime", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], AvailabilityDto.prototype, "endTime", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], AvailabilityDto.prototype, "status", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], AvailabilityDto.prototype, "note", void 0);
export class ShiftDto {
    restaurantId;
    employeeId;
    positionId;
    date;
    startTime;
    endTime;
    breakMinutes;
    breakStartTime;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], ShiftDto.prototype, "restaurantId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], ShiftDto.prototype, "employeeId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], ShiftDto.prototype, "positionId", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], ShiftDto.prototype, "date", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], ShiftDto.prototype, "startTime", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], ShiftDto.prototype, "endTime", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], ShiftDto.prototype, "breakMinutes", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], ShiftDto.prototype, "breakStartTime", void 0);
export class UserCreateDto {
    name;
    email;
    role;
    active;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], UserCreateDto.prototype, "name", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], UserCreateDto.prototype, "email", void 0);
__decorate([
    IsEnum(Role),
    __metadata("design:type", String)
], UserCreateDto.prototype, "role", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UserCreateDto.prototype, "active", void 0);
let UsersController = class UsersController {
    db;
    scope;
    audit;
    constructor(db, scope, audit) {
        this.db = db;
        this.scope = scope;
        this.audit = audit;
    }
    me(r) {
        return safe(r.user);
    }
    async list(r, restaurantId, page = '1', limit = '25', search) {
        const n = Math.min(Math.max(Number(limit) || 25, 1), 100), p = Math.max(Number(page) || 1, 1), ids = restaurantId ? [restaurantId] : await this.scope.ids(r.user);
        if (restaurantId)
            await this.scope.assert(r.user, restaurantId);
        const q = {
            select: 'id,name,email,role,active,must_change_password,created_at',
            order: 'name.asc',
            limit: String(n),
            offset: String((p - 1) * n),
        };
        if (search)
            q.or = `(name.ilike.*${search}*,email.ilike.*${search}*)`;
        const rows = await this.db.list('users', q);
        if (!ids || r.user.role === Role.SUPER_ADMIN)
            return rows.map(safe);
        const memberships = await this.db.list('user_restaurants', {
            restaurant_id: `in.(${ids.join(',')})`,
            active: 'eq.true',
            select: 'user_id',
        });
        const allowed = new Set(memberships.map((m) => String(m.user_id)));
        return rows.filter((u) => allowed.has(String(u.id))).map(safe);
    }
    async get(id, r) {
        const u = await this.db.one('users', { id: `eq.${id}` });
        if (r.user.role === Role.STAFF && id !== r.user.id)
            throw new ForbiddenException();
        return safe(u);
    }
    async create(d, r) {
        if (r.user.role === Role.ADMIN && d.role === Role.SUPER_ADMIN)
            throw new ForbiddenException();
        const rows = await this.db.query('users', {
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
    async status(id, d, r) {
        const before = await this.db.one('users', { id: `eq.${id}` });
        const rows = await this.db.query('users', {
            method: 'PATCH',
            query: { id: `eq.${id}` },
            body: {
                active: d.active,
                disabled_at: d.active ? null : new Date().toISOString(),
            },
        });
        await this.audit.write(r.user.id, d.active ? 'USER_ACTIVATED' : 'USER_DISABLED', 'user', id, undefined, before, rows[0]);
        return safe(rows[0]);
    }
    async role(id, d, r) {
        if (r.user.role === Role.ADMIN && d.role === Role.SUPER_ADMIN)
            throw new ForbiddenException();
        const before = await this.db.one('users', { id: `eq.${id}` });
        const rows = await this.db.query('users', {
            method: 'PATCH',
            query: { id: `eq.${id}` },
            body: { role: d.role },
        });
        await this.audit.write(r.user.id, 'USER_ROLE_CHANGED', 'user', id, undefined, before, rows[0]);
        return safe(rows[0]);
    }
};
__decorate([
    Get('me'),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "me", null);
__decorate([
    Get(),
    __param(0, Request()),
    __param(1, Query('restaurantId')),
    __param(2, Query('page')),
    __param(3, Query('limit')),
    __param(4, Query('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object, Object, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "list", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "get", null);
__decorate([
    Post(),
    Roles(Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [UserCreateDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "create", null);
__decorate([
    Patch(':id/status'),
    Roles(Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "status", null);
__decorate([
    Patch(':id/role'),
    Roles(Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "role", null);
UsersController = __decorate([
    Controller('users'),
    __metadata("design:paramtypes", [SupabaseService,
        ScopeService,
        AuditService])
], UsersController);
export { UsersController };
let RestaurantsController = class RestaurantsController {
    db;
    scope;
    audit;
    constructor(db, scope, audit) {
        this.db = db;
        this.scope = scope;
        this.audit = audit;
    }
    async list(r) {
        const ids = await this.scope.ids(r.user);
        const rows = await this.db.list('restaurants', {
            active: 'eq.true',
            order: 'name.asc',
        });
        return ids ? rows.filter((x) => ids.includes(String(x.id))) : rows;
    }
    async get(id, r) {
        await this.scope.assert(r.user, id);
        return this.db.one('restaurants', { id: `eq.${id}`, active: 'eq.true' });
    }
    async create(d, r) {
        const rows = await this.db.query('restaurants', {
            method: 'POST',
            body: d,
        });
        await this.audit.write(r.user.id, 'RESTAURANT_CREATED', 'restaurant', rows[0]?.id);
        return rows[0];
    }
    async update(id, d, r) {
        await this.scope.assert(r.user, id);
        const before = await this.db.one('restaurants', { id: `eq.${id}` });
        const rows = await this.db.query('restaurants', {
            method: 'PATCH',
            query: { id: `eq.${id}` },
            body: d,
        });
        await this.audit.write(r.user.id, 'RESTAURANT_UPDATED', 'restaurant', id, id, before, rows[0]);
        return rows[0];
    }
};
__decorate([
    Get(),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RestaurantsController.prototype, "list", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RestaurantsController.prototype, "get", null);
__decorate([
    Post(),
    Roles(Role.SUPER_ADMIN),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RestaurantDto, Object]),
    __metadata("design:returntype", Promise)
], RestaurantsController.prototype, "create", null);
__decorate([
    Patch(':id'),
    Roles(Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], RestaurantsController.prototype, "update", null);
RestaurantsController = __decorate([
    Controller('restaurants'),
    __metadata("design:paramtypes", [SupabaseService,
        ScopeService,
        AuditService])
], RestaurantsController);
export { RestaurantsController };
let PositionsController = class PositionsController {
    db;
    scope;
    constructor(db, scope) {
        this.db = db;
        this.scope = scope;
    }
    async list(r, restaurantId) {
        if (restaurantId)
            await this.scope.assert(r.user, restaurantId);
        return this.db.list('positions', {
            ...(restaurantId ? { restaurant_id: `eq.${restaurantId}` } : {}),
            active: 'eq.true',
            order: 'name.asc',
        });
    }
    async create(d, r) {
        await this.scope.assert(r.user, d.restaurantId);
        return this.db.query('positions', {
            method: 'POST',
            body: { restaurant_id: d.restaurantId, name: d.name },
        });
    }
    status(id, d) {
        return this.db.query('positions', {
            method: 'PATCH',
            query: { id: `eq.${id}` },
            body: { active: d.active },
        });
    }
};
__decorate([
    Get(),
    __param(0, Request()),
    __param(1, Query('restaurantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PositionsController.prototype, "list", null);
__decorate([
    Post(),
    Roles(Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PositionDto, Object]),
    __metadata("design:returntype", Promise)
], PositionsController.prototype, "create", null);
__decorate([
    Patch(':id/status'),
    Roles(Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Param('id')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PositionsController.prototype, "status", null);
PositionsController = __decorate([
    Controller('positions'),
    __metadata("design:paramtypes", [SupabaseService,
        ScopeService])
], PositionsController);
export { PositionsController };
let AvailabilityController = class AvailabilityController {
    db;
    scope;
    constructor(db, scope) {
        this.db = db;
        this.scope = scope;
    }
    me(r, from, to) {
        return this.listRows(r.user.id, r.user, from, to);
    }
    async list(r, userId, restaurantId, from, to) {
        if (restaurantId)
            await this.scope.assert(r.user, restaurantId);
        if (r.user.role === Role.STAFF && userId && userId !== r.user.id)
            throw new ForbiddenException();
        return this.listRows(userId, r.user, from, to, restaurantId);
    }
    listRows(userId, user, from, to, restaurantId) {
        const q = {};
        if (userId)
            q.user_id = `eq.${userId}`;
        if (restaurantId)
            q.restaurant_id = `eq.${restaurantId}`;
        if (from)
            q.availability_date = `gte.${from}`;
        if (to)
            q.availability_date = `lte.${to}`;
        return this.db.list('availability', q);
    }
    async create(d, r) {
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
    async remove(id, r) {
        const row = await this.db.one('availability', { id: `eq.${id}` });
        if (row.user_id !== r.user.id && r.user.role === Role.STAFF)
            throw new ForbiddenException();
        return this.db.query('availability', {
            method: 'DELETE',
            query: { id: `eq.${id}` },
        });
    }
};
__decorate([
    Get('me'),
    __param(0, Request()),
    __param(1, Query('from')),
    __param(2, Query('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], AvailabilityController.prototype, "me", null);
__decorate([
    Get(),
    __param(0, Request()),
    __param(1, Query('userId')),
    __param(2, Query('restaurantId')),
    __param(3, Query('from')),
    __param(4, Query('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "list", null);
__decorate([
    Post(),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [AvailabilityDto, Object]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "create", null);
__decorate([
    Delete(':id'),
    __param(0, Param('id')),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AvailabilityController.prototype, "remove", null);
AvailabilityController = __decorate([
    Controller('availability'),
    __metadata("design:paramtypes", [SupabaseService,
        ScopeService])
], AvailabilityController);
export { AvailabilityController };
let ShiftsController = class ShiftsController {
    db;
    scope;
    audit;
    constructor(db, scope, audit) {
        this.db = db;
        this.scope = scope;
        this.audit = audit;
    }
    my(r, from, to, status) {
        return this.rows(r.user, {
            employee_id: `eq.${r.user.id}`,
            ...(from ? { shift_date: `gte.${from}` } : {}),
            ...(to ? { shift_date: `lte.${to}` } : {}),
            ...(status ? { status: `eq.${status}` } : {}),
            status: status ? `eq.${status}` : 'eq.PUBLISHED',
        });
    }
    async list(r, restaurantId, from, to, status, page = '1', limit = '25') {
        if (restaurantId)
            await this.scope.assert(r.user, restaurantId);
        const n = Math.min(Math.max(Number(limit) || 25, 1), 100), q = {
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
    rows(user, q) {
        return this.db.list('shifts', q);
    }
    async get(id, r) {
        const s = await this.db.one('shifts', { id: `eq.${id}` });
        if (r.user.role === Role.STAFF &&
            (s.employee_id !== r.user.id || s.status !== 'PUBLISHED'))
            throw new NotFoundException();
        await this.scope.assert(r.user, s.restaurant_id);
        return s;
    }
    async create(d, r) {
        await this.scope.assert(r.user, d.restaurantId);
        const rows = await this.db.query('shifts', {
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
        await this.audit.write(r.user.id, 'SHIFT_CREATED', 'shift', rows[0]?.id, d.restaurantId);
        return rows[0];
    }
    async update(id, d, r) {
        const before = await this.get(id, r);
        const rows = await this.db.query('shifts', {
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
        await this.audit.write(r.user.id, 'SHIFT_UPDATED', 'shift', id, before.restaurant_id, before, rows[0]);
        return rows[0];
    }
    async archive(id, r) {
        const before = await this.get(id, r);
        const rows = await this.db.query('shifts', {
            method: 'PATCH',
            query: { id: `eq.${id}` },
            body: {
                status: 'ARCHIVED',
                archived_at: new Date().toISOString(),
                updated_by: r.user.id,
            },
        });
        await this.audit.write(r.user.id, 'SHIFT_ARCHIVED', 'shift', id, before.restaurant_id, before, rows[0]);
        return rows[0];
    }
};
__decorate([
    Get('my'),
    __param(0, Request()),
    __param(1, Query('from')),
    __param(2, Query('to')),
    __param(3, Query('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], ShiftsController.prototype, "my", null);
__decorate([
    Get(),
    __param(0, Request()),
    __param(1, Query('restaurantId')),
    __param(2, Query('from')),
    __param(3, Query('to')),
    __param(4, Query('status')),
    __param(5, Query('page')),
    __param(6, Query('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], ShiftsController.prototype, "list", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ShiftsController.prototype, "get", null);
__decorate([
    Post(),
    Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ShiftDto, Object]),
    __metadata("design:returntype", Promise)
], ShiftsController.prototype, "create", null);
__decorate([
    Patch(':id'),
    Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ShiftsController.prototype, "update", null);
__decorate([
    Post(':id/archive'),
    Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Param('id')),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ShiftsController.prototype, "archive", null);
ShiftsController = __decorate([
    Controller('shifts'),
    __metadata("design:paramtypes", [SupabaseService,
        ScopeService,
        AuditService])
], ShiftsController);
export { ShiftsController };
let SchedulesController = class SchedulesController {
    db;
    scope;
    audit;
    constructor(db, scope, audit) {
        this.db = db;
        this.scope = scope;
        this.audit = audit;
    }
    async publish(d, r) {
        await this.scope.assert(r.user, d.restaurantId);
        const shifts = await this.db.list('shifts', {
            restaurant_id: `eq.${d.restaurantId}`,
            and: `(shift_date.gte.${d.from},shift_date.lte.${d.to})`,
            status: 'eq.DRAFT',
        });
        await this.db.query('shifts', {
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
        const pub = (await this.db.query('schedule_publications', {
            method: 'POST',
            body: {
                restaurant_id: d.restaurantId,
                period_start: d.from,
                period_end: d.to,
                published_by: r.user.id,
                shift_count: shifts.length,
                employee_count: new Set(shifts.map((s) => s.employee_id).filter(Boolean)).size,
            },
        }))[0];
        for (const employeeId of new Set(shifts.map((s) => s.employee_id).filter(Boolean)))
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
        await this.audit.write(r.user.id, 'SCHEDULE_PUBLISHED', 'schedule_publication', pub?.id, d.restaurantId);
        return pub;
    }
    async list(r, restaurantId) {
        if (restaurantId)
            await this.scope.assert(r.user, restaurantId);
        return this.db.list('schedule_publications', restaurantId
            ? { restaurant_id: `eq.${restaurantId}`, order: 'created_at.desc' }
            : { order: 'created_at.desc', limit: '100' });
    }
};
__decorate([
    Post('publish'),
    Roles(Role.MANAGER, Role.ADMIN, Role.SUPER_ADMIN),
    __param(0, Body()),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SchedulesController.prototype, "publish", null);
__decorate([
    Get('publications'),
    __param(0, Request()),
    __param(1, Query('restaurantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SchedulesController.prototype, "list", null);
SchedulesController = __decorate([
    Controller('schedules'),
    __metadata("design:paramtypes", [SupabaseService,
        ScopeService,
        AuditService])
], SchedulesController);
export { SchedulesController };
let NotificationsController = class NotificationsController {
    db;
    constructor(db) {
        this.db = db;
    }
    list(r, unreadOnly, page = '1', limit = '25') {
        const n = Math.min(Math.max(Number(limit) || 25, 1), 100);
        return this.db.list('notifications', {
            recipient_id: `eq.${r.user.id}`,
            ...(unreadOnly === 'true' ? { read_at: 'is.null' } : {}),
            order: 'created_at.desc',
            limit: String(n),
            offset: String((Math.max(Number(page) || 1, 1) - 1) * n),
        });
    }
    async count(r) {
        return {
            count: (await this.db.list('notifications', {
                recipient_id: `eq.${r.user.id}`,
                read_at: 'is.null',
            })).length,
        };
    }
    read(id, r) {
        return this.db.query('notifications', {
            method: 'PATCH',
            query: { id: `eq.${id}`, recipient_id: `eq.${r.user.id}` },
            body: { read_at: new Date().toISOString() },
        });
    }
    all(r) {
        return this.db.query('notifications', {
            method: 'PATCH',
            query: { recipient_id: `eq.${r.user.id}`, read_at: 'is.null' },
            body: { read_at: new Date().toISOString() },
        });
    }
};
__decorate([
    Get(),
    __param(0, Request()),
    __param(1, Query('unreadOnly')),
    __param(2, Query('page')),
    __param(3, Query('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object, Object]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "list", null);
__decorate([
    Get('unread-count'),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "count", null);
__decorate([
    Patch(':id/read'),
    __param(0, Param('id')),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "read", null);
__decorate([
    Patch('read-all'),
    __param(0, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "all", null);
NotificationsController = __decorate([
    Controller('notifications'),
    __metadata("design:paramtypes", [SupabaseService])
], NotificationsController);
export { NotificationsController };
let AuditLogsController = class AuditLogsController {
    db;
    scope;
    constructor(db, scope) {
        this.db = db;
        this.scope = scope;
    }
    async list(r, restaurantId, page = '1', limit = '25') {
        if (r.user.role !== Role.ADMIN && r.user.role !== Role.SUPER_ADMIN)
            throw new ForbiddenException();
        if (restaurantId)
            await this.scope.assert(r.user, restaurantId);
        const n = Math.min(Math.max(Number(limit) || 25, 1), 100);
        return this.db.list('audit_logs', {
            ...(restaurantId ? { restaurant_id: `eq.${restaurantId}` } : {}),
            limit: String(n),
            offset: String((Math.max(Number(page) || 1, 1) - 1) * n),
            order: 'created_at.desc',
        });
    }
    async get(id, r) {
        const row = await this.db.one('audit_logs', { id: `eq.${id}` });
        if (row.restaurant_id)
            await this.scope.assert(r.user, row.restaurant_id);
        return row;
    }
};
__decorate([
    Get(),
    __param(0, Request()),
    __param(1, Query('restaurantId')),
    __param(2, Query('page')),
    __param(3, Query('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object, Object]),
    __metadata("design:returntype", Promise)
], AuditLogsController.prototype, "list", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __param(1, Request()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuditLogsController.prototype, "get", null);
AuditLogsController = __decorate([
    Controller('audit-logs'),
    __metadata("design:paramtypes", [SupabaseService,
        ScopeService])
], AuditLogsController);
export { AuditLogsController };
let ShiftFlowModule = class ShiftFlowModule {
};
ShiftFlowModule = __decorate([
    Module({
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
], ShiftFlowModule);
export { ShiftFlowModule };
//# sourceMappingURL=shiftflow.module.js.map