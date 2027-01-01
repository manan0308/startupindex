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
const pct = (n) => (!Number.isFinite(n) ? "—" : (n > 0 ? "+" : "") + fmt(n * 100) + "%");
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
  if (period === "All") return 0;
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

const last = (xs) => xs.at(-1);
const keys = () => Object.keys(data.bench);
const values = () => [data.levels, ...Object.values(data.bench)];
const fraction = (v, i, j = v.length - 1) => v[j] / v[i] - 1;
function performance() {
  start = periodStart();
  const bench = $("benchmark").value;
  const dates = data.dates.slice(start);
  const [model, ref] = [data.levels, data.bench[bench]].map((series) =>
    series.slice(start).map((n) => n / series[start] - 1),
  );
  let peak = 1,
    dd = 0;
  for (const x of model) {
    peak = Math.max(peak, 1 + x);
    dd = Math.min(dd, (1 + x) / peak - 1);
  }
  const spread = last(model) - last(ref);
  text("window", date(dates[0]) + " – " + date(last(dates)));
  text("drawdown", pct(dd));
  text("ddperiod", period);
  text("relative", "vs " + bench + " · " + period);
  text("spread", (spread > 0 ? "+" : "") + fmt(spread * 100) + " pp");
  text("return-label", period);
  document
    .querySelectorAll("[data-period]")
    .forEach((btn) => btn.setAttribute("aria-pressed", String(period === btn.dataset.period)));
  for (const [i, el] of [...$("cards").children].entries()) {
    const name = i ? keys()[i - 1] : "India Ventures Index";
    el.innerHTML = `<span>${esc(name)}</span><strong>${pct(fraction(values()[i], start))}</strong>`;
    if (i) el.setAttribute("aria-pressed", String(name === bench));
  }
  graph = { dates, model, ref, bench };
  plot();
  table();
}
function plot() {
  if (!graph) return;
  const { dates, model, ref, bench } = graph,
    svg = $("chart"),
    tip = $("tip");
  const w = svg.clientWidth,
    h = svg.clientHeight;
  if (w < 100 || h < 65) return;
  const low = Math.min(...model, ...ref),
    high = Math.max(...model, ...ref);
  const step =
    [0.005, 0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 5].find((v) => v >= (high - low) / 5) ||
    5;
  const min = Math.floor(low / step) * step,
    max = Math.max(min + step, Math.ceil(high / step) * step);
  const x = (i) => 42 + ((w - 50) * i) / (dates.length - 1),
    y = (v) => 13 + ((h - 44) * (max - v)) / (max - min);
  let paths = "";
  for (let i = 0; i <= Math.round((max - min) / step); i++) {
    const v = min + i * step;
    paths += `<path d="M42 ${y(v)}H${w - 8}" stroke="${Math.abs(v) < 0.00001 ? "#a7afbc" : "#dbe0e9"}"/><text x="35" y="${y(v) + 4}" text-anchor="end">${+(v * 100).toFixed(1)}%</text>`;
  }
  const count = Math.min(dates.length - 1, Math.max(2, Math.min(7, Math.floor((w - 50) / 110))));
  for (let i = 0; i <= count; i++) {
    const j = Math.round((i * (dates.length - 1)) / count);
    const label = dates.length < 122 ? date(dates[j]).slice(0, 6) : date(dates[j]).slice(3);
    paths += `<text x="${x(j)}" y="${h - 5}" text-anchor="${!i ? "start" : i === count ? "end" : "middle"}">${label}</text>`;
  }
  for (const [series, color, weight] of [
    [ref, "#747f94", 1.65],
    [model, "#1640ad", 2.4],
  ]) {
    const d = series.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join(" ");
    if (series === model) paths += `<path d="${d} V${h - 31}H42Z" fill="url(#wash)"/>`;
    paths += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linejoin="round"/><circle cx="${x(series.length - 1)}" cy="${y(last(series))}" r="3.7" fill="${color}"/>`;
  }
  svg.innerHTML = `<defs><linearGradient id="wash" x2="0%" y2="100%"><stop stop-color="#1640ad" stop-opacity=".13"/><stop offset="1" stop-color="#1640ad" stop-opacity="0"/></linearGradient></defs><g font-size="12" fill="#505966">${paths}</g><path id="cursor" stroke="#5870a8" stroke-dasharray="4 4"/>`;
  let cursor = dates.length - 1;
  function hide() {
    tip.hidden = true;
    $("cursor").removeAttribute("d");
  }
  function inspect(pos) {
    const j = (cursor = Math.max(0, Math.min(dates.length - 1, pos)));
    tip.innerHTML = `<strong>${date(dates[j])}</strong><br>IVI ${pct(model[j])}<br>${esc(bench)} ${pct(ref[j])}`;
    tip.hidden = false;
    tip.style.left =
      Math.max(0, Math.min(w - tip.offsetWidth, x(j) + (x(j) > w * 0.5 ? -tip.offsetWidth - 10 : 10))) +
      "px";
    $("cursor").setAttribute("d", `M${x(j)} 0 V${h - 27}`);
  }
  hide();
  svg.onpointermove = svg.onpointerdown = (e) =>
    inspect(
      Math.round(((e.clientX - svg.getBoundingClientRect().left - 42) / (w - 50)) * (dates.length - 1)),
    );
  // A touch pointer leaves immediately after a tap. Keep that date visible.
  svg.onpointerleave = (e) => {
    if (e.pointerType === "mouse") hide();
  };
  svg.onpointercancel = svg.onblur = hide;
  svg.onkeydown = (e) => {
    if (e.key === "Escape") return hide();
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      inspect({ ArrowLeft: cursor - 1, ArrowRight: cursor + 1, Home: 0, End: dates.length - 1 }[e.key]);
    }
  };
}
function change(s, from) {
  if (s.start > data.dates[from]) return null;
  // Do not imply a new US observation when India alone has traded.
  if (!s.moves) return s.date <= data.dates[from] ? null : s.returns[from];
  const moves = s.moves.slice(from + 1);
  if (moves.some((v) => !Number.isFinite(v))) return null;
  return moves.reduce((v, r) => v * (1 + r), 1) - 1;
}
function table() {
  const search = $("search").value.trim().toLowerCase(),
    sector = $("sector").value;
  const order =
    (key, asc = false) =>
    (a, b) =>
      a[key] == null
        ? b[key] == null
          ? 0
          : 1
        : b[key] == null
          ? -1
          : (asc ? 1 : -1) * (a[key] - b[key]);
  const sort = {
    rank: order("cap"),
    return: order("change"),
    bottom: order("change", true),
    day: order("oneDay"),
    name: (a, b) => a.name.localeCompare(b.name),
    new: (a, b) => (b.listed || "").localeCompare(a.listed || ""),
  };
  shown = data.stocks
    .filter(
      (s) =>
        (!$("members").checked || s.member) &&
        (!sector || s.sector === sector) &&
        (s.name + " " + s.ticker).toLowerCase().includes(search),
    )
    .map((s) =>
      s.stale ? { ...s, change: null, close: null, oneDay: null } : { ...s, change: change(s, start) },
    )
    .sort(sort[$("sort").value]);
  text(
    "count",
    shown.length +
      " of " +
      data.stocks.length +
      " companies · " +
      shown.filter((s) => s.member).length +
      " in IVI",
  );
  $("empty").hidden = !!shown.length;
  $("export").disabled = !shown.length;
  $("rows").innerHTML = shown
    .map(
      (
        s,
      ) => `<tr><th scope="row">${link(stockURL(s), esc(s.name) + " ↗<small>" + esc(s.market) + " · " + esc(s.ticker) + (s.listed ? " · " + date(s.listed) : "") + "</small>")}</th>
    <td>${esc(s.sector)}</td><td data-title="Close">${s.stale ? "Unavailable" : (s.market === "NSE" ? "₹" : "$") + fmt(s.close)}${s.market === "NASDAQ" ? "<small>" + (s.stale ? "Last " : "") + date(s.date) + "</small>" : ""}</td>
    <td data-title="1 day" class="${tone(s.oneDay)}">${pct(s.oneDay)}</td>
    <td data-title="${period}" class="${tone(s.change)}">${pct(s.change)}</td>
    <td data-title="Avg cap (₹ cr)">${s.cap ? fmt(s.cap, 0) : "—"}</td>
    <td data-title="IVI weight">${s.member ? "<strong>5%</strong>" : "—"}</td></tr>`,
    )
    .join("");
  const more = $("more");
  more.hidden = shown.length <= 12;
  const display = (all) => {
    [...$("rows").children].forEach((row, i) => {
      row.hidden = !all && i >= 12;
    });
    more.setAttribute("aria-expanded", String(all));
    text("more", all ? "Show first 12 ↑" : "View all " + shown.length + " companies ↓");
    more.onclick = () => {
      display(!all);
      if (all) {
        $("companies").scrollIntoView({ block: "start" });
        $("companies").focus({ preventScroll: true });
      } else {
        const firstNew = $("rows").children[12];
        firstNew?.scrollIntoView({ block: "start" });
        firstNew?.querySelector("a")?.focus({ preventScroll: true });
      }
    };
  };
  display($("members").checked);
}
function csv(label, rows) {
  const content = rows
    .map((row) => row.map((x) => '"' + String(x ?? "").replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff", content], { type: "text/csv;charset=utf-8" }));
  a.download = `IVI-${label}-${last(data.dates)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const asPct = (n) => (Number.isFinite(n) ? (n * 100).toFixed(4) : "");
function download() {
  csv("watchlist-" + period, [
    [
      "Company",
      "Ticker",
      "Market",
      "Sector",
      "NSE listing",
      "Close date",
      "Currency",
      "Close",
      "1D %",
      period + " %",
      "Period start",
      "Average cap INR crore",
      "Cap period ended",
      "IVI weight %",
      "Price status",
      "Price source",
    ],
    ...shown.map((s) => [
      s.name,
      s.ticker,
      s.market,
      s.sector,
      s.listed,
      s.date,
      s.market === "NSE" ? "INR" : "USD",
      s.close,
      asPct(s.oneDay),
      asPct(s.change),
      data.dates[start],
      s.cap,
      s.cap ? last(data.reviews).period : "",
      s.member ? 5 : 0,
      s.stale ? "Unavailable" : "Verified close",
      s.market === "NSE" ? data.sources.equities : stockURL(s),
    ]),
  ]);
}

function quarters() {
  const grouped = new Map();
  data.dates.forEach((d, i) => {
    const month = +d.slice(5, 7),
      fy = +d.slice(0, 4) + (month >= 4 ? 1 : 0);
    const label = `Q${((Math.floor((month - 1) / 3) + 3) % 4) + 1} FY${String(fy).slice(-2)}`;
    const entry = grouped.get(label) ?? { label, from: Math.max(0, i - 1) };
    entry.to = i;
    grouped.set(label, entry);
  });
  const rows = [...grouped.values()]
    .reverse()
    .map((q) => ({ ...q, returns: values().map((v) => fraction(v, q.from, q.to)) }));
  const names = ["IVI", ...keys()];
  $("qhead").innerHTML =
    "<tr><th>Quarter · NSE dates</th>" + names.map((n) => "<th>" + esc(n) + "</th>").join("") + "</tr>";
  const render = (expanded) => {
    $("qbody").innerHTML = rows
      .slice(0, expanded ? rows.length : 4)
      .map(
        ({ label, from, to, returns }) =>
          `<tr><th scope="row">${label}<small>${date(data.dates[from])} – ${date(data.dates[to])}</small></th>${returns.map((r, i) => `<td data-title="${esc(names[i])}" class="${tone(r)}">${pct(r)}</td>`).join("")}</tr>`,
      )
      .join("");
    $("expand").hidden = rows.length <= 4;
    $("expand").setAttribute("aria-expanded", String(expanded));
    text("expand", expanded ? "Show fewer quarters ↑" : `See all ${rows.length} quarters ↓`);
    $("expand").onclick = () => {
      render(!expanded);
      const target = expanded ? $("quarters") : $("qbody").children[4];
      target?.scrollIntoView({ block: "start" });
      $("qbody").closest(".scroll").focus({ preventScroll: true });
    };
  };
  render(false);
  $("qexport").onclick = () =>
    csv("quarters", [
      ["Fiscal quarter", "From close", "To close", ...names.map((n) => n + " %")],
      ...rows.map(({ label, from, to, returns }) => [
        label,
        data.dates[from],
        data.dates[to],
        ...returns.map(asPct),
      ]),
    ]);
}
function focusCompanies(s) {
  $("search").value = s?.ticker ?? "";
  $("members").checked = !s;
  $("sector").value = "";
  $("sort").value = "rank";
  table();
  $("companies").scrollIntoView({ block: "start" });
  // Jump to the matching result without opening the phone keyboard.
  (s ? $("rows").querySelector("a") : $("members"))?.focus({ preventScroll: true });
}
function newListings() {
  const recent = data.stocks
    .filter((s) => s.listed && s.listed === s.start)
    .sort((a, b) => b.listed.localeCompare(a.listed))
    .slice(0, 4);
  $("listings").hidden = !recent.length;
  for (const s of recent) {
    const b = document.createElement("button"),
      r = change(s, data.dates.indexOf(s.listed));
    b.innerHTML = `<span>${date(s.listed)} ↘</span><strong>${esc(s.name)}</strong><b class="${tone(r)}">${pct(r)}</b>`;
    b.onclick = () => focusCompanies(s);
    $("recent").append(b);
  }
}
function about() {
  const ranks = last(data.reviews);
  const nse = data.stocks.filter((s) => s.market === "NSE");
  const us = data.stocks.filter((s) => s.market === "NASDAQ");
  text(
    "eligibility",
    `I rank the ${nse.length} NSE companies on my list by AMFI’s six-month average market cap. ${ranks.eligible} had a ranking for the period ending ${date(ranks.period)}. I take the top 20 on the first trading day after a 31-day delay. The ${us.length} Nasdaq names stay outside the index.`,
  );
  text(
    "calculation",
    `I started at 100 on ${date(data.dates[0])}. Each trading day I give every member 5% and apply the average of their price changes to the last level. A reading of 120 means a 20% gain since the start. I adjust for verified splits and bonus shares.`,
  );
  text(
    "capnote",
    `Dates under company names show NSE listings. Market cap is the AMFI average for the six months ended ${date(ranks.period)}. A dash means there’s no applicable figure or the company listed after the start of the period. Nasdaq returns are in USD through the date shown. I hide US prices and returns when they’re more than five days behind the NSE close.`,
  );
  $("reviews").innerHTML = data.reviews
    .map(({ period, first, members, url }, i) => {
      const before = data.reviews[i - 1]?.members ?? [];
      const changes = (x, y) => esc(x.filter((t) => !y.includes(t)).join(", ") || "none");
      return `<p><strong>${date(first)}</strong> · ${link(url, "AMFI ranking through " + date(period))}<br>${i ? "Added " + changes(members, before) + ". Removed " + changes(before, members) + ".<br>" : ""}Members · ${esc(members.join(", "))}</p>`;
    })
    .reverse()
    .join("");
  const sources = data.sources;
  $("sources").innerHTML =
    [
      link(sources.equities, "NSE bhavcopy (ZIP)"),
      link(sources.indices, "Nifty indices (CSV)"),
      link(sources.listings, "NSE listings (CSV)"),
      link("https://www.amfiindia.com/otherdata/categorisation-of-stocks", "AMFI rankings"),
      link(
        "https://github.com/manan0308/startupindex/blob/main/scripts/SOURCES.md",
        "Selection and corporate actions",
      ),
    ].join(" · ") + ". Each Nasdaq company links to its own price history.";
}
function reportURLs(d) {
  // Daily history contains both legacy and UDiFF sessions.
  const base = "https://nsearchives.nseindia.com/content/";
  const [year, month, day] = d.split("-");
  const mon = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ")[Number(month) - 1];
  return {
    equities: base + (d < "2024-07-08"
      ? `historical/EQUITIES/${year}/${mon}/cm${day}${mon}${year}bhav.csv.zip`
      : `cm/BhavCopy_NSE_CM_0_0_0_${year}${month}${day}_F_0000.csv.zip`),
    indices: base + `indices/ind_close_all_${day}${month}${year}.csv`,
  };
}
async function init() {
  document.addEventListener("pointerdown", (e) => {
    if (!$("chart").contains(e.target)) {
      $("tip").hidden = true;
      $("cursor")?.removeAttribute("d");
    }
  });
  const r = await fetch("./index.json", { cache: "no-cache" });
  if (!r.ok) throw Error("Could not load the index");
  data = await r.json();
  const members = data.stocks.filter((s) => s.member);
  if (members.length !== 20 || data.dates.length !== data.levels.length || keys().length !== 3)
    throw Error("Incomplete series");
  const source = reportURLs(last(data.dates));
  if (source.equities !== data.sources.equities || source.indices !== data.sources.indices)
    throw Error("Closing reports do not match the latest session");
  text("asof", "Close · " + date(last(data.dates)));
  $("bhavcopy").href = source.equities;
  $("bhavcopy").title = "Download the NSE closing report for " + date(last(data.dates)) + " (ZIP)";
  $("bhavcopy").hidden = false;
  document.querySelector(".level").hidden = false;
  text("total", data.stocks.length);
  text("level", fmt(last(data.levels)));
  text("day", pct(fraction(data.levels, data.levels.length - 2)) + " · 1 day");
  const rising = members.filter((s) => s.oneDay > 0).length;
  text("breadth", rising + " of 20 rose");
  $("marks").innerHTML = "<i></i>".repeat(rising) + "<i class='rest'></i>".repeat(20 - rising);
  const sectors = [...new Set(data.stocks.map((s) => s.sector))].sort();
  for (const name of sectors) $("sector").add(new Option(name, name));
  $("cards").append(document.createElement("div"));
  for (const name of keys()) {
    $("benchmark").add(new Option(name, name));
    const btn = document.createElement("button");
    btn.title = "Compare IVI with " + name;
    btn.onclick = () => {
      $("benchmark").value = name;
      performance();
    };
    $("cards").append(btn);
  }
  $("sectors").innerHTML = sectors
    .map((label) => ({ label, weight: members.filter((s) => s.sector === label).length * 5 }))
    .filter((s) => s.weight)
    .sort((a, b) => b.weight - a.weight)
    .map(
      ({ label, weight }) =>
        `<div class="sector"><span>${esc(label)}</span><div class="track"><div style="width:${weight}%"></div></div><b>${weight}%</b></div>`,
    )
    .join("");
  document.querySelectorAll("[data-period]").forEach(
    (btn) =>
      (btn.onclick = () => {
        period = btn.dataset.period;
        performance();
      }),
  );
  for (const id of ["sector", "members", "sort"]) $(id).onchange = table;
  $("search").oninput = table;
  $("search").onkeydown = (e) => {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    if (shown.length) $("rows").querySelector("a")?.focus();
    else $("reset").focus();
  };
  $("benchmark").onchange = performance;
  $("reset").onclick = () => {
    $("search").value = "";
    $("members").checked = false;
    $("sector").value = "";
    $("sort").value = "rank";
    table();
  };
  $("holdings").onclick = (e) => {
    e.preventDefault();
    focusCompanies();
  };
  $("export").onclick = download;
  $("history").onclick = () =>
    csv("daily-" + period, [
      ["NSE date", "IVI level", ...keys(), "IVI members", "NSE bhavcopy", "Nifty report"],
      ...data.dates
        .slice(start)
        .map((d, i) => [
          d,
          ...values().map((v) => v[start + i]),
          data.reviews.findLast((r) => r.first <= d).members.join(" "),
          reportURLs(d).equities,
          reportURLs(d).indices,
        ]),
    ]);
  $("performance").hidden = $("content").hidden = false;
  about();
  newListings();
  quarters();
  performance();
  new ResizeObserver(plot).observe($("chartbox"));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
init().catch((e) => {
  console.error(e);
  text("asof", "Couldn’t load verified prices. Please reload.");
  $("performance").hidden = $("content").hidden = true;
  $("bhavcopy").hidden = document.querySelector(".level").hidden = true;
});
