"""Build /_worker.js (chat endpoint + knowledge) and make sure every public page loads the chat.
Run after changing apps/, agents/ or articles/:  python3 _build/build_chat.py
"""
import glob, html, json, re
strip = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()

ag = open("agents/index.html").read()
body = re.sub(r"(?s)<(style|script|svg|nav|footer).*?</\1>", " ", ag[ag.index("<body>"):])
agents = strip(body)

ap = open("apps/index.html").read()
apps = []
for sec, label in (("external-apps", "Apps for clients and prospects"), ("independent-apps", "Independent products by the same team")):
    m = re.search(r'(?s)<section class="grid[^"]*"[^>]*data-sec="' + sec + r'".*?</section>', ap)
    assert m, "section not found: " + sec
    apps.append(label + ":")
    tiles = re.split(r'(?=<(?:a|div)[^>]*class="tile[ "])', m.group(0))[1:]
    assert len(tiles) >= 8, (sec, len(tiles))
    for t in tiles:
        name = strip(re.search(r"(?s)<h3>(.*?)</h3>", t).group(1)); desc = strip(re.search(r"(?s)<p>(.*?)</p>", t).group(1))
        href = re.search(r'href="([^"]+)"', t); soon = "coming soon" in t.lower()
        where = "coming soon" if soon or not href else href.group(1)
        if where.startswith("/"): where = "https://gershon.ai" + where
        apps.append(f"- {name} ({where}): {desc}")

arts = [f"- {a['title']} ({a['url']}): {a['summary']}" for a in json.load(open("articles/articles.json"))["articles"] if a.get("lang", "en") == "en" and not a["slug"].endswith("-fr")]

K = f"""ABOUT
Gershon.AI is the AI marketing agency for U.S. market entry, by Gershon Consulting (New York, established 2013). It helps international companies, mostly B2B, find U.S. buyers, promote their expertise on LinkedIn and turn conversations into sales meetings. Six AI agents do the volume; the Gershon team in New York sets the strategy, approves and is accountable. The complete AI agency is opening to a first group of companies: early access is by a 20-minute call, booked at https://gershon.ai/calendar
What Gershon does for clients today is three things: Promote (publish the client's expertise on LinkedIn), Network (connect with U.S. decision-makers on LinkedIn) and Engage (turn those conversations into sales meetings). Paid ads, email campaigns, company registration, visas and fundraising are not part of it. It does not guarantee customers.
Pages: home https://gershon.ai/ - the agents https://gershon.ai/agents/ - all apps https://gershon.ai/apps/ - articles https://gershon.ai/articles/ - company site https://www.gershonconsulting.com
Gershon MCP (https://gershon.ai/mcp/) is a free, read-only connector that lets Claude, ChatGPT, Cursor, VS Code or Gemini query public U.S. market data: ideal customer profile, market size, federal buyers, partners, best state, trade shows, investors and grants. No signup and no API key. Install steps are on that page.

THE AGENTS PAGE
{agents}

THE APPS
{chr(10).join(apps)}

ARTICLES
{chr(10).join(arts)}"""
src = open("_build/chat_worker.src.js").read()
assert src.count('"__KNOWLEDGE__"') == 1
open("_worker.js", "w").write(src.replace('"__KNOWLEDGE__"', json.dumps(K, ensure_ascii=False)))
json.dump({"version": 1, "include": ["/api/*", "/calendar", "/calendar/"], "exclude": []}, open("_routes.json", "w"))

TAG = '<script src="/assets/chat.js?v=4" defer></script>'
pages = ["index.html"] + [f"{d}/index.html" for d in ("agents", "apps", "platforms", "mcp", "map", "articles")] + sorted(glob.glob("articles/*/index.html"))
n = 0
for p in pages:
    s = open(p).read()
    s = re.sub(r'<script src="/assets/chat\.js[^>]*></script>', "", s) if TAG not in s else s
    if TAG not in s:
        assert s.count("</body>") == 1, p
        s = s.replace("</body>", TAG + "</body>"); open(p, "w").write(s); n += 1
print("knowledge chars:", len(K), "| apps:", sum(a.startswith("- ") for a in apps), "| articles:", len(arts), "| pages updated:", n, "of", len(pages))
