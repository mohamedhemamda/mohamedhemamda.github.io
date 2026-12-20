#!/usr/bin/env python3
"""Veille BTS SIO : hameçonnage (e-mail, SMS, appel, QR code).
Collecte des flux publics, garde les articles qui parlent d'hameçonnage et les classe par canal.
Écrit data/veille-phishing.json et data/veille-offline.js (copie pour l'ouverture sans Internet)."""
import json, re, sys
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from html import unescape

OUT = Path("data/veille-phishing.json")
OFFLINE = Path("data/veille-offline.js")
GNEWS = "https://news.google.com/rss/search?q=hame%C3%A7onnage+OR+phishing+OR+smishing+OR+vishing+OR+quishing&hl=fr&gl=FR&ceid=FR:fr"
FEEDS = [
    ("Google Actualités (hameçonnage)", GNEWS, False),
    ("CERT-FR – actualités", "https://www.cert.ssi.gouv.fr/actualite/feed/", True),
    ("Cybermalveillance.gouv.fr", "https://www.cybermalveillance.gouv.fr/feed/", True),
]
TOPIC = re.compile(r"phishing|hame[cç]onnage|filoutage|smishing|vishing|quishing|qr ?code|usurpation|arnaque|escroquerie", re.I)
UA = {"User-Agent": "Mozilla/5.0 (veille BTS SIO SISR)", "Accept": "application/rss+xml, application/atom+xml, */*"}

class Plain(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.parts = []
    def handle_data(self, s): self.parts.append(s)

def clean(s):
    p = Plain()
    try: p.feed(s or "")
    except Exception: return ""
    return re.sub(r"\s+", " ", unescape(" ".join(p.parts))).strip()[:220]

def iso(value):
    if not value: return ""
    try: d = parsedate_to_datetime(value)
    except (ValueError, TypeError, IndexError):
        try: d = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except (TypeError, ValueError): return ""
    if d.tzinfo is None: d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")

def load(url):
    with urlopen(Request(url, headers=UA), timeout=20) as r: data = r.read(1_500_001)
    if len(data) > 1_500_000: raise ValueError("flux trop volumineux")
    return data

def canal(text):
    t = text.lower()
    if re.search(r"quishing|qr ?code", t): return "qr"
    if re.search(r"smishing|\bsms\b|33700", t): return "sms"
    if re.search(r"vishing|appel t[ée]l[ée]phonique|t[ée]l[ée]phone|faux conseiller", t): return "appel"
    if re.search(r"e-?mail|courriel|mail\b|phishing|hame[cç]onnage", t): return "email"
    return "general"

def extract(data, name, strict):
    root = ET.fromstring(data); atom = "{http://www.w3.org/2005/Atom}"
    entries = root.findall("./channel/item") + root.findall(atom + "entry")
    out = []
    for e in entries[:60]:
        def field(tag):
            v = e.find(tag); return v.text.strip() if v is not None and v.text else ""
        title = clean(field("title") or field(atom + "title"))
        desc = clean(field("description") or field(atom + "summary") or field(atom + "content"))
        url = field("link")
        if not url:
            for l in e.findall(atom + "link"):
                if l.attrib.get("rel", "alternate") == "alternate": url = l.attrib.get("href", ""); break
        pub = iso(field("pubDate") or field(atom + "published") or field(atom + "updated"))
        src = name
        s = e.find("source")
        if s is not None and s.text: src = clean(s.text)
        if desc and title and desc.startswith(title[:40]): desc = ""
        if not title or urlsplit(url).scheme != "https": continue
        if strict and not TOPIC.search(title + " " + desc): continue
        out.append({"title": title, "description": desc, "source": src, "link": url, "published": pub, "category": canal(title + " " + desc)})
    return out

def main():
    previous = {}
    if OUT.exists():
        try: previous = json.loads(OUT.read_text(encoding="utf-8"))
        except (ValueError, OSError): pass
    now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    articles, sources = [], []
    for name, url, strict in FEEDS:
        try:
            got = extract(load(url), name, strict); articles.extend(got); state = "OK"; info = f"{len(got)} article(s) retenu(s)"
            print(name, len(got))
        except Exception as error:
            state = "Indisponible"; info = "Collecte impossible : " + str(error)[:70]
            print(name, error, file=sys.stderr)
        sources.append({"name": name, "url": url, "checked": now, "status": state, "selected": info})
    for s in previous.get("sources", []):  # sources fixes (lues à la main)
        if s.get("status") == "Lecture manuelle": sources.append(s)
    seen, items = set(), []
    for a in sorted(articles + previous.get("items", []), key=lambda x: x.get("published") or "", reverse=True):
        link = a.get("link", "")
        if not link.startswith("https://") or link in seen or not a.get("title"): continue
        seen.add(link); items.append(a)
        if len(items) >= 60: break
    if not items: raise SystemExit("Aucune publication, anciennes données conservées.")
    payload = {"topic": "Hameçonnage : e-mail, SMS, appel, QR code", "generated_at": now, "sources": sources, "items": items}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    OFFLINE.write_text("/* Copie figée des publications pour l'ouverture du portfolio sans Internet. */\nwindow.__VEILLE_OFFLINE__ = " + json.dumps(payload, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("Index :", len(items), "publications.")

if __name__ == "__main__": main()
