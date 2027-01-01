import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const { stocks, dates, levels, reviews, bench, sources } = read("../dashboard/index.json");
const catalogue = read("../scripts/companies.json");
const amfi = read("../scripts/amfi.json");
const nse = stocks.filter((s) => s.market === "NSE");
const nasdaq = stocks.filter((s) => s.market === "NASDAQ");
const latest = reviews.at(-1);
const symbol = (name) => stocks.find((s) => s.ticker === name);

test("The watchlist covers every listed company in the catalogue, including recent IPOs", () => {
  const visible = catalogue.filter((s) => !s.listed || s.listed <= dates.at(-1));
  assert.deepEqual(stocks.map((s) => s.ticker).sort(), visible.map((s) => s.ticker).sort());
  assert.equal(new Set(stocks.map((s) => s.ticker)).size, stocks.length);
  assert.ok(nse.filter((s) => s.listed.startsWith("2026")).length >= 21);
  assert.equal(symbol("ATOMBERG").listed, "2026-12-18");
  assert.equal(symbol("PRISMOYO").listed, "2026-12-18");
  assert.match(sources.listings, /nseindia\.com\/content\/equities\/EQUITY_L\.csv$/);
  for (const s of nse) {
    assert.equal(s.date, dates.at(-1));
    assert.equal(s.listed, catalogue.find((c) => c.ticker === s.ticker).listed);
    assert.ok(s.close > 0 && s.firstClose > 0);
    assert.equal(s.start, s.listed > dates[0] ? s.listed : dates[0]);
    assert.ok(dates.includes(s.start));
    assert.equal(s.moves.length, dates.length);
    assert.equal(s.oneDay, s.moves.at(-1));
    for (const [i, r] of s.moves.entries()) {
      if (dates[i] <= s.listed)
        assert.equal(r, null, s.ticker + " cannot have pre-listing or IPO day returns");
      else assert.ok(Number.isFinite(r) && r > -1, s.ticker + " " + dates[i]);
    }
  }
});

test("Only the 20 largest eligible NSE companies are members", () => {
  const ranked = nse.filter((s) => s.cap !== null);
  assert.equal(ranked.length, latest.eligible);
  assert.equal(stocks.filter((s) => s.member).length, 20);
  assert.deepEqual(
    ranked
      .sort((a, b) => b.cap - a.cap)
      .slice(0, 20)
      .map((s) => s.ticker),
    latest.members,
  );
  for (const s of stocks) {
    assert.equal(s.member, latest.members.includes(s.ticker));
    if (s.listed > latest.period || !s.listed) assert.equal(s.cap, null);
    if (s.cap === null) assert.equal(s.member, false);
    else assert.ok(s.cap > 0);
  }
  assert.equal(sources.amfi, amfi[latest.period]);
});

test("Each Nasdaq row uses local USD observations on a shared completed date", () => {
  assert.equal(nasdaq.length, 3);
  assert.equal(new Set(nasdaq.map((s) => s.date)).size, 1);
  for (const s of nasdaq) {
    assert.equal(s.listed, null);
    assert.equal(s.start, dates[0]);
    assert.ok(s.date <= dates.at(-1));
    const ageDays = (Date.parse(dates.at(-1)) - Date.parse(s.date)) / 86400000;
    assert.equal(s.stale, ageDays > 5, "US closes older than five calendar days must be marked stale");
    assert.equal(s.returns.length, dates.length);
    assert.ok(s.returns.every(Number.isFinite));
    assert.equal(s.returns.at(-1), 0);
    assert.ok(
      s.returns.every((r, i) => dates[i] < s.date || r === 0),
      "A missing US session cannot create a new price move",
    );
    assert.ok(Math.abs(s.close / s.firstClose - 1 - s.returns[0]) < 1e-7);
  }
});

