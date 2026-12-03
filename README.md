# FutureGrowth Portfolio Dashboard v3.1

Executive-ready, dark enterprise dashboard for the **Advisor Opportunity Intelligence Platform**.
Static HTML/CSS/JS — no build step, no backend.

## Run
Open `index.html` in a modern browser (works from `file://`), or serve the folder:

```bash
python3 -m http.server 8080   # then visit http://localhost:8080
```

Chart.js 4.4.1 loads from the jsDelivr CDN (internet required for charts). If it is unreachable, charts show a
friendly fallback message while KPI cards, heatmap, funnel, lineage, simulator and ROI calculator keep working.
For fully offline use, download `chart.umd.min.js` into `js/` and change the `<script>` tag in `index.html`.

## Sections (keys 1–8)
1. **Executive** – 8 KPI cards (QoQ delta, sparkline, target status), growth chart, auto-generated insights, target attainment, regional snapshot
2. **Business** – revenue influenced, NNA by product/region, top AI-surfaced opportunities
3. **Operations** – data quality heatmap (6 domains × 5 dimensions), freshness vs SLA, incident log
4. **AI Center** – recommendation simulator (risk, objective, assets, allocation, product, tax, confidence threshold) with explanations, suitability filter and human-review guardrail; model scorecard
5. **Adoption** – 5-stage advisor funnel with step conversion and drop-off insight
6. **Lineage** – interactive SVG lineage (CRM/Accounting/Market → MDM → Data Product → AI → Dashboard); click a node for owner, SLA, freshness, DQ, upstream/downstream
7. **ROI** – calculator with Conservative/Base/Stretch presets: ROI %, payback, 3-year net, cumulative cost vs benefit chart
8. **Story** – 5-chapter executive narrative (←/→ keys), metrics follow the filters

Global **Product / Region / Time** filters drive all data-driven views. Header actions: Reset, **Export CSV**, **Print** (print-friendly stylesheet).

## Structure
```
index.html            app shell
css/styles.css        dark enterprise theme (CSS variables)
js/data.js            data used by the app (generated from data/kpiData.json)
js/charts.js          Chart.js foundation: theme, safe chart factory, formatters
js/sections.js        data model + the 8 sections
js/app.js             navigation, filters, shortcuts, export
data/kpiData.json     source dataset (edit, then regenerate js/data.js)
assets/               logo.svg, logo-mark.svg, favicon.svg
```

## Updating data
Edit `data/kpiData.json`, then regenerate `js/data.js`:
```bash
python3 -c "import json;d=json.load(open('data/kpiData.json'));open('js/data.js','w').write('window.FG_DATA = '+json.dumps(d,indent=2)+';\n')"
```
(To fetch the JSON live instead, serve over HTTP and replace the `data.js` script with a `fetch` call.)

## Notes
All figures are illustrative sample data. The recommendation simulator is a transparent rule-based scoring model for
demonstration, not investment advice.
