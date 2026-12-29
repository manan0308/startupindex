"""Rebuild the independent India Ventures Index from dated exchange closes."""

import argparse
from bisect import bisect_right
from datetime import date, datetime, timedelta
import gzip
import json
import math
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

import openpyxl
from requests import RequestException

from prices import BENCHMARKS, LISTINGS, ROOT, fetch, get, isin, read_day, ticker, url

START = date(2024, 2, 1)
COMPANIES = json.loads((ROOT / "scripts/companies.json").read_text())
DOM = {c["ticker"]: c for c in COMPANIES if c["market"] == "NSE"}
US = [c["ticker"] for c in COMPANIES if c["market"] == "NASDAQ"]
AMFI = json.loads((ROOT / "scripts/amfi.json").read_text())
# NSE's previous close is unadjusted on these ex dates. See SOURCES.md.
FACTORS = {("NAUKRI", "2025-05-07"): 5, ("NAZARA", "2025-09-26"): 4}
SEED_KEY = {
    "version": 1,
    "start": str(START),
    "stocks": [[c["ticker"], c["listed"], c["isin"]] for c in COMPANIES],
}


def completed(zone, hour, minute):
    now = datetime.now(ZoneInfo(zone))
    return now.date() - timedelta(days=(now.hour, now.minute) < (hour, minute))


def rank_period(d):
    # A full 31 days must have elapsed before taking any new AMFI ranking.
    asof = date.fromisoformat(d) - timedelta(days=32)
    if (asof.month, asof.day) == (12, 31):
        return str(asof)
    if asof >= date(asof.year, 6, 30):
        return str(date(asof.year, 6, 30))
    return str(date(asof.year - 1, 12, 31))


def ranking(cache, period, offline):
    if period not in AMFI:
        raise ValueError(f"Add the published {period} file to scripts/amfi.json")
    path = cache / f"{period}.xlsx"
    if not offline and not get(AMFI[period], path, b"PK"):
        raise ValueError(AMFI[period])
    scores = {}
    book = openpyxl.load_workbook(path, read_only=True, data_only=True)
    try:
        for row in book.active.iter_rows(min_row=3, values_only=True):
            k = ticker(row[5], period)
            if k not in DOM or DOM[k]["listed"] > period:
                continue
            if row[2] != isin(DOM[k], period) or k in scores:
                raise ValueError(f"AMFI identifier mismatch for {k} on {period}")
            if row[9] is not None and float(row[9]) > 0:
                scores[k] = float(row[9])
    finally:
        book.close()
    return scores


def nasdaq(cache, symbol, end, offline):
    path = cache / f"{symbol}-{START}-{end}.json"
    if not offline:
        limit = max(1100, (end - START).days + 1)
        link = f"https://api.nasdaq.com/api/quote/{symbol}/historical?assetclass=stocks&fromdate={START}&todate={end}&limit={limit}"
        if not get(link, path, b"{", refresh=True):
            raise ValueError(f"Nasdaq history unavailable for {symbol}")
    info = json.loads(path.read_text())["data"]
    if info["symbol"] != symbol:
        raise ValueError(symbol)
    rows = info["tradesTable"]["rows"]
    values = {
        datetime.strptime(r["date"], "%m/%d/%Y").date().isoformat(): float(
            r["close"].replace("$", "").replace(",", "")
        )
        for r in rows
    }
    if (
        len(values) != int(info["totalRecords"])
        or min(values) != str(START)
        or max(values) > str(end)
        or any(not math.isfinite(v) or v <= 0 for v in values.values())
    ):
        raise ValueError(f"Incomplete Nasdaq history for {symbol}")
    return values


def validate_us(history):
    if (
        set(history) != set(US)
        or len({tuple(sorted(v)) for v in history.values()}) != 1
    ):
        raise ValueError("Nasdaq dates disagree")
    if any(len(v) < 2 or min(v) != str(START) for v in history.values()):
        raise ValueError("Incomplete Nasdaq calendar")


