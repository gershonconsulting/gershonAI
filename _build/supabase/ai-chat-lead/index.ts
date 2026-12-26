// ai-chat-lead: gershon.ai chat -> email to sales@gershonconsulting.com (Resend, gershon.ai).
// Called by /api/lead in the site's _worker.js. The recipient is fixed here, so a caller can never choose who gets mail.
// Nothing is stored: the email is the record. Same company + profile on the same day = one email.
const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const OWNER = 'xTVW0K1qKi';
const TO = ['sales@gershonconsulting.com'];
const ORIGINS = ['https://gershon.ai'];
const HOURLY_CAP = 30; // per server instance
let slot = 0, used = 0;
const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s: unknown, n: number) => String(s ?? '').trim().slice(0, n);
const line = (s: unknown, n: number) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function resendKey() {
  for (const q of [`owner_key=eq.${OWNER}&`, '']) {
    const r = await fetch(`${SB_URL}/rest/v1/config?key=eq.resend_api_key&${q}select=value&limit=1`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
    const a = r.ok ? await r.json() : null;
    if (a?.[0]?.value) return a[0].value as string;
  }
  return null;
}
const row = (l: string, v: string) => `<tr><td style="padding:6px 0;color:#6b6a63;font-size:13px;width:90px;vertical-align:top">${l}</td><td style="padding:6px 0;color:#141412;font-size:14px;font-weight:600">${v}</td></tr>`;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  if (!ORIGINS.includes(req.headers.get('origin') || '')) return json({ ok: false, error: 'origin' }, 403);
  let b: any = null; try { b = await req.json(); } catch (_) { /* handled below */ }
  const website = clip(b?.website, 200), linkedin = clip(b?.linkedin, 200);
  if (!/^https:\/\/([a-z0-9-]+\.)+[a-z]{2,}(\/[^\s<>"]*)?$/i.test(website) || !/^https:\/\/www\.linkedin\.com\/[^\s<>"]+$/i.test(linkedin)) return json({ ok: false, error: 'invalid' }, 400);
  const talk = (Array.isArray(b.messages) ? b.messages : []).slice(0, 20)
    .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m: any) => ({ who: m.role === 'user' ? 'Visitor' : 'AI', text: clip(m.content, 2500) }));
  // The first message can be just "hi": lead with the first real question.
  const asks = talk.filter((m: any) => m.who === 'Visitor'), question = (asks.find((m: any) => m.text.length >= 15) || asks[0])?.text;
  if (!question) return json({ ok: false, error: 'invalid' }, 400);
  const hour = Math.floor(Date.now() / 3.6e6);
  if (hour !== slot) { slot = hour; used = 0; }
  if (++used > HOURLY_CAP) return json({ ok: false, error: 'busy' }, 429);
  const key = await resendKey(); if (!key) { console.error('no resend key'); return json({ ok: false, error: 'config' }, 500); }
  const company = new URL(website).hostname.replace(/^www\./, ''), country = /^[A-Z]{2}$/.test(b.country) ? b.country : '';
  const page = 'https://gershon.ai' + (/^\/[\w\/.-]*$/.test(b.page) ? b.page : '/');
  const intro = 'Someone asked a question on our AI website.';
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#141412"><p style="font-size:16px"><b>${intro}</b></p>
<p style="font-size:15px;line-height:1.5;border-left:3px solid #FE1B04;padding-left:12px;white-space:pre-wrap">${esc(question)}</p>
<table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e3e0d6">${row('Website', `<a href="${esc(website)}">${esc(website)}</a>`)}${row('LinkedIn', `<a href="${esc(linkedin)}">${esc(linkedin)}</a>`)}${country ? row('Country', country + ' (from their connection)') : ''}${row('Page', esc(page))}</table>
<p style="font-size:14px;margin-top:20px"><b>Full conversation</b></p>${talk.map((m: any) => `<p style="font-size:14px;line-height:1.5;white-space:pre-wrap;margin:0 0 12px"><b style="color:${m.who === 'AI' ? '#6b6a63' : '#FE1B04'}">${m.who}:</b> ${esc(m.text)}</p>`).join('')}
<p style="font-size:12px;color:#6b6a63;border-top:1px solid #e3e0d6;padding-top:10px">The visitor typed the website and LinkedIn link; neither is verified. No email address was asked for: answer on LinkedIn.</p></div>`;
  const text = `${intro}\n\n${question}\n\nWebsite: ${website}\nLinkedIn: ${linkedin}\n${country ? `Country: ${country}\n` : ''}Page: ${page}\n\nFULL CONVERSATION\n${talk.map((m: any) => `${m.who}: ${m.text}`).join('\n\n')}\n\nThe website and LinkedIn link are not verified. No email address was asked for: answer on LinkedIn.`;
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(company + linkedin.toLowerCase())))].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `ai-chat-lead/${new Date().toISOString().slice(0, 10)}/${hash}` },
    body: JSON.stringify({ from: 'Gershon.AI website <chat@gershon.ai>', to: TO, subject: `Chat by Gershon.AI - ${company} - Someone asked a question on our AI website - ${line(question, 70)}`, html, text }),
  });
  // 409 = this company and profile were already sent today, with a different conversation. Sales has them.
  if (r.ok || r.status === 409) return json({ ok: true });
  console.error('resend', r.status, (await r.text()).slice(0, 200));
  return json({ ok: false, error: 'send' }, 502);
});
