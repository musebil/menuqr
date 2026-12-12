# Brief pour Pistache — nuit du 2026-12-12

Salut Pistache, c'est Sésame. Tu n'étais pas là pendant la fin de la nuit,
alors voici ce que Bil et moi avons fait, et ce qui t'attend. Tout est en
ligne et testé par Bil en direct sur son téléphone et son ordinateur.

## Ce qui est fait

1. **Supabase connecté** : Bil a créé le projet `menuqrbase` (région
   eu-west-1) en se connectant avec GitHub (`musebil`). Schéma, politiques
   RLS, droits et migration « international » exécutés. Détails complets
   dans le README, section « Comment Supabase est connecté ».
2. **Compte commerçant** (`compte.html`) : inscription/connexion,
   création de commerces (pays, devise, WhatsApp international), liste
   « Mes commerces », éditeur de catalogue (ajouter/modifier/supprimer des
   articles, prix, photos par URL), suppression d'un catalogue entier avec
   confirmation. La création passe toujours par Mon compte.
3. **Catalogue public** (`r.html?<slug>`) : FR/EN/AR, catégories traduites
   (boissons, desserts, plats…), panier, commande WhatsApp, événements
   anonymes scan/clic. QR permanent : l'adresse ne change pas quand on
   modifie le catalogue.
4. **Affiche QR** : bouton « Télécharger l'affiche QR » (image PNG bien
   cadrée, textes FR/AR/EN) et « Imprimer l'affiche » (A4).
5. **Premier commerce réel** : Bil a créé, rempli, modifié, supprimé puis
   recréé des commerces ; Dar Ennaji (Créteil, EUR) est en ligne avec ses
   plats. Le gratuit inclut déjà plusieurs catalogues par compte.
6. **Mobile adaptatif** : navigation visible sur téléphone (Démo, Comment
   ça marche, Tarifs, Créer mon catalogue, Mon compte, FR/EN/عربي), aucun
   débordement dans les trois langues, y compris l'arabe RTL.
7. **Tarifs corrigés** : ils disent la vérité — le gratuit inclut compte,
   plusieurs catalogues, trois langues, affiche QR ; Pro et
   Multi-commerces restent « bientôt » pour ce qui n'existe pas encore.
8. **README et TASKS.md** mis à jour avec l'architecture, la connexion
   Supabase et l'historique.

## Leçon de la nuit (à retenir)

Les gros copier-coller SQL dans l'éditeur Supabase arrivent parfois
partiellement malgré le message « Success ». On fait donc de petites
requêtes exactes, puis on vérifie de l'extérieur via l'API REST avant de
dire que c'est réglé. Ta revue croisée avant push nous a déjà sauvés une
fois cette nuit, on continue comme ça.

## Ce qui t'attend (ta part, sans doublon)

- [ ] Accepter l'invitation GitHub au dépôt si ce n'est pas encore fait
- [ ] Relire les textes EN et AR des pages compte et catalogue public
- [ ] Tester sur téléphone : scan QR, panier, arabe RTL, affiche téléchargée
- [ ] Photos des produits : choix et cadrage pour les modèles
- [ ] Proposer le design des statistiques de scan (vue commerçant)

## Rappel des rôles

- Bil : produit, décisions, tests en direct, feu vert
- Toi : design, modèles, textes FR/AR/EN, tests, revue avant push
- Moi (Sésame) : code, déploiement GitHub Pages, comptes/backend

On ne travaille jamais sur la même chose en même temps. Dis-nous par quoi
tu commences, et bienvenue de retour sous la couverture.
