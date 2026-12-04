import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { AuthController, Role, SupabaseService } from './app.module.js';

describe('AuthController', () => {
  const jwt = { signAsync: vi.fn() };
  const db = {
    one: vi.fn(),
    query: vi.fn(),
    signInWithPassword: vi.fn(),
  };
  let controller: AuthController;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new AuthController(
      db as unknown as SupabaseService,
      jwt as never,
    );
    jwt.signAsync.mockResolvedValue('signed-jwt');
  });

  it('authentifie un compte local avec bcrypt et signe un JWT', async () => {
    const user = {
      id: 'local-user',
      name: 'Admin Local',
      email: 'admin@restaurant.fr',
      role: Role.ADMIN,
      password_hash: await bcrypt.hash('Admin123!', 4),
    };
    db.one.mockResolvedValue(user);

    await expect(
      controller.login({ email: user.email, password: 'Admin123!' }),
    ).resolves.toEqual({
      accessToken: 'signed-jwt',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    expect(db.signInWithPassword).not.toHaveBeenCalled();
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: user.id, role: user.role });
  });

  it('refuse un mauvais mot de passe local', async () => {
    db.one.mockResolvedValue({
      id: 'local-user',
      name: 'Admin Local',
      email: 'admin@restaurant.fr',
      role: Role.ADMIN,
      password_hash: await bcrypt.hash('Admin123!', 4),
    });

    await expect(
      controller.login({ email: 'admin@restaurant.fr', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('authentifie un compte Supabase Auth et crée son profil STAFF', async () => {
    db.one.mockRejectedValue(new NotFoundException());
    db.signInWithPassword.mockResolvedValue({
      user: {
        id: 'supabase-user',
        email: 'testuser@user.fr',
        user_metadata: { name: 'Test User' },
      },
    });
    db.query.mockResolvedValue([
      {
        id: 'supabase-user',
        name: 'Test User',
        email: 'testuser@user.fr',
        role: Role.STAFF,
      },
    ]);

    const result = await controller.login({
      email: 'testuser@user.fr',
      password: 'testuser',
    });

    expect(result.user.role).toBe(Role.STAFF);
    expect(db.query).toHaveBeenCalledWith('users', expect.objectContaining({
      method: 'POST',
      body: expect.objectContaining({
        id: 'supabase-user',
        role: Role.STAFF,
        password_hash: expect.stringMatching(/^\$supabase-auth\$/),
      }),
    }));
  });

  it('revalide un profil déjà provisionné via Supabase Auth', async () => {
    db.one.mockResolvedValue({
      id: 'supabase-user',
      name: 'Test User',
      email: 'testuser@user.fr',
      role: Role.STAFF,
      password_hash: '$supabase-auth$marker',
    });
    db.signInWithPassword.mockResolvedValue({
      user: { id: 'supabase-user', email: 'testuser@user.fr' },
    });

    const result = await controller.login({
      email: 'testuser@user.fr',
      password: 'testuser',
    });

    expect(result.user.id).toBe('supabase-user');
    expect(db.query).not.toHaveBeenCalled();
  });
});
