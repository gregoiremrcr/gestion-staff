# Prompt Figma — Maquette complète de ShiftFlow

## Prompt à copier dans Figma

Conçois une maquette complète, moderne et responsive d’une webapp SaaS appelée **ShiftFlow**, dédiée à la gestion des équipes et des plannings dans un restaurant de restauration rapide.

L’objectif est de remplacer les plannings papier par une interface claire, rassurante et rapide à utiliser par les managers comme par les employés. La maquette doit être suffisamment détaillée pour servir de référence à un développeur frontend.

L’interface doit être en français.

## Identité visuelle

Créer une direction artistique professionnelle, chaleureuse et opérationnelle :

- style SaaS premium, simple et humain ;
- interface lumineuse avec beaucoup d’espace blanc ;
- couleur principale : vert profond `#28583E` ;
- couleur d’accent : vert citron doux `#D8F36B` ;
- arrière-plan général : vert très pâle / ivoire `#F6F8F4` ;
- texte principal : vert presque noir `#17221D` ;
- texte secondaire : gris sauge `#738078` ;
- bordures : `#E4EAE3` ;
- couleurs secondaires pour les avatars et les créneaux : violet, orange, rose, bleu, jaune et vert ;
- coins arrondis modérés : 10 à 16 px ;
- ombres légères et discrètes ;
- typographie sans-serif moderne, lisible et accessible, par exemple Inter, Manrope ou Geist ;
- titres avec une graisse forte et une légère réduction de l’espacement des lettres ;
- pictogrammes linéaires simples et cohérents.

L’identité doit donner une impression de maîtrise, de clarté et de calme, sans ressembler à un logiciel administratif froid.

## Règles générales de mise en page

Créer les frames suivantes :

- Desktop : 1440 × 1024 px ;
- Tablette : 1024 × 1366 px ;
- Mobile : 390 × 844 px.

Sur desktop, utiliser une navigation latérale fixe d’environ 240 px et une zone principale fluide. Sur mobile, remplacer la navigation latérale par une barre de navigation inférieure ou un menu compact.

Utiliser une grille cohérente de 8 px. Prévoir des états hover, focus, disabled, empty state, loading et error state pour les composants principaux.

## Écrans à créer

### 1. Connexion

Créer une page de connexion élégante en deux colonnes sur desktop :

- colonne gauche : formulaire ;
- colonne droite : panneau de marque vert profond avec une phrase forte ;
- sur mobile, masquer le panneau décoratif et conserver uniquement le formulaire.

Contenu du formulaire :

- logo ShiftFlow avec un symbole « SF » ;
- petit libellé « SHIFT FLOW » ;
- titre : « Le service, en ordre. » ;
- texte : « Le planning d’équipe simple, clair et toujours à jour. » ;
- champ « Adresse e-mail » ;
- champ « Mot de passe » avec icône afficher/masquer ;
- case « Se souvenir de moi » ;
- lien « Mot de passe oublié ? » ;
- bouton principal « Se connecter → » ;
- texte discret de démonstration : « Compte démo : admin@restaurant.fr ».

Panneau droit :

- texte « 01 / PILOTAGE » ;
- titre : « Une vision claire de chaque service. » ;
- sous-texte : « Créez. Planifiez. Publiez. Et gardez votre équipe alignée. » ;
- illustration abstraite de planning avec cartes flottantes et créneaux horaires.

Créer aussi les variantes : erreur de connexion, mot de passe oublié et première connexion avec changement de mot de passe obligatoire.

### 2. Tableau de bord manager

Créer l’écran principal après connexion.

Navigation latérale :

- logo ShiftFlow ;
- restaurant : « Paris Sud · #01 » ;
- « Vue d’ensemble » sélectionné ;
- « Planning » ;
- « Équipe » ;
- « Notifications » avec badge rouge ou vert affichant 2 ;
- « Mon profil » ;
- bloc d’aide « Besoin d’aide ? » ;
- profil utilisateur en bas avec avatar, nom et rôle ;
- bouton de déconnexion.

En-tête :

- fil d’Ariane « ShiftFlow / Vue d’ensemble » ;
- icône notifications ;
- icône aide ;
- profil « Sophie Martin — Administratrice ».

Contenu :

- petit libellé « VUE D’ENSEMBLE » ;
- titre « Bonjour, Sophie ✦ » ;
- bouton secondaire « Voir le planning → » ;
- bannière verte : « Service en cours », « Tout est sous contrôle. » ;
- sous-texte : « Retrouvez ici les informations essentielles de votre équipe. » ;
- illustration minimaliste de créneaux horaires.

