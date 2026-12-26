"""Imports the weekly articles from gershonconsulting.com into _build/weekly_articles.json.
Text is kept exactly as published; only layout attributes are dropped.
Usage: python3 _build/import_wordpress.py   then   python3 _build/build_articles.py
New articles are found automatically: two blog posts published after AUTO_AFTER that link to each other
(one in English, one in French) are a pair. PAIRS lists the older ones, which do not all link to each other.
"""
import html, json, os, re, urllib.request
from html.parser import HTMLParser

SITE = "https://www.gershonconsulting.com"
OUT = os.path.join(os.path.dirname(__file__), "weekly_articles.json")
# (EN slug, FR slug), newest first
PAIRS = [
    ("first-us-salesperson-employee-agent-outsourced", "premier-commercial-etats-unis-salarie-agent-externalise"),
    ("ces-2027-prepare-now-client-meetings", "ces-2027-preparer-salon-rendez-vous-clients"),
    ("find-first-us-clients-linkedin", "trouver-premiers-clients-americains-linkedin"),
    ("succeeding-in-the-us-2026-first-client-meetings", "reussir-aux-etats-unis-2026-premiers-rendez-vous-clients"),
    ("texas-florida-north-carolina-european-companies", "texas-floride-caroline-du-nord-entreprises-europeennes"),
    ("us-tariffs-european-smes-2026", "droits-de-douane-americains-pme-europeennes-2026"),
    ("us-market-european-companies-barometer-2026", "marche-americain-entreprises-europeennes-barometer-2026"),
]
AUTO_AFTER = "2026-12-09T00:00:00"
KEEP = {"p", "h2", "h3", "ul", "ol", "li", "strong", "em", "b", "i", "a", "blockquote", "br",
        "table", "thead", "tbody", "tr", "th", "td"}
DROP = {"script", "style", "noscript", "svg", "button", "form", "iframe"}
LOCAL = {s for pair in PAIRS for s in pair} | {"if-you-pay-peanuts-you-get-monkeys"}


def local_link(href):
    """A link to another imported article points to its gershon.ai copy."""
    m = re.match(r"https?://(?:www\.)?gershonconsulting\.com/([a-z0-9-]+)/?$", href)
    return f"/articles/{m.group(1)}/" if m and m.group(1) in LOCAL else href


class Clean(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.skip = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in DROP:
            self.skip += 1
        if self.skip or tag not in KEEP:
            return
        extra = ""
        if tag == "a":
            href = dict(attrs).get("href") or ""
            if re.match(r"(https?:|mailto:|/)", href):
                extra = f' href="{html.escape(local_link(href))}"'
        for k, v in attrs:
            if k in ("colspan", "rowspan") and (v or "").isdigit():
                extra += f' {k}="{v}"'
        self.out.append(f"<{tag}{extra}>")

    def handle_endtag(self, tag):
        if tag in DROP:
            self.skip = max(0, self.skip - 1)
        elif not self.skip and tag in KEEP and tag != "br":
            self.out.append(f"</{tag}>")

    def handle_data(self, data):
        if not self.skip:
            self.out.append(html.escape(data, quote=False))


def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def clean(s):
    c = Clean()
    c.feed(s)
    c.close()
    return re.sub(r"<p>\s*</p>", "", "".join(c.out)).strip()


def api(query):
    req = urllib.request.Request(f"{SITE}/wp-json/wp/v2/posts?{query}", headers={"User-Agent": "Mozilla/5.0"})
    return json.load(urllib.request.urlopen(req, timeout=60))


def language(body):
    words = re.findall(r"[a-zà-ÿ]+", text(body).lower())
    fr = sum(w in {"le", "les", "des", "une", "est", "pour", "dans", "vous", "avec"} for w in words)
    en = sum(w in {"the", "of", "and", "is", "for", "in", "you", "with", "to"} for w in words)
    return "fr" if fr > en else "en"


def find_pairs(posts):
    """(EN slug, FR slug) for posts that link to each other, in the order given (newest first)."""
    links = {p["slug"]: set(re.findall(r"gershonconsulting\.com/([a-z0-9-]+)/?[\"'#?]", p["content"]["rendered"])) for p in posts}
    lang = {p["slug"]: language(p["content"]["rendered"]) for p in posts}
    pairs = []
    for a in links:
        for b in links:
            if lang[a] == "en" and lang[b] == "fr" and b in links[a] and a in links[b]:
                pairs.append((a, b))
    used = [s for pair in pairs for s in pair]
    if len(used) != len(set(used)):
        raise SystemExit(f"ambiguous article pairs: {pairs}")
    return pairs


def fetch(slug):
    posts = api(f"slug={slug}&_fields=slug,date,link,title,excerpt,content")
    if len(posts) != 1:
        raise SystemExit(f"{slug}: expected 1 post, got {len(posts)}")
    return posts[0]


def article(slug, lang, pair):
    p = fetch(slug)
    body = clean(p["content"]["rendered"])
    words = lambda h: re.sub(r"\W+", "", text(re.sub(r"(?s)<(script|style)\b.*?</\1>", "", h)))
    if words(body) != words(p["content"]["rendered"]) or len(text(body)) < 800:
        raise SystemExit(f"{slug}: body looks incomplete")
    return {"slug": slug, "lang": lang, "pair": pair, "title": text(p["title"]["rendered"]),
            "dek": text(p["excerpt"]["rendered"]), "iso": p["date"][:10], "source": p["link"],
            "read": max(1, round(len(text(body).split()) / 220)), "html": body}


if __name__ == "__main__":
    new = find_pairs(api(f"categories=1&after={AUTO_AFTER}&per_page=100&_fields=slug,content"))
    LOCAL.update(s for pair in new for s in pair)
    items = []
    for en, fr in new + PAIRS:
        items += [article(en, "en", fr), article(fr, "fr", en)]
    json.dump(items, open(OUT, "w"), ensure_ascii=False, indent=1)
    print(f"imported {len(items)} pages")
