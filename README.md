# Gestion Staff

POC full-stack de gestion d'un restaurant : authentification, roles, catalogue, commandes et tableau de bord. La persistance utilise Supabase Database (PostgreSQL).

Documentation détaillée : [contexte technique](docs/CONTEXTE_TECHNIQUE.md), [frontend](apps/web/README.md) et [API](apps/api/README.md).

## Prerequis

- Node.js 22 recommande
- npm
- Docker Desktop, uniquement pour le lancement Docker
- Un projet Supabase

## Configuration Supabase

1. Creez un projet Supabase.
2. Executez `supabase/migrations/001_initial.sql`, puis `supabase/migrations/002_shiftflow.sql` dans le SQL Editor (dans cet ordre).
3. Renseignez `apps/api/.env` avec l'URL et la cle serveur Supabase :

```dotenv
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your_public_supabase_key
SUPABASE_SECRET_KEY=sb_secret_...
JWT_SECRET=une-longue-valeur-secrete-locale
JWT_EXPIRES_IN=1d
```

La cle `SUPABASE_SECRET_KEY` reste strictement cote API. L'ancienne variable `SUPABASE_SERVICE_ROLE_KEY` reste acceptee pour compatibilite.

Le frontend passe par l'API : celle-ci vérifie les comptes `public.users` ou Supabase Auth, puis retourne un JWT applicatif au frontend.

## Installation et lancement local

```powershell
npm install
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
npm run seed
npm run dev:api
npm run dev:web
```

Renseignez les variables Supabase et `JWT_SECRET` dans `apps/api/.env` avant d'exécuter le seed.

Application : <http://localhost:3000>
API : <http://localhost:3001>
Santé API : <http://localhost:3001/api/health>

> Swagger n'est pas active dans la configuration actuelle. Utilisez Postman ou les routes REST ci-dessous.

## Lancement Docker

```powershell
docker-compose up --build -d
docker-compose exec api node apps/api/seed.mjs
```

Arret des services :

```powershell
docker-compose down
```

Les donnees Supabase ne sont pas supprimees par `docker-compose down`.

## Comptes de demonstration

Le seed cree les comptes suivants :

```text
admin@restaurant.fr   / Admin123!
manager@restaurant.fr / Manager123!
staff@restaurant.fr   / Staff123!
```

Le seed reinitialise les tables `orders`, `products`, `categories` et `users`. Il est reserve au developpement local.

## API REST

Le POC ShiftFlow ajoute les ressources `restaurants`, `users`, `positions`, `availability`, `shifts`, `schedules`, `notifications` et `audit-logs`. Les routes ShiftFlow sont protégées par JWT, rôle et affectation restaurant; les listes plafonnent `limit` à 100. Les tables historiques `products`, `categories` et `orders` restent disponibles.

Routes principales ShiftFlow :

```text
GET/PATCH /api/users/me       GET /api/users       POST /api/users
GET/POST  /api/restaurants    GET/POST /api/positions
GET/POST/DELETE /api/availability
GET/POST/PATCH /api/shifts    POST /api/shifts/:id/archive
POST /api/schedules/publish   GET /api/schedules/publications
GET/PATCH /api/notifications  GET /api/audit-logs
```

Les modules pointage, congés et remplacements restent optionnels et ne sont pas activés par défaut. Les règles de pause et de quota doivent être configurées et validées avec chaque établissement.

Toutes les routes utilisent le prefixe `/api`.

```text
POST   /api/auth/login
GET    /api/auth/me
GET    /api/health
GET    /api/products
POST   /api/products
PATCH  /api/products/:id
DELETE /api/products/:id
GET    /api/categories
POST   /api/categories
PATCH  /api/categories/:id
DELETE /api/categories/:id
GET    /api/orders
GET    /api/orders/:id
POST   /api/orders
PATCH  /api/orders/:id/status
GET    /api/analytics/dashboard
```

La connexion est une requete `POST` :

```http
POST http://localhost:3001/api/auth/login
Content-Type: application/json
```

```json
{
  "email": "admin@restaurant.fr",
  "password": "Admin123!"
}
```

Pour les routes protegees, envoyez le token retourne dans la reponse :

```http
Authorization: Bearer VOTRE_ACCESS_TOKEN
```

## Scripts

```powershell
npm run dev:web
npm run dev:api
npm run seed
npm run lint:web
npm run lint:api
npm run test:api
npm run test:integration
npm run test:e2e --workspace=apps/api
npm run build:web
npm run build:api
npm run ci
```

`npm run ci` execute le lint frontend/backend, les tests unitaires, d'intégration, Supabase et e2e, puis les builds API et frontend. Le test Supabase est ignoré si `apps/api/.env.test` n'est pas configuré.

Le test contre le projet Supabase dédié `gestion-staff-test` est optionnel : voir [supabase/TESTING.md](supabase/TESTING.md) et lancer `npm run test:integration:supabase` après avoir créé `apps/api/.env.test`.

Le seed dédié s'exécute avec `npm run seed:test` et refuse tout projet dont le nom n'est pas `gestion-staff-test`.

## GitHub Actions

Le workflow `.github/workflows/ci.yml` s'execute sur les push vers `main` ou `master`, les pull requests et manuellement depuis **Actions > CI > Run workflow**.

La CI verifie le lint, les tests et les builds sans acceder a Supabase : les tests e2e utilisent un mock de la couche de donnees.

## Securite

- Ne committez jamais `.env` ou une cle Supabase.
- Ne prefixez jamais une cle serveur par `NEXT_PUBLIC_`.
- Le token est conserve dans `localStorage` uniquement pour le POC.
- En production, utilisez HTTPS, des cookies `httpOnly`, une limitation de debit et des secrets differents.

## Structure

```text
apps/web      Next.js, React, TypeScript
apps/api      NestJS, JWT, RBAC, Supabase REST
supabase/     migrations SQL
docs/         documentation technique
.github/      workflows GitHub Actions
```
