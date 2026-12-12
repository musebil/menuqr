"use strict";

const I18N = {
  fr: {
    navDemo:"Démo", navBuilder:"Créer mon catalogue", navHow:"Comment ça marche", navPricing:"Tarifs", navAccount:"Mon compte", eyebrow:"Pour tous les commerces du Maroc",
    heroTitle:"Votre catalogue en QR code, vos commandes sur WhatsApp.",
    heroLead:"Un catalogue beau et rapide en français et en arabe. Le client scanne, choisit ses produits ou services, et commande directement sur votre WhatsApp. Sans application à installer.",
    ctaCreate:"Créer mon catalogue gratuitement", ctaDemo:"Voir la démo",
    tick1:"Français + arabe", tick2:"Prix en dirhams", tick3:"Commande WhatsApp",
    open:"Ouvert", itemsWord:"article(s)", order:"Commander sur WhatsApp",
    builderTitle:"Créez votre catalogue en 2 minutes",
    builderLead:"Remplissez, ajoutez vos produits ou services, puis partagez le lien ou imprimez le QR code pour votre comptoir ou vos tables.",
    fName:"Nom du commerce", fCity:"Ville et spécialité", fPhone:"Numéro WhatsApp (format international)",
    fDish:"Ajouter un produit ou service", addDish:"+ Ajouter", generate:"Générer mon lien et mon QR code",
    shareTitle:"Votre QR code", copy:"Copier le lien",
    shareNote:"Imprimez ce QR code et posez-le sur votre comptoir ou vos tables. Le lien contient votre catalogue : aucun compte nécessaire pour cette première version.",
    footer:"Fait au Maroc, pour tous les commerces du Maroc.", all:"Tout", copied:"Lien copié !",
    hello:"Bonjour", iOrder:"je voudrais commander :", total:"Total",
    fImg:"URL de la photo (optionnel)", imgHelp:"Collez le lien direct d'une image déjà en ligne. Laissez vide si vous n'en avez pas.", imgWarnLong:"Attention : cette URL de photo est très longue, elle alourdira le lien et le QR code. Préférez un lien court.", imgWarnInvalid:"Cette URL de photo n'est pas valide (http/https) : elle sera ignorée.", searchPlaceholder:"Rechercher un produit ou service…", notePlaceholder:"Note pour la commande (optionnel) : sans piment, à emporter…", noteLabel:"Note", noResults:"Aucun résultat pour cette recherche."
  },
  en: {
    navDemo:"Demo", navBuilder:"Create my catalogue", navHow:"How it works", navPricing:"Pricing", navAccount:"My account",
    eyebrow:"For every business, everywhere",
    heroTitle:"Your catalogue as a QR code, your orders on WhatsApp.",
    heroLead:"A beautiful, fast catalogue in French, English and Arabic. Customers scan, choose products or services, and order straight on your WhatsApp. No app to install.",
    ctaCreate:"Create my catalogue for free", ctaDemo:"See the demo",
    tick1:"French + English + Arabic", tick2:"Your currency", tick3:"WhatsApp ordering",
    open:"Open", itemsWord:"item(s)", order:"Order on WhatsApp",
    builderTitle:"Create your catalogue in 2 minutes",
    builderLead:"Fill in your details, add your products or services, then share the link or print the QR code for your counter or tables.",
    fName:"Business name", fCity:"City and specialty", fPhone:"WhatsApp number (international format)",
    fDish:"Add a product or service", addDish:"+ Add", generate:"Generate my link and QR code",
    shareTitle:"Your QR code", copy:"Copy the link",
    shareNote:"Print this QR code and place it on your counter or tables.",
    footer:"Made for every business, everywhere.", all:"All", copied:"Link copied!",
    hello:"Hello", iOrder:"I would like to order:", total:"Total",
    fImg:"Photo URL (optional)", imgHelp:"Paste the direct link to an image already online. Leave empty if you don't have one.", imgWarnLong:"Warning: this photo URL is very long and will make the link and QR code heavier. Prefer a short link.", imgWarnInvalid:"This photo URL is not valid (http/https): it will be ignored.", searchPlaceholder:"Search a product or service…", notePlaceholder:"Order note (optional): no chili, takeaway…", noteLabel:"Note", noResults:"No results for this search."
  },
  ar: {
    navDemo:"تجربة", navBuilder:"أنشئ كتالوجي", navHow:"كيف يعمل", navPricing:"الأسعار", navAccount:"حسابي", eyebrow:"لجميع المحلات بالمغرب",
    heroTitle:"قائمتك برمز QR، وطلباتك على واتساب.",
    heroLead:"قائمة جميلة وسريعة بالفرنسية والعربية. الزبون يمسح الرمز، يختار منتجاته أو خدماته، ويطلب مباشرة على واتساب. بدون تطبيق.",
    ctaCreate:"أنشئ قائمتي مجاناً", ctaDemo:"شاهد التجربة",
    tick1:"فرنسية + عربية", tick2:"الأثمنة بالدرهم", tick3:"طلب عبر واتساب",
    open:"مفتوح", itemsWord:"عنصر", order:"اطلب على واتساب",
    builderTitle:"أنشئ قائمتك في دقيقتين",
    builderLead:"املأ المعلومات، أضف منتجاتك أو خدماتك، ثم شارك الرابط أو اطبع رمز QR.",
    fName:"اسم المحل", fCity:"المدينة والتخصص", fPhone:"رقم واتساب (بالصيغة الدولية)",
    fDish:"أضف منتجاً أو خدمة", addDish:"+ أضف", generate:"أنشئ الرابط ورمز QR",
    shareTitle:"رمز QR الخاص بك", copy:"انسخ الرابط",
    shareNote:"اطبع هذا الرمز وضعه على طاولاتك. الرابط يحتوي على قائمتك: لا حساب ضروري في هذه النسخة الأولى.",
    footer:"صنع في المغرب، لجميع المحلات بالمغرب.", all:"الكل", copied:"تم نسخ الرابط!",
    hello:"السلام عليكم", iOrder:"أريد أن أطلب:", total:"المجموع",
    fImg:"رابط الصورة (اختياري)", imgHelp:"الصق الرابط المباشر لصورة موجودة على الإنترنت، أو اتركه فارغاً.", imgWarnLong:"تنبيه: رابط الصورة طويل جداً وسيثقل الرابط ورمز QR. يفضل رابط قصير.", imgWarnInvalid:"رابط الصورة غير صالح (http/https) وسيتم تجاهله.", searchPlaceholder:"ابحث عن منتج أو خدمة…", notePlaceholder:"ملاحظة للطلب (اختياري): بدون حار، للذهاب…", noteLabel:"ملاحظة", noResults:"لا توجد نتائج لهذا البحث."
  }
};