test("The index and all benchmarks share the verified NSE trading sessions", () => {
  assert.deepEqual([...new Set(dates)].sort(), dates);
  assert.equal(dates[0], "2024-02-01");
  assert.equal(dates.indexOf("2026-12-28") + 1, 720);
  for (const weekend of ["2024-03-02", "2024-05-18", "2025-02-01", "2026-02-01", "2026-11-08"]) {
    assert.ok(dates.includes(weekend));
  }
  assert.equal(levels.length, dates.length);
  assert.deepEqual(Object.keys(bench).sort(), ["Nifty 50", "Nifty 500", "Nifty Midcap 150"]);
  for (const prices of Object.values(bench)) {
    assert.equal(prices.length, dates.length);
    assert.ok(prices.every((n) => n > 0));
  }
});

test("Every index level reconstructs with a full 20-stock basket and the available delayed ranking", () => {
  let value = 100;
  for (const review of reviews) {
    assert.equal(new Set(review.members).size, 20);
    assert.equal(review.members.length, 20);
    assert.equal(review.url, amfi[review.period]);
    assert.ok(review.eligible >= 20);
    assert.equal(
      review.first,
      dates.find((d) => (Date.parse(d) - Date.parse(review.period)) / 86400000 >= 32),
    );
    for (const k of review.members) assert.ok(symbol(k).listed <= review.period);
  }
  for (const [i, d] of dates.entries()) {
    const review = reviews.findLast((r) => r.first <= d);
    const expected = Object.keys(amfi)
      .sort()
      .findLast((p) => Date.parse(d) - Date.parse(p) >= 32 * 86400000);
    assert.equal(review.period, expected);
    const moves = review.members.map((k) => symbol(k).moves[i]);
    assert.ok(moves.every(Number.isFinite), d);
    if (i > 0) value *= moves.reduce((sum, r) => sum + 1 + r, 0) / 20;
    assert.ok(Math.abs(value - levels[i]) < 1e-6, d);
  }
});

test("Exchange splits and bonuses are corrected without suppressing actual price shocks", () => {
  for (const [ticker, d, before, after, factor] of [
    ["NAUKRI", "2025-05-07", 6984.5, 1385, 5],
    ["NAZARA", "2025-09-26", 1116, 280, 4],
    ["POLICYBZR", "2026-09-24", 1886.3, 1207.2, 1],
  ]) {
    const actual = symbol(ticker).moves[dates.indexOf(d)];
    assert.ok(Math.abs(actual - ((factor * after) / before - 1)) < 1e-9, ticker);
  }
  for (const s of nse) {
    const factor = { NAUKRI: 5, NAZARA: 4 }[s.ticker] ?? 1;
    const compounded = s.moves.slice(dates.indexOf(s.start) + 1).reduce((v, r) => v * (1 + r), 1);
    assert.ok(Math.abs(compounded - (s.close * factor) / s.firstClose) < 1e-6, s.ticker);
  }
});

test("Dated downloads match the final NSE archive and benchmark publication", () => {
  const end = dates.at(-1);
  const [year, month, day] = end.split("-");
  const prefix = "https://nsearchives.nseindia.com/content/";
  assert.equal(sources.equities, prefix + "cm/BhavCopy_NSE_CM_0_0_0_" + year + month + day + "_F_0000.csv.zip");
  assert.equal(sources.indices, prefix + "indices/ind_close_all_" + day + month + year + ".csv");
  const i = dates.indexOf("2027-01-01");
  assert.equal(i, 723);
  assert.equal(dates[i - 1], "2026-12-31");
  assert.equal(levels[i], 124.54367631);
  assert.equal(bench["Nifty 50"][i], 25275.5);
  assert.equal(bench["Nifty 500"][i], 23613.1);
  assert.equal(bench["Nifty Midcap 150"][i], 22262.35);
  assert.ok(Math.abs(symbol("AADHARHFC").moves[i] - (401.75 / 397.4 - 1)) < 1e-9);
});
