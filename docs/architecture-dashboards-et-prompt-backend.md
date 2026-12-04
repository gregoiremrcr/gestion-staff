# ShiftFlow — Dashboards, droits et prompt backend

## 1. Principe général

Les dashboards ne doivent pas être trois applications séparées. Il est préférable d'avoir une même base d'interface et une navigation adaptée au rôle, avec des données différentes selon le rôle et des permissions vérifiées par l'API sur chaque action.

Masquer un bouton dans le frontend ne suffit pas : un utilisateur ne doit pas pouvoir appeler directement une route protégée depuis un outil réseau.

Le backend actuel possède `ADMIN`, `MANAGER` et `STAFF`, mais pas de `SUPER_ADMIN`. Il contient aussi des tables de commandes et de produits qui ne correspondent pas au besoin ShiftFlow. Le modèle cible doit donc introduire les entités de planning et un contrôle d'accès par restaurant.

## 2. Rôles recommandés

### SUPER_ADMIN — administrateur de la plateforme

Périmètre : tous les restaurants et toute la plateforme.

Peut créer, modifier, désactiver et réactiver un restaurant ; gérer les comptes administrateurs ; consulter tous les restaurants, utilisateurs et indicateurs ; modifier les paramètres globaux ; consulter les journaux d'audit ; suspendre un compte ou forcer une réinitialisation de mot de passe.

Il ne doit pas modifier les horaires opérationnels d'un restaurant au quotidien, sauf mode de support explicitement tracé.

### ADMIN — administrateur d'un restaurant ou groupe de restaurants

Périmètre : les restaurants qui lui sont affectés.

Peut voir les collaborateurs, créer un employé ou manager, modifier les comptes, activer/désactiver les comptes, envoyer une invitation, attribuer un rôle autorisé, gérer les plannings, postes, disponibilités et remplacements, publier un planning, consulter les heures et demandes de régularisation.

Ne peut pas créer un autre `SUPER_ADMIN`, accéder aux restaurants hors périmètre ni supprimer définitivement des données historiques.

### MANAGER — responsable opérationnel

Périmètre : les restaurants explicitement affectés.

Peut consulter son équipe, créer/modifier/supprimer/publier des créneaux, gérer les remplacements, consulter les disponibilités, traiter les corrections de pointage et voir les indicateurs opérationnels.

Recommandation : un manager ne peut pas activer/désactiver des comptes, changer les rôles ni modifier les données sensibles d'un utilisateur. Ces actions restent réservées à `ADMIN` et `SUPER_ADMIN`.

### STAFF — employé

Périmètre : ses propres données et les informations d'équipe strictement nécessaires à son planning.

Peut consulter son planning publié, recevoir ses notifications, consulter son profil, déclarer une indisponibilité ou demander un congé si le module est activé, demander/répondre à un remplacement et déclarer/suivre un oubli de pointage.

Il ne peut pas voir les informations privées des autres employés, modifier un planning, activer/désactiver un compte ni accéder aux indicateurs globaux.

## 3. Ce que voit chaque dashboard

### Dashboard employé — `/dashboard`

Interface simple et centrée sur l'action immédiate.

En-tête : nom, restaurant de rattachement, notifications, profil et déconnexion.

Bloc principal : prochain créneau avec date, heure, poste, pause et restaurant ; bouton « Voir mon planning » ; état de publication ou modification récente.

Sections :

1. **Mon planning** : vues jour, semaine et mois, uniquement pour ses créneaux.
2. **Notifications** : publication, modification, suppression, remplacement et réponses.
3. **Mes demandes** : remplacements, indisponibilités, congés ou régularisations, avec statut.
4. **Mes heures** : heures planifiées et, si activé, heures déclarées, vérifiées et validées.
5. **Mon profil** : identité, e-mail, rôle, restaurant et préférences. Les champs administratifs sont en lecture seule.

L'employé ne voit pas la liste complète des comptes, les données privées des collègues, les quotas des autres personnes, les données d'audit ou les paramètres du restaurant.

### Dashboard manager / admin — `/admin` ou `/manager`

Le manager et l'admin peuvent partager la même structure visuelle, mais pas les mêmes actions.

En-tête : restaurant sélectionné si l'utilisateur en gère plusieurs, période, notifications, profil et déconnexion.

Cartes : effectif actif, collaborateurs planifiés aujourd'hui, créneaux non couverts, modifications à publier, demandes en attente et heures planifiées par rapport au quota.

Navigation :

1. **Vue d'ensemble** : indicateurs et actions urgentes.
2. **Planning** : calendrier jour/semaine/mois, filtres par employé, poste et statut.
3. **Créer un créneau** : employé, date, horaires, poste et pause automatique au-delà de 4 heures.
4. **Remplacements** : créneaux à couvrir, suggestions disponibles et validation.
5. **Collaborateurs** : liste filtrable, profil, rôle, heures hebdomadaires et statut du compte.
6. **Demandes** : congés, indisponibilités, corrections de pointage et remplacements.
7. **Notifications / publication** : aperçu des changements avant envoi et historique.
8. **Rapports** : heures, absences, couverture et délais de traitement.

