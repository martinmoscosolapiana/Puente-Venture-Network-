# Puente Venture Network (demo)

*Un puente entre el talento y el capital. / A bridge between talent and capital.*

A demo site for a vetted network that connects Colombian startups, investors and diaspora angels and mentors on a map. Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and MapLibre GL.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

Deploy: import the repository into Vercel. No environment variables or extra settings are needed.

## Pages

| Route | What it is |
|---|---|
| `/` | Home: tagline, animated map, the 30% / 6.2% statistic, member types, how it works |
| `/map` | Full-screen map: members, investor coverage, verified deals, Gap view, filters |
| `/apply` | Published verification criteria and a form that doesn't send anything |
| `/app` | The demo account (founder view and investor view) |
| `/events` | Two planned events (month only) |
| `/impact` | The metrics we will publish, with "Publishing from 2027" |
| `/about` | Placeholder sections for Martin to write, plus the disclosure line |
| `/tour` | Auto-playing walkthrough for screen recording (about 85 seconds) |

## Honesty rules, and where the code enforces them

- **Deals.** `data/deals.json` holds public funding rounds only. The site reads them through `verifiedDeals` in `lib/data.ts`, which drops anything that isn't `"status": "verified"`, has no `sourceUrl`, or has no coordinates. All 27 entries are currently `to_verify`, so **no deal is shown** yet. Real companies appear only as deal records: they never get a match score, an intro button, contact details or a sample tag.
- **Members.** Every profile in `data/members.json` is fictional (`"sample": true`), shows a "Sample profile / Perfil de ejemplo" tag wherever it appears, and has `@example.com` contact details.
- **Demo mode.** Logging in to the demo account shows the banner "Demo account with sample data / Cuenta demo con datos de ejemplo" on every page.
- **Matching.** The demo's match scores come from a small rule-based scorer (`lib/matching.ts`); every point comes with the reason that earned it. The dashboard says so in a footnote.
- **Metrics.** The Impact page shows definitions only.

## Data

- `data/deals.json`: 26 rounds carried over from the earlier Colombia VC Map project (with their amounts, dates, investors and source URLs), plus Tpaga from the brief's list with only startup, city and sector filled in. All are `to_verify`. Use `scripts/extract-deal.md` to turn an article into a new entry, then check it by hand.
- `data/members.json`: 8 sample startups, 5 sample investors, 4 sample diaspora angels and mentors. The names were checked by web search on 2026-10-28 and did not match an existing Colombian company or fund. The fictional "past investments" of the sample investors were not searched individually.
- `data/districts.geojson`: see below.
- Types live in `types/index.ts`.

### Making a deal visible

1. Open the `sourceUrl` and check every field against it.
2. Fill in `lat` and `lng` (city centre is fine; set `locationPrecision` to `"city"`).
3. Optionally set `district` to a district `id` or `name` from `data/districts.geojson`, so the deal counts in the Gap view.
4. Change `status` to `"verified"`.

### Gap view

Each Bogotá localidad and Medellín comuna is shaded from what the map holds: startups (sample startups plus verified deals in that district) against disclosed capital (verified deals in that district). Until deals are verified and given districts, it shows only sample startups, and the legend says so.

### District boundaries

| | |
|---|---|
| File | `data/districts.geojson` (19 Bogotá localidades, 16 Medellín comunas; simplified to about 30 KB) |
| Source | OpenStreetMap, via the Overpass API (`https://overpass-api.de/api/interpreter`); `boundary=administrative`, `admin_level=8` relations named "Localidad …" (Bogotá) and "Comuna …" (Medellín). Each feature keeps its `osmId`. |
| Licence | Open Database License (ODbL) 1.0. © OpenStreetMap contributors. Attribution is shown in the map and the footer. |
| Downloaded | 2026-10-28 |
| Rebuild | `./scripts/fetch-districts.sh` |

**Why OpenStreetMap and not the city portals.** The brief asked for Datos Abiertos Bogotá and GeoMedellín. On 2026-10-28, from the machine this was built on, both were unreachable: `datosabiertos.bogota.gov.co` and `serviciosgis.catastrobogota.gov.co` timed out, and Medellín's map server (`www.medellin.gov.co/servidormapas/…/CartografiaBase/MapServer/11`) returned 403 Forbidden and then refused the TLS connection. They may only accept connections from Colombia. The copies found on ArcGIS Hub were uploads by individual users with no licence, so they were not used. To switch to the official files, download them and replace `data/districts.geojson`, keeping the properties `id`, `name` and `city`. Candidate sources:

- Bogotá localidades: Datos Abiertos Bogotá / IDECA, layer "Localidades" (Catastro's Mapa de Referencia service lists it at `serviciosgis.catastrobogota.gov.co/arcgis/rest/services/Mapa_Referencia/Mapa_Referencia/MapServer/48`).
- Medellín comunas: GeoMedellín, layer "LimiteComunaCorregimiento" (`www.medellin.gov.co/servidormapas/rest/services/ServiciosCiudad/CartografiaBase/MapServer/11`, query with `f=geojson`).

### Other sources

- Headline statistic: KPMG Colombia Tech Report 2026, as reported by Ecosistema Startup: <https://ecosistemastartup.com/medellin-crea-30-de-startups-de-colombia-pero-solo-recibe-62-del-capital/>
- Colombia outline (home page and mini map): Natural Earth, public domain (`lib/colombia-outline.ts`).
- Basemap: OpenFreeMap styles (Positron, Dark), OpenMapTiles, © OpenStreetMap contributors.

## Copy

All text is in `locales/en.json` and `locales/es.json`. The site defaults to English; the toggle in the header switches language and remembers the choice.

## The tour

`/tour` starts playing 1.2 seconds after load. Space pauses, the arrow keys step, and the bar at the bottom has Previous, Play/Pause, Next and Restart. With `prefers-reduced-motion`, the cursor fades between targets instead of travelling, and the lines and numbers appear without animating. The script (timings, cursor targets, what is on screen at each moment) is in `lib/tour-script.ts`.

Recording tip: open the tour once and let the map load, then press Restart and start recording. The map tiles will already be cached.
