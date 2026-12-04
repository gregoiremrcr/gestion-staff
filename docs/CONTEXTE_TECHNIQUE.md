# Gestion Staff - contexte technique

## Presentation

Gestion Staff est une application web metier pour un restaurant unique. Elle permet de gerer le catalogue, les commandes et un tableau de bord. Le frontend, l'API et la base de donnees communiquent reellement.

Le projet est un monorepo npm compose d'une application Next.js et d'une API NestJS. La base de donnees est Supabase Database, exposee par PostgreSQL et son API REST. MongoDB n'est plus utilise.

## Structure

```text
gestion-staff/
├── apps/
│   ├── web/                 # Next.js, React, TypeScript
│   │   └── app/             # page et styles
│   └── api/                 # NestJS, TypeScript ESM
│       ├── src/             # controllers, guards et acces Supabase
│       ├── test/            # tests e2e
│       └── seed.mjs         # donnees de demonstration
├── docs/
├── supabase/migrations/     # schema PostgreSQL
├── .github/workflows/       # CI GitHub Actions
├── Dockerfile.api
├── Dockerfile.web
├── docker-compose.yml
├── package.json
└── README.md
```

## Architecture

```text
Navigateur
    │ REST JSON
    ▼
Next.js / React / TypeScript :3000
    │ HTTP vers NEXT_PUBLIC_API_URL
    ▼
NestJS / TypeScript :3001
    ├── prefixe global /api
    ├── JWT + RBAC
    ├── validation DTO
    ├── regles catalogue et commandes
    └── acces REST serveur
    ▼
Supabase Database / PostgreSQL
```

Le navigateur ne recoit jamais la cle Supabase serveur.

## Stack

- Frontend : Next.js 16, React 19, TypeScript, Tailwind CSS 4 et ESLint.
- Backend : NestJS 12, TypeScript ESM, Passport JWT, bcrypt, class-validator et Vitest.
- Donnees : Supabase Database PostgreSQL via `fetch` vers `/rest/v1`.
- Infrastructure : Docker Compose et Node.js 22 Alpine.
- CI : GitHub Actions avec lint, tests et builds.

## Configuration

API : `apps/api/.env`

```dotenv
PORT=3001
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
JWT_SECRET=une-longue-valeur-secrete
JWT_EXPIRES_IN=1d
```

`SUPABASE_SECRET_KEY` est la cle serveur recommandee par Supabase. `SUPABASE_SERVICE_ROLE_KEY` reste acceptee pour compatibilite avec les anciens projets.

Frontend : `apps/web/.env.local`

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

Les fichiers `.env` et `.env.local` ne doivent jamais etre commites.

## Authentification et autorisation

1. Le frontend envoie `POST /api/auth/login`.
2. L'API recherche l'utilisateur actif dans Supabase.
3. Le mot de passe est compare avec son hash bcrypt.
4. L'API renvoie un JWT et les informations publiques de l'utilisateur.
5. Le frontend envoie `Authorization: Bearer <token>` pour les routes protegees.
6. Le guard JWT recharge l'utilisateur actif depuis Supabase.
7. Le guard de roles applique les droits ADMIN, MANAGER ou STAFF.

Pour le POC, le frontend conserve le token dans `localStorage`. En production, utiliser un cookie `httpOnly`, `secure` et `sameSite`.

## Roles

| Action | ADMIN | MANAGER | STAFF |
|---|---:|---:|---:|
| Connexion et dashboard | oui | oui | oui |
| Consulter les commandes | oui | oui | oui |
| Modifier un statut valide | oui | oui | oui |
| Gerer les produits | oui | oui | non |
| Gerer les categories | oui | oui | non |
| Gerer les comptes | oui | non | non |
| Pointer ses heures | a venir | a venir | a venir |

Le frontend peut masquer une action, mais l'API est la protection principale.

## Schema actuel

La migration `supabase/migrations/001_initial.sql` cree :

- `users` : nom, email, hash bcrypt, role, statut actif et timestamps ;
- `categories` : nom, description, ordre et statut actif ;
- `products` : nom, description, prix, disponibilite et categorie ;
- `orders` : numero, lignes JSON, total, statut, createur et timestamps.

Chaque ligne de commande conserve `productId`, `name`, `unitPrice` et `quantity` pour garder l'historique du prix.

Les statuts de commande sont `PENDING`, `CONFIRMED`, `PREPARING`, `READY`, `COMPLETED` et `CANCELLED`. Les transitions invalides sont refusees par l'API.

## API REST

Toutes les routes utilisent le prefixe `/api` :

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

Swagger est installe comme dependance mais n'est pas active dans la configuration actuelle. Les routes sont testables avec Postman.

## Seed

Le seed est reserve au developpement local :

```powershell
npm run seed
```

Avec Docker :

```powershell
docker-compose exec api node apps/api/seed.mjs
```

Il reinitialise puis recree les tables de demonstration. Les comptes crees sont :

```text
admin@restaurant.fr   / Admin123!
manager@restaurant.fr / Manager123!
staff@restaurant.fr   / Staff123!
```

## Tests

Les tests e2e utilisent un mock de `SupabaseService` et ne modifient pas la base distante.

```powershell
npm run test:api
npm run test:e2e --workspace=apps/api
npm run ci
```

`npm run ci` execute le lint frontend/backend, les tests unitaires et e2e, puis les builds API et frontend.

## CI GitHub Actions

Le workflow `.github/workflows/ci.yml` se declenche sur les push vers `main` ou `master`, les pull requests et manuellement avec **Actions > CI > Run workflow**.

La CI utilise Node.js 22, installe les dependances, restaure les bindings natifs Linux necessaires a Oxlint, Rolldown, Lightning CSS et Tailwind, puis lance le lint, les tests et les builds.

## Docker

Services Docker :

- `api` : NestJS sur le port `3001` ;
- `web` : Next.js sur le port `3000`.

Commandes principales :

```powershell
docker-compose up --build -d
docker-compose logs -f api
docker-compose down
```

Les donnees sont conservees dans Supabase et ne sont pas supprimees par `docker-compose down`.

## Prochaine brique : pointage des heures

Le pointage n'est pas encore implemente. Une future table pourra contenir `employeeId`, `userId`, `date`, `clockIn`, `clockOut`, `breakMinutes`, `status`, `note` et les timestamps.

Avant une mise en production, il faudra notamment ajouter les employes, les plannings, les corrections auditees, la limitation de debit, les cookies securises, les sauvegardes et une validation complete des erreurs.