const DEFAULT_MENU = {
  name: "Dar Zellij",
  city: "Casablanca · Cuisine marocaine",
  phone: "212600000000",
  items: [
    {name:"Harira traditionnelle", nameAr:"حريرة تقليدية", desc:"Tomate, lentilles, pois chiches, coriandre", price:35, cat:"Entrées"},
    {name:"Zaalouk d'aubergines", nameAr:"زعلوك الباذنجان", desc:"Aubergines grillées, tomate, ail, cumin", price:40, cat:"Entrées"},
    {name:"Tajine de poulet au citron", nameAr:"طاجين الدجاج بالليمون", desc:"Poulet fermier, citron confit, olives", price:85, cat:"Plats"},
    {name:"Couscous royal", nameAr:"كسكس ملكي", desc:"Semoule fine, légumes, bœuf, poulet, merguez", price:110, cat:"Plats"},
    {name:"Pastilla au lait", nameAr:"بسطيلة بالحليب", desc:"Feuilles croustillantes, crème à la fleur d'oranger", price:45, cat:"Desserts"},
    {name:"Thé à la menthe", nameAr:"أتاي بالنعناع", desc:"Thé vert, menthe fraîche", price:20, cat:"Boissons"},
    {name:"Jus d'orange pressé", nameAr:"عصير البرتقال", desc:"Oranges fraîches du matin", price:30, cat:"Boissons"}
  ]
};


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

