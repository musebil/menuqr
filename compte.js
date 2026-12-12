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
    if (!logged && $("editorCard")) $("editorCard").hidden = true;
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
        "🎉 Commerce créé ! Votre lien permanent : " + publicUrl(slug) +
        " (" + items.length + " article(s)). Imprimez le QR ci-dessous, il ne changera plus.", "ok");
      try { localStorage.removeItem("menuqr.catalogue.v1"); } catch (e) {}
      slugTouched = false;
      $("createForm").reset();
      $("importNote").textContent = "";
      await loadBusinesses();
    } catch (e) {
      if (createdBizId) {
        try { await sb.from("businesses").delete().eq("id", createdBizId).eq("owner_id", currentUser.id); } catch (e2) {}
      }
      showMsg($("createMsg"), frError(e) + " Rien n'a été créé, vous pouvez réessayer avec la même adresse.", "error");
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
          '<button class="btn primary" type="button" data-edit="' + esc(b.id) + '">✏️ Modifier le catalogue</button>' +
          '<button class="btn primary" type="button" data-poster="' + esc(b.id) + '">⬇️ Télécharger l\'affiche QR</button>' +
          '<button class="btn ghost" type="button" data-print="' + esc(b.id) + '">🖨️ Imprimer l\'affiche</button>' +
          '<button class="btn ghost" type="button" data-delete-biz="' + esc(b.id) + '" data-name="' + esc(b.name) + '">🗑️ Supprimer le catalogue</button>' +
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
        if (!confirm("Supprimer définitivement le catalogue « " + name + " » et tous ses articles ? Le lien et le QR ne fonctionneront plus.")) return;
        btn.disabled = true;
        try {
          var del = await sb.from("businesses").delete().eq("id", btn.getAttribute("data-delete-biz")).eq("owner_id", currentUser.id).select("id");
          if (!del.error && !(del.data && del.data.length)) throw new Error("Suppression refusée : catalogue introuvable ou non autorisé.");
          if (del.error) throw del.error;
          showMsg($("createMsg"), "Catalogue « " + name + " » supprimé.", "ok");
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
    var old = btn.textContent; btn.disabled = true; btn.textContent = "Préparation de l'affiche…";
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
        btn.textContent = "Affiche téléchargée ✓";
      } catch (e) { btn.textContent = old; alert("Téléchargement impossible ici, utilisez Imprimer l'affiche."); }
      setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 2500);
    };
    img.onerror = function () { btn.disabled = false; btn.textContent = old; alert("QR introuvable, réessayez dans un instant."); };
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
    if (!w) { alert("Autorisez les fenêtres pop-up pour imprimer l'affiche."); return; }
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
    btn.textContent = "Lien copié ✓";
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
    $("editorTitle").textContent = "Modifier le catalogue — " + biz.name;
    $("edName").value = biz.name || "";
    $("edCity").value = biz.city || "";
    $("edCountry").value = biz.country || "MA";
    $("edCurrency").value = biz.currency || "MAD";
    $("edWhatsapp").value = biz.whatsapp || "";
    $("edSlugNote").textContent = "Adresse du catalogue : " + publicUrl(biz.slug) +
      " — elle ne change pas, pour que votre QR code imprimé reste valable pour toujours.";
    $("editorCard").hidden = false;
    showMsg($("editorMsg"), "Chargement du catalogue…", "info");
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
        itemField("Nom (français) *", "name_fr", i.name_fr, 'maxlength="120"') +
        itemField("Nom (arabe)", "name_ar", i.name_ar, 'maxlength="120" dir="rtl"') +
        '<label class="full">Description (français)<input type="text" data-field="description_fr" maxlength="500" value="' +
          esc(i.description_fr || "") + '"></label>' +
        itemField("Prix *", "price_mad", i.price_mad, 'inputmode="decimal"') +
        itemField("Catégorie", "category", i.category || "Divers", 'maxlength="60"') +
        '<label class="full">URL de la photo<input type="url" data-field="photo_url" maxlength="1000" value="' +
          esc(i.photo_url || "") + '"></label>' +
        '<label class="check"><input type="checkbox" data-field="is_available"' +
          (i.is_available ? " checked" : "") + "> Disponible à la commande</label>" +
        "</div>" +
        '<div class="actions">' +
          '<button class="btn primary" type="button" data-save>Enregistrer</button>' +
          '<button class="btn danger" type="button" data-delete>Supprimer</button>' +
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
    if (!name) { editorError("Le nom français de l'article est obligatoire."); return null; }
    var price = parsePrice(get("price_mad"));
    if (price === null) { editorError("Prix invalide pour « " + name + " » : entrez un nombre, par exemple 15 ou 15,50."); return null; }
    var photo = cleanPhoto(get("photo_url"));
    if (photo === undefined) { editorError("URL de photo invalide pour « " + name + " » : elle doit commencer par http:// ou https://."); return null; }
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
      if (!res.error && !(res.data && res.data.length)) throw new Error("Modification refusée.");
      if (res.error) throw res.error;
      await loadEditorItems();
      editorOk("Article « " + data.name_fr + " » enregistré. Le catalogue public est à jour, le QR ne change pas.");
    } catch (e) {
      editorError(frError(e));
    } finally { btn.disabled = false; }
  }
  async function deleteItem(id, card) {
    var nameEl = card.querySelector('[data-field="name_fr"]');
    var name = nameEl ? nameEl.value.trim() : "cet article";
    if (!window.confirm("Supprimer définitivement « " + name + " » du catalogue ?")) return;
    try {
      var res = await sb.from("items").delete().eq("id", id).select("id");
      if (!res.error && !(res.data && res.data.length)) throw new Error("Suppression refusée.");
      if (res.error) throw res.error;
      await loadEditorItems();
      editorOk("Article « " + name + " » supprimé.");
    } catch (e) {
      editorError(frError(e));
    }
  }
  async function handleAddItem(ev) {
    ev.preventDefault();
    if (!editingCatalogueId) { editorError("Ouvrez d'abord un commerce à modifier."); return; }
    var name = $("addNameFr").value.trim();
    if (!name) { editorError("Donnez un nom français à l'article."); return; }
    var price = parsePrice($("addPrice").value);
    if (price === null) { editorError("Prix invalide : entrez un nombre, par exemple 15 ou 15,50."); return; }
    var photo = cleanPhoto($("addPhoto").value);
    if (photo === undefined) { editorError("URL de photo invalide : elle doit commencer par http:// ou https://."); return; }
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
      editorOk("Article « " + name + " » ajouté au catalogue.");
    } catch (e) {
      editorError(frError(e));
    } finally { $("addItemSubmit").disabled = false; }
  }
  async function handleSaveBusiness(ev) {
    ev.preventDefault();
    if (!editingBiz) return;
    var name = $("edName").value.trim();
    if (!name) { editorError("Donnez un nom à votre commerce."); return; }
    var phoneRaw = $("edWhatsapp").value.trim();
    var phone = phoneRaw ? normalizePhone(phoneRaw, dialOf($("edCountry"))) : "";
    if (phone && !/^\d{8,15}$/.test(phone)) {
      editorError("Numéro WhatsApp invalide : entrez le numéro local (06…) ou international (+indicatif…).");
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
      $("editorTitle").textContent = "Modifier le catalogue — " + name;
      await loadBusinesses();
      editorOk("Commerce enregistré. L'adresse et le QR code restent les mêmes.");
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
