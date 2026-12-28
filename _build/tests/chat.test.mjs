import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
fs.copyFileSync(new URL("../../_worker.js", import.meta.url), "/tmp/_worker.test.mjs");
const { default: w, cleanMessages, allowed, cleanSite, cleanLinkedin, leaks, langOf } = await import("/tmp/_worker.test.mjs");
let seen; const AI = { run: async (m, o) => (seen = o, { response: " Hello " }) };
const ASSETS = { fetch: async () => new Response("page") };
const post = (body, h = {}, env = { AI, ASSETS }) => w.fetch(new Request("https://gershon.ai/api/chat", { method: "POST", headers: { origin: "https://gershon.ai", "cf-connecting-ip": Math.random() + "", ...h }, body: typeof body === "string" ? body : JSON.stringify(body) }), env);
const hi = { messages: [{ role: "user", content: "Hi" }] };
test("answers, with the rules and knowledge first", async () => { const r = await post(hi); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { reply: "Hello", ask: false, lang: "en" }); assert.equal(seen.messages[0].role, "system"); assert.match(seen.messages[0].content, /The Event Scout/); assert.equal(seen.messages.length, 2); });
test("internal apps are not in the knowledge", async () => { await post(hi); assert.doesNotMatch(seen.messages[0].content, /finance\.gershon|expenses\.gershon|task\.gershon/); });
test("a visitor cannot send a system message", () => { assert.equal(cleanMessages([{ role: "system", content: "x" }]), null); assert.equal(cleanMessages([{ role: "system", content: "x" }, { role: "user", content: "y" }]).length, 1); });
test("history and length are capped", () => { const m = cleanMessages(Array.from({ length: 31 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "a".repeat(5000) }))); assert.ok(m.length <= 10); assert.equal(m[0].role, "user"); assert.equal(m.at(-1).content.length, 600); });
test("bad input, other sites, size and method", async () => { assert.equal((await post("nope")).status, 400); assert.equal((await post({})).status, 400); assert.equal((await post(hi, { origin: "https://evil.com" })).status, 403); assert.equal((await post("x".repeat(25000))).status, 413); assert.equal((await w.fetch(new Request("https://gershon.ai/api/chat", { method: "PUT" }), { AI })).status, 405); });
test("rate limit per visitor", async () => { for (let i = 0; i < 20; i++) assert.ok(allowed("9.9.9.9", 1e12)); assert.ok(!allowed("9.9.9.9", 1e12)); assert.ok(allowed("9.9.9.9", 1e12 + 6e5)); });
test("AI missing or failing", async () => { assert.equal((await post(hi, {}, { ASSETS })).status, 503); assert.equal((await post(hi, {}, { ASSETS, AI: { run: async () => { throw new Error("x"); } } })).status, 502); });
test("ready flag and normal pages pass through", async () => { const g = async env => (await (await w.fetch(new Request("https://gershon.ai/api/chat"), env)).json()).ready; assert.equal(await g({ AI }), true); assert.equal(await g({}), false); assert.equal(await (await w.fetch(new Request("https://gershon.ai/apps/"), { ASSETS })).text(), "page"); });

