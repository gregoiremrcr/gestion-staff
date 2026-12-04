var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
let SupabaseService = class SupabaseService {
    url;
    key;
    publishableKey;
    constructor(c) {
        this.url = c.getOrThrow('SUPABASE_URL').replace(/\/$/, '');
        this.key = c.get('SUPABASE_SERVICE_ROLE_KEY') ?? c.getOrThrow('SUPABASE_SECRET_KEY');
        this.publishableKey = c.get('SUPABASE_PUBLISHABLE_KEY') ?? c.get('SUPABASE_ANON_KEY');
    }
    async query(table, o = {}) {
        const p = new URLSearchParams(o.query);
        const r = await fetch(this.url + '/rest/v1/' + table + (p.size ? '?' + p : ''), { method: o.method ?? 'GET', headers: { apikey: this.key, Authorization: 'Bearer ' + this.key, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: o.body === undefined ? undefined : JSON.stringify(o.body) });
        if (!r.ok)
            throw new Error('Supabase ' + r.status + ': ' + (await r.text()));
        if (r.status === 204)
            return [];
        return (await r.json());
    }
    list(table, query = {}) { return this.query(table, { query }); }
    async one(table, query) { const rows = await this.list(table, { ...query, limit: '1' }); if (!rows[0])
        throw new NotFoundException('Ressource introuvable'); return rows[0]; }
    async signInWithPassword(email, password) {
        if (!this.publishableKey)
            return null;
        try {
            const r = await fetch(this.url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: this.publishableKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
            if (!r.ok)
                return null;
            return await r.json();
        }
        catch {
            throw new ServiceUnavailableException('Supabase Auth est indisponible');
        }
    }
};
SupabaseService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], SupabaseService);
export { SupabaseService };
//# sourceMappingURL=supabase.service.js.map