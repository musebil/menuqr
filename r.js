"use strict";

/* MenuQR — page publique d'un commerce (r.html?slug ou r.html?slug=slug)
   Lecture via l'API REST Supabase (clé publishable, RLS en garde-fou).
   Statistiques anonymes : scan à l'ouverture, clic WhatsApp. */

const I18N = {
  fr: {
    loading: "Chargement du catalogue…",
    all: "Tout",
    cart: "Votre commande",
    total: "Total",
    order: "Commander sur WhatsApp",
    noteLabel: "Note pour la commande (optionnel)",
    notePlaceholder: "Sans piment, à emporter, livraison à…",
    emptyCart: "Ajoutez un article pour commander.",
    noWhatsapp: "Ce commerce n'a pas encore de numéro WhatsApp : la commande en ligne est indisponible.",
    add: "Ajouter",
    remove: "Retirer",
    hello: "Bonjour",
    iOrder: "je voudrais commander :",
    noteWord: "Note",
    footer: "Créer mon catalogue gratuit avec MenuQR",
    backHome: "Découvrir MenuQR",
    states: {
      noSlug: ["Lien incomplet", "Ce lien ne contient pas le nom du commerce. Scannez à nouveau le QR code du commerce, ou créez votre propre catalogue."],
      notFound: ["Commerce introuvable", "Ce commerce n'existe pas ou n'est plus disponible sur MenuQR. Vérifiez le lien ou scannez à nouveau le QR code."],
      disabled: ["Commerce temporairement indisponible", "Ce commerce a mis son catalogue en pause. Revenez un peu plus tard."],
      empty: ["Catalogue bientôt disponible", "Ce commerce prépare son catalogue. Revenez très bientôt !"],
      error: ["Impossible de charger le catalogue", "Un souci de connexion est survenu. Vérifiez votre internet puis réessayez."]
    }
  },
  en: {
    loading: "Loading the catalogue…",
    all: "All",
    cart: "Your order",
    total: "Total",
    order: "Order on WhatsApp",
    noteLabel: "Order note (optional)",
    notePlaceholder: "No chili, takeaway, deliver to…",
    emptyCart: "Add an item to place your order.",
    noWhatsapp: "This business has no WhatsApp number yet: online ordering is unavailable.",
    add: "Add",
    remove: "Remove",
    hello: "Hello",
    iOrder: "I would like to order:",
    noteWord: "Note",
    footer: "Create my free catalogue with MenuQR",
    backHome: "Discover MenuQR",
    states: {
      noSlug: ["Incomplete link", "This link does not contain the business name. Scan the business QR code again, or create your own catalogue."],
      notFound: ["Business not found", "This business does not exist or is no longer available on MenuQR. Check the link or scan the QR code again."],
      disabled: ["Business temporarily unavailable", "This business has paused its catalogue. Please come back a little later."],
      empty: ["Catalogue coming soon", "This business is preparing its catalogue. Come back very soon!"],
      error: ["Could not load the catalogue", "A connection problem occurred. Check your internet and try again."]
    }
  },
  ar: {
    loading: "جارٍ تحميل القائمة…",
    all: "الكل",
    cart: "طلبك",
    total: "المجموع",
    order: "اطلب على واتساب",
    noteLabel: "ملاحظة للطلب (اختياري)",
    notePlaceholder: "بدون حار، للذهاب، التوصيل إلى…",
    emptyCart: "أضف عنصراً لتتمكن من الطلب.",
    noWhatsapp: "هذا المحل ليس لديه رقم واتساب بعد: الطلب عبر الإنترنت غير متاح.",
    add: "أضف",
    remove: "احذف",
    hello: "السلام عليكم",
    iOrder: "أريد أن أطلب:",
    noteWord: "ملاحظة",
    footer: "أنشئ قائمتك مجاناً مع MenuQR",
    backHome: "اكتشف MenuQR",
    states: {
      noSlug: ["رابط غير كامل", "هذا الرابط لا يحتوي على اسم المحل. امسح رمز QR الخاص بالمحل من جديد، أو أنشئ قائمتك الخاصة."],
      notFound: ["المحل غير موجود", "هذا المحل غير موجود أو لم يعد متاحاً على MenuQR. تحقق من الرابط أو امسح رمز QR من جديد."],
      disabled: ["المحل غير متاح مؤقتاً", "هذا المحل أوقف قائمته مؤقتاً. عد بعد قليل."],
      empty: ["القائمة قريباً", "هذا المحل يحضّر قائمته. عد قريباً جداً!"],
      error: ["تعذر تحميل القائمة", "حدثت مشكلة في الاتصال. تحقق من الإنترنت ثم حاول من جديد."]
    }
  }
};

