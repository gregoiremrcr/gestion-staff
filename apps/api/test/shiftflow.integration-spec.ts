import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import bcrypt from 'bcrypt';
import { AppModule } from '../src/app.module.js';

process.env.JWT_SECRET = 'shiftflow-integration-secret';
process.env.SUPABASE_URL = 'https://shiftflow-integration.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'shiftflow-integration-key';

describe('ShiftFlow Supabase integration', () => {
  let app: INestApplication<App>;
  const user = {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    name: 'Integration Admin',
    email: 'integration@shiftflow.test',
    role: 'ADMIN',
    active: true,
  };

  beforeEach(async () => {
    const hash = await bcrypt.hash('Integration123!', 4);
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/rest/v1/users')) {
        return new Response(JSON.stringify([{ ...user, password_hash: hash }]), { status: 200 });
      }
      if (url.includes('/rest/v1/user_restaurants') && url.includes('cccccccc')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (url.includes('/rest/v1/user_restaurants')) {
        return new Response(JSON.stringify([{ user_id: user.id, restaurant_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', active: true }]), { status: 200 });
      }
      if (url.includes('/rest/v1/restaurants') && init?.method !== 'POST') {
        return new Response(JSON.stringify([{ id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', name: 'Integration Restaurant', code: 'INT', active: true }]), { status: 200 });
      }
      return new Response(JSON.stringify([{ id: 'created-row' }]), { status: 200 });
    }));
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllGlobals();
  });

  it('traverse login, scope restaurant et liste via la couche REST Supabase', async () => {
    const login = await request(app.getHttpServer()).post('/api/auth/login').send({ email: user.email, password: 'Integration123!' }).expect(201);
    const authorization = `Bearer ${login.body.accessToken}`;

    await request(app.getHttpServer()).get('/api/restaurants').set('Authorization', authorization).expect(200).expect(({ body }) => {
      expect(body).toEqual([{ id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', name: 'Integration Restaurant', code: 'INT', active: true }]);
    });
    await request(app.getHttpServer()).get('/api/restaurants/cccccccc-cccc-cccc-cccc-cccccccccccc').set('Authorization', authorization).expect(403);
  });
});
