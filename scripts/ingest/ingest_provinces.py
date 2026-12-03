"""Collect provincial nominee invitation rounds and write a monthly summary per province.

For each province with a draws_url in data/provinces/programs.json, this downloads
the official page and reads any table that has a date column plus an
"invitations" or "score" column. Results go to data/provinces/draws.json.

If a page cannot be read (moved, new layout, site down), the province keeps the
draws it had and is marked status="error" with the time of the last attempt; the
site then shows "last checked" instead of wrong numbers.

With ANTHROPIC_API_KEY set, it also writes a short monthly summary per province
(English and Persian) from that province's draws and news of the last 45 days.
"""
from __future__ import annotations

import json
import os
import re
import sys
from datetime import date, datetime, timedelta
from html.parser import HTMLParser

from common import DATA, fetch, now_iso, write_json

PROGRAMS = DATA / "provinces" / "programs.json"
OUT = DATA / "provinces" / "draws.json"
NEWS = DATA / "news" / "ircc.json"
KEEP = 30


class _Tables(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.tables: list[list[list[str]]] = []
        self.stack: list[list[list[str]]] = []
        self.cell: list[str] | None = None

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.stack.append([])
        elif tag == "tr" and self.stack:
            self.stack[-1].append([])
        elif tag in ("td", "th") and self.stack:
            self.cell = []
        elif tag == "br" and self.cell is not None:
            self.cell.append(" ")

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None and self.stack and self.stack[-1]:
            self.stack[-1][-1].append(" ".join("".join(self.cell).split()))
            self.cell = None
        elif tag == "table" and self.stack:
            self.tables.append(self.stack.pop())

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)


def tables(html: str) -> list[list[list[str]]]:
    p = _Tables()
    p.feed(html)
    return [[r for r in t if r] for t in p.tables]


MONTHS = {m: i for i, m in enumerate(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], 1)}


def parse_date(text: str) -> str | None:
    text = text.strip().replace(",", " ").replace(".", " ")
    m = re.search(r"(\d{4})-(\d{1,2})-(\d{1,2})", text)
    if m:
        y, mo, d = map(int, m.groups())
    else:
        m = re.search(r"([A-Za-z]{3,})\s+(\d{1,2})\s+(\d{4})", text) or None
        if m:
            mo, d, y = MONTHS.get(m.group(1)[:3].lower()), int(m.group(2)), int(m.group(3))
        else:
            m = re.search(r"(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})", text)
            if not m:
                return None
            d, mo, y = int(m.group(1)), MONTHS.get(m.group(2)[:3].lower()), int(m.group(3))
    try:
        return date(y, mo, d).isoformat() if mo else None
    except ValueError:
        return None


def parse_int(text: str) -> int | None:
    m = re.search(r"\d[\d,\s]*", text)
    if not m:
        return None
    digits = re.sub(r"[,\s]", "", m.group(0))
    return int(digits) if digits else None


def _col(header: list[str], words: tuple[str, ...], skip: tuple[int | None, ...] = ()) -> int | None:
    for i, h in enumerate(header):
        if i in skip:
            continue
        if any(w in h.lower() for w in words):
            return i
    return None


def draws_from_html(html: str) -> list[dict]:
    """Read every table that looks like a list of invitation rounds."""
    out = []
    for table in tables(html):
        if len(table) < 2:
            continue
        header = table[0]
        c_date = _col(header, ("date",))
        # A header such as "Date issued" must not also be read as the invitations column
        # (Ontario's table did this, so "December 1, 2026" became 12026 invitations).
        c_inv = _col(header, ("invitation", "invited", "number of", "itas", "issued"), (c_date,))
        c_score = _col(header, ("score", "minimum", "points", "crs", "ranking"), (c_date, c_inv))
        c_stream = _col(header, ("stream", "category", "program", "occupation", "sector"), (c_date, c_inv, c_score))
        if c_date is None or (c_inv is None and c_score is None):
            continue
        for row in table[1:]:
            if c_date >= len(row):
                continue
            d = parse_date(row[c_date])
            if not d:
                continue
            cell = lambda c: row[c] if c is not None and c < len(row) else ""  # noqa: E731
            out.append({
                "date": d,
                "stream": cell(c_stream),
                "invited": parse_int(cell(c_inv)),
                "min_score": parse_int(cell(c_score)),
            })
    seen, unique = set(), []
    for dr in sorted(out, key=lambda x: x["date"], reverse=True):
        key = (dr["date"], dr["stream"], dr["invited"], dr["min_score"])
        if key not in seen:
            seen.add(key)
            unique.append(dr)
    return unique[:KEEP]


