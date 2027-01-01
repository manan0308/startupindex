# India Ventures Index

**[Open India Ventures Index](https://www.mananagarwal.in/ai-tinkering/ventures/)** · [AI Projects](https://www.mananagarwal.in/ai-tinkering/)

How have India’s venture-backed companies performed since going public? I built this independent index to compare 20 equally weighted stocks with three Nifty indices. [See how I pick the 20](https://www.mananagarwal.in/ai-tinkering/ventures/#method), track membership changes and export the underlying history. You can use the dashboard on a phone or computer without an account or installation.

## Start here

1. **Compare returns.** Pick a period, then select **Nifty 50**, **Nifty 500** or **Nifty Midcap 150**. The chart starts both series at zero for that period. Tap or drag across the chart to inspect a session. With a keyboard, focus the chart and use the arrow keys, Home or End. **Download history** includes each day’s index levels and members.
2. **Find a company.** Select a recent listing or search for a name or NSE ticker such as `MEESHO`. Choose **View holdings** for the 20 current members. **Export selection** saves every matching row, including those below the first 12. Clear the filters to return to the full list.
3. **Check the evidence.** Compare returns quarter by quarter using the Indian financial year, which starts in April. Open **Membership history and source files** to see each full review, additions, departures and original reports.

The **NSE bhavcopy** link beside the date opens the final exchange report behind the Indian closing prices. The history CSV includes each session’s bhavcopy and Nifty report. The selection CSV links each company to its price source. The hosted dashboard checks for published closes at 7 am and 7 pm IST. Exchange holidays, processing delays and unavailable files can leave the previous verified session on screen.

## Read the figures

- **Watchlist and index.** The 1 January 2027 snapshot follows 71 companies. It includes 68 NSE listings, 21 of which listed in 2026, and three Nasdaq stocks. At the latest review 54 companies qualified for ranking and 20 entered the index. Each member has a 5% target weight.
- **Timing.** I rank eligible NSE names by [AMFI’s six-month average market capitalisation](https://www.amfiindia.com/otherdata/categorisation-of-stocks). A ranking applies on the first trading session more than 31 days after the half-year ends. Newly listed stocks may have a price before they have a ranking.
- **Returns.** IVI began at 100 on 1 February 2024. Each session it moves by the mean price return of its 20 members. A level of 120 represents a 20% return from that base. The selected period can have a different start. Listing returns use the first traded closing price. A dash means data is unavailable for that comparison.
- **Currencies.** Indian prices are in rupees and average market caps are in ₹ crore. Nasdaq stocks stay outside IVI. They use USD returns through the date on each row. US prices and returns disappear if their latest verified date falls more than five days behind India.
- **Limitations.** I reconstructed 724 sessions using my own watchlist. Choosing companies with the benefit of hindsight can bias historical results. The calculation assumes daily rebalancing and excludes dividends, fees, taxes and trading costs. I use this index for research.

Read [Sources and adjustments](scripts/SOURCES.md) for the listing calendar, review dates, ticker changes, split adjustments and source links.

## Privacy

The public app downloads a dated market-data file. Searches, filters, chart selections and CSV generation happen in your browser. The dashboard asks for no holdings, login or broker access. Opening a linked exchange or research site takes you to that provider.

## Run and test the public app

From the repository root, use Node.js 20+ and Python 3.10+. The viewer uses the bundled [market data](dashboard/index.json) and needs no dependency installation, database or keys.

```sh
npm test
npm run build
npm start
```

Open [localhost on port 3000](http://127.0.0.1:3000/). Use `npm run dev` to serve the editable [dashboard](dashboard/) directly. Tests verify listing dates, membership, delayed rankings, every index level, benchmark coverage, US freshness and corporate actions.

For hosting, build into an empty folder with `node scripts/site.mjs dist`. Serve only the generated HTML, fingerprinted CSS and JavaScript, and `index.json`. Relative paths support subdirectories such as `/ai-tinkering/ventures/`.

## Refresh the market data

Use the Python dependencies only when collecting new closes. The first run downloads exchange archives and stores a local checkpoint. Subsequent runs reuse verified records.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest tests.test_prices
.venv/bin/python scripts/build.py --latest --write-seed .cache/seed.json.gz
npm test
npm run build
```

Use `--through 2027-01-01` instead of `--latest` to reproduce the bundled end date. Use `--offline` with complete cached inputs to check a build without network requests. Keep the cache outside the public web directory and verify the dates before publishing.

New listings and corporate actions require review. A changed catalogue needs a fresh history rebuild. Add each published half-year workbook to [amfi.json](scripts/amfi.json) before the February or August review. The next review requires the December 2026 file. Investigate missing records and unexplained price jumps before updating the site.

### Earlier Next.js project

The older [Next.js app](app/) and MongoDB routes remain for development history. They contain generated historical series and database write paths. The public viewer uses none of these components. For an isolated compile check with Node.js 22.12+ run `npm ci`, `npm audit` and `npm run next:build`. Keep the legacy server and any database credentials private.