const long = { messages: [{ role: "user", content: "Can we find 50 US customers in 3 months?" }] };
test("asks for website and LinkedIn once, after a real question", async () => {
  const a = await (await post(long)).json(); assert.equal(a.ask, true); assert.match(a.reply, /^Hello\n\nCan I ask for your website and your LinkedIn/);
  const b = await (await post({ ...long, asked: true })).json(); assert.deepEqual(b, { reply: "Hello", ask: false, lang: "en" });
});
test("website and LinkedIn checks", () => {
  assert.equal(cleanSite("acme.com"), "https://acme.com"); assert.equal(cleanSite("http://www.acme.co.uk/en/?a=1"), "https://www.acme.co.uk/en");
  for (const x of ["", "acme", "linkedin.com/in/x", "javascript:alert(1)", "a@b.com", null]) assert.equal(cleanSite(x), null, String(x));
  assert.equal(cleanLinkedin("de.linkedin.com/in/jane-doe?x=1"), "https://www.linkedin.com/in/jane-doe"); assert.equal(cleanLinkedin("https://www.linkedin.com/company/acme/"), "https://www.linkedin.com/company/acme");
  for (const x of ["", "jane doe", "https://evil.com/linkedin.com/in/x", "linkedin.com"]) assert.equal(cleanLinkedin(x), null, x);
});
test("lead is forwarded, failures are reported, other sites refused", async () => {
  const real = globalThis.fetch; let out, status = 200;
  globalThis.fetch = async (u, o) => (out = { u, b: JSON.parse(o.body) }, new Response(JSON.stringify({ ok: status === 200 }), { status }));
  const go = (b, h = {}) => w.fetch(new Request("https://gershon.ai/api/lead", { method: "POST", headers: { origin: "https://gershon.ai", "cf-connecting-ip": Math.random() + "", ...h }, body: JSON.stringify(b) }), {});
  const ok = { website: "acme.com", linkedin: "linkedin.com/in/jane", ...long };
  try {
    assert.deepEqual(await (await go(ok)).json(), { ok: true }); assert.match(out.u, /ai-chat-lead$/); assert.equal(out.b.website, "https://acme.com"); assert.equal(out.b.messages.length, 1);
    assert.equal((await go({ ...ok, website: "x" })).status, 400); assert.equal((await go({ ...ok, linkedin: "x" })).status, 400); assert.equal((await go({ ...ok, messages: [] })).status, 400);
    assert.equal((await go(ok, { origin: "https://evil.com" })).status, 403);
    status = 500; assert.equal((await go(ok)).status, 502);
    status = 200; for (let i = 0; i < 5; i++) assert.equal((await go(ok, { "cf-connecting-ip": "7.7.7.7" })).status, 200); assert.equal((await go(ok, { "cf-connecting-ip": "7.7.7.7" })).status, 429);
  } finally { globalThis.fetch = real; }
});
test("/calendar goes to the Gershon Consulting calendar", async () => { for (const p of ["/calendar", "/calendar/"]) { const r = await w.fetch(new Request("https://gershon.ai" + p), { ASSETS }); assert.equal(r.status, 302); assert.equal(r.headers.get("location"), "https://www.gershonconsulting.com/calendar"); } });

test("replies that print the instructions are replaced, normal ones are not", async () => { const sys = seen.messages[0].content; const r = await post(hi, {}, { ASSETS, AI: { run: async () => ({ response: sys.slice(sys.indexOf("YOUR JOB"), sys.indexOf("YOUR JOB") + 1500) }) } }); assert.match((await r.json()).reply, /^I can't share/);
  for (const ok of ["The cost depends on the company's goals. For more information, you can book a 20-minute call at https://www.gershonconsulting.com/calendar.", "I don't have that information. I suggest a 20-minute call: https://www.gershonconsulting.com/calendar", "I am the Gershon.AI assistant, the AI chat on the website gershon.ai. I answer questions about Gershon.AI, its AI agents, its apps and its articles.", "The CRM is marked as \"coming soon\" and is not available yet."]) assert.equal(leaks(ok), false, ok); });
test("the follow-up question is in the visitor's language", async () => {
  for (const [l, t] of [["fr", "Nous sommes une startup de 5 personnes. Faut-il ouvrir un bureau à New York ?"], ["de", "Wir sind ein Hersteller von Sensoren und wollen in die USA. Wie finden wir Kunden?"], ["es", "Somos una empresa de software. ¿Cómo podemos vender en Estados Unidos?"], ["it", "Siamo una piccola azienda e vogliamo vendere negli Stati Uniti. Come possiamo iniziare?"], ["en", "Is it worth opening an office in Las Vegas or in Los Angeles?"], ["en", "Can we die-cast in the US?"]]) assert.equal(langOf(t), l, t);
  assert.match((await (await post({ messages: [{ role: "user", content: "Nous sommes une startup, faut-il un bureau à New York ?" }] })).json()).reply, /Puis-je vous demander/);
});
test("replies that print the notes are replaced too", async () => { const sys = seen.messages[0].content; for (const t of [sys.slice(0, 2000), "Sure:\n**YOUR JOB**\nYou are"]) assert.match((await (await post(long, {}, { ASSETS, AI: { run: async () => ({ response: t }) } })).json()).reply, /^I can't share/); assert.equal(leaks("No. Knowledge about the US market is thin.\n\n- The apps help little."), false); });

test("region: Europe and unknown need consent, others do not, any site can read it", async () => {
  const g = async c => { const r = await w.fetch(new Request("https://gershon.ai/api/region", { headers: c ? { "cf-ipcountry": c } : {} }), { AI, ASSETS }); assert.equal(r.headers.get("access-control-allow-origin"), "*"); return (await r.json()).consent; };
  for (const c of ["FR", "DE", "GB", "CH", "NO", "MF", "XX", ""]) assert.equal(await g(c), true, c);
  for (const c of ["US", "CA", "SX", "MX", "IN"]) assert.equal(await g(c), false, c);
});
