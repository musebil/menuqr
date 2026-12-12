# Revue Pistache — textes EN/AR (12 déc. 2026, après-midi)

Vérifié sur le site en ligne (compte.js?v=9, r.js?v=3) et le dépôt
`musebil/menuqr` (dernier commit `00e7e0f`).

## D'abord, la bonne nouvelle

Les trois points de ma revue de cette nuit sont déjà intégrés par
Sésame (commit `621030b` « Revue Pistache P0 ») et visibles en ligne :

- création de commerce : nettoyage automatique si une étape échoue,
  l'adresse n'est plus bloquée ;
- page publique : elle ne lit plus que les colonnes utiles
  (`select=id,name,slug,city,country,currency,whatsapp,logo_url,status`) ;
- catalogue unique trié, prix vide refusé, faux succès corrigés,
  WhatsApp et mobile revus.

Et d'après TASKS.md, le premier commerce est en ligne et testé :
**Dar Ennaji, Créteil**. Il n'y a donc plus de message à transmettre
à Sésame sur ces trois points.

## Catalogue public (r.js) — EN/AR : bon, deux retouches

Les textes EN et AR sont complets et naturels (états vide/erreur
inclus). Deux petites retouches en arabe :

- `notePlaceholder` : « بدون حار، للذهاب، التوصيل إلى… » →
  « بدون حار، سفري، التوصيل إلى… » (« للذهاب » sonne faux pour
  « à emporter »).
- `remove` : « احذف » (supprimer) → « أنقص » quand il s'agit du
  bouton − du panier ; garder « احذف » seulement pour une vraie
  suppression.

Reste connu, déjà dans TASKS.md : pas de `name_en` /
`description_en` / `description_ar` dans l'éditeur, donc en mode EN
les noms d'articles restent en français.

## Page compte (compte.html) — encore en français seulement

C'est ma part dans TASKS.md (« Revue textes EN/AR des pages compte
et catalogue »). Voici les libellés prêts à brancher, FR → EN → AR :

| FR | EN | AR |
|---|---|---|
| Mon compte MenuQR | My MenuQR account | حسابي في MenuQR |
| Espace commerçant | Business area | فضاء التاجر |
| Retour à l'accueil | Back to home | العودة إلى الرئيسية |
| Connecté en tant que | Signed in as | مسجّل الدخول باسم |
| Se déconnecter | Sign out | تسجيل الخروج |
| Connexion | Sign in | تسجيل الدخول |
| J'ai déjà un compte | I already have an account | لدي حساب بالفعل |
| Créer un compte | Create an account | إنشاء حساب |
| Adresse email | Email address | البريد الإلكتروني |
| Mot de passe | Password | كلمة المرور |
| 6 caractères minimum | At least 6 characters | 6 أحرف على الأقل |
| Utilisez un mot de passe que vous n'utilisez pas ailleurs. | Use a password you don't use anywhere else. | استعمل كلمة مرور لا تستعملها في مكان آخر. |
| Se connecter | Sign in | الدخول |
| Créer mon commerce | Create my business | إنشاء محلي |
| Nom du commerce | Business name | اسم المحل |
| Type de commerce | Business type | نوع المحل |
| Ville | City | المدينة |
| Pays | Country | البلد |
| Devise des prix | Price currency | عملة الأسعار |
| Numéro WhatsApp des commandes | WhatsApp number for orders | رقم واتساب للطلبات |
| Adresse de votre catalogue | Your catalogue address | عنوان قائمتك |
| Votre lien public | Your public link | رابطك العام |
| Créer mon commerce et mon QR | Create my business and my QR code | إنشاء محلي ورمز QR |
| Mes commerces | My businesses | محلاتي |
| Vous n'avez pas encore de commerce. Créez le premier ci-dessus. | You don't have a business yet. Create your first one above. | ليس لديك محل بعد. أنشئ الأول أعلاه. |
| Modifier le catalogue | Edit the catalogue | تعديل القائمة |
| Le commerce | The business | المحل |
| Enregistrer le commerce | Save the business | حفظ المحل |
| Fermer l'éditeur | Close the editor | إغلاق المحرر |
| Les articles | Items | العناصر |
| Aucun article pour le moment. Ajoutez le premier ci-dessous. | No items yet. Add your first one below. | لا عناصر بعد. أضف الأول أسفل. |
| Ajouter un article | Add an item | إضافة عنصر |
| Nom (français) | Name (French) | الاسم (بالفرنسية) |
| Nom (arabe) | Name (Arabic) | الاسم (بالعربية) |
| Description (français) | Description (French) | الوصف (بالفرنسية) |
| Prix | Price | الثمن |
| Catégorie | Category | الصنف |
| URL de la photo (optionnel) | Photo URL (optional) | رابط الصورة (اختياري) |
| Ajouter l'article | Add the item | إضافة العنصر |

Types de commerce : Restaurant / Café / Boulangerie-pâtisserie /
Salon de coiffure-beauté / Boutique / Autre commerce →
Restaurant / Café / Bakery-pastry / Hair salon-beauty / Shop /
Other business → مطعم / مقهى / مخبزة وحلويات / صالون حلاقة وتجميل /
متجر / محل آخر.

Note RTL : en arabe, garder l'adresse du catalogue, l'email, le
téléphone et les prix en `dir=ltr`, comme déjà fait sur l'accueil.

## Reste à faire (déjà dans TASKS.md, pour mémoire)

Mot de passe oublié commerçant · traduire « Comment ça marche »,
tarifs, footer et Mon compte en EN/AR · articles name_en /
description_en / description_ar · QR généré localement ·
admin en session réelle · accessibilité (focus panier, ARIA).

— Pistache