let lang = "fr";
const STORAGE_KEY = "menuqr.catalogue.v1";
const menuFromHash = loadMenuFromHash();
let menu = sanitizeMenu(menuFromHash || loadMenuFromStorage() || structuredClone(DEFAULT_MENU));
let activeCat = "Tout";
let searchQuery = "";
let orderNote = "";
const cart = new Map();

// --- Robustesse : prix et numéro WhatsApp ---
function cleanPhone(phone) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (/^0[5-7]\d{8}$/.test(digits)) digits = "212" + digits.slice(1);
  return digits;
}
function validPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? price : null;
}
function validImgUrl(value) {
  const url = String(value || "").trim();
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return (parsed.protocol === "http:" || parsed.protocol === "https:") ? url : "";
  } catch (e) { return ""; }
}
function sanitizeMenu(raw) {
  const base = structuredClone(DEFAULT_MENU);
  if (!raw || typeof raw !== "object") return base;
  const items = Array.isArray(raw.items) ? raw.items : [];
  return {
    name: String(raw.name || base.name),
    city: String(raw.city || ""),
    phone: cleanPhone(raw.phone) || base.phone,
    items: items
      .map(i => {
        const item = {
          name: String(i && i.name || "").trim(),
          nameAr: String(i && i.nameAr || "").trim(),
          desc: String(i && i.desc || "").trim(),
          price: validPrice(i && i.price),
          cat: String(i && i.cat || "Divers").trim() || "Divers"
        };
        const img = validImgUrl(i && i.img);
        if (img) item.img = img;
        return item;
      })
      .filter(i => i.name && i.price !== null)
  };
}

// --- Sauvegarde locale du catalogue en cours d'édition ---
function loadMenuFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.items) ? parsed : null;
  } catch (e) { return null; }
}
function saveMenuToStorage() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeMenu(menu))); } catch (e) { /* stockage indisponible */ }
}

function loadMenuFromHash() {
  if (!location.hash.startsWith("#m=")) return null;
  try {
    const json = decodeURIComponent(escape(atob(location.hash.slice(3))));
    const parsed = JSON.parse(json);
    if (parsed && Array.isArray(parsed.items)) return parsed;
  } catch (e) { /* lien invalide : on garde la démo */ }
  return null;
}

function encodeMenu(m) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(m))));
}

function t(key) { return I18N[lang][key] || key; }

function normalizeText(str) {
  return String(str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

let searchInput, cartLinesEl, noteInput;
function injectControls() {
  const itemsEl = document.getElementById("items");
  const wrap = document.createElement("div");
  wrap.className = "search-wrap";
  searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.className = "search-input";
  searchInput.id = "catalogueSearch";
  searchInput.style.cssText = "width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #ddd;border-radius:10px;font:inherit";
  searchInput.addEventListener("input", () => { searchQuery = searchInput.value; renderMenu(); });
  wrap.appendChild(searchInput);
  itemsEl.parentNode.insertBefore(wrap, itemsEl);

  const cartbar = document.querySelector(".cartbar");
  const panel = document.createElement("div");
  panel.className = "cart-panel";
  cartLinesEl = document.createElement("div");
  cartLinesEl.className = "cart-lines";
  cartLinesEl.id = "cartLines";
  noteInput = document.createElement("input");
  noteInput.type = "text";
  noteInput.className = "order-note";
  noteInput.id = "orderNote";
  noteInput.style.cssText = "width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #ddd;border-radius:10px;font:inherit;margin-top:8px";
  noteInput.addEventListener("input", () => { orderNote = noteInput.value; renderCart(); });
  panel.appendChild(cartLinesEl);
  panel.appendChild(noteInput);
  cartbar.parentNode.insertBefore(panel, cartbar);
  updateControlTexts();
}
function updateControlTexts() {
  if (searchInput) searchInput.placeholder = t("searchPlaceholder");
  if (noteInput) noteInput.placeholder = t("notePlaceholder");
}

function renderTexts() {
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-lang]").forEach(b => {
    b.classList.toggle("active", b.dataset.lang === lang);
    b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
  });
  updateControlTexts();
}

