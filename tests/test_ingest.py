"""Parser tests against small synthetic files shaped like IRCC's published layouts.
The fixtures are made up for testing only; they are never written to data/."""
import io
import sys
from pathlib import Path

from openpyxl import Workbook

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts" / "ingest"))

import ingest_csv  # noqa: E402
import ingest_xlsx  # noqa: E402

CSV = """EN_YEAR,EN_QUARTER,EN_MONTH,EN_COUNTRY_OF_CITIZENSHIP,EN_IMMIGRATION_CATEGORY,FR_PAYS_DE_CITOYENNETE,TOTAL
2024,Q1,Jan,Iran,Economic,Iran,"1,200"
2024,Q1,Jan,Iran,Family,Iran,300
2024,Q1,Feb,Iran,Economic,Iran,--
2024,Q1,Feb,Iraq,Economic,Irak,50
2025,Q1,Mar,"Iran, Islamic Republic of",Refugee,Iran,25
"""


def test_csv_filters_iran_and_aggregates():
    out = ingest_csv.parse(CSV.encode(), with_category=True)
    assert out["monthly"] == [
        {"month": "2024-01", "count": 1500},
        {"month": "2025-03", "count": 25},
    ]
    cats = {(r["year"], r["category"]): r["count"] for r in out["by_category"]}
    assert cats == {(2024, "Economic"): 1200, (2024, "Family"): 300, (2025, "Refugee"): 25}
    assert out["columns_used"]["country"] == "EN_COUNTRY_OF_CITIZENSHIP"


def test_csv_without_iran_fails_loudly():
    try:
        ingest_csv.parse(b"EN_YEAR,EN_MONTH,EN_COUNTRY_OF_CITIZENSHIP,TOTAL\n2024,Jan,Iraq,5\n", False)
    except ValueError as e:
        assert "No rows for Iran" in str(e)
    else:
        raise AssertionError("expected failure")


def _workbook(rows):
    wb = Workbook()
    ws = wb.active
    for r in rows:
        ws.append(r)
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


def test_xlsx_pivot_with_status_groups():
    raw = _workbook([
        ["Source Countries - Applications Finalized"],
        [None, 2024, None, None, None, None],
        [None, "Q1", None, None, None, "Q1 Total"],
        [None, "Jan", None, "Feb", None, None],
        ["Country of Citizenship", "Approved", "Refused", "Approved", "Refused", None],
        ["India", 10, 5, 12, 6, 33],
        ["Iran", 100, 40, "--", 30, 170],
    ])
    out = ingest_xlsx.parse(raw)
    assert {"month": "2024-01", "group": "Approved", "count": 100} in out["points"]
    assert {"month": "2024-01", "group": "Refused", "count": 40} in out["points"]
    assert {"month": "2024-02", "group": "Refused", "count": 30} in out["points"]
    assert len(out["points"]) == 3  # suppressed '--' and the total column are dropped


def test_xlsx_simple_months():
    raw = _workbook([
        [None, "2025-01", "2025-02", "Total"],
        ["Iran", 7, 9, 16],
    ])
    out = ingest_xlsx.parse(raw)
    assert out["points"] == [
        {"month": "2025-01", "group": None, "count": 7},
        {"month": "2025-02", "group": None, "count": 9},
    ]


import ingest_news  # noqa: E402

ATOM = b"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>News</title>
<entry><id>https://example.org/a</id><title>Change to study permits</title>
<link href="https://example.org/a"/><published>2026-11-20T10:00:00Z</published><summary>Short text</summary></entry>
</feed>"""


def test_news_merge_keeps_persian_fields():
    incoming = ingest_news.parse_atom(ATOM)
    assert incoming[0]["published"] == "2026-11-20"
    existing = [{**incoming[0], "title_fa": "x", "summary_fa": "y", "reviewed": True, "tags": ["study"]}]
    merged = ingest_news.merge(existing, incoming)
    assert merged[0]["title_fa"] == "x" and merged[0]["reviewed"] is True
