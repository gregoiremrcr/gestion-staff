import {
  Module,
  CanActivate,
  ExecutionContext,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  ServiceUnavailableException,
  ForbiddenException,
  NotFoundException,
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Request,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule, AuthGuard, PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  STAFF = 'STAFF',
}
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}
type Data = Record<string, unknown> & { id?: string };
@Injectable()
export class SupabaseService {
  private url: string;
  private key: string;
  private publishableKey?: string;
  constructor(c: ConfigService) {
    this.url = c.getOrThrow<string>('SUPABASE_URL').replace(/\/$/, '');
    this.key =
      c.get<string>('SUPABASE_SERVICE_ROLE_KEY') ??
      c.getOrThrow<string>('SUPABASE_SECRET_KEY');
    this.publishableKey =
      c.get<string>('SUPABASE_PUBLISHABLE_KEY') ??
      c.get<string>('SUPABASE_ANON_KEY');
  }
  async query<T = Data>(
    table: string,
    o: { method?: string; query?: Record<string, string>; body?: unknown } = {},
  ) {
    const p = new URLSearchParams(o.query);
    const r = await fetch(
      this.url + '/rest/v1/' + table + (p.size ? '?' + p : ''),
      {
        method: o.method ?? 'GET',
        headers: {
          apikey: this.key,
          Authorization: 'Bearer ' + this.key,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: o.body === undefined ? undefined : JSON.stringify(o.body),
      },
    );
    if (!r.ok)
      throw new Error('Supabase ' + r.status + ': ' + (await r.text()));
    if (r.status === 204) return [] as T[];
    return (await r.json()) as T[];
  }
  async list<T = Data>(t: string, q: Record<string, string> = {}) {
    return this.query<T>(t, { query: q });
  }
  async one<T = Data>(t: string, q: Record<string, string>) {
    const rows = await this.list<T>(t, { ...q, limit: '1' });
    if (!rows[0]) throw new NotFoundException('Ressource introuvable');
    return rows[0];
  }
  async signInWithPassword(email: string, password: string) {
    if (!this.publishableKey) return null;
    try {
      const r = await fetch(this.url + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: {
          apikey: this.publishableKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      if (!r.ok) return null;
      return (await r.json()) as {
        user?: { id?: string; email?: string; user_metadata?: Data };
      };
    } catch (error) {
      console.error('[auth] Supabase Auth indisponible', error);
      throw new ServiceUnavailableException('Supabase Auth est indisponible');
    }
  }
}
export class LoginDto {
  @IsEmail() email!: string;
  @IsString() password!: string;
}
export class ProductDto {
  @IsString() name!: string;
  @IsOptional() @IsString() description?: string;
  @IsNumber() @Min(0) price!: number;
  @IsString() category!: string;
  @IsOptional() available?: boolean;
}
export class CategoryDto {
  @IsString() name!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsInt() order?: number;
}
export class StatusDto {
  @IsEnum(OrderStatus) status!: OrderStatus;
}
export class OrderDto {
  @IsString() productId!: string;
  @IsInt() @Min(1) quantity!: number;
}
export const Roles = (...r: Role[]) => SetMetadata('roles', r);
export const Public = () => SetMetadata('public', true);
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(c: ExecutionContext) {
    const roles = Reflect.getMetadata('roles', c.getHandler()) as
      Role[] | undefined;
    if (!roles) return true;
    const u = c.switchToHttp().getRequest().user;
    if (!u || !roles.includes(u.role))
      throw new ForbiddenException('Action non autorisée');
    return true;
  }
}
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    c: ConfigService,
    private db: SupabaseService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: c.getOrThrow<string>('JWT_SECRET'),
    });
  }
  async validate(p: { sub: string }) {
    return this.db.one('users', { id: 'eq.' + p.sub, active: 'eq.true' });
  }
}
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(c: ExecutionContext) {
    if (Reflect.getMetadata('public', c.getHandler())) return true;
    return super.canActivate(c) as boolean | Promise<boolean>;
  }
}
@Controller('auth')
export class AuthController {
  constructor(
    private db: SupabaseService,
    private jwt: JwtService,
  ) {}
  @Public() @Post('login') async login(@Body() d: LoginDto) {
    let u: Data | undefined;
    try {
      u = await this.db.one<Data>('users', {
        email: 'eq.' + d.email,
        active: 'eq.true',
      });
    } catch (error) {
      if (!(error instanceof NotFoundException)) throw error;
    }
    if (u) {
      const passwordHash =
        typeof u.password_hash === 'string' ? u.password_hash : '';
      if (passwordHash.startsWith('$supabase-auth$')) {
        const auth =
          typeof this.db.signInWithPassword === 'function'
            ? await this.db.signInWithPassword(d.email, d.password)
            : null;
        if (auth?.user?.id !== u.id)
          throw new UnauthorizedException('Identifiants invalides');
      } else if (!passwordHash || !(await bcrypt.compare(d.password, passwordHash))) {
        throw new UnauthorizedException('Identifiants invalides');
      }
    } else {
      const auth =
        typeof this.db.signInWithPassword === 'function'
          ? await this.db.signInWithPassword(d.email, d.password)
          : null;
      const authUser = auth?.user;
      if (!authUser?.id) throw new UnauthorizedException('Identifiants invalides');

      const name =
        typeof authUser.user_metadata?.name === 'string'
          ? authUser.user_metadata.name
          : d.email.split('@')[0];
      let created: Data[];
      try {
        created = await this.db.query<Data>('users', {
          method: 'POST',
          body: {
            id: authUser.id,
            name,
            email: authUser.email ?? d.email,
            password_hash: '$supabase-auth$' + randomUUID(),
            role: Role.STAFF,
            active: true,
          },
        });
      } catch (error) {
        console.error('[auth] Création du profil public.users impossible', error);
        throw new ServiceUnavailableException(
          'Le compte Supabase est valide, mais son profil applicatif ne peut pas être créé',
        );
      }
      u = created[0];
      if (!u) throw new UnauthorizedException('Profil utilisateur introuvable');
    }
    return {
      accessToken: await this.jwt.signAsync({ sub: u.id, role: u.role }),
      user: { id: u.id, name: u.name, email: u.email, role: u.role },
    };
  }
  @Get('me') me(@Request() r: { user: Data }) {
    const { password_hash: _, ...safe } = r.user;
    return safe;
  }
}
@Controller('products')
export class ProductsController {
  constructor(private db: SupabaseService) {}
  @Get() list() {
    return this.db.list('products', {
      select: '*,category:categories(id,name)',
      order: 'name.asc',
    });
  }
  @Post() @Roles(Role.ADMIN, Role.MANAGER) create(@Body() d: ProductDto) {
    return this.db.query('products', {
      method: 'POST',
      body: {
        name: d.name,
        description: d.description,
        price: d.price,
        category_id: d.category,
        available: d.available ?? true,
      },
    });
  }
  @Patch(':id') @Roles(Role.ADMIN, Role.MANAGER) update(
    @Param('id') id: string,
    @Body() d: ProductDto,
  ) {
    return this.db.query('products', {
      method: 'PATCH',
      query: { id: 'eq.' + id },
      body: {
        name: d.name,
        description: d.description,
        price: d.price,
        category_id: d.category,
        available: d.available,
      },
    });
  }
  @Delete(':id') @Roles(Role.ADMIN, Role.MANAGER) remove(
    @Param('id') id: string,
  ) {
    return this.db.query('products', {
      method: 'PATCH',
      query: { id: 'eq.' + id },
      body: { available: false },
    });
  }
}
@Controller('categories')
export class CategoriesController {
  constructor(private db: SupabaseService) {}
  @Get() list() {
    return this.db.list('categories', {
      active: 'eq.true',
      order: 'display_order.asc,name.asc',
    });
  }
  @Post() @Roles(Role.ADMIN, Role.MANAGER) create(@Body() d: CategoryDto) {
    return this.db.query('categories', {
      method: 'POST',
      body: {
        name: d.name,
        description: d.description,
        display_order: d.order ?? 0,
        active: true,
      },
    });
  }
  @Patch(':id') @Roles(Role.ADMIN, Role.MANAGER) update(
    @Param('id') id: string,
    @Body() d: CategoryDto,
  ) {
    return this.db.query('categories', {
      method: 'PATCH',
      query: { id: 'eq.' + id },
      body: {
        name: d.name,
        description: d.description,
        display_order: d.order,
      },
    });
  }
  @Delete(':id') @Roles(Role.ADMIN, Role.MANAGER) remove(
    @Param('id') id: string,
  ) {
    return this.db.query('categories', {
      method: 'PATCH',
      query: { id: 'eq.' + id },
      body: { active: false },
    });
  }
}
@Controller('orders')
export class OrdersController {
  constructor(private db: SupabaseService) {}
  @Get() list() {
    return this.db.list('orders', {
      select: '*,created_by:users(id,name,email)',
      order: 'created_at.desc',
    });
  }
  @Get(':id') get(@Param('id') id: string) {
    return this.db.one('orders', { id: 'eq.' + id });
  }
  @Patch(':id/status')
  @Roles(Role.ADMIN, Role.MANAGER, Role.STAFF)
  async status(@Param('id') id: string, @Body() d: StatusDto) {
    const o = await this.db.one<Data>('orders', { id: 'eq.' + id });
    const a: Record<OrderStatus, OrderStatus[]> = {
      PENDING: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      CONFIRMED: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
      PREPARING: [OrderStatus.READY],
      READY: [OrderStatus.COMPLETED],
      COMPLETED: [],
      CANCELLED: [],
    };
    if (!a[o.status as OrderStatus].includes(d.status))
      throw new ForbiddenException('Transition de statut impossible');
    return this.db.query('orders', {
      method: 'PATCH',
      query: { id: 'eq.' + id },
      body: { status: d.status },
    });
  }
  @Post() async create(@Body() d: OrderDto[], @Request() r: { user: Data }) {
    const lines: {
      productId: string;
      name: string;
      unitPrice: number;
      quantity: number;
    }[] = [];
    for (const i of d) {
      const p = await this.db.one<Data>('products', {
        id: 'eq.' + i.productId,
        available: 'eq.true',
      });
      lines.push({
        productId: String(p.id),
        name: String(p.name),
        unitPrice: Number(p.price),
        quantity: i.quantity,
      });
    }
    return this.db.query('orders', {
      method: 'POST',
      body: {
        number: 'CMD-' + Date.now(),
        lines,
        total: lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0),
        status: OrderStatus.PENDING,
        created_by: r.user.id,
      },
    });
  }
}
@Controller('analytics')
export class AnalyticsController {
  constructor(private db: SupabaseService) {}
  @Get('dashboard') async dashboard() {
    const o = await this.db.list<Data>('orders');
    const valid = o.filter((x) => x.status !== OrderStatus.CANCELLED);
    const by = o.reduce<Record<string, number>>((a, x) => {
      const s = String(x.status);
      a[s] = (a[s] ?? 0) + 1;
      return a;
    }, {});
    return {
      orders: o.length,
      revenue: valid.reduce((s, x) => s + Number(x.total), 0),
      activeOrders: o.filter((x) =>
        [
          OrderStatus.PENDING,
          OrderStatus.CONFIRMED,
          OrderStatus.PREPARING,
          OrderStatus.READY,
        ].includes(x.status as OrderStatus),
      ).length,
      byStatus: Object.entries(by).map(([_id, count]) => ({ _id, count })),
    };
  }
}
@Controller()
export class HealthController {
  @Public() @Get() health() {
    return { status: 'ok', service: 'gestion-staff-api', database: 'supabase' };
  }
  @Public() @Get('health') health2() {
    return this.health();
  }
}
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (c: ConfigService) => ({
        secret: c.getOrThrow('JWT_SECRET'),
        signOptions: { expiresIn: c.get('JWT_EXPIRES_IN', '1d') },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [
    AuthController,
    ProductsController,
    CategoriesController,
    OrdersController,
    AnalyticsController,
    HealthController,
  ],
  providers: [
    SupabaseService,
    JwtStrategy,
    RolesGuard,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
