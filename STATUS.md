# gershonAI hub — STATUS (updated 2027-01-01)

Static hub for gershon.ai. Cloudflare Pages project `gershon-ai` (direct zip upload, no Git link).
Deploy = automatic: anything merged to main goes live within about an hour (see Deploy route).

## Pages
- `/` index.html — NEW home 2026-11-16: AI marketing agency teaser (gershonconsulting.com layout, Gershon.AI logo, 6 agents, early-access call)
- `/agents/` agents/index.html — 2026-11-17 dedicated page for the 6 agents (what each does, deliverable, cadence, platform behind it, how they chain, what stays human, FAQ). Home #agents cards + nav link here.
- `/platforms/` platforms/index.html — the former hub v1.5 (moved from /)
- `/internal` internal.html — team platforms v1.5.6
- `/mcp` mcp/index.html — Gershon MCP connector
- `/articles/` articles/ — v1.0 2026-11-18: 16 articles (why we built each app), index, articles.json feed. Source + generator in _build/ (edit _build/articles_content.py, run python3 _build/build_articles.py). Logo file /assets/gershon-ai-logo.png. _build/ is NOT part of the deploy zip. Weekly gershonconsulting.com articles (EN + FR) are copied automatically three times a day by .github/workflows/articles.yml when the two posts link to each other; otherwise add the slugs to PAIRS in _build/import_wordpress.py.
- `/map` map/index.html — ✅ 2027-01-01 platform map: 15 client-campaign platforms on the Promote / Network / Engage lines, app icons, Chrome extension badges, importance, automatic data links. Hand-kept page, icons inline.
- `/apps` apps/index.html — v1.0, all 32 apps in 3 families: External (12), Internal (11), Independent (9); search + filter. Generator: tiles are hand-kept in the page.

## Ads script for all Gershon sites (assets/ads.js, 2026-12-28)
- One file, loaded by every Gershon site as `<script src="https://gershon.ai/assets/ads.js" async></script>` (here through assets/chat.js). A change here reaches every site.
- OpenAI Ads pixel NWQSWa7CybPMgHJZXf5xBg. Outside Europe it loads at once; in the EU/EEA, UK, Switzerland or an unknown country only after "Accept" (GET /api/region in the worker, plus the visitor's time zone). Choice kept 180 days; "Cookie settings" link at the bottom of the page.
- A click on a booking link (gershonconsulting.com/calendar, gershon.ai/calendar, calendar.app.google) sends `appointment_scheduled`, once per visit: clicks, not confirmed bookings.
- Other trackers wait for the same choice when written `<script type="text/plain" data-consent src="...">`.
- Do not add it to Linalysis, Radar or Gauge: their privacy pages rule out ad tracking.

## AI chat (v2.1.1, 2026-12-23): blunt advisor, then lead to sales
- Flow Olivier set: "How can I help you?" > blunt, detailed, non-sales advice > asks for website + LinkedIn (once, after the first real question) > emails sales@gershonconsulting.com with the question and conversation > "I'm just an AI... speak with a human" + https://gershon.ai/calendar.
- Widget assets/chat.js on every public page (not /internal). _worker.js: /api/chat (Workers AI binding `AI`, llama-3.3-70b), /api/lead, and /calendar (302 to www.gershonconsulting.com/calendar).
- Email: Supabase project radar, function `ai-chat-lead` (source in _build/supabase/ai-chat-lead/, Resend key from the config table, fixed recipient, nothing stored, one email per company + profile per day).
- Any publish route must include _worker.js and _routes.json, or the chat disappears.
- Needs the Workers AI binding named `AI` on the Pages project (Settings > Bindings, Production). Without it GET /api/chat says ready:false and the button stays hidden.
- After changing apps/, agents/ or articles/: `python3 _build/build_chat.py` (rebuilds _worker.js, never edit it by hand). Tests: `node --test _build/tests/chat.test.mjs`.
- Logo: master in _build/gershon-ai-logo-master.png, `_build/make_logo.py` makes the light, dark and icon files. Use gershon-ai-logo-dark.png on dark headers, never a CSS white filter.

## ✅ Done
- ✅ 2026-12-23 Logo fixed: real 3D Gershon.AI logo on the dark home/agents headers (a CSS filter had turned it into a white blob), full-colour file restored everywhere, tab icon added. 38 pages x desktop/phone: no overflow, no JS errors. Chat tests 8/8.
- ✅ 2026-12-23 Articles v1.2: the 7 weekly gershonconsulting.com articles (Oct 8 to Dec 8), EN + FR = 14 pages, text imported as published, canonical = original post. New "The U.S. market, week by week" section on /articles/. Desktop 1280 / mobile 390: no overflow, no JS errors, no broken internal links.
- ✅ 2026-11-30 nightly hub v1.5.6: Expenses tile on /internal now https://expenses.gershon.ai (was expenses.gershoncrm.com; both hosts answer). Other tiles unchanged (no live .gershon.ai host for client/company/finance).
- ✅ 2026-11-26 Articles v1.1: LinkedIn article "If you pay peanuts, you get monkeys!" at /articles/if-you-pay-peanuts-you-get-monkeys/ with podcast MP3 (Kokoro TTS, 2 hosts, 4:28). PR #20. DEPLOYED to production (Pages zip upload from branch deploy-zip via dashboard). This upload also put v1.5.3–1.5.5 and /articles live.
- ✅ 2026-11-18 /articles/ section + Articles link on home, agents, apps, mcp, platforms, internal. Desktop 1280 / mobile 390: no overflow, no JS errors.
- ✅ 2026-11-17 /agents/ page + home links to it. Desktop 1280 / mobile 390: no overflow, no JS errors.
- ✅ 2026-11-16 /apps page added (regrouped per Olivier 2026-11-16: 32 apps, 27 open, 5 coming soon; published to production). Desktop 1280 + mobile 390: no overflow, no JS errors. All 27 links checked with curl (200 or redirect to sign-in).

## ❌ Open
- ❌ Link gershon.ai/articles (and each app's own article) from every app's menu/footer.
- ✅ 2026-11-16 New home page published on Olivier's "publish the sample". /internal and /apps (and /platforms) now load /assets/gershon-ai-logo.png (v1.5.4).
- ❌ Home hero uses a drawn skyline, not the gershonconsulting.com photos; the agents box is descriptive, not live data yet.
- ❌ No DNS yet: crm.gershoncrm.com, ai.gershon.ai, roi.gershoncrm.com, e2.gershoncrm.com, mcp.gershon.ai (shown as Coming soon).
- ❌ enricherpro.com / qrnetworking.com redirect to dead novita sandboxes; xpensepro.com redirects to a genspark space.

## Deploy route (cloud, no human, no browser)
Merge to main. gershonconsulting/social, .github/workflows/deploy-gershon-ai.yml, checks hourly and publishes main to Cloudflare Pages when it differs from the live version (the Cloudflare key is stored in that repository; Olivier's choice 2026-12-26). To publish at once: run that workflow by hand. New top-level page folders must be added to its file list.
