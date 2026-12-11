# MenuQR — Rapport de tests QA

- **Date :** 2026-12-12, 00:00–00:02 CET (Europe/Paris)
- **Périmètre :** tests uniquement. Aucun fichier du site modifié, rien poussé.
- **Méthode :** serveur local `python3 -m http.server` + `curl`, `curl` sur le site
  déployé, `node --check`, tests de logique pure sous Node (fonctions extraites
  d'`app.js` sans le modifier, script temporaire hors dépôt), relecture du code.
- **⚠️ Contexte :** le code local évoluait **pendant** les tests (autre tâche en
  parallèle) : `index.html` est passé de 4 832 à 9 264 octets, `app.js` de
  11 296 à 17 847, `styles.css` de 3 966 à 8 999, en quelques minutes
  (ajout des sections « Comment ça marche » / « Tarifs », recherche, note de
  commande, quantités +/−, sauvegarde locale, assainissement des données).
  Les résultats ci-dessous portent sur un **instantané figé** de ces fichiers
  (tailles ci-dessus) pour le local, et sur la version déployée pour la prod.
  À re-vérifier après le prochain déploiement.

## 1. Site local (http.server + curl)

| Vérification | Résultat |
|---|---|
| `GET /` | ✅ 200, servi à l'identique du fichier sur disque |
| `GET /app.js` | ✅ 200, `text/javascript` |
| `GET /styles.css` | ✅ 200, `text/css` |
| `GET /inexistant` | ✅ 404 |
| Titre `<title>MenuQR — Catalogues QR…` | ✅ présent |
| Démo `#demo`, constructeur `#builder`, QR `#qrImg`, bouton WhatsApp, bascule langue, sélecteur type de commerce `#fType` | ✅ tous présents |
| `meta viewport`, `lang="fr"`, meta description/OG/theme-color, favicon | ✅ présents (version locale récente) |
| Sections `#comment` et `#tarifs` | ✅ présentes en local, avec leurs classes CSS |

## 2. Site déployé https://musebil.github.io/menuqr/

| Vérification | Résultat |
|---|---|
| `GET /` | ✅ 200 en ~1,4 s, titre correct |
| `GET /app.js`, `GET /styles.css` | ✅ 200 |
| En-têtes | ✅ HTTPS + HSTS, `charset=utf-8` |
| Comparaison local/prod | ⚠️ **La prod est en retard** : `index.html` 4 832 o (prod) vs 9 264 o (local), `app.js` 11 296 vs 17 847, `styles.css` 3 966 vs 8 999. `Last-Modified` prod : 11 déc. 2026, 22:55:48 GMT. Les sections « Comment ça marche »/« Tarifs », la recherche, la note et les quantités ne sont **pas encore en ligne**. Normal si le push n'a pas encore eu lieu — à confirmer. |

## 3. Logique pure (Node, 27 tests, 0 échec)

`node --check app.js` ✅. Fonctions testées : `encodeMenu`/décodage `#m=`,
`cleanPhone`, `validPrice`, `sanitizeMenu`, `normalizeText`.

### Ce qui passe
- Aller-retour encodage/décodage du lien `#m=` avec arabe et emoji ✅
- Hash invalide : exception captée, repli sur la démo ✅
- `cleanPhone` : `+212 6 12-34-56-78` et `00212…` → `212612345678` ✅
- Prix négatifs et non numériques rejetés ; articles sans nom filtrés ✅
- Catalogue vide conservé vide ; catégorie absente → « Divers » ✅
- Recherche insensible aux accents, arabe inchangé ✅
- API QR externe `api.qrserver.com` joignable (200, PNG) ✅

### Ce qui casse / limites mesurées
- 🔴 **Numéro local non converti** : `0612345678` reste `0612345678` →
  lien `wa.me/0612345678` invalide. Un commerçant marocain saisira
  naturellement son numéro en `06…`.
- 🔴 **Numéro absent → numéro démo** : sans téléphone, `sanitizeMenu`
  retombe sur `212600000000`. Les commandes partent vers un faux numéro,
  sans aucun avertissement.
- 🔴 **Longueur du lien/QR** : 7 articles → lien de 1 232 caractères ;
  **20 articles → 3 300** ; 50 → 8 100 ; 100 → 16 112. Au-delà d'une
  quinzaine d'articles, le QR devient extrêmement dense (capacité max d'un
  QR ≈ 2 953 octets) : illisible imprimé en petit sur une table, même si
  l'API renvoie encore une image. C'est LA limite structurelle du
  « catalogue dans l'URL ».
- 🟠 **Doublons de nom** : le panier est indexé par `item.name` et
  `find` renvoie le premier. Deux articles « Thé » à 10 et 99 MAD →
  toujours facturé 10 MAD.
- 🟠 **Totaux flottants non arrondis** : prix décimaux acceptés
  (12,5 malgré `step=1`) ; `3 × 0,1` affiche `0.30000000000000004 MAD`.
  Pas de séparateur de milliers (`1200 MAD` au lieu de `1 200 MAD`).
- 🟠 **Prix 0 incohérent** : accepté par `validPrice`/`sanitizeMenu`
  (article « offert » possible via lien) mais refusé par le constructeur
  (`price <= 0`). Et `validPrice("")` vaut 0 (`Number("") === 0`).
- 🟡 Base64 non URL-safe (`+`, `/`, `=`) : OK dans un fragment `#`,
  mais fragile si le lien est recopié/partagé par des applis qui le
  ré-encodent. `escape`/`unescape` sont dépréciés.