function renderMenu() {
  document.getElementById("menuName").textContent = menu.name;
  document.getElementById("menuCity").textContent = menu.city;
  const cats = ["Tout", ...new Set(menu.items.map(i => i.cat))];
  const catsEl = document.getElementById("cats");
  catsEl.innerHTML = "";
  cats.forEach(cat => {
    const b = document.createElement("button");
    b.className = "cat" + (cat === activeCat ? " active" : "");
    b.textContent = cat === "Tout" ? t("all") : catLabel(cat, lang);
    b.onclick = () => { activeCat = cat; renderMenu(); };
    catsEl.appendChild(b);
  });
  const itemsEl = document.getElementById("items");
  itemsEl.innerHTML = "";
  const q = normalizeText(searchQuery.trim());
  const words = q.split(/\s+/).filter(Boolean);
  const visible = menu.items.filter(i =>
    (activeCat === "Tout" || i.cat === activeCat) &&
    words.every(w => normalizeText([i.name, i.nameAr, i.desc, i.cat].join(" ")).includes(w)));
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "empty-results";
    empty.textContent = t("noResults");
    itemsEl.appendChild(empty);
  }
  visible.forEach(item => {
      const row = document.createElement("div");
      row.className = "item";
      const label = lang === "ar" && item.nameAr ? item.nameAr : item.name;
      row.innerHTML = `<div class="item-text"><h3></h3><p></p></div>
        <div class="item-side">
          <span class="price">${item.price} MAD</span>
          <button class="add" aria-label="+">+</button>
        </div>`;
      if (item.img) {
        const thumb = document.createElement("img");
        thumb.className = "item-thumb";
        thumb.src = item.img;
        thumb.alt = label;
        thumb.loading = "lazy";
        thumb.onerror = () => thumb.remove();
        row.classList.add("has-thumb");
        row.prepend(thumb);
      }
      row.querySelector("h3").textContent = label;
      row.querySelector("p").textContent = item.desc || "";
      row.querySelector(".add").onclick = () => {
        const key = String(menu.items.indexOf(item)); cart.set(key, (cart.get(key) || 0) + 1);
        renderCart();
      };
      itemsEl.appendChild(row);
    });
  renderCart();
}

function changeQty(name, delta) {
  const next = (cart.get(name) || 0) + delta;
  if (next <= 0) cart.delete(name); else cart.set(name, next);
  renderCart();
}

function renderCart() {
  let count = 0, total = 0;
  const lines = [];
  if (cartLinesEl) cartLinesEl.innerHTML = "";
  cart.forEach((qty, key) => {
    const item = menu.items[Number(key)];
    if (!item) return;
    count += qty;
    total += qty * item.price;
    const label = lang === "ar" && item.nameAr ? item.nameAr : item.name;
    lines.push(`${qty} × ${label} — ${(qty * item.price).toFixed(2).replace(/\.00$/,"")} MAD`);
    if (cartLinesEl) {
      const row = document.createElement("div");
      row.className = "cart-line";
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0";
      const nameEl = document.createElement("span");
      nameEl.className = "cart-line-name";
      nameEl.textContent = label;
      const controls = document.createElement("span");
      controls.className = "qty-controls";
      controls.style.cssText = "display:inline-flex;align-items:center;gap:6px";
      const minus = document.createElement("button");
      minus.type = "button"; minus.className = "qty-btn qty-minus"; minus.textContent = "−";
      minus.setAttribute("aria-label", "- " + label);
      minus.onclick = () => changeQty(key, -1);
      const qtyEl = document.createElement("strong");
      qtyEl.className = "qty-value"; qtyEl.textContent = qty;
      const plus = document.createElement("button");
      plus.type = "button"; plus.className = "qty-btn qty-plus"; plus.textContent = "+";
      plus.setAttribute("aria-label", "+ " + label);
      plus.onclick = () => changeQty(key, 1);
      const lineTotal = document.createElement("span");
      lineTotal.className = "cart-line-total";
      lineTotal.textContent = (qty * item.price).toFixed(2).replace(/\.00$/,"") + " MAD";
      controls.append(minus, qtyEl, plus);
      row.append(nameEl, controls, lineTotal);
      cartLinesEl.appendChild(row);
    }
  });
  total = Math.round(total * 100) / 100;
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = total.toFixed(2).replace(/\.00$/,"") + " MAD";
  const waBtn = document.getElementById("whatsappBtn");
  waBtn.style.opacity = count ? "1" : ".45";
  waBtn.style.pointerEvents = count ? "auto" : "none";
  waBtn.setAttribute("aria-disabled", count ? "false" : "true");
  const note = orderNote.trim();
  const msg = `${t("hello")} ${menu.name}, ${t("iOrder")}\n${lines.join("\n")}\n${t("total")} : ${total.toFixed(2).replace(/\.00$/,"")} MAD` +
    (note ? `\n${t("noteLabel")} : ${note}` : "");
  document.getElementById("whatsappBtn").href =
    `https://wa.me/${cleanPhone(menu.phone)}?text=${encodeURIComponent(msg)}`;
}

