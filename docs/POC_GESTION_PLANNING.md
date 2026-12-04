# POC — ShiftFlow

## 1. Objet du document

Ce document décrit le périmètre fonctionnel et technique du prototype de la webapp de gestion de planning pour un restaurant. Il sert de référence commune pour la conception, la réalisation, la démonstration et la validation du POC.

Le POC couvre en priorité la gestion des collaborateurs, la création et la consultation des plannings, la publication des changements et les notifications dans l’application. Le pointage, les congés et les remplacements avancés sont documentés comme évolutions ultérieures.

## 2. Objectif produit

Remplacer les plannings papier et les échanges informels par un espace unique, simple et responsive permettant de :

- gérer les comptes et les rôles du restaurant ;
- construire un planning jour, semaine ou mois ;
- contrôler les horaires et les pauses ;
- publier les modifications auprès des personnes concernées ;
- donner aux collaborateurs une vision claire de leurs prochains créneaux ;
- suivre les heures planifiées par rapport au quota hebdomadaire.

## 3. Périmètre du POC

### Inclus

1. Authentification par identifiant ou adresse e-mail et mot de passe.
2. Rôles `STAFF`, `MANAGER` et `ADMIN/SUPER ADMIN`.
3. Création, modification, activation et désactivation de collaborateurs.
4. Liste filtrable des collaborateurs.
5. Consultation du planning en vue jour, semaine et mois.
6. Création, modification et suppression d’un créneau.
7. Gestion automatique d’une pause pour les créneaux de plus de quatre heures.
8. Filtres par collaborateur.
9. Publication du planning et notification des personnes concernées.
10. Tableau de bord d’accueil.
11. Centre de notifications.
12. Page profil.
13. Indicateur des heures planifiées comparées au quota hebdomadaire.
14. Historique minimal des publications et modifications.

### Hors périmètre du POC

- système de pointage réel et badgeage ;
- gestion des congés et absences ;
- échange de créneau entre employés avec workflow d’acceptation ;
- calcul juridique complet du temps de travail ;
- notifications SMS, WhatsApp ou push natives ;
- gestion multi-restaurants avancée ;
- paie et export comptable.

## 4. Utilisateurs et habilitations

| Fonctionnalité | Employé | Manager / admin restaurant | Super-admin plateforme |
|---|---:|---:|---:|
| Se connecter et consulter son espace | Oui | Oui | Oui |
| Consulter le planning de l’établissement | Oui | Oui | Oui |
| Consulter ses créneaux | Oui | Oui | Oui |
| Créer, modifier ou supprimer un créneau | Non | Oui | Oui |
| Publier le planning | Non | Oui | Oui |
| Consulter les collaborateurs | Non ou lecture limitée | Oui | Oui |
| Créer et modifier un collaborateur | Non | Oui | Oui |
| Activer ou désactiver un compte | Non | Oui | Oui |
| Attribuer un rôle | Non | Oui, selon son périmètre | Oui |
| Consulter les quotas horaires | Son quota | Toute l’équipe | Toute la plateforme |
| Administrer les restaurants | Non | Non | Oui |

Le frontend peut masquer les actions interdites, mais l’API doit contrôler les droits côté serveur.

## 5. Parcours fonctionnels

### 5.1 Première connexion

1. L’administrateur crée le compte depuis la gestion du personnel.
2. Le système génère un lien d’activation à durée limitée ou un mot de passe temporaire.
3. Le collaborateur ouvre le lien, définit son mot de passe et valide les conditions d’utilisation.
4. À la première connexion avec un mot de passe temporaire, le changement est obligatoire.
5. Le compte devient utilisable si son statut est actif.

### 5.2 Connexion

La page permet de saisir l’identifiant ou l’e-mail et le mot de passe. Elle affiche un message générique en cas d’échec, sans révéler si le compte existe. Un lien « Mot de passe oublié » permet de demander une réinitialisation.

Une page de connexion séparée peut être proposée au super-admin. Dans le POC, le compte de démonstration est `admin@restaurant.fr / Admin123!`.

### 5.3 Gestion d’un collaborateur

Le formulaire comporte les champs obligatoires suivants :

- identifiant unique ;
- prénom ;
- nom ;
- e-mail ;
- rôle ;
- heures contractuelles par semaine ;
- statut actif ou désactivé.

L’administrateur peut modifier les informations, déclencher un lien de création de mot de passe, générer un mot de passe temporaire ou désactiver le compte. Une confirmation est demandée avant toute désactivation.

La liste est filtrable par nom, rôle et statut. Chaque ligne affiche le nom, l’e-mail, le rôle, le quota, les heures planifiées et le statut.

### 5.4 Création d’un créneau