def us_history(cache, last, seed, offline):
    # A US holiday or a delayed close can leave the latest quote a session behind.
    # Persist only matching calendars and retry incomplete dates on the next run.
    checkpoint = cache / "nasdaq.json.gz"
    previous = seed
    if checkpoint.is_file():
        with gzip.open(checkpoint, "rt") as f:
            cached = json.load(f)
        if set(cached) == set(US) and (
            not previous or max(cached[US[0]]) >= max(previous[US[0]])
        ):
            previous = cached
    if previous:
        previous = {
            k: {d: v for d, v in prices.items() if d <= str(last)}
            for k, prices in previous.items()
        }
        validate_us(previous)
        if offline or max(previous[US[0]]) == str(last):
            return previous
    try:
        fresh = {k: nasdaq(cache, k, last, offline) for k in US}
        validate_us(fresh)
        if previous and not set(previous[US[0]]) <= set(fresh[US[0]]):
            raise ValueError("New US histories omit verified dates")
    except (RequestException, OSError, ValueError, KeyError, TypeError) as exc:
        if not previous or offline:
            raise
        print(
            f"Nasdaq update unavailable ({type(exc).__name__}). Retaining verified closes through {max(previous[US[0]])}.",
            file=sys.stderr,
        )
        return previous
    if not offline:
        write(checkpoint, fresh, True)
    return fresh


def inputs(cache, through, offline):
    seedfile = cache / "seed.json.gz"
    sessions, caps, us = {}, {}, {}
    if seedfile.exists():
        with gzip.open(seedfile, "rt") as f:
            seed = json.load(f)
        if seed["catalogue"] != SEED_KEY:
            raise ValueError("Seed differs from catalogue. Build using a clean cache.")
        sessions = {d: v for d, v in seed["sessions"].items() if d <= str(through)}
        caps, us = seed["caps"], seed["nasdaq"]
    first = date.fromisoformat(max(sessions)) + timedelta(days=1) if sessions else START
    if not offline:
        fetch(cache, first, through)
    for item in sorted(cache.glob("????-??-??.zip")):
        if str(first) <= item.stem <= str(through):
            sessions[item.stem] = read_day(cache, item.stem, DOM)
    if not sessions or min(sessions) != str(START):
        raise ValueError("Missing base date")
    for period in sorted({rank_period(d) for d in sessions}):
        if period not in caps:
            caps[period] = ranking(cache, period, offline)
    last = min(date.fromisoformat(max(sessions)), completed("America/New_York", 16, 15))
    us = us_history(cache, last, us, offline)
    return dict(catalogue=SEED_KEY, sessions=sessions, caps=caps, nasdaq=us)