function refreshShare() {
  const link = location.origin + location.pathname + "#m=" + encodeMenu(sanitizeMenu(menu));
  document.getElementById("shareLink").value = link;
  let warn = document.getElementById("linkWarning");
  if (!warn) { warn = document.createElement("p"); warn.id = "linkWarning"; warn.className = "empty-results";
    document.getElementById("shareLink").after(warn); }
  warn.textContent = link.length > 1800
    ? (lang === "ar" ? "تنبيه: قائمتك طويلة، قد يصعب مسح رمز QR المطبوع. اطبعه بحجم كبير." : "Attention : catalogue long, le QR imprimé peut être difficile à scanner. Imprimez-le en grand format.")
    : "";
  document.getElementById("qrImg").src =
    "https://api.qrserver.com/v1/create-qr-code/?size=440x440&margin=10&data=" + encodeURIComponent(link);
}

function syncBuilder() {
  document.getElementById("fName").value = menu.name;
  document.getElementById("fCity").value = menu.city;
  document.getElementById("fPhone").value = menu.phone;
}

document.querySelectorAll("[data-lang]").forEach(b => {
  b.onclick = () => { lang = b.dataset.lang; renderTexts(); renderMenu(); updateImgWarning(); };
});

function updateImgWarning() {
  const input = document.getElementById("dishImg");
  const warn = document.getElementById("dishImgWarn");
  if (!input || !warn) return;
  const value = input.value.trim();
  warn.textContent = !value ? "" : (!validImgUrl(value) ? t("imgWarnInvalid") : (value.length > 300 ? t("imgWarnLong") : ""));
  warn.hidden = !warn.textContent;
}
document.getElementById("dishImg").addEventListener("input", updateImgWarning);

document.getElementById("addDish").onclick = () => {
  const name = document.getElementById("dishName").value.trim();
  const price = validPrice(document.getElementById("dishPrice").value);
  if (!name || price === null || price <= 0) {
    document.getElementById("dishPrice").focus();
    return;
  }
  const newItem = {
    name,
    nameAr: document.getElementById("dishNameAr").value.trim(),
    desc: "",
    price,
    cat: document.getElementById("dishCat").value
  };
  const img = validImgUrl(document.getElementById("dishImg").value);
  if (img) newItem.img = img;
  menu.items.push(newItem);
  document.getElementById("dishName").value = "";
  document.getElementById("dishNameAr").value = "";
  document.getElementById("dishPrice").value = "";
  document.getElementById("dishImg").value = "";
  updateImgWarning();
  activeCat = "Tout";
  renderMenu(); refreshShare(); saveMenuToStorage();
};

document.getElementById("builderForm").addEventListener("submit", e => {
  e.preventDefault();
  menu.name = document.getElementById("fName").value.trim() || menu.name;
  menu.city = document.getElementById("fCity").value.trim();
  menu.phone = cleanPhone(document.getElementById("fPhone").value) || menu.phone;
  renderMenu(); refreshShare(); saveMenuToStorage();
  document.getElementById("demo").scrollIntoView({behavior:"smooth"});
});

