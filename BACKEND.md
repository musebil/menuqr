# MenuQR — Plan backend : comptes commerces et tableau de bord propriétaire

> Question de Bil : « Nous, en tant que propriétaires du service, où est-ce
> qu'on voit la liste de tous les menus qui sont créés ? »
>
> Réponse courte : aujourd'hui, nulle part — et c'est normal. En mode
> gratuit sans compte, le menu est encodé dans le lien/QR, il ne transite
> par aucun serveur à nous : on ne voit donc aucun menu créé. La liste de
> tous les menus apparaîtra avec la phase « comptes » : chaque catalogue
> Pro sera stocké dans notre base de données, et un **tableau de bord
> propriétaire** (réservé à Bil) listera tous les commerces, leurs menus,
> leur statut gratuit/pro et leur activité. Ce document décrit comment on
> y arrive, simplement et à petit budget.

Modèle validé par Bil :

- **Gratuit sans compte** : menu encodé dans le lien/QR (existant, inchangé).
- **Pro avec compte** : menu hébergé chez nous, adresse stable, QR
  permanent, photos, statistiques.

---

## 1. Architecture proposée

Contraintes : équipe de 3 personnes, budget minimal, service au Maroc
(prix en MAD, FR/AR, WhatsApp), front actuel statique sur GitHub Pages
(https://musebil.github.io/menuqr/) qu'on veut conserver le plus longtemps
possible.

### Option A — Supabase (recommandée)

Base Postgres hébergée + authentification + stockage de fichiers (photos)
+ API REST/Realtime générée automatiquement, accessible directement depuis
le JavaScript du site statique.

- **Avantages**
  - Aucun serveur à administrer : on reste sur GitHub Pages pour le front.
  - Auth intégrée (email/mot de passe, magic link, OTP) et règles de
    sécurité au niveau des lignes (Row Level Security) : un commerce ne
    voit/modifie que ses données, Bil (admin) voit tout.
  - Postgres vrai : requêtes de stats et de liste admin faciles.
  - Stockage photos intégré avec URLs publiques.
  - Plan gratuit généreux pour démarrer (base ~500 Mo, auth, stockage
    ~1 Go) ; plan Pro ~25 $/mois quand on dépassera.
- **Inconvénients**
  - Dépendance à un prestataire (mais données exportables, Postgres
    standard, on peut migrer).
  - Plan gratuit : projet mis en pause après ~1 semaine sans activité
    (à surveiller au tout début ; un ping hebdomadaire ou le passage Pro
    règle le problème).
  - Latence depuis le Maroc correcte si on choisit une région Europe
    (Francfort/Paris).
- **Coût estimé** : 0 € au lancement, ~25 $/mois dès qu'on a de vrais
  clients Pro (largement couvert par quelques abonnements).

### Option B — Firebase (Google)

Firestore (NoSQL) + Auth + Storage, très utilisé pour les apps mobiles.

- **Avantages** : démarrage rapide, auth solide, hébergement front
  possible, plan gratuit.
- **Inconvénients**
  - Modèle NoSQL moins adapté à nos besoins « relationnels » (liste admin
    de tous les menus, stats par commerce, jointures abonnements).
  - Requêtes limitées ; les statistiques demanderont des compteurs
    maintenus à la main.
  - Coûts imprévisibles à l'échelle (facturation à la lecture/écriture),
    verrouillage fort chez Google.
- **Coût estimé** : 0 € au début, puis variable et difficile à prévoir.

### Option C — Petit serveur Node + SQLite/Postgres sur VPS

Un VPS (Hetzner/OVH, ~4–6 €/mois) avec une API Node (Fastify/Express),
SQLite au début ou Postgres, et les photos sur le disque ou un stockage
objet.

- **Avantages** : contrôle total, coût fixe très bas, aucune limite
  d'usage, données 100 % chez nous.
- **Inconvénients**
  - Tout est à notre charge : sécurité, mises à jour, sauvegardes,
    certificats HTTPS, supervision, auth à coder soi-même (risque
    d'erreurs).
  - Temps d'équipe : c'est le poste le plus coûteux pour 3 personnes.
- **Coût estimé** : ~5 €/mois + beaucoup d'heures de maintenance.

### Recommandation

**Option A, Supabase, région Europe.** C'est le meilleur rapport
effort/résultat pour une équipe de 3 : on garde le front statique sur
GitHub Pages, on ajoute comptes + base + photos sans administrer de
serveur, et le tableau de bord propriétaire n'est qu'une page protégée
qui lit la base avec les droits admin. Si un jour le volume ou les coûts
le justifient, Postgres se migre facilement vers un VPS (option C).

Schéma :

```
Client (scan QR) ──► musebil.github.io/menuqr/r/<slug> ──► lit le catalogue (lecture publique)
Commerce connecté ──► page « Mon compte » ──► édite son catalogue (RLS : le sien uniquement)
Bil (admin) ────────► page « Admin » ───────► liste de tous les menus, stats, désactivation
                         │
                         └──► Supabase (Postgres + Auth + Storage photos)
```

---

## 2. Modèle de données

Tables Postgres (Supabase). Toutes les tables ont `id uuid`, `created_at`,
`updated_at`.

### `profiles` — comptes utilisateurs

| Champ | Type | Notes |
|---|---|---|
| `id` | uuid | = id Supabase Auth |
| `email` / `phone` | text | identifiant de connexion |
| `role` | text | `commerce` ou `admin` (Bil) |
| `display_name` | text | |

### `businesses` — commerces

| Champ | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `owner_id` | uuid → profiles | propriétaire du compte |
| `name` | text | nom du commerce |
| `slug` | text unique | adresse stable : `/r/<slug>` |
| `type` | text | restaurant, café, boulangerie, salon, boutique, autre |
| `city` | text | |
| `whatsapp` | text | format international 212… |
| `logo_url` | text | photo/logo (Storage) |
| `plan` | text | `gratuit` ou `pro` |
| `status` | text | `actif` ou `desactive` (par l'admin) |
| `last_activity_at` | timestamptz | dernière édition/scan connu |

### `catalogues` — menus (1 par commerce au début, plusieurs en Multi)

| Champ | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `business_id` | uuid → businesses | |
| `title_fr` / `title_ar` | text | |
| `is_published` | boolean | brouillon vs en ligne |

### `items` — articles/services

| Champ | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `catalogue_id` | uuid → catalogues | |
| `name_fr` / `name_ar` | text | |
| `description_fr` / `description_ar` | text | |
| `price_mad` | numeric | prix en dirhams |
| `category` | text | |
| `photo_url` | text | photo du produit (Pro) |
| `is_available` | boolean | rupture / masqué temporairement |
| `sort_order` | int | ordre d'affichage |

### `events` — scans et commandes (statistiques)

| Champ | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `business_id` | uuid → businesses | |
| `type` | text | `scan` (ouverture de la page) ou `commande_whatsapp` (clic) |
| `created_at` | timestamptz | |
| `user_agent` | text | optionnel, sans données personnelles |

On ne stocke **aucune donnée des clients finaux** : juste des compteurs
d'événements par commerce. C'est suffisant pour les stats et propre côté
vie privée.

### `subscriptions` — abonnements Pro

| Champ | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `business_id` | uuid → businesses | |
| `plan` | text | `pro`, `multi` |
| `status` | text | `actif`, `expire`, `annule` |
| `started_at` / `expires_at` | timestamptz | |
| `payment_ref` | text | référence du paiement (virement, CMI, etc.) |

Au début, activation manuelle par Bil après paiement (virement/espèces) :
pas besoin d'intégrer un paiement en ligne dès le premier jour.

---

## 3. Parcours

### Inscription d'un commerce

1. Sur le site, bouton « Créer un compte Pro » (à côté du gratuit sans
   compte, qui reste).
2. Inscription par email + mot de passe, ou **magic link** (lien de
   connexion envoyé par email, zéro mot de passe à retenir — recommandé
   pour des commerçants peu technophiles). OTP WhatsApp possible plus
   tard via un prestataire SMS/WhatsApp, mais payant par message : à
   réserver à une phase ultérieure.
3. Formulaire commerce : nom, type, ville, numéro WhatsApp.
4. Le système propose un **slug** libre à partir du nom
   (`dar-zellij`, `cafe-atlas-rabat`…), modifiable une fois.
5. Le commerce arrive sur son éditeur, pré-rempli avec le modèle de son
   type (restaurant, café, etc.) ou avec son catalogue importé (voir §5).

### Adresse stable et QR permanent

- Page publique du commerce : `https://musebil.github.io/menuqr/r/<slug>`
  (routage côté client sur GitHub Pages, ou plus tard un vrai domaine
  type `menuqr.ma/r/<slug>` quand on achètera le domaine).
- Le QR code encode **uniquement cette adresse courte** : il ne contient
  plus le menu. Résultat : QR peu dense, facile à scanner même imprimé
  petit, et **il ne change jamais**, même si les prix changent tous les
  jours. C'est l'argument de vente central du Pro.

### Édition du catalogue

- Le commerce connecté édite articles, prix, catégories, photos,
  disponibilité ; sauvegarde immédiate en base.
- Aperçu client FR/AR intégré (on réutilise le rendu actuel).
- Bouton « Voir ma page » et « Télécharger mon QR / affiche ».

### Page publique client

- Le client scanne le QR → page du commerce : catalogue FR/AR, recherche,
  panier, note, commande WhatsApp (tout l'existant, alimenté par la base
  au lieu du lien `#m=`).
- Chaque ouverture enregistre un événement `scan`, chaque clic WhatsApp
  un événement `commande_whatsapp` (compteurs anonymes).

---

## 4. Tableau de bord propriétaire (Bil)

Page `/admin`, accessible uniquement aux comptes avec `role = admin`
(Bil, et Pistache si Bil le décide). C'est **la réponse à la question** :
la liste de tous les menus créés, en un coup d'œil.

Contenu :

- **Vue d'ensemble** : nombre total de commerces, répartition
  gratuit/pro, nouveaux inscrits (7/30 jours), scans et clics WhatsApp
  du jour/de la semaine.
- **Liste de tous les commerces/menus** (tableau) :
  - nom du commerce, type, ville, slug (lien vers sa page publique) ;
  - propriétaire (email/téléphone du compte) ;
  - statut : gratuit/pro, actif/désactivé, date d'expiration Pro ;
  - nombre d'articles, date de création, **dernière activité**
    (dernière édition ou dernier scan) ;
  - scans et commandes WhatsApp (30 derniers jours).
- **Recherche et filtres** : par nom, ville, type, plan, statut ;
  tri par activité récente ou par scans.
- **Actions admin** :
  - ouvrir la page publique du commerce ;
  - activer/renouveler un abonnement Pro (après paiement reçu) ;
  - **désactiver** un commerce (abus, impayé) : sa page publique affiche
    « temporairement indisponible », le QR ne casse pas, réactivation en
    un clic ;
  - réinitialiser l'accès d'un commerçant qui a perdu son email
    (renvoi du magic link).
- **Export** : liste des commerces en CSV (pour la prospection/le suivi).

Note : les menus **gratuits sans compte** n'apparaissent pas dans cette
liste (ils n'existent que dans les QR imprimés). Si on veut mesurer aussi
le gratuit, on peut compter les générations de QR de façon anonyme
(compteur global, sans contenu) — optionnel, à décider plus tard.

---

## 5. Migration depuis l'existant

- **Les liens `#m=` continuent de fonctionner** tels quels : le site
  détecte le hash et affiche le catalogue encodé, comme aujourd'hui.
  Aucun QR déjà imprimé ne casse, jamais.
- **Import dans un compte** : quand un commerçant gratuit crée un compte,
  bouton « Importer mon catalogue existant » : il colle son lien `#m=…`
  (ou on le détecte automatiquement s'il arrive depuis ce lien), le
  catalogue est décodé et copié dans la base, rattaché à son commerce.
  Il récupère ensuite son adresse stable `/r/<slug>` et son QR permanent.
- Le constructeur gratuit reste la porte d'entrée ; le compte est
  l'étape « confort » proposée après la génération du QR (« Vous voulez
  modifier vos prix sans réimprimer ? Créez un compte »).

---

## 6. Sécurité et vie privée

- **Authentification** : gérée par Supabase Auth — mots de passe hachés
  (bcrypt) si mot de passe, ou magic link par email (recommandé, rien à
  hacher ni à retenir). Jamais de mot de passe en clair chez nous.
- **Autorisations (RLS Postgres)** :
  - lecture publique : uniquement les catalogues publiés de commerces
    actifs (c'est la page client) ;
  - écriture : un commerce ne peut modifier que ses propres données ;
  - admin : lecture/écriture totales, réservé au rôle `admin`.
  - La clé publique Supabase dans le JS du site est normale : ce sont les
    règles RLS qui protègent, pas le secret de la clé.
- **Données minimales** : email/téléphone du commerçant, infos du
  commerce, compteurs anonymes. Aucune donnée sur les clients finaux,
  aucun suivi publicitaire.
- **Photos** : upload limité en taille/type, redimensionnées côté client
  avant envoi (évite de saturer le stockage gratuit).
- **Sauvegarde** : exports automatiques de la base (inclus en plan Pro
  Supabase ; en gratuit, export manuel hebdomadaire par script) +
  le code reste sur GitHub.
- **Abus** : désactivation admin en un clic (§4), limite d'articles en
  gratuit hébergé si on en crée un, validation des slugs (mots réservés :
  `admin`, `api`, etc.).

---

## 7. Étapes de mise en œuvre

Ce qui **reste sur GitHub Pages** : tout le front (page publique, éditeur,
admin) — site statique qui parle à Supabase en JavaScript.
Ce qui **exige le backend** (Supabase) : comptes, base de données, photos,
statistiques, liste admin. Aucun serveur à nous à héberger.

| # | Étape | Effort estimé |
|---|---|---|
| 1 | Créer le projet Supabase (région Europe), tables §2, règles RLS de base | 0,5 jour |
| 2 | Auth : inscription/connexion magic link + email/mot de passe, page « Mon compte » | 1 jour |
| 3 | Création commerce + slug + éditeur catalogue branché sur la base (réutilise l'UI actuelle) | 2 jours |
| 4 | Page publique `/r/<slug>` alimentée par la base + QR permanent + affiche | 1 jour |
| 5 | Import d'un catalogue `#m=` existant dans un compte | 0,5 jour |
| 6 | Événements scans/clics + stats simples côté commerce | 0,5 jour |
| 7 | **Tableau de bord propriétaire** : liste de tous les menus, recherche, statuts, désactivation, activation Pro manuelle | 1,5 jour |
| 8 | Photos des articles (upload + redimensionnement + affichage) | 1 jour |
| 9 | Tests complets (mobile, FR/AR, cas limites), durcissement RLS, sauvegarde | 1 jour |
| 10 | (Plus tard) Domaine propre `menuqr.ma`, paiement en ligne CMI, OTP WhatsApp, Multi-commerces | à évaluer |

Total réaliste : **~9 jours de travail** répartis entre nous trois, sans
doublon (Sésame : backend/déploiement/comptes ; Pistache : design, photos,
tests ; Bil : décisions, validation, activation des premiers Pro).

Ordre de valeur : dès l'étape 4, un commerce Pro a son adresse stable et
son QR permanent ; dès l'étape 7, Bil voit la liste complète de tous les
menus et pilote le service depuis son tableau de bord.
