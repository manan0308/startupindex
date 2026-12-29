"""Public exchange files only. Download a date once, without account data."""

import requests
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36"
}


def url(day, kind):
    if kind == "stocks":
        return f"https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{day:%Y%m%d}_F_0000.csv.zip"
    return f"https://nsearchives.nseindia.com/content/indices/ind_close_all_{day:%d%m%Y}.csv"


def get(url, path, expected):
    if path.is_file():
        return True
    try:
        resp = requests.get(url, headers=HEADERS, timeout=18)
        if resp.status_code == 404:
            return False
        resp.raise_for_status()
        if not resp.content.startswith(expected):
            raise ValueError("Unrecognised response")
        path.write_bytes(resp.content)
        return True
    except Exception as err:
        print(path.name, str(err)[:130], flush=True)
        return False


def fetch(cache, start, end):
    cache.mkdir(exist_ok=True, parents=True)
    days = [start + timedelta(days=i) for i in range((end - start).days + 1)]

    def daily(day):
        if not get(url(day, "stocks"), cache / f"{day}.zip", b"PK"):
            return
        get(url(day, "indices"), cache / f"{day}.csv", b"Index Name")
        time.sleep(0.12)

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(
            pool.map(
                daily,
                [
                    d
                    for d in reversed(days)
                    if d.weekday() < 5 or str(d) in {"2026-02-01", "2026-11-08"}
                ],
            )
        )
    print("Downloaded", len(list(cache.glob("*.zip"))), "sessions", flush=True)