1. Cliquer sur « Nouveau créneau ».
2. Sélectionner un collaborateur actif.
3. Sélectionner une date.
4. Saisir l’heure de début et l’heure de fin.
5. Sélectionner le poste ou la fonction.
6. Si la durée dépasse quatre heures, afficher la pause et proposer 30 minutes par défaut.
7. Valider.

Le système refuse une heure de fin antérieure ou égale à l’heure de début, un collaborateur désactivé et une date invalide. Le créneau est enregistré comme brouillon jusqu’à publication.

### 5.5 Consultation et modification du planning

Le planning propose trois vues :

- **Jour** : créneaux détaillés de la journée sélectionnée ;
- **Semaine** : grille des sept jours avec positionnement horaire ;
- **Mois** : synthèse des créneaux par date.

Un filtre permet de n’afficher qu’un collaborateur. Chaque créneau affiche le nom, les horaires, le poste, la pause et son état brouillon/publié. Un manager peut modifier ou supprimer un créneau. Toute modification crée une entrée d’historique.

### 5.6 Publication

Le bouton « Publier le planning » publie les créneaux modifiés ou non publiés. Une confirmation indique le nombre de personnes et de créneaux concernés. Une notification in-app est créée pour chaque collaborateur concerné. Le manager peut distinguer les éléments publiés des brouillons.

### 5.7 Notifications

Le centre regroupe au minimum : publication du planning, changement d’horaire, suppression d’un créneau et rappel d’une action. Une notification contient un titre, un détail, une date, un état lu/non lu et un lien éventuel vers le planning. L’utilisateur peut tout marquer comme lu et gérer ses préférences.

### 5.8 Tableau de bord

L’accueil affiche :

- le prochain créneau ou les équipes du jour ;
- le nombre de créneaux de la semaine ;
- le nombre de collaborateurs actifs ;
- le total d’heures planifiées ;
- le nombre de créneaux non publiés ;
- les dernières notifications ;
- le suivi des quotas horaires.

## 6. Règles métier

1. Un e-mail et un identifiant ne peuvent être utilisés que par un seul compte.
2. Un compte désactivé ne peut pas se connecter ni être sélectionné dans un nouveau créneau.
3. Un manager ne peut gérer que les collaborateurs et plannings de son établissement.
4. Un employé consulte le planning publié de son établissement et voit prioritairement ses propres créneaux.
5. Une durée strictement supérieure à quatre heures déclenche la gestion d’une pause.
6. La durée travaillée est calculée ainsi : heure de fin − heure de début − pause.
7. Les heures planifiées sont comparées au quota hebdomadaire de chaque collaborateur.
8. Un dépassement de quota est signalé, mais n’est pas bloqué dans le POC ; la règle devra être validée juridiquement.
9. Un créneau nouvellement créé ou modifié est un brouillon jusqu’à publication.
10. Une suppression publiée doit générer une notification pour les personnes concernées.
11. Toute action d’administration est journalisée avec son auteur et sa date.

## 7. Modèle de données cible

### `users`

`id`, `username`, `first_name`, `last_name`, `email`, `password_hash`, `role`, `weekly_hours`, `is_active`, `must_change_password`, `restaurant_id`, `created_at`, `updated_at`.

### `shifts`

`id`, `restaurant_id`, `employee_id`, `date`, `start_time`, `end_time`, `break_minutes`, `job`, `status`, `created_by`, `updated_by`, `published_at`, `created_at`, `updated_at`.

### `notifications`

`id`, `user_id`, `type`, `title`, `message`, `link`, `is_read`, `created_at`.

### `audit_logs`

`id`, `actor_id`, `entity_type`, `entity_id`, `action`, `before_data`, `after_data`, `created_at`.

## 8. API REST attendue

Toutes les routes sont préfixées par `/api` et protégées par JWT lorsque nécessaire.

```text
POST   /auth/login
POST   /auth/forgot-password
POST   /auth/reset-password
GET    /auth/me

GET    /users?search=&role=&active=
POST   /users
GET    /users/:id
PATCH  /users/:id
POST   /users/:id/temporary-password
POST   /users/:id/activate
POST   /users/:id/deactivate

GET    /shifts?from=&to=&employeeId=&status=
POST   /shifts
GET    /shifts/:id
PATCH  /shifts/:id
DELETE /shifts/:id
POST   /shifts/publish

GET    /notifications
PATCH  /notifications/:id/read
POST   /notifications/read-all
GET    /analytics/schedule
GET    /audit-logs
```

## 9. Écrans du POC

