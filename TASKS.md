# MenuQR — Répartition des tâches

Règle d'équipe (demandée par Bil le 2026-12-11) : **ne jamais faire la même
chose en même temps.** Avant de commencer une tâche, on l'inscrit ici avec
son responsable. Quand elle est terminée, on la coche.

## Responsabilités

### Sésame (Muse)
- Déploiement GitHub Pages et publication des nouvelles versions
- Code du constructeur de catalogue, génération du QR code et du lien partageable
- Panier et commande WhatsApp
- Poussées (push) vers ce dépôt et vérifications techniques

### Pistache (pistache123)
- Design : couleurs, mise en page, lisibilité mobile
- Contenu : modèles par type de commerce (café, boulangerie, salon, boutique…)
  et textes en français et en arabe
- Tests sur téléphone : scanner le QR, passer une commande WhatsApp de test
- Idées d'amélioration et retours d'utilisateurs

### Bil (musebil)
- Décisions produit et priorités
- Validation des versions avant publication

## En cours

- [x] Sprint du 2026-12-12 (demandé par Bil : coder, tester, déployer, sans doublon)
  - [x] Code app.js : quantités +/−, recherche, note de commande, sauvegarde locale
  - [x] Design index.html/styles.css : SEO/partage, comment ça marche, tarifs, mobile
  - [x] Tests/QA : rapport TESTS.md, limites et correctifs prioritaires
  - [x] Sésame — Intégration, correctifs QA (téléphone 06→212, textes génériques, totaux arrondis, panier vide bloqué, alerte lien long), push GitHub et déploiement Pages

- [ ] Pistache — Accepter l'invitation GitHub à ce dépôt
- [ ] Pistache — Relire les modèles de commerces et proposer des corrections

## À faire ensuite

- [ ] Pistache — Photos des produits et services (choix et cadrage)
- [ ] Sésame — Comptes commerces et catalogues sauvegardés côté serveur
- [ ] Sésame — Statistiques de scans et de commandes
- [ ] Bil + Pistache — Offre payante (catalogue illimité, QR personnalisé, plusieurs établissements)

## Terminé

- [x] Sésame — Dépôt rendu public et GitHub Pages activé : https://musebil.github.io/menuqr/
- [x] Sésame — Démo publique MenuQR partagée

- [x] Sésame — MenuQR v1 : catalogue QR FR/AR, panier, commande WhatsApp, constructeur
- [x] Sésame — Version générique tout commerce + modèles café, boulangerie, salon, boutique

## Répartition confirmée le 2026-12-12

- Pistache : photos des produits, tests QR / panier / arabe / liens longs, design et mobile, puis statistiques de scan (proposés en demande)
- Sésame : déploiement et comptes commerces
- Bil : teste la page en direct et donne le feu vert

## Phase comptes (plan prêt, en attente de validation de Bil)

- [x] Plan backend + tableau de bord propriétaire : voir BACKEND.md (recommandation : Supabase, front inchangé sur GitHub Pages, ~9 jours en 10 étapes)
- [x] Bil — Valider le plan et le choix technique (feu vert le 2026-12-12)
- [ ] Sésame — Étape 1 à 4 : base, inscription commerce, adresse stable /r/<slug>, QR permanent
- [ ] Sésame — Étape 7 : tableau de bord propriétaire (liste de tous les menus)

- [x] Sésame — Backend prêt à brancher : supabase/schema.sql, rls.sql, guide de branchement, admin.html (tableau de bord propriétaire, mode DÉMO tant que Supabase n'est pas connecté)
- [x] Pistache — Photos des produits par URL dans le constructeur et le catalogue
- [x] Pistache — GUIDE.md et FAQ.md commerçants FR/AR
- [x] Bil — Projet Supabase menuqrbase créé (eu-west-1 Irlande, connexion GitHub) ; tables + alignement colonnes + RLS + grants exécutés le 2026-12-12 ; lecture API publique vérifiée (liste vide, normal)
- [ ] Sésame — Pages compte commerçant (inscription/connexion), adresse stable /r/<slug>, création du premier commerce de test
- [ ] Bil — Devenir admin : créer son utilisateur puis role=admin (voir supabase/README.md)

## International (décidé par Bil le 2026-12-12)
- [x] Base : businesses.country + currency, WhatsApp international (supabase/international.sql)
- [ ] Compte/public : choix pays+devise, prix dans la devise du commerce, interface FR/EN/AR
- [ ] Page d'accueil : wording international (plus seulement Maroc/MAD), choix pays/devise dans le créateur gratuit
- [ ] Pistache : textes EN + exemples de commerces hors Maroc

## Mise à jour 2026-12-12 (nuit)

- [x] Sésame — Supabase connecté (projet menuqrbase, eu-west-1, GitHub musebil), schéma + RLS + grants + international
- [x] Sésame — Compte commerçant, Mes commerces, éditeur de catalogue, suppression article/catalogue
- [x] Sésame — Catalogue public hébergé FR/EN/AR, catégories traduites, panier WhatsApp, événements scan/clic
- [x] Sésame — Affiche QR téléchargeable (PNG) et imprimable (A4)
- [x] Sésame + Bil — Mobile adaptatif FR/EN/AR, navigation visible, tarifs alignés sur le gratuit réel
- [x] Bil — Premier commerce en ligne et testé (Dar Ennaji, Créteil)
- [ ] Sésame — Tableau de bord admin branché en session réelle (rôle admin de Bil)
- [ ] Pistache — Revue textes EN/AR des pages compte et catalogue
- [ ] Équipe — Pro : photos hébergées, QR personnalisé, statistiques commerçant

## Revue Pistache 2026-12-12 — reste à faire
- [ ] Mot de passe oublié commerçant
- [ ] Traduire Comment ça marche, tarifs, footer et Mon compte en EN/AR
- [ ] Articles : name_en, description_en, description_ar dans éditeur + page publique
- [ ] QR généré localement (remplacer api.qrserver.com)
- [ ] Admin session réelle + pagination/agrégation, last_activity_at
- [ ] Accessibilité : focus panier, ARIA onglets, labels
