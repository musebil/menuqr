// MenuQR — page compte commerçant : auth Supabase, création de commerce,
// import du catalogue local, liste avec QR permanent.
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var cfg = window.MENUQR_SUPABASE || {};
  var sb = null;
  var currentUser = null;
  var authMode = "login"; // "login" | "signup"
  var isRecovery = /[#&]type=recovery(&|$)/.test(location.hash || "");
  var slugTouched = false;
  var slugCheckTimer = null;
  var RESERVED = ["admin", "api", "r", "login", "signup", "menuqr", "www", "app", "compte"];


  // ---------- langues FR / EN / AR (libellés revue Pistache 2026-12-12) ----------
  var lang = "fr";
  try {
    var savedLang = localStorage.getItem("menuqr.lang");
    if (["fr", "en", "ar"].indexOf(savedLang) !== -1) lang = savedLang;
  } catch (e) {}
  var T = {
    fr: {
      docTitle: "Mon compte commerçant — MenuQR", backHome: "← Retour à l'accueil",
      eyebrow: "Espace commerçant", title: "Mon compte MenuQR",
      lead: "Créez votre commerce une fois : votre QR code reste le même pour toujours, et vous modifiez vos prix quand vous voulez.",
      signedInAs: "Connecté en tant que ", signOut: "Se déconnecter",
      signIn: "Connexion", haveAccount: "J'ai déjà un compte", createAccount: "Créer un compte",
      email: "Adresse email", password: "Mot de passe", passwordPh: "6 caractères minimum",
      passwordHelp: "Utilisez un mot de passe que vous n'utilisez pas ailleurs.",
      doSignIn: "Se connecter", doCreateAccount: "Créer mon compte",
      forgot: "Mot de passe oublié ?",
      resetTitle: "Nouveau mot de passe",
      resetHelp: "Choisissez un nouveau mot de passe pour votre compte commerçant.",
      newPassword: "Nouveau mot de passe", confirmPassword: "Confirmez le mot de passe",
      confirmPh: "Le même mot de passe", saveNewPassword: "Enregistrer le nouveau mot de passe",
      createBiz: "Créer mon commerce", bizName: "Nom du commerce *", bizType: "Type de commerce",
      city: "Ville", country: "Pays", currency: "Devise des prix",
      whatsapp: "Numéro WhatsApp des commandes",
      whatsappHelp: "Numéro local (06…) ou international (+indicatif…) acceptés, selon le pays choisi.",
      whatsappPh: "Ex. : 0612345678 ou +33 6 12 34 56 78",
      slugLabel: "Adresse de votre catalogue *", publicLink: "Votre lien public : ",
      slugHelp: " — minuscules, chiffres et tirets, 3 à 60 caractères.",
      yourBiz: "votre-commerce", createBizQr: "Créer mon commerce et mon QR",
      myBiz: "Mes commerces",
      noBiz: "Vous n'avez pas encore de commerce. Créez le premier ci-dessus.",
      editCatalogue: "Modifier le catalogue", theBiz: "Le commerce",
      saveBiz: "Enregistrer le commerce", closeEditor: "Fermer l'éditeur",
      items: "Les articles",
      noItems: "Aucun article pour le moment. Ajoutez le premier ci-dessous.",
      addItem: "Ajouter un article", nameFr: "Nom (français) *", nameAr: "Nom (arabe)",
      descFr: "Description (français)", price: "Prix *", category: "Catégorie",
      photoOpt: "URL de la photo (optionnel)", photo: "URL de la photo",
      addTheItem: "Ajouter l'article", available: " Disponible à la commande",
      save: "Enregistrer", del: "Supprimer",
      namePh: "Ex. : Café Atlas", cityPh: "Ex. : Casablanca",
      itemNamePh: "Ex. : Café noir", itemNameArPh: "Ex. : قهوة",
      pricePh: "Ex. : 15 ou 15,50", categoryPh: "Divers",
      types: { restaurant: "Restaurant", cafe: "Café", boulangerie: "Boulangerie / pâtisserie",
        salon: "Salon de coiffure / beauté", boutique: "Boutique", autre: "Autre commerce" },
      online: "En ligne", disabled: "Désactivé", free: "gratuit",
      copyLink: "Copier le lien", copied: "Lien copié ✓", viewCatalogue: "Voir le catalogue",
      editBtn: "✏️ Modifier le catalogue", posterBtn: "⬇️ Télécharger l'affiche QR",
      printBtn: "🖨️ Imprimer l'affiche", deleteCatalogueBtn: "🗑️ Supprimer le catalogue",
      qrAlt: "QR code de {name}",
      confirmDeleteCatalogue: "Supprimer définitivement le catalogue « {name} » et tous ses articles ? Le lien et le QR ne fonctionneront plus.",
      deleteRefused: "Suppression refusée : catalogue introuvable ou non autorisé.",
      catalogueDeleted: "Catalogue « {name} » supprimé.",
      importNote: "Bonne nouvelle : vos {n} article(s) créés sans compte seront importés automatiquement dans votre commerce.",
      exampleNote: "Deux articles d'exemple seront créés pour démarrer ; vous les modifierez ensuite.",
      authInvalid: "Entrez un email valide et un mot de passe de 6 caractères minimum.",
      alreadyAccount: "Un compte existe déjà avec cet email. Connectez-vous plutôt.",
      confirmEmail: "Compte créé ! Confirmez votre adresse via le lien envoyé à {email}, puis revenez vous connecter ici.",
      welcome: "Bienvenue ! Votre compte est créé.",
      forgotNeedEmail: "Entrez d'abord l'adresse email de votre compte, puis cliquez sur « Mot de passe oublié ? ».",
      forgotSent: "Si un compte existe avec {email}, un lien pour choisir un nouveau mot de passe vient d'être envoyé. Ouvrez-le, puis revenez sur cette page.",
      passwordTooShort: "Le mot de passe doit contenir au moins 6 caractères.",
      passwordMismatch: "Les deux mots de passe ne sont pas identiques.",
      passwordUpdated: "Mot de passe mis à jour. Vous êtes connecté à votre compte commerçant.",
      resetExpired: " Si le lien a expiré, redemandez-en un depuis « Mot de passe oublié ? ».",
      slugFormat: "✗ 3 à 60 caractères : minuscules, chiffres et tirets.",
      slugReserved: "✗ Cette adresse est réservée, choisissez-en une autre.",
      slugTaken: "✗ Déjà prise — essayez par exemple « {slug}-ma ».",
      slugFree: "✓ Adresse disponible.",
      needBizName: "Donnez un nom à votre commerce.",
      badWhatsapp: "Numéro WhatsApp invalide : entrez le numéro local (06…) ou international (+indicatif…).",
      checkSlug: "Vérifiez l'adresse du catalogue ci-dessus.",
      creating: "Création en cours…",
      created: "🎉 Commerce créé ! Votre lien permanent : {url} ({n} article(s)). Imprimez le QR ci-dessous, il ne changera plus.",
      createRollback: " Rien n'a été créé, vous pouvez réessayer avec la même adresse.",
      posterPreparing: "Préparation de l'affiche…", posterDone: "Affiche téléchargée ✓",
      posterFail: "Téléchargement impossible ici, utilisez Imprimer l'affiche.",
      qrFail: "QR introuvable, réessayez dans un instant.",
      popupFail: "Autorisez les fenêtres pop-up pour imprimer l'affiche.",
      editorTitle: "Modifier le catalogue — {name}",
      slugNote: "Adresse du catalogue : {url} — elle ne change pas, pour que votre QR code imprimé reste valable pour toujours.",
      loadingCatalogue: "Chargement du catalogue…",
      itemNameRequired: "Le nom français de l'article est obligatoire.",
      badPriceNamed: "Prix invalide pour « {name} » : entrez un nombre, par exemple 15 ou 15,50.",
      badPhotoNamed: "URL de photo invalide pour « {name} » : elle doit commencer par http:// ou https://.",
      editRefused: "Modification refusée.", deleteRefusedShort: "Suppression refusée.",
      itemSaved: "Article « {name} » enregistré. Le catalogue public est à jour, le QR ne change pas.",
      confirmDeleteItem: "Supprimer définitivement « {name} » du catalogue ?",
      thisItem: "cet article", itemDeleted: "Article « {name} » supprimé.",
      openBizFirst: "Ouvrez d'abord un commerce à modifier.",
      needItemName: "Donnez un nom français à l'article.",
      badPrice: "Prix invalide : entrez un nombre, par exemple 15 ou 15,50.",
      badPhoto: "URL de photo invalide : elle doit commencer par http:// ou https://.",
      itemAdded: "Article « {name} » ajouté au catalogue.",
      bizSaved: "Commerce enregistré. L'adresse et le QR code restent les mêmes.",
      configMissing: "Configuration manquante : impossible de joindre le service de comptes pour le moment.",
      errAlready: "Un compte existe déjà avec cet email. Connectez-vous plutôt.",
      errCredentials: "Email ou mot de passe incorrect.",
      errNotConfirmed: "Votre email n'est pas encore confirmé : ouvrez le lien reçu par email, puis connectez-vous.",
      errPassword: "Le mot de passe doit contenir au moins 6 caractères.",
      errRate: "Trop de tentatives. Attendez quelques minutes puis réessayez.",
      errDuplicate: "Cette adresse est déjà prise par un autre commerce. Choisissez-en une autre.",
      errNetwork: "Connexion au serveur impossible. Vérifiez votre internet puis réessayez.",
      errGeneric: "Une erreur est survenue. Réessayez."
    },
    en: {
      docTitle: "My business account — MenuQR", backHome: "← Back to home",
      eyebrow: "Business area", title: "My MenuQR account",
      lead: "Create your business once: your QR code stays the same forever, and you change your prices whenever you like.",
      signedInAs: "Signed in as ", signOut: "Sign out",
      signIn: "Sign in", haveAccount: "I already have an account", createAccount: "Create an account",
      email: "Email address", password: "Password", passwordPh: "At least 6 characters",
      passwordHelp: "Use a password you don't use anywhere else.",
      doSignIn: "Sign in", doCreateAccount: "Create my account",
      forgot: "Forgot your password?",
      resetTitle: "New password",
      resetHelp: "Choose a new password for your business account.",
      newPassword: "New password", confirmPassword: "Confirm the password",
      confirmPh: "The same password", saveNewPassword: "Save the new password",
      createBiz: "Create my business", bizName: "Business name *", bizType: "Business type",
      city: "City", country: "Country", currency: "Price currency",
      whatsapp: "WhatsApp number for orders",
      whatsappHelp: "Local number (06…) or international (+dialling code…) accepted, depending on the country chosen.",
      whatsappPh: "E.g. 0612345678 or +33 6 12 34 56 78",
      slugLabel: "Your catalogue address *", publicLink: "Your public link: ",
      slugHelp: " — lowercase letters, numbers and hyphens, 3 to 60 characters.",
      yourBiz: "your-business", createBizQr: "Create my business and my QR code",
      myBiz: "My businesses",
      noBiz: "You don't have a business yet. Create your first one above.",
      editCatalogue: "Edit the catalogue", theBiz: "The business",
      saveBiz: "Save the business", closeEditor: "Close the editor",
      items: "Items",
      noItems: "No items yet. Add your first one below.",
      addItem: "Add an item", nameFr: "Name (French) *", nameAr: "Name (Arabic)",
      descFr: "Description (French)", price: "Price *", category: "Category",
      photoOpt: "Photo URL (optional)", photo: "Photo URL",
      addTheItem: "Add the item", available: " Available to order",
      save: "Save", del: "Delete",
      namePh: "E.g. Café Atlas", cityPh: "E.g. Casablanca",
      itemNamePh: "E.g. Black coffee", itemNameArPh: "E.g. قهوة",
      pricePh: "E.g. 15 or 15.50", categoryPh: "Miscellaneous",
      types: { restaurant: "Restaurant", cafe: "Café", boulangerie: "Bakery-pastry",
        salon: "Hair salon-beauty", boutique: "Shop", autre: "Other business" },
      online: "Online", disabled: "Disabled", free: "free",
      copyLink: "Copy the link", copied: "Link copied ✓", viewCatalogue: "View the catalogue",
      editBtn: "✏️ Edit the catalogue", posterBtn: "⬇️ Download the QR poster",
      printBtn: "🖨️ Print the poster", deleteCatalogueBtn: "🗑️ Delete the catalogue",
      qrAlt: "QR code for {name}",
      confirmDeleteCatalogue: "Permanently delete the catalogue “{name}” and all its items? The link and QR code will stop working.",
      deleteRefused: "Deletion refused: catalogue not found or not allowed.",
      catalogueDeleted: "Catalogue “{name}” deleted.",
      importNote: "Good news: your {n} item(s) created without an account will be imported automatically into your business.",
      exampleNote: "Two example items will be created to get you started; you can edit them afterwards.",
      authInvalid: "Enter a valid email and a password of at least 6 characters.",
      alreadyAccount: "An account already exists with this email. Sign in instead.",
      confirmEmail: "Account created! Confirm your address via the link sent to {email}, then come back and sign in here.",
      welcome: "Welcome! Your account is created.",
      forgotNeedEmail: "First enter your account email address, then click “Forgot your password?”.",
      forgotSent: "If an account exists with {email}, a link to choose a new password has just been sent. Open it, then come back to this page.",
      passwordTooShort: "The password must be at least 6 characters.",
      passwordMismatch: "The two passwords are not identical.",
      passwordUpdated: "Password updated. You are signed in to your business account.",
      resetExpired: " If the link has expired, request a new one from “Forgot your password?”.",
      slugFormat: "✗ 3 to 60 characters: lowercase letters, numbers and hyphens.",
      slugReserved: "✗ This address is reserved, choose another one.",
      slugTaken: "✗ Already taken — try for example “{slug}-ma”.",
      slugFree: "✓ Address available.",
      needBizName: "Give your business a name.",
      badWhatsapp: "Invalid WhatsApp number: enter the local number (06…) or international (+dialling code…).",
      checkSlug: "Check the catalogue address above.",
      creating: "Creating…",
      created: "🎉 Business created! Your permanent link: {url} ({n} item(s)). Print the QR code below, it will never change.",
      createRollback: " Nothing was created, you can try again with the same address.",
      posterPreparing: "Preparing the poster…", posterDone: "Poster downloaded ✓",
      posterFail: "Download not possible here, use Print the poster.",
      qrFail: "QR code not found, try again in a moment.",
      popupFail: "Allow pop-up windows to print the poster.",
      editorTitle: "Edit the catalogue — {name}",
      slugNote: "Catalogue address: {url} — it does not change, so your printed QR code stays valid forever.",
      loadingCatalogue: "Loading the catalogue…",
      itemNameRequired: "The French item name is required.",
      badPriceNamed: "Invalid price for “{name}”: enter a number, for example 15 or 15.50.",
      badPhotoNamed: "Invalid photo URL for “{name}”: it must start with http:// or https://.",
      editRefused: "Edit refused.", deleteRefusedShort: "Deletion refused.",
      itemSaved: "Item “{name}” saved. The public catalogue is up to date, the QR code does not change.",
      confirmDeleteItem: "Permanently delete “{name}” from the catalogue?",
      thisItem: "this item", itemDeleted: "Item “{name}” deleted.",
      openBizFirst: "First open a business to edit.",
      needItemName: "Give the item a French name.",
      badPrice: "Invalid price: enter a number, for example 15 or 15.50.",
      badPhoto: "Invalid photo URL: it must start with http:// or https://.",
      itemAdded: "Item “{name}” added to the catalogue.",
      bizSaved: "Business saved. The address and QR code stay the same.",
      configMissing: "Missing configuration: the account service cannot be reached right now.",
      errAlready: "An account already exists with this email. Sign in instead.",
      errCredentials: "Incorrect email or password.",
      errNotConfirmed: "Your email is not confirmed yet: open the link sent by email, then sign in.",
      errPassword: "The password must be at least 6 characters.",
      errRate: "Too many attempts. Wait a few minutes then try again.",
      errDuplicate: "This address is already taken by another business. Choose another one.",
      errNetwork: "Cannot connect to the server. Check your internet then try again.",
      errGeneric: "An error occurred. Try again."
    },
    ar: {
      docTitle: "حساب التاجر — MenuQR", backHome: "← العودة إلى الرئيسية",
      eyebrow: "فضاء التاجر", title: "حسابي في MenuQR",
      lead: "أنشئ محلك مرة واحدة: يبقى رمز QR نفسه إلى الأبد، وتغيّر أسعارك متى أردت.",
      signedInAs: "مسجّل الدخول باسم ", signOut: "تسجيل الخروج",
      signIn: "تسجيل الدخول", haveAccount: "لدي حساب بالفعل", createAccount: "إنشاء حساب",
      email: "البريد الإلكتروني", password: "كلمة المرور", passwordPh: "6 أحرف على الأقل",
      passwordHelp: "استعمل كلمة مرور لا تستعملها في مكان آخر.",
      doSignIn: "الدخول", doCreateAccount: "إنشاء حسابي",
      forgot: "نسيت كلمة المرور؟",
      resetTitle: "كلمة مرور جديدة",
      resetHelp: "اختر كلمة مرور جديدة لحساب التاجر الخاص بك.",
      newPassword: "كلمة المرور الجديدة", confirmPassword: "أكّد كلمة المرور",
      confirmPh: "كلمة المرور نفسها", saveNewPassword: "حفظ كلمة المرور الجديدة",
      createBiz: "إنشاء محلي", bizName: "اسم المحل *", bizType: "نوع المحل",
      city: "المدينة", country: "البلد", currency: "عملة الأسعار",
      whatsapp: "رقم واتساب للطلبات",
      whatsappHelp: "يُقبل الرقم المحلي (06…) أو الدولي (+رمز البلد…) حسب البلد المختار.",
      whatsappPh: "مثال: 0612345678 أو ‎+33 6 12 34 56 78",
      slugLabel: "عنوان قائمتك *", publicLink: "رابطك العام: ",
      slugHelp: " — حروف صغيرة وأرقام وشرطات، من 3 إلى 60 حرفاً.",
      yourBiz: "votre-commerce", createBizQr: "إنشاء محلي ورمز QR",
      myBiz: "محلاتي",
      noBiz: "ليس لديك محل بعد. أنشئ الأول أعلاه.",
      editCatalogue: "تعديل القائمة", theBiz: "المحل",
      saveBiz: "حفظ المحل", closeEditor: "إغلاق المحرر",
      items: "العناصر",
      noItems: "لا عناصر بعد. أضف الأول أسفل.",
      addItem: "إضافة عنصر", nameFr: "الاسم (بالفرنسية) *", nameAr: "الاسم (بالعربية)",
      descFr: "الوصف (بالفرنسية)", price: "الثمن *", category: "الصنف",
      photoOpt: "رابط الصورة (اختياري)", photo: "رابط الصورة",
      addTheItem: "إضافة العنصر", available: " متاح للطلب",
      save: "حفظ", del: "احذف",
      namePh: "مثال: Café Atlas", cityPh: "مثال: الدار البيضاء",
      itemNamePh: "مثال: Café noir", itemNameArPh: "مثال: قهوة",
      pricePh: "مثال: 15 أو 15,50", categoryPh: "متنوعات",
      types: { restaurant: "مطعم", cafe: "مقهى", boulangerie: "مخبزة وحلويات",
        salon: "صالون حلاقة وتجميل", boutique: "متجر", autre: "محل آخر" },
      online: "متصل", disabled: "معطّل", free: "مجاني",
      copyLink: "نسخ الرابط", copied: "تم نسخ الرابط ✓", viewCatalogue: "عرض القائمة",
      editBtn: "✏️ تعديل القائمة", posterBtn: "⬇️ تنزيل ملصق QR",
      printBtn: "🖨️ طباعة الملصق", deleteCatalogueBtn: "🗑️ حذف القائمة",
      qrAlt: "رمز QR الخاص بـ {name}",
      confirmDeleteCatalogue: "حذف القائمة «{name}» وكل عناصرها نهائياً؟ سيتوقف الرابط ورمز QR عن العمل.",
      deleteRefused: "رُفض الحذف: القائمة غير موجودة أو غير مسموح بها.",
      catalogueDeleted: "حُذفت القائمة «{name}».",
      importNote: "خبر سار: ستُستورد عناصرُك ({n}) التي أنشأتها بدون حساب تلقائياً إلى محلك.",
      exampleNote: "سيُنشأ عنصران كمثال للبدء؛ ستعدّلهما بعد ذلك.",
      authInvalid: "أدخل بريداً إلكترونياً صحيحاً وكلمة مرور من 6 أحرف على الأقل.",
      alreadyAccount: "يوجد حساب بهذا البريد الإلكتروني بالفعل. سجّل الدخول بدلاً من ذلك.",
      confirmEmail: "أُنشئ الحساب! أكّد عنوانك عبر الرابط المرسل إلى {email}، ثم عد لتسجيل الدخول هنا.",
      welcome: "مرحباً! أُنشئ حسابك.",
      forgotNeedEmail: "أدخل أولاً البريد الإلكتروني لحسابك، ثم انقر على «نسيت كلمة المرور؟».",
      forgotSent: "إذا وُجد حساب بالبريد {email}، فقد أُرسل للتو رابط لاختيار كلمة مرور جديدة. افتحه ثم عد إلى هذه الصفحة.",
      passwordTooShort: "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل.",
      passwordMismatch: "كلمتا المرور غير متطابقتين.",
      passwordUpdated: "حُدّثت كلمة المرور. أنت مسجّل الدخول إلى حساب التاجر.",
      resetExpired: " إذا انتهت صلاحية الرابط، اطلب رابطاً جديداً من «نسيت كلمة المرور؟».",
      slugFormat: "✗ من 3 إلى 60 حرفاً: حروف صغيرة وأرقام وشرطات.",
      slugReserved: "✗ هذا العنوان محجوز، اختر عنواناً آخر.",
      slugTaken: "✗ مأخوذ بالفعل — جرّب مثلاً «{slug}-ma».",
      slugFree: "✓ العنوان متاح.",
      needBizName: "أعطِ اسماً لمحلك.",
      badWhatsapp: "رقم واتساب غير صالح: أدخل الرقم المحلي (06…) أو الدولي (+رمز البلد…).",
      checkSlug: "تحقق من عنوان القائمة أعلاه.",
      creating: "جارٍ الإنشاء…",
      created: "🎉 أُنشئ المحل! رابطك الدائم: {url} ({n} عنصر). اطبع رمز QR أسفل، لن يتغير أبداً.",
      createRollback: " لم يُنشأ شيء، يمكنك المحاولة مجدداً بالعنوان نفسه.",
      posterPreparing: "جارٍ تحضير الملصق…", posterDone: "نُزّل الملصق ✓",
      posterFail: "التنزيل غير ممكن هنا، استعمل طباعة الملصق.",
      qrFail: "رمز QR غير موجود، حاول بعد لحظة.",
      popupFail: "اسمح بالنوافذ المنبثقة لطباعة الملصق.",
      editorTitle: "تعديل القائمة — {name}",
      slugNote: "عنوان القائمة: {url} — لا يتغير، ليبقى رمز QR المطبوع صالحاً إلى الأبد.",
      loadingCatalogue: "جارٍ تحميل القائمة…",
      itemNameRequired: "اسم العنصر بالفرنسية إلزامي.",
      badPriceNamed: "ثمن غير صالح لـ «{name}»: أدخل رقماً، مثلاً 15 أو 15,50.",
      badPhotoNamed: "رابط صورة غير صالح لـ «{name}»: يجب أن يبدأ بـ http:// أو https://.",
      editRefused: "رُفض التعديل.", deleteRefusedShort: "رُفض الحذف.",
      itemSaved: "حُفظ العنصر «{name}». القائمة العامة محدّثة، ورمز QR لا يتغير.",
      confirmDeleteItem: "حذف «{name}» نهائياً من القائمة؟",
      thisItem: "هذا العنصر", itemDeleted: "حُذف العنصر «{name}».",
      openBizFirst: "افتح أولاً محلاً لتعديله.",
      needItemName: "أعطِ اسماً بالفرنسية للعنصر.",
      badPrice: "ثمن غير صالح: أدخل رقماً، مثلاً 15 أو 15,50.",
      badPhoto: "رابط صورة غير صالح: يجب أن يبدأ بـ http:// أو https://.",
      itemAdded: "أُضيف العنصر «{name}» إلى القائمة.",
      bizSaved: "حُفظ المحل. يبقى العنوان ورمز QR كما هما.",
      configMissing: "إعداد مفقود: يتعذر الوصول إلى خدمة الحسابات حالياً.",
      errAlready: "يوجد حساب بهذا البريد الإلكتروني بالفعل. سجّل الدخول بدلاً من ذلك.",
      errCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      errNotConfirmed: "لم يُؤكَّد بريدك الإلكتروني بعد: افتح الرابط المرسل بالبريد ثم سجّل الدخول.",
      errPassword: "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل.",
      errRate: "محاولات كثيرة جداً. انتظر بضع دقائق ثم حاول مجدداً.",
      errDuplicate: "هذا العنوان مأخوذ بالفعل من محل آخر. اختر عنواناً آخر.",
      errNetwork: "يتعذر الاتصال بالخادم. تحقق من الإنترنت ثم حاول مجدداً.",
      errGeneric: "حدث خطأ. حاول مجدداً."
    }
  };
  var COUNTRY_NAMES = {
    en: { MA: "Morocco", FR: "France", BE: "Belgium", CH: "Switzerland", CA: "Canada",
      DZ: "Algeria", TN: "Tunisia", SN: "Senegal", CI: "Ivory Coast", ES: "Spain",
      GB: "United Kingdom", US: "United States", AE: "United Arab Emirates",
      SA: "Saudi Arabia", XX: "Other country" },
    ar: { MA: "المغرب", FR: "فرنسا", BE: "بلجيكا", CH: "سويسرا", CA: "كندا",
      DZ: "الجزائر", TN: "تونس", SN: "السنغال", CI: "ساحل العاج", ES: "إسبانيا",
      GB: "المملكة المتحدة", US: "الولايات المتحدة", AE: "الإمارات العربية المتحدة",
      SA: "السعودية", XX: "بلد آخر" }
  };
  var COUNTRY_FR = null; // noms FR d'origine, capturés au premier applyLang
  function t(key, vars) {
    var str = (T[lang] && T[lang][key]) || T.fr[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) {
      str = str.split("{" + k + "}").join(vars[k]);
    });
    return str;
  }
  function setLabel(forId, key) {
    var el = document.querySelector('label[for="' + forId + '"]');
    if (el && el.childNodes.length && el.childNodes[0].nodeType === 3)
      el.childNodes[0].nodeValue = "\n          " + t(key) + "\n          ";
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("docTitle");
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    $("backHome").textContent = t("backHome");
    document.querySelector(".eyebrow").textContent = t("eyebrow");
    document.querySelector(".account h1").textContent = t("title");
    document.querySelector(".account .lead").textContent = t("lead");
    var sp = $("sessionCard").querySelector("p");
    if (sp.childNodes[0].nodeType === 3) sp.childNodes[0].nodeValue = t("signedInAs");
    $("logoutBtn").textContent = t("signOut");
    $("tabLogin").textContent = t("haveAccount");
    $("tabSignup").textContent = t("createAccount");
    setLabel("authEmail", "email"); setLabel("authPassword", "password");
    $("authPassword").placeholder = t("passwordPh");
    $("passwordHelp").textContent = t("passwordHelp");
    $("forgotBtn").textContent = t("forgot");
    $("resetTitle").textContent = t("resetTitle");
    $("resetCard").querySelector(".help").textContent = t("resetHelp");
    setLabel("resetPassword", "newPassword"); setLabel("resetPassword2", "confirmPassword");
    $("resetPassword").placeholder = t("passwordPh");
    $("resetPassword2").placeholder = t("confirmPh");
    $("resetSubmit").textContent = t("saveNewPassword");
    $("createTitle").textContent = t("createBiz");
    setLabel("bizName", "bizName"); setLabel("bizType", "bizType");
    setLabel("bizCity", "city"); setLabel("bizCountry", "country");
    setLabel("bizCurrency", "currency"); setLabel("bizWhatsapp", "whatsapp");
    setLabel("bizSlug", "slugLabel");
    $("bizName").placeholder = t("namePh");
    $("bizCity").placeholder = t("cityPh");
    $("bizWhatsapp").placeholder = t("whatsappPh");
    Array.prototype.forEach.call($("bizType").options, function (o) {
      if (T[lang].types[o.value]) o.textContent = T[lang].types[o.value];
    });
    // Pays : noms traduits, indicatif conservé. Devise : codes seuls hors FR.
    if (!COUNTRY_FR) {
      COUNTRY_FR = {};
      Array.prototype.forEach.call($("bizCountry").options, function (o) {
        COUNTRY_FR[o.value] = o.textContent;
      });
    }
    ["bizCountry", "edCountry"].forEach(function (id) {
      var sel = $(id); if (!sel) return;
      Array.prototype.forEach.call(sel.options, function (o) {
        var dial = o.getAttribute("data-dial");
        if (lang === "fr") o.textContent = COUNTRY_FR[o.value] || o.textContent;
        else o.textContent = (COUNTRY_NAMES[lang][o.value] || o.value) +
          (dial ? " (+" + dial + ")" : "");
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('label[for="bizWhatsapp"] .help, label[for="edWhatsapp"] .help'),
      function (el) { el.textContent = t("whatsappHelp"); });
    var slugHelp = $("slugHelp");
    if (slugHelp.childNodes[0].nodeType === 3) slugHelp.childNodes[0].nodeValue = t("publicLink");
    var lastNode = slugHelp.childNodes[slugHelp.childNodes.length - 1];
    if (lastNode && lastNode.nodeType === 3) lastNode.nodeValue = t("slugHelp");
    $("createSubmit").textContent = t("createBizQr");
    $("listTitle").textContent = t("myBiz");
    $("listEmpty").textContent = t("noBiz");
    var h3s = $("editorCard").querySelectorAll("h3");
    if (h3s[0]) h3s[0].textContent = t("theBiz");
    if (h3s[1]) h3s[1].textContent = t("items");
    if (h3s[2]) h3s[2].textContent = t("addItem");
    setLabel("edName", "bizName"); setLabel("edCity", "city");
    setLabel("edCountry", "country"); setLabel("edCurrency", "currency");
    setLabel("edWhatsapp", "whatsapp");
    $("edBizSubmit").textContent = t("saveBiz");
    $("edClose").textContent = t("closeEditor");
    $("edItemsEmpty").textContent = t("noItems");
    setLabel("addNameFr", "nameFr"); setLabel("addNameAr", "nameAr");
    setLabel("addDescFr", "descFr"); setLabel("addPrice", "price");
    setLabel("addCategory", "category"); setLabel("addPhoto", "photoOpt");
    $("addNameFr").placeholder = t("itemNamePh");
    $("addNameAr").placeholder = t("itemNameArPh");
    $("addPrice").placeholder = t("pricePh");
    $("addCategory").placeholder = t("categoryPh");
    $("addItemSubmit").textContent = t("addTheItem");
    setAuthMode(authMode);
    updateSlugPreview();
    if (lastBusinesses) renderBusinesses(lastBusinesses);
    if (editingBiz) {
      $("editorTitle").textContent = t("editorTitle", { name: editingBiz.name });
      $("edSlugNote").textContent = t("slugNote", { url: publicUrl(editingBiz.slug) });
      renderEditorItems();
    }
    if (currentUser) prefillFromLocal();
  }
  function setLang(next) {
    if (["fr", "en", "ar"].indexOf(next) === -1) return;
    lang = next;
    try { localStorage.setItem("menuqr.lang", lang); } catch (e) {}
    applyLang();
  }
  var lastBusinesses = null;

  // ---------- utilitaires ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function showMsg(el, text, kind) {
    el.textContent = text || "";
    el.className = "msg" + (text ? " show " + (kind || "info") : "");
  }
  function slugify(name) {
    return String(name || "")
      .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  }
  var COUNTRY_CURRENCY = { MA: "MAD", FR: "EUR", BE: "EUR", CH: "CHF", CA: "CAD",
    DZ: "DZD", TN: "TND", SN: "XOF", CI: "XOF", ES: "EUR", GB: "GBP", US: "USD",
    AE: "AED", SA: "SAR" };
  function countryDial() {
    var sel = $("bizCountry");
    var opt = sel && sel.options[sel.selectedIndex];
    return opt ? (opt.getAttribute("data-dial") || "") : "212";
  }
  // International : +<indicatif><numéro>, 00…, ou local 0… → indicatif du pays.
  // Retourne uniquement des chiffres, indicatif inclus (format wa.me).
  function normalizePhone(raw, dial) {
    var text = String(raw || "").trim();
    var digits = text.replace(/\D/g, "");
    if (!digits) return "";
    if (text.charAt(0) === "+") return digits;              // déjà international
    if (digits.indexOf("00") === 0) return digits.slice(2); // 00… → international
    if (dial && digits.indexOf(dial) === 0 && digits.length > dial.length + 6)
      return digits;                                        // indicatif sans +
    if (digits.length >= 11) return digits;                 // déjà international complet
    if (dial && digits.charAt(0) === "0") return dial + digits.slice(1); // local
    if (dial) return dial + digits;                         // local sans 0 initial
    return digits;
  }
  function publicUrl(slug) {
    var base = location.href.replace(/[^/]*(\?.*)?$/, "");
    return base + "r.html?" + encodeURIComponent(slug);
  }
  function qrUrl(url) {
    return "https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=8&data=" +
      encodeURIComponent(url);
  }
  function frError(err) {
    var m = String((err && err.message) || err || "");
    if (/already registered|already exists/i.test(m)) return t("errAlready");
    if (/invalid login credentials/i.test(m)) return t("errCredentials");
    if (/email not confirmed/i.test(m)) return t("errNotConfirmed");
    if (/password.*(at least|6)/i.test(m)) return t("errPassword");
    if (/rate limit|too many/i.test(m)) return t("errRate");
    if (/duplicate key|unique/i.test(m)) return t("errDuplicate");
    if (/failed to fetch|network/i.test(m)) return t("errNetwork");
    // Messages déjà traduits levés par notre code : les garder tels quels.
    if (m && /[éèàçù]|^[؀-ۿ]/.test(m)) return m;
    return lang === "fr" && m ? m : t("errGeneric");
  }

  // ---------- catalogue local à importer ----------
  function localCatalogue() {
    try {
      var raw = localStorage.getItem("menuqr.catalogue.v1");
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.items) || !data.items.length) return null;
      return data;
    } catch (e) { return null; }
  }
  function mapItems(items) {
    return items.filter(function (i) { return i && String(i.name || "").trim(); })
      .map(function (i, idx) {
        var price = Number(i.price);
        var img = String(i.img || "").trim();
        return {
          name_fr: String(i.name).trim().slice(0, 120),
          name_ar: i.nameAr ? String(i.nameAr).trim().slice(0, 120) : null,
          description_fr: i.desc ? String(i.desc).trim().slice(0, 500) : null,
          price_mad: isFinite(price) && price >= 0 ? Math.round(price * 100) / 100 : 0,
          category: String(i.cat || "Divers").trim().slice(0, 60) || "Divers",
          photo_url: /^https?:\/\//i.test(img) && img.length <= 1000 ? img : null,
          is_available: true,
          sort_order: idx
        };
      });
  }
  var EXAMPLE_ITEMS = [
    { name_fr: "Article d'exemple 1", name_ar: null, description_fr: "À modifier dans votre catalogue.",
      price_mad: 20, category: "Divers", photo_url: null, is_available: true, sort_order: 0 },
    { name_fr: "Article d'exemple 2", name_ar: null, description_fr: "À modifier dans votre catalogue.",
      price_mad: 35, category: "Divers", photo_url: null, is_available: true, sort_order: 1 }
  ];

  // ---------- session / affichage ----------
  function renderSession() {
    var logged = !!currentUser;
    $("authCard").hidden = logged || isRecovery;
    if ($("resetCard")) $("resetCard").hidden = !isRecovery;
    $("sessionCard").hidden = !logged || isRecovery;
    $("createCard").hidden = !logged || isRecovery;
    $("listCard").hidden = !logged || isRecovery;
    if ((!logged || isRecovery) && $("editorCard")) $("editorCard").hidden = true;
    if (logged) $("sessionEmail").textContent = currentUser.email || "";
  }
  function prefillFromLocal() {
    var local = localCatalogue();
    if (local) {
      if (!$("bizName").value && local.name) $("bizName").value = local.name;
      if (!$("bizCity").value && local.city) $("bizCity").value = local.city;
      if (!$("bizWhatsapp").value && local.phone) $("bizWhatsapp").value = local.phone;
      if (!slugTouched && local.name) $("bizSlug").value = slugify(local.name);
      $("importNote").textContent = t("importNote", { n: local.items.length });
    } else {
      $("importNote").textContent = t("exampleNote");
    }
    updateSlugPreview();
  }
  async function ensureProfile() {
    if (!currentUser) return;
    var res = await sb.from("profiles")
      .upsert({ id: currentUser.id, email: currentUser.email },
              { onConflict: "id", ignoreDuplicates: true });
    if (res.error) throw res.error;
  }
  async function onLoggedIn(user) {
    currentUser = user;
    renderSession();
    var createdBizId = null;
    try {
      await ensureProfile();
      prefillFromLocal();
      await loadBusinesses();
      checkSlug();
    } catch (e) {
      showMsg($("globalMsg"), frError(e), "error");
    }
  }

  // ---------- auth ----------
  function setAuthMode(mode) {
    authMode = mode;
    $("tabLogin").setAttribute("aria-selected", mode === "login" ? "true" : "false");
    $("tabSignup").setAttribute("aria-selected", mode === "signup" ? "true" : "false");
    $("authTitle").textContent = mode === "login" ? t("signIn") : t("createAccount");
    $("authSubmit").textContent = mode === "login" ? t("doSignIn") : t("doCreateAccount");
    $("authPassword").setAttribute("autocomplete",
      mode === "login" ? "current-password" : "new-password");
    if ($("forgotRow")) $("forgotRow").hidden = mode !== "login";
    showMsg($("authMsg"), "");
  }
  async function handleAuth(ev) {
    ev.preventDefault();
    var email = $("authEmail").value.trim();
    var password = $("authPassword").value;
    if (!email || password.length < 6) {
      showMsg($("authMsg"), t("authInvalid"), "error");
      return;
    }
    $("authSubmit").disabled = true;
    try {
      if (authMode === "signup") {
        var up = await sb.auth.signUp({ email: email, password: password });
        if (up.error) throw up.error;
        // Supabase renvoie un user sans session si la confirmation email est activée
        // (et parfois un user « fantôme » sans identities si l'email existe déjà).
        if (up.data.user && up.data.user.identities && up.data.user.identities.length === 0) {
          showMsg($("authMsg"), t("alreadyAccount"), "error");
        } else if (!up.data.session) {
          showMsg($("authMsg"), t("confirmEmail", { email: email }), "ok");
          setAuthModeKeepMsg();
        } else {
          showMsg($("authMsg"), t("welcome"), "ok");
        }
      } else {
        var inn = await sb.auth.signInWithPassword({ email: email, password: password });
        if (inn.error) throw inn.error;
      }
    } catch (e) {
      showMsg($("authMsg"), frError(e), "error");
    } finally {
      $("authSubmit").disabled = false;
    }
  }
  function setAuthModeKeepMsg() {
    var text = $("authMsg").textContent;
    setAuthMode("login");
    showMsg($("authMsg"), text, "ok");
  }
  async function handleForgot() {
    var email = $("authEmail").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMsg($("authMsg"), t("forgotNeedEmail"), "error");
      $("authEmail").focus();
      return;
    }
    $("forgotBtn").disabled = true;
    try {
      // Le lien email ramène ici (compte.html) ; cette adresse doit être
      // autorisée dans Supabase Auth > URL Configuration > Redirect URLs.
      var redirectTo = location.origin + location.pathname;
      var res = await sb.auth.resetPasswordForEmail(email, { redirectTo: redirectTo });
      if (res.error) throw res.error;
      // Message volontairement neutre : ne pas révéler si le compte existe.
      showMsg($("authMsg"), t("forgotSent", { email: email }), "ok");
    } catch (e) {
      showMsg($("authMsg"), frError(e), "error");
    } finally {
      $("forgotBtn").disabled = false;
    }
  }
  async function handleReset(ev) {
    ev.preventDefault();
    var password = $("resetPassword").value;
    var confirm = $("resetPassword2").value;
    if (password.length < 6) {
      showMsg($("resetMsg"), t("passwordTooShort"), "error");
      return;
    }
    if (password !== confirm) {
      showMsg($("resetMsg"), t("passwordMismatch"), "error");
      return;
    }
    $("resetSubmit").disabled = true;
    try {
      var res = await sb.auth.updateUser({ password: password });
      if (res.error) throw res.error;
      isRecovery = false;
      // Retirer les jetons de récupération de l'adresse affichée.
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      $("resetPassword").value = "";
      $("resetPassword2").value = "";
      showMsg($("globalMsg"), t("passwordUpdated"), "ok");
      if (currentUser) { renderSession(); await loadBusinesses(); }
      else renderSession();
    } catch (e) {
      showMsg($("resetMsg"),
        frError(e) + t("resetExpired"),
        "error");
    } finally {
      $("resetSubmit").disabled = false;
    }
  }

  // ---------- slug ----------
  function updateSlugPreview() {
    var slug = $("bizSlug").value.trim();
    $("slugPreview").textContent = "r.html?" + (slug || t("yourBiz"));
  }
  async function checkSlug() {
    var slug = $("bizSlug").value.trim();
    var state = $("slugState");
    updateSlugPreview();
    if (!slug) { state.textContent = ""; state.className = "slug-state"; return null; }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length < 3 || slug.length > 60) {
      state.textContent = t("slugFormat");
      state.className = "slug-state taken"; return false;
    }
    if (RESERVED.indexOf(slug) !== -1) {
      state.textContent = t("slugReserved");
      state.className = "slug-state taken"; return false;
    }
    if (!sb) return null;
    var res = await sb.from("businesses").select("slug").eq("slug", slug).maybeSingle();
    if (res.error) { state.textContent = ""; return null; }
    if (res.data) {
      state.textContent = t("slugTaken", { slug: slug });
      state.className = "slug-state taken"; return false;
    }
    state.textContent = t("slugFree");
    state.className = "slug-state free"; return true;
  }

  // ---------- création du commerce ----------
  async function handleCreate(ev) {
    ev.preventDefault();
    var name = $("bizName").value.trim();
    var slug = $("bizSlug").value.trim();
    var phoneRaw = $("bizWhatsapp").value.trim();
    var phone = phoneRaw ? normalizePhone(phoneRaw, countryDial()) : "";
    if (!name) { showMsg($("createMsg"), t("needBizName"), "error"); return; }
    if (phone && !/^\d{8,15}$/.test(phone)) {
      showMsg($("createMsg"), t("badWhatsapp"), "error");
      return;
    }
    var free = await checkSlug();
    if (free === false) {
      showMsg($("createMsg"), t("checkSlug"), "error"); return;
    }
    $("createSubmit").disabled = true;
    showMsg($("createMsg"), t("creating"), "info");
    var createdBizId = null;
    try {
      await ensureProfile();
      var biz = await sb.from("businesses").insert({
        owner_id: currentUser.id, name: name, slug: slug,
        type: $("bizType").value, city: $("bizCity").value.trim() || null,
        country: $("bizCountry").value || "MA",
        currency: $("bizCurrency").value || "MAD",
        whatsapp: phone || null, plan: "gratuit", status: "actif"
      }).select().single();
      if (biz.error) throw biz.error;
      createdBizId = biz.data.id;

      var cat = await sb.from("catalogues").insert({
        business_id: biz.data.id, title_fr: name, is_published: true
      }).select().single();
      if (cat.error) throw cat.error;

      var local = localCatalogue();
      var items = local ? mapItems(local.items) : EXAMPLE_ITEMS.slice();
      if (!items.length) items = EXAMPLE_ITEMS.slice();
      items.forEach(function (i) { i.catalogue_id = cat.data.id; });
      var ins = await sb.from("items").insert(items);
      if (ins.error) throw ins.error;

      showMsg($("createMsg"),
        t("created", { url: publicUrl(slug), n: items.length }), "ok");
      try { localStorage.removeItem("menuqr.catalogue.v1"); } catch (e) {}
      slugTouched = false;
      $("createForm").reset();
      $("importNote").textContent = "";
      await loadBusinesses();
    } catch (e) {
      if (createdBizId) {
        try { await sb.from("businesses").delete().eq("id", createdBizId).eq("owner_id", currentUser.id); } catch (e2) {}
      }
      showMsg($("createMsg"), frError(e) + t("createRollback"), "error");
    } finally {
      $("createSubmit").disabled = false;
    }
  }

  // ---------- liste des commerces ----------
  async function loadBusinesses() {
    var res = await sb.from("businesses")
      .select("id,name,slug,type,city,country,currency,whatsapp,status,plan,created_at")
      .eq("owner_id", currentUser.id)
      .order("created_at", { ascending: false });
    if (res.error) throw res.error;
    renderBusinesses(res.data || []);
  }
  function renderBusinesses(list) {
    lastBusinesses = list;
    $("listEmpty").hidden = list.length > 0;
    $("bizList").innerHTML = list.map(function (b) {
      var url = publicUrl(b.slug);
      var active = b.status === "actif";
      return '<article class="biz">' +
        "<h3>" + esc(b.name) + "</h3>" +
        '<span class="badge' + (active ? "" : " off") + '">' +
          (active ? t("online") : t("disabled")) + " · " + esc(b.plan === "gratuit" ? t("free") : (b.plan || t("free"))) + "</span>" +
        '<span class="help">' + esc([b.city, b.country, b.currency].filter(Boolean).join(" · ")) + "</span>" +
        '<img class="qr" alt="' + esc(t("qrAlt", { name: b.name })) + '" src="' + esc(qrUrl(url)) + '">' +
        '<a dir="ltr" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url) + "</a>" +
        '<div class="actions">' +
          '<button class="btn ghost" type="button" data-copy="' + esc(url) + '">' + esc(t("copyLink")) + '</button>' +
          '<a class="btn primary" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(t("viewCatalogue")) + '</a>' +
          '<button class="btn primary" type="button" data-edit="' + esc(b.id) + '">' + esc(t("editBtn")) + '</button>' +
          '<button class="btn primary" type="button" data-poster="' + esc(b.id) + '">' + esc(t("posterBtn")) + '</button>' +
          '<button class="btn ghost" type="button" data-print="' + esc(b.id) + '">' + esc(t("printBtn")) + '</button>' +
          '<button class="btn ghost" type="button" data-delete-biz="' + esc(b.id) + '" data-name="' + esc(b.name) + '">' + esc(t("deleteCatalogueBtn")) + '</button>' +
        "</div></article>";
    }).join("");
    Array.prototype.forEach.call($("bizList").querySelectorAll("[data-copy]"), function (btn) {
      btn.addEventListener("click", function () { copyText(btn.getAttribute("data-copy"), btn); });
    });
    Array.prototype.forEach.call($("bizList").querySelectorAll("[data-poster]"), function (btn) {
      btn.addEventListener("click", function () {
        var biz = list.filter(function (b) { return b.id === btn.getAttribute("data-poster"); })[0];
        if (biz) downloadPoster(biz, btn);
      });
    });
    Array.prototype.forEach.call($("bizList").querySelectorAll("[data-print]"), function (btn) {
      btn.addEventListener("click", function () {
        var biz = list.filter(function (b) { return b.id === btn.getAttribute("data-print"); })[0];
        if (biz) printPoster(biz);
      });
    });
    Array.prototype.forEach.call($("bizList").querySelectorAll("[data-delete-biz]"), function (btn) {
      btn.addEventListener("click", async function () {
        var name = btn.getAttribute("data-name");
        if (!confirm(t("confirmDeleteCatalogue", { name: name }))) return;
        btn.disabled = true;
        try {
          var del = await sb.from("businesses").delete().eq("id", btn.getAttribute("data-delete-biz")).eq("owner_id", currentUser.id).select("id");
          if (!del.error && !(del.data && del.data.length)) throw new Error(t("deleteRefused"));
          if (del.error) throw del.error;
          showMsg($("createMsg"), t("catalogueDeleted", { name: name }), "ok");
          await loadBusinesses();
        } catch (e) {
          btn.disabled = false;
          showMsg($("createMsg"), frError(e), "error");
        }
      });
    });
    Array.prototype.forEach.call($("bizList").querySelectorAll("[data-edit]"), function (btn) {
      btn.addEventListener("click", function () {
        var biz = list.filter(function (b) { return b.id === btn.getAttribute("data-edit"); })[0];
        if (biz) openEditor(biz);
      });
    });
  }


  function downloadPoster(biz, btn) {
    var url = publicUrl(biz.slug);
    var old = btn.textContent; btn.disabled = true; btn.textContent = t("posterPreparing");
    var img = new Image(); img.crossOrigin = "anonymous";
    img.onload = function () {
      try {
        var W = 1080, H = 1680, c = document.createElement("canvas");
        c.width = W; c.height = H;
        var x = c.getContext("2d");
        x.fillStyle = "#fffaf2"; x.fillRect(0, 0, W, H);
        x.fillStyle = "#0f766e"; x.fillRect(0, 0, W, 26); x.fillRect(0, H - 26, W, 26);
        x.textAlign = "center"; x.fillStyle = "#14342f";
        x.font = "800 72px system-ui, Arial, sans-serif";
        wrapText(x, biz.name, W / 2, 150, W - 140, 82, 2);
        if (biz.city) { x.font = "400 40px system-ui, Arial, sans-serif"; x.fillStyle = "#667"; x.fillText(biz.city, W / 2, 320); }
        var qrSize = 720, qx = (W - qrSize) / 2, qy = 380;
        x.fillStyle = "#ffffff"; roundRect(x, qx - 28, qy - 28, qrSize + 56, qrSize + 56, 36); x.fill();
        x.strokeStyle = "#0f766e"; x.lineWidth = 10; roundRect(x, qx - 28, qy - 28, qrSize + 56, qrSize + 56, 36); x.stroke();
        x.drawImage(img, qx, qy, qrSize, qrSize);
        x.fillStyle = "#14342f"; x.font = "800 52px system-ui, Arial, sans-serif";
        x.fillText("Scannez pour voir notre catalogue", W / 2, qy + qrSize + 130);
        x.font = "700 48px system-ui, Arial, sans-serif";
        x.fillText("امسح الرمز لعرض الكتالوج", W / 2, qy + qrSize + 205);
        x.font = "400 34px system-ui, Arial, sans-serif"; x.fillStyle = "#555";
        x.fillText("Scan to view our catalogue", W / 2, qy + qrSize + 265);
        x.font = "600 34px system-ui, Arial, sans-serif"; x.fillStyle = "#0f766e";
        x.fillText("Commande par WhatsApp", W / 2, qy + qrSize + 330);
        x.font = "400 27px system-ui, Arial, sans-serif"; x.fillStyle = "#667";
        wrapText(x, url.replace("https://", ""), W / 2, H - 110, W - 120, 34, 2);
        var a = document.createElement("a");
        a.download = "affiche-qr-" + biz.slug + ".png";
        a.href = c.toDataURL("image/png");
        document.body.appendChild(a); a.click(); a.remove();
        btn.textContent = t("posterDone");
      } catch (e) { btn.textContent = old; alert(t("posterFail")); }
      setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 2500);
    };
    img.onerror = function () { btn.disabled = false; btn.textContent = old; alert(t("qrFail")); };
    img.src = "https://api.qrserver.com/v1/create-qr-code/?size=900x900&margin=10&data=" + encodeURIComponent(url);
  }
  function roundRect(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b);
    x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }
  function wrapText(x, text, cx, y, maxW, lh, maxLines) {
    var words = String(text).split(/\s+/), lines = [], line = "";
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    lines.slice(0, maxLines).forEach(function (l, i) { x.fillText(l, cx, y + i * lh); });
  }
  function printPoster(biz) {
    var url = publicUrl(biz.slug);
    var qr = "https://api.qrserver.com/v1/create-qr-code/?size=900x900&margin=20&data=" + encodeURIComponent(url);
    var w = window.open("", "_blank");
    if (!w) { alert(t("popupFail")); return; }
    w.document.write(
      "<!DOCTYPE html><html lang=\"fr\"><head><meta charset=\"utf-8\"><title>Affiche " + esc(biz.name) + "</title>" +
      "<style>@page{size:A4;margin:12mm}body{font-family:system-ui,Arial,sans-serif;text-align:center;color:#14342f;margin:0;padding:24px}" +
      "h1{font-size:44px;margin:8px 0 4px}.city{font-size:20px;color:#666;margin:0 0 18px}" +
      "img.qr{width:min(78vw,520px);height:auto;border:6px solid #0f766e;border-radius:24px;padding:12px;background:#fff}" +
      ".scan{font-size:28px;font-weight:700;margin:20px 0 6px}.ar{font-size:26px;direction:rtl}.en{font-size:18px;color:#555}" +
      ".url{font-size:16px;color:#0f766e;word-break:break-all;margin-top:14px}.foot{margin-top:22px;font-size:14px;color:#888}" +
      "@media print{button{display:none}}</style></head><body>" +
      "<h1>" + esc(biz.name) + "</h1>" +
      (biz.city ? "<p class=\"city\">" + esc(biz.city) + "</p>" : "") +
      "<img class=\"qr\" alt=\"QR code\" src=\"" + esc(qr) + "\">" +
      "<p class=\"scan\">Scannez pour voir notre catalogue</p>" +
      "<p class=\"ar\">امسح الرمز لعرض الكتالوج</p>" +
      "<p class=\"en\">Scan to view our catalogue · Commande par WhatsApp</p>" +
      "<p class=\"url\">" + esc(url) + "</p>" +
      "<p class=\"foot\">Propulsé par MenuQR</p>" +
      "<button onclick=\"window.print()\" style=\"font-size:18px;padding:12px 28px;border-radius:999px;border:0;background:#0f766e;color:#fff;cursor:pointer\">🖨️ Imprimer</button>" +
      "<script>window.addEventListener('load',function(){setTimeout(function(){window.print()},600)});<\/script>" +
      "</body></html>");
    w.document.close();
  }
  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    var old = btn.textContent;
    btn.textContent = t("copied");
    setTimeout(function () { btn.textContent = old; }, 2000);
  }

  // ---------- éditeur de catalogue ----------
  var editingBiz = null;
  var editingCatalogueId = null;
  var editingItems = [];

  function dialOf(sel) {
    var opt = sel && sel.options[sel.selectedIndex];
    return opt ? (opt.getAttribute("data-dial") || "") : "212";
  }
  function parsePrice(raw) {
    if (!String(raw == null ? "" : raw).trim()) return null;
    var n = Number(String(raw == null ? "" : raw).trim().replace(",", "."));
    return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
  }
  function cleanPhoto(raw) {
    var img = String(raw || "").trim();
    if (!img) return null;
    return /^https?:\/\//i.test(img) && img.length <= 1000 ? img : undefined;
  }
  function editorError(text) { showMsg($("editorMsg"), text, "error"); }
  function editorOk(text) { showMsg($("editorMsg"), text, "ok"); }

  async function openEditor(biz) {
    editingBiz = biz;
    editingCatalogueId = null;
    editingItems = [];
    $("editorTitle").textContent = t("editorTitle", { name: biz.name });
    $("edName").value = biz.name || "";
    $("edCity").value = biz.city || "";
    $("edCountry").value = biz.country || "MA";
    $("edCurrency").value = biz.currency || "MAD";
    $("edWhatsapp").value = biz.whatsapp || "";
    $("edSlugNote").textContent = t("slugNote", { url: publicUrl(biz.slug) });
    $("editorCard").hidden = false;
    showMsg($("editorMsg"), t("loadingCatalogue"), "info");
    $("editorCard").scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      var cat = await sb.from("catalogues").select("id")
        .eq("business_id", biz.id).eq("is_published", true)
        .order("created_at", { ascending: true }).limit(1).maybeSingle();
      if (cat.error) throw cat.error;
      if (!cat.data) {
        var created = await sb.from("catalogues").insert({
          business_id: biz.id, title_fr: biz.name, is_published: true
        }).select("id").single();
        if (created.error) throw created.error;
        cat = created;
      }
      editingCatalogueId = cat.data.id;
      await loadEditorItems();
      showMsg($("editorMsg"), "");
    } catch (e) {
      editorError(frError(e));
    }
  }
  async function loadEditorItems() {
    var res = await sb.from("items")
      .select("id,name_fr,name_ar,description_fr,price_mad,category,photo_url,is_available,sort_order")
      .eq("catalogue_id", editingCatalogueId)
      .order("sort_order", { ascending: true });
    if (res.error) throw res.error;
    editingItems = res.data || [];
    renderEditorItems();
  }
  function itemField(label, field, value, attrs) {
    return "<label>" + label + '<input type="text" data-field="' + field + '" value="' +
      esc(value == null ? "" : value) + '" ' + (attrs || "") + "></label>";
  }
  function renderEditorItems() {
    $("edItemsEmpty").hidden = editingItems.length > 0;
    $("edItems").innerHTML = editingItems.map(function (i) {
      return '<div class="ed-item" data-item="' + esc(i.id) + '">' +
        '<div class="form-grid">' +
        itemField(esc(t("nameFr")), "name_fr", i.name_fr, 'maxlength="120"') +
        itemField(esc(t("nameAr")), "name_ar", i.name_ar, 'maxlength="120" dir="rtl"') +
        '<label class="full">' + esc(t("descFr")) + '<input type="text" data-field="description_fr" maxlength="500" value="' +
          esc(i.description_fr || "") + '"></label>' +
        itemField(esc(t("price")), "price_mad", i.price_mad, 'inputmode="decimal" dir="ltr"') +
        itemField(esc(t("category")), "category", i.category || "Divers", 'maxlength="60"') +
        '<label class="full">' + esc(t("photo")) + '<input type="url" dir="ltr" data-field="photo_url" maxlength="1000" value="' +
          esc(i.photo_url || "") + '"></label>' +
        '<label class="check"><input type="checkbox" data-field="is_available"' +
          (i.is_available ? " checked" : "") + ">" + esc(t("available")) + "</label>" +
        "</div>" +
        '<div class="actions">' +
          '<button class="btn primary" type="button" data-save>' + esc(t("save")) + '</button>' +
          '<button class="btn danger" type="button" data-delete>' + esc(t("del")) + '</button>' +
        "</div></div>";
    }).join("");
    Array.prototype.forEach.call($("edItems").querySelectorAll(".ed-item"), function (card) {
      var id = card.getAttribute("data-item");
      card.querySelector("[data-save]").addEventListener("click", function () { saveItem(id, card); });
      card.querySelector("[data-delete]").addEventListener("click", function () { deleteItem(id, card); });
    });
  }
  function readItemCard(card) {
    var get = function (f) {
      var el = card.querySelector('[data-field="' + f + '"]');
      return el ? el.value.trim() : "";
    };
    var name = get("name_fr");
    if (!name) { editorError(t("itemNameRequired")); return null; }
    var price = parsePrice(get("price_mad"));
    if (price === null) { editorError(t("badPriceNamed", { name: name })); return null; }
    var photo = cleanPhoto(get("photo_url"));
    if (photo === undefined) { editorError(t("badPhotoNamed", { name: name })); return null; }
    return {
      name_fr: name.slice(0, 120),
      name_ar: get("name_ar") ? get("name_ar").slice(0, 120) : null,
      description_fr: get("description_fr") ? get("description_fr").slice(0, 500) : null,
      price_mad: price,
      category: get("category").slice(0, 60) || "Divers",
      photo_url: photo,
      is_available: card.querySelector('[data-field="is_available"]').checked
    };
  }
  async function saveItem(id, card) {
    var data = readItemCard(card);
    if (!data) return;
    var btn = card.querySelector("[data-save]");
    btn.disabled = true;
    try {
      var res = await sb.from("items").update(data).eq("id", id).select("id");
      if (!res.error && !(res.data && res.data.length)) throw new Error(t("editRefused"));
      if (res.error) throw res.error;
      await loadEditorItems();
      editorOk(t("itemSaved", { name: data.name_fr }));
    } catch (e) {
      editorError(frError(e));
    } finally { btn.disabled = false; }
  }
  async function deleteItem(id, card) {
    var nameEl = card.querySelector('[data-field="name_fr"]');
    var name = nameEl ? nameEl.value.trim() : t("thisItem");
    if (!window.confirm(t("confirmDeleteItem", { name: name }))) return;
    try {
      var res = await sb.from("items").delete().eq("id", id).select("id");
      if (!res.error && !(res.data && res.data.length)) throw new Error(t("deleteRefusedShort"));
      if (res.error) throw res.error;
      await loadEditorItems();
      editorOk(t("itemDeleted", { name: name }));
    } catch (e) {
      editorError(frError(e));
    }
  }
  async function handleAddItem(ev) {
    ev.preventDefault();
    if (!editingCatalogueId) { editorError(t("openBizFirst")); return; }
    var name = $("addNameFr").value.trim();
    if (!name) { editorError(t("needItemName")); return; }
    var price = parsePrice($("addPrice").value);
    if (price === null) { editorError(t("badPrice")); return; }
    var photo = cleanPhoto($("addPhoto").value);
    if (photo === undefined) { editorError(t("badPhoto")); return; }
    var maxOrder = editingItems.reduce(function (m, i) {
      return Math.max(m, Number(i.sort_order) || 0);
    }, -1);
    $("addItemSubmit").disabled = true;
    try {
      var res = await sb.from("items").insert({
        catalogue_id: editingCatalogueId,
        name_fr: name.slice(0, 120),
        name_ar: $("addNameAr").value.trim() ? $("addNameAr").value.trim().slice(0, 120) : null,
        description_fr: $("addDescFr").value.trim() ? $("addDescFr").value.trim().slice(0, 500) : null,
        price_mad: price,
        category: $("addCategory").value.trim().slice(0, 60) || "Divers",
        photo_url: photo,
        is_available: true,
        sort_order: maxOrder + 1
      });
      if (res.error) throw res.error;
      $("addItemForm").reset();
      await loadEditorItems();
      editorOk(t("itemAdded", { name: name }));
    } catch (e) {
      editorError(frError(e));
    } finally { $("addItemSubmit").disabled = false; }
  }
  async function handleSaveBusiness(ev) {
    ev.preventDefault();
    if (!editingBiz) return;
    var name = $("edName").value.trim();
    if (!name) { editorError(t("needBizName")); return; }
    var phoneRaw = $("edWhatsapp").value.trim();
    var phone = phoneRaw ? normalizePhone(phoneRaw, dialOf($("edCountry"))) : "";
    if (phone && !/^\d{8,15}$/.test(phone)) {
      editorError(t("badWhatsapp"));
      return;
    }
    $("edBizSubmit").disabled = true;
    try {
      var res = await sb.from("businesses").update({
        name: name,
        city: $("edCity").value.trim() || null,
        country: $("edCountry").value || "MA",
        currency: $("edCurrency").value || "MAD",
        whatsapp: phone || null
      }).eq("id", editingBiz.id);
      if (res.error) throw res.error;
      editingBiz.name = name;
      $("editorTitle").textContent = t("editorTitle", { name: name });
      await loadBusinesses();
      editorOk(t("bizSaved"));
    } catch (e) {
      editorError(frError(e));
    } finally { $("edBizSubmit").disabled = false; }
  }
  function closeEditor() {
    editingBiz = null;
    editingCatalogueId = null;
    editingItems = [];
    $("editorCard").hidden = true;
    showMsg($("editorMsg"), "");
  }

  // ---------- démarrage ----------
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
    });
    $("edCountry").innerHTML = $("bizCountry").innerHTML;
    $("edCurrency").innerHTML = $("bizCurrency").innerHTML;
    applyLang();
    if (!cfg.url || !cfg.publishableKey || !window.supabase) {
      showMsg($("globalMsg"), t("configMissing"), "error");
      return;
    }
    sb = window.supabase.createClient(cfg.url, cfg.publishableKey);
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
    });

    $("tabLogin").addEventListener("click", function () { setAuthMode("login"); });
    $("tabSignup").addEventListener("click", function () { setAuthMode("signup"); });
    $("authForm").addEventListener("submit", handleAuth);
    $("forgotBtn").addEventListener("click", handleForgot);
    $("resetForm").addEventListener("submit", handleReset);
    $("logoutBtn").addEventListener("click", async function () {
      await sb.auth.signOut();
    });
    $("createForm").addEventListener("submit", handleCreate);
    // Options pays/devise de l'éditeur : mêmes listes que le formulaire de création.
    $("edCountry").innerHTML = $("bizCountry").innerHTML;
    $("edCurrency").innerHTML = $("bizCurrency").innerHTML;
    $("edCountry").addEventListener("change", function () {
      var cur = COUNTRY_CURRENCY[$("edCountry").value];
      if (cur) $("edCurrency").value = cur;
    });
    $("edBizForm").addEventListener("submit", handleSaveBusiness);
    $("addItemForm").addEventListener("submit", handleAddItem);
    $("edClose").addEventListener("click", closeEditor);
    $("bizCountry").addEventListener("change", function () {
      var cur = COUNTRY_CURRENCY[$("bizCountry").value];
      if (cur) $("bizCurrency").value = cur;
    });
    $("bizName").addEventListener("input", function () {
      if (!slugTouched) $("bizSlug").value = slugify($("bizName").value);
      clearTimeout(slugCheckTimer);
      slugCheckTimer = setTimeout(checkSlug, 500);
    });
    $("bizSlug").addEventListener("input", function () {
      slugTouched = true;
      $("bizSlug").value = slugify($("bizSlug").value);
      clearTimeout(slugCheckTimer);
      slugCheckTimer = setTimeout(checkSlug, 500);
    });

    applyLang();
    sb.auth.onAuthStateChange(function (event, session) {
      if (event === "PASSWORD_RECOVERY") isRecovery = true;
      if (session && session.user) {
        if (isRecovery) {
          currentUser = session.user;
          renderSession();
        } else if (!currentUser || currentUser.id !== session.user.id) onLoggedIn(session.user);
      } else {
        currentUser = null;
        renderSession();
      }
    });
    sb.auth.getSession().then(function (res) {
      var session = res.data && res.data.session;
      if (session && session.user && isRecovery) {
        currentUser = session.user;
        renderSession();
      } else if (session && session.user) onLoggedIn(session.user);
      else renderSession();
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
