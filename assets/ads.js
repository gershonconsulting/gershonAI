/* Gershon shared ads script: OpenAI Ads (ChatGPT Ads) pixel, consent banner for Europe, "Book a call" event.
   Used by every Gershon site: <script src="https://gershon.ai/assets/ads.js" async></script>
   - Outside Europe: the pixel loads at once. In the EU/EEA, UK and Switzerland, or if the country is unknown: only after "Accept".
   - Other trackers wait for the same choice when written as <script type="text/plain" data-consent src="...">.
   - A click on a booking link sends "appointment_scheduled", once per visit. It is a click, not a confirmed booking.
   - Sites can reopen the banner with window.gershonAds.settings(). Add ?pixel_debug to a URL to log the pixel in the console. */
(function (w, d) {
  "use strict";
  if (w.gershonAds) return;
  var PIXEL = "NWQSWa7CybPMgHJZXf5xBg", KEY = "gershon_consent", DAYS = 180, on = false, europe = false, bar = null;
  var BOOK = /^https?:\/\/(www\.)?(gershonconsulting\.com|gershon\.ai)\/calendar\/?([?#]|$)|^https?:\/\/calendar\.app\.google\/|^https?:\/\/calendar\.google\.com\/calendar\/(u\/\d+\/)?appointments\//i;
  var T = {
    en: ["We use cookies to measure our advertising and website visits. They stay off unless you accept.", "Accept", "Decline", "Cookie settings", "Privacy policy"],
    fr: ["Nous utilisons des cookies pour mesurer notre publicit\u00e9 et les visites du site. Ils restent d\u00e9sactiv\u00e9s sauf si vous acceptez.", "Accepter", "Refuser", "Param\u00e8tres des cookies", "Politique de confidentialit\u00e9"],
    de: ["Wir verwenden Cookies, um unsere Werbung und Website-Besuche zu messen. Sie bleiben aus, solange Sie nicht zustimmen.", "Akzeptieren", "Ablehnen", "Cookie-Einstellungen", "Datenschutzerkl\u00e4rung"],
    es: ["Usamos cookies para medir nuestra publicidad y las visitas al sitio. Permanecen desactivadas salvo que las acepte.", "Aceptar", "Rechazar", "Configuraci\u00f3n de cookies", "Pol\u00edtica de privacidad"],
    it: ["Usiamo i cookie per misurare la pubblicit\u00e0 e le visite al sito. Restano disattivati se non accetta.", "Accetta", "Rifiuta", "Impostazioni cookie", "Informativa sulla privacy"],
    pt: ["Usamos cookies para medir a nossa publicidade e as visitas ao site. Ficam desativados a menos que aceite.", "Aceitar", "Recusar", "Defini\u00e7\u00f5es de cookies", "Pol\u00edtica de privacidade"]
  };
  function words() { var l = (d.documentElement.lang || "en").slice(0, 2).toLowerCase(); return T[l] || T.en; }
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && Date.now() - v.t < DAYS * 864e5 ? v.c : null; } catch (e) { return null; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {} }

  function start() {
    if (on) return; on = true;
    !function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(w,d,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
    w.oaiq("consent", true);
    w.oaiq("init", { pixelId: PIXEL, debug: /[?&]pixel_debug\b/.test(location.search) });
    ready(function () {
      [].forEach.call(d.querySelectorAll('script[type="text/plain"][data-consent]'), function (o) {
        var n = d.createElement("script");
        [].forEach.call(o.attributes, function (a) { if (a.name !== "type" && a.name !== "data-consent") n.setAttribute(a.name, a.value); });
        if (!o.src && !o.getAttribute("src")) n.text = o.text;
        o.parentNode.replaceChild(n, o);
      });
    });
  }
  function choose(c) {
    var was = on; save(c); hide();
    if (c) return start();
    if (was) { w.oaiq("consent", false); location.reload(); }
  }
  function hide() { if (bar) { bar.remove(); bar = null; } }
  function ready(f) { d.readyState === "loading" ? d.addEventListener("DOMContentLoaded", f) : f(); }
  function el(t, css, txt) { var e = d.createElement(t); e.style.cssText = css; if (txt) e.textContent = txt; return e; }
  function show() {
    if (bar) return; var t = words(), F = "font:400 14px/1.45 system-ui,-apple-system,'Segoe UI',Arial,sans-serif;";
    bar = el("div", "all:initial;position:fixed;left:16px;bottom:16px;z-index:2147483000;box-sizing:border-box;width:380px;max-width:calc(100vw - 32px);padding:16px;background:#fff;color:#1b2430;border:1px solid #d5dae1;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.18);" + F);
    bar.setAttribute("role", "region"); bar.setAttribute("aria-label", t[3]);
    var p = el("p", "all:unset;display:block;margin:0 0 12px;color:#1b2430;" + F, t[0] + " ");
    var a = el("a", "color:#1b2430;text-decoration:underline;" + F, t[4]); a.href = "https://www.gershonconsulting.com/privacy-policy/"; a.target = "_blank"; a.rel = "noopener"; p.appendChild(a); bar.appendChild(p);
    var r = el("div", "display:flex;gap:8px");
    [[t[2], 0], [t[1], 1]].forEach(function (b) {
      var x = el("button", "all:unset;box-sizing:border-box;flex:1;min-height:44px;padding:10px 12px;text-align:center;cursor:pointer;border:1px solid #1b2430;border-radius:8px;background:#fff;color:#1b2430;" + F + "font-weight:600", b[0]);
      x.type = "button"; x.onfocus = function () { x.style.outline = "3px solid #7aa7ff"; }; x.onblur = function () { x.style.outline = ""; };
      x.onclick = function () { choose(b[1]); }; r.appendChild(x);
    });
    bar.appendChild(r); d.body.appendChild(bar);
  }
  // Visitors in Europe can change their mind from a small link at the bottom of the page.
  function settingsLink() {
    var f = d.querySelectorAll("footer"), box = f.length ? f[f.length - 1] : d.body;
    var b = el("button", "all:unset;display:block;box-sizing:border-box;padding:10px 16px;margin:0 auto;cursor:pointer;color:inherit;text-decoration:underline;font:400 13px/1.4 system-ui,-apple-system,'Segoe UI',Arial,sans-serif", words()[3]);
    b.type = "button"; b.onclick = show; box.appendChild(b);
  }
  function decide(eu) {
    europe = eu; var c = read();
    if (eu) ready(settingsLink);
    if (c === 0 || (c === null && navigator.globalPrivacyControl)) return;
    if (c === 1 || !eu) return start();
    ready(show);
  }
  function region() {
    var z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if (/^Europe\/(?!Moscow|Istanbul|Minsk|Samara|Volgograd|Saratov|Astrakhan|Ulyanovsk|Kirov)|^Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)|^(Asia|Europe)\/(Nicosia|Famagusta)/.test(z)) return decide(true);
    var done = false, end = function (eu) { if (!done) { done = true; decide(eu); } };
    setTimeout(function () { end(true); }, 4000);
    try { fetch("https://gershon.ai/api/region").then(function (r) { return r.json(); }).then(function (j) { end(j.consent !== false); }, function () { end(true); }); } catch (e) { end(true); }
  }
  d.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a || !on || !w.oaiq || !BOOK.test(a.href)) return;
    try { if (sessionStorage.getItem("gershon_booked")) return; sessionStorage.setItem("gershon_booked", "1"); } catch (x) {}
    w.oaiq("measure", "appointment_scheduled", { type: "customer_action" });
  }, true);
  w.gershonAds = { settings: show, status: function () { return { europe: europe, choice: read(), pixel: on }; } };
  region();
})(window, document);
