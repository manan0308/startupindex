const $ = (id) => document.getElementById(id);
const text = (id, t) => {
  $(id).textContent = t;
};
const fmt = (n, d = 2) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
const date = (d) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const pct = (n) => (n > 0 ? "+" : "") + fmt(n * 100) + "%";
const tone = (n) => (n > 0 ? "positive" : n < 0 ? "negative" : "");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const link = (href, title) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + esc(href) + '">' + title + "</a>";
const stockURL = (s) =>
  s.market === "NSE"
    ? "https://www.nseindia.com/get-quotes/equity?symbol=" + encodeURIComponent(s.ticker)
    : "https://www.nasdaq.com/market-activity/stocks/" + s.ticker.toLowerCase() + "/historical";
let data,
  period = "1Y",
  start = 0,
  shown = [],
  graph;

function periodStart() {
  const end = new Date(data.dates.at(-1) + "T00:00:00Z");
  if (period === "YTD") end.setUTCMonth(0, 0);
  else {
    const day = end.getUTCDate();
    end.setUTCDate(1);
    end.setUTCMonth(end.getUTCMonth() - (period === "1Y" ? 12 : parseInt(period)));
    const limit = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
    end.setUTCDate(Math.min(day, limit));
  }
  return Math.max(
    0,
    data.dates.findLastIndex((d) => d <= end.toISOString().slice(0, 10)),
  );
}
function performance() {
  start = periodStart();
  const dates = data.dates.slice(start);
  const bench = $("benchmark").value;
  const [model, ref] = [data.levels, data.bench[bench]].map((values) =>
    values.slice(start).map((n) => n / values[start] - 1),
  );
  let peak = 1,
    dd = 0;
  for (const x of model) {
    peak = Math.max(peak, 1 + x);
    dd = Math.min(dd, (1 + x) / peak - 1);
  }
  const a = model.at(-1),
    b = ref.at(-1);
  text("window", date(dates[0]) + " – " + date(dates.at(-1)));
  text("level", fmt(data.levels.at(-1)));
  text("ivi-label", "IVI · " + period);
  text("ivi-return", pct(a));
  $("ivi-return").className = tone(a);
  text("bench-return", pct(b));
  $("bench-return").className = tone(b);
  text("spread", (a > b ? "+" : "") + fmt((a - b) * 100) + " pp");
  $("spread").className = tone(a - b);
  text("drawdown", pct(dd));
  text("return-label", period);
  document
    .querySelectorAll("[data-period]")
    .forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.period === period)));
  graph = { dates, model, ref, bench };
  plot();
  table();
}

