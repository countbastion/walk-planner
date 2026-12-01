#!/usr/bin/env python3
"""Fetch rowmaps' per-square GeoJSON for each council in data/authorities.txt and store a
slimmed copy under data/row/<code>/ so the app can load it from its own site (rowmaps does
not allow other websites to read its files directly). Data: councils' public rights of way,
Open Government Licence v3.0, via rowmaps.com."""
import io, json, os, re, shutil, sys, urllib.request, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "row")
NAME = re.compile(r"^\d\d[EW]\d{3}(Fo|Br|Re|BO)\.json$")
UA = "walk-planner-data-update (https://github.com/countbastion/walk-planner)"

def codes():
    for line in open(os.path.join(ROOT, "data", "authorities.txt")):
        words = line.split("#")[0].split()  # "KT  Kent" -> "KT"; lines starting with # are switched off
        if words and re.fullmatch(r"[A-Z0-9]{2}", words[0].upper()):
            yield words[0].upper()

def rnd(c):
    return [rnd(x) for x in c] if isinstance(c[0], list) else [round(c[0], 5), round(c[1], 5)]

def slim(geo):
    feats = []
    for f in geo.get("features", []):
        pr = {k.lower(): v for k, v in (f.get("properties") or {}).items()}  # rowmaps uses Name / Description
        g = f.get("geometry")
        if not g or g.get("type") not in ("LineString", "MultiLineString"):
            continue
        desc = str(pr.get("description") or pr.get("desc") or "")
        feats.append({"type": "Feature", "properties": {"name": pr.get("name", ""), "description": desc[:2] + "|"},
                      "geometry": {"type": g["type"], "coordinates": rnd(g["coordinates"])}})
    return {"type": "FeatureCollection", "features": feats}

done, total = [], 0
for code in codes():
    url = f"https://www.rowmaps.com/jsons/{code}/mutated.zip"
    try:
        data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=300).read()
        zf = zipfile.ZipFile(io.BytesIO(data))
    except Exception as e:
        print(f"{code}: could not fetch {url}: {e}", file=sys.stderr)
        if os.path.isdir(os.path.join(OUT, code)):
            done.append(code)  # keep the copy we already have
        continue
    dest = os.path.join(OUT, code)
    shutil.rmtree(dest, ignore_errors=True)
    os.makedirs(dest)
    n = size = 0
    for info in zf.infolist():
        base = os.path.basename(info.filename)
        if not NAME.match(base):
            continue
        txt = json.dumps(slim(json.loads(zf.read(info))), separators=(",", ":"))
        open(os.path.join(dest, base), "w").write(txt)
        n += 1; size += len(txt)
    total += size
    print(f"{code}: {n} files, {size/1e6:.1f} MB (zip {len(data)/1e6:.1f} MB)")
    if n:
        done.append(code)
os.makedirs(OUT, exist_ok=True)
for d in os.listdir(OUT):  # councils switched off: remove their data to keep the site small
    if os.path.isdir(os.path.join(OUT, d)) and d not in done:
        shutil.rmtree(os.path.join(OUT, d)); print(f"{d}: removed")
json.dump(sorted(done), open(os.path.join(OUT, "index.json"), "w"))
print(f"Total {total/1e6:.1f} MB for {len(done)} councils")
