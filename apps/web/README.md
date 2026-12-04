# Gestion Staff Web

Frontend Next.js de l'application Gestion Staff. Il fournit l'interface de connexion, du catalogue, des commandes et du tableau de bord.

## Prérequis

- Node.js 22 recommandé
- npm
- API Gestion Staff démarrée sur `http://localhost:3001`

## Configuration

Créer `apps/web/.env.local` à partir de l'exemple :

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

Cette variable est publique et ne doit contenir aucune clé Supabase ni aucun secret.

## Lancer le frontend

Depuis la racine du monorepo :

```powershell
npm install
npm run dev:web
```

Ou depuis `apps/web` :

```powershell
npm run dev
```

L'application est disponible sur <http://localhost:3000>.

## Authentification et API consommée

Le frontend envoie les identifiants à `POST /api/auth/login`. Le JWT retourné est conservé dans `localStorage` pour le POC et transmis aux routes protégées avec :

```http
Authorization: Bearer VOTRE_ACCESS_TOKEN
```

Routes principalement utilisées :

```text
GET    /api/auth/me
GET    /api/products
GET    /api/categories
GET    /api/orders
POST   /api/orders
PATCH  /api/orders/:id/status
GET    /api/analytics/dashboard
```

L'API reste la source d'autorité pour l'authentification, la validation et les droits RBAC. Masquer un bouton dans le frontend ne remplace pas la protection côté serveur.

## Scripts

```powershell
npm run dev
npm run lint
npm run build
npm run start
```

Depuis la racine :

```powershell
npm run lint:web
npm run build:web
```

## Docker

Depuis la racine du projet :

```powershell
docker-compose up --build -d
```

Le frontend est alors disponible sur <http://localhost:3000>.

## Structure

```text
apps/web/
├── app/
│   ├── page.tsx       # écran principal et appels API
│   ├── layout.tsx     # layout Next.js
│   └── globals.css    # styles globaux
├── public/            # ressources statiques
├── .env.example       # configuration frontend exemple
└── next.config.ts     # configuration Next.js
```
