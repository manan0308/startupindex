"""Fetch final NSE closing reports. Skip only genuinely absent publications."""

import csv
import time
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36"
}
SPECIAL = {"2024-03-02", "2024-05-18", "2025-02-01", "2026-02-01", "2026-11-08"}
BENCHMARKS = ["Nifty 50", "Nifty 500", "Nifty Midcap 150"]
# Before July 2024 NSE published its legacy equity bhavcopy.
UDIFF = date(2024, 7, 8)
LISTINGS = "https://nsearchives.nseindia.com/content/equities/EQUITY_L.csv"


# A company may change its ticker without changing ISIN. See SOURCES.md.
def ticker(symbol, day):
    if symbol == "ZOMATO" and day < "2025-04-09":
        return "ETERNAL"
    return symbol


def isin(company, day):
    if company["ticker"] == "NAUKRI" and day < "2025-05-07":
        return "INE663F01024"
    if company["ticker"] == "NAZARA" and day < "2025-09-26":
        return "INE418L01021"
    return company["isin"]


def url(day, kind):
    if kind == "stocks":
        if day < UDIFF:
            month = day.strftime("%b").upper()
            return f"https://nsearchives.nseindia.com/content/historical/EQUITIES/{day:%Y}/{month}/cm{day:%d}{month}{day:%Y}bhav.csv.zip"
        return f"https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{day:%Y%m%d}_F_0000.csv.zip"
    return f"https://nsearchives.nseindia.com/content/indices/ind_close_all_{day:%d%m%Y}.csv"


def get(url, path, expected, *, refresh=False):
    if path.is_file() and not refresh:
        return True
    # The scheduled run retries delayed US closes on its next invocation.
    attempts = 1 if refresh else 3
    for attempt in range(attempts):
        try:
            resp = requests.get(url, headers=HEADERS, timeout=12 if refresh else 18)
            if resp.status_code == 404:
                return False
            resp.raise_for_status()
            if not resp.content.startswith(expected):
                raise ValueError(f"Unexpected response for {path.name}")
            temp = path.with_suffix(path.suffix + ".tmp")
            temp.write_bytes(resp.content)
            temp.replace(path)
            return True
        except requests.RequestException:
            if attempt + 1 == attempts:
                raise
            time.sleep(2**attempt)


def fetch(cache, start, end):
    """Check every new calendar date, including as yet unannounced weekend sessions."""

    def daily(day):
        if not get(url(day, "stocks"), cache / f"{day}.zip", b"PK"):
            return
        if not get(url(day, "indices"), cache / f"{day}.csv", b"Index Name"):
            raise ValueError(f"Awaiting final NSE index report for {day}")

    days = [start + timedelta(days=i) for i in range((end - start).days + 1)]
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(
            pool.map(
                daily,
                [
                    d
                    for d in reversed(days)
                    if d.weekday() < 5 or str(d) in SPECIAL or d > date(2026, 12, 28)
                ],
            )
        )


def read_day(cache, d, companies):
    """Check the date, complete listed equity universe, trading series and ISIN."""
    old = date.fromisoformat(d) < UDIFF
    with zipfile.ZipFile(cache / f"{d}.zip") as z:
        raw = z.read(z.namelist()[0]).decode("utf-8-sig").splitlines()
    stocks = {}
    pos = 0 if old else 7
    for line in raw[1:]:
        k = ticker(line.split(",", 8)[pos], d)
        if k not in companies:
            continue
        row = next(csv.reader([line]))
        if row[1 if old else 8] not in ("EQ", "BE"):
            continue
        if old:
            traded = datetime.strptime(row[10], "%d-%b-%Y").date().isoformat()
            security, close, previous = row[12], row[5], row[7]
        else:
            traded, security, close, previous = row[0], row[6], row[17], row[19]
        if traded != d or k in stocks or security != isin(companies[k], d):
            raise ValueError(f"Unexpected exchange record for {k} on {d}")
        stocks[k] = [float(close), float(previous)]
    with (cache / f"{d}.csv").open(encoding="utf-8-sig") as f:
        bench = {
            r["Index Name"]: float(r["Closing Index Value"])
            for r in csv.DictReader(f)
            if r["Index Name"] in BENCHMARKS
            and datetime.strptime(r["Index Date"], "%d-%m-%Y").date().isoformat() == d
        }
    return stocks, bench
