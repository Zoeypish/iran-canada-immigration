"""Download IRCC 'Operational Processing' monthly XLSX files and extract the Iran row.

These workbooks are pivot tables: countries down the side, months across the top,
with one or more header rows (year, quarter, month, sometimes a status such as
Approved / Refused). The parser forward-fills the header rows, finds the Iran row
and turns every month column into a data point.

Writes data/ircc/ops_<key>.json. Run: python scripts/ingest/ingest_xlsx.py [--from-dir DIR]
"""
from __future__ import annotations

import argparse
import io
import re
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

SKIP_WORDS = ("total", "grand")
QUARTER = re.compile(r"^\s*(q[1-4]|quarter\s*[1-4]|t[1-4]|trimestre\s*[1-4])\s*$", re.IGNORECASE)


def parse_sheet(ws) -> dict | None:
    rows = [list(r) for r in ws.iter_rows(values_only=True)]
    iran_idx = label_col = None
    for i, row in enumerate(rows):
        for j, cell in enumerate(row[:4]):
            if is_iran(cell):
                iran_idx, label_col = i, j
                break
        if iran_idx is not None:
            break
    if iran_idx is None:
        return None

    # Header rows: rows above the first data row that contain a year or a month label.
    first_data = iran_idx
    for i in range(iran_idx - 1, -1, -1):
        cells = [c for c in rows[i][label_col + 1 :] if c not in (None, "")]
        if cells and all(isinstance(c, (int, float)) for c in cells) and not any(
            year_number(c) and 1990 < (year_number(c) or 0) < 2100 for c in cells[:2]
        ):
            first_data = i
        else:
            break
    header_rows = [r for r in rows[max(0, first_data - 8) : first_data] if any(c not in (None, "") for c in r[label_col + 1 :])]

    width = max(len(r) for r in rows)
    filled: list[list[str]] = []
    for hr in header_rows:
        hr = list(hr) + [None] * (width - len(hr))
        last = None
        line = []
        for j in range(width):
            v = hr[j]
            if v not in (None, ""):
                last = v
            line.append("" if j <= label_col else str(last if last is not None else ""))
        filled.append(line)

    iran_row = list(rows[iran_idx]) + [None] * width
    points = []
    for j in range(label_col + 1, width):
        labels = [line[j] for line in filled if line[j]]
        joined = " ".join(labels).lower()
        if not labels or any(w in joined for w in SKIP_WORDS):
            continue
        y = next((year_number(l) for l in labels if year_number(l)), None)
        m = next((month_number(l) for l in labels if not year_number(l) and month_number(l)), None)
        if m is None:  # combined labels such as "2024-03"
            m = next((month_number(l) for l in labels if year_number(l) and month_number(l)), None)
        n = parse_count(iran_row[j])
        if y is None or m is None or n is None:
            continue
        group = [l for l in labels if not year_number(l) and not month_number(l) and not QUARTER.match(l)]
        points.append({"month": f"{y:04d}-{m:02d}", "group": " / ".join(group) or None, "count": n})
    if not points:
        return None
    return {"sheet": ws.title, "row_label": str(rows[iran_idx][label_col]), "points": points}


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
