# ShiftFlow — Recherche sur les rôles et habilitations

## 1. Conclusion de la recherche

Le modèle recommandé n'est pas seulement un RBAC simple (« un rôle = un accès »). Il doit combiner :

1. **RBAC** : le rôle détermine les actions possibles ;
2. **périmètre** : l'utilisateur ne voit que les restaurants et équipes qui lui sont affectés ;
3. **état de la ressource** : un planning brouillon, publié ou archivé n'est pas accessible de la même façon ;
4. **séparation des tâches** : une personne ne doit pas toujours pouvoir demander, modifier et valider seule une opération sensible ;
5. **audit** : les actions importantes doivent être nominatives et historisées.

Cette approche suit les recommandations OWASP de refus par défaut, de moindre privilège, de contrôle à chaque requête et de prévention de l'escalade horizontale. Elle correspond également aux recommandations CNIL de limiter l'accès aux seules données nécessaires, de retirer les habilitations lors d'un changement de fonction ou de départ, et de revoir régulièrement les habilitations. Voir les sources en fin de document.

## 2. Modèle d'autorisation à retenir

Une décision d'accès doit répondre à cette formule :

```text
autoriser(action, ressource) si
  session valide
  ET compte actif
  ET permission accordée par le rôle
  ET ressource dans le périmètre de l'utilisateur
  ET état de la ressource compatible avec l'action
  ET règle de séparation des tâches respectée
```

Exemple : un manager peut modifier un créneau uniquement s'il est manager, actif, affecté au restaurant du créneau et si le planning n'est pas verrouillé par une clôture administrative.

Le frontend peut masquer les actions interdites, mais il ne constitue jamais une protection. L'API et les politiques RLS doivent refaire le contrôle.

## 3. Rôles définitifs recommandés

### STAFF — employé

Accès à ses propres données et aux informations d'équipe nécessaires à son travail. Il peut consulter son planning publié, ses notifications, ses demandes, ses heures personnelles et modifier uniquement les champs de profil autorisés.

Il ne peut pas consulter les e-mails privés, quotas, heures, absences ou demandes des collègues. Il ne peut pas créer ou modifier un créneau, attribuer un rôle, activer un compte ou voir l'audit.

### MANAGER — responsable opérationnel

Accès en lecture aux collaborateurs et au planning de son équipe ; création et modification des créneaux ; publication si la procédure du restaurant l'autorise ; gestion des remplacements et des demandes opérationnelles.

Il ne peut pas modifier les rôles, activer/désactiver les comptes, changer un quota contractuel ou consulter les données de tous les restaurants. Il peut préparer une correction de pointage mais ne devrait pas approuver seul une correction qu'il a créée.

### ADMIN — administrateur du restaurant / groupe

Accès administratif au périmètre qui lui est affecté. Il peut gérer les utilisateurs, les affectations, les paramètres du restaurant, les plannings, les publications, les indicateurs et les validations prévues par la procédure.

Il ne peut pas créer un super-admin ni accéder à un restaurant hors périmètre. Une action d'administration doit rester auditée, même si elle est autorisée.

### SUPER_ADMIN — administrateur plateforme

Accès global à la configuration de la plateforme, aux restaurants et aux administrateurs. Il gère le provisioning, les paramètres globaux, les incidents et l'audit global.

Il ne doit pas être utilisé pour les opérations quotidiennes d'un restaurant. Un accès exceptionnel à un planning doit être justifié, limité et journalisé. Il est recommandé de séparer, lorsque la plateforme grandira, l'administration technique de l'administration métier.

## 4. Matrice d'accès par ressource

Légende : `L` = lire, `C` = créer, `M` = modifier, `A` = approuver/publier, `X` = archiver/désactiver, `—` = interdit. Le symbole `soi` signifie uniquement ses propres données ; `scope` signifie les restaurants et équipes affectés.

