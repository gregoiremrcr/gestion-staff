import { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Strategy } from 'passport-jwt';
import { SupabaseService } from './supabase.service.js';
export { SupabaseService } from './supabase.service.js';
export declare enum Role {
    ADMIN = "ADMIN",
    MANAGER = "MANAGER",
    STAFF = "STAFF",
    SUPER_ADMIN = "SUPER_ADMIN"
}
export declare enum OrderStatus {
    PENDING = "PENDING",
    CONFIRMED = "CONFIRMED",
    PREPARING = "PREPARING",
    READY = "READY",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED"
}
type Data = Record<string, any> & {
    id?: string;
};
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class ProductDto {
    name: string;
    description?: string;
    price: number;
    category: string;
    available?: boolean;
}
export declare class CategoryDto {
    name: string;
    description?: string;
    order?: number;
}
export declare class StatusDto {
    status: OrderStatus;
}
export declare class OrderDto {
    productId: string;
    quantity: number;
}
export declare const Roles: (...r: Role[]) => import("@nestjs/common").CustomDecorator<string>;
export declare const Public: () => import("@nestjs/common").CustomDecorator<string>;
export declare class RolesGuard implements CanActivate {
    canActivate(c: ExecutionContext): boolean;
}
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private db;
    constructor(c: ConfigService, db: SupabaseService);
    validate(p: {
        sub: string;
    }): Promise<NonNullable<import("./supabase.service.js").Data>>;
}
declare const JwtAuthGuard_base: import("@nestjs/passport").Type<import("@nestjs/passport").IAuthGuard>;
export declare class JwtAuthGuard extends JwtAuthGuard_base {
    canActivate(c: ExecutionContext): boolean | Promise<boolean>;
}
export declare class AuthController {
    private db;
    private jwt;
    constructor(db: SupabaseService, jwt: JwtService);
    login(d: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string | undefined;
            name: any;
            email: any;
            role: any;
        };
    }>;
    me(r: {
        user: Data;
    }): {
        [x: string]: any;
        id?: string;
    };
}
export declare class ProductsController {
    private db;
    constructor(db: SupabaseService);
    list(): Promise<import("./supabase.service.js").Data[]>;
    create(d: ProductDto): Promise<import("./supabase.service.js").Data[]>;
    update(id: string, d: ProductDto): Promise<import("./supabase.service.js").Data[]>;
    remove(id: string): Promise<import("./supabase.service.js").Data[]>;
}
export declare class CategoriesController {
    private db;
    constructor(db: SupabaseService);
    list(): Promise<import("./supabase.service.js").Data[]>;
    create(d: CategoryDto): Promise<import("./supabase.service.js").Data[]>;
    update(id: string, d: CategoryDto): Promise<import("./supabase.service.js").Data[]>;
    remove(id: string): Promise<import("./supabase.service.js").Data[]>;
}
export declare class OrdersController {
    private db;
    constructor(db: SupabaseService);
    list(): Promise<import("./supabase.service.js").Data[]>;
    get(id: string): Promise<NonNullable<import("./supabase.service.js").Data>>;
    status(id: string, d: StatusDto): Promise<import("./supabase.service.js").Data[]>;
    create(d: OrderDto[], r: {
        user: Data;
    }): Promise<import("./supabase.service.js").Data[]>;
}
export declare class AnalyticsController {
    private db;
    constructor(db: SupabaseService);
    dashboard(): Promise<{
        orders: number;
        revenue: number;
        activeOrders: number;
        byStatus: {
            _id: string;
            count: number;
        }[];
    }>;
}
export declare class HealthController {
    health(): {
        status: string;
        service: string;
        database: string;
    };
    health2(): {
        status: string;
        service: string;
        database: string;
    };
}
export declare class AppModule {
}
