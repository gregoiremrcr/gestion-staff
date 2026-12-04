import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type Data = Record<string, any> & { id?: string };

@Injectable()
export class SupabaseService {
  private readonly url: string;
  private readonly key: string;
  private readonly publishableKey?: string;
  constructor(c: ConfigService) {
    this.url = c.getOrThrow<string>('SUPABASE_URL').replace(/\/$/, '');
    this.key = c.get<string>('SUPABASE_SERVICE_ROLE_KEY') ?? c.getOrThrow<string>('SUPABASE_SECRET_KEY');
    this.publishableKey = c.get<string>('SUPABASE_PUBLISHABLE_KEY') ?? c.get<string>('SUPABASE_ANON_KEY');
  }
  async query<T = Data>(table: string, o: { method?: string; query?: Record<string, string>; body?: unknown } = {}) {
    const p = new URLSearchParams(o.query);
    const r = await fetch(this.url + '/rest/v1/' + table + (p.size ? '?' + p : ''), { method: o.method ?? 'GET', headers: { apikey: this.key, Authorization: 'Bearer ' + this.key, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: o.body === undefined ? undefined : JSON.stringify(o.body) });
    if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()));
    if (r.status === 204) return [] as T[];
    return (await r.json()) as T[];
  }
  list<T = Data>(table: string, query: Record<string, string> = {}) { return this.query<T>(table, { query }); }
  async one<T = Data>(table: string, query: Record<string, string>) { const rows = await this.list<T>(table, { ...query, limit: '1' }); if (!rows[0]) throw new NotFoundException('Ressource introuvable'); return rows[0]; }
  async signInWithPassword(email: string, password: string) {
    if (!this.publishableKey) return null;
    try { const r = await fetch(this.url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: this.publishableKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) }); if (!r.ok) return null; return await r.json() as { user?: { id?: string; email?: string; user_metadata?: Data } }; }
    catch { throw new ServiceUnavailableException('Supabase Auth est indisponible'); }
  }
}
