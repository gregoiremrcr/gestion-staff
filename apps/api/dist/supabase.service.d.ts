import { ConfigService } from '@nestjs/config';
export type Data = Record<string, any> & {
    id?: string;
};
export declare class SupabaseService {
    private readonly url;
    private readonly key;
    private readonly publishableKey?;
    constructor(c: ConfigService);
    query<T = Data>(table: string, o?: {
        method?: string;
        query?: Record<string, string>;
        body?: unknown;
    }): Promise<T[]>;
    list<T = Data>(table: string, query?: Record<string, string>): Promise<T[]>;
    one<T = Data>(table: string, query: Record<string, string>): Promise<NonNullable<T>>;
    signInWithPassword(email: string, password: string): Promise<{
        user?: {
            id?: string;
            email?: string;
            user_metadata?: Data;
        };
    } | null>;
}
