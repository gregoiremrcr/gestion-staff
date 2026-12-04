import { SupabaseService } from './supabase.service.js';
declare enum Role {
    ADMIN = "ADMIN",
    MANAGER = "MANAGER",
    STAFF = "STAFF",
    SUPER_ADMIN = "SUPER_ADMIN"
}
type Row = Record<string, any>;
type Req = {
    user: Row;
    ip?: string;
    headers?: Record<string, string>;
};
export declare class AuditService {
    private readonly db;
    constructor(db: SupabaseService);
    write(actorId: string | undefined, action: string, resourceType: string, resourceId?: string, restaurantId?: string, before?: Row, after?: Row): Promise<void>;
}
export declare class ScopeService {
    private readonly db;
    constructor(db: SupabaseService);
    assert(user: Row, restaurantId: string): Promise<void>;
    ids(user: Row): Promise<string[] | undefined>;
}
export declare class RestaurantDto {
    name: string;
    code: string;
    address?: string;
    timezone?: string;
}
export declare class PositionDto {
    restaurantId: string;
    name: string;
}
export declare class AvailabilityDto {
    restaurantId: string;
    date: string;
    startTime: string;
    endTime: string;
    status?: string;
    note?: string;
}
export declare class ShiftDto {
    restaurantId: string;
    employeeId?: string;
    positionId?: string;
    date: string;
    startTime: string;
    endTime: string;
    breakMinutes?: number;
    breakStartTime?: string;
}
export declare class UserCreateDto {
    name: string;
    email: string;
    role: Role;
    active?: boolean;
}
export declare class UsersController {
    private db;
    private scope;
    private audit;
    constructor(db: SupabaseService, scope: ScopeService, audit: AuditService);
    me(r: Req): {
        [x: string]: any;
    };
    list(r: Req, restaurantId?: string, page?: string, limit?: string, search?: string): Promise<{
        [x: string]: any;
    }[]>;
    get(id: string, r: Req): Promise<{
        [x: string]: any;
    }>;
    create(d: UserCreateDto, r: Req): Promise<{
        [x: string]: any;
    }>;
    status(id: string, d: {
        active: boolean;
    }, r: Req): Promise<{
        [x: string]: any;
    }>;
    role(id: string, d: {
        role: Role;
    }, r: Req): Promise<{
        [x: string]: any;
    }>;
}
export declare class RestaurantsController {
    private db;
    private scope;
    private audit;
    constructor(db: SupabaseService, scope: ScopeService, audit: AuditService);
    list(r: Req): Promise<Row[]>;
    get(id: string, r: Req): Promise<NonNullable<import("./supabase.service.js").Data>>;
    create(d: RestaurantDto, r: Req): Promise<Row>;
    update(id: string, d: Partial<RestaurantDto>, r: Req): Promise<Row>;
}
export declare class PositionsController {
    private db;
    private scope;
    constructor(db: SupabaseService, scope: ScopeService);
    list(r: Req, restaurantId?: string): Promise<import("./supabase.service.js").Data[]>;
    create(d: PositionDto, r: Req): Promise<import("./supabase.service.js").Data[]>;
    status(id: string, d: {
        active: boolean;
    }): Promise<import("./supabase.service.js").Data[]>;
}
export declare class AvailabilityController {
    private db;
    private scope;
    constructor(db: SupabaseService, scope: ScopeService);
    me(r: Req, from?: string, to?: string): Promise<import("./supabase.service.js").Data[]>;
    list(r: Req, userId?: string, restaurantId?: string, from?: string, to?: string): Promise<import("./supabase.service.js").Data[]>;
    private listRows;
    create(d: AvailabilityDto, r: Req): Promise<import("./supabase.service.js").Data[]>;
    remove(id: string, r: Req): Promise<import("./supabase.service.js").Data[]>;
}
export declare class ShiftsController {
    private db;
    private scope;
    private audit;
    constructor(db: SupabaseService, scope: ScopeService, audit: AuditService);
    my(r: Req, from?: string, to?: string, status?: string): Promise<import("./supabase.service.js").Data[]>;
    list(r: Req, restaurantId?: string, from?: string, to?: string, status?: string, page?: string, limit?: string): Promise<import("./supabase.service.js").Data[]>;
    private rows;
    get(id: string, r: Req): Promise<Row>;
    create(d: ShiftDto, r: Req): Promise<Row>;
    update(id: string, d: Partial<ShiftDto>, r: Req): Promise<Row>;
    archive(id: string, r: Req): Promise<Row>;
}
export declare class SchedulesController {
    private db;
    private scope;
    private audit;
    constructor(db: SupabaseService, scope: ScopeService, audit: AuditService);
    publish(d: {
        restaurantId: string;
        from: string;
        to: string;
    }, r: Req): Promise<Row>;
    list(r: Req, restaurantId?: string): Promise<import("./supabase.service.js").Data[]>;
}
export declare class NotificationsController {
    private db;
    constructor(db: SupabaseService);
    list(r: Req, unreadOnly?: string, page?: string, limit?: string): Promise<import("./supabase.service.js").Data[]>;
    count(r: Req): Promise<{
        count: number;
    }>;
    read(id: string, r: Req): Promise<import("./supabase.service.js").Data[]>;
    all(r: Req): Promise<import("./supabase.service.js").Data[]>;
}
export declare class AuditLogsController {
    private db;
    private scope;
    constructor(db: SupabaseService, scope: ScopeService);
    list(r: Req, restaurantId?: string, page?: string, limit?: string): Promise<import("./supabase.service.js").Data[]>;
    get(id: string, r: Req): Promise<Row>;
}
export declare class ShiftFlowModule {
}
export {};
