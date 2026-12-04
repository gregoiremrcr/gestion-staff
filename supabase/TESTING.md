# Supabase de test

Le projet Supabase dédié aux tests est `gestion-staff-test`.

## Préparer le projet

1. Exécuter `supabase/migrations/001_initial.sql` dans le SQL Editor du projet de test.
2. Exécuter `supabase/seed.test.sql` si un jeu de données SQL est nécessaire.
3. Copier `apps/api/.env.test.example` vers `apps/api/.env.test`.
4. Remplacer les valeurs `YOUR_*` par les clés du projet `gestion-staff-test`.

Le fichier `.env.test` est ignoré par Git. Ne commitez jamais la clé `SUPABASE_SERVICE_ROLE_KEY`.

Pour charger le seed applicatif dans ce projet uniquement :

```powershell
npm run seed:test
```

Cette commande refuse de s'exécuter si `SUPABASE_TEST_PROJECT_NAME` n'est pas exactement `gestion-staff-test`.

## Test d'intégration réel

```powershell
npm run test:integration:supabase
```

Le test exige `SUPABASE_TEST_PROJECT_NAME=gestion-staff-test` et `RUN_SUPABASE_INTEGRATION=true`. Il crée un utilisateur Auth temporaire, vérifie le login et le JWT applicatif, puis supprime l'utilisateur et son profil `public.users`.

Ce test fait partie de `npm run ci` lorsqu'un `apps/api/.env.test` configuré est présent. Il nécessite des secrets et modifie temporairement la base distante de test. Il ne doit jamais être exécuté avec les variables de production.

Pour l'activer dans GitHub Actions, ajouter ces secrets au dépôt :

```text
SUPABASE_TEST_URL
SUPABASE_TEST_PUBLISHABLE_KEY
SUPABASE_TEST_SERVICE_ROLE_KEY
```

Le job hébergé est désactivé sur les pull requests et s'exécute uniquement sur les push ou les lancements manuels lorsque ces secrets sont disponibles.

## RLS

La clé serveur est utilisée uniquement par l'API et les tests d'intégration contrôlés. Les tests de l'interface et les tests unitaires n'utilisent pas de clé Supabase réelle. Les politiques RLS doivent être ajoutées et testées séparément si l'accès direct depuis le frontend est activé ; dans l'architecture actuelle, le frontend passe par l'API NestJS.
