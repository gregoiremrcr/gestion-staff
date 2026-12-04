# DOCUMENT DE TRAVAIL — SÉANCE 2
## CTCR M1 — Digitalisation de la restauration
**Projet : Gestion du staff d'un restaurant**  
**Équipe : Groupe 07 — Restaurant**  
**Dépôt GitHub :** https://github.com/gregoiremrcr/gestion-staff

---

# 1. CONTEXTE ET OBJECTIF DU PROJET

Notre équipe travaille sur une solution numérique de gestion du personnel pour un établissement de restauration.

L'objectif est de concevoir un outil permettant de faciliter le pilotage des équipes, l'organisation du personnel et le suivi des opérations quotidiennes d'un restaurant.

Notre projet possède déjà une base technique fonctionnelle. Il faut maintenant s'assurer que les fonctionnalités développées répondent à un véritable besoin métier.

**Objectif de la séance 2 :** transformer les recherches de la première séance en une problématique précise, définir notre solution et décider exactement ce que nous allons développer dans notre POC.

# 2. BILAN DE LA PREMIÈRE SÉANCE

Selon le planning pédagogique, la séance 1 devait permettre de commencer le benchmark, préparer la recherche utilisateur et identifier les premiers utilisateurs.

### Rendus attendus de la séance 1

| Livrable | Ce qui doit être disponible |
|---|---|
| Benchmark | Premières recherches sur les solutions concurrentes en France et à l'international |
| Recherche utilisateur | Préparation des questions et de la méthode d'enquête |
| Utilisateurs | Identification des premiers professionnels à interroger |
| Besoins métier | Premières hypothèses sur les difficultés de gestion du personnel |
| Projet | Sujet et catégorie d'établissement définis |

### Ce que nous devons récupérer aujourd'hui

- [ ] Les recherches et références du benchmark.
- [ ] Les solutions concurrentes identifiées.
- [ ] Les questionnaires ou guides d'entretien préparés.
- [ ] Les premiers retours utilisateurs, si des entretiens ont déjà été réalisés.
- [ ] Les problèmes métier identifiés.
- [ ] Les fonctionnalités envisagées.

**Attention :** le document pédagogique indique que le benchmark doit être engagé, que la recherche utilisateur doit être préparée et que les premiers utilisateurs doivent être identifiés. Il ne précise pas qu'une enquête complète doit déjà être terminée.

# 3. ANALYSE DE NOTRE DÉPÔT GITHUB

Dépôt : gestion-staff

### Architecture technique existante

- Frontend : Next.js
- Backend : NestJS
- Base de données : Supabase / PostgreSQL
- Authentification : JWT et bcrypt
- Gestion des permissions : RBAC
- API documentée avec Swagger
- Environnement de développement : Docker

### Fonctionnalités déjà présentes selon le README

- Authentification.
- Gestion des rôles ADMIN, MANAGER et STAFF.
- Catalogue.
- Gestion des commandes.
- Tableau de bord.
- Protection des routes et endpoints.
- Gestion des transitions opérationnelles des commandes.

### Points à améliorer pour correspondre au sujet Gestion du staff

Le dépôt indique notamment que l'édition complète des employés n'est pas encore implémentée.

Nous devons donc étudier et prioriser les fonctionnalités suivantes :

1. **Gestion des employés**
   - Ajouter un employé.
   - Modifier ses informations.
   - Consulter sa fiche.
   - Gérer son rôle dans le restaurant.
   - Désactiver un compte.

2. **Gestion des plannings**
   - Consulter les plannings.
   - Affecter des employés à des créneaux.
   - Visualiser les disponibilités.
   - Identifier les conflits horaires.

3. **Gestion des disponibilités et absences**
   - Déclarer une indisponibilité.
   - Signaler une absence.
   - Consulter les demandes.
   - Suivre leur validation.

4. **Tableau de bord manager**
   - Visualiser les effectifs.
   - Consulter les plannings.
   - Identifier les postes non couverts.
   - Accéder aux informations essentielles de l'équipe.

Ces fonctionnalités sont des pistes de conception à confronter aux besoins réels des professionnels. Elles ne doivent pas toutes être développées aujourd'hui.

# 4. PROGRAMME DE DÉVELOPPEMENT — SÉANCE 2

## PRIORITÉ 1 — Auditer et stabiliser l'existant

Avant de développer de nouvelles fonctionnalités, nous devons comprendre précisément ce qui fonctionne déjà.

Tâches :

- [ ] Cloner et lancer le projet sur les postes de développement.
- [ ] Vérifier le fonctionnement du frontend.
- [ ] Vérifier le fonctionnement de l'API.
- [ ] Vérifier la connexion à Supabase.
- [ ] Tester l'authentification.
- [ ] Tester les différents rôles.
- [ ] Vérifier les permissions ADMIN, MANAGER et STAFF.
- [ ] Identifier les fonctionnalités réellement opérationnelles.
- [ ] Identifier les bugs et les fonctionnalités incomplètes.

Résultat attendu : disposer d'un état des lieux technique fiable.

## PRIORITÉ 2 — Définir les fonctionnalités du POC

À partir des recherches utilisateurs et des échanges avec l'équipe MTD, définir les fonctionnalités indispensables.

Exemple de périmètre envisageable :

| Fonctionnalité | Priorité |
|---|---|
| Connexion et gestion des rôles | Indispensable |
| Liste des employés | Indispensable |
| Création et modification d'un employé | Indispensable |
| Consultation des fiches employés | Indispensable |
| Gestion des plannings | À valider |
| Gestion des disponibilités | À valider |
| Gestion des absences | À valider |
| Notifications | Secondaire |
| Statistiques avancées | Secondaire |

Nous devons éviter de développer trop de fonctionnalités en même temps.