const cfg = window.MENUQR_SUPABASE || {};
let lang = "fr";
try {
  const saved = localStorage.getItem("menuqr.lang");
  if (saved === "ar" || saved === "fr" || saved === "en") lang = saved;
} catch (e) { /* stockage indisponible : on reste en français */ }

let business = null;
let items = [];
let activeCat = null; // null = Tout
const cart = new Map(); // item.id -> quantité
let note = "";
let stateKey = null; // état d'erreur/vide à afficher, sinon null

const app = document.getElementById("app");
const langToggle = document.getElementById("langToggle");

function t(key) { return I18N[lang][key]; }

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeImgUrl(u) {
  if (!u || typeof u !== "string") return null;
  try {
    const url = new URL(u.trim());
    return (url.protocol === "http:" || url.protocol === "https:") ? url.href : null;
  } catch (e) { return null; }
}

function businessCurrency() {
  const c = business && typeof business.currency === "string" ? business.currency.trim().toUpperCase() : "";
  return /^[A-Z]{3}$/.test(c) ? c : "MAD";
}

function fmtPrice(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  const currency = businessCurrency();
  try {
    return new Intl.NumberFormat(lang, { style: "currency", currency: currency }).format(v);
  } catch (e) {
    return v.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1") + " " + currency;
  }
}

function countryLabel() {
  const code = business && typeof business.country === "string" ? business.country.trim().toUpperCase() : "";
  if (!/^[A-Z]{2}$/.test(code)) return "";
  try {
    return new Intl.DisplayNames([lang], { type: "region" }).of(code) || code;
  } catch (e) { return code; }
}

function itemName(it) {
  return (lang === "ar" && it.name_ar) ? it.name_ar : (it.name_fr || it.name_ar || "");
}
function itemDesc(it) {
  return (lang === "ar" && it.description_ar) ? it.description_ar : (it.description_fr || it.description_ar || "");
}

function parseSlug() {
  const params = new URLSearchParams(window.location.search);
  let slug = params.get("slug");
  if (!slug) {
    // Forme courte : r.html?dar-zellij (clé sans valeur)
    for (const [key, value] of params.entries()) {
      if (value === "" && key) { slug = key; break; }
    }
  }
  if (!slug) return null;
  slug = slug.trim().toLowerCase();
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? slug : null;
}

function restHeaders() {
  return {
    "apikey": cfg.publishableKey,
    "Authorization": "Bearer " + cfg.publishableKey
  };
}

async function restGet(path) {
  const res = await fetch(cfg.url + "/rest/v1/" + path, { headers: restHeaders() });
  if (!res.ok) throw new Error("REST " + res.status);
  return res.json();
}

/* Statistique anonyme, jamais bloquante. */
function postEvent(type) {
  if (!business || !cfg.url || !cfg.publishableKey) return;
  try {
    fetch(cfg.url + "/rest/v1/events", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json", "Prefer": "return=minimal" }, restHeaders()),
      body: JSON.stringify({
        business_id: business.id,
        type: type,
        user_agent: String(navigator.userAgent || "").slice(0, 300)
      }),
      keepalive: true
    }).catch(function () { /* silencieux */ });
  } catch (e) { /* silencieux */ }
}

