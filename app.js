"use strict";

const I18N = {
  fr: {
    navDemo:"Démo", navBuilder:"Créer mon menu", eyebrow:"Pour les restaurants du Maroc",
    heroTitle:"Votre menu en QR code, vos commandes sur WhatsApp.",
    heroLead:"Un menu beau et rapide en français et en arabe. Le client scanne, choisit ses plats, et commande directement sur votre WhatsApp. Sans application à installer.",
    ctaCreate:"Créer mon menu gratuitement", ctaDemo:"Voir la démo",
    tick1:"Français + arabe", tick2:"Prix en dirhams", tick3:"Commande WhatsApp",
    open:"Ouvert", itemsWord:"article(s)", order:"Commander sur WhatsApp",
    builderTitle:"Créez votre menu en 2 minutes",
    builderLead:"Remplissez, ajoutez vos plats, puis partagez le lien ou imprimez le QR code pour vos tables.",
    fName:"Nom du restaurant", fCity:"Ville et spécialité", fPhone:"Numéro WhatsApp (format international)",
    fDish:"Ajouter un plat", addDish:"+ Ajouter ce plat", generate:"Générer mon lien et mon QR code",
    shareTitle:"Votre QR code", copy:"Copier le lien",
    shareNote:"Imprimez ce QR code et posez-le sur vos tables. Le lien contient votre menu : aucun compte nécessaire pour cette première version.",
    footer:"Fait au Maroc, pour les restaurants du Maroc.", all:"Tout", copied:"Lien copié !",
    hello:"Bonjour", iOrder:"je voudrais commander :", total:"Total"
  },
  ar: {
    navDemo:"تجربة", navBuilder:"أنشئ قائمتي", eyebrow:"لمطاعم المغرب",
    heroTitle:"قائمتك برمز QR، وطلباتك على واتساب.",
    heroLead:"قائمة جميلة وسريعة بالفرنسية والعربية. الزبون يمسح الرمز، يختار أطباقه، ويطلب مباشرة على واتساب. بدون تطبيق.",
    ctaCreate:"أنشئ قائمتي مجاناً", ctaDemo:"شاهد التجربة",
    tick1:"فرنسية + عربية", tick2:"الأثمنة بالدرهم", tick3:"طلب عبر واتساب",
    open:"مفتوح", itemsWord:"عنصر", order:"اطلب على واتساب",
    builderTitle:"أنشئ قائمتك في دقيقتين",
    builderLead:"املأ المعلومات، أضف أطباقك، ثم شارك الرابط أو اطبع رمز QR لطاولاتك.",
    fName:"اسم المطعم", fCity:"المدينة والتخصص", fPhone:"رقم واتساب (بالصيغة الدولية)",
    fDish:"أضف طبقاً", addDish:"+ أضف هذا الطبق", generate:"أنشئ الرابط ورمز QR",
    shareTitle:"رمز QR الخاص بك", copy:"انسخ الرابط",
    shareNote:"اطبع هذا الرمز وضعه على طاولاتك. الرابط يحتوي على قائمتك: لا حساب ضروري في هذه النسخة الأولى.",
    footer:"صنع في المغرب، لمطاعم المغرب.", all:"الكل", copied:"تم نسخ الرابط!",
    hello:"السلام عليكم", iOrder:"أريد أن أطلب:", total:"المجموع"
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

let lang = "fr";
let menu = loadMenuFromHash() || structuredClone(DEFAULT_MENU);
let activeCat = "Tout";
const cart = new Map();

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

function renderTexts() {
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.getElementById("langToggle").textContent = lang === "fr" ? "العربية" : "Français";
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
    b.textContent = cat === "Tout" ? t("all") : cat;
    b.onclick = () => { activeCat = cat; renderMenu(); };
    catsEl.appendChild(b);
  });
  const itemsEl = document.getElementById("items");
  itemsEl.innerHTML = "";
  menu.items
    .filter(i => activeCat === "Tout" || i.cat === activeCat)
    .forEach(item => {
      const row = document.createElement("div");
      row.className = "item";
      const label = lang === "ar" && item.nameAr ? item.nameAr : item.name;
      row.innerHTML = `<div><h3></h3><p></p></div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="price">${item.price} MAD</span>
          <button class="add" aria-label="+">+</button>
        </div>`;
      row.querySelector("h3").textContent = label;
      row.querySelector("p").textContent = item.desc || "";
      row.querySelector(".add").onclick = () => {
        cart.set(item.name, (cart.get(item.name) || 0) + 1);
        renderCart();
      };
      itemsEl.appendChild(row);
    });
  renderCart();
}

function renderCart() {
  let count = 0, total = 0;
  const lines = [];
  cart.forEach((qty, name) => {
    const item = menu.items.find(i => i.name === name);
    if (!item) return;
    count += qty;
    total += qty * item.price;
    lines.push(`${qty} × ${lang === "ar" && item.nameAr ? item.nameAr : item.name} — ${qty * item.price} MAD`);
  });
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = total + " MAD";
  const msg = `${t("hello")} ${menu.name}, ${t("iOrder")}\n${lines.join("\n")}\n${t("total")} : ${total} MAD`;
  document.getElementById("whatsappBtn").href =
    `https://wa.me/${menu.phone}?text=${encodeURIComponent(msg)}`;
}

function refreshShare() {
  const link = location.origin + location.pathname + "#m=" + encodeMenu(menu);
  document.getElementById("shareLink").value = link;
  document.getElementById("qrImg").src =
    "https://api.qrserver.com/v1/create-qr-code/?size=440x440&margin=10&data=" + encodeURIComponent(link);
}

function syncBuilder() {
  document.getElementById("fName").value = menu.name;
  document.getElementById("fCity").value = menu.city;
  document.getElementById("fPhone").value = menu.phone;
}

document.getElementById("langToggle").onclick = () => {
  lang = lang === "fr" ? "ar" : "fr";
  renderTexts(); renderMenu();
};

document.getElementById("addDish").onclick = () => {
  const name = document.getElementById("dishName").value.trim();
  const price = Number(document.getElementById("dishPrice").value);
  if (!name || !price) return;
  menu.items.push({
    name,
    nameAr: document.getElementById("dishNameAr").value.trim(),
    desc: "",
    price,
    cat: document.getElementById("dishCat").value
  });
  document.getElementById("dishName").value = "";
  document.getElementById("dishNameAr").value = "";
  document.getElementById("dishPrice").value = "";
  activeCat = "Tout";
  renderMenu(); refreshShare();
};

document.getElementById("builderForm").addEventListener("submit", e => {
  e.preventDefault();
  menu.name = document.getElementById("fName").value.trim() || menu.name;
  menu.city = document.getElementById("fCity").value.trim();
  menu.phone = document.getElementById("fPhone").value.replace(/\D/g, "") || menu.phone;
  renderMenu(); refreshShare();
  document.getElementById("demo").scrollIntoView({behavior:"smooth"});
});

document.getElementById("copyLink").onclick = async () => {
  await navigator.clipboard.writeText(document.getElementById("shareLink").value);
  document.getElementById("copyLink").textContent = t("copied");
};

renderTexts();
syncBuilder();
renderMenu();
refreshShare();
