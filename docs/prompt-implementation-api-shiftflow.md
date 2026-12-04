# Prompt — Implémentation complète de l'API ShiftFlow

Copier le contenu ci-dessous dans l'agent de développement chargé d'implémenter le backend.

```text
Tu es un développeur backend senior spécialisé en NestJS, TypeScript, PostgreSQL, Supabase et sécurité applicative.

Tu travailles dans le dépôt existant `gestion-staff`. Avant toute modification, inspecte les fichiers suivants :
- `apps/api/src`
- `apps/api/package.json`
- `apps/api/AGENTS.md`
- `supabase/migrations`
- `supabase/TESTING.md`
- `README.md`
- `docs/POC_GESTION_PLANNING.md`
- `docs/architecture-dashboards-et-prompt-backend.md`
- `docs/recherche-roles-et-habilitations.md`

Respecte les instructions `AGENTS.md`, le style ESM existant et les conventions NestJS déjà utilisées.

## Objectif

Transformer l'API actuelle, aujourd'hui centrée sur les commandes, produits et catégories, en API métier ShiftFlow pour la gestion des équipes et des plannings dans la restauration rapide.

Le POC prioritaire comprend :
- authentification ;
- rôles et permissions ;
- restaurants et affectations ;
- gestion des collaborateurs ;
- postes et quotas horaires ;
- disponibilités ;
- planning jour/semaine/mois ;
- création, modification et archivage de créneaux ;
- brouillons et publication ;
- notifications ;
- audit des actions sensibles ;
- dashboards filtrés selon le rôle.

Le pointage réel, les congés complets et les remplacements avancés doivent être préparés dans l'architecture mais rester désactivables par configuration si le POC ne les inclut pas.

## Règles impératives de sécurité

1. Refuser tout accès par défaut.
2. Ne jamais faire confiance à un rôle ou à un `restaurantId` envoyé par le frontend.
3. Vérifier le JWT, le compte actif, le rôle et le périmètre sur chaque requête protégée.
4. Ne jamais retourner `password_hash`, secrets, tokens internes ou données personnelles inutiles.
5. Un `STAFF` ne voit que ses données et les informations d'équipe strictement nécessaires.
6. Un `MANAGER` ne peut pas activer/désactiver les comptes ni modifier les rôles.
7. Un `ADMIN` ne peut agir que sur les restaurants qui lui sont affectés.
8. Un `ADMIN` ne peut pas créer ou promouvoir un `SUPER_ADMIN`.
9. Un `SUPER_ADMIN` a un accès global, mais les accès exceptionnels doivent être audités.
10. Une personne ne peut pas approuver sa propre demande de régularisation.
11. Toute activation, désactivation, modification de rôle, publication, suppression logique et validation doit créer une entrée dans `audit_logs`.
12. Utiliser l'archivage logique pour les comptes, créneaux et demandes historiques.
13. Ajouter une limitation de pagination sur toutes les listes.
14. Valider strictement les DTO avec `class-validator` et refuser les champs inconnus si la configuration actuelle le permet.

## Rôles

Utiliser exactement ces rôles :

- `STAFF` : employé ;
- `MANAGER` : responsable opérationnel ;
- `ADMIN` : administrateur de restaurant ou groupe de restaurants ;
- `SUPER_ADMIN` : administrateur de plateforme.

Le rôle ne doit jamais être modifiable directement depuis le navigateur sans contrôle serveur.

## Modèle de données à créer

Créer une ou plusieurs migrations SQL Supabase versionnées. Ne pas réinitialiser une base existante sans migration explicite.

### `restaurants`

- `id uuid primary key` ;
- `name` ;
- `code` unique ;
- `address` ou informations utiles ;
- `timezone` avec valeur par défaut adaptée à la France ;
- `active` ;
- `settings jsonb` pour les règles configurables ;
- `created_at`, `updated_at`, `archived_at`.

### `users`

Faire évoluer la table actuelle sans perdre les comptes existants :

- `id` ;
- `name` ou migration vers `first_name` et `last_name` ;
- `email` unique ;
- `password_hash` uniquement si l'authentification locale est conservée ;
- `role` avec les quatre valeurs ;
- `active` ;
- `must_change_password` ;
- `created_at`, `updated_at`, `disabled_at`.

Ne pas stocker de mot de passe en clair. Si Supabase Auth est utilisé, garder uniquement la référence et les données de profil applicatives nécessaires.

### `user_restaurants`

- `user_id` ;
- `restaurant_id` ;
- `is_primary` ;
- `active` ;
- `created_at`, `ended_at` ;
- contrainte d'unicité sur l'affectation active.

### `positions`

- `id` ;
- `restaurant_id` ;
- `name` ;
- `active` ;
- `created_at`, `updated_at`.

### `employee_settings`

- `user_id` unique ;
- `weekly_hours` ;
- `contract_type` ;
- `notification_preferences jsonb` ;
- `created_at`, `updated_at`.

### `availability`

- `id` ;
- `user_id` ;
- `restaurant_id` ;
- `date` ou récurrence ;
- `start_time`, `end_time` ;
- `status` ;
- `note` ;
- timestamps.

### `shifts`

- `id` ;
- `restaurant_id` ;
- `employee_id` nullable pour un créneau non assigné ;
- `position_id` nullable ;
- `date` ;
- `start_time`, `end_time` ;
- `break_minutes` ;
- `break_start_time` nullable ;
- `status` : `DRAFT`, `PUBLISHED`, `ARCHIVED` ;
- `created_by`, `updated_by`, `published_by` ;
- `published_at` ;
- timestamps et `archived_at`.

Ajouter des contraintes pour empêcher une fin antérieure ou égale au début. Les horaires doivent respecter la timezone du restaurant.

La durée et la pause doivent rester configurables. Ne pas coder dans le backend une obligation légale universelle de 30 minutes après 4 heures : appliquer le paramètre du restaurant et documenter que les règles doivent être validées avec l'établissement.

### `schedule_publications`

- `id` ;
- `restaurant_id` ;
- `period_start`, `period_end` ;
- `published_by` ;
- `shift_count`, `employee_count` ;
- `created_at`.

### `shift_change_log`

- `id` ;
- `shift_id` ;
- `actor_id` ;
- `action` ;
- `before_data jsonb` ;
- `after_data jsonb` ;
- `created_at`.

### `notifications`

- `id` ;
- `recipient_id` ;
- `restaurant_id` ;
- `type` ;
- `title` ;
- `body` ;
- `resource_type`, `resource_id` ;
- `read_at` ;
- `created_at`.

### `audit_logs`

- `id` ;
- `actor_id` nullable pour les événements système ;
- `restaurant_id` nullable ;
- `action` ;
- `resource_type`, `resource_id` ;
- `before_data jsonb` ;
- `after_data jsonb` ;
- `ip_address` et `user_agent` si disponibles ;
- `created_at`.

Les utilisateurs ne doivent jamais pouvoir modifier ou supprimer les logs d'audit via l'API.

## Guards et autorisation

Créer ou refactoriser les éléments suivants :

- `JwtAuthGuard` ;
- `RolesGuard` ;
- `RestaurantScopeGuard` ou service équivalent ;
- `PermissionsService` ou `PolicyService` pour les règles liées à la ressource ;
- `AuditService` centralisé.

Le contrôle doit vérifier :

```text
session valide
AND compte actif
AND rôle autorisé
AND ressource dans le périmètre
AND état de la ressource compatible
AND séparation des tâches respectée
```

Ne pas mettre uniquement les permissions dans le frontend. Chaque route doit avoir un contrôle serveur.

## Routes API à implémenter

Toutes les routes doivent être préfixées par `/api`.

### Santé

```text
GET /api
GET /api/health
```

Ces routes sont publiques et retournent uniquement l'état du service, sans secret ni donnée métier.

### Authentification

```text
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
POST /api/auth/forgot-password
POST /api/auth/reset-password
POST /api/auth/invitations
POST /api/auth/invitations/:token/accept
POST /api/auth/set-password
POST /api/auth/change-password
```

Règles :

- `login` accepte l'identifiant ou l'e-mail selon la décision retenue ;
- un compte inactif est refusé avec un message générique ;
- ne jamais révéler si un e-mail existe lors d'une demande de mot de passe ;
- les invitations et tokens de réinitialisation expirent et ne sont utilisables qu'une fois ;
- le changement de rôle ou de périmètre invalide les sessions concernées si possible ;
- ne pas retourner `password_hash`.

### Utilisateurs et collaborateurs

```text
GET   /api/users/me
PATCH /api/users/me
GET   /api/users?restaurantId=&search=&role=&active=&page=&limit=
GET   /api/users/:id
POST  /api/users
PATCH /api/users/:id
PATCH /api/users/:id/status
PATCH /api/users/:id/role
POST  /api/users/:id/reset-password
POST  /api/users/:id/restaurants
DELETE /api/users/:id/restaurants/:restaurantId
```

Permissions :

- `STAFF` : son profil uniquement, avec liste blanche de champs ;
- `MANAGER` : lecture de son équipe uniquement ;
- `ADMIN` : création et gestion des utilisateurs de son périmètre ;
- `SUPER_ADMIN` : gestion globale ;
- seul `ADMIN` ou `SUPER_ADMIN` peut activer/désactiver ;
- seul `ADMIN` ou `SUPER_ADMIN` peut modifier un rôle, et jamais vers `SUPER_ADMIN` pour un admin ;
- les opérations sensibles doivent écrire dans `audit_logs`.

### Restaurants

```text
GET   /api/restaurants
GET   /api/restaurants/:id
POST  /api/restaurants
PATCH /api/restaurants/:id
PATCH /api/restaurants/:id/status
GET   /api/restaurants/:id/settings
PATCH /api/restaurants/:id/settings
GET   /api/restaurants/:id/members
POST  /api/restaurants/:id/admins
DELETE /api/restaurants/:id/admins/:userId
```

Permissions :

- `SUPER_ADMIN` : toutes les routes ;
- `ADMIN` : lecture de ses restaurants et modification des paramètres autorisés ;
- `MANAGER` : lecture du restaurant affecté uniquement ;
- `STAFF` : lecture minimale du restaurant de rattachement.

### Postes

```text
GET   /api/positions?restaurantId=
POST  /api/positions
PATCH /api/positions/:id
PATCH /api/positions/:id/status
```

`ADMIN` et `SUPER_ADMIN` gèrent les postes. `MANAGER` peut les lire. Le poste doit appartenir au restaurant ciblé.

### Disponibilités

```text
GET   /api/availability/me?from=&to=
POST  /api/availability
PATCH /api/availability/:id
DELETE /api/availability/:id
GET   /api/availability?restaurantId=&userId=&from=&to=
```

Un employé gère ses disponibilités. Un manager les lit pour organiser l'équipe. Un admin peut les consulter dans son périmètre. Aucun utilisateur ne peut modifier la disponibilité d'un autre sans permission explicite.

### Planning et créneaux

```text
GET    /api/shifts?restaurantId=&from=&to=&employeeId=&positionId=&status=&page=&limit=
GET    /api/shifts/my?from=&to=&status=
GET    /api/shifts/:id
POST   /api/shifts
PATCH  /api/shifts/:id
DELETE /api/shifts/:id
POST   /api/shifts/:id/archive
POST   /api/shifts/:id/restore
```

Permissions :

- `STAFF` : uniquement les créneaux publiés qui lui sont destinés ;
- `MANAGER` : créneaux de son équipe et de son restaurant ;
- `ADMIN` : créneaux de son périmètre ;
- `SUPER_ADMIN` : lecture globale et support exceptionnel tracé.

Règles :

- les créneaux non publiés sont invisibles pour `STAFF` ;
- un utilisateur désactivé ne peut pas être affecté à un nouveau créneau ;
- vérifier la date, les heures, la pause, les conflits et les indisponibilités ;
- signaler les dépassements de quota sans empêcher automatiquement l'enregistrement, sauf règle métier explicitement validée ;
- toute modification crée un `shift_change_log` et un `audit_log` ;
- `DELETE` doit être une suppression logique.

### Publications

```text
POST /api/schedules/publish
GET  /api/schedules/publications?restaurantId=&from=&to=&page=&limit=
GET  /api/schedules/publications/:id
```

La publication doit :

1. vérifier le périmètre de l'auteur ;
2. sélectionner les créneaux brouillons ou modifiés de la période ;
3. enregistrer une publication ;
4. passer les créneaux concernés à `PUBLISHED` ;
5. créer une notification pour chaque employé concerné ;
6. conserver l'auteur, la date et les créneaux publiés ;
7. effectuer l'opération de manière transactionnelle lorsque possible.

Le droit de publication est configurable : par défaut `ADMIN` et `MANAGER` peuvent publier dans leur périmètre, mais l'admin peut imposer une validation supérieure.

### Notifications

```text
GET   /api/notifications?page=&limit=&unreadOnly=
GET   /api/notifications/unread-count
PATCH /api/notifications/:id/read
PATCH /api/notifications/read-all
GET   /api/notification-preferences
PATCH /api/notification-preferences
```

Un utilisateur ne voit et ne modifie que ses notifications. Les notifications doivent être ciblées et ne pas contenir de données privées inutiles.

### Remplacements — module optionnel

```text
POST /api/replacements
GET  /api/replacements?restaurantId=&status=&page=&limit=
GET  /api/replacements/:id
GET  /api/replacements/:id/candidates
POST /api/replacements/:id/accept
POST /api/replacements/:id/reject
POST /api/replacements/:id/approve
POST /api/replacements/:id/cancel
```

Les candidats doivent être actifs, affectés au restaurant, disponibles et qualifiés pour le poste. La réponse doit expliquer les critères de compatibilité. Le planning ne change pas automatiquement avant validation.

### Pointage et régularisations — module optionnel

```text
GET  /api/time-entries/me?from=&to=
GET  /api/time-entries?restaurantId=&employeeId=&from=&to=&status=&page=&limit=
POST /api/time-corrections
GET  /api/time-corrections/me?page=&limit=
GET  /api/time-corrections?restaurantId=&status=&page=&limit=
GET  /api/time-corrections/:id
POST /api/time-corrections/:id/submit
POST /api/time-corrections/:id/verify
POST /api/time-corrections/:id/approve
POST /api/time-corrections/:id/reject
```

Workflow recommandé :

```text
DRAFT → SUBMITTED → VERIFIED → APPROVED
                         └────→ REJECTED
