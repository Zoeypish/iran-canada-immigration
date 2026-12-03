"""Turn raw IRCC news items into stories the site can publish.

Everything here is deterministic and offline: relevance filtering, topic and
province tagging, address (slug) generation and duplicate merging. The Persian
text is added later by translate_news.py.
"""
from __future__ import annotations

import re
import unicodedata

# Topic keys are also URL segments under /news/. Order matters: the first topic
# whose keywords match wins, so narrower topics come before broader ones.
TOPICS: list[tuple[str, list[str]]] = [
    ("fraud-alerts", ["fraud", "unauthorized", "unauthorised", "consultant", "representative", "scam", "ghost"]),
    ("refugees", ["refugee", "asylum", "resettle", "protected person"]),
    ("study", ["international student", "study permit", "students", "post-graduation", "pgwp", "designated learning"]),
    ("citizenship", ["citizenship", "new canadians", "passport", "citizen"]),
    ("family", ["spous", "sponsor", "parents and grandparents", "super visa", "family reunification"]),
    ("express-entry", ["express entry", "work permit", "worker", "workforce", "labour", "skilled", "talent", "occupation", "employer", "caregiver", "francophone", "economic immigration", "provincial nominee"]),
    ("visas-travel", ["visa", "visitor", "travel", "eta", "border", "tourism", "biometric"]),
]
FALLBACK_TOPIC = "policy"
TOPIC_KEYS = [k for k, _ in TOPICS] + [FALLBACK_TOPIC]

# Media advisories that only announce a future announcement carry no news.
ADVISORY = re.compile(
    r"\bto (make|highlight|announce|participate|deliver|hold|attend|mark|celebrate)\b"
    r"|media availability|media advisory",
    re.IGNORECASE,
)
# The IRCC minister also announces things that have nothing to do with immigration.
OFF_TOPIC = re.compile(
    r"fuel|excise|child benefit|food security|\bsports?\b|productivity|tax relief|"
    r"mega deduction|economic update.*investments|housing investments",
    re.IGNORECASE,
)
ON_TOPIC = re.compile(
    r"immigra|migra|refugee|asylum|visa|citizen|permanent resid|newcomer|express entry|"
    r"work permit|study permit|international student|francophone|passport|"
    r"temporary resident|foreign worker|workers|consultant|representative|border|ircc",
    re.IGNORECASE,
)

PROVINCES: dict[str, list[str]] = {
    "ontario": ["ontario", "toronto", "ottawa", "kitchener", "windsor", "hamilton", "london, ont", "mississauga", "waterloo"],
    "british-columbia": ["british columbia", "vancouver", "victoria, b", "surrey", "kelowna"],
    "alberta": ["alberta", "calgary", "edmonton"],
    "saskatchewan": ["saskatchewan", "regina", "saskatoon"],
    "manitoba": ["manitoba", "winnipeg"],
    "quebec": ["quebec", "québec", "montreal", "montréal"],
    "new-brunswick": ["new brunswick", "moncton", "fredericton", "saint john"],
    "nova-scotia": ["nova scotia", "halifax", "timberlea"],
    "prince-edward-island": ["prince edward island", "charlottetown"],
    "newfoundland-and-labrador": ["newfoundland", "labrador", "st. john’s", "st. john's"],
    "yukon": ["yukon", "whitehorse"],
    "northwest-territories": ["northwest territories", "yellowknife"],
    "nunavut": ["nunavut", "iqaluit"],
}


def _text(item: dict) -> str:
    return f"{item.get('title_en', '')} {item.get('summary_en', '')}"


def is_relevant(item: dict) -> bool:
    title = item.get("title_en", "")
    if ADVISORY.search(title):
        return False
    if OFF_TOPIC.search(title):
        return False
    return bool(ON_TOPIC.search(_text(item)))


def topic_for(item: dict) -> str:
    text = _text(item).lower()
    title = item.get("title_en", "").lower()
    # Title matches beat summary matches.
    for source in (title, text):
        for key, words in TOPICS:
            if any(re.search(r"\b" + re.escape(w), source) for w in words):
                return key
    return FALLBACK_TOPIC


def provinces_for(item: dict) -> list[str]:
    text = _text(item).lower()
    return [key for key, words in PROVINCES.items() if any(w in text for w in words)]


def slugify(title: str, max_len: int = 70) -> str:
    text = re.sub(r"[\u2010-\u2015\u2212]", "-", title)  # typographic dashes
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    if len(text) > max_len:
        text = text[:max_len].rsplit("-", 1)[0]
    return text or "story"


def _norm_title(title: str) -> str:
    title = re.sub(r"\([^)]*\)", "", title)  # "(Toronto)" variants of the same release
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode().lower())


def enrich(items: list[dict]) -> list[dict]:
    """Add relevant/topic/provinces/slug to every item. Slugs, once given, never change.
    Items with the same headline (ignoring a bracketed place name) are merged into the
    newest one, which is listed first."""
    used: set[str] = set(TOPIC_KEYS) | {"rss.xml", "feed"}
    for item in items:
        if item.get("slug"):
            used.add(item["slug"])

    seen: dict[str, str] = {}
    out = []
    for item in items:
        key = _norm_title(item.get("title_en", ""))
        if key in seen:
            item = {**item, "duplicate_of": seen[key], "relevant": False, "topic": topic_for(item), "provinces": provinces_for(item)}
            out.append(item)
            continue
        seen[key] = item["id"]

        enriched = {**item}
        enriched.pop("duplicate_of", None)
        enriched["relevant"] = is_relevant(item)
        enriched["topic"] = topic_for(item)
        enriched["provinces"] = provinces_for(item)
        if not enriched.get("slug"):
            base = slugify(item.get("title_en", ""))
            slug, n = base, 2
            while slug in used:
                slug, n = f"{base}-{n}", n + 1
            used.add(slug)
            enriched["slug"] = slug
        out.append(enriched)
    return out
