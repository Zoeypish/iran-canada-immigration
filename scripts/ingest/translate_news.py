"""Write the site's own brief for each relevant IRCC story, in English and Persian.

For every relevant story without a brief yet, this script downloads the full
release from canada.ca, asks Claude for a short original summary, key points and
a Persian version, checks the result, and stores it in data/news/ircc.json.
Stories an editor has marked reviewed=true keep their Persian text.

Needs ANTHROPIC_API_KEY (a GitHub Actions secret). Without it the script exits
quietly and the site keeps showing what it already has.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from html.parser import HTMLParser

from common import fetch, now_iso, write_json
from ingest_news import OUT

MODEL = "claude-opus-5-5"
MAX_PER_RUN = 25
PERSIAN = re.compile(r"[؀-ۿ]")
LATIN_WORD = re.compile(r"[A-Za-z]{4,}")

# Official names readers search for in both forms. The model keeps these spellings.
GLOSSARY = """\
Express Entry = اکسپرس انتری (Express Entry)
Comprehensive Ranking System (CRS) = سیستم رتبه‌بندی جامع (CRS)
Provincial Nominee Program (PNP) = برنامه نامزدی استانی (PNP)
permanent resident / permanent residence = مقیم دائم / اقامت دائم
work permit = اجازه کار
study permit = ویزای تحصیلی (اجازه تحصیل)
Post-Graduation Work Permit (PGWP) = اجازه کار پس از تحصیل (PGWP)
visitor visa (temporary resident visa) = ویزای توریستی (ویزای اقامت موقت)
asylum claim = درخواست پناهندگی
refugee = پناهنده
citizenship = شهروندی
IRCC = اداره مهاجرت، پناهندگی و شهروندی کانادا (IRCC)
immigration levels plan = برنامه سطح مهاجرت
licensed immigration consultant (RCIC) = مشاور رسمی مهاجرت (RCIC)
Francophone = فرانسوی‌زبان
"""

SYSTEM = f"""You write short, accurate news briefs for a bilingual (Persian and English) website about \
Canadian immigration for Iranian readers. You work only from the official release you are given: \
never add facts, numbers, dates or advice that are not in it. Write plainly, for people who are not lawyers.