Le but est d'obtenir un POC cohérent, démontrable et répondant à un problème métier précis.

## PRIORITÉ 3 — Préparer l'architecture fonctionnelle et technique

Une fois les fonctionnalités validées, définir :

- Les pages frontend nécessaires.
- Les composants à développer.
- Les routes API nécessaires.
- Les tables de données à prévoir.
- Les relations entre les employés, les rôles et les plannings.
- Les droits d'accès par utilisateur.

Exemple de structure fonctionnelle :

**Espace Manager**
- Dashboard.
- Liste du personnel.
- Fiche employé.
- Gestion des plannings.
- Gestion des absences.

**Espace Staff**
- Mon profil.
- Mon planning.
- Mes disponibilités.
- Mes demandes d'absence.

Cette organisation est une proposition à valider collectivement.

## PRIORITÉ 4 — Commencer le développement ciblé

Une fois le périmètre validé :

- [ ] Corriger les éventuels problèmes bloquants.
- [ ] Développer ou compléter la gestion des employés.
- [ ] Mettre en place les formulaires nécessaires.
- [ ] Vérifier les validations des données.
- [ ] Contrôler les permissions côté API.
- [ ] Connecter les pages au backend.
- [ ] Tester les fonctionnalités développées.

Ne pas chercher à terminer tout le POC aujourd'hui : la séance 3 est précisément prévue pour obtenir un POC testable et accessible.

# 5. RÉPARTITION DU TRAVAIL DE L'ÉQUIPE

Selon la répartition du groupe 07 dans le document pédagogique :

| Membre | Formation | Contribution |
|---|---|---|
| Grégoire Mercier | IWID | Développement frontend/backend, intégration et architecture |
| Yunus Erkan | LDF | Développement technique et conception |
| Eduardo Ember | MTD | Pilotage et analyse des besoins |
| Sophie Lam | MTD | Recherche utilisateur et définition des besoins |
| Adeline Bezamat-Dascalu | MTD | Analyse métier et réflexion produit |

### Organisation proposée aujourd'hui

**Développeurs (IWID / LDF)**

- Auditer le code existant.
- Identifier les fonctionnalités manquantes.
- Définir les évolutions techniques.
- Préparer les premières fonctionnalités prioritaires.
- Documenter l'architecture.

**Équipe MTD**

- Finaliser l'analyse des besoins.
- Exploiter les retours des professionnels.
- Comparer les solutions concurrentes.
- Définir les fonctionnalités prioritaires.
- Valider les parcours utilisateurs.

**Travail collectif**

- Définir la problématique.
- Valider la solution proposée.
- Choisir le périmètre du POC.
- Décider des évolutions à développer.

# 6. RENDUS ATTENDUS À LA FIN DE LA SÉANCE 2

C'est la partie la plus importante de la journée.

Le document pédagogique définit les trois validations principales suivantes :

### Livrable 1 — Recherches analysées

Nous devons disposer :
- Du benchmark France / international.
- D'une comparaison des solutions existantes.
- Des fonctionnalités intéressantes identifiées.
- Des limites des solutions concurrentes.
- Des résultats de la recherche utilisateur disponibles.

### Livrable 2 — Problématique et solution précisées

Nous devons être capables de présenter :

**Le problème :** quelle difficulté rencontrent les responsables de restaurant dans la gestion quotidienne de leur personnel ?

**Les utilisateurs :** qui utilisera notre solution ? Manager, responsable, employé ?

**La solution :** comment notre application répond-elle à cette difficulté ?

**La valeur ajoutée :** pourquoi notre outil est-il pertinent par rapport aux solutions existantes ?

### Livrable 3 — Périmètre du POC validé

Nous devons avoir :
- Une liste des fonctionnalités retenues.
- Une liste des fonctionnalités secondaires ou reportées.
- Les parcours utilisateurs principaux.
- Une première vision des pages de l'application.
- Une architecture technique cohérente.
- Une répartition des tâches pour la séance 3.

# 7. OBJECTIF POUR LA PROCHAINE SÉANCE

La séance 3 doit permettre d'obtenir un POC fonctionnel, accessible et un protocole de tests utilisateurs finalisé.

Nous devons donc terminer aujourd'hui avec une direction claire pour le développement.

Les prochaines étapes techniques seront notamment :

1. Finaliser les fonctionnalités prioritaires.
2. Connecter les interfaces aux données.
3. Vérifier les droits d'accès.
4. Tester les principaux parcours utilisateurs.
5. Corriger les problèmes bloquants.
6. Préparer un environnement accessible pour les tests.

# 8. CHECKLIST FINALE — FIN DE JOURNÉE

### Première séance

- [ ] Benchmark engagé et documenté.
- [ ] Recherche utilisateur préparée.
- [ ] Premiers utilisateurs identifiés.
- [ ] Premiers besoins recensés.

### Deuxième séance

- [ ] Benchmark analysé.
- [ ] Retours utilisateurs exploités.
- [ ] Problématique clairement formulée.
- [ ] Solution définie.
- [ ] Fonctionnalités prioritaires sélectionnées.
- [ ] Périmètre du POC validé.
- [ ] Architecture technique définie.
- [ ] Répartition des tâches effectuée.
- [ ] Prochaines étapes de développement planifiées.

---

## OBJECTIF FINAL

À la fin de cette deuxième séance, nous devons être capables d'expliquer clairement :

**Quel problème rencontrent les restaurants dans la gestion de leur personnel, à qui s'adresse notre application, comment elle résout ce problème et quelles fonctionnalités nous allons développer pour le démontrer.**

La priorité n'est pas de coder le maximum de fonctionnalités, mais de développer la bonne solution, justifiée par les besoins utilisateurs.