import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

const enabled = process.env.RUN_SUPABASE_INTEGRATION === 'true';
const describeSupabase = enabled ? describe : describe.skip;

describeSupabase('Supabase hosted integration', () => {
  let app: INestApplication<App>;
  let supabaseUserId = '';
  const url = process.env.SUPABASE_URL ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? '';
  const email = `integration-${Date.now()}@test.gestion-staff.local`;
  const password = 'Integration123!';

  async function adminRequest(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    headers.set('apikey', serviceKey);
    headers.set('Authorization', `Bearer ${serviceKey}`);
    headers.set('Content-Type', 'application/json');
    return fetch(`${url}${path}`, {
      ...init,
      headers,
    });
  }

  beforeAll(async () => {
    if (process.env.SUPABASE_TEST_PROJECT_NAME !== 'gestion-staff-test') {
      throw new Error('Le test Supabase exige SUPABASE_TEST_PROJECT_NAME=gestion-staff-test');
    }
    if (!url || !serviceKey || !publishableKey) {
      throw new Error('Variables Supabase de test manquantes');
    }

    const created = await adminRequest('/auth/v1/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: { name: 'Hosted Integration User' },
      }),
    });
    if (!created.ok) throw new Error(`Création utilisateur Auth impossible: ${await created.text()}`);
    supabaseUserId = ((await created.json()) as { id: string }).id;

    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    if (supabaseUserId) {
      await adminRequest(`/rest/v1/users?id=eq.${supabaseUserId}`, { method: 'DELETE' });
      await adminRequest(`/auth/v1/admin/users/${supabaseUserId}`, { method: 'DELETE' });
    }
    await app?.close();
  });

  it('authentifie un utilisateur Supabase Auth et protège /auth/me avec le JWT applicatif', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password })
      .expect(201);

    expect(login.body.accessToken).toEqual(expect.any(String));
    expect(login.body.user).toMatchObject({
      id: supabaseUserId,
      email,
      role: 'STAFF',
    });

    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ id: supabaseUserId, email, role: 'STAFF' });
        expect(body.password_hash).toBeUndefined();
      });
  });
});
