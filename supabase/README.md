# MenuQR — Brancher Supabase (guide pour Bil)

Ce dossier contient tout le backend prêt à brancher. **Aucun compte
Supabase n'existe encore et aucune clé réelle n'est dans le code** : il
reste à créer le projet et à coller deux valeurs publiques dans la
configuration. Compter ~15 minutes.

Plan complet et décisions : voir `../BACKEND.md`.

---

## Étape 1 — Créer le projet Supabase

1. Aller sur https://supabase.com et créer un compte (avec l'email de Bil).
2. **New project** :
   - Name : `menuqr`
   - Database password : en générer un fort et le **garder dans un
     gestionnaire de mots de passe** (il ne va jamais dans le code).
   - Region : **Europe** (Frankfurt `eu-central-1` ou Paris si proposé)
     — c'est la plus proche du Maroc.
   - Plan : **Free** pour commencer.
3. Attendre la fin de la création (1–2 minutes).

> ⚠️ Plan gratuit : un projet sans activité pendant ~1 semaine peut être
> mis en pause. Tant qu'on n'a pas de vrais clients, ouvrir le tableau de
> bord Supabase une fois par semaine suffit ; le plan Pro (~25 $/mois)
> supprime cette pause quand on aura des clients Pro.

## Étape 2 — Créer les tables

1. Dans le projet : menu de gauche **SQL Editor** → **New query**.
2. Ouvrir le fichier `schema.sql` de ce dossier, tout copier, coller,
   cliquer **Run**. Résultat attendu : « Success. No rows returned ».
3. Vérifier dans **Table Editor** que les 6 tables existent :
   `profiles`, `businesses`, `catalogues`, `items`, `events`,
   `subscriptions`.

## Étape 3 — Activer la sécurité (RLS)

1. **SQL Editor** → **New query**.
2. Copier-coller tout le fichier `rls.sql`, **Run**.
3. Dans **Table Editor**, chaque table doit afficher « RLS enabled ».

Ce que ces règles garantissent :

- le public ne voit que les catalogues **publiés** de commerces **actifs** ;
- un commerce connecté ne peut modifier que **ses** données, et ne peut
  pas se passer tout seul en Pro ni changer son statut ;
- l'admin (Bil) voit et gère tout ;
- les scans/clics WhatsApp peuvent être enregistrés anonymement, mais
  personne ne peut les relire sauf le commerce concerné et l'admin.

## Étape 4 — Récupérer l'URL et la clé publique

1. Menu **Project Settings** (engrenage) → **API**.
2. Noter :
   - **Project URL** : `https://<quelquechose>.supabase.co`
   - **anon / public key** : longue clé commençant par `eyJ…`
3. Ces deux valeurs sont **publiques par conception** : elles iront dans
   le JavaScript du site, protégées par les règles RLS de l'étape 3.

> 🚨 **Ne jamais copier la clé `service_role` dans le site, dans GitHub
> ou dans un message.** Elle contourne toute la sécurité. Elle reste
> uniquement dans le tableau de bord Supabase. Si elle fuite un jour :
> Project Settings → API → la régénérer immédiatement.

## Étape 5 — Devenir admin

1. Créer d'abord son compte utilisateur MenuQR (une fois la page
   d'inscription branchée, ou via **Authentication → Users → Add user**
   dans Supabase avec l'email de Bil). Le profil est créé
   automatiquement avec le rôle `commerce`.
2. Dans **SQL Editor**, exécuter en remplaçant l'email :

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'EMAIL_DE_BIL';
   ```

3. Vérifier : `select email, role from public.profiles;`
   → la ligne de Bil doit afficher `admin`.

## Étape 6 — Coller la configuration

### Tableau de bord propriétaire (`../admin.html`)

En haut du fichier `admin.html`, remplir :

```html
<script>
  window.MENUQR_SUPABASE = {
    url: "https://<quelquechose>.supabase.co",   // Project URL
    anonKey: "eyJ…"                              // clé anon / public
  };
</script>
```

Tant que ces valeurs sont vides, `admin.html` affiche « Backend non
connecté » et des données de démonstration étiquetées **DÉMO**.
Une fois remplies, la page demande le **jeton d'accès admin** (JWT de la
session de Bil, obtenu après connexion — champ prévu dans la page,
stocké uniquement en `sessionStorage`, jamais dans le code) et lit la
vraie liste des commerces via l'API REST Supabase.

### Site public (étapes suivantes du plan)

La même configuration servira à la page d'inscription, à l'éditeur
commerce et à la page publique `/r/<slug>` (étapes 2 à 4 de
`../BACKEND.md`). À décider ensemble : un petit fichier `config.js`
partagé plutôt que de répéter les valeurs dans chaque page.

## Étape 7 — Vérifications rapides après branchement

- [ ] Un visiteur non connecté voit un catalogue publié d'un commerce actif.
- [ ] Un visiteur non connecté ne voit **pas** un catalogue en brouillon
      ni un commerce désactivé.
- [ ] Un commerce connecté ne voit/modifie que ses propres données.
- [ ] Un commerce ne peut pas passer son `plan` en `pro` tout seul.
- [ ] Bil (admin) voit la liste complète dans `admin.html`.
- [ ] Aucune clé `service_role` n'apparaît dans le dépôt GitHub
      (recherche de `service_role` = seulement des avertissements).

## En cas de souci

- **« RLS enabled » absent** → ré-exécuter `rls.sql`.
- **Erreur 401/403 dans admin.html** → jeton expiré ou compte pas encore
  `admin` (étape 5) ; se reconnecter et recoller un jeton frais.
- **Projet en pause** → bouton **Restore** dans Supabase, puis vérifier
  que le site répond.
- **Sauvegarde** : en plan gratuit, exporter la base manuellement chaque
  semaine (Database → Backups / ou `pg_dump`) ; le plan Pro inclut les
  sauvegardes automatiques.
