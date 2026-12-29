"""Rebuild the static index from dated exchange closes and published ranks."""

from pathlib import Path
import argparse
import csv
from datetime import date, datetime
import json
import shutil
import zipfile
import openpyxl
from prices import ROOT, fetch, get, url

START = date(2025, 12, 24)
COMPANIES = json.loads((ROOT / "scripts/companies.json").read_text())
DOM = {c["ticker"]: c["isin"] for c in COMPANIES if c["market"] == "NSE"}
US = [c["ticker"] for c in COMPANIES if c["market"] == "NASDAQ"]
AMFI = json.loads((ROOT / "scripts/amfi.json").read_text())
BENCHMARKS = ["Nifty 50", "Nifty 500", "Nifty Midcap 150"]


def nasdaq(ticker, end):
    limit = 300 if (end - START).days < 410 else (end - START).days + 1
    return f"https://api.nasdaq.com/api/quote/{ticker}/historical?assetclass=stocks&fromdate={START}&todate={end}&limit={limit}"


def ranking(cache):
    scores = {}
    for d, link in sorted(AMFI.items()):
        if d < "2025-06-30":
            continue
        book = openpyxl.load_workbook(
            cache / (d + ".xlsx"), read_only=True, data_only=True
        )
        rows = book.active.iter_rows(min_row=3, values_only=True)
        scores[d] = {
            r[5]: float(r[9]) for r in rows if r[5] in DOM and r[2] == DOM[r[5]]
        }
        book.close()
        if len(scores[d]) < 20:
            raise ValueError("Insufficient eligible AMFI stocks")
    return scores


def read_day(cache, d):
    with zipfile.ZipFile(cache / (d + ".zip")) as z:
        raw = z.read(z.namelist()[0]).decode("utf-8-sig").splitlines()
        # Filter non-constituents before CSV parsing to reduce memory use.
        rows = csv.DictReader(
            [raw[0], *(line for line in raw[1:] if line.split(",", 8)[7] in DOM)]
        )
        stocks = {
            r["TckrSymb"]: (float(r["ClsPric"]), float(r["PrvsClsgPric"]))
            for r in rows
            if r["SctySrs"] in ("EQ", "BE")
            and r["TradDt"] == d
            and DOM[r["TckrSymb"]] == r["ISIN"]
        }
    if set(stocks) != set(DOM):
        raise ValueError(f"{d} missing or changed securities {set(DOM) - set(stocks)}")
    with (cache / (d + ".csv")).open(encoding="utf-8-sig") as f:
        bench = {
            r["Index Name"]: float(r["Closing Index Value"])
            for r in csv.DictReader(f)
            if r["Index Name"] in BENCHMARKS
            and datetime.strptime(r["Index Date"], "%d-%m-%Y").date().isoformat() == d
        }
    if set(bench) != set(BENCHMARKS):
        raise ValueError(f"Incomplete index report on {d}")
    return stocks, bench


def series(cache):
    caps = ranking(cache)
    groups = {d: sorted(row, key=row.get, reverse=True)[:20] for d, row in caps.items()}
    days = sorted(f.stem for f in cache.glob("*.zip") if f.stem >= START.isoformat())
    if days[0] != str(START):
        raise ValueError("Missing base date")
    prior = None
    moves = {k: [] for k in DOM}
    iv = [100]
    indices = {b: [] for b in BENCHMARKS}
    reviews = []
    for i, d in enumerate(days):
        ranks = max(
            period
            for period in groups
            if (date.fromisoformat(d) - date.fromisoformat(period)).days >= 32
        )
        if not reviews or reviews[-1]["period"] != ranks:
            reviews.append(dict(first=d, period=ranks, members=groups[ranks]))
        stocks, bench = read_day(cache, d)
        for k, (close, previous) in stocks.items():
            if prior and abs(prior[k][0] - previous) > 0.005:
                raise ValueError(
                    f"Investigate missing day or corporate action for {k} on {d}"
                )
            if min(close, previous) <= 0:
                raise ValueError(f"Non-positive close {k} on {d}")
            moves[k].append(round(close / previous - 1, 10))
        if prior:
            iv.append(iv[-1] * (1 + sum(moves[k][-1] for k in groups[ranks]) / 20))
        for b in BENCHMARKS:
            indices[b].append(bench[b])
        prior = stocks
    end = days[-1]
    usstocks = {}
    for ticker in US:
        info = json.loads((cache / (ticker + ".json")).read_text())["data"]
        if info["symbol"] != ticker:
            raise ValueError(ticker)
        values = {
            datetime.strptime(r["date"], "%m/%d/%Y").date().isoformat(): float(
                r["close"].replace("$", "").replace(",", "")
            )
            for r in info["tradesTable"]["rows"]
        }
        usdays = sorted(d for d in values if d <= end)
        # Local USD returns use the last available US close on or before each date.
        latest = usdays[-1]
        if (date.fromisoformat(end) - date.fromisoformat(latest)).days > 5:
            raise ValueError("Stale Nasdaq data")
        usstocks[ticker] = dict(
            date=latest,
            close=values[latest],
            oneDay=values[latest] / values[usdays[-2]] - 1,
            returns=[
                round(
                    values[latest] / values[max(dt for dt in usdays if dt <= d)] - 1, 8
                )
                for d in days
            ],
        )
    stocks = []
    for c in COMPANIES:
        t = c["ticker"]
        if t in DOM:
            stock = dict(
                date=end,
                close=prior[t][0],
                oneDay=moves[t][-1],
                moves=moves[t],
                cap=round(caps[ranks][t], 2),
                member=t in groups[ranks],
            )
        else:
            stock = dict(**usstocks[t], member=False)
        stocks.append({k: v for k, v in c.items() if k != "isin"} | stock)
    return dict(
        dates=days,
        levels=[round(x, 8) for x in iv],
        bench=indices,
        stocks=stocks,
        reviews=reviews,
        sources=dict(
            equities=url(date.fromisoformat(end), "stocks"),
            indices=url(date.fromisoformat(end), "indices"),
            amfi=AMFI[ranks],
        ),
    )


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, default=ROOT / ".cache")
    cli.add_argument("--through", type=date.fromisoformat)
    cli.add_argument("--offline", action="store_true")
    args = cli.parse_args()
    if not args.offline:
        if not args.through:
            cli.error("Pass --through YYYY-MM-DD for a completed trading date")
        args.cache.mkdir(parents=True, exist_ok=True)
        fetch(args.cache, START, args.through)
        for d, link in AMFI.items():
            if d >= "2025-06-30" and not get(link, args.cache / (d + ".xlsx"), b"PK"):
                raise ValueError(link)
        for ticker in US:
            target = args.cache / (ticker + ".json")
            fresh = args.cache / (ticker + "-" + str(args.through) + ".json")
            if not get(nasdaq(ticker, args.through), fresh, b"{"):
                raise ValueError(ticker)
            shutil.copyfile(fresh, target)
    data = series(args.cache)
    if args.through and data["dates"][-1] != str(args.through):
        raise ValueError("Incomplete final close")
    print(data["dates"][0], data["dates"][-1], len(data["dates"]), data["levels"][-1])
    print([(d["period"], d["first"]) for d in data["reviews"]])
    (ROOT / "dashboard/index.json").write_text(
        json.dumps(data, allow_nan=False, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    main()