async function load() {
  const slug = parseSlug();
  if (!slug) { stateKey = "noSlug"; render(); return; }
  if (!cfg.url || !cfg.publishableKey) { stateKey = "error"; render(); return; }

  try {
    const businesses = await restGet("businesses?slug=eq." + encodeURIComponent(slug) + "&select=id,name,slug,city,country,currency,whatsapp,logo_url,status");
    if (!businesses.length) { stateKey = "notFound"; render(); return; }
    business = businesses[0];

    if (business.status && business.status !== "actif") { stateKey = "disabled"; render(); return; }


    const catalogues = await restGet(
      "catalogues?business_id=eq." + encodeURIComponent(business.id) + "&is_published=eq.true&select=id&order=created_at.asc&limit=1"
    );
    if (!catalogues.length) { stateKey = "empty"; render(); return; }

    items = await restGet(
      "items?catalogue_id=eq." + encodeURIComponent(catalogues[0].id) +
      "&is_available=eq.true&select=id,name_fr,name_ar,description_fr,description_ar,price_mad,category,photo_url,sort_order&order=sort_order"
    );
    if (!items.length) { stateKey = "empty"; render(); return; }

    postEvent("scan");
    document.title = business.name + " — MenuQR";
    render();
  } catch (e) {
    stateKey = "error";
    render();
  }
}


const CAT_I18N = {
  "entrées":{en:"Starters",ar:"المقبلات"}, "entrees":{en:"Starters",ar:"المقبلات"},
  "plats":{en:"Main dishes",ar:"الأطباق"}, "plat":{en:"Main dish",ar:"طبق"},
  "desserts":{en:"Desserts",ar:"الحلويات"}, "dessert":{en:"Dessert",ar:"حلوى"},
  "boissons":{en:"Drinks",ar:"المشروبات"}, "boisson":{en:"Drink",ar:"مشروب"},
  "cafés":{en:"Coffees",ar:"القهوة"}, "café":{en:"Coffee",ar:"قهوة"}, "cafe":{en:"Coffee",ar:"قهوة"},
  "thés":{en:"Teas",ar:"الشاي"}, "thé":{en:"Tea",ar:"شاي"},
  "jus":{en:"Juices",ar:"العصائر"}, "salades":{en:"Salads",ar:"السلطات"},
  "soupes":{en:"Soups",ar:"الشوربات"}, "pizzas":{en:"Pizzas",ar:"البيتزا"},
  "burgers":{en:"Burgers",ar:"البرغر"}, "sandwichs":{en:"Sandwiches",ar:"السندويشات"},
  "grillades":{en:"Grills",ar:"المشويات"}, "poissons":{en:"Fish",ar:"الأسماك"},
  "viandes":{en:"Meats",ar:"اللحوم"}, "pâtes":{en:"Pasta",ar:"المعكرونة"},
  "petit-déjeuner":{en:"Breakfast",ar:"الفطور"}, "petit déjeuner":{en:"Breakfast",ar:"الفطور"},
  "viennoiseries":{en:"Pastries",ar:"المخبوزات"}, "pâtisseries":{en:"Pastries",ar:"الحلويات"},
  "services":{en:"Services",ar:"الخدمات"}, "produits":{en:"Products",ar:"المنتجات"},
  "divers":{en:"Other",ar:"أخرى"}, "autre":{en:"Other",ar:"أخرى"}, "autres":{en:"Other",ar:"أخرى"},
  "nouveautés":{en:"New",ar:"الجديد"}, "promotions":{en:"Offers",ar:"العروض"},
  "coiffure":{en:"Hair",ar:"الحلاقة"}, "beauté":{en:"Beauty",ar:"الجمال"},
  "hommes":{en:"Men",ar:"الرجال"}, "femmes":{en:"Women",ar:"النساء"}, "enfants":{en:"Kids",ar:"الأطفال"}
};
function catLabel(c, l) {
  if (l === "fr") return c;
  const hit = CAT_I18N[String(c).trim().toLowerCase()];
  return (hit && hit[l]) || c;
}