## 4. Relecture : bugs et limites potentiels

### Fonctionnel
- 🔴 **i18n écrase le positionnement générique** : au chargement,
  `renderTexts()` remplace les textes génériques du HTML par les textes
  « restaurant » d'`I18N.fr` (« Pour les restaurants du Maroc »,
  « choisit ses plats », « Nom du restaurant », pied de page
  « pour les restaurants »). Le site se présente comme restaurant-only
  alors que le service est générique tout commerce.
- 🟠 **Sections non traduites** : « Comment ça marche », « Tarifs »,
  liens de navigation et de pied de page, libellé « Type de commerce »
  et catégories d'articles restent en français en mode arabe.
- 🟠 **Modèles `restaurant` et `autre` sans effet** : `TEMPLATES` ne les
  contient pas. Après avoir choisi « Café », re-choisir « Restaurant »
  ne change rien (les articles du café restent).
- 🟠 **Catégories du constructeur figées** : `dishCat` ne propose que
  Plats/Entrées/Desserts/Boissons, même pour un salon ou une boutique.
  Impossible d'ajouter un article dans « Coiffure » ou « Cuir ».
- 🟠 **Pas d'édition/suppression d'article** dans le constructeur :
  on peut seulement ajouter. Une faute de frappe oblige à tout refaire
  (ou à changer de modèle, ce qui **efface le catalogue sans confirmation**
  et le sauvegarde aussitôt).
- 🟠 **Commande à panier vide** : le bouton WhatsApp est toujours actif ;
  il envoie « je voudrais commander : / Total : 0 MAD ».
- 🟡 **Sauvegarde locale piégeuse** : le catalogue édité est restauré au
  retour sur le site (bien pour le commerçant), mais aucun bouton
  « réinitialiser » ; et un visiteur qui ouvre un lien partagé puis touche
  au constructeur écrase sa propre sauvegarde avec le catalogue d'autrui.
- 🟡 Description des articles non éditable dans le constructeur
  (`desc: ""` forcé) alors que la démo en affiche.
- 🟡 Catégorie nommée « Tout » par un commerçant : collision avec le
  filtre « Tout ».

### QR code / partage
- 🟠 **Dépendance externe + vie privée** : le QR est généré par
  `api.qrserver.com` ; tout le catalogue et le numéro WhatsApp transitent
  chez ce tiers à chaque génération. Aucun repli si l'API est en panne
  (image cassée, pas de message).
- 🟠 **Régénération à chaque frappe** : les écouteurs `input` sur
  nom/ville/téléphone appellent `refreshShare()` → un appel réseau QR
  par caractère tapé (clignotement, charge, risque de rate-limit).
- 🟡 Bouton « Copier le lien » : `navigator.clipboard` sans `try/catch`
  (échec silencieux hors contexte sécurisé), libellé jamais réinitialisé.

### Accessibilité / mobile
- 🟠 Bouton « + » d'ajout : `aria-label="+"` seulement (illisible au
  lecteur d'écran) ; boutons catégories sans `aria-pressed` ; champs
  produit (nom, nom arabe, prix) et champs injectés (recherche, note)
  **sans `<label>`**, placeholder seul ; lien de partage sans label.
- 🟠 Cible tactile du bouton « + » : 34 px (< 44 px recommandés).
- 🟡 Navigation masquée sur mobile (`nav a{display:none}` ≤ 820 px)
  sans menu de remplacement : « Comment ça marche »/« Tarifs »
  inaccessibles autrement qu'en défilant.
- 🟡 Barre panier non fixe sur mobile : avec un long catalogue, le
  bouton de commande est loin en bas.
- 🟡 Pas de `prefers-reduced-motion` (défilement doux imposé) ;
  contraste du terracotta `#c96f3b` sur fond sable/blanc à vérifier
  pour les petits textes (eyebrow, prix).
- 🟡 `structuredClone` : navigateurs anciens non couverts, aucun repli.

### Divers
- 🟡 Nom/ville/articles sans limite de longueur → mise en page et URL
  peuvent exploser.
- 🟡 Le badge « Ouvert » est statique, toujours affiché.
- 🟡 XSS : plutôt bien géré (noms/descriptions via `textContent`,
  prix assaini en nombre avant interpolation). À conserver.

## 5. Correctifs priorisés

1. **Téléphone WhatsApp** : convertir `06…`/`07…` en `2126…`/`2127…`,
   valider la longueur, et ne **jamais** retomber silencieusement sur le
   numéro démo (bloquer la commande + message si numéro absent/invalide).
2. **Longueur lien/QR** : avertir au-delà de ~15 articles ; à terme,
   catalogue hébergé (lien court) plutôt que dans l'URL. En attendant :
   QR généré côté client (plus de tiers, plus d'appel par frappe —
   débouncer `refreshShare`).
3. **Cohérence générique + i18n** : aligner `I18N.fr/ar` sur « tout
   commerce », traduire les nouvelles sections et les catégories,
   catégories du constructeur selon le type de commerce, modèles
   `restaurant`/`autre` fonctionnels.
4. Panier : indexer par identifiant unique (pas le nom), désactiver la
   commande si panier vide, arrondir/formater les prix (`Intl.NumberFormat`).
5. Constructeur : éditer/supprimer un article, confirmation avant
   changement de modèle, bouton réinitialiser, description éditable.
6. Accessibilité : labels partout, `aria-label` explicites, cibles ≥ 44 px,
   `aria-pressed`, `prefers-reduced-motion`, navigation mobile.
7. Re-déployer puis re-tester la prod (elle a une version de retard).