| Fonction | Manager | Admin |
|---|---:|---:|
| Consulter, modifier et publier le planning | Oui | Oui |
| Gérer les remplacements | Oui | Oui |
| Voir les collaborateurs | Équipe affectée | Tout le périmètre |
| Créer un utilisateur | Non | Oui |
| Modifier un rôle | Non | Oui |
| Activer/désactiver un compte | Non | Oui |
| Modifier le quota contractuel | Non | Oui, avec traçabilité |
| Gérer les restaurants | Non | Non |
| Voir les journaux d'audit | Limité | Oui |

### Dashboard super-admin — `/superadmin`

Ce dashboard est orienté supervision de la plateforme et ne doit pas être une copie du dashboard restaurant.

Cartes : restaurants actifs, utilisateurs actifs, invitations en attente, restaurants nécessitant une action, activité récente et volume global de plannings publiés/demandes.

Navigation :

1. **Vue globale** : indicateurs de tous les restaurants.
2. **Restaurants** : créer, activer, désactiver, paramétrer et consulter un restaurant.
3. **Administrateurs** : affecter un admin à un restaurant et gérer son accès.
4. **Utilisateurs** : recherche globale, sans modification opérationnelle non tracée.
5. **Paramètres globaux** : règles, postes, notifications et sécurité.
6. **Audit** : connexions, rôles, activations, publications et validations.
7. **Support / accès temporaire** : facultatif ; toute impersonation doit être limitée dans le temps et enregistrée.

Le super-admin voit les métriques globales, mais les détails privés d'un employé ne doivent pas être exposés inutilement dans les synthèses.

## 4. Comment implémenter la différence des dashboards

Après la connexion, l'API renvoie un utilisateur sécurisé :

```json
{
  "id": "uuid",
  "firstName": "Sarah",
  "lastName": "Moreau",
  "role": "ADMIN",
  "restaurantIds": ["uuid"],
  "active": true
}
```

Le frontend utilise `role` pour choisir la navigation et la page d'accueil : `STAFF` → `/dashboard`, `MANAGER` → `/manager`, `ADMIN` → `/admin`, `SUPER_ADMIN` → `/superadmin`.

Mais le backend vérifie systématiquement que le JWT est valide, que le compte est actif, que le rôle a le droit d'appeler la route, que l'utilisateur appartient au restaurant ciblé et que la ressource demandée appartient à ce périmètre. Les actions sensibles sont enregistrées dans l'audit.

Le frontend peut afficher ou désactiver un bouton selon les permissions reçues par `/auth/me`, mais la sécurité réelle repose sur les guards et les requêtes filtrées du backend.

## 5. Modèle de données cible

Tables Supabase principales :

- `restaurants` : établissement, statut, timezone et paramètres ;
- `users` : identité, rôle, compte actif, mot de passe géré par Supabase Auth ;
- `user_restaurants` : affectation à un ou plusieurs restaurants ;
- `positions` : postes disponibles ;
- `employee_settings` : quota hebdomadaire, contrat et préférences ;
- `availability` : disponibilités et indisponibilités ;
- `shifts` : restaurant, employé, date, début, fin, pause, poste et statut ;
- `schedule_publications` : publication, auteur, période et date d'envoi ;
- `shift_change_log` : historique des changements ;
- `replacement_requests` : créneau, demandeur, candidats, statut et validateur ;
- `notifications` : destinataire, type, contenu, état lu/non lu et lien ;
- `time_entries` et `time_correction_requests` : pointage et régularisations si activés ;
- `audit_logs` : acteur, action, ressource, valeurs avant/après, IP et date.

Utiliser un archivage logique (`active`, `archived_at`, `disabled_at`) plutôt qu'une suppression physique des comptes et des créneaux déjà publiés.

## 6. Prompt prêt à utiliser pour développer le backend

