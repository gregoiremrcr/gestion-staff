# Gestion Staff API

API NestJS de Gestion Staff. Elle expose des routes REST sous le prefixe `/api` et utilise Supabase Database via son API REST serveur.

## Lancer l'API

Depuis la racine du monorepo :

```powershell
npm install
npm run dev:api
```

L'API est disponible sur http://localhost:3001.

## Variables d'environnement

Dans `apps/api/.env` :

```dotenv
PORT=3001
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
JWT_SECRET=une-longue-valeur-secrete
JWT_EXPIRES_IN=1d
```

`SUPABASE_SECRET_KEY` est reservee au serveur. `SUPABASE_SERVICE_ROLE_KEY` est encore acceptee pour compatibilite.

## Routes principales

```text
POST   /api/auth/login
GET    /api/auth/me
GET    /api/health
GET    /api/products
GET    /api/categories
GET    /api/orders
POST   /api/orders
PATCH  /api/orders/:id/status
GET    /api/analytics/dashboard
```

Les routes protegees necessitent :

```http
Authorization: Bearer VOTRE_ACCESS_TOKEN
```

La route de connexion est publique et attend un corps JSON :

```json
{
  "email": "admin@restaurant.fr",
  "password": "Admin123!"
}
```

## Seed local

```powershell
npm run seed
```

Avec Docker :

```powershell
docker-compose exec api node apps/api/seed.mjs
```

Le seed reinitialise les donnees de demonstration Supabase.

## Tests et build

```powershell
npm run lint:api
npm run test:api
npm run test:e2e --workspace=apps/api
npm run build:api
```

Les tests e2e remplacent Supabase par un mock et ne modifient aucune donnee distante.
