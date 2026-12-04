# ShiftFlow — Fonctionnalités du produit

Document de consolidation des informations fournies pour cadrer les fonctionnalités de la webapp de gestion du staff.

## 1. Périmètre et objectif

ShiftFlow est une webapp responsive, pensée mobile d'abord, destinée aux établissements de restauration rapide. Elle doit remplacer les plannings papier et limiter les échanges informels hors temps de travail.

La première cible est McDonald's Paris Sud, qui compte 16 restaurants. Le besoin principal est de permettre aux employés de consulter un planning fiable et actualisé, tandis que les managers disposent d'un outil centralisé pour créer, modifier et publier les horaires.

Objectifs produit :

- centraliser les plannings et leurs modifications ;
- informer rapidement les personnes concernées ;
- réduire les erreurs humaines, les impressions et les vérifications répétées ;
- faire gagner du temps aux managers ;
- préserver la déconnexion des employés en dehors du travail ;
- préparer, si le périmètre est confirmé, un suivi traçable des pointages et régularisations.

## 2. Utilisateurs et droits

### Employé

- se connecter à son espace ;
- consulter son planning en vue jour, semaine ou mois ;
- voir ses horaires, son poste et sa pause éventuelle ;
- recevoir les notifications de publication ou de modification ;
- consulter son profil et ses informations utiles ;
- déclarer un oubli de pointage si le module est activé ;
- demander ou accepter un remplacement selon les règles définies par le manager.

### Manager / administrateur du restaurant

- consulter le planning de l'équipe ;
- créer, modifier, supprimer et publier des créneaux ;
- filtrer les collaborateurs ;
- gérer les employés et leurs rôles ;
- traiter les remplacements ;
- consulter les anomalies de pointage et transmettre ou valider les régularisations selon le circuit retenu.

### Direction / responsable habilité

- superviser les équipes et les plannings ;
- accéder aux demandes de régularisation qui nécessitent une validation ;
- consulter les historiques et indicateurs.

### Super-administrateur de la plateforme

- administrer les comptes et les restaurants ;
- disposer des fonctionnalités d'un administrateur ;
- gérer le paramétrage global et les accès de back-office.

## 3. Authentification et gestion des comptes

### Connexion

- page de connexion pour employés et managers ;
- page de connexion distincte pour le super-administrateur ;
- connexion par identifiant et mot de passe ;
- comptes initiaux créés depuis le back-office ;
- lien envoyé par un administrateur pour définir le premier mot de passe ;
- mot de passe temporaire avec changement obligatoire à la première connexion ;
- désactivation et réactivation d'un compte.

### Gestion du personnel

Un administrateur peut créer et modifier un collaborateur avec les champs suivants :

- identifiant ;
- nom et prénom ;
- adresse e-mail professionnelle ou personnelle ;
- rôle ;
- volume d'heures prévu par semaine ;
- statut actif ou désactivé.

La liste des collaborateurs doit être consultable et filtrable, au minimum par nom, rôle et statut.

## 4. Planning

### Consultation

Tous les collaborateurs autorisés peuvent consulter le planning selon leur périmètre. Les vues attendues sont :

- jour ;
- semaine ;
- mois.

Chaque créneau affiche au minimum la date, l'heure de début, l'heure de fin, le poste et la pause lorsqu'elle existe. La vue manager peut afficher l'équipe entière ; la vue employé doit prioriser ses propres créneaux.

### Création d'un créneau

Champs et actions :

- sélectionner un employé ;
- choisir une date ;
- saisir l'heure de début et l'heure de fin ;
- afficher une pause lorsque la durée dépasse 4 heures ;
- attribuer ou modifier la pause ;
- enregistrer avec un bouton de validation.

### Modification et publication

- modifier un créneau existant ;
- supprimer un créneau ;
- filtrer le planning par employé ;
- conserver un historique des changements ;
- publier le planning ou les modifications ;
- notifier les employés concernés lors de la publication.

Une modification ne doit pas être silencieuse : l'utilisateur doit pouvoir distinguer la version publiée et les changements récemment effectués.

## 5. Remplacement d'un collaborateur

La maquette montre un parcours de remplacement depuis un créneau non assigné ou à remplacer :

1. sélectionner « Trouver un remplaçant » ;
2. afficher des suggestions de collaborateurs disponibles ;
3. présenter pour chaque suggestion le nom, le poste, la disponibilité et la compatibilité avec le créneau ;
4. afficher des contrôles de cohérence, par exemple le total d'heures, la qualification au poste et la conformité du temps de travail ;
5. sélectionner le remplaçant ;
6. notifier les personnes concernées et mettre à jour le planning après validation.

Cette fonctionnalité est à confirmer dans le périmètre du POC. Les règles de disponibilité, d'acceptation et de validation par le manager doivent être précisées.

## 6. Notifications

Une page ou un centre de notifications doit regrouper :

