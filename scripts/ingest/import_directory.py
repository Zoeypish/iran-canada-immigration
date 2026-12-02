"""Build data/directory/representatives.json from data/directory/sources/*.csv.

Every row must come from an official register (CICC for consultants, a provincial
law society for lawyers) and link to the person's official entry in register_url.
Only facts from those registers belong here: licence status and discipline records.
No ratings, approval rates or user reviews.

CSV columns:
  kind               consultant | lawyer
  name               as shown on the register
  licence_number     e.g. R123456 for a CICC licensee, or the law society number
  regulator          CICC | LSO | LSBC | Barreau | LSA | ...
  status             active | suspended | revoked | inactive | other text from the register
  city, province     business address city and two-letter province code
  languages          semicolon separated, e.g. "English; Persian"
  firm               optional
  register_url       https link to the official register entry (required)
  last_verified      YYYY-MM-DD when the entry was last checked against the register
  discipline_date, discipline_summary, discipline_url
                     optional; repeat the row (same licence_number) for each decision
"""
from __future__ import annotations

import csv
import re
import sys
from pathlib import Path

from common import DATA, now_iso, write_json

SRC = DATA / "directory" / "sources"
OUT = DATA / "directory" / "representatives.json"
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def load() -> tuple[list[dict], list[str]]:
    people: dict[tuple[str, str], dict] = {}
    errors: list[str] = []
    for path in sorted(SRC.glob("*.csv")):
        with path.open(encoding="utf-8-sig", newline="") as fh:
            for n, row in enumerate(csv.DictReader(fh), start=2):
                where = f"{path.name}:{n}"
                row = {k: (v or "").strip() for k, v in row.items()}
                if not row.get("name"):
                    continue
                if row["kind"] not in ("consultant", "lawyer"):
                    errors.append(f"{where}: kind must be consultant or lawyer")
                    continue
                if not row["register_url"].startswith("https://"):
                    errors.append(f"{where}: register_url must be an https link to the official register")
                    continue
                if row["last_verified"] and not DATE.match(row["last_verified"]):
                    errors.append(f"{where}: last_verified must be YYYY-MM-DD")
                    continue
                key = (row["regulator"], row["licence_number"] or row["name"])
                person = people.setdefault(
                    key,
                    {
                        "id": re.sub(r"[^a-z0-9]+", "-", f"{row['regulator']}-{row['licence_number'] or row['name']}".lower()).strip("-"),
                        "kind": row["kind"],
                        "name": row["name"],
                        "licence_number": row["licence_number"],
                        "regulator": row["regulator"],
                        "status": row["status"].lower(),
                        "city": row["city"],
                        "province": row["province"].upper(),
                        "languages": [l.strip() for l in row["languages"].split(";") if l.strip()],
                        "firm": row["firm"],
                        "register_url": row["register_url"],
                        "last_verified": row["last_verified"],
                        "discipline": [],
                    },
                )
                if row.get("discipline_summary"):
                    person["discipline"].append(
                        {
                            "date": row.get("discipline_date", ""),
                            "summary": row["discipline_summary"],
                            "url": row.get("discipline_url", ""),
                        }
                    )
    return sorted(people.values(), key=lambda p: p["name"].lower()), errors


def main() -> int:
    people, errors = load()
    for e in errors:
        print("ERROR", e, file=sys.stderr)
    write_json(OUT, {"generated_at": now_iso(), "count": len(people), "people": people})
    print(f"directory ok: {len(people)} people, {len(errors)} rows rejected")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
