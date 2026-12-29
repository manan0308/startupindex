# India Ventures Index

[Open the dashboard](https://www.mananagarwal.in/ai-tinkering/ventures/)

Track 46 listed companies in seven sectors. Compare an independently calculated 20-stock Indian basket with the Nifty 50, Nifty 500 and Nifty Midcap 150. Explore each holding, filter the watchlist, inspect historical membership or export the visible rows as CSV.

The bundled snapshot covers 249 NSE sessions from 24 December 2025 to 28 December 2026. Prices are end-of-day snapshots. The dashboard shows the observation date and links to the underlying sources.

## Run locally

Use Node 20+ and Python 3.10+. The public app runs without an npm install, database, account or API key.

```sh
npm test
npm run build
npm start
```

Open [localhost on port 3000](http://127.0.0.1:3000/). For development, `npm run dev` serves the editable `dashboard/` directory.

To deploy, copy only the four files from `dist/` to a static web directory. Relative URLs work beneath a path prefix such as `/ai-tinkering/ventures/`. To target an existing deployment directory directly, run `node scripts/site.mjs path/to/output`. The older Next.js implementation in `app/` is retained for reference and excluded from production.

## Calculation and limitations

- The curated universe in `scripts/companies.json` contains 43 NSE stocks and three Nasdaq stocks. The US stocks stay on the watchlist with USD returns measured using the most recent US close on or before each comparison date. There is no FX conversion.
- Each review ranks the Indian universe by [AMFI six-month average market capitalisation](https://www.amfiindia.com/otherdata/categorisation-of-stocks). The 20 largest names enter the basket. Each ranking is used on the first NSE session more than 31 days after the reporting period ends. The latest ranking in this snapshot covers January through June 2026.
- The basket starts at 100 on 24 December 2025. Each subsequent level is the prior level times one plus the mean of the 20 members’ close-to-close returns. This assumes daily rebalancing to 5% each. The chart compares price returns from the last trading close on or before the selected starting date.
- Equity and index closes come from [NSE daily reports](https://www.nseindia.com/all-reports). US closes come from [Nasdaq historical quotes](https://www.nasdaq.com/market-activity/stocks/frsh/historical). The page links directly to the dated exchange reports and company records.
- This reconstructed research series has selection bias and excludes dividends, transaction costs and taxes. It is independent of NSE and AMFI. The results carry no investment recommendation.

## Refresh the snapshot

Choose a completed NSE trading date. First-time downloads cover all sessions from inception. Subsequent runs reuse the local cache.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python scripts/build.py --through 2026-12-28
npm test
npm run build
```

For a repeat build with complete downloaded files in `.cache/`, use `.venv/bin/python scripts/build.py --offline`. The loader checks ISINs, continuity of previous closes, benchmark coverage and Nasdaq freshness. Investigate any missing session, symbol change or corporate action before updating the series. Source availability and provider terms apply.

When adding a new half-year, add the published AMFI spreadsheet URL to `scripts/amfi.json` and update the market-cap note in `dashboard/index.html`. Maintain special weekend sessions in `scripts/prices.py`. Review the new date, source links and membership before publishing the new build.