function categories() {
  const seen = [];
  for (const it of items) {
    const c = (it.category || "").trim() || "Divers";
    if (!seen.includes(c)) seen.push(c);
  }
  return seen;
}

function qtyOf(id) { return cart.get(id) || 0; }

function cartTotal() {
  let total = 0;
  for (const it of items) total += qtyOf(it.id) * (Number(it.price_mad) || 0);
  return Math.round(total * 100) / 100;
}

function cartCount() {
  let n = 0;
  for (const q of cart.values()) n += q;
  return n;
}

function whatsappNumber() {
  const digits = String((business && business.whatsapp) || "").replace(/\D/g, "").replace(/^00/, "");
  return (digits.length >= 7 && digits.length <= 15) ? digits : null;
}

function whatsappHref() {
  const number = whatsappNumber();
  if (!number || cartCount() === 0) return null;
  const lines = [];
  for (const it of items) {
    const q = qtyOf(it.id);
    if (q > 0) lines.push(q + " × " + itemName(it) + " — " + fmtPrice(q * (Number(it.price_mad) || 0)));
  }
  let msg = t("hello") + " " + business.name + ", " + t("iOrder") + "\n" +
    lines.join("\n") + "\n" + t("total") + " : " + fmtPrice(cartTotal());
  if (note.trim()) msg += "\n" + t("noteWord") + " : " + note.trim();
  return "https://wa.me/" + number + "?text=" + encodeURIComponent(msg);
}

function qtyControls(it) {
  const q = qtyOf(it.id);
  if (q === 0) {
    return '<button class="add" type="button" data-add="' + esc(it.id) + '" aria-label="' +
      esc(t("add") + " " + itemName(it)) + '">+</button>';
  }
  return '<span class="qty">' +
    '<button type="button" data-dec="' + esc(it.id) + '" aria-label="' + esc(t("remove") + " " + itemName(it)) + '">−</button>' +
    '<span class="n">' + q + "</span>" +
    '<button type="button" data-add="' + esc(it.id) + '" aria-label="' + esc(t("add") + " " + itemName(it)) + '">+</button>' +
    "</span>";
}

function itemRow(it) {
  const photo = safeImgUrl(it.photo_url);
  const desc = itemDesc(it);
  return '<div class="item r-item">' +
    (photo ? '<img class="r-thumb" src="' + esc(photo) + '" alt="' + esc(itemName(it)) + '" loading="lazy" onerror="this.remove()">' : "") +
    '<div class="r-item-main"><h3>' + esc(itemName(it)) + "</h3>" +
    (desc ? "<p>" + esc(desc) + "</p>" : "") + "</div>" +
    '<div class="r-item-side"><span class="price">' + esc(fmtPrice(it.price_mad)) + "</span>" +
    qtyControls(it) + "</div></div>";
}

function renderState() {
  const pair = I18N[lang].states[stateKey] || I18N[lang].states.error;
  let head = "";
  if (business && (stateKey === "empty" || stateKey === "disabled")) head = businessHead();
  app.innerHTML = head +
    '<section class="r-state"><h1>' + esc(pair[0]) + "</h1><p>" + esc(pair[1]) + "</p>" +
    '<p><a class="btn primary" href="index.html">' + esc(t("backHome")) + "</a></p></section>";
}

function businessHead() {
  const logo = safeImgUrl(business.logo_url);
  return '<section class="r-head">' +
    (logo ? '<img class="r-logo" src="' + esc(logo) + '" alt="' + esc(business.name) + '" onerror="this.remove()">' : "") +
    "<div><h1>" + esc(business.name) + "</h1>" +
    ((business.city || countryLabel())
      ? '<p class="r-city">' + esc([business.city, countryLabel()].filter(Boolean).join(" · ")) + "</p>" : "") +
    "</div></section>";
}

