"""Download IRCC 'Operational Processing' monthly XLSX files and extract the Iran row.

These workbooks are tables with countries down the side and months across the top:
a year row, a month row (with a "Total" column after each December), then one row per
country. The parser finds the month row, carries each year forward, and reads the Iran row.

Writes data/ircc/ops_<key>.json. Run: python scripts/ingest/ingest_xlsx.py [--from-dir DIR]
"""
from __future__ import annotations

import argparse
import io
import sys
from pathlib import Path
from urllib.parse import quote

from openpyxl import load_workbook

from common import DATA, fetch, is_iran, month_number, now_iso, parse_count, write_json, year_number

BASE = "https://www.ircc.canada.ca/opendata-donneesouvertes/data/"
PAGE = "https://open.canada.ca/data/en/dataset/9b34e712-513f-44e9-babf-9df4f7256550"

DATASETS = {
    "pr_intake": ("Open Data - OPS PR Intake en.xlsx", "Permanent residence applications received"),
    "pr_issued": ("Open Data - OPS COPR Issued en.xlsx", "Permanent resident visas and confirmations issued"),
    "sp_finalized": ("Open Data - OPS SP Processed en.xlsx", "New study permit applications finalized"),
    "tr_finalized": ("Open Data - OPS TR Processed en.xlsx", "Temporary resident applications finalized"),
    "tr_intake": ("Open Data - OPS TRV Intake en.xlsx", "Temporary resident applications received"),
    "tr_approved": ("Open Data - OPS TR Approved en.xlsx", "Temporary resident applications and extensions approved"),
    "visitor_visas": ("Open Data - OPS TRV V-1 Approved en.xlsx", "Visitor visas approved"),
}



def _is_month_label(c) -> bool:
    return isinstance(c, str) and month_number(c) is not None and year_number(c) is None


def parse_sheet(ws) -> dict | None:
    """Layout (checked against the real files, Dec 2026):

        row k:    None | 2023 | None ... | 2024 | ...      (year, first month column only)
        row k+1:  None | January | February ... | Total | January ...
        row k+2:  Total | ...
        rows:     Afghanistan | ... ; Iran | ...
    Values '--' are suppressed (0 to 5) and figures are rounded to 5.
    """
    rows = [list(r) for r in ws.iter_rows(values_only=True)]
    month_row = next((i for i, r in enumerate(rows[:30]) if sum(_is_month_label(c) for c in r) >= 3), None)
    if month_row is None:
        return None
    year_row = next(
        (i for i in range(month_row - 1, -1, -1) if any(isinstance(c, (int, float)) and 1990 < c < 2100 for c in rows[i] if c is not None)),
        None,
    )
    iran = next((r for r in rows[month_row + 1 :] if r and is_iran(r[0])), None)
    if year_row is None or iran is None:
        return None
    years = rows[year_row]
    months = rows[month_row]
    points = []
    year = None
    for j in range(1, len(months)):
        y = years[j] if j < len(years) else None
        if isinstance(y, (int, float)) and 1990 < y < 2100:
            year = int(y)
        m = month_number(months[j]) if _is_month_label(months[j]) else None
        if year is None or m is None or j >= len(iran):
            continue  # "Total" columns and blanks
        n = parse_count(iran[j])
        if n is None:
            continue
        points.append({"month": f"{year:04d}-{m:02d}", "count": n})
    if not points:
        return None
    return {"sheet": ws.title, "row_label": str(iran[0]).strip(), "points": points}


def parse(raw: bytes) -> dict:
    wb = load_workbook(io.BytesIO(raw), read_only=True, data_only=True)
    for ws in wb.worksheets:
        result = parse_sheet(ws)
        if result:
            return result
    raise ValueError("No Iran row with monthly columns found in any sheet")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-dir", type=Path)
    ap.add_argument("--out-dir", type=Path, default=DATA / "ircc")
    args = ap.parse_args()
    failures = 0
    for key, (fname, title) in DATASETS.items():
        url = BASE + quote(fname)
        try:
            raw = (args.from_dir / fname).read_bytes() if args.from_dir else fetch(url)
            parsed = parse(raw)
        except Exception as exc:
            print(f"[{key}] FAILED: {exc}", file=sys.stderr)
            failures += 1
            continue
        write_json(
            args.out_dir / f"ops_{key}.json",
            {
                "key": f"ops_{key}",
                "title": title,
                "country": "Iran",
                "source_url": url,
                "dataset_page": PAGE,
                "licence": "Open Government Licence - Canada",
                "fetched_at": now_iso(),
                **parsed,
            },
        )
        print(f"[{key}] ok: {len(parsed['points'])} points from sheet {parsed['sheet']!r}")
    return 1 if failures == len(DATASETS) else 0


if __name__ == "__main__":
    sys.exit(main())
