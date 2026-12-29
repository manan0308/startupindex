# India Ventures Index

[Open the dashboard](https://www.mananagarwal.in/ai-tinkering/ventures/)

I wanted to know what happened to venture-backed companies after listing day. [TRMG’s RainGauge](https://www.therainmaker.in/rain-gauge) inspired me to build an index I could calculate and inspect myself. I use my own catalogue, weights and review dates. No TRMG returns, logos or constituent lists are bundled here.

The 28 December 2026 release covers **71 companies** including 68 listed on the NSE and three on Nasdaq. It includes 21 new NSE listings in 2026. The index uses 20 Indian stocks. The bundled history covers **720 NSE sessions** from 1 February 2024 through 28 December 2026. The hosted dashboard checks for newly published closes at 7 am and 7 pm IST and shows the latest verified date.

## Explore the data

- Choose a period and a benchmark to compare price returns. Move across the chart or focus it and use the left and right arrow keys. Download the daily levels and applicable constituents as CSV.
- Select a recent listing to find its stock. The listing return starts at its first NSE close. A period return is blank if the stock listed after that period started.
- Filter by stock, sector or current index membership. The watchlist export contains every match, including rows collapsed on the page.
- Compare quarters in the Indian financial year and export the table. Expand membership history for all six reviews and dated sources.

## Run locally

Use Node 20+ and Python 3.10+. The four-file viewer needs no npm dependencies, database, accounts or keys.

```sh
npm test
npm run build
npm start
```

Open [localhost on port 3000](http://127.0.0.1:3000/). For development, run `npm run dev` to serve the editable `dashboard/` folder. To deploy, copy the four files from `dist/` to a static web directory. The page uses relative paths. The older Next.js project stays separate from the static build.

## Method and limitations

- I rank companies with an eligible [AMFI six-month average market capitalisation](https://www.amfiindia.com/otherdata/categorisation-of-stocks). The largest 20 enter on the first NSE session more than 31 days after the ranking period ends. At the latest review, 54 stocks had a ranking. New listings wait until they qualify.
- IVI begins at 100. Each day’s factor is one plus the mean price return of that day’s members. This assumes daily rebalancing to 5% per stock. The three comparison indices are Nifty 50, Nifty 500 and Nifty Midcap 150.
- This is a historical reconstruction using a curated universe. It carries selection bias and excludes dividends, fees, taxes and trading costs. The series is independent of TRMG, NSE and AMFI. It is intended for research.
- US stocks stay outside IVI. Returns use USD closing prices through each dated US session. Prices and returns are hidden when the US close is more than five calendar days behind the NSE close. Indian index calculations can continue during an outage using the previously verified US history.
- [Sources and adjustments](scripts/SOURCES.md) document the reviewed companies, listing calendar, ticker changes, split factors and source URLs.

## Refresh the data

The first build retrieves exchange histories. A checkpoint allows later runs to collect newly published records.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python scripts/build.py --latest --write-seed .cache/seed.json.gz
npm test
npm run build
```

For a fixed end date, replace `--latest` with `--through 2026-12-28`. With complete cached records, pass `--offline` to recheck the data without network traffic. Keep the cache private. Verify the output before replacing a production release.

Review new listings and corporate actions and add each published half-year AMFI workbook URL to `scripts/amfi.json` before the February or August review. The next review requires the December 2026 file when published. Changes to the catalogue require a fresh history rebuild. Investigate missing files or discontinuities before publishing.
