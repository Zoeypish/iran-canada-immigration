"""Shared helpers for the IRCC ingest scripts.

IRCC open data files are published under the Open Government Licence - Canada.
Layouts change from time to time, so every parser here finds columns by
keyword instead of by position and fails loudly when it cannot.
"""
from __future__ import annotations

import csv
import io
import json
import re
from datetime import datetime, timezone
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data"
COUNTRY_PATTERN = re.compile(r"^\s*iran\b", re.IGNORECASE)

MONTHS = {
    m: i + 1
    for i, names in enumerate(
        [
            ("jan", "january", "janv", "janvier"),
            ("feb", "february", "fév", "fev", "février"),
            ("mar", "march", "mars"),
            ("apr", "april", "avr", "avril"),
            ("may", "mai"),
            ("jun", "june", "juin"),
            ("jul", "july", "juil", "juillet"),
            ("aug", "august", "août", "aout"),
            ("sep", "sept", "september", "septembre"),
            ("oct", "october", "octobre"),
            ("nov", "november", "novembre"),
            ("dec", "december", "déc", "décembre"),
        ]
    )
    for m in names
}


def month_number(value: object) -> int | None:
    if value is None:
        return None
    if isinstance(value, (int, float)) and 1 <= int(value) <= 12:
        return int(value)
    text = str(value).strip().lower().rstrip(".")
    if text.isdigit() and 1 <= int(text) <= 12:
        return int(text)
    # "2024-03" or "Mar-2024" style labels
    m = re.match(r"^(\d{4})[-/](\d{1,2})$", text)
    if m:
        return int(m.group(2))
    word = re.split(r"[\s\-/]", text)[0]
    return MONTHS.get(word)


def year_number(value: object) -> int | None:
    if value is None:
        return None
    m = re.search(r"(19|20)\d{2}", str(value))
    return int(m.group(0)) if m else None


def parse_count(value: object) -> int | None:
    """IRCC hides values 0-5 as '--' and rounds others to the nearest 5."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return int(value)
    text = str(value).strip().replace(",", "").replace(" ", "").replace(" ", "")
    if text in {"", "--", "-", "..", "x", "X"}:
        return None
    try:
        return int(float(text))
    except ValueError:
        return None


def is_iran(value: object) -> bool:
    return bool(value) and bool(COUNTRY_PATTERN.match(str(value)))


def fetch(url: str, timeout: int = 120) -> bytes:
    resp = requests.get(url, timeout=timeout, headers={"User-Agent": "iran-canada-immigration-data/1.0"})
    resp.raise_for_status()
    return resp.content


def decode_text(raw: bytes) -> str:
    for enc in ("utf-8-sig", "utf-16", "cp1252", "latin-1"):
        try:
            text = raw.decode(enc)
            if "\x00" not in text:
                return text
        except UnicodeDecodeError:
            continue
    raise ValueError("Could not decode CSV text")


def read_csv_rows(raw: bytes) -> tuple[list[str], list[list[str]]]:
    text = decode_text(raw)
    sample = text[:5000]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
    except csv.Error:
        dialect = csv.excel
    rows = list(csv.reader(io.StringIO(text), dialect))
    rows = [r for r in rows if any(c.strip() for c in r)]
    if not rows:
        raise ValueError("CSV is empty")
    return [h.strip() for h in rows[0]], rows[1:]


def find_column(header: list[str], *keywords: str, exclude: tuple[str, ...] = ()) -> int | None:
    """Return the first column whose name contains all keywords (case-insensitive).
    English columns are preferred over French ones (IRCC files carry both)."""
    candidates = []
    for i, name in enumerate(header):
        low = name.lower()
        if all(k in low for k in keywords) and not any(x in low for x in exclude):
            candidates.append(i)
    if not candidates:
        return None
    for i in candidates:
        if not header[i].lower().startswith("fr"):
            return i
    return candidates[0]


def write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()
