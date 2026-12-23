# Iranian Immigration Status in Canada

A Persian and English information site about the immigration status of Iranian nationals in Canada.
The research and plan behind it: https://claude.ai/artifact/9CTVHuWEN1WJdfL1qGYwR7

## What is in it

| Page | Content | Data source |
| --- | --- | --- |
| `/fa/`, `/en/` | Monthly IRCC figures for Iranian citizens: new permanent residents (total and by program), new study permit holders, applications received and finalized | IRCC open data on open.canada.ca (Open Government Licence – Canada) |
| `/directory/` | Licensed consultants and lawyers with licence status and discipline records. No ratings or approval rates | CICC register and provincial law societies (CSV you maintain, see below) |
| `/screening/` | Explainer on the IRGC and regime designations, extra screening and special measures | IRCC briefing to the SECU committee, April 30, 2026 |
| `/professionals/`, `/pro/`, `/admin/`, `/verify/` | Consultants and lawyers sign up, the admin approves them, they submit case outcomes with redacted decision letters, the admin verifies each case (file deleted after review), and verified counts appear publicly. Each verified case gets a code clients can check | Supabase (accounts, database, private storage). Setup: [`supabase/SETUP.md`](supabase/SETUP.md) |
| `/news/` | Official IRCC news with editor-reviewed Persian summaries | Government of Canada news API |

## How data gets in

Official data lives as JSON in `data/` and is pre-rendered. Professional accounts live in Supabase.

- **Monthly refresh:** `.github/workflows/refresh-data.yml` runs on the 20th of each month (or from the Actions tab with "Run workflow"). It downloads IRCC files, keeps only Iran rows and commits the result.
- **Parsers:** `scripts/ingest/`. They find columns by name and fail loudly if IRCC changes a layout. Tests: `python -m pytest tests`.
- **Directory:** add rows to `data/directory/sources/representatives.csv` (column guide at the top of `scripts/ingest/import_directory.py`), then run `python scripts/ingest/import_directory.py`. Only copy facts from the official registers, and get permission from the CICC and law societies before bulk reuse.
- **Every 6 hours:** `.github/workflows/keep-supabase-awake.yml` opens `/api/keep-alive/`, which reads the database so Supabase's free plan does not pause it.
- **Daily news:** `.github/workflows/news-refresh.yml` pulls IRCC releases, drops off-topic ones and media advisories, tags each story with a topic and provinces (`scripts/ingest/news_enrich.py`), writes an English brief and Persian translation with Claude (`translate_news.py`, needs the `ANTHROPIC_API_KEY` secret) and keeps an Unsplash photo library (`fetch_photos.py`, needs the `UNSPLASH_ACCESS_KEY` secret). Without the secrets the site still works: stories show the official summary and topic panels instead of photos.
- **Provinces:** overviews live in `data/provinces/programs.json` (edit by hand). `ingest_provinces.py` (daily, same workflow) reads invitation-round tables from each `draws_url` into `data/provinces/draws.json` and, with `ANTHROPIC_API_KEY`, writes a monthly summary per province. If a page moves or changes layout, that province keeps its last numbers and shows a notice; fix the `draws_url` or the parser.
- **Correcting a Persian story:** in `data/news/ircc.json`, edit `title_fa`, `summary_fa`, `brief_fa` or `points_fa` and set `reviewed: true`. Reviewed text is never overwritten, and the page drops the "machine translation" label.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000/fa/
pip install -r requirements.txt
python scripts/ingest/ingest_csv.py   # needs internet access to ircc.canada.ca
```

## Deploy

Deployed on Vercel from `main`. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel for the professional accounts (see `supabase/SETUP.md`). Without them the rest of the site still works.

The public address is `https://www.iranflynorth.com` (the bare domain and the old `iran-canada-immigration.vercel.app` address redirect there permanently). `NEXT_PUBLIC_SITE_URL` in Vercel overrides it; leave it unset or set it to that address. Canonical links, language links, the sitemaps (`/sitemap.xml`, `/news-sitemap.xml`), RSS feeds (`/fa/news/rss.xml`, `/en/news/rss.xml`) and share previews all use it.

## Ground rules

- Information only, not legal or immigration advice.
- No per-person approval rates or star ratings (defamation risk, and no official source publishes them).
- No client documents kept: evidence is deleted as soon as a case is reviewed.
- Database access rules are tested in CI (`tests/sql/run.sh`).
