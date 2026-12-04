# Gestion Staff API

API NestJS de Gestion Staff. Elle expose des routes REST sous le préfixe `/api` et utilise Supabase Database via son API REST côté serveur.

## Lancer l'API

Depuis la racine du monorepo :

```powershell
npm install
npm run dev:api
```

L'API est disponible sur <http://localhost:3001>.

## Variables d'environnement

Créer `apps/api/.env` à partir de `.env.example` :

```dotenv
PORT=3001
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your_public_supabase_key
SUPABASE_SECRET_KEY=your_server_only_secret_key
JWT_SECRET=change_me_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

`SUPABASE_SECRET_KEY` est réservée au serveur. `SUPABASE_SERVICE_ROLE_KEY` reste acceptée pour la compatibilité avec les anciens projets. Ne placez aucune de ces clés dans le frontend.

Le login accepte les comptes seedés dans `public.users` et les comptes créés dans Supabase Auth. Lorsqu'un compte Supabase Auth n'a pas encore de profil dans `public.users`, l'API crée automatiquement un profil `STAFF`, puis émet son propre JWT applicatif.

Avant le premier démarrage, exécuter `supabase/migrations/001_initial.sql` puis `supabase/migrations/002_shiftflow.sql` dans le SQL Editor de Supabase. La seconde migration est additive et ne supprime pas le catalogue historique.

## Routes

Toutes les routes sont préfixées par `/api`.

### ShiftFlow

`/users`, `/restaurants`, `/positions`, `/availability`, `/shifts`, `/schedules`, `/notifications` et `/audit-logs` sont soumis au JWT, au rôle et au périmètre d'affectation. Les réponses utilisateur excluent `password_hash`; les créations, changements de rôle/statut, publications et archivages sont audités. `STAFF` ne voit que ses shifts publiés.

Les routes de pointage, congés et remplacements sont réservées à une future activation explicite.

```text
POST   /api/auth/login              public
GET    /api/auth/me                 JWT
GET    /api/health                  public
GET    /api/products                JWT
POST   /api/products                ADMIN, MANAGER
PATCH  /api/products/:id            ADMIN, MANAGER
DELETE /api/products/:id            ADMIN, MANAGER
GET    /api/categories              JWT
POST   /api/categories              ADMIN, MANAGER
PATCH  /api/categories/:id          ADMIN, MANAGER
DELETE /api/categories/:id          ADMIN, MANAGER
GET    /api/orders                  JWT
GET    /api/orders/:id              JWT
POST   /api/orders                  JWT
PATCH  /api/orders/:id/status       ADMIN, MANAGER, STAFF
GET    /api/analytics/dashboard     JWT
```

Les routes protégées nécessitent :

```http
Authorization: Bearer VOTRE_ACCESS_TOKEN
```

Connexion :

```json
{
  "email": "admin@restaurant.fr",
  "password": "Admin123!"
}
```

Les statuts de commande autorisés sont `PENDING`, `CONFIRMED`, `PREPARING`, `READY`, `COMPLETED` et `CANCELLED`. L'API refuse les transitions invalides.

## Seed local

```powershell
npm run seed
```

Avec Docker :

```powershell
docker-compose exec api node apps/api/seed.mjs
```

Le seed réinitialise les tables de démonstration `orders`, `products`, `categories` et `users`. Il est réservé au développement local.

Comptes créés :

```text
admin@restaurant.fr   / Admin123!
manager@restaurant.fr / Manager123!
staff@restaurant.fr   / Staff123!
```

## Tests et build

```powershell
npm run lint:api
npm run test:api
npm run test:integration
npm run test:e2e --workspace=apps/api
npm run build:api
```

Les tests unitaires couvrent le login local, les erreurs de mot de passe et les comptes Supabase Auth. Le test d'intégration exerce le module NestJS avec un faux endpoint REST Supabase. Les tests e2e remplacent `SupabaseService` par un mock et ne modifient aucune donnée distante.

Pour tester le vrai projet Supabase `gestion-staff-test`, consulter [../../supabase/TESTING.md](../../supabase/TESTING.md), créer `apps/api/.env.test`, puis exécuter :

```powershell
npm run test:integration:supabase
```