function plot() {
  if (!graph) return;
  const { dates, model, ref, bench } = graph;
  const svg = $("chart"),
    w = svg.clientWidth,
    h = svg.clientHeight;
  const low = Math.min(...model, ...ref),
    high = Math.max(...model, ...ref);
  const step = [0.005, 0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.5, 1].find((v) => v >= (high - low) / 5) || 1;
  const min = Math.floor(low / step) * step,
    max = Math.ceil(high / step) * step;
  const x = (i) => 43 + ((w - 50) * i) / (dates.length - 1);
  const y = (v) => 12 + ((h - 43) * (max - v)) / Math.max(0.001, max - min);
  let paths = "";
  for (let i = 0; i <= Math.round((max - min) / step); i++) {
    const v = min + i * step;
    paths +=
      '<path d="M43 ' +
      y(v) +
      " H" +
      (w - 7) +
      '" stroke="' +
      (Math.abs(v) < 0.0001 ? "#aebdd2" : "#e7ebf1") +
      '"/><text x="37" y="' +
      (y(v) + 4) +
      '" text-anchor="end">' +
      Number((100 * v).toFixed(1)) +
      "%</text>";
  }
  const count = w > 500 ? 5 : 2;
  for (let i = 0; i <= count; i++) {
    const j = Math.round((i * (dates.length - 1)) / count);
    const label =
      period === "1M" || period === "3M" ? date(dates[j]).slice(0, 6) : date(dates[j]).slice(3);
    paths +=
      '<text x="' +
      x(j) +
      '" y="' +
      (h - 6) +
      '" text-anchor="' +
      (i === 0 ? "start" : i === count ? "end" : "middle") +
      '">' +
      label +
      "</text>";
  }
  for (const [s, color, weight] of [
    [ref, "#cd6322", 1.8],
    [model, "#3248b5", 2.5],
  ]) {
    const line = s.map((v, i) => (i ? "L" : "M") + x(i).toFixed(2) + " " + y(v).toFixed(2)).join(" ");
    paths +=
      '<path d="' +
      line +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="' +
      weight +
      '" stroke-linejoin="round"/><circle cx="' +
      x(s.length - 1) +
      '" cy="' +
      y(s.at(-1)) +
      '" r="3" fill="' +
      color +
      '"/>';
  }
  svg.innerHTML =
    '<g font-size="11" fill="#546880">' +
    paths +
    '</g><path id="cursor" stroke="#94a5bc" stroke-dasharray="4 4"/>';
  $("tip").hidden = true;
  svg.onpointermove = (e) => {
    const j = Math.max(
      0,
      Math.min(dates.length - 1, Math.round(((e.offsetX - 43) / (w - 50)) * (dates.length - 1))),
    );
    const tip = $("tip");
    tip.innerHTML = date(dates[j]) + "<br>IVI " + pct(model[j]) + "<br>" + esc(bench) + " " + pct(ref[j]);
    tip.hidden = false;
    tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, x(j) + 8)) + "px";
    $("cursor").setAttribute("d", "M" + x(j) + " 0 V" + (h - 28));
  };
  svg.onpointerleave = () => {
    $("tip").hidden = true;
    $("cursor").removeAttribute("d");
  };
}
function table() {
  const query = $("search").value.trim().toLowerCase(),
    sector = $("sector").value;
  const sort = {
    rank: (a, b) => (b.cap || 0) - (a.cap || 0),
    return: (a, b) => b.change - a.change,
    bottom: (a, b) => a.change - b.change,
    day: (a, b) => b.oneDay - a.oneDay,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  shown = data.stocks
    .filter(
      (s) =>
        (!$("members").checked || s.member) &&
        (!sector || s.sector === sector) &&
        (s.name + " " + s.ticker).toLowerCase().includes(query),
    )
    .map((s) => ({
      ...s,
      change: s.moves ? s.moves.slice(start + 1).reduce((v, r) => v * (1 + r), 1) - 1 : s.returns[start],
    }))
    .sort(sort[$("sort").value]);
  text(
    "count",
    shown.length +
      " of " +
      data.stocks.length +
      " companies · " +
      shown.filter((s) => s.member).length +
      " index members",
  );
  $("empty").hidden = shown.length > 0;
  $("export").disabled = !shown.length;
  $("rows").innerHTML = shown
    .map(
      (s) =>
        '<tr><th scope="row">' +
        link(stockURL(s), esc(s.name) + " ↗") +
        "<small>" +
        s.market +
        " · " +
        esc(s.ticker) +
        "</small></th><td>" +
        esc(s.sector) +
        '</td><td data-title="Close">' +
        (s.market === "NSE" ? "₹" : "$") +
        fmt(s.close) +
        '</td><td data-title="1 day" class="' +
        tone(s.oneDay) +
        '">' +
        pct(s.oneDay) +
        '</td><td data-title="' +
        period +
        '" class="' +
        tone(s.change) +
        '">' +
        pct(s.change) +
        '</td><td data-title="Avg cap (₹ cr)">' +
        (s.cap ? fmt(s.cap, 0) : "—") +
        '</td><td data-title="IVI weight">' +
        (s.member ? "<strong>5%</strong>" : "—") +
        "</td></tr>",
    )
    .join("");
}
function download() {
  const csv = [
    [
      "Company",
      "Ticker",
      "Market",
      "Sector",
      "Close date",
      "Currency",
      "Close",
      "1D %",
      period + " %",
      "Start date",
      "Average cap INR crore",
      "Cap period ended",
      "IVI weight %",
    ],
    ...shown.map((s) => [
      s.name,
      s.ticker,
      s.market,
      s.sector,
      s.date,
      s.market === "NSE" ? "INR" : "USD",
      s.close,
      (s.oneDay * 100).toFixed(4),
      (s.change * 100).toFixed(4),
      data.dates[start],
      s.cap ?? "",
      s.cap ? data.reviews.at(-1).period : "",
      s.member ? 5 : 0,
    ]),
  ];
  const blob = new Blob(
    [
      "\ufeff",
      csv
        .map((row) => row.map((c) => '"' + String(c).replaceAll('"', '""') + '"').join(","))
        .join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "IVI-" + data.dates.at(-1) + "-" + period + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function init() {
  const r = await fetch("./index.json", { cache: "no-cache" });
  if (!r.ok) throw Error("Price file not loaded");
  data = await r.json();
  const members = data.stocks.filter((s) => s.member);
  if (members.length !== 20 || data.levels.length !== data.dates.length) throw Error("Incomplete index");
  text("asof", "Closing prices · " + date(data.dates.at(-1)));
  text("breadth", members.filter((s) => s.oneDay > 0).length + " of 20");
  const sectors = [...new Set(data.stocks.map((s) => s.sector))].sort();
  for (const sector of sectors) $("sector").add(new Option(sector, sector));
  for (const key of Object.keys(data.bench)) $("benchmark").add(new Option(key, key));
  $("sectors").innerHTML = sectors
    .map((label) => ({ label, weight: 5 * members.filter((s) => s.sector === label).length }))
    .filter((s) => s.weight)
    .sort((a, b) => b.weight - a.weight)
    .map(
      (s) =>
        '<div><div class="sector-head"><span>' +
        esc(s.label) +
        "</span><b>" +
        s.weight +
        '%</b></div><div class="track"><div style="width:' +
        s.weight +
        '%"></div></div></div>',
    )
    .join("");
  $("reviews").innerHTML = data.reviews
    .map(({ period, first, members }, i) => {
      const before = data.reviews[i - 1]?.members ?? [];
      const added = members.filter((t) => !before.includes(t)).join(", ") || "None";
      const removed = before.filter((t) => !members.includes(t)).join(", ") || "None";
      return (
        "<p><b>" +
        date(first) +
        "</b> · AMFI through " +
        date(period) +
        "<br>" +
        (i
          ? "Added " + added + ". Removed " + removed + "."
          : "Initial constituents include " + added + ".") +
        "</p>"
      );
    })
    .join("");
  $("sources").innerHTML =
    "Source files · " +
    link(data.sources.equities, "NSE closes (ZIP)") +
    " · " +
    link(data.sources.indices, "Nifty indices (CSV)") +
    " · " +
    link(data.sources.amfi, "AMFI ranking (Excel)") +
    " · " +
    link("https://www.amfiindia.com/otherdata/categorisation-of-stocks", "Historical rankings") +
    ". US closes come from the linked Nasdaq histories.";
  $("content").hidden = false;
  document.querySelectorAll("[data-period]").forEach(
    (btn) =>
      (btn.onclick = () => {
        period = btn.dataset.period;
        performance();
      }),
  );
  for (const id of ["sector", "members", "sort"]) $(id).onchange = table;
  $("search").oninput = table;
  $("benchmark").onchange = performance;
  $("reset").onclick = () => {
    $("search").value = "";
    $("members").checked = false;
    $("sector").value = "";
    $("sort").value = "rank";
    table();
  };
  $("export").onclick = download;
  performance();
  new ResizeObserver(plot).observe($("chartbox"));
}
init().catch(() => {
  text("asof", "Unable to load prices. Refresh the page.");
  $("content").hidden = true;
});
