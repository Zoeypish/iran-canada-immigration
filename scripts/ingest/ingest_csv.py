"""Download IRCC monthly CSV files and keep only rows for Iranian citizens.

Writes data/ircc/<key>.json. Run: python scripts/ingest/ingest_csv.py [--from-dir DIR]
--from-dir reads already-downloaded files (named as in the URL) instead of fetching.
"""
from __future__ import annotations

import argparse
import sys
from collections import defaultdict
from pathlib import Path

from common import (
    DATA,
    fetch,
    find_column,
    is_iran,
    month_number,
    now_iso,
    parse_count,
    read_csv_rows,
    write_json,
    year_number,
)

BASE = "https://www.ircc.canada.ca/opendata-donneesouvertes/data/"

DATASETS = {
    "pr_by_category": {
        "file": "ODP-PR-Citz_immcat.csv",
        "title": "Permanent residents admitted, by immigration category",
        "dataset_page": "https://open.canada.ca/data/en/dataset/f7e5498e-0ad8-4417-85c9-9b8aff9b9eda",
        "category": True,
    },
    "pr_total": {
        "file": "ODP-PR-Citz.csv",
        "title": "Permanent residents admitted",
        "dataset_page": "https://open.canada.ca/data/en/dataset/f7e5498e-0ad8-4417-85c9-9b8aff9b9eda",
        "category": False,
    },
    "study_permits": {
        "file": "ODP-TR-Study-IS_CITZ.csv",
        "title": "Study permit holders, by month the permit became effective",
        "dataset_page": "https://open.canada.ca/data/en/dataset/90115b00-f9b8-49e8-afa3-b4cff8facaee",
        "category": False,
    },
}

ROUNDING_NOTE = (
    "IRCC rounds these figures to the nearest 5 and hides values from 0 to 5, "
    "so totals are approximate."
)


def parse(raw: bytes, with_category: bool) -> dict:
    header, rows = read_csv_rows(raw)
    country = find_column(header, "citizenship") or find_column(header, "country")
    year = find_column(header, "year")
    month = find_column(header, "month")
    value = (
        find_column(header, "total")
        or find_column(header, "count")
        or find_column(header, "sum")
        or find_column(header, "value")
    )
    category = None
    if with_category:
        category = find_column(header, "categ", exclude=("sub",)) or find_column(header, "program")
    missing = [n for n, c in (("country", country), ("year", year), ("value", value)) if c is None]
    if with_category and category is None:
        missing.append("category")
    if missing:
        raise ValueError(f"Could not find columns {missing} in header {header}")

    monthly: dict[str, int] = defaultdict(int)
    by_category: dict[tuple[int, str], int] = defaultdict(int)
    matched = 0
    for row in rows:
        if len(row) <= max(c for c in (country, year, value) if c is not None):
            continue
        if not is_iran(row[country]):
            continue
        y = year_number(row[year])
        n = parse_count(row[value])
        if y is None or n is None:
            continue
        matched += 1
        m = month_number(row[month]) if month is not None else None
        if m:
            monthly[f"{y:04d}-{m:02d}"] += n
        if category is not None:
            by_category[(y, row[category].strip())] += n
    if matched == 0:
        raise ValueError("No rows for Iran found; the file layout may have changed")

    out = {
        "columns_used": {
            "country": header[country],
            "year": header[year],
            "month": header[month] if month is not None else None,
            "value": header[value],
            "category": header[category] if category is not None else None,
        },
        "monthly": [{"month": k, "count": monthly[k]} for k in sorted(monthly)],
    }
    if category is not None:
        out["by_category"] = [
            {"year": y, "category": c, "count": n} for (y, c), n in sorted(by_category.items())
        ]
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-dir", type=Path)
    ap.add_argument("--out-dir", type=Path, default=DATA / "ircc")
    args = ap.parse_args()
    failures = 0
    for key, spec in DATASETS.items():
        url = BASE + spec["file"]
        try:
            raw = (args.from_dir / spec["file"]).read_bytes() if args.from_dir else fetch(url)
            parsed = parse(raw, spec["category"])
        except Exception as exc:  # keep going so one broken file doesn't block the others
            print(f"[{key}] FAILED: {exc}", file=sys.stderr)
            failures += 1
            continue
        write_json(
            args.out_dir / f"{key}.json",
            {
                "key": key,
                "title": spec["title"],
                "country": "Iran",
                "source_url": url,
                "dataset_page": spec["dataset_page"],
                "licence": "Open Government Licence - Canada",
                "note": ROUNDING_NOTE,
                "fetched_at": now_iso(),
                **parsed,
            },
        )
        print(f"[{key}] ok: {len(parsed['monthly'])} months")
    return 1 if failures == len(DATASETS) else 0


if __name__ == "__main__":
    sys.exit(main())