def summarise(client, key: str, name: str, draws: list[dict], news: list[dict]) -> dict | None:
    if not draws and not news:
        return None
    lines = [f"Draw {d['date']}: {d['stream'] or 'general'}, invited {d['invited']}, minimum score {d['min_score']}" for d in draws]
    lines += [f"News {n['published']}: {n['title_en']} - {n.get('summary_en', '')}" for n in news]
    schema = {
        "type": "object",
        "properties": {
            "summary_en": {"type": "string", "description": "2-4 plain sentences on what happened this month for immigration to the province."},
            "summary_fa": {"type": "string", "description": "The same summary in natural Persian, using ی and ک."},
        },
        "required": ["summary_en", "summary_fa"],
        "additionalProperties": False,
    }
    response = client.beta.messages.create(
        model="claude-opus-5-5",
        max_tokens=4000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "low", "format": {"type": "json_schema", "schema": schema}},
        system="You summarise official provincial immigration activity for a bilingual Persian/English website. Use only the facts given; no advice, no predictions.",
        messages=[{"role": "user", "content": f"Province: {name}\nLast 45 days:\n" + "\n".join(lines)}],
    )
    if response.stop_reason == "refusal":
        return None
    data = json.loads(next(b.text for b in response.content if b.type == "text"))
    data["summary_fa"] = data["summary_fa"].replace("ي", "ی").replace("ك", "ک")
    data["month"] = date.today().strftime("%Y-%m")
    return data


def main() -> int:
    programs = json.loads(PROGRAMS.read_text(encoding="utf-8"))["provinces"]
    old = json.loads(OUT.read_text(encoding="utf-8"))["provinces"] if OUT.exists() else {}
    result: dict[str, dict] = {}
    for p in programs:
        key, prev = p["key"], old.get(p["key"], {})
        entry = {**prev, "source": p["draws_url"], "checked_at": now_iso()}
        if not p["draws_url"]:
            entry.update(status="no_source", draws=prev.get("draws", []))
        else:
            try:
                draws = draws_from_html(fetch(p["draws_url"], timeout=60).decode("utf-8", "replace"))
                if draws:
                    entry.update(status="ok", draws=draws, updated_at=now_iso())
                else:
                    entry.update(status="no_table", draws=prev.get("draws", []))
            except Exception as exc:  # keep the old numbers if the page is down or moved
                print(f"provinces: {key}: {exc}")
                entry.update(status="error", draws=prev.get("draws", []))
        result[key] = entry
        print(f"provinces: {key}: {entry['status']}, {len(entry.get('draws', []))} draws")

    if os.environ.get("ANTHROPIC_API_KEY"):
        import anthropic

        client = anthropic.Anthropic()
        news = json.loads(NEWS.read_text(encoding="utf-8"))["items"] if NEWS.exists() else []
        since = (date.today() - timedelta(days=45)).isoformat()
        month = date.today().strftime("%Y-%m")
        for p in programs:
            entry = result[p["key"]]
            if entry.get("monthly", {}).get("month") == month:
                continue
            recent_draws = [d for d in entry.get("draws", []) if d["date"] >= since]
            recent_news = [n for n in news if n.get("relevant") and p["key"] in n.get("provinces", []) and n["published"] >= since]
            try:
                summary = summarise(client, p["key"], p["program_name"]["en"], recent_draws, recent_news)
            except Exception as exc:
                print(f"provinces: summary {p['key']}: {exc}")
                continue
            if summary:
                entry["monthly"] = summary

    write_json(OUT, {"built_at": now_iso(), "provinces": result})
    return 0


if __name__ == "__main__":
    sys.exit(main())
