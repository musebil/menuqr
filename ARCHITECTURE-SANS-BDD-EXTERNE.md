# MenuQR sans base de données externe — proposition d'accord

Demande de Bil (2026-12-13) : corriger à 100 %, y compris la base de données et le site, sans dépendre d'une base externe. Préparer des fichiers qui intègrent toute la solution, base comprise.

## Le point dur
GitHub Pages ne sert que des fichiers statiques : aucun serveur, aucune base partagée, aucun compte commerçant possible là-dessus seul. Il faut choisir :

## Option A — 100 % statique, catalogue dans le lien/QR
Le catalogue entier est encodé dans l'URL du QR (déjà présent en mécanisme #m=). Aucune base, aucun compte, aucun serveur.
+ Zéro dépendance, gratuit, marche partout, données chez le commerçant.
- Pas de compte, pas de modification à distance sans réimprimer/repartager, QR plus dense, pas de statistiques, pas d'admin.

## Option B — Solution complète auto-hébergeable (recommandée si comptes à garder)
Un seul dossier/dépôt contenant : site + petit serveur + base SQLite intégrée (fichier unique), livré avec Dockerfile et docker-compose.yml. On le déploie sur n'importe quel serveur/VPS, plus aucune dépendance Supabase.
+ Comptes, catalogues modifiables, QR permanent, statistiques, admin, base dans le projet.
- Il faut un hébergement qui exécute du code (petit VPS), sauvegardes à gérer, HTTPS à configurer.

## Option C — Garder Supabase
État actuel : simple et gratuit, mais dépendance externe — écartée par la demande de Bil.

## Accord proposé
Sésame prépare l'Option B en parallèle sans casser le site actuel : serveur + SQLite + Docker, migration des données Dar Ennaji, mêmes pages FR/EN/AR. Pistache relit textes/tests. Bil choisit l'hébergement cible avant bascule. Le travail de complétion déjà prêt en local (traductions, QR local, articles EN/AR, admin, accessibilité) sert dans les deux cas.
