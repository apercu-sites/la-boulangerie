/* Mesure d'audience (Google Analytics 4) avec consentement.
   Rien n'est chargé ni enregistré tant que le visiteur n'a pas cliqué sur « Accepter ».
   Renseigner GA_ID (ex. "G-ABC123DEF4") pour activer ; vide = aucune mesure, aucune bannière. */
(function () {
  var GA_ID = "G-6RYY8FJCE5";
  if (!GA_ID) return;

  var KEY = "lb-consent", SIX_MOIS = 1000 * 60 * 60 * 24 * 180;
  var banner = null;

  function lire() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && Date.now() - v.t < SIX_MOIS) return v.c;
    } catch (e) {}
    return null;
  }
  function ecrire(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  var charge = false;
  function chargerGA() {
    if (charge) return; charge = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", GA_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || !window.gtag) return;
      var h = a.getAttribute("href") || "";
      if (h.indexOf("tel:") === 0) gtag("event", "appel_telephone");
      else if (h.indexOf("maps/dir") > -1 || h.indexOf("maps/search") > -1) gtag("event", "itineraire");
    });
  }

  function fermer() { if (banner) { banner.remove(); banner = null; } }
  function choisir(c) {
    ecrire(c);
    if (c === "granted") chargerGA();
    fermer();
  }
  function afficher() {
    if (banner) return;
    banner = document.createElement("div");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Mesure d'audience");
    banner.innerHTML =
      '<p>Nous mesurons le nombre de visites (Google Analytics) pour améliorer le site. ' +
      'Aucun cookie n\'est déposé sans votre accord. <a href="mentions-legales.html#cookies">En savoir plus</a></p>' +
      '<div class="cookie-banner__btns">' +
      '<button type="button" class="cookie-btn" data-c="denied">Refuser</button>' +
      '<button type="button" class="cookie-btn" data-c="granted">Accepter</button></div>';
    banner.addEventListener("click", function (e) {
      var c = e.target.getAttribute && e.target.getAttribute("data-c");
      if (c) choisir(c);
    });
    document.body.appendChild(banner);
  }

  var etat = lire();
  if (etat === "granted") chargerGA();
  else if (etat === null) afficher();

  var gerer = document.querySelector("[data-cookies]");
  if (gerer) { gerer.hidden = false; gerer.addEventListener("click", afficher); }
})();