| Ressource / action | STAFF | MANAGER | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|
| Son profil | L/M limité | L/M limité | L/M | L/M |
| Profil d'un collègue | L minimal | L scope | L/M scope | L/M global |
| Liste des utilisateurs | — | L équipe | L scope | L global |
| Créer un utilisateur | — | — | C scope | C global |
| Modifier identité d'un utilisateur | — | — | M scope | M global |
| Activer / désactiver un compte | — | — | M scope | M global |
| Réinitialiser un accès | — | — | C scope | C global |
| Modifier un rôle | — | — | M rôles autorisés | M global |
| Créer / gérer un restaurant | — | — | — | C/M/X global |
| Voir son planning publié | L soi | L équipe | L scope | L global |
| Voir un brouillon | — | L équipe | L scope | L global |
| Créer / modifier un créneau | — | C/M scope | C/M scope | Support global tracé |
| Supprimer un créneau | — | X scope avant verrouillage | X scope | Support global tracé |
| Publier un planning | — | A si autorisé | A scope | Support global tracé |
| Voir les disponibilités | L soi | L équipe | L scope | L global |
| Modifier ses disponibilités | C/M soi | C/M équipe si autorisé | C/M scope | M global |
| Voir quota / heures d'un collègue | — | L agrégé équipe | L scope | L global |
| Modifier quota contractuel | — | — | M scope | M global |
| Demander un remplacement | C soi | C scope | C scope | C global si support |
| Accepter un remplacement | C soi | C soi | C soi | C soi |
| Proposer / valider un remplacement | — | A scope | A scope | A global |
| Déclarer un oubli de pointage | C soi | C soi | C soi | C soi |
| Consulter une correction | L soi | L équipe | L scope | L global |
| Approuver une correction | — | A si non auteur | A scope si non auteur | A global si non auteur |
| Voir l'audit | — | L limité | L scope | L global |
| Modifier / supprimer l'audit | — | — | — | — |
| Paramètres globaux | — | — | — | C/M global |

## 5. Données visibles, champ par champ

### Employé consultant un collègue

Pour organiser un remplacement, l'employé peut éventuellement voir le prénom, l'initiale du nom, le poste, la disponibilité et la compatibilité avec le créneau. Il ne doit pas voir l'e-mail personnel, le quota contractuel, les absences détaillées, les heures réellement travaillées ou les demandes de pointage du collègue.

### Manager consultant son équipe

Le manager peut voir le nom, le rôle opérationnel, le poste qualifié, la disponibilité, les créneaux, le quota utile à la planification, les absences nécessaires à l'organisation et les demandes opérationnelles. Les données RH non nécessaires, comme les informations bancaires ou les pièces administratives, restent invisibles.

### Admin consultant un collaborateur

L'admin peut voir les données nécessaires à la gestion du compte : identité, e-mail de connexion, rôle, restaurants affectés, statut actif, quota de planification, historique des changements administratifs et demandes relevant de son périmètre.

### Super-admin

Le super-admin peut accéder aux informations globales nécessaires au support et à la gouvernance, mais les dashboards globaux doivent privilégier les agrégats. L'accès au détail personnel doit être réservé aux opérations justifiées et journalisées.

## 6. Actions qui doivent être séparées

La séparation des tâches est particulièrement importante pour :

- **habilitation** : une demande de nouveau rôle doit être validée par un responsable différent lorsque le contexte le permet ;
- **régularisation de pointage** : l'employé déclare, le manager vérifie, l'admin ou la direction valide ;
- **publication** : un manager peut préparer, puis un admin peut publier si le restaurant souhaite un contrôle à deux niveaux ;
- **accès exceptionnel** : un super-admin ne doit pas utiliser un accès de support permanent ;
- **audit** : aucune interface ne doit permettre de modifier ou supprimer les traces d'audit.

Pour un petit restaurant, il peut être nécessaire qu'une même personne cumule temporairement plusieurs fonctions. Dans ce cas, le système doit au minimum enregistrer l'auteur, afficher un avertissement et empêcher l'auto-approbation des demandes les plus sensibles lorsque c'est possible.

## 7. Cycle de vie des habilitations

### Arrivée

1. L'admin crée ou invite l'utilisateur.
2. Le compte est inactif tant que l'invitation n'est pas acceptée, selon la politique retenue.
3. L'utilisateur définit son mot de passe via un lien à durée limitée.
4. L'affectation restaurant et le rôle sont validés.
5. L'action est enregistrée dans `audit_logs`.

### Changement de poste ou de restaurant