Persian: write natural, standard Persian (not a word-for-word translation), using the Persian letters \
ی and ک (never Arabic ي or ك) and a zero-width non-joiner where Persian needs one (می‌شود). \
Use these official terms, keeping the English name in brackets the first time where shown:
{GLOSSARY}"""

SCHEMA = {
    "type": "object",
    "properties": {
        "brief_en": {"type": "string", "description": "Original summary in English, 120-220 words, 2-3 short paragraphs separated by blank lines."},
        "points_en": {"type": "array", "items": {"type": "string"}, "description": "3-5 key points: what changed, who it affects, when."},
        "meta_en": {"type": "string", "description": "One-sentence description for search results, at most 155 characters."},
        "title_fa": {"type": "string", "description": "Persian headline, at most 70 characters, main term first."},
        "summary_fa": {"type": "string", "description": "Persian one-sentence description for cards and search results, at most 160 characters."},
        "brief_fa": {"type": "string", "description": "The brief in Persian, same content as brief_en."},
        "points_fa": {"type": "array", "items": {"type": "string"}, "description": "The key points in Persian, same order as points_en."},
    },
    "required": ["brief_en", "points_en", "meta_en", "title_fa", "summary_fa", "brief_fa", "points_fa"],
    "additionalProperties": False,
}


class _MainText(HTMLParser):
    """Collect paragraph-level text inside <main> (canada.ca puts the release there)."""

    BLOCKS = {"p", "li", "h1", "h2", "h3"}

    def __init__(self) -> None:
        super().__init__()
        self.depth = 0
        self.skip = 0
        self.parts: list[str] = []
        self.buf: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag == "main":
            self.depth += 1
        if tag in ("script", "style", "nav", "aside"):
            self.skip += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style", "nav", "aside") and self.skip:
            self.skip -= 1
        if self.depth and tag in self.BLOCKS:
            text = " ".join("".join(self.buf).split())
            if text:
                self.parts.append(text)
            self.buf = []
        if tag == "main" and self.depth:
            self.depth -= 1

    def handle_data(self, data):
        if self.depth and not self.skip:
            self.buf.append(data)


def release_text(html: str, limit: int = 12000) -> str:
    parser = _MainText()
    parser.feed(html)
    text = "\n".join(parser.parts)
    return text[:limit]


def normalise_fa(text: str) -> str:
    return text.replace("ي", "ی").replace("ك", "ک").replace("ى", "ی").strip()


def check(result: dict) -> list[str]:
    """Return problems that keep a brief from being published."""
    problems = []
    for key in ("title_fa", "summary_fa", "brief_fa"):
        value = result.get(key, "")
        if not PERSIAN.search(value):
            problems.append(f"{key} has no Persian text")
        # Mostly-English output in a Persian field means the translation failed.
        elif len(LATIN_WORD.findall(value)) > max(6, len(value.split()) // 3):
            problems.append(f"{key} is mostly Latin script")
    if len(result.get("brief_en", "").split()) < 60:
        problems.append("brief_en is too short")
    if not 2 <= len(result.get("points_en", [])) <= 6:
        problems.append("points_en should have 3-5 items")
    if len(result.get("points_fa", [])) != len(result.get("points_en", [])):
        problems.append("points_fa does not match points_en")
    return problems


def write_brief(client, item: dict, source: str) -> dict:
    response = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "medium", "format": {"type": "json_schema", "schema": SCHEMA}},
        system=SYSTEM,
        messages=[
            {
                "role": "user",
                "content": (
                    f"Headline: {item['title_en']}\nPublished: {item['published']}\n"
                    f"Official summary: {item.get('summary_en', '')}\n\nFull release:\n{source}"
                ),
            }
        ],
    )
    if response.stop_reason == "refusal":
        raise RuntimeError("model declined")
    text = next(b.text for b in response.content if b.type == "text")
    result = json.loads(text)
    for key in ("title_fa", "summary_fa", "brief_fa"):
        result[key] = normalise_fa(result[key])
    result["points_fa"] = [normalise_fa(p) for p in result["points_fa"]]
    return result


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=MAX_PER_RUN)
    args = ap.parse_args()

    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("translate: ANTHROPIC_API_KEY not set, skipping")
        return 0
    import anthropic  # imported here so the other ingest scripts run without it

    client = anthropic.Anthropic()
    data = json.loads(OUT.read_text(encoding="utf-8"))
    todo = [i for i in data["items"] if i.get("relevant") and not i.get("brief_en")][: args.limit]
    done = failed = 0
    for item in todo:
        try:
            source = release_text(fetch(item["url"], timeout=60).decode("utf-8", "replace")) or item.get("summary_en", "")
            result = write_brief(client, item, source)
        except Exception as exc:  # one bad story must not stop the rest
            print(f"translate: {item['slug']}: {exc}")
            failed += 1
            continue
        problems = check(result)
        if problems:
            print(f"translate: {item['slug']} held back: {'; '.join(problems)}")
            failed += 1
            continue
        reviewed = item.get("reviewed", False)
        for key, value in result.items():
            if reviewed and key in ("title_fa", "summary_fa", "brief_fa", "points_fa") and item.get(key):
                continue
            item[key] = value
        item["machine_translated"] = not reviewed
        item["briefed_at"] = now_iso()
        done += 1
        write_json(OUT, data)  # save as we go so a later failure keeps earlier work
    print(f"translate ok: {done} written, {failed} failed, {len(todo) - done - failed} skipped")
    return 0


if __name__ == "__main__":
    sys.exit(main())
