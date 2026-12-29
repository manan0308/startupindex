import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { stocks, dates, levels, reviews, bench } = JSON.parse(
  readFileSync(new URL("../dashboard/index.json", import.meta.url)),
);
const nse = stocks.filter((s) => s.market === "NSE");
test("Watchlist keeps overseas securities outside the 20 largest eligible names", () => {
  assert.equal(stocks.length, 46);
  assert.equal(nse.length, 43);
  assert.equal(new Set(stocks.map((s) => s.sector)).size, 7);
  assert.equal(stocks.filter((s) => s.member).length, 20);
  assert.deepEqual(
    nse
      .slice()
      .sort((a, b) => b.cap - a.cap)
      .slice(0, 20)
      .map((s) => s.ticker),
    reviews.at(-1).members,
  );
  for (const s of stocks) {
    assert.ok(s.close > 0 && s.date <= dates.at(-1));
    assert.equal(s.member, reviews.at(-1).members.includes(s.ticker));
    assert.equal((s.moves ?? s.returns).length, dates.length);
  }
});
test("All three comparisons share the same sessions", () => {
  assert.deepEqual([...new Set(dates)].sort(), dates);
  assert.equal(dates[0], "2025-12-24");
  assert.equal(levels.length, dates.length);
  assert.equal(Object.keys(bench).length, 3);
  for (const prices of Object.values(bench)) {
    assert.equal(prices.length, dates.length);
    assert.ok(prices.every((n) => n > 0));
  }
});
test("Reconstruct every close with the applicable delayed ranking", () => {
  let value = 100;
  for (const review of reviews) {
    assert.equal(new Set(review.members).size, 20);
    assert.equal(
      review.first,
      dates.find((d) => (Date.parse(d) - Date.parse(review.period)) / 86400000 >= 32),
    );
  }
  for (const [i, d] of dates.entries()) {
    const members = reviews.findLast((r) => r.first <= d).members;
    const group = nse.filter((s) => members.includes(s.ticker));
    assert.equal(group.length, 20);
    if (i > 0) value *= group.reduce((sum, s) => sum + 1 + s.moves[i], 0) / 20;
    assert.ok(Math.abs(value - levels[i]) < 1e-6, d);
  }
});
