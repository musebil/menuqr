// MenuQR — page compte commerçant : auth Supabase, création de commerce,
// import du catalogue local, liste avec QR permanent.
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var cfg = window.MENUQR_SUPABASE || {};
  var sb = null;
  var currentUser = null;
  var authMode = "login"; // "login" | "signup"
  var slugTouched = false;
  var slugCheckTimer = null;
  var RESERVED = ["admin", "api", "r", "login", "signup", "menuqr", "www", "app", "compte"];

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
    if (/already registered|already exists/i.test(m))
      return "Un compte existe déjà avec cet email. Connectez-vous plutôt.";
    if (/invalid login credentials/i.test(m))
      return "Email ou mot de passe incorrect.";
    if (/email not confirmed/i.test(m))
      return "Votre email n'est pas encore confirmé : ouvrez le lien reçu par email, puis connectez-vous.";
    if (/password.*(at least|6)/i.test(m))
      return "Le mot de passe doit contenir au moins 6 caractères.";
    if (/rate limit|too many/i.test(m))
      return "Trop de tentatives. Attendez quelques minutes puis réessayez.";
    if (/duplicate key|unique/i.test(m))
      return "Cette adresse est déjà prise par un autre commerce. Choisissez-en une autre.";
    if (/failed to fetch|network/i.test(m))
      return "Connexion au serveur impossible. Vérifiez votre internet puis réessayez.";
    return m || "Une erreur est survenue. Réessayez.";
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
    $("authCard").hidden = logged;
    $("sessionCard").hidden = !logged;
    $("createCard").hidden = !logged;
    $("listCard").hidden = !logged;
    if (logged) $("sessionEmail").textContent = currentUser.email || "";
  }
  function prefillFromLocal() {
    var local = localCatalogue();
    if (local) {
      if (!$("bizName").value && local.name) $("bizName").value = local.name;
      if (!$("bizCity").value && local.city) $("bizCity").value = local.city;
      if (!$("bizWhatsapp").value && local.phone) $("bizWhatsapp").value = local.phone;
      if (!slugTouched && local.name) $("bizSlug").value = slugify(local.name);
      $("importNote").textContent = "Bonne nouvelle : vos " + local.items.length +
        " article(s) créés sans compte seront importés automatiquement dans votre commerce.";
    } else {
      $("importNote").textContent =
        "Deux articles d'exemple seront créés pour démarrer ; vous les modifierez ensuite.";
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
    $("authTitle").textContent = mode === "login" ? "Connexion" : "Créer un compte";
    $("authSubmit").textContent = mode === "login" ? "Se connecter" : "Créer mon compte";
    $("authPassword").setAttribute("autocomplete",
      mode === "login" ? "current-password" : "new-password");
    showMsg($("authMsg"), "");
  }
  async function handleAuth(ev) {
    ev.preventDefault();
    var email = $("authEmail").value.trim();
    var password = $("authPassword").value;
    if (!email || password.length < 6) {
      showMsg($("authMsg"), "Entrez un email valide et un mot de passe de 6 caractères minimum.", "error");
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
          showMsg($("authMsg"), "Un compte existe déjà avec cet email. Connectez-vous plutôt.", "error");
        } else if (!up.data.session) {
          showMsg($("authMsg"),
            "Compte créé ! Confirmez votre adresse via le lien envoyé à " + email +
            ", puis revenez vous connecter ici.", "ok");
          setAuthModeKeepMsg();
        } else {
          showMsg($("authMsg"), "Bienvenue ! Votre compte est créé.", "ok");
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

  // ---------- slug ----------
  function updateSlugPreview() {
    var slug = $("bizSlug").value.trim();
    $("slugPreview").textContent = "r.html?" + (slug || "votre-commerce");
  }
  async function checkSlug() {
    var slug = $("bizSlug").value.trim();
    var state = $("slugState");
    updateSlugPreview();
    if (!slug) { state.textContent = ""; state.className = "slug-state"; return null; }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length < 3 || slug.length > 60) {
      state.textContent = "✗ 3 à 60 caractères : minuscules, chiffres et tirets.";
      state.className = "slug-state taken"; return false;
    }
    if (RESERVED.indexOf(slug) !== -1) {
      state.textContent = "✗ Cette adresse est réservée, choisissez-en une autre.";
      state.className = "slug-state taken"; return false;
    }
    if (!sb) return null;
    var res = await sb.from("businesses").select("slug").eq("slug", slug).maybeSingle();
    if (res.error) { state.textContent = ""; return null; }
    if (res.data) {
      state.textContent = "✗ Déjà prise — essayez par exemple « " + slug + "-ma ».";
      state.className = "slug-state taken"; return false;
    }
    state.textContent = "✓ Adresse disponible.";
    state.className = "slug-state free"; return true;
  }

  // ---------- création du commerce ----------
  async function handleCreate(ev) {
    ev.preventDefault();
    var name = $("bizName").value.trim();
    var slug = $("bizSlug").value.trim();
    var phoneRaw = $("bizWhatsapp").value.trim();
    var phone = phoneRaw ? normalizePhone(phoneRaw, countryDial()) : "";
    if (!name) { showMsg($("createMsg"), "Donnez un nom à votre commerce.", "error"); return; }
    if (phone && !/^\d{8,15}$/.test(phone)) {
      showMsg($("createMsg"),
        "Numéro WhatsApp invalide : entrez le numéro local (06…) ou international (+indicatif…).",
        "error");
      return;
    }
    var free = await checkSlug();
    if (free === false) {
      showMsg($("createMsg"), "Vérifiez l'adresse du catalogue ci-dessus.", "error"); return;
    }
    $("createSubmit").disabled = true;
    showMsg($("createMsg"), "Création en cours…", "info");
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
        "🎉 Commerce créé ! Votre lien permanent : " + publicUrl(slug) +
        " (" + items.length + " article(s)). Imprimez le QR ci-dessous, il ne changera plus.", "ok");
      slugTouched = false;
      $("createForm").reset();
      $("importNote").textContent = "";
      await loadBusinesses();
    } catch (e) {
      showMsg($("createMsg"), frError(e), "error");
    } finally {
      $("createSubmit").disabled = false;
    }
  }

  // ---------- liste des commerces ----------
  async function loadBusinesses() {
    var res = await sb.from("businesses")
      .select("id,name,slug,type,city,country,currency,status,plan,created_at")
      .eq("owner_id", currentUser.id)
      .order("created_at", { ascending: false });
    if (res.error) throw res.error;
    var list = res.data || [];
    $("listEmpty").hidden = list.length > 0;
    $("bizList").innerHTML = list.map(function (b) {
      var url = publicUrl(b.slug);
      var active = b.status === "actif";
      return '<article class="biz">' +
        "<h3>" + esc(b.name) + "</h3>" +
        '<span class="badge' + (active ? "" : " off") + '">' +
          (active ? "En ligne" : "Désactivé") + " · " + esc(b.plan || "gratuit") + "</span>" +
        '<span class="help">' + esc([b.city, b.country, b.currency].filter(Boolean).join(" · ")) + "</span>" +
        '<img class="qr" alt="QR code de ' + esc(b.name) + '" src="' + esc(qrUrl(url)) + '">' +
        '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url) + "</a>" +
        '<div class="actions">' +
          '<button class="btn ghost" type="button" data-copy="' + esc(url) + '">Copier le lien</button>' +
          '<a class="btn primary" href="' + esc(url) + '" target="_blank" rel="noopener">Voir le catalogue</a>' +
        "</div></article>";
    }).join("");
    Array.prototype.forEach.call($("bizList").querySelectorAll("[data-copy]"), function (btn) {
      btn.addEventListener("click", function () { copyText(btn.getAttribute("data-copy"), btn); });
    });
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
    btn.textContent = "Lien copié ✓";
    setTimeout(function () { btn.textContent = old; }, 2000);
  }

  // ---------- démarrage ----------
  function init() {
    if (!cfg.url || !cfg.publishableKey || !window.supabase) {
      showMsg($("globalMsg"),
        "Configuration manquante : impossible de joindre le service de comptes pour le moment.", "error");
      return;
    }
    sb = window.supabase.createClient(cfg.url, cfg.publishableKey);

    $("tabLogin").addEventListener("click", function () { setAuthMode("login"); });
    $("tabSignup").addEventListener("click", function () { setAuthMode("signup"); });
    $("authForm").addEventListener("submit", handleAuth);
    $("logoutBtn").addEventListener("click", async function () {
      await sb.auth.signOut();
    });
    $("createForm").addEventListener("submit", handleCreate);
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

    sb.auth.onAuthStateChange(function (_event, session) {
      if (session && session.user) {
        if (!currentUser || currentUser.id !== session.user.id) onLoggedIn(session.user);
      } else {
        currentUser = null;
        renderSession();
      }
    });
    sb.auth.getSession().then(function (res) {
      var session = res.data && res.data.session;
      if (session && session.user) onLoggedIn(session.user);
      else renderSession();
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
