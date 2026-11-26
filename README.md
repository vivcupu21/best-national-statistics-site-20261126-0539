# Kalandria National Statistics

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

A national statistics site for the fictional **Republic of Kalandria** — population, economy, regions and environment, 2019–2024. It runs entirely offline from static files: no network requests, no external libraries, no build step. Charts are inline SVG drawn from local data; every control works.

## What is inside

- **Overview** — headline indicators for a chosen year, GDP and population charts, latest releases.
- **Economy** — switchable charts (GDP, unemployment, inflation, exports/imports), a GDP-by-sector donut, jobs by sector, a full 2019–2024 indicator table, and a working CSV download of the table.
- **Population** — age structure, life expectancy, and a sortable, searchable table of the six provinces.
- **Regions &amp; environment** — provincial population chart, a province explorer, and environment indicators (forest cover, renewable electricity, CO₂, protected land).

All figures are internally consistent: provincial populations add up to the national total, age-group shares add to 100%, and sector shares add to 100%.

## Run it locally

```sh
cd app
python3 -m http.server 8080
# open http://localhost:8080/
```

Or open `app/index.html` directly in a browser. Node 22.18+ is needed only to build the submission dossier:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/` — the site: `index.html`, `style.css`, `data.js`, `app.js`
- `screenshots/` — real renders of the running site (desktop + phone)
- `vendor/makefun-frontend.ts` — make.fun's dossier library, copied unchanged from the kit
- `main.ts` — copies `app/` and `screenshots/` to the output directory and writes `dossier.json`

## License

MIT — see [LICENSE](LICENSE).