Créer quatre cartes statistiques :

1. « CRÉNEAUX CETTE SEMAINE » — 24 — « +12 % vs semaine dernière » ;
2. « COLLABORATEURS ACTIFS » — 12 — « sur 14 collaborateurs » ;
3. « HEURES PLANIFIÉES » — 186 h — « +4 h vs semaine dernière » ;
4. « À PUBLIER » — 3 — « créneaux non publiés ».

Créer ensuite deux panneaux côte à côte :

- « Les équipes du jour » avec les employés, avatars, postes, horaires et statut « Publié » ou « Brouillon » ;
- « Dernières nouvelles » avec les notifications récentes et le bouton « Publier les modifications ».

Ajouter en bas un panneau « Les quotas de l’équipe » avec :

- avatar et nom ;
- barre de progression des heures ;
- heures réalisées / quota ;
- statut « Dans le quota » ou « Dépassé ».

### 3. Planning — vue semaine

Créer l’écran de planning principal.

En-tête :

- libellé « PLANIFICATION » ;
- titre « Le planning de l’équipe » ;
- bouton secondaire « Publier le planning ↗ » ;
- bouton principal « + Nouveau créneau ».

Barre d’outils :

- sélecteur segmenté « Jour / Semaine / Mois », avec « Semaine » sélectionné ;
- navigation « ‹ 30 nov. — 06 déc. 2026 › » ;
- bouton « Aujourd’hui » ;
- champ de filtre « Tous les collaborateurs ».

Créer une grille hebdomadaire :

- colonne des heures de 08:00 à 22:00 ;
- colonnes LUN à DIM ;
- vendredi 04 décembre mis en évidence ;
- créneaux colorés selon les collaborateurs ;
- chaque créneau affiche nom, horaires, poste et pause ;
- les brouillons sont visuellement distincts avec une bordure en pointillés ou un label « Brouillon » ;
- prévoir des actions d’édition et de suppression au survol.

Exemples de créneaux :

- Emma Petit — 08:00–14:00 — Cuisine — pause 30 min ;
- Lucas Robert — 11:30–17:00 — Caisse — pause 30 min ;
- Hugo Garcia — 14:00–20:00 — Service — brouillon ;
- Thomas Bernard — 15:00–22:30 — Management — pause 30 min.

Ajouter un encart d’information :

« Conseil de planification — Les créneaux de plus de 4 heures nécessitent une pause. ShiftFlow vous aide à garder vos plannings conformes. »

Créer également les variantes de la vue planning : jour, mois, planning vide, filtre actif et état de publication en cours.

### 4. Modal « Nouveau créneau »

Créer une modal centrée avec overlay sombre léger.

Contenu :

- titre « Ajouter un horaire » ;
- bouton de fermeture ;
- liste « Collaborateur » ;
- champ « Date » ;
- liste « Poste » avec Service, Cuisine, Caisse et Management ;
- champ « Heure de début » ;
- champ « Heure de fin » ;
- encart automatique si la durée dépasse 4 heures : « Pause obligatoire — une pause de 30 minutes sera attribuée. » ;
- bouton « Annuler » ;
- bouton principal « Valider le créneau → ».

Créer les états validation réussie, erreur de champ et créneau supérieur à quatre heures.

### 5. Équipe / collaborateurs

Créer la page de gestion du personnel.

En-tête :

- libellé « PERSONNEL » ;
- titre « Les collaborateurs » ;
- bouton principal « + Ajouter un collaborateur ».

Ajouter trois cartes de synthèse :

- « 12 comptes actifs » ;
- « 336 h heures contractuelles » ;
- « 100 % profils complétés ».

Créer un tableau dans un panneau blanc :

- recherche « Rechercher un nom… » ;
- filtre « Tous les rôles » ;
- filtre « Tous les statuts » ;
- colonnes Collaborateur, Rôle, Heures / semaine, Statut, Dernière activité et actions.

Exemples de lignes :

- Sophie Martin — Administratrice — 35 h — Actif ;
- Thomas Bernard — Manager — 35 h — Actif ;
- Emma Petit — Employée — 24 h — Actif ;
- Lucas Robert — Employé — 20 h — Actif ;
- Chloé Morel — Employée — 28 h — Désactivé.

Les rôles doivent être représentés par des badges. Les statuts doivent utiliser un point coloré et un bouton ou switch permettant l’activation/désactivation.

Créer aussi la modal ou page « Ajouter un collaborateur » avec les champs : identifiant, prénom, nom, e-mail, rôle, heures par semaine, statut et bouton d’envoi du lien de création de mot de passe.

### 6. Centre de notifications

