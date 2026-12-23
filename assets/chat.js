/* Gershon.AI chat widget. Talks to /api/chat. Nothing is stored; the conversation lives in this page only. */
(function () {
  "use strict";
  if (window.__gaiChat) return; window.__gaiChat = 1;
  var CALL = "https://www.gershonconsulting.com/calendar", msgs = [], busy = false;
  var css = "#gai,#gai *{box-sizing:border-box;margin:0;padding:0;font-family:'Inter Tight',Helvetica,Arial,sans-serif;letter-spacing:normal}" +
    "#gai{position:fixed;right:24px;bottom:24px;z-index:9999}" +
    "#gai button{font:inherit;cursor:pointer;border:0}" +
    "#gai .o{display:flex;align-items:center;gap:9px;background:#FE1B04;color:#fff;border-radius:999px;padding:14px 20px;font-weight:600;font-size:15px;box-shadow:0 10px 30px rgba(11,15,26,.35)}" +
    "#gai .o:hover{background:#d11200}#gai button:focus-visible,#gai a:focus-visible{outline:3px solid #e6c27a;outline-offset:2px}" +
    "#gai .p{display:none;flex-direction:column;width:380px;height:min(580px,calc(100vh - 48px));background:#fff;color:#1a1a1a;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(11,15,26,.4)}" +
    "#gai.on .p{display:flex}#gai.on .o{display:none}" +
    "#gai .h{display:flex;align-items:center;gap:11px;background:#0b0f1a;color:#fff;padding:13px 14px}" +
    "#gai .h i{width:36px;height:36px;border-radius:50%;background:#fff url(/assets/gershon-ai-icon.png) center/29px no-repeat;flex:none}" +
    "#gai .h b{display:block;font-size:15px;font-weight:600}#gai .h span{font-size:12px;color:#b9bfcc}" +
    "#gai .x{margin-left:auto;background:none;color:#fff;font-size:24px!important;line-height:1;width:40px;height:40px;border-radius:8px}" +
    "#gai .l{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#fafaf7}" +
    "#gai .m{max-width:86%;padding:10px 13px;border-radius:14px;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}" +
    "#gai .a{align-self:flex-start;background:#fff;border:1px solid #e5e5e5}#gai .u{align-self:flex-end;background:#0b0f1a;color:#fff}" +
    "#gai .m a{color:#d11200;font-weight:600}" +
    "#gai .q{display:flex;flex-direction:column;align-items:flex-start;gap:8px}#gai .q button{background:#fff;border:1px solid #d9d9d4;color:#1a1a1a;border-radius:999px;padding:9px 14px;font-size:14px;text-align:left}#gai .q button:hover{border-color:#FE1B04}" +
    "#gai form{display:flex;gap:8px;padding:12px 12px 8px;border-top:1px solid #e5e5e5;background:#fff}" +
    "#gai input{flex:1;min-width:0;font-size:16px;border:1px solid #c9c9c4;border-radius:999px;padding:10px 15px;color:#1a1a1a;background:#fff}#gai input:focus{outline:2px solid #FE1B04;outline-offset:0;border-color:transparent}" +
    "#gai form button{background:#FE1B04;color:#fff;border-radius:999px;padding:0 17px;font-weight:600;font-size:14px}#gai form button:disabled{opacity:.5;cursor:default}" +
    "#gai .n{font-size:12px;color:#666;text-align:center;padding:0 12px 10px;background:#fff}#gai .n a{color:#d11200}" +
    "#gai .t{color:#666}@media(max-width:520px){#gai{right:16px;bottom:16px}#gai.on{inset:0}#gai .p{width:100%;height:100dvh;border-radius:0}}@media print{#gai{display:none}}";
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  var root = el("div"); root.id = "gai";
  var st = el("style"); st.textContent = css; document.head.appendChild(st);
  var open = el("button", "o", "Ask Gershon.AI"); open.type = "button";
  var panel = el("div", "p"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Gershon.AI chat");
  var head = el("div", "h"), ic = el("i"), tt = el("div"), x = el("button", "x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close chat");
  tt.appendChild(el("b", "", "Gershon.AI")); tt.appendChild(el("span", "", "AI assistant")); head.append(ic, tt, x);
  var list = el("div", "l"); list.setAttribute("aria-live", "polite");
  var form = el("form"), inp = el("input"), send = el("button", "", "Send"); inp.maxLength = 600; inp.placeholder = "Type your question"; inp.setAttribute("aria-label", "Your question"); form.append(inp, send);
  var note = el("div", "n", "AI answers can be wrong. "), nl = el("a", "", "Talk to our team"); nl.href = CALL; nl.target = "_blank"; nl.rel = "noopener"; note.appendChild(nl);
  panel.append(head, list, form, note); root.append(open, panel);

  // Text only, then links, and only to Gershon's own sites.
  var OK = /(^|\.)(gershon\.ai|gershonconsulting\.com|gershoncrm\.com|linalysis\.net|nexashare\.com|puentelatin\.com|americanabroad\.net|americaninfrance\.fr|uslaunchhub\.com|nichebulletin\.com)$/i;
  function fill(e, text) {
    text.replace(/\*\*/g, "").split(/(https?:\/\/[^\s<>"')\]]+)/).forEach(function (s, i) {
      if (i % 2) {
        var tail = (s.match(/[.,;:!?]+$/) || [""])[0], u = tail ? s.slice(0, -tail.length) : s, h = "";
        try { h = new URL(u).hostname; } catch (_) {}
        if (OK.test(h)) {
          var a = el("a", "", u === CALL ? "Book a call" : u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")); a.href = u; a.target = "_blank"; a.rel = "noopener";
          e.append(a, tail); return;
        }
      }
      if (s) e.append(s);
    });
  }
  function add(role, text) { var e = el("div", "m " + (role === "user" ? "u" : "a")); fill(e, text); list.appendChild(e); list.scrollTop = list.scrollHeight; return e; }
  var ERR = { rate: "You've asked a lot of questions in a short time. Please try again in a few minutes, or book a call: " + CALL };
  function ask(q) {
    q = q.trim(); if (!q || busy) return;
    var sug = list.querySelector(".q"); if (sug) sug.remove();
    busy = true; send.disabled = true; inp.value = ""; add("user", q); msgs.push({ role: "user", content: q });
    var wait = add("assistant", "Thinking…"); wait.classList.add("t");
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 45000);
    fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: msgs.slice(-10) }), signal: ctl.signal })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d.reply) throw d.error; wait.remove(); msgs.push({ role: "assistant", content: d.reply }); add("assistant", d.reply); })
      .catch(function (e) { wait.remove(); msgs.pop(); add("assistant", ERR[e] || "I couldn't answer just now. Please try again, or book a call with our team: " + CALL); if (!inp.value) inp.value = q; })
      .finally(function () { clearTimeout(timer); busy = false; send.disabled = false; });
  }
  function show() {
    root.classList.add("on");
    if (!list.childNodes.length) {
      add("assistant", "Hi, I'm Gershon.AI's assistant. Ask me about entering the U.S. market, our AI agents or our apps.");
      var q = el("div", "q");
      ["What does Gershon.AI do?", "Which agent should I start with?", "How do I get early access?"].forEach(function (s) { var b = el("button", "", s); b.type = "button"; b.onclick = function () { ask(s); inp.focus(); }; q.appendChild(b); });
      list.appendChild(q);
    }
    inp.focus();
  }
  function hide() { root.classList.remove("on"); open.focus(); }
  open.onclick = show; x.onclick = hide;
  form.onsubmit = function (e) { e.preventDefault(); ask(inp.value); };
  root.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("on")) hide(); });
  // The button only appears when the AI is switched on, so visitors never meet a dead chat.
  fetch("/api/chat").then(function (r) { return r.json(); }).then(function (d) { if (d.ready) document.body.appendChild(root); }).catch(function () {});
})();
