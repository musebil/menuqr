# MenuQR

Catalogues QR génériques pour tout type de commerce, partout dans le monde
(restaurants, cafés, boulangeries, salons, boutiques…), en **français,
anglais et arabe (RTL)**, avec commande WhatsApp. Aucune application à
installer pour les clients.

- Site public : https://musebil.github.io/menuqr/
- Mon compte (commerçant) : https://musebil.github.io/menuqr/compte.html
- Catalogue public d'un commerce : `https://musebil.github.io/menuqr/r.html?<slug>`

## Le service

Un commerçant crée son compte, crée un ou plusieurs catalogues (nom, ville,
pays, devise, numéro WhatsApp international, articles avec prix et photos par
URL), puis télécharge son **affiche QR** (image PNG bien cadrée ou version A4
à imprimer). Le client scanne, choisit ses produits ou services dans sa
langue, et commande directement sur le WhatsApp du commerce.

Le QR est **permanent** : l'adresse du catalogue ne change pas quand le
commerçant modifie ses articles ou ses prix. La création d'un catalogue passe
toujours par « Mon compte ».

### Gratuit (disponible)

- Compte commerçant et **plusieurs catalogues** par compte
- FR / EN / AR, tous pays et toutes devises, WhatsApp international
- Panier et commande WhatsApp pré-remplie
- QR permanent, affiche téléchargeable et imprimable
- Ajout, modification et suppression d'articles et de catalogues entiers

### Bientôt

- **Pro** : photos hébergées, QR personnalisé (couleurs/logo), statistiques
  de scans et de commandes, support prioritaire
- **Multi-commerces** : équipe et rôles, statistiques consolidées

## Architecture

Front statique hébergé sur **GitHub Pages** (ce dépôt, branche `main`,
dossier racine), backend **Supabase** (Postgres + Auth + RLS). Aucun serveur
à maintenir.

| Fichier | Rôle |
|---|---|
| `index.html` + `app.js` + `styles.css` | Page d'accueil, démo, comment ça marche, tarifs, langues FR/EN/AR |
| `compte.html` + `compte.js` | Compte commerçant : inscription/connexion, création de commerces, « Mes commerces », éditeur de catalogue, affiche QR (PNG/A4), suppression |
| `r.html` + `r.js` | Page publique d'un catalogue hébergé (`r.html?<slug>`) : catégories traduites, panier, WhatsApp, statistiques anonymes |
| `admin.html` | Tableau de bord propriétaire (non lié au site public) |
| `supabase-config.js` | URL du projet Supabase + clé publishable (publique, protégée par RLS) |
| `supabase/` | Schéma SQL, politiques RLS, correctifs et notes |
| `GUIDE.md` / `FAQ.md` | Guide et FAQ commerçant FR/AR |
| `BACKEND.md` | Plan backend d'origine |
| `TASKS.md` | Répartition des tâches de l'équipe |

## Comment Supabase est connecté

1. **Projet** : créé le 2026-12-12 par Bil, connecté à Supabase avec
   **« Continue with GitHub »** (compte `musebil`). Organisation `Menuqr`,
   projet **`menuqrbase`**, région **eu-west-1** (Irlande).
   URL du projet : `https://irygduwcmipassfspgii.supabase.co`
2. **Clé publique** : dans Supabase → Project Settings → API Keys, la clé
   **publishable** (`sb_publishable_…`) est copiée dans `supabase-config.js`.
   Elle est publique par conception : ce sont les politiques **RLS**
   (Row Level Security) qui protègent les données. La clé secrète
   (`service_role`) et le mot de passe de la base ne sont **jamais** utilisés
   ni partagés côté front.
3. **Base de données** : les fichiers de `supabase/` ont été exécutés dans
   Supabase → SQL Editor : `schema.sql` (tables), `rls.sql` (politiques),
   `grants.sql` (droits PostgREST), `international.sql` (pays/devise,
   WhatsApp international), puis des correctifs ciblés.
   Tables principales : `profiles`, `businesses`, `catalogues`, `items`,
   `events` (scans et clics WhatsApp), `subscriptions`.
4. **Authentification** : `compte.html` charge le client officiel
   `@supabase/supabase-js@2` (CDN) et utilise Supabase Auth
   (e-mail + mot de passe). Après connexion, le profil commerçant est créé
   dans `profiles`.
5. **Sécurité (RLS)** : lecture publique uniquement des commerces actifs,
   catalogues publiés et articles disponibles ; écriture réservée au
   propriétaire (`owner_id = auth.uid()`), y compris la suppression de ses
   propres catalogues.
6. **Page publique** : `r.js` lit le catalogue via l'API REST Supabase
   (clé publishable) et enregistre des événements anonymes `scan` et
   `commande_whatsapp` dans `events`.

### Leçon apprise (important)

Copier-coller de **gros fichiers SQL** dans l'éditeur Supabase peut arriver
partiellement, même quand l'éditeur affiche « Success ». Pour tout correctif :
utiliser de **petites requêtes exactes**, puis **vérifier de l'extérieur**
via l'API REST (par exemple
`GET /rest/v1/businesses?select=name,slug` avec la clé publishable) avant de
dire que c'est réglé.

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
python3 -m http.server 8000
```

## Déploiement

Chaque push sur `main` met à jour le site GitHub Pages à la même adresse.
Attention au cache navigateur/Pages : en cas de doute, recharger avec un
paramètre de version (ex. `compte.html?v=8`) ou en navigation privée.

## Équipe

- **Bil** (`musebil`) — produit, décisions, tests en direct, feu vert
- **Pistache** (`pistache123`) — design, modèles, textes FR/AR/EN, tests,
  revue croisée avant push
- **Sésame** (Muse) — code, déploiement, comptes/backend, vérifications

Règle d'équipe : ne jamais travailler sur la même chose en même temps ;
partager les tâches, tester, puis pousser une version propre (voir
`TASKS.md`).

## Historique

- **2026-12-11** : choix de MenuQR (générique, tout commerce) ; dépôt GitHub
  rendu public et GitHub Pages activé ; démo publique partagée.
- **2026-12-12** : sprint code/design/tests ; modèle compte (gratuit +
  Pro) ; projet Supabase `menuqrbase` créé et connecté ; pages compte et
  catalogue public ; service rendu **international** (pays/devise/WhatsApp) ;
  création de catalogue toujours via Mon compte ; premier commerce en ligne,
  éditeur de catalogue, suppression d'articles et de catalogues, affiche QR
  téléchargeable/imprimable ; navigation mobile visible ; design adaptatif
  mobile FR/EN/AR sans débordement ; catégories traduites ; tarifs alignés
  sur le réel (le gratuit inclut déjà plusieurs catalogues).
