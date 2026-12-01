# Walk Planner

A free, simple route planner for long-distance walks in Great Britain.

**Use it:** https://countbastion.github.io/walk-planner/

- Tap the map to add waypoints. The route snaps to footpaths and lanes between them.
- Shows distance, ascent, an elevation profile and how far you are from your target.
- Add points by OS grid reference (e.g. `TM 2226 4991`).
- "About this place" notes on every waypoint, with a nearby-history search via Wikipedia.
- Overlay of official council public rights of way, loaded automatically for whichever council covers the area on screen (council found via OpenStreetMap Nominatim).
- Routing that favours public rights of way and avoids main roads.
- Import and export GPX for use in any navigation app.

Routes and loaded files are saved in your own browser only.

## Credits and data

- Maps: © OpenStreetMap contributors; OpenTopoMap (CC-BY-SA); SRTM elevation.
- Routing: [BRouter](https://brouter.de), using a custom "rights of way" profile (`src/rights-of-way.brf`) adapted from Poutnik's hiking-mountain profile. It prefers paths mapped as designated footpaths and bridleways, accepts quiet lanes and B roads, and strongly avoids A roads.
- Place notes: Wikipedia (CC BY-SA).
- Public rights of way: data provided by the relevant councils and national parks of England and Wales under the Open Government Licence v3.0, via [rowmaps.com](https://www.rowmaps.com). Contains Ordnance Survey data © Crown copyright and database right. This data is an interpretation of the Definitive Map and is not the legal record.

Always check a route against a current map and on-the-ground signage before walking it.

## Developing

Edit the files in `src/`, then run `./build.sh` to rebuild the self-contained `index.html`.

## Rights of way data

rowmaps.com doesn't allow other websites to read its files, so this site keeps its own copy in
`data/row/`. `data/authorities.txt` lists every council rowmaps covers; the ones without a `#` in
front are included. The easiest way to change it is in the app: More → Councils included → "I look after this site",
then paste a GitHub fine-grained token for this repository with Contents read and write access.
You can also edit the file on GitHub: delete the `#` at the start of a council's line and commit. The GitHub Action in `.github/workflows/update-row.yml`
then downloads its data within a few minutes. It also refreshes every included council each
quarter, and can be run by hand from the Actions tab.