["fName", "fCity", "fPhone"].forEach(id => {
  document.getElementById(id).addEventListener("input", () => {
    menu.name = document.getElementById("fName").value.trim() || menu.name;
    menu.city = document.getElementById("fCity").value.trim();
    menu.phone = cleanPhone(document.getElementById("fPhone").value) || menu.phone;
    renderMenu(); refreshShare(); saveMenuToStorage();
  });
});

document.getElementById("copyLink").onclick = async () => {
  await navigator.clipboard.writeText(document.getElementById("shareLink").value);
  document.getElementById("copyLink").textContent = t("copied");
};

injectControls();
renderTexts();
syncBuilder();
renderMenu();
refreshShare();

// Modèles génériques par type de commerce
const TEMPLATES = {
  restaurant: {name:"Dar Zellij", city:"Casablanca · Cuisine marocaine", items: structuredClone(DEFAULT_MENU.items)},
  autre: {name:"Mon commerce", city:"", items:[
    {name:"Produit ou service 1",nameAr:"",desc:"",price:50,cat:"Divers"},
    {name:"Produit ou service 2",nameAr:"",desc:"",price:100,cat:"Divers"}]},
  cafe: {name:"Café Atlas", city:"Rabat · Café", items:[
    {name:"Espresso",nameAr:"إسبريسو",desc:"",price:15,cat:"Boissons"},
    {name:"Café crème",nameAr:"قهوة بالحليب",desc:"",price:18,cat:"Boissons"},
    {name:"Croissant au beurre",nameAr:"كرواسون",desc:"",price:12,cat:"Viennoiseries"},
    {name:"Panini poulet",nameAr:"بانيني دجاج",desc:"",price:35,cat:"Snacks"}]},
  boulangerie: {name:"Boulangerie Yasmine", city:"Agadir · Boulangerie-pâtisserie", items:[
    {name:"Pain complet",nameAr:"خبز كامل",desc:"",price:8,cat:"Pains"},
    {name:"Msemen",nameAr:"مسمن",desc:"",price:6,cat:"Pains"},
    {name:"Corne de gazelle",nameAr:"كعب غزال",desc:"Aux amandes",price:90,cat:"Pâtisseries"},
    {name:"Gâteau au chocolat",nameAr:"حلوى الشوكولاتة",desc:"La part",price:25,cat:"Pâtisseries"}]},
  salon: {name:"Salon Lumière", city:"Marrakech · Coiffure et beauté", items:[
    {name:"Coupe homme",nameAr:"حلاقة رجال",desc:"",price:50,cat:"Coiffure"},
    {name:"Brushing",nameAr:"براشينغ",desc:"",price:80,cat:"Coiffure"},
    {name:"Manucure",nameAr:"مانيكير",desc:"",price:70,cat:"Beauté"},
    {name:"Soin du visage",nameAr:"عناية بالوجه",desc:"45 minutes",price:200,cat:"Beauté"}]},
  boutique: {name:"Boutique Medina", city:"Fès · Artisanat", items:[
    {name:"Babouches en cuir",nameAr:"بلغة جلدية",desc:"Fait main",price:180,cat:"Cuir"},
    {name:"Sac en cuir",nameAr:"حقيبة جلدية",desc:"",price:350,cat:"Cuir"},
    {name:"Tapis berbère",nameAr:"زربية",desc:"Laine naturelle",price:1200,cat:"Maison"},
    {name:"Théière en métal argenté",nameAr:"براد",desc:"",price:220,cat:"Maison"}]}
};
document.getElementById("fType").addEventListener("change", e => {
  const tpl = TEMPLATES[e.target.value];
  if (!tpl) return;
  menu.name = tpl.name; menu.city = tpl.city; menu.items = structuredClone(tpl.items);
  cart.clear(); activeCat = "Tout";
  syncBuilder(); renderMenu(); refreshShare(); saveMenuToStorage();
});