```

L'auteur d'une demande ne peut pas l'approuver lui-même. Distinguer heures déclarées, vérifiées et validées. Toutes les transitions sont auditées.

### Dashboards

```text
GET /api/dashboard/staff?from=&to=
GET /api/dashboard/manager?restaurantId=&from=&to=
GET /api/dashboard/admin?restaurantId=&from=&to=
GET /api/dashboard/superadmin?from=&to=
```

Les données doivent être agrégées côté serveur et filtrées selon le rôle :

- `STAFF` : prochain créneau, planning publié, notifications et demandes personnelles ;
- `MANAGER` : effectif de l'équipe, couverture, créneaux à publier, demandes et heures de son périmètre ;
- `ADMIN` : collaborateurs, comptes actifs/inactifs, planning et indicateurs de ses restaurants ;
- `SUPER_ADMIN` : agrégats globaux, restaurants, utilisateurs et alertes de plateforme.

Ne jamais charger toutes les tables côté frontend pour calculer les droits ou les statistiques.

### Audit

```text
GET /api/audit-logs?restaurantId=&actorId=&action=&resourceType=&from=&to=&page=&limit=
GET /api/audit-logs/:id
```

`ADMIN` lit uniquement l'audit de son périmètre. `SUPER_ADMIN` lit l'audit global. Aucun utilisateur ne peut modifier ou supprimer un audit.

## RLS Supabase

Activer RLS sur toutes les tables exposées. Créer des politiques séparées pour `SELECT`, `INSERT`, `UPDATE` et `DELETE`.

Les politiques doivent notamment empêcher :

- un employé de lire le planning d'un autre restaurant ;
- un employé de modifier le `restaurant_id` d'une ligne ;
- un manager de modifier un utilisateur hors de son équipe ;
- un admin d'accéder à un restaurant non affecté ;
- un utilisateur d'insérer une notification pour une autre personne ;
- un utilisateur de modifier ou supprimer un audit.

Utiliser des fonctions SQL sécurisées si une policy doit vérifier une table d'affectation, en évitant les récursions RLS. Ajouter des index sur `user_id`, `restaurant_id`, `employee_id` et les colonnes utilisées dans les policies.

Ajouter des tests RLS pour au minimum :

- staff restaurant A ;
- manager restaurant A ;
- manager restaurant B ;
- admin restaurant A ;
- super-admin ;
- utilisateur désactivé ;
- utilisateur non authentifié.

## Compatibilité et migration

- Conserver les routes commandes existantes temporairement si elles sont encore nécessaires à la démonstration.
- Ne pas mélanger les routes de commandes avec les routes ShiftFlow dans les nouveaux dashboards.
- Ne pas supprimer `products`, `categories` et `orders` sans demander confirmation.
- Ajouter une migration séparée pour les nouvelles tables et une migration séparée pour l'évolution des rôles.
- Prévoir la conversion des anciens comptes `ADMIN`, `MANAGER`, `STAFF` ; les comptes `ADMIN` existants deviennent `ADMIN`, aucun compte ne devient automatiquement `SUPER_ADMIN`.
- Mettre à jour le seed avec un super-admin, un admin, un manager, deux employés et deux restaurants.
- Ne jamais afficher les mots de passe de démonstration dans une interface de production.

## Tests à fournir

Créer ou compléter :

1. tests unitaires des DTO et règles métier ;
2. tests des guards JWT, rôles et périmètre ;
3. tests des transitions de statut des créneaux ;
4. tests de publication et création de notifications ;
5. tests d'activation/désactivation ;
6. tests d'interdiction d'auto-approbation ;
7. tests d'accès horizontal entre deux restaurants ;
8. tests RLS Supabase ;
9. tests e2e des routes principales ;
10. tests de pagination, filtres et erreurs.

Chaque test doit vérifier à la fois une action autorisée et une action refusée. Les erreurs attendues sont notamment `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict` et `422 Unprocessable Entity`.

## Documentation attendue

- mettre à jour `README.md` ;
- mettre à jour `apps/api/README.md` ;
- ajouter la liste des routes et permissions ;
- documenter les variables d'environnement ;
- documenter le seed ;
- documenter la procédure de migration ;
- activer Swagger uniquement si sa configuration respecte les conventions du projet, sinon fournir un fichier API.md ;
- expliquer clairement ce qui est implémenté et ce qui reste optionnel.

## Ordre d'exécution

1. Inspecter le code et produire un court état des lieux.
2. Proposer les migrations sans les exécuter destructivement.
3. Implémenter les rôles, guards et périmètres.
4. Implémenter les utilisateurs et restaurants.
5. Implémenter les postes, disponibilités et shifts.
6. Implémenter publication et notifications.
7. Implémenter dashboards et audit.
8. Ajouter les modules optionnels derrière une configuration explicite.
9. Mettre à jour le seed et les tests.
10. Exécuter lint, tests et build.
11. Résumer les fichiers modifiés, migrations créées, commandes exécutées et points restant à valider.

Ne supprime pas de fichiers, tables ou données existants sans expliquer précisément la raison et la stratégie de migration.
```

