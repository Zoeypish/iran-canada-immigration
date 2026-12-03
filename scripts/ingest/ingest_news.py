"""Pull the latest IRCC news releases and statements from the Government of Canada
news API and merge them into data/news/ircc.json.

Existing entries keep their editor-written Persian title and summary
(title_fa, summary_fa, reviewed) and their address (slug). Every entry is then
tagged by news_enrich.py (relevant, topic, provinces, slug); translate_news.py
adds the Persian text and the site's own brief.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

from common import DATA, fetch, now_iso, write_json
from news_enrich import enrich

FEED = (
    "https://api.io.canada.ca/io-server/gc/news/en/v2"
    "?dept=departmentofcitizenshipandimmigration"
    "&sort=publishedDate&orderBy=desc&pick=50&format=atom"
)
NS = {"a": "http://www.w3.org/2005/Atom"}
OUT = DATA / "news" / "ircc.json"


def parse_atom(raw: bytes) -> list[dict]:
    root = ET.fromstring(raw)
    items = []
    for e in root.findall("a:entry", NS):
        link = e.find("a:link", NS)
        href = link.get("href") if link is not None else (e.findtext("a:id", default="", namespaces=NS))
        items.append(
            {
                "id": e.findtext("a:id", default=href, namespaces=NS).strip(),
                "title_en": (e.findtext("a:title", default="", namespaces=NS) or "").strip(),
                "summary_en": (e.findtext("a:summary", default="", namespaces=NS) or "").strip(),
                "url": href,
                "published": (
                    e.findtext("a:published", default=None, namespaces=NS)
                    or e.findtext("a:updated", default="", namespaces=NS)
                )[:10],
            }
        )
    return [i for i in items if i["title_en"] and i["url"]]


def merge(existing: list[dict], incoming: list[dict]) -> list[dict]:
    by_id = {i["id"]: i for i in existing}
    for item in incoming:
        old = by_id.get(item["id"], {})
        # Keep everything we added to an item (slug, Persian text, briefs); refresh only the feed fields.
        by_id[item["id"]] = {
            **old,
            **item,
            "title_fa": old.get("title_fa", ""),
            "summary_fa": old.get("summary_fa", ""),
            "tags": old.get("tags", []),
            "reviewed": old.get("reviewed", False),
        }
    items = sorted(by_id.values(), key=lambda i: i["published"], reverse=True)[:200]
    return enrich(items)


RETRY_WAITS = (30, 90)


def fetch_feed() -> bytes | None:
    for attempt, wait in enumerate((*RETRY_WAITS, None), 1):
        try:
            return fetch(FEED, timeout=60)
        except Exception as exc:  # noqa: BLE001  (timeouts and 5xx from api.io.canada.ca are common)
            print(f"news: attempt {attempt} failed: {exc}")
            if wait is None:
                return None
            time.sleep(wait)
    return None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-file", type=Path)
    args = ap.parse_args()
    if args.from_file:
        raw = args.from_file.read_bytes()
    else:
        raw = fetch_feed()
        if raw is None:
            # The feed is down or slow. Keep what we have so the photo and
            # province steps still run; the next daily run picks up the news.
            print(f"::warning::IRCC news feed unreachable after {len(RETRY_WAITS) + 1} tries; keeping existing stories")
            return 0
    incoming = parse_atom(raw)
    existing = json.loads(OUT.read_text(encoding="utf-8"))["items"] if OUT.exists() else []
    items = merge(existing, incoming)
    write_json(OUT, {"source": FEED, "fetched_at": now_iso(), "items": items})
    print(f"news ok: {len(incoming)} fetched, {len(items)} stored")
    return 0


if __name__ == "__main__":
    sys.exit(main())
