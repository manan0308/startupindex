# India Ventures Index data notes

## Coverage and timing

The India Ventures Index is an independent research project. I built the watchlist from the original 46 companies and 25 additions documented below with investor records, company announcements and regulatory filings. The list covers early-stage and growth funding. Choosing companies with the benefit of hindsight introduces selection and survivorship bias.

The snapshot uses [1 January 2027 NSE closes](https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_20270101_F_0000.csv.zip) for 68 Indian listings and 31 December 2026 closes for three Nasdaq listings. [US equity markets were closed on 1 January](https://nasdaqtrader.com/TraderNews.aspx?id=UTP2026-37).

NSE tickers, listing dates and current ISINs in [companies.json](companies.json) were checked against the [NSE equity securities list](https://nsearchives.nseindia.com/content/equities/EQUITY_L.csv). Each expected listing must have a matching equity record and ISIN on every trading day from its first available close. The loader checks both EQ and BE series.

The reconstruction begins on 1 February 2024. The preceding June 2023 AMFI file had only 19 qualifying names from this universe. The December 2023 file was the first with at least 20. The base level is 100. For each later session, the previous level is multiplied by one plus the mean split-adjusted return of the 20 applicable names. The model assumes a reset to equal weights each day and excludes dividends, fees, taxes and slippage.

The model uses [AMFI's published six-month average market capitalisations](https://www.amfiindia.com/otherdata/categorisation-of-stocks). It uses the all-exchanges average in ₹ crore, matched by NSE symbol and ISIN, and ranks only companies already listed by the measurement date. Each ranking enters the calculation on the first NSE session at least 32 calendar days after the period end. [amfi.json](amfi.json) links to the exact workbook for every period.

| Ranking through | First session | Ranked companies |
| --- | --- | ---: |
| 31 Dec 2023 | 1 Feb 2024 | 23 |
| 30 Jun 2024 | 1 Aug 2024 | 29 |
| 31 Dec 2024 | 1 Feb 2025 | 36 |
| 30 Jun 2025 | 1 Aug 2025 | 37 |
| 31 Dec 2025 | 1 Feb 2026 | 47 |
| 30 Jun 2026 | 3 Aug 2026 | 54 |

Fourteen NSE listings after June 2026 have prices but no applicable capitalisation at the snapshot date. They remain outside the basket until an eligible review. Missing caps remain null. Returns through the listing session itself are also null because an IPO offer price is not a previous traded close.

## Exchange records and adjustments

NSE reports supply all 724 Indian trading sessions in this snapshot. These include special weekend sessions on 2 March and 18 May 2024, 1 February 2025, 1 February 2026 and 8 November 2026. [prices.py](prices.py) builds links by date using the [legacy equity archive](https://nsearchives.nseindia.com/content/historical/EQUITIES/2024/FEB/cm01FEB2024bhav.csv.zip) through 5 July 2024 and the [UDiFF archive](https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_20270101_F_0000.csv.zip) from 8 July 2024. Each day has a corresponding [index report](https://nsearchives.nseindia.com/content/indices/ind_close_all_01012027.csv) for the Nifty 50, Nifty 500 and Nifty Midcap 150 price series.

The loader selects the named closing-price field, `ClsPric` in UDiFF and `CLOSE` in the legacy files. On 1 January 2027, AADHARHFC closed at ₹401.75, with a last trade of ₹401.95 and settlement of ₹401.73. Only the first value enters the return. The daily CSV includes the exchange links for every trading session. The loader checks that the previous close on each report agrees with the prior session's raw close. It applies the following verified changes.

| Session | Security | Treatment and evidence |
| --- | --- | --- |
| 9 Apr 2025 | Eternal | Map earlier ZOMATO records to ETERNAL under unchanged ISIN INE758T01015. [NSE name-change circular](https://nsearchives.nseindia.com/content/circulars/CML67420.pdf) |
| 7 May 2025 | Info Edge | Five shares for each old share. Return uses ₹1,385 × 5 / ₹6,984.50 − 1. ISIN changes from INE663F01024 to INE663F01032. [NSE split confirmation](https://nsearchives.nseindia.com/content/circulars/FAOP67880.pdf) and [closing report](https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_20250507_F_0000.csv.zip) |
| 26 Sep 2025 | Nazara | A two-for-one split and one-for-one bonus produce four shares per old share. Return uses ₹280 × 4 / ₹1,116 − 1. ISIN changes from INE418L01021 to INE418L01047. [NSE split circular](https://nsearchives.nseindia.com/content/circulars/CML70261.pdf), [bonus allotment](https://nsearchives.nseindia.com/corporate/NAZARA_29092025094246_IntimationAllotmentofbonusshares.pdf) and [closing report](https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_20250926_F_0000.csv.zip) |
| 24 Sep 2026 | PB Fintech | The exchange recorded ₹1,207.20 after a prior close of ₹1,886.30 with the same ISIN. The actual decline is retained. [NSE closing report](https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_20260924_F_0000.csv.zip) |

The field `firstClose` is the raw price on the initial observation date. For performance across a split, compound `moves` beginning with the observation after the starting date. A direct ratio of unadjusted prices would be incorrect.

[MakeMyTrip](https://www.nasdaq.com/market-activity/stocks/mmyt/historical), [Freshworks](https://www.nasdaq.com/market-activity/stocks/frsh/historical) and [Yatra](https://www.nasdaq.com/market-activity/stocks/ytra/historical) use Nasdaq's USD closing histories. Return comparisons use the most recent US close on or before the relevant date. There is no currency conversion. These three securities do not enter the Indian index.

## Additions to the original 46-company watchlist

The links below document the coverage decision. Listing dates come from the NSE securities list and are checked against closing reports for all new listings within the history window.

| NSE symbol | Listing date | Coverage source |
| --- | --- | --- |
| APTUS | 2021-08-24 | [Aptus announcement of WestBridge Capital investment](https://www.aptusindia.com/wp-content/uploads/2022/02/Aptus-Press-Release-Nov-27-2014.pdf#page=1) |
| CAPILLARY | 2025-11-21 | [Qualcomm Ventures](https://www.qualcommventures.com/portfolio/?cname=capillary-technologies) |
| MEESHO | 2025-12-10 | [Elevation Capital](https://www.elevationcapital.com/portfolio/meesho) |
| WAKEFIT | 2025-12-15 | [Peak XV Partners](https://www.peakxv.com/companies/wakefit) |
| AMAGI | 2026-01-21 | [Accel](https://www.accel.com/companies/amagi) |
| SHADOWFAX | 2026-01-28 | [NGP Capital](https://www.ngpcap.com/companies/shadowfax) |
| FRACTAL | 2026-02-16 | [TA Associates investment in Fractal Analytics](https://www.ta.com/portfolio/investments/fractal-analytics-private-limited/) |
| AYE | 2026-02-16 | [Elevation Capital](https://www.elevationcapital.com/aye-finance) |
| SEDEMAC | 2026-03-11 | [Nexus Venture Partners](https://nexusvp.com/portfolio/sedemac/) |
| KISSHT | 2026-05-08 | [Endiya Partners](https://www.endiya.com/blog/kissht-lists-nine-years-in-the-making) |
| TURTLEMINT | 2026-06-29 | [Nexus Venture Partners](https://nexusvp.com/nexus-conversations/insuretech-platform-turtlemint-raises-usd-30-million-2/) |
| LEAPIND | 2026-08-14 | [Sixth Sense Ventures](https://sixthsenseventures.com/portfolio/leap-india/) |
| SHIPROCKET | 2026-08-19 | [Tribe Capital](https://tribecap.co/portfolio) |
| ESDS | 2026-09-04 | [Canbank Venture Capital Fund (2015)](https://www.esds.co.in/investors/pdf/Audited-Financials-FY-18-19.pdf#page=21) |
| PERNIASPOP | 2026-09-07 | [Minerva Ventures Fund](https://nsearchives.nseindia.com/corporate/Registration_22092025202833_PurpleStyleLabsLimitedDRHP.pdf#page=436) |
| RENTOMOJO | 2026-09-17 | [Accel](https://www.accel.com/companies/rentomojo) |
| MONEYVIEW | 2026-10-01 | [Accel](https://www.accel.com/companies/money-view) |
| ACEVECTOR | 2026-10-05 | [Nexus Venture Partners (Snapdeal)](https://nexusvp.com/portfolio/snapdeal/) |
| TONBO | 2026-10-23 | [Qualcomm Ventures](https://www.qualcommventures.com/insights/blog/fueling-the-next-wave-of-ai-innovation-in-india/) |
| ZETWERK | 2026-10-23 | [Peak XV Partners](https://www.peakxv.com/companies/zetwerk) |
| TRAVELPLUS | 2026-12-11 | [Accel](https://www.accel.com/news/travelplus-s-ipo-refusing-to-quit) |
| INCRDFIN | 2026-12-16 | [Elevar Equity](https://elevarequity.com/impact-report-2021/documents/2021-Impact-Report.pdf#page=41) |
| FIBE | 2026-12-17 | [Eight Roads Ventures](https://www.eightroads.com/en/news/fintech-start-up-fibe-raises-90-million-in-series) |
| ATOMBERG | 2026-12-18 | [Jungle Ventures](https://www.jungle.vc/resources/an-engineering-moat-in-a-brands-world-the-atomberg-story) |
| PRISMOYO | 2026-12-18 | [Lightspeed Venture Partners](https://lsvp.com/company/oyo-rooms/) |

## Rebuilding and scheduled updates

The public site needs only the dashboard files. Store the download cache and normalized seed outside the web root. A full bootstrap with the Python dependencies installed downloads exchange files and writes the seed. A scheduled refresh can use that same cache.

```sh
python scripts/build.py --through 2027-01-01 --cache .cache --write-seed .cache/seed.json.gz
python scripts/build.py --latest --cache .cache --output dashboard/index.json
npm test
```

Use `--offline` for a replay with complete cached inputs. The optional compressed seed holds normalized dated records, reviewed caps and US prices. It is tied to the set of symbols, listing dates and ISINs. Rebuild from the raw archives when those change.

The latest-session mode checks NSE publications after 15:30 India time and caps US dates at the last completed 16:15 New York cutoff. A missing NSE stock report means no published session for that date. A published stock report without the corresponding benchmark file blocks the refresh until both are available. If Nasdaq is delayed or temporarily unavailable, the loader keeps the last verified common US date and retries on the next online refresh. Once the NSE reporting date exceeds that US date by more than five calendar days, every Nasdaq row is marked `stale: true`. The price, previous-session move and history remain tied to the dated US observation. Consumers should hide stale quotes and returns. The 20 Indian holdings continue to drive the index independently.

New share actions, unexplained moves above 25% in absolute value and missing reports require investigation. Add a new published AMFI URL to [amfi.json](amfi.json) before its review becomes effective. The pipeline stops if that ranking is unavailable. The next required file covers the half-year ending 31 December 2026, effective on or after 1 February 2027. Refreshes update existing securities. Newly listed companies require a separate review of their funding history and exchange identifiers.