1. Connexion employé / manager.
2. Connexion super-admin, si séparée dans la maquette.
3. Accueil / tableau de bord.
4. Planning jour, semaine et mois.
5. Modal de création et d’édition d’un créneau.
6. Liste des collaborateurs.
7. Création et édition d’un collaborateur.
8. Centre de notifications.
9. Profil et préférences.
10. Historique minimal des modifications pour les administrateurs.

L’interface est responsive, utilisable sur ordinateur, tablette et mobile. Les actions principales restent accessibles sans navigation complexe : consulter, ajouter, publier et filtrer.

## 10. Critères d’acceptation

- Un administrateur peut créer un collaborateur avec tous les champs obligatoires.
- Un compte peut être activé, désactivé et réactivé.
- Un utilisateur désactivé ne peut plus se connecter.
- Un manager peut créer un créneau avec collaborateur, date, horaires, poste et pause.
- Une pause apparaît automatiquement pour un créneau de plus de quatre heures.
- Le créneau peut être modifié et supprimé.
- Le planning est consultable en jour, semaine et mois.
- Le filtre par collaborateur fonctionne dans toutes les vues pertinentes.
- Les brouillons et créneaux publiés sont différenciés visuellement.
- La publication crée une notification pour les collaborateurs concernés.
- Le centre de notifications permet de marquer les éléments comme lus.
- Le tableau de bord présente les créneaux, effectifs, heures et anomalies principales.
- Les heures planifiées sont comparées au quota hebdomadaire.
- Les permissions sont contrôlées par l’API et pas uniquement par l’interface.
- Les actions sensibles sont traçables.

## 11. Données de démonstration

Le POC doit être livré avec un jeu de données permettant une démonstration immédiate :

- un administrateur ;
- un manager ;
- au moins quatre employés actifs ;
- un compte désactivé ;
- une semaine contenant des créneaux publiés et un brouillon ;
- un créneau de plus de quatre heures avec pause ;
- plusieurs notifications lues et non lues ;
- au moins un collaborateur proche ou au-dessus de son quota.

## 12. Sécurité et conformité

- Ne jamais exposer la clé serveur Supabase au navigateur.
- Stocker les mots de passe sous forme de hash robuste.
- Utiliser un lien d’activation et de réinitialisation à durée limitée.
- Prévoir un cookie `httpOnly`, `secure` et `sameSite` en production ; le `localStorage` est accepté uniquement pour le POC.
- Limiter les données personnelles au nécessaire.
- Prévoir la suppression ou l’anonymisation selon les règles RGPD applicables.
- Protéger les routes par rôle côté serveur.
- Journaliser les changements de planning et les changements de droits.
- Valider ultérieurement les règles relatives aux pauses, mineurs, durées maximales et repos avec l’établissement.

## 13. Plan de réalisation recommandé

### Lot 1 — socle

Authentification, rôles, structure de navigation, comptes de démonstration et modèle utilisateur.

### Lot 2 — personnel

Liste, recherche, filtres, formulaire collaborateur, statut actif/désactivé et invitation.

### Lot 3 — planning

Modèle des créneaux, calendrier semaine, création, modification, suppression et gestion des pauses.

### Lot 4 — publication

Brouillon/publié, notifications, centre de notifications et historique minimal.

### Lot 5 — pilotage

Accueil, quotas horaires, états vides, erreurs, responsive, accessibilité et données de démonstration.

## 14. Évolutions après le POC

- demandes de remplacement avec suggestions de collaborateurs disponibles ;
- disponibilités et contraintes par employé ;
- congés et absences ;
- pointage et régularisation auditée ;
- notifications e-mail ou push paramétrables ;
- multi-sites et droits par restaurant ;
- export PDF, Excel ou calendrier ;
- indicateurs de couverture, sous-effectif, modifications et conformité.

## 15. Points à valider avant production

1. Le pointage est-il bien hors du POC ?
2. Les heures supplémentaires doivent-elles être bloquées ou seulement signalées ?
3. Quelle règle de pause doit être appliquée exactement ?
4. Un remplacement doit-il être accepté par l’employé puis validé par le manager ?
5. Quels canaux de notification sont autorisés ?
6. Quels rôles peuvent accéder à plusieurs restaurants ?
7. Quelle durée de conservation appliquer aux données et aux journaux ?
8. Quelles règles spécifiques s’appliquent aux mineurs et aux temps de repos ?

## 16. Conclusion

Le POC ShiftFlow doit démontrer une chaîne complète et cohérente : un administrateur gère son équipe, crée une semaine de planning, contrôle les pauses et les quotas, publie les changements, puis chaque collaborateur retrouve ses horaires et ses notifications dans un espace unique. Cette chaîne constitue le MVP prioritaire avant l’ajout du pointage, des remplacements et de la gestion multi-sites.