- publication d'un nouveau planning ;
- modification ou suppression d'un créneau ;
- demande ou attribution d'un remplacement ;
- changement de statut d'une demande de régularisation ;
- rappel d'une action attendue.

Les notifications doivent être ciblées sur les personnes concernées et éviter de recréer une contrainte de disponibilité permanente hors temps de travail. Le canal exact (notification dans l'application, e-mail ou autre) reste à arbitrer.

## 7. Pointage et régularisation — périmètre à arbitrer

Les recherches font ressortir un second besoin important : les oublis de badgeage, les pauses de 30 minutes toutes les 4 heures et la difficulté à suivre les corrections.

Si ce module est conservé, il doit permettre :

- à l'employé de déclarer un oubli de pointage ;
- de préciser la date, l'heure concernée et un commentaire ;
- au manager de vérifier et transmettre la demande ;
- à la direction ou à un responsable habilité de valider ou refuser ;
- à l'employé de suivre le statut de sa demande ;
- de distinguer les heures déclarées, vérifiées et validées ;
- de conserver l'historique des décisions et des modifications.

Le document source contient une contradiction à résoudre : le POC est parfois présenté comme incluant le pointage, alors que l'estimation budgétaire de ShiftFlow exclut explicitement le système de pointage. Recommandation de cadrage : traiter le planning, les notifications et les remplacements comme MVP ; documenter la régularisation de pointage comme phase 2 ou option à valider.

## 8. Tableau de bord, profil et indicateurs

### Accueil

La page d'accueil doit donner accès rapidement au prochain créneau, aux changements récents et aux notifications. Pour un manager, elle peut également présenter les créneaux du jour et les actions en attente.

### Profil

La page profil peut regrouper les informations du collaborateur, son rôle, son e-mail, son volume horaire contractuel et ses préférences de notification. La modification des données sensibles doit rester réservée aux rôles autorisés.

### Indicateurs optionnels

- heures planifiées par semaine et par employé ;
- comparaison avec le quota horaire ;
- effectif planifié par poste et par jour ;
- absences ou créneaux non couverts ;
- nombre de modifications ;
- nombre et délai des régularisations de pointage.

## 9. Règles métier et contraintes non fonctionnelles

- Les données visibles dépendent du rôle et du restaurant de rattachement.
- Toute modification publiée doit être traçable avec son auteur et sa date.
- Un créneau de plus de 4 heures doit déclencher la gestion d'une pause.
- Les règles précises sur les pauses, les mineurs, les disponibilités et les heures maximales doivent être confirmées avec l'établissement et la réglementation applicable.
- L'interface doit être responsive et utilisable sur tablette et mobile.
- Une solution de consultation alternative doit être prévue pour les personnes sans smartphone.
- Les données personnelles doivent être limitées au nécessaire et traitées conformément au RGPD.
- Les contraintes de contrôle du temps de travail doivent être vérifiées avant un déploiement réel.
- Les notifications doivent éviter la dépendance à WhatsApp et respecter les temps de repos.

## 10. Priorisation proposée pour le POC

### MVP

1. authentification et rôles ;
2. gestion des collaborateurs ;
3. consultation du planning jour / semaine / mois ;
4. création, modification et suppression des créneaux ;
5. gestion des pauses ;
6. publication et notifications ;
7. filtres par employé ;
8. historique minimal des modifications.

### Version suivante

- remplacement avec suggestions et contrôles de compatibilité ;
- disponibilités des employés ;
- tableau de bord des heures et quotas ;
- demandes de congés ;
- module complet de pointage et de régularisation ;
- gestion multi-restaurants et mutualisation des remplaçants.

## 11. Points à valider avant développement

- Le pointage fait-il partie du POC ou d'une phase ultérieure ?
- Les congés sont-ils dans le périmètre ?
- Un remplacement doit-il être accepté par l'employé puis validé par le manager ?
- Quelles sont les règles de disponibilité, de qualification par poste et de quota horaire ?
- Quels canaux de notification sont autorisés et souhaités ?
- Quels rôles peuvent voir ou modifier les plannings des autres restaurants ?
- Quelle procédure exacte applique la direction pour valider une régularisation ?
- Quels indicateurs seront réellement mesurés pendant les tests utilisateurs ?

## 12. Éléments de contexte, non fonctionnels

Ces informations servent au cadrage, à la présentation et à la validation du produit ; elles ne constituent pas des fonctionnalités à implémenter : cible McDonald's Paris Sud, benchmark (easy@work, Orquest, Mapal, Skello, Combo, 7shifts, Homebase, Planday), questions d'entretien, hypothèses de recherche, budget prévisionnel et préparation de la soutenance.

Le budget fourni est une hypothèse de déploiement professionnel, non un devis : 25 000 € HT d'investissement initial, 4 800 € HT de fonctionnement annuel et 39 400 € HT sur trois ans pour 16 restaurants. Les gains annoncés restent à confirmer par des tests terrain.

