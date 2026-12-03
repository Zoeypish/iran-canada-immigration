"""Build the news photo library from Unsplash (free licence, https://unsplash.com/license).

For each news topic and each province this searches Unsplash for a few landscape
photos and stores their address, description and photographer in
data/news/photos.json. The site shows them straight from Unsplash's image
servers (as Unsplash's API terms require) and credits the photographer under
each photo.

Needs UNSPLASH_ACCESS_KEY (a free key from https://unsplash.com/developers, saved
as a GitHub Actions secret). Without it the site shows plain topic panels.
The library is rebuilt only when older than --max-age-days, so it stays stable.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime, timezone

import requests

from common import DATA, now_iso, write_json

OUT = DATA / "news" / "photos.json"
API = "https://api.unsplash.com"
PER_GROUP = 6

# Search phrases per topic. Kept generic: photos are illustrative, never of the event itself.
QUERIES: dict[str, list[str]] = {
    "express-entry": ["office workers canada", "engineer at work", "toronto business district"],
    "study": ["university campus canada", "students library"],
    "family": ["family reunion airport", "family walking park"],
    "refugees": ["airport arrivals hall", "hands holding documents"],
    "citizenship": ["canadian flag", "parliament hill ottawa"],
    "visas-travel": ["passport travel", "airport departures board"],
    "fraud-alerts": ["signing contract", "magnifying glass document"],
    "policy": ["parliament hill ottawa", "canada flag building"],
    "ontario": ["toronto skyline"],
    "british-columbia": ["vancouver skyline"],
    "alberta": ["calgary skyline"],
    "saskatchewan": ["saskatoon city"],
    "manitoba": ["winnipeg city"],
    "quebec": ["montreal old port"],
    "new-brunswick": ["fredericton new brunswick"],
    "nova-scotia": ["halifax waterfront"],
    "prince-edward-island": ["prince edward island coast"],
    "newfoundland-and-labrador": ["st johns newfoundland"],
    "yukon": ["yukon landscape"],
    "northwest-territories": ["yellowknife"],
    "nunavut": ["nunavut arctic"],
}


def search(session: requests.Session, query: str) -> list[dict]:
    resp = session.get(
        f"{API}/search/photos",
        params={"query": query, "orientation": "landscape", "per_page": 10, "content_filter": "high"},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json().get("results", [])


def to_photo(p: dict) -> dict:
    return {
        "id": p["id"],
        "src": p["urls"]["raw"],
        "alt": (p.get("alt_description") or p.get("description") or "").strip(),
        "photographer": p["user"]["name"],
        "photographer_url": p["user"]["links"]["html"],
        "page_url": p["links"]["html"],
        "color": p.get("color") or "#cccccc",
        "download_location": p["links"]["download_location"],
    }


def is_fresh(max_age_days: int) -> bool:
    if not OUT.exists():
        return False
    built = json.loads(OUT.read_text(encoding="utf-8")).get("built_at", "")
    try:
        age = datetime.now(timezone.utc) - datetime.fromisoformat(built)
    except ValueError:
        return False
    return age.days < max_age_days


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--max-age-days", type=int, default=90)
    args = ap.parse_args()
    key = os.environ.get("UNSPLASH_ACCESS_KEY")
    if not key:
        print("photos: UNSPLASH_ACCESS_KEY not set, skipping")
        return 0
    if is_fresh(args.max_age_days):
        print("photos: library is recent, nothing to do")
        return 0

    session = requests.Session()
    session.headers.update({"Authorization": f"Client-ID {key}", "Accept-Version": "v1"})
    groups: dict[str, list[dict]] = {}
    used: set[str] = set()
    for group, queries in QUERIES.items():
        picked: list[dict] = []
        for q in queries:
            for p in search(session, q):
                if p["id"] in used or len(picked) >= PER_GROUP:
                    continue
                used.add(p["id"])
                picked.append(to_photo(p))
        groups[group] = picked
        # Unsplash asks apps to register a "download" when a photo is put to use.
        for photo in picked:
            session.get(photo["download_location"], timeout=30)
    write_json(OUT, {"source": "Unsplash", "licence": "https://unsplash.com/license", "built_at": now_iso(), "groups": groups})
    print(f"photos ok: {sum(len(v) for v in groups.values())} photos in {len(groups)} groups")
    return 0


if __name__ == "__main__":
    sys.exit(main())
