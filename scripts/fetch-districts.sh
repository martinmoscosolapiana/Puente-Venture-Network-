#!/usr/bin/env bash
# Rebuilds data/districts.geojson (Bogotá localidades + Medellín comunas) from OpenStreetMap.
# Needs: curl, python3, and npx (osmtogeojson, mapshaper are fetched on the fly).
# See README "District boundaries" for the source, licence and why OSM was used.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p raw
UA="PuenteVentureNetwork/0.1 (data refresh)"
API="https://overpass-api.de/api/interpreter"

# Bogotá: admin_level 8 relations named "Localidad …" (19 urban localidades; Sumapaz is rural and outside the box).
# Medellín: admin_level 8 relations named "Comuna …" inside the municipality (16 comunas).
QUERY='[out:json][timeout:180];
( relation["boundary"="administrative"]["admin_level"="8"]["name"~"^Localidad "](4.45,-74.25,4.84,-73.99);
  area["name"="Medellín"]["admin_level"="6"]->.m;
  relation(area.m)["boundary"="administrative"]["admin_level"="8"]["name"~"^Comuna "]; );
out geom;'

curl -sS -A "$UA" --data-urlencode "data=$QUERY" "$API" -o raw/districts_osm.json
npx --yes osmtogeojson raw/districts_osm.json > raw/districts_full.geojson

python3 -I - <<'EOF'
import json, re
d = json.load(open("raw/districts_full.geojson"))
out = []
for f in d["features"]:
    if f["geometry"]["type"] not in ("Polygon", "MultiPolygon"):
        continue
    p = f["properties"]
    name = p.get("name") or p.get("tags", {}).get("name")
    if not name:
        continue
    city = "Bogotá" if name.startswith("Localidad") else "Medellín"
    short = re.sub(r"^Comuna \d+ - ", "", re.sub(r"^Localidad ", "", name))
    slug = re.sub(r"[^a-z0-9]+", "-", short.lower().translate(str.maketrans("áéíóúñ", "aeioun"))).strip("-")
    out.append({"type": "Feature",
                "properties": {"id": ("bog-" if city == "Bogotá" else "med-") + slug, "name": short,
                               "officialName": name, "city": city, "osmId": p.get("id")},
                "geometry": f["geometry"]})
json.dump({"type": "FeatureCollection", "features": out}, open("raw/districts_clean.geojson", "w"))
print(len(out), "districts")
EOF

npx --yes mapshaper raw/districts_clean.geojson -simplify 4% keep-shapes -o precision=0.00001 ../data/districts.geojson format=geojson
echo "Wrote data/districts.geojson. Update the download date in README.md."
