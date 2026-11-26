// Kalandria National Statistics — single-page app, no network use.
// All rendering is done here from the local data.js. Hash routes:
//   #/            Overview
//   #/economy     Economy
//   #/population  Population
//   #/regions     Regions & environment

(function () {
  "use strict";

  var view = document.getElementById("view");
  var yearSelect = document.getElementById("year-select");
  var K = KALANDRIA;
  var years = K.years;
  var state = { year: 2024, metric: "gdp", province: "Meridia", sortKey: "pop", sortDir: -1, query: "" };

  function yearIndex(y) { return years.indexOf(y); }
  function val(series, y) { return K.series[series][yearIndex(y)]; }
  function fmt(n, d) { return Number(n).toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function gdpPerCapita(y) { return (val("gdp", y) * 1e9) / (val("population", y) * 1e3); }
  function growth(series, y) {
    var i = yearIndex(y);
    if (i <= 0) return null;
    return ((K.series[series][i] - K.series[series][i - 1]) / K.series[series][i - 1]) * 100;
  }

  // ---------- SVG charts (inline, no libraries) ----------

  function lineChart(seriesList, opts) {
    // seriesList: [{label, values, color}]
    var w = opts.width || 760, h = opts.height || 280;
    var padL = 52, padR = 16, padT = 18, padB = 34;
    var all = [];
    seriesList.forEach(function (s) { s.values.forEach(function (v) { all.push(v); }); });
    var min = Math.min.apply(null, all), max = Math.max.apply(null, all);
    var span = max - min || 1;
    min -= span * 0.12; max += span * 0.12;
    var iw = w - padL - padR, ih = h - padT - padB;
    function X(i) { return padL + (iw * i) / (years.length - 1); }
    function Y(v) { return padT + ih - ((v - min) / (max - min)) * ih; }
    var out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Line chart" class="chart">';
    var ticks = 4;
    for (var t = 0; t <= ticks; t++) {
      var tv = min + ((max - min) * t) / ticks;
      var ty = Y(tv);
      out += '<line x1="' + padL + '" y1="' + ty.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + ty.toFixed(1) + '" class="grid"/>';
      out += '<text x="' + (padL - 8) + '" y="' + (ty + 4).toFixed(1) + '" text-anchor="end" class="axis">' + fmt(tv, 1) + '</text>';
    }
    years.forEach(function (y, i) {
      out += '<text x="' + X(i).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" class="axis">' + y + '</text>';
    });
    seriesList.forEach(function (s) {
      var pts = s.values.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ");
      out += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
      s.values.forEach(function (v, i) {
        out += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="4" fill="' + s.color + '"><title>' + years[i] + ': ' + fmt(v, 1) + ' ' + (opts.unit || "") + '</title></circle>';
      });
    });
    out += "</svg>";
    return out;
  }

  function barChart(items, opts) {
    // items: [{label, value}]
    var w = opts.width || 760, h = opts.height || 280;
    var padL = 52, padR = 16, padT = 18, padB = 34;
    var max = Math.max.apply(null, items.map(function (d) { return d.value; })) * 1.1;
    var iw = w - padL - padR, ih = h - padT - padB;
    var bw = iw / items.length;
    var out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Bar chart" class="chart">';
    for (var t = 0; t <= 4; t++) {
      var tv = (max * t) / 4, ty = padT + ih - (ih * t) / 4;
      out += '<line x1="' + padL + '" y1="' + ty.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + ty.toFixed(1) + '" class="grid"/>';
      out += '<text x="' + (padL - 8) + '" y="' + (ty + 4).toFixed(1) + '" text-anchor="end" class="axis">' + fmt(tv, 0) + '</text>';
    }
    items.forEach(function (d, i) {
      var bh = (ih * d.value) / max;
      var x = padL + i * bw + bw * 0.18, y = padT + ih - bh;
      out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.64).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + (opts.color || "#1d5f8a") + '"><title>' + esc(d.label) + ': ' + fmt(d.value, 1) + ' ' + (opts.unit || "") + '</title></rect>';
      out += '<text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" class="axis strong">' + fmt(d.value, 1) + '</text>';
      out += '<text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" class="axis">' + esc(d.label) + '</text>';
    });
    out += "</svg>";
    return out;
  }

  function hbarChart(items, opts) {
    // horizontal bars, good for age groups
    var w = opts.width || 760, rowH = 44, padL = 170, padR = 60, padT = 8;
    var h = padT + items.length * rowH + 10;
    var max = Math.max.apply(null, items.map(function (d) { return d.value; })) * 1.08;
    var iw = w - padL - padR;
    var out = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Horizontal bar chart" class="chart">';
    items.forEach(function (d, i) {
      var y = padT + i * rowH;
      var bw = (iw * d.value) / max;
      out += '<text x="' + (padL - 10) + '" y="' + (y + 22) + '" text-anchor="end" class="axis">' + esc(d.label) + '</text>';
      out += '<rect x="' + padL + '" y="' + (y + 6) + '" width="' + bw.toFixed(1) + '" height="24" rx="3" fill="' + (opts.color || "#1d5f8a") + '"><title>' + esc(d.label) + ': ' + fmt(d.value, 1) + '%</title></rect>';
      out += '<text x="' + (padL + bw + 8).toFixed(1) + '" y="' + (y + 22) + '" class="axis strong">' + fmt(d.value, 1) + '%</text>';
    });
    out += "</svg>";
    return out;
  }

  function donut(items) {
    var size = 220, r = 80, c = 2 * Math.PI * r, cx = size / 2, cy = size / 2;
    var offset = 0, out = '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Donut chart" class="donut">';
    items.forEach(function (d) {
      var len = (c * d.value) / 100;
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + d.color + '" stroke-width="34" stroke-dasharray="' + len.toFixed(1) + ' ' + (c - len).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"><title>' + esc(d.label) + ': ' + fmt(d.value, 1) + '%</title></circle>';
      offset += len;
    });
    out += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-big">100%</text>';
    out += '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="axis">of GDP</text>';
    out += "</svg>";
    return out;
  }

  // ---------- shared bits ----------

  function kpiCard(label, value, sub) {
    return '<div class="kpi"><div class="kpi-label">' + label + '</div><div class="kpi-value">' + value + '</div><div class="kpi-sub">' + sub + '</div></div>';
  }

  function yearTable() {
    var rows = years.map(function (y) {
      var g = growth("gdp", y);
      return "<tr><td>" + y + "</td><td>" + fmt(val("population", y)) + "</td><td>" + fmt(val("gdp", y), 1) + "</td><td>" + fmt(gdpPerCapita(y), 0) + "</td><td>" + fmt(val("unemployment", y), 1) + "%</td><td>" + fmt(val("inflation", y), 1) + "%</td><td>" + (g === null ? "—" : (g > 0 ? "+" : "") + fmt(g, 1) + "%") + "</td></tr>";
    }).join("");
    return '<table class="data"><thead><tr><th>Year</th><th>Population (000s)</th><th>GDP (bn KLD)</th><th>GDP per person (KLD)</th><th>Unemployment</th><th>Inflation</th><th>GDP growth</th></tr></thead><tbody>' + rows + "</tbody></table>";
  }

  function navActive(route) {
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + route);
    });
  }

  // ---------- pages ----------

  function pageOverview() {
    var y = state.year;
    var g = growth("gdp", y), pg = growth("population", y);
    var html = '<section class="hero"><h1>Statistics of the Republic of Kalandria</h1>'
      + '<p>Official figures for our country — population, economy, regions and environment — published openly so anyone can check them. Use the year selector to look back to 2019.</p></section>';
    html += '<div class="kpis">'
      + kpiCard("Population, " + y, fmt(val("population", y) * 1000), pg === null ? "First year in series" : (pg > 0 ? "+" : "") + fmt(pg, 2) + "% on previous year")
      + kpiCard("GDP, " + y, fmt(val("gdp", y), 1) + " bn KLD", g === null ? "First year in series" : (g > 0 ? "+" : "") + fmt(g, 1) + "% on previous year")
      + kpiCard("GDP per person, " + y, fmt(gdpPerCapita(y), 0) + " KLD", "Current prices")
      + kpiCard("Unemployment, " + y, fmt(val("unemployment", y), 1) + "%", "Share of the labour force")
      + "</div>";
    html += '<div class="grid2"><section class="card"><h2>Gross domestic product, 2019–2024</h2>'
      + lineChart([{ label: "GDP", values: K.series.gdp, color: "#1d5f8a" }], { unit: "bn KLD" })
      + '<p class="note">GDP in billion kaldar, current prices. The 2020 dip follows the pandemic year; growth returned in 2021 and has continued since.</p></section>'
      + '<section class="card"><h2>Population, 2019–2024</h2>'
      + barChart(years.map(function (yy, i) { return { label: String(yy), value: K.series.population[i] }; }), { unit: "000s", color: "#4d8a4f" })
      + '<p class="note">Resident population in thousands at 1 January. Kalandria has grown every year in the series.</p></section></div>';
    html += '<section class="card"><h2>Latest releases</h2><ul class="releases">'
      + K.releases.map(function (r) { return '<li><span class="rel-date">' + esc(r.date) + '</span><strong>' + esc(r.title) + '</strong><span>' + esc(r.detail) + '</span></li>'; }).join("")
      + '</ul></section>';
    html += '<section class="card"><h2>Explore the statistics</h2><div class="links">'
      + '<a href="#/economy">Economy — GDP, jobs, prices and trade</a>'
      + '<a href="#/population">Population — age, births and provinces</a>'
      + '<a href="#/regions">Regions &amp; environment — six provinces, forests and energy</a>'
      + "</div></section>";
    return html;
  }

  var METRICS = {
    gdp: { title: "Gross domestic product", unit: "bn KLD", series: ["gdp"], colors: ["#1d5f8a"], note: "GDP in billion kaldar, current prices. Growth in 2024 was 4.1%." },
    unemployment: { title: "Unemployment rate", unit: "%", series: ["unemployment"], colors: ["#b3541e"], note: "Share of the labour force without work but looking for a job. The rate has fallen every year since 2020." },
    inflation: { title: "Inflation (consumer prices)", unit: "%", series: ["inflation"], colors: ["#8a6d9b"], note: "Annual change in consumer prices. The 2022 peak of 6.8% was driven by energy; it has eased since." },
    trade: { title: "Exports and imports", unit: "bn KLD", series: ["exports", "imports"], colors: ["#1d5f8a", "#c9a227"], note: "Kalandria has run a trade surplus in every year of the series; the 2024 surplus was 0.9 bn KLD." },
  };

  function pageEconomy() {
    var m = METRICS[state.metric];
    var list = m.series.map(function (key, i) {
      return { label: key === "gdp" ? "GDP" : key.charAt(0).toUpperCase() + key.slice(1), values: K.series[key], color: m.colors[i] };
    });
    var tabs = Object.keys(METRICS).map(function (key) {
      return '<button class="tab' + (key === state.metric ? " on" : "") + '" data-metric="' + key + '">' + METRICS[key].title + "</button>";
    }).join("");
    var html = '<h1>Economy</h1><p class="lede">Output, jobs, prices and trade for the Republic of Kalandria, 2019–2024.</p>';
    html += '<div class="tabs" role="tablist">' + tabs + "</div>";
    html += '<section class="card"><h2>' + m.title + ", 2019–2024</h2>"
      + lineChart(list, { unit: m.unit })
      + '<p class="note">' + m.note + "</p></section>";
    html += '<div class="grid2"><section class="card"><h2>What makes up GDP, 2024</h2>'
      + donut(K.sectors)
      + '<ul class="legend">' + K.sectors.map(function (s) { return '<li><span class="swatch" style="background:' + s.color + '"></span>' + esc(s.label) + " — " + fmt(s.value, 1) + "%</li>"; }).join("") + "</ul>"
      + '<p class="note">Services dominate the economy; industry is second, led by shipbuilding and food processing.</p></section>'
      + '<section class="card"><h2>Jobs by sector, 2024</h2>'
      + hbarChart(K.employment.map(function (e) { return { label: e.label, value: e.value }; }), { color: "#4d8a4f" })
      + '<p class="note">Agriculture employs 13.3% of workers but produces 8.4% of output — a common pattern as farming mechanises.</p></section></div>';
    html += '<section class="card"><h2>Annual indicators, 2019–2024</h2>' + yearTable()
      + '<p><button class="btn" id="csv-btn" type="button">Download these figures as CSV</button></p>'
      + '<p class="note">The CSV contains exactly the table above, so you can check or reuse the numbers.</p></section>';
    return html;
  }

  function provinceRows() {
    var rows = K.provinces.slice();
    var q = state.query.trim().toLowerCase();
    if (q) rows = rows.filter(function (p) { return (p.name + " " + p.capital).toLowerCase().indexOf(q) !== -1; });
    rows.sort(function (a, b) {
      var av, bv;
      if (state.sortKey === "name") { av = a.name; bv = b.name; }
      else if (state.sortKey === "capital") { av = a.capital; bv = b.capital; }
      else if (state.sortKey === "area") { av = a.area; bv = b.area; }
      else if (state.sortKey === "density") { av = a.pop * 1000 / a.area; bv = b.pop * 1000 / b.area; }
      else { av = a.pop; bv = b.pop; }
      if (av < bv) return -1 * state.sortDir;
      if (av > bv) return 1 * state.sortDir;
      return 0;
    });
    if (!rows.length) return '<tr><td colspan="6">No province matches “' + esc(state.query) + '”. Try clearing the search.</td></tr>';
    return rows.map(function (p) {
      var share = (p.pop / val("population", 2024)) * 100;
      return "<tr><td>" + esc(p.name) + "</td><td>" + esc(p.capital) + "</td><td>" + fmt(p.pop * 1000) + "</td><td>" + fmt(share, 1) + "%</td><td>" + fmt(p.area) + "</td><td>" + fmt(p.pop * 1000 / p.area, 1) + "</td></tr>";
    }).join("");
  }

  function pagePopulation() {
    var y = state.year;
    var html = '<h1>Population</h1><p class="lede">Who lives in Kalandria, how old they are, and where they live. Figures for ' + y + ".</p>";
    html += '<div class="kpis">'
      + kpiCard("Population, " + y, fmt(val("population", y) * 1000), "Resident population at 1 January")
      + kpiCard("Median age, " + y, fmt(val("medianAge", y), 1) + " years", "Half the population is older, half younger")
      + kpiCard("Life expectancy, " + y, fmt(val("lifeExpectancy", y), 1) + " years", "At birth, both sexes combined")
      + kpiCard("Births, " + y, fmt(val("births", y), 1) + " per 1,000", "Live births per 1,000 people")
      + "</div>";
    html += '<div class="grid2"><section class="card"><h2>Age structure, 2024</h2>'
      + hbarChart(K.ageGroups, { color: "#1d5f8a" })
      + '<p class="note">42.8% of Kalandrians are aged 25–54. The 65-and-over share (12.5%) has risen slowly as life expectancy grows.</p></section>'
      + '<section class="card"><h2>Life expectancy, 2019–2024</h2>'
      + lineChart([{ label: "Life expectancy", values: K.series.lifeExpectancy, color: "#4d8a4f" }], { unit: "years" })
      + '<p class="note">Life expectancy dipped in 2020 and has risen every year since, reaching 77.8 years in 2024.</p></section></div>';
    html += '<section class="card"><h2>Population by province, 2024</h2>'
      + '<p><label class="search">Search provinces or capitals: <input id="prov-search" type="search" placeholder="e.g. Saphira" value="' + esc(state.query) + '"></label></p>'
      + '<table class="data"><thead><tr>'
      + '<th><button class="sort" data-sort="name">Province</button></th>'
      + '<th><button class="sort" data-sort="capital">Capital</button></th>'
      + '<th><button class="sort" data-sort="pop">Population</button></th>'
      + '<th>Share of country</th>'
      + '<th><button class="sort" data-sort="area">Area (km²)</button></th>'
      + '<th><button class="sort" data-sort="density">People per km²</button></th>'
      + "</tr></thead><tbody>" + provinceRows() + "</tbody></table>"
      + '<p class="note">Click a column heading to sort. Provincial populations add up to the national total of 4,286,000.</p></section>';
    return html;
  }

  function pageRegions() {
    var p = K.provinces.filter(function (x) { return x.name === state.province; })[0] || K.provinces[0];
    var share = (p.pop / val("population", 2024)) * 100;
    var options = K.provinces.map(function (x) { return '<option value="' + esc(x.name) + '"' + (x.name === p.name ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("");
    var html = '<h1>Regions &amp; environment</h1><p class="lede">Six provinces, one country — and the land and energy that sustain them.</p>';
    html += '<section class="card"><h2>Population by province, 2024</h2>'
      + barChart(K.provinces.map(function (x) { return { label: x.name, value: x.pop }; }), { unit: "000s", color: "#8a6d9b" })
      + '<p class="note">Meridia, home to the capital Port Meridia, holds 28.9% of the country. Tormund is the largest province by area and the smallest by people.</p></section>';
    html += '<div class="grid2"><section class="card"><h2>Province in focus</h2>'
      + '<p><label>Choose a province: <select id="prov-select">' + options + "</select></label></p>"
      + '<dl class="facts">'
      + "<dt>Province</dt><dd>" + esc(p.name) + "</dd>"
      + "<dt>Capital</dt><dd>" + esc(p.capital) + "</dd>"
      + "<dt>Population (2024)</dt><dd>" + fmt(p.pop * 1000) + " (" + fmt(share, 1) + "% of the country)</dd>"
      + "<dt>Area</dt><dd>" + fmt(p.area) + " km²</dd>"
      + "<dt>Density</dt><dd>" + fmt(p.pop * 1000 / p.area, 1) + " people per km²</dd>"
      + "<dt>Coastline</dt><dd>" + esc(p.coastline) + "</dd>"
      + "<dt>Known for</dt><dd>" + esc(p.note) + "</dd>"
      + "</dl></section>"
      + '<section class="card"><h2>Environment, 2024</h2><div class="kpis stack">'
      + kpiCard("Forest cover", fmt(K.environment.forestCover, 1) + "%", "Share of land area under forest")
      + kpiCard("Renewable electricity", fmt(K.environment.renewableElectricity, 1) + "%", "Mostly hydro from the Ondria falls")
      + kpiCard("CO₂ per person", fmt(K.environment.co2PerCapita, 1) + " tonnes", "Per year")
      + kpiCard("Protected land", fmt(K.environment.protectedLand, 1) + "%", "National parks and reserves")
      + kpiCard("Recycling rate", fmt(K.environment.recyclingRate, 1) + "%", "Of household waste")
      + kpiCard("Good air days", fmt(K.environment.airQualityGoodDays), "Days per year rated good")
      + "</div></section></div>";
    return html;
  }

  // ---------- render + events ----------

  function route() {
    var hash = location.hash.replace(/^#\/?/, "") || "";
    navActive("/" + hash);
    if (hash === "economy") view.innerHTML = pageEconomy();
    else if (hash === "population") view.innerHTML = pagePopulation();
    else if (hash === "regions") view.innerHTML = pageRegions();
    else view.innerHTML = pageOverview();
    window.scrollTo(0, 0);
  }

  function downloadCsv() {
    var lines = ["Year,Population (000s),GDP (bn KLD),GDP per person (KLD),Unemployment (%),Inflation (%),GDP growth (%)"];
    years.forEach(function (y) {
      var g = growth("gdp", y);
      lines.push([y, val("population", y), val("gdp", y).toFixed(1), Math.round(gdpPerCapita(y)), val("unemployment", y).toFixed(1), val("inflation", y).toFixed(1), g === null ? "" : g.toFixed(1)].join(","));
    });
    var blob = new Blob([lines.join("\n") + "\n"], { type: "text/csv" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "kalandria-indicators-2019-2024.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  yearSelect.innerHTML = years.map(function (y) { return '<option value="' + y + '"' + (y === state.year ? " selected" : "") + ">" + y + "</option>"; }).join("");
  yearSelect.addEventListener("change", function () {
    state.year = Number(yearSelect.value);
    route();
  });

  view.addEventListener("click", function (e) {
    var tab = e.target.closest("[data-metric]");
    if (tab) { state.metric = tab.getAttribute("data-metric"); route(); return; }
    var sort = e.target.closest("[data-sort]");
    if (sort) {
      var key = sort.getAttribute("data-sort");
      if (state.sortKey === key) state.sortDir *= -1;
      else { state.sortKey = key; state.sortDir = key === "name" || key === "capital" ? 1 : -1; }
      route();
      return;
    }
    if (e.target.id === "csv-btn") { downloadCsv(); }
  });

  view.addEventListener("input", function (e) {
    if (e.target.id === "prov-search") {
      state.query = e.target.value;
      var tbody = view.querySelector("table.data tbody");
      if (tbody) {
        tbody.innerHTML = provinceRows();
        var input = document.getElementById("prov-search");
        if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
      }
    }
  });

  view.addEventListener("change", function (e) {
    if (e.target.id === "prov-select") { state.province = e.target.value; route(); }
  });

  window.addEventListener("hashchange", route);
  route();
})();