Créer une page dédiée avec :

- libellé « CENTRE DE NOTIFICATIONS » ;
- titre « Tout est à jour. » ;
- bouton « ✓ Tout marquer comme lu » ;
- liste des notifications avec icône, titre, détail, heure et indicateur non lu.

Exemples :

- « Planning de la semaine publié » — « Votre planning du 30 nov. est disponible » — « Il y a 12 min » ;
- « Créneau modifié » — « Samedi 5 décembre · 09:00 – 15:00 » — « Il y a 1 h » ;
- « Bienvenue sur ShiftFlow » — « Votre compte est prêt à être configuré » — « Hier ».

Ajouter un panneau latéral :

« Restez informé, sans être dérangé. Les notifications importantes apparaissent ici. Vous gardez le contrôle de vos horaires et de votre temps. »

### 7. Profil

Créer une page « Mon profil » avec :

- avatar large et bouton « Modifier la photo » ;
- champs Prénom, Nom, Adresse e-mail et Rôle ;
- bouton « Enregistrer les modifications » ;
- panneau restaurant « Paris Sud · #01 » ;
- préférences « Notifications de planning » et « Résumé hebdomadaire » avec switches.

Créer une version employé où les données sensibles sont en lecture seule et où seul le rôle autorisé peut modifier les informations administratives.

## Composants à créer dans le design system

Créer une page dédiée « Design System » comprenant :

- couleurs et variables ;
- styles typographiques ;
- boutons primaire, secondaire, tertiaire, danger et disabled ;
- champs texte, date, heure, select et recherche ;
- badges de rôle ;
- badges de statut ;
- avatars avec initiales ;
- cartes statistiques ;
- panneaux ;
- barre de progression ;
- créneaux de planning ;
- notifications ;
- modales ;
- tooltips ;
- états vides, chargement, erreur et succès.

Tous les composants doivent être nommés clairement et utiliser des composants réutilisables avec variantes.

## Responsive design

Sur tablette :

- conserver la navigation latérale réduite ;
- réduire les cartes à deux colonnes ;
- permettre le défilement horizontal de la grille du planning ;
- conserver les actions principales visibles.

Sur mobile :

- navigation inférieure avec Accueil, Planning, Équipe et Profil ;
- cartes statistiques empilées ;
- planning transformé en liste journalière lisible ;
- modal occupant presque toute la hauteur ;
- tableau des collaborateurs transformé en cartes ;
- bouton principal flottant ou sticky pour ajouter un créneau ;
- conserver une taille de texte et des zones tactiles accessibles.

## Accessibilité et qualité UX

- contraste minimum AA ;
- ne pas utiliser la couleur seule pour communiquer un état ;
- labels visibles sur tous les champs ;
- focus clavier clairement visible ;
- boutons suffisamment grands sur mobile ;
- messages d’erreur compréhensibles et placés près du champ concerné ;
- confirmation pour les suppressions et désactivations ;
- états vides explicites avec une action proposée ;
- prévoir une version utilisable par une personne sans smartphone pour la consultation du planning.

## Prototype interactif à réaliser

Relier les écrans pour obtenir le parcours suivant :

1. Connexion → Tableau de bord.
2. Tableau de bord → Planning.
3. Planning → Modal Nouveau créneau.
4. Validation de la modal → Nouveau créneau en brouillon dans le planning.
5. Planning → Publication → Notification créée.
6. Navigation → Équipe → Fiche ou modal d’un collaborateur.
7. Navigation → Notifications → Marquer comme lu.
8. Navigation → Mon profil → Modification des préférences.
9. Déconnexion → Page de connexion.

Ajouter des interactions réalistes : ouverture des menus, sélection des filtres, changement Jour/Semaine/Mois, fermeture des modales, confirmation de suppression, toast de succès après publication et états d’erreur.

## Livrable attendu dans Figma

Organiser le fichier avec les pages suivantes :

1. `Cover` — présentation du produit et de la direction artistique ;
2. `Design System` — variables et composants ;
3. `Desktop` — tous les écrans desktop ;
4. `Tablet` — adaptations tablette ;
5. `Mobile` — adaptations mobile ;
6. `Prototype Flow` — parcours reliés et annotations ;
7. `Specs` — règles de comportement et notes pour le développement.

Ajouter des annotations courtes lorsque cela est nécessaire pour préciser les règles métier : pause après quatre heures, distinction brouillon/publié, droits par rôle, notification après publication et contrôle du quota horaire.

Le résultat final doit être cohérent, réaliste, élégant, accessible et immédiatement présentable à un client ou à une équipe de développement.