1. L'ancien périmètre est retiré avant ou au moment du nouveau.
2. Les nouvelles permissions sont recalculées.
3. Les sessions ou tokens doivent être révoqués ou réévalués si le rôle change.
4. Les anciennes affectations restent dans l'historique, mais ne donnent plus accès aux données actuelles.

### Départ

1. Le compte est désactivé immédiatement.
2. Les sessions actives sont invalidées autant que possible.
3. Les affectations et invitations en attente sont retirées.
4. Les créneaux historiques sont conservés sans permettre la connexion.
5. Les données personnelles sont conservées ou supprimées selon la politique de conservation validée.

### Revue périodique

Prévoir une revue au moins annuelle des habilitations et une revue immédiate lors d'un changement de mission ou de contrat. La revue doit pouvoir répondre à : qui a accès à quel restaurant, à quelle donnée, pour quel rôle et depuis quand ?

## 8. Implémentation technique recommandée

### Côté NestJS

- `JwtAuthGuard` : authentifie la session ;
- `RolesGuard` : vérifie la permission liée au rôle ;
- `RestaurantScopeGuard` ou service de policy : vérifie l'affectation au restaurant ;
- policies métier : vérifient l'état de la ressource et l'auto-approbation ;
- DTO avec validation stricte et listes blanches de champs modifiables ;
- audit service centralisé pour les actions sensibles.

### Côté Supabase / PostgreSQL

- activer RLS sur chaque table exposée ;
- créer des politiques distinctes pour `SELECT`, `INSERT`, `UPDATE` et `DELETE` ;
- limiter les grants `anon` et `authenticated` aux opérations nécessaires ;
- utiliser `auth.uid()` pour l'identité ;
- stocker les données d'autorisation dans des données serveur fiables, pas dans des métadonnées modifiables par l'utilisateur ;
- indexer les colonnes utilisées par les politiques, notamment `user_id`, `restaurant_id` et les tables d'affectation ;
- tester les politiques avec un employé, un manager d'un autre restaurant, un admin et un super-admin.

Le rôle ne doit pas être déduit d'un champ envoyé par le navigateur. Les politiques RLS doivent empêcher qu'un utilisateur modifie une ligne pour la rattacher à un autre restaurant ou à un autre utilisateur.

## 9. Décisions métier à confirmer

Les sources de sécurité donnent les principes, mais ces points dépendent de l'organisation réelle :

- le manager peut-il publier directement ou faut-il une validation admin ?
- l'admin peut-il voir plusieurs restaurants ou un seul ?
- la direction doit-elle être un rôle distinct d'`ADMIN` ?
- un employé peut-il voir le prénom d'un candidat au remplacement ?
- qui valide définitivement un oubli de pointage ?
- quelle durée de conservation appliquer aux plannings, pointages et audits ?
- faut-il imposer le MFA au super-admin et aux admins ?

Recommandation pour le POC : conserver quatre rôles, limiter l'admin à son périmètre, interdire au manager la gestion des comptes, et imposer au moins une validation distincte pour les régularisations de pointage.

## 10. Sources consultées

- [OWASP — Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) : refus par défaut, moindre privilège, contrôle à chaque requête et prévention de l'escalade horizontale.
- [Supabase — Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) : RLS par table et par opération, `auth.uid()`, grants, tests et précautions sur les claims JWT.
- [CNIL — Gérer les habilitations](https://www.cnil.fr/fr/securite-gerer-les-habilitations) : profils d'habilitation, retrait des accès et revue régulière.
- [CNIL — Référentiel gestion des ressources humaines](https://www.cnil.fr/sites/cnil/files/2023-09/referentiel_gestion_des_ressources_humaines.pdf) : accès aux seules données nécessaires aux missions des personnes habilitées.
- [CNIL — Accès aux locaux et contrôle des horaires](https://cnil.fr/fr/acces-locaux-controle-des-horaires-au-travail) : identifiants individuels et traçabilité des accès aux données d'horaires.
- [NIST — RBAC](https://csrc.nist.gov/Projects/Role-Based-Access-Control/faqs) : rôles, permissions, hiérarchie et séparation statique/dynamique des tâches.
- [NIST — Separation of Duty](https://csrc.nist.gov/glossary/term/Separation_of_Duty) : interdiction de concentrer suffisamment de privilèges pour qu'une personne puisse abuser seule du système.

