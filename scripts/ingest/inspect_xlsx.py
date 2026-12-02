"""Print the layout of each IRCC operational workbook (debug helper)."""
import io
from urllib.parse import quote
from openpyxl import load_workbook
from common import fetch, is_iran
from ingest_xlsx import BASE, DATASETS

for key, (fname, _) in DATASETS.items():
    wb = load_workbook(io.BytesIO(fetch(BASE + quote(fname))), read_only=True, data_only=True)
    for ws in wb.worksheets:
        rows = [list(r) for r in ws.iter_rows(values_only=True)]
        print(f"=== {key} sheet={ws.title!r} rows={len(rows)} width={max(len(r) for r in rows)}")
        for i, r in enumerate(rows[:14]):
            print(i, [c for c in r[:16]])
        for i, r in enumerate(rows):
            if any(is_iran(c) for c in r[:4]):
                print("IRAN", i, r[:16])
                print("NEXT", i + 1, rows[i + 1][:16] if i + 1 < len(rows) else None)
                break
        print("LAST", rows[-3][:8], rows[-1][:8])
