"""Build the news photo library from Unsplash (free licence, https://unsplash.com/license).

For each news topic and each province this searches Unsplash for a few landscape
photos and stores their address, description and photographer in
data/news/photos.json. The site shows them straight from Unsplash's image
servers (as Unsplash's API terms require) and credits the photographer under
each photo.

Needs UNSPLASH_ACCESS_KEY (a free key from https://unsplash.com/developers, saved
as a GitHub Actions secret). Without it the site shows plain topic panels.
Each group is refreshed only when older than --max-age-days, so photos stay stable.
A new Unsplash app may make 50 requests an hour, so a run stops at the limit,
saves what it has, and the next daily run fetches the remaining groups.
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


class RateLimited(Exception):
    pass


def get(session: requests.Session, url: str, **params) -> requests.Response:
    resp = session.get(url, params=params or None, timeout=30)
    # Unsplash answers 403 "Rate Limit Exceeded" once the hourly quota is used up
    # (50 requests an hour for a new "demo" app).
    if resp.status_code in (403, 429) or resp.headers.get("X-Ratelimit-Remaining") == "0":
        raise RateLimited(resp.headers.get("X-Ratelimit-Limit", "?"))
    resp.raise_for_status()
    return resp


def remaining(resp: requests.Response) -> int:
    try:
        return int(resp.headers.get("X-Ratelimit-Remaining", "1000"))
    except ValueError:
        return 1000


def _age_days(stamp: str) -> float:
    try:
        return (datetime.now(timezone.utc) - datetime.fromisoformat(stamp)).total_seconds() / 86400
    except ValueError:
        return float("inf")


def due_groups(lib: dict, max_age_days: int) -> list[str]:
    """Groups with no photos yet or older than max_age_days, oldest first."""
    built = lib.get("group_built", {})
    have = lib.get("groups", {})
    due = [g for g in QUERIES if not have.get(g) or _age_days(built.get(g, "")) >= max_age_days]
    return sorted(due, key=lambda g: (bool(have.get(g)), built.get(g, "")))


# Requests one group can need: up to 3 searches + one download ping per photo.
GROUP_COST = 3 + PER_GROUP


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--max-age-days", type=int, default=90)
    args = ap.parse_args()
    key = os.environ.get("UNSPLASH_ACCESS_KEY")
    if not key:
        print("photos: UNSPLASH_ACCESS_KEY not set, skipping")
        return 0
    lib = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    groups: dict[str, list[dict]] = dict(lib.get("groups", {}))
    built: dict[str, str] = dict(lib.get("group_built", {}))
    if groups and not built:  # library written before per-group dates existed
        built = {g: lib.get("built_at", "") for g in groups}
    due = due_groups({"groups": groups, "group_built": built}, args.max_age_days)
    if not due:
        print("photos: library is recent, nothing to do")
        return 0

    session = requests.Session()
    session.headers.update({"Authorization": f"Client-ID {key}", "Accept-Version": "v1"})
    used = {p["id"] for g, ps in groups.items() if g not in due for p in ps}
    done = 0
    left = 1000

    def save() -> None:
        write_json(OUT, {"source": "Unsplash", "licence": "https://unsplash.com/license", "built_at": now_iso(), "group_built": built, "groups": groups})

    try:
        for group in due:
            if left < GROUP_COST:
                break
            picked: list[dict] = []
            for q in QUERIES[group]:
                if len(picked) >= PER_GROUP:
                    break
                resp = get(session, f"{API}/search/photos", query=q, orientation="landscape", per_page=10, content_filter="high")
                left = remaining(resp)
                for p in resp.json().get("results", []):
                    if p["id"] not in used and len(picked) < PER_GROUP:
                        used.add(p["id"])
                        picked.append(to_photo(p))
            # Unsplash asks apps to register a "download" when a photo is put to use.
            for photo in picked:
                left = remaining(get(session, photo["download_location"]))
            if picked:
                groups[group], built[group] = picked, now_iso()
                done += 1
                save()
    except RateLimited as exc:
        print(f"photos: Unsplash hourly limit ({exc}) reached; the rest will be fetched on the next run")
    todo = len(due_groups({"groups": groups, "group_built": built}, args.max_age_days))
    print(f"photos ok: {done} groups updated, {sum(len(v) for v in groups.values())} photos in library, {todo} groups still to fetch")
    return 0


if __name__ == "__main__":
    sys.exit(main())
