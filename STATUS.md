# gershonAI hub — STATUS (updated 2026-12-23)

Static hub for gershon.ai. Cloudflare Pages project `gershon-ai` (published by GitHub Actions).
Published files = index.html + internal.html + agents/ + platforms/ + mcp/ + apps/ + articles/ + assets/.

## Pages
- `/` index.html — NEW home 2026-11-16: AI marketing agency teaser (gershonconsulting.com layout, Gershon.AI logo, 6 agents, early-access call)
- `/agents/` agents/index.html — 2026-11-17 dedicated page for the 6 agents (what each does, deliverable, cadence, platform behind it, how they chain, what stays human, FAQ). Home #agents cards + nav link here.
- `/platforms/` platforms/index.html — the former hub v1.5 (moved from /)
- `/internal` internal.html — team platforms v1.5.6
- `/mcp` mcp/index.html — Gershon MCP connector
- `/articles/` articles/ — v1.0 2026-11-18: 16 articles (why we built each app), index, articles.json feed. Source + generator in _build/ (edit _build/articles_content.py, run python3 _build/build_articles.py). Logo file /assets/gershon-ai-logo.png. _build/ is NOT part of the deploy zip. Weekly gershonconsulting.com articles (EN + FR) are copied automatically by the publish workflow.
- `/apps` apps/index.html — v1.0, all 32 apps in 3 families: External (12), Internal (11), Independent (9); search + filter. Generator: tiles are hand-kept in the page.

## ✅ Done
- ✅ 2026-12-23 Articles v1.2: the 7 weekly gershonconsulting.com articles (Oct 8 to Dec 8), EN + FR = 14 pages, text imported as published, canonical = original post. New "The U.S. market, week by week" section on /articles/. Desktop 1280 / mobile 390: no overflow, no JS errors, no broken internal links.
- ✅ 2026-11-30 nightly hub v1.5.6: Expenses tile on /internal now https://expenses.gershon.ai (was expenses.gershoncrm.com; both hosts answer). Other tiles unchanged (no live .gershon.ai host for client/company/finance).
- ✅ 2026-11-26 Articles v1.1: LinkedIn article "If you pay peanuts, you get monkeys!" at /articles/if-you-pay-peanuts-you-get-monkeys/ with podcast MP3 (Kokoro TTS, 2 hosts, 4:28). PR #20. DEPLOYED to production (Pages zip upload from branch deploy-zip via dashboard). This upload also put v1.5.3–1.5.5 and /articles live.
- ✅ 2026-11-18 /articles/ section + Articles link on home, agents, apps, mcp, platforms, internal. Desktop 1280 / mobile 390: no overflow, no JS errors.
- ✅ 2026-11-17 /agents/ page + home links to it. Desktop 1280 / mobile 390: no overflow, no JS errors.
- ✅ 2026-11-16 /apps page added (regrouped per Olivier 2026-11-16: 32 apps, 27 open, 5 coming soon; published to production). Desktop 1280 + mobile 390: no overflow, no JS errors. All 27 links checked with curl (200 or redirect to sign-in).

## ❌ Open
- ❌ v1.5.6 and Articles v1.2 not live: needs a Pages zip upload (see Deploy route).
- ❌ Link gershon.ai/articles (and each app's own article) from every app's menu/footer.
- ✅ 2026-11-16 New home page published on Olivier's "publish the sample". /internal and /apps (and /platforms) now load /assets/gershon-ai-logo.png (v1.5.4).
- ❌ Home hero uses a drawn skyline, not the gershonconsulting.com photos; the agents box is descriptive, not live data yet.
- ❌ No DNS yet: crm.gershoncrm.com, ai.gershon.ai, roi.gershoncrm.com, e2.gershoncrm.com, mcp.gershon.ai (shown as Coming soon).
- ❌ enricherpro.com / qrnetworking.com redirect to dead novita sandboxes; xpensepro.com redirects to a genspark space.

## Deploy route (cloud, no computer)
Merge to main → `.github/workflows/deploy.yml` publishes to Cloudflare Pages `gershon-ai` (secrets CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID). The same workflow runs three times a day, copies new weekly articles (EN + FR pairs that link to each other) from gershonconsulting.com, commits and publishes them. Pull requests get a preview.
Fallback if the workflow is unavailable: dashboard zip upload of index.html internal.html agents platforms mcp apps articles assets.
