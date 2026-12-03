"""Tests for news tagging and the brief quality check (no network)."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts" / "ingest"))

from news_enrich import enrich, is_relevant, provinces_for, slugify, topic_for  # noqa: E402
from translate_news import check, normalise_fa, release_text  # noqa: E402


def item(title, summary="", id_=None, published="2026-10-16"):
    return {"id": id_ or title, "title_en": title, "summary_en": summary, "published": published, "url": "https://x"}


def test_advisories_and_off_topic_are_dropped():
    assert not is_relevant(item("Minister Diab to make an announcement in Kitchener", "immigration"))
    assert not is_relevant(item("The Government of Canada extends the federal fuel excise tax relief"))
    assert not is_relevant(item("Minister highlights sport investments", "immigration"))
    assert is_relevant(item("Canada expands online passport renewal to all eligible adults"))
    assert is_relevant(item("Changes to Express Entry for high-wage occupations"))


def test_topics():
    assert topic_for(item("New penalties for fraudulent immigration representatives")) == "fraud-alerts"
    assert topic_for(item("Canada proposes new regulations to modernize the asylum process")) == "refugees"
    assert topic_for(item("Changes to Express Entry for high-wage occupations")) == "express-entry"
    assert topic_for(item("Visa changes for travellers from Indonesia")) == "visas-travel"
    assert topic_for(item("Building a stronger Canada through a well-managed immigration system")) == "policy"


def test_provinces_from_place_names():
    assert provinces_for(item("Announcement in Winnipeg", "Canada and Manitoba")) == ["manitoba"]
    assert provinces_for(item("Event in Kitchener, Ontario")) == ["ontario"]


def test_slugs_are_stable_unique_and_avoid_topic_names():
    assert slugify("Canada strengthens Indo‑Pacific ties!") == "canada-strengthens-indo-pacific-ties"
    items = [item("Study", id_="a"), item("Study now", id_="b"), {**item("Old", id_="c"), "slug": "kept"}]
    out = enrich(items)
    assert out[0]["slug"] == "study-2"  # "study" is a topic page
    assert out[1]["slug"] == "study-now"
    assert out[2]["slug"] == "kept"


def test_repeated_headlines_are_merged():
    out = enrich([
        item("Passport renewal goes online (Toronto)", "passport", id_="a"),
        item("Passport renewal goes online", "passport", id_="b", published="2026-07-28"),
        item("Projects aimed at X", "immigration", id_="c", published="2026-07-06"),
    ])
    assert out[0]["relevant"] and not out[1]["relevant"] and out[1]["duplicate_of"] == "a"
    assert out[2]["relevant"]


def test_release_text_reads_main_only():
    html = "<nav><p>menu</p></nav><main><h1>Title</h1><p>Hello <b>world</b></p><script>x()</script></main><p>footer</p>"
    assert release_text(html) == "Title\nHello world"


def test_quality_check():
    good = {
        "title_fa": "تغییرات اکسپرس انتری", "summary_fa": "خلاصه کوتاه خبر", "brief_fa": "متن فارسی خبر",
        "brief_en": "word " * 80, "points_en": ["a", "b", "c"], "points_fa": ["الف", "ب", "ج"],
    }
    assert check(good) == []
    assert "title_fa has no Persian text" in check({**good, "title_fa": "Express Entry changes"})
    assert "points_fa does not match points_en" in check({**good, "points_fa": ["الف"]})
    assert normalise_fa("كانادا يك") == "کانادا یک"


# ---- Provincial draws ----------------------------------------------------------

from ingest_provinces import draws_from_html, parse_date  # noqa: E402


def test_draw_tables_are_read():
    html = """
    <table><tr><th>Menu</th></tr><tr><td>Home</td></tr></table>
    <table>
      <tr><th>Date</th><th>Stream</th><th>Number of invitations</th><th>Minimum score</th></tr>
      <tr><td>November 25, 2026</td><td>Tech</td><td>1,200</td><td>480</td></tr>
      <tr><td>2026-11-02</td><td>Health<br>care</td><td>85</td><td>115 points</td></tr>
      <tr><td>not a date</td><td>x</td><td>1</td><td>1</td></tr>
    </table>"""
    assert draws_from_html(html) == [
        {"date": "2026-11-25", "stream": "Tech", "invited": 1200, "min_score": 480},
        {"date": "2026-11-02", "stream": "Health care", "invited": 85, "min_score": 115},
    ]


def test_dates():
    assert parse_date("Nov. 3, 2026") == "2026-11-03"
    assert parse_date("3 November 2026") == "2026-11-03"
    assert parse_date("2026-02-30") is None


def test_news_feed_down_keeps_existing(monkeypatch):
    import ingest_news

    calls = []

    def boom(url, timeout=120):
        calls.append(url)
        raise TimeoutError("read timed out")

    monkeypatch.setattr(ingest_news, "fetch", boom)
    monkeypatch.setattr(ingest_news.time, "sleep", lambda s: None)
    monkeypatch.setattr(ingest_news, "write_json", lambda *a, **k: (_ for _ in ()).throw(AssertionError("should not write")))
    monkeypatch.setattr(ingest_news.sys, "argv", ["ingest_news.py"])
    assert ingest_news.main() == 0
    assert len(calls) == 3


def test_photos_stop_at_rate_limit_and_resume(monkeypatch, tmp_path):
    import fetch_photos as fp

    class Resp:
        def __init__(self, status=200, body=None, left=40):
            self.status_code, self._body = status, body or {}
            self.headers = {"X-Ratelimit-Remaining": str(left), "X-Ratelimit-Limit": "50"}

        def json(self):
            return self._body

        def raise_for_status(self):
            pass

    n = {"calls": 0}

    def photo(i):
        return {"id": f"p{i}", "urls": {"raw": "r"}, "user": {"name": "a", "links": {"html": "h"}}, "links": {"html": "h", "download_location": "d"}}

    def fake_get(self, url, params=None, timeout=30):
        n["calls"] += 1
        if n["calls"] > 20:
            return Resp(status=403)
        if "search" in url:
            return Resp(body={"results": [photo(n["calls"] * 100 + i) for i in range(10)]})
        return Resp()

    monkeypatch.setattr(fp, "OUT", tmp_path / "photos.json")
    monkeypatch.setattr(fp.requests.Session, "get", fake_get)
    monkeypatch.setenv("UNSPLASH_ACCESS_KEY", "k")
    monkeypatch.setattr(fp.sys, "argv", ["fetch_photos.py"])
    assert fp.main() == 0
    lib = json.loads((tmp_path / "photos.json").read_text())
    first = set(lib["groups"])
    assert 0 < len(first) < len(fp.QUERIES)
    n["calls"] = 0
    assert fp.main() == 0
    lib = json.loads((tmp_path / "photos.json").read_text())
    assert first < set(lib["groups"])
