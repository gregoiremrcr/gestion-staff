import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import bcrypt from 'bcrypt';
import { AppModule } from './../src/app.module.js';

process.env.JWT_SECRET = 'integration-jwt-secret';
process.env.SUPABASE_URL = 'https://integration.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'integration-secret';

describe('Auth integration', () => {
  let app: INestApplication<App>;
  const user = {
    id: '22222222-2222-2222-2222-222222222222',
    name: 'Integration Admin',
    email: 'integration@restaurant.fr',
    role: 'ADMIN',
    active: true,
  };

  beforeEach(async () => {
    const passwordHash = await bcrypt.hash('Integration123!', 4);
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (!url.includes('/rest/v1/users')) {
        throw new Error(`Unexpected Supabase URL: ${url}`);
      }
      return new Response(JSON.stringify([{ ...user, password_hash: passwordHash }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }));

    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllGlobals();
  });

  it('connecte un utilisateur, signe un JWT et le réutilise sur /auth/me', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: user.email, password: 'Integration123!' })
      .expect(201);

    expect(login.body.accessToken).toEqual(expect.any(String));

    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject(user);
        expect(body.password_hash).toBeUndefined();
      });
  });
});
