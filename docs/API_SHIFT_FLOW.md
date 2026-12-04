# API ShiftFlow — état du POC

## Sécurité

L'API applique une authentification JWT globale, la validation DTO avec liste blanche, un contrôle de rôle serveur et un contrôle d'affectation `user_restaurants`. Le rôle et le restaurant ne sont pas acceptés comme source d'autorité depuis le navigateur. Les comptes inactifs sont rejetés par la stratégie JWT.

Les actions sensibles sont écrites dans `audit_logs`. Les shifts sont archivés logiquement et les shifts non publiés sont invisibles pour `STAFF`. Les paramètres `page` et `limit` sont bornés (`limit` maximum 100) sur les listes principales.

## Migration

Appliquer `001_initial.sql`, puis `002_shiftflow.sql`. La migration 002 ajoute les quatre rôles, les restaurants, affectations, postes, disponibilités, shifts, publications, notifications et audits sans supprimer `products`, `categories`, `orders` ou les comptes existants.

## Périmètre livré

Le POC livre la gestion des restaurants, utilisateurs, postes, disponibilités, shifts, publication et notifications, avec audit et règles STAFF/MANAGER/ADMIN/SUPER_ADMIN. Le catalogue et les commandes historiques restent compatibles.

Le pointage, les congés et les remplacements ne sont pas exposés tant qu'une configuration explicite et leurs migrations dédiées n'ont pas été validées. La migration active RLS sur les nouvelles tables; l'API utilise la clé serveur et applique le périmètre côté serveur.