```text
Tu es un développeur backend senior spécialisé en NestJS, TypeScript, PostgreSQL et Supabase.

Contexte : le projet est une webapp appelée ShiftFlow pour gérer les plannings d'équipes de restauration rapide. Le backend est dans apps/api, utilise NestJS, JWT et Supabase via une API REST. La base actuelle contient ADMIN, MANAGER et STAFF, ainsi que des tables de commandes qui ne correspondent pas au nouveau périmètre. Fais évoluer le backend vers la gestion du staff sans casser l'authentification existante plus que nécessaire.

Objectif : implémenter une API sécurisée et multi-restaurant pour les dashboards SUPER_ADMIN, ADMIN, MANAGER et STAFF.

Rôles : SUPER_ADMIN a un accès global ; ADMIN gère les restaurants qui lui sont affectés, les utilisateurs et les plannings ; MANAGER gère les créneaux, publications, remplacements et demandes mais ne peut pas changer les rôles ni activer/désactiver les comptes ; STAFF accède à son planning publié, son profil, ses notifications et ses propres demandes.

Sécurité obligatoire :
1. Ne jamais faire confiance au rôle envoyé par le frontend.
2. Ajouter JwtAuthGuard, RolesGuard et RestaurantScopeGuard.
3. Vérifier rôle et appartenance au restaurant sur chaque route.
4. Refuser toute lecture d'une ressource hors périmètre.
5. Un compte inactif ne peut pas se connecter ni appeler l'API.
6. Ne jamais retourner password_hash, secrets ou données personnelles inutiles.
7. Utiliser Supabase Auth pour les mots de passe si possible ; sinon bcrypt uniquement côté serveur.
8. Journaliser activation, désactivation, changement de rôle, changements/publications de planning, validations et changements de restaurant.
9. Utiliser l'archivage logique et éviter la suppression physique des données historiques.

Créer les migrations Supabase pour : restaurants, users (avec role, active, first_name, last_name), user_restaurants, positions, employee_settings, availability, shifts, schedule_publications, shift_change_log, replacement_requests, notifications, time_entries, time_correction_requests et audit_logs. Ajouter clés étrangères, index, timestamps, contraintes, timezone du restaurant et Row Level Security.

Créer des modules NestJS séparés : auth, users, restaurants, planning, replacements, notifications, time-tracking, audit et dashboard. Créer des DTO validés et conserver le style ESM déjà présent.

Routes minimales :
- Auth : POST /api/auth/login, GET /api/auth/me, POST /api/auth/invitations, POST /api/auth/set-password.
- Users : GET /api/users/me, GET/POST /api/users, PATCH /api/users/:id, PATCH /api/users/:id/status, PATCH /api/users/:id/role, POST /api/users/:id/reset-password.
- Restaurants : GET/POST /api/restaurants, PATCH /api/restaurants/:id, PATCH /api/restaurants/:id/status, POST /api/restaurants/:id/admins.
- Planning : GET /api/shifts?restaurantId=&from=&to=&userId=&status=, POST/PATCH /api/shifts, DELETE /api/shifts/:id avec archivage, POST /api/schedules/publish, GET /api/schedules/publications, GET /api/shifts/my.
- Replacements : POST/GET /api/replacements, POST /api/replacements/:id/accept, /approve, /reject et GET /api/replacements/:id/candidates.
- Notifications : GET /api/notifications, PATCH /api/notifications/:id/read, PATCH /api/notifications/read-all.
- Pointage optionnel : POST /api/time-corrections, GET /api/time-corrections/my, GET /api/time-corrections, POST /api/time-corrections/:id/submit, /approve et /reject.
- Dashboards : GET /api/dashboard/staff, /manager, /admin et /superadmin.

Règles planning : un créneau appartient à un restaurant ; il peut être assigné ou non assigné ; début et fin sont obligatoires et cohérents ; au-delà de 4 heures une pause doit être demandée ou calculée ; un planning non publié n'est visible que par les rôles de gestion ; toute publication crée un historique et des notifications ciblées ; conflits, indisponibilités et quotas doivent être signalés ; toute modification publiée est traçable.

Règles remplacement : suggérer seulement des collaborateurs actifs, affectés au restaurant, disponibles et qualifiés ; retourner les critères de compatibilité ; ne jamais changer automatiquement le planning sans validation ; notifier le demandeur, le candidat et le manager.

Dashboards : retourner des agrégats paginés et filtrés par rôle, sans charger toute la base côté frontend. Le dashboard STAFF ne retourne que ses données ; MANAGER retourne son périmètre opérationnel ; ADMIN retourne son périmètre administratif ; SUPER_ADMIN retourne les synthèses globales.

Qualité : écrire des tests unitaires pour guards, permissions et transitions ; des tests d'intégration pour les routes principales ; documenter l'API ; retourner des erreurs 401, 403, 404, 409 et 422 cohérentes ; fournir un seed avec un super-admin, un admin, un manager, deux employés et deux restaurants. Inspecter d'abord le code existant, proposer les migrations, implémenter les guards et modules puis les routes et dashboards. Ne supprimer aucune donnée existante sans expliquer la migration.
```

## 7. Ordre conseillé de réalisation

1. Remplacer le modèle de rôles par `SUPER_ADMIN`, `ADMIN`, `MANAGER`, `STAFF`.
2. Ajouter restaurants et affectations utilisateur-restaurant.
3. Mettre en place les guards de rôle et de périmètre.
4. Implémenter utilisateurs et activation/désactivation.
5. Implémenter planning, publication et notifications.
6. Construire les trois expériences de dashboard à partir des mêmes données filtrées.
7. Ajouter les remplacements.
8. Ajouter le pointage seulement après validation du périmètre.