function render() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  langToggle.textContent = lang === "fr" ? "English" : (lang === "en" ? "العربية" : "Français");
  document.getElementById("footerLink").textContent = t("footer");

  if (stateKey) { renderState(); return; }
  if (!business) {
    app.innerHTML = '<p class="r-loading">' + esc(t("loading")) + "</p>";
    return;
  }

  const cats = categories();
  let html = businessHead();

  html += '<div class="cats" role="tablist">' +
    '<button type="button" class="cat' + (activeCat === null ? " active" : "") + '" data-cat="">' + esc(t("all")) + "</button>" +
    cats.map(function (c) {
      return '<button type="button" class="cat' + (activeCat === c ? " active" : "") +
        '" data-cat="' + esc(c) + '">' + esc(catLabel(c, lang)) + "</button>";
    }).join("") + "</div>";

  const shownCats = activeCat === null ? cats : [activeCat];
  for (const c of shownCats) {
    const inCat = items.filter(function (it) { return ((it.category || "").trim() || "Divers") === c; });
    if (!inCat.length) continue;
    if (activeCat === null && cats.length > 1) html += '<h2 class="r-cat-title">' + esc(catLabel(c, lang)) + "</h2>";
    html += inCat.map(itemRow).join("");
  }

  // Panier
  const href = whatsappHref();
  const lines = items.filter(function (it) { return qtyOf(it.id) > 0; }).map(function (it) {
    return '<div class="r-line"><span>' + esc(itemName(it)) + "</span>" + qtyControls(it) +
      '<span class="price">' + esc(fmtPrice(qtyOf(it.id) * (Number(it.price_mad) || 0))) + "</span></div>";
  }).join("");

  html += '<section class="r-cart"><h2>' + esc(t("cart")) +
    (cartCount() ? " (" + cartCount() + ")" : "") + "</h2>" + lines +
    '<div class="r-total"><span>' + esc(t("total")) + "</span><span>" + esc(fmtPrice(cartTotal())) + "</span></div>" +
    '<label class="r-note">' + esc(t("noteLabel")) +
    '<textarea id="orderNote" rows="2" placeholder="' + esc(t("notePlaceholder")) + '">' + esc(note) + "</textarea></label>" +
    (href
      ? '<a class="btn whatsapp r-order" id="orderBtn" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(t("order")) + "</a>"
      : '<a class="btn whatsapp r-order" aria-disabled="true">' + esc(t("order")) + "</a>") +
    (!whatsappNumber()
      ? '<p class="r-hint">' + esc(t("noWhatsapp")) + "</p>"
      : (cartCount() === 0 ? '<p class="r-hint">' + esc(t("emptyCart")) + "</p>" : "")) +
    "</section>";

  app.innerHTML = html;

  const noteEl = document.getElementById("orderNote");
  if (noteEl) {
    noteEl.addEventListener("input", function () {
      note = noteEl.value;
      const btn = document.getElementById("orderBtn");
      const h = whatsappHref();
      if (btn && h) btn.href = h;
    });
  }
  const orderBtn = document.getElementById("orderBtn");
  if (orderBtn) orderBtn.addEventListener("click", function () { postEvent("commande_whatsapp"); });
}

app.addEventListener("click", function (e) {
  const add = e.target.closest("[data-add]");
  const dec = e.target.closest("[data-dec]");
  const cat = e.target.closest("[data-cat]");
  if (add) {
    cart.set(add.dataset.add, qtyOf(add.dataset.add) + 1);
    render();
  } else if (dec) {
    const q = qtyOf(dec.dataset.dec) - 1;
    if (q <= 0) cart.delete(dec.dataset.dec); else cart.set(dec.dataset.dec, q);
    render();
  } else if (cat) {
    activeCat = cat.dataset.cat === "" ? null : cat.dataset.cat;
    render();
  }
});

langToggle.addEventListener("click", function () {
  lang = lang === "fr" ? "en" : (lang === "en" ? "ar" : "fr");
  try { localStorage.setItem("menuqr.lang", lang); } catch (e) { /* silencieux */ }
  render();
});

render();
load();