def series(data):
    sessions, caps = data["sessions"], data["caps"]
    days = sorted(sessions)
    end = days[-1]
    prior = {}
    moves = {k: [] for k in DOM}
    iv = [100.0]
    indices = {b: [] for b in BENCHMARKS}
    reviews = []
    first = {}
    for d in days:
        period = rank_period(d)
        scores = caps[period]
        if not reviews or reviews[-1]["period"] != period:
            members = sorted(scores, key=scores.get, reverse=True)[:20]
            if len(members) != 20 or any(
                k not in DOM or DOM[k]["listed"] > period for k in scores
            ):
                raise ValueError(f"Insufficient or ineligible AMFI ranking on {period}")
            reviews.append(
                dict(
                    first=d,
                    period=period,
                    members=members,
                    eligible=len(scores),
                    url=AMFI[period],
                )
            )
        stocks, bench = sessions[d]
        expected = {k for k, c in DOM.items() if c["listed"] <= d}
        if set(stocks) != expected:
            raise ValueError(
                f"{d} unexpected or missing NSE records {expected ^ set(stocks)}"
            )
        if set(bench) != set(BENCHMARKS) or min(bench.values()) <= 0:
            raise ValueError(f"Incomplete benchmark report {d}")
        for k in DOM:
            if k not in stocks:
                moves[k].append(None)
                continue
            close, previous = stocks[k]
            if not math.isfinite(close) or close <= 0:
                raise ValueError(f"Bad {k} close on {d}")
            first.setdefault(k, (d, close))
            if d == DOM[k]["listed"]:
                # The issue price is not a prior market close.
                moves[k].append(None)
                continue
            if (
                not math.isfinite(previous)
                or previous <= 0
                or (prior and abs(prior[k][0] - previous) > 0.005)
            ):
                raise ValueError(
                    f"Investigate missing session or corporate action for {k} on {d}"
                )
            change = close * FACTORS.get((k, d), 1) / previous - 1
            if abs(change) > 0.25 and (k, d) != ("POLICYBZR", "2026-09-24"):
                raise ValueError(f"Review large move for {k} on {d}")
            moves[k].append(round(change, 10))
        if prior:
            iv.append(iv[-1] * (1 + sum(moves[k][-1] for k in members) / 20))
        for b in BENCHMARKS:
            indices[b].append(bench[b])
        prior = stocks
    stocks = []
    for c in COMPANIES:
        t = c["ticker"]
        if t in DOM:
            if t not in first:
                continue
            stock = dict(
                date=end,
                close=prior[t][0],
                oneDay=moves[t][-1],
                moves=moves[t],
                start=first[t][0],
                firstClose=first[t][1],
                cap=round(scores[t], 2) if t in scores else None,
                member=t in members,
            )
        else:
            values = data["nasdaq"][t]
            usdays = sorted(values)
            latest = usdays[-1]
            if usdays[0] != days[0] or latest > end:
                raise ValueError(f"Incomplete Nasdaq observations for {t}")
            # Never let a stale US watchlist delay publication of the NSE basket.
            age = (date.fromisoformat(end) - date.fromisoformat(latest)).days
            stock = dict(
                date=latest,
                stale=age > 5,
                close=values[latest],
                oneDay=values[latest] / values[usdays[-2]] - 1,
                returns=[
                    round(
                        values[latest] / values[usdays[bisect_right(usdays, d) - 1]]
                        - 1,
                        8,
                    )
                    for d in days
                ],
                start=usdays[0],
                firstClose=values[usdays[0]],
                member=False,
                cap=None,
            )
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
            amfi=AMFI[period],
            listings=LISTINGS,
        ),
    )


def write(path, value, compressed=False):
    raw = (json.dumps(value, allow_nan=False, separators=(",", ":")) + "\n").encode()
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_bytes(gzip.compress(raw, mtime=0) if compressed else raw)
    tmp.replace(path)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, default=ROOT / ".cache")
    cli.add_argument("--output", type=Path, default=ROOT / "dashboard/index.json")
    group = cli.add_mutually_exclusive_group()
    group.add_argument("--through", type=date.fromisoformat)
    group.add_argument(
        "--latest",
        action="store_true",
        help="Use latest published session after the IST close",
    )
    cli.add_argument("--offline", action="store_true")
    cli.add_argument(
        "--write-seed",
        type=Path,
        help="Save local normalized evidence as a compressed cache",
    )
    args = cli.parse_args()
    if not (args.offline or args.through or args.latest):
        cli.error("Use --latest, --through YYYY-MM-DD or --offline")
    ceiling = completed("Asia/Kolkata", 15, 30)
    if args.through and args.through > ceiling:
        cli.error("Requested close is not yet complete")
    args.cache.mkdir(parents=True, exist_ok=True)
    raw = inputs(args.cache, args.through or ceiling, args.offline)
    data = series(raw)
    end = date.fromisoformat(data["dates"][-1])
    if args.through and end != args.through:
        raise ValueError("Incomplete final close")
    if args.latest and (ceiling - end).days > 6:
        raise ValueError("Stale NSE history")
    print(
        data["dates"][0],
        end,
        len(data["dates"]),
        data["levels"][-1],
        len(data["stocks"]),
    )
    print([(r["period"], r["first"], r["eligible"]) for r in data["reviews"]])
    if args.write_seed:
        write(args.write_seed, raw, True)
    write(args.output, data)


if __name__ == "__main__":
    main()
