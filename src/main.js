{
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MI = 1609.344;

const SAMPLE = {
  name: "Suffolk Halls Walk", loop: true,
  pts: [
    ["Grundisburgh Green", "TM 2230 5090", "Pronounced 'Gruns-bruh'. The name probably means 'the part of Burgh in the valley bottom', the 'burgh' being the Iron Age enclosure on the hill at Burgh, visited at the end of the walk. St Mary's church stands by the green, which the little River Lark crosses at a ford. The Dog is the village pub."],
    ["Grundisburgh Hall", "TM 2226 4991", "A Grade II listed, early 17th-century timber-framed house, much altered and extended in the 20th century, with part demolished in 1969. It was known as Sigers or Seagers until about 1761, when it took the village name. It stands in its own park and was long the home of the Gurdon family."],
    ["Culpho church", "TM 2101 4912", "St Botolph's is a tiny Grade II* church. The chancel is 13th-century and the nave 14th, and the south-west tower doubles as the porch. In the 13th century it was granted to Leiston Abbey. Culpho is one of England's 'Thankful Villages', where everyone who served in the First World War came home."],
    ["Culpho Hall", "TM 2082 4868", "A Grade II early 17th-century manor house, timber-framed and plastered, with 18th- and 19th-century changes. Note the pyramid roof on the 18th-century cross-wing. It is now two houses."],
    ["Tuddenham Hall", "TM 2003 4888", "An early 17th-century manor house, probably built for John Sicklemore (d.1644) and heavily remodelled in 1889 and 1897. Around 1890, 17th-century oak panelling was brought in from Cockfield Hall at Witnesham."],
    ["Tuddenham St Martin church", "TM 1917 4842", "A Grade I medieval church above the River Fynn, restored in the 19th and early 20th centuries. A 19th-century gazetteer records a font dated 1363."],
    ["Playford Hall and moat", "TM 2135 4766", "An Elizabethan moated mansion (Grade II*) on the south slope of the Fynn valley. The moat is a scheduled monument, and the bridge over its south arm is listed in its own right. The anti-slavery campaigner Thomas Clarkson lived here and died here in 1846. The gardens were laid out in 1960 by Lady Penelope Aitken and are occasionally opened for charity."],
    ["Playford church", "TM 2176 4808", "St Mary's dates mainly from about 1400, and its chancel was rebuilt in 1874. Southwest of the church stands the granite obelisk to Thomas Clarkson, 'the friend of slaves', put up in 1857 by surviving friends. Clarkson family graves are railed off south of the chancel. Playford has no pub or shop."],
    ["Kesgrave Hall", "TM 2329 4639", "A stuccoed country house built in 1812 for William Cunliffe Shaw MP and remodelled and enlarged in 1832. It was later a school and is now a hotel. Grade II listed."],
    ["Little Bealings church", "TM 2291 4799", "All Saints combines 14th- and 16th-century work with an 1851 rebuild in flint and brick. Look for the carved font: cherubs' wings beneath the bowl, with every head but one hacked off."],
    ["Great Bealings church & Bealings Hall", "TM 2309 4886", "St Mary's (Grade II*) stands on the site of a church recorded in Domesday. Next door, Bealings Hall is a 16th-century timber-framed house with a 17th-century cross-range forming a T. A raised patch of pasture east of the church marks the site of an earlier hall, demolished in the 19th century."],
    ["Bealings House", "TM 2425 4887", "A late 18th-century red-brick house. In 1834 it was the scene of the 'Bealings Bells': the house's servant bells rang violently for weeks with no-one touching them. The owner, Major Edward Moor, published an account that became a celebrated Victorian mystery."],
    ["Seckford Hall", "TM 2520 4845", "A Tudor brick mansion (Grade II*) of the Seckford family, whose best-known member, the Elizabethan lawyer Thomas Seckford, was a great benefactor of Woodbridge. A 16th- or 17th-century brick barn survives. It is now a hotel."],
    ["Hasketon church", "TM 2502 5043", "St Andrew's is one of 38 surviving round-tower churches in Suffolk. Its tower is about 60 ft tall: round below and octagonal above. The church sits in a tree-shaded churchyard planted in 1845. The Turk's Head in the village is the last pub before the finish."],
    ["Boulge church", "TM 2539 5286", "The isolated church of St Michael and All Angels. Edward FitzGerald, translator of the Rubaiyat of Omar Khayyam, is buried beside his family's mausoleum, and a rose grown from a cutting from Omar Khayyam's tomb was planted on his grave. His parents bought nearby Boulge Hall."],
    ["Burgh church", "TM 2236 5227", "St Botolph's stands inside a double-ditched Iron Age enclosure of about 7 hectares, dated to roughly 50 BC to AD 60. It later held a Roman villa. In 970 King Edgar allowed St Botolph's remains to be moved to a place 'near Grundisburgh', probably here, before Cnut had them taken to Bury St Edmunds."],
  ],
};

let S = { name: "My walk", loop: false, profile: "row", routeColour: "#1864ab", routeWidth: 6, layer: "topo", units: "mi", target: 18, pts: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem("walkplanner") || "{}")); } catch (e) {}
if (!S.v2) { S.profile = "row"; S.v2 = 1; }  // switch existing users to the rights-of-way profile once
const save = () => { try { localStorage.setItem("walkplanner", JSON.stringify(S)); } catch (e) {} };
const history = [];
const snapshot = () => { history.push(JSON.stringify(S.pts)); if (history.length > 50) history.shift(); };

// ---- map
const map = L.map("map", { zoomControl: false }).setView([52.09, 1.24], 13);
L.control.zoom({ position: "topright" }).addTo(map);
const layers = {
  topo: L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 17, attribution: "© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA)" }),
  osm: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }),
};
let curLayer = null;
const setLayer = (k) => { if (curLayer) map.removeLayer(curLayer); curLayer = layers[k] || layers.topo; curLayer.addTo(map); S.layer = k; save(); };
setLayer(S.layer);
const rowGroup = L.layerGroup().addTo(map);
const routeGroup = L.layerGroup().addTo(map), markerGroup = L.layerGroup().addTo(map), refGroup = L.layerGroup().addTo(map);

// ---- routing
const cache = new Map();
let legs = [], busy = 0, runId = 0;
const legKey = (a, b) => `${a.lon.toFixed(6)},${a.lat.toFixed(6)}|${b.lon.toFixed(6)},${b.lat.toFixed(6)}|${S.profile}`;
const straight = (a, b) => ({ coords: [[a.lon, a.lat], [b.lon, b.lat]], dist: map.distance([a.lat, a.lon], [b.lat, b.lon]), ascent: 0, ok: false });

// Custom "rights of way" profile: uploaded to BRouter once per session, then used by id.
const ROW_PROFILE = /*BRF*/"";
let customId = null, customUpload = null, customFailed = false, profileNote = "";
async function uploadProfile() {
  const r = await fetch("https://brouter.de/brouter/profile", { method: "POST", body: ROW_PROFILE });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.profileid || j.error) throw new Error(j.error || "upload failed (" + r.status + ")");
  return j.profileid;
}
async function profileParam(refresh) {
  if (S.profile !== "row") return S.profile;
  if (!ROW_PROFILE || customFailed) return "hiking-mountain";
  if (refresh && customId && customId === refresh) { customId = null; customUpload = null; }
  if (customId) return customId;
  if (!customUpload) customUpload = uploadProfile().then((id) => { customId = id; profileNote = ""; return id; })
    .catch((e) => { profileNote = "Rights-of-way profile unavailable (" + e.message + "), so standard footpath routing is being used."; customFailed = true; return null; });
  return (await customUpload) || "hiking-mountain";
}

async function fetchLeg(a, b, retried) {
  const k = legKey(a, b);
  if (cache.has(k)) return cache.get(k);
  const prof = await profileParam(retried);
  const url = `https://brouter.de/brouter?lonlats=${a.lon},${a.lat}|${b.lon},${b.lat}&profile=${encodeURIComponent(prof)}&alternativeidx=0&format=geojson`;
  const r = await fetch(url);
  if (!r.ok) {
    const msg = (await r.text()).slice(0, 160);
    if (!retried && S.profile === "row" && prof !== "hiking-mountain" && /profile|custom/i.test(msg)) return fetchLeg(a, b, prof); // custom profile expired on server: upload again
    throw new Error(msg || r.status);
  }
  const j = await r.json(), f = j.features[0], p = f.properties;
  const leg = { coords: f.geometry.coordinates, dist: +p["track-length"], ascent: +p["filtered ascend"] || 0, ok: true };
  cache.set(k, leg);
  return leg;
}

function pairs() {
  const p = S.pts, out = [];
  for (let i = 0; i < p.length - 1; i++) out.push([p[i], p[i + 1]]);
  if (S.loop && p.length > 2) out.push([p[p.length - 1], p[0]]);
  return out;
}

async function route() {
  const id = ++runId, pr = pairs();
  legs = pr.map(([a, b]) => cache.get(legKey(a, b)) || { ...straight(a, b), pending: true });
  draw();
  const todo = pr.map((ab, i) => i).filter((i) => legs[i].pending);
  let failed = 0;
  busy = todo.length; status();
  const worker = async () => {
    while (todo.length) {
      const i = todo.shift();
      try { const leg = await fetchLeg(...pr[i]); if (id !== runId) return; legs[i] = leg; }
      catch (e) { if (id !== runId) return; legs[i] = straight(...pr[i]); failed++; }
      busy--; draw(); status(failed);
    }
  };
  await Promise.all([worker(), worker()]);
}

// ---- drawing
const fmt = (m) => S.units === "mi" ? (m / MI).toFixed(1) + " mi" : (m / 1000).toFixed(1) + " km";
function draw() {
  routeGroup.clearLayers(); markerGroup.clearLayers();
  legs.forEach((leg, i) => {
    const ll = leg.coords.map((c) => [c[1], c[0]]);
    const w = +S.routeWidth || 6, lw = leg.ok ? w : Math.max(2, w - 2);
    L.polyline(ll, { color: "#fff", weight: lw + 4, opacity: 0.9, interactive: false }).addTo(routeGroup); // white halo so the route stands out from mapped paths
    const line = L.polyline(ll, leg.ok
      ? { color: S.routeColour, weight: lw, opacity: 1 }
      : { color: S.routeColour, weight: lw, dashArray: "6 8", opacity: 0.7 }).addTo(routeGroup);
    if (lw < 8) L.polyline(ll, { opacity: 0, weight: 16 }).on("click", (e) => line.fire("click", e)).addTo(routeGroup); // wider invisible line keeps thin routes easy to tap
    line.on("click", (e) => { L.DomEvent.stop(e); snapshot(); S.pts.splice(i + 1, 0, mkPt(e.latlng.lat, e.latlng.lng, "")); changed(); });
  });
  S.pts.forEach((p, i) => {
    const icon = L.divIcon({ className: "pin", html: `<span class="${i === 0 ? "start" : ""}">${i === 0 ? "S" : i}</span>`, iconSize: [26, 26], iconAnchor: [13, 13] });
    const m = L.marker([p.lat, p.lon], { icon, draggable: true, title: p.name }).addTo(markerGroup);
    m.on("dragstart", snapshot);
    m.on("dragend", (e) => { const ll = e.target.getLatLng(); p.lat = ll.lat; p.lon = ll.lng; p.grid = gridOf(p); changed(); });
    m.bindPopup(() => popup(i), { minWidth: 240, maxWidth: 320, maxHeight: Math.round(innerHeight * 0.55), autoPanPaddingTopLeft: [10, 90] });
  });
  stats(); list(); profile();
}

function popup(i) {
  const p = S.pts[i], d = document.createElement("div");
  d.className = "pop";
  d.innerHTML = `<label>Name<input class="nm" value="${esc(p.name)}" placeholder="Waypoint ${i}"></label>
    <div class="muted">${esc(p.grid)}</div>
    <details ${p.info ? "open" : ""}><summary>About this place</summary>
      <div class="info"></div>
      <label>Notes<textarea rows="4" placeholder="Add history or notes">${esc(p.info || "")}</textarea></label>
      <button class="wiki">Find nearby history</button><div class="wres"></div>
    </details>
    <div class="row"><button class="del">Delete</button><button class="ok">Done</button></div>`;
  const inp = d.querySelector(".nm"), ta = d.querySelector("textarea"), info = d.querySelector(".info");
  const showInfo = () => { info.textContent = p.info || ""; info.hidden = !p.info; };
  showInfo();
  inp.addEventListener("change", () => { p.name = inp.value; save(); list(); });
  ta.addEventListener("change", () => { p.info = ta.value.trim(); save(); showInfo(); list(); });
  d.querySelector(".wiki").onclick = () => nearby(p, d.querySelector(".wres"), ta, showInfo);
  d.querySelector(".del").onclick = () => { snapshot(); S.pts.splice(i, 1); map.closePopup(); changed(); };
  d.querySelector(".ok").onclick = () => { p.name = inp.value; p.info = ta.value.trim(); save(); map.closePopup(); list(); };
  return d;
}

async function nearby(p, out, ta, showInfo) {
  out.textContent = "Searching Wikipedia within 1.5 km…";
  const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch"
    + `&ggscoord=${p.lat}|${p.lon}&ggsradius=1500&ggslimit=6&prop=extracts|coordinates&exintro=1&explaintext=1&exsentences=3&exlimit=6`;
  try {
    const j = await (await fetch(url)).json();
    const pages = Object.values(j.query?.pages || {}).map((g) => ({ ...g, d: g.coordinates ? map.distance([p.lat, p.lon], [g.coordinates[0].lat, g.coordinates[0].lon]) : 1e9 }))
      .sort((a, b) => a.d - b.d);
    if (!pages.length) { out.textContent = "No Wikipedia articles found nearby."; return; }
    out.innerHTML = "";
    pages.forEach((g) => {
      const box = document.createElement("div"); box.className = "wp";
      const h = document.createElement("b"); h.textContent = `${g.title} (${g.d < 1e9 ? Math.round(g.d) + " m" : "nearby"})`;
      const t = document.createElement("p"); t.textContent = g.extract || "";
      const a = document.createElement("a"); a.href = "https://en.wikipedia.org/wiki/" + encodeURIComponent(g.title.replace(/ /g, "_")); a.target = "_blank"; a.rel = "noopener"; a.textContent = "Read more";
      const add = document.createElement("button"); add.textContent = "Add to notes";
      add.onclick = () => { p.info = ((p.info ? p.info + "\n\n" : "") + `${g.title}: ${g.extract || ""}`).trim(); ta.value = p.info; save(); showInfo(); list(); add.disabled = true; add.textContent = "Added"; };
      box.append(h, t, a, add); out.append(box);
    });
  } catch (e) { out.textContent = "Couldn't reach Wikipedia. Check your connection."; }
}

function stats() {
  const dist = legs.reduce((s, l) => s + l.dist, 0), asc = legs.reduce((s, l) => s + l.ascent, 0);
  $("#dist").textContent = S.pts.length > 1 ? fmt(dist) : "–";
  $("#asc").textContent = S.pts.length > 1 ? Math.round(asc) + " m up" : "Tap the map to start";
  const t = +S.target, tm = S.units === "mi" ? t * MI : t * 1000;
  if (t > 0 && S.pts.length > 1) {
    const diff = dist - tm;
    $("#tgt").textContent = Math.abs(diff) < tm * 0.03 ? "On target" : `${fmt(Math.abs(diff))} ${diff > 0 ? "over" : "to go"} (target ${t})`;
  } else $("#tgt").textContent = "";
}

function status(failed = 0) {
  $("#status").textContent = (profileNote && !busy ? profileNote + " " : "") + (busy ? `Snapping to paths… ${busy} leg${busy > 1 ? "s" : ""} left`
    : failed ? `${failed} leg${failed > 1 ? "s" : ""} couldn't be snapped (dashed). Try moving the point onto a path.` : "");
}

function list() {
  let cum = 0;
  $("#pts").innerHTML = S.pts.length ? S.pts.map((p, i) => {
    const leg = i > 0 ? legs[i - 1] : null; if (leg) cum += leg.dist;
    return `<li><span class="n">${i === 0 ? "S" : i}</span><div class="t"><b>${esc(p.name || "Waypoint " + i)}</b>
      <small>${esc(p.grid)}${leg ? ` · leg ${fmt(leg.dist)} · total ${fmt(cum)}` : ""}</small>${p.info ? `<details><summary>About this place</summary><p>${esc(p.info)}</p></details>` : ""}</div>
      <button data-a="up" data-i="${i}" aria-label="Move up">↑</button><button data-a="go" data-i="${i}" aria-label="Show on map">◎</button><button data-a="del" data-i="${i}" aria-label="Delete">✕</button></li>`;
  }).join("") + (S.loop && S.pts.length > 2 ? `<li class="muted"><span class="n">S</span><div class="t">Back to start<small>leg ${fmt(legs[legs.length - 1]?.dist || 0)}</small></div></li>` : "")
    : `<li class="muted">No waypoints yet. Tap the map, or add a grid reference below.</li>`;
}
$("#pts").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const i = +b.dataset.i;
  if (b.dataset.a === "go") { map.setView([S.pts[i].lat, S.pts[i].lon], 15); sheet(false); return; }
  snapshot();
  if (b.dataset.a === "del") S.pts.splice(i, 1);
  if (b.dataset.a === "up" && i > 0) [S.pts[i - 1], S.pts[i]] = [S.pts[i], S.pts[i - 1]];
  changed();
});

function profile() {
  const c = $("#elev"), ctx = c.getContext("2d"), W = c.clientWidth, H = c.clientHeight;
  c.width = W * devicePixelRatio; c.height = H * devicePixelRatio; ctx.scale(devicePixelRatio, devicePixelRatio);
  ctx.clearRect(0, 0, W, H);
  const pts = []; let d = 0, prev = null;
  legs.forEach((l) => l.ok && l.coords.forEach((c2) => { if (prev) d += map.distance([prev[1], prev[0]], [c2[1], c2[0]]); prev = c2; if (c2[2] != null) pts.push([d, c2[2]]); }));
  if (pts.length < 2) { ctx.fillStyle = getComputedStyle(c).color; ctx.font = "13px sans-serif"; ctx.fillText("Elevation appears once legs are snapped.", 8, H / 2); return; }
  const maxD = pts[pts.length - 1][0], lo = Math.min(...pts.map((p) => p[1])), hi = Math.max(...pts.map((p) => p[1]));
  const x = (v) => 34 + (v / maxD) * (W - 40), y = (v) => H - 18 - ((v - lo) / Math.max(hi - lo, 10)) * (H - 30);
  ctx.beginPath(); ctx.moveTo(x(0), H - 18); pts.forEach((p) => ctx.lineTo(x(p[0]), y(p[1]))); ctx.lineTo(x(maxD), H - 18);
  ctx.globalAlpha = 0.25; ctx.fillStyle = S.routeColour; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = S.routeColour; ctx.stroke();
  ctx.fillStyle = getComputedStyle(c).color; ctx.font = "12px sans-serif";
  ctx.fillText(Math.round(hi) + " m", 2, y(hi) + 4); ctx.fillText(Math.round(lo) + " m", 2, y(lo)); ctx.fillText(fmt(maxD), W - 52, H - 3);
}

// ---- state changes
const gridOf = (p) => OSGB.toGridRef(...OSGB.toEN(p.lat, p.lon), 8);
const mkPt = (lat, lon, name, info = "") => { const p = { lat, lon, name, info }; p.grid = gridOf(p); return p; };
function changed() { save(); route(); }

map.on("click", (e) => { if (!$("#addMode").checked) return; snapshot(); S.pts.push(mkPt(e.latlng.lat, e.latlng.lng, "")); changed(); });
$("#undo").onclick = () => { if (!history.length) return; S.pts = JSON.parse(history.pop()); changed(); };
$("#clear").onclick = () => { if (!S.pts.length) return; snapshot(); S.pts = []; changed(); };
$("#reverse").onclick = () => { snapshot(); S.pts.reverse(); changed(); };
$("#loop").checked = S.loop; $("#loop").onchange = (e) => { S.loop = e.target.checked; changed(); };
$("#fit").onclick = () => { if (S.pts.length) map.fitBounds(S.pts.map((p) => [p.lat, p.lon]), { padding: [40, 40] }); };

$("#gridForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const en = OSGB.parseGridRef($("#gridIn").value);
  if (!en) { $("#gridMsg").textContent = "Couldn't read that. Try e.g. TM 2226 4991."; return; }
  const [lat, lon] = OSGB.toLatLon(...en);
  snapshot(); S.pts.push(mkPt(lat, lon, $("#gridName").value.trim()));
  $("#gridIn").value = ""; $("#gridName").value = ""; $("#gridMsg").textContent = "Added.";
  map.panTo([lat, lon]); changed();
});

// settings
$("#layer").value = S.layer; $("#layer").onchange = (e) => setLayer(e.target.value);
$("#prof").value = S.profile; $("#prof").onchange = (e) => { S.profile = e.target.value; changed(); };
$("#colour").value = S.routeColour; $("#colour").onchange = (e) => { S.routeColour = e.target.value; save(); draw(); };
$("#width").value = S.routeWidth; $("#width").oninput = (e) => { S.routeWidth = +e.target.value; $("#widthOut").textContent = S.routeWidth; save(); draw(); };
$("#widthOut").textContent = S.routeWidth;
$("#units").value = S.units; $("#units").onchange = (e) => { S.units = e.target.value; save(); draw(); };
$("#target").value = S.target; $("#target").oninput = (e) => { S.target = e.target.value; save(); stats(); };
$("#name").value = S.name; $("#name").oninput = (e) => { S.name = e.target.value; save(); };

$("#sample").onclick = () => {
  snapshot(); S.name = SAMPLE.name; S.loop = SAMPLE.loop; $("#loop").checked = true; $("#name").value = S.name;
  S.pts = SAMPLE.pts.map(([n, g, info]) => { const [lat, lon] = OSGB.toLatLon(...OSGB.parseGridRef(g)); return mkPt(lat, lon, n, info); });
  changed(); $("#fit").onclick(); sheet(false);
};

// GPX
function gpx() {
  const t = [];
  legs.forEach((l) => l.coords.forEach((c) => t.push(c)));
  const x = (s) => esc(s || "");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Walk Planner" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>${x(S.name)}</name></metadata>\n`
    + S.pts.map((p, i) => `<wpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}"><name>${x(p.name || "Waypoint " + i)}</name><desc>${x(p.grid)}${p.info ? "\n" + x(p.info) : ""}</desc></wpt>`).join("\n")
    + `\n<trk><name>${x(S.name)}</name><trkseg>\n` + t.map((c) => `<trkpt lat="${c[1].toFixed(6)}" lon="${c[0].toFixed(6)}">${c[2] != null ? `<ele>${(+c[2]).toFixed(1)}</ele>` : ""}</trkpt>`).join("\n") + `\n</trkseg></trk></gpx>`;
}
$("#export").onclick = () => {
  if (S.pts.length < 2) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([gpx()], { type: "application/gpx+xml" }));
  a.download = (S.name || "walk").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") + ".gpx";
  document.body.appendChild(a); a.click(); a.remove();
};
$("#import").onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  const doc = new DOMParser().parseFromString(await f.text(), "application/xml");
  const read = (sel) => [...doc.getElementsByTagName(sel)].map((n) => ({ lat: +n.getAttribute("lat"), lon: +n.getAttribute("lon"), name: n.getElementsByTagName("name")[0]?.textContent || "", info: (n.getElementsByTagName("desc")[0]?.textContent || "").replace(/^\s*[A-Z]{2}\s?[\d ]+\s*(\n|$)/, "").trim() }));
  const wpt = read("wpt"), rte = read("rtept"), trk = read("trkpt");
  refGroup.clearLayers();
  if (trk.length) L.polyline(trk.map((p) => [p.lat, p.lon]), { color: "#495057", weight: 4, opacity: 0.6, dashArray: "2 6" }).addTo(refGroup);
  const use = wpt.length ? wpt : rte;
  if (use.length) { snapshot(); S.pts = use.map((p) => mkPt(p.lat, p.lon, p.name, p.info)); changed(); }
  $("#importMsg").textContent = `${use.length} waypoints loaded${trk.length ? `, plus a ${trk.length}-point track shown as a grey dotted line for comparison` : ""}.`;
  const b = (use.length ? use : trk).map((p) => [p.lat, p.lon]); if (b.length) map.fitBounds(b, { padding: [40, 40] });
  e.target.value = "";
};

// sheet + tabs
const MINH = 132, maxH = () => innerHeight - 90, openH = () => Math.min(innerHeight * 0.62, 520);
let sheetH = MINH;
const setH = (px) => { sheetH = Math.max(MINH, Math.min(maxH(), px)); document.body.style.setProperty("--sheetH", sheetH + "px"); };
const settle = () => setTimeout(() => { map.invalidateSize(); profile(); }, 250);
const sheet = (open) => { const isOpen = sheetH > MINH + 20; setH((open ?? !isOpen) ? Math.max(openH(), isOpen ? sheetH : 0) : MINH); settle(); };
{
  const hd = $("#handle"); let y0 = 0, h0 = 0, moved = false, down = false;
  hd.addEventListener("pointerdown", (e) => { down = true; moved = false; y0 = e.clientY; h0 = sheetH; hd.setPointerCapture?.(e.pointerId); document.body.classList.add("drag"); });
  hd.addEventListener("pointermove", (e) => { if (!down) return; const dy = y0 - e.clientY; if (Math.abs(dy) > 4) moved = true; if (moved) setH(h0 + dy); });
  const end = () => { if (!down) return; down = false; document.body.classList.remove("drag"); if (!moved) sheet(); else settle(); };
  hd.addEventListener("click", (e) => { if (e.detail === 0) sheet(); });
  hd.addEventListener("pointerup", end); hd.addEventListener("pointercancel", end);
  hd.addEventListener("keydown", (e) => { if (e.key === "ArrowUp") { setH(sheetH + 60); settle(); } if (e.key === "ArrowDown") { setH(sheetH - 60); settle(); } });
}
addEventListener("resize", () => setH(sheetH));
document.querySelectorAll(".tabs button").forEach((b) => b.onclick = () => {
  document.querySelectorAll(".tabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
  document.querySelectorAll(".panel").forEach((p) => p.hidden = p.id !== b.dataset.tab);
  sheet(true);
});
addEventListener("resize", profile);


// ---- official public rights of way (council data via rowmaps.com, OGL)
const ROW_TYPES = { Fo: ["Footpath", "#c2255c", "6 5"], Br: ["Bridleway", "#2b8a3e", "12 6"], Re: ["Restricted byway", "#e8590c", "12 4 3 4"], BO: ["Byway open to all traffic", "#6741d9", ""] };
const rowRenderer = L.canvas({ padding: 0.5 });
const rowTiles = new Map();  // key -> "loading" | "done" | "missing"
const rowSeen = new Set();   // feature names already drawn
let rowFailed = 0;
S.rowOn = S.rowOn ?? true; S.rowCounty = S.rowCounty || "SK";

function addRowGeo(geo) {
  let n = 0;
  (geo.features || []).forEach((f) => {
    const pr = f.properties || {};
    const desc = String(pr.description ?? pr.desc ?? Object.values(pr).find((v) => typeof v === "string" && /^(Fo|Br|Re|BO)\|/.test(v)) ?? "");
    const code = desc.slice(0, 2), t = ROW_TYPES[code] || ROW_TYPES.Fo;
    const id = String(pr.name ?? "") + "|" + desc;
    if (rowSeen.has(id)) return; rowSeen.add(id);
    const g = f.geometry; if (!g) return;
    const lines = g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : [];
    lines.forEach((ln) => L.polyline(ln.map((c) => [c[1], c[0]]), { renderer: rowRenderer, color: t[1], weight: 3, opacity: 0.85, dashArray: t[2], interactive: false }).addTo(rowGroup));
    n++;
  });
  return n;
}

const tileName = (lon10, lat10, code) => `${String(Math.abs(lon10)).padStart(2, "0")}${lon10 < 0 ? "W" : "E"}${String(lat10).padStart(3, "0")}${code}.json`;
async function loadRowView() {
  if (!S.rowOn) return;
  if (map.getZoom() < 12) { rowMsg("Zoom in to see rights of way."); return; }
  const b = map.getBounds(), cc = S.rowCounty.toUpperCase().replace(/[^A-Z]/g, "");
  const jobs = [];
  for (let x = Math.floor(b.getWest() * 10); x <= Math.floor(b.getEast() * 10); x++)
    for (let y = Math.floor(b.getSouth() * 10); y <= Math.floor(b.getNorth() * 10); y++)
      for (const code of Object.keys(ROW_TYPES)) {
        const key = `${cc}/${tileName(x, y, code)}`;
        if (!rowTiles.has(key)) { rowTiles.set(key, "loading"); jobs.push(key); }
      }
  if (!jobs.length) return;
  rowMsg("Loading rights of way…");
  const run = async () => {
    while (jobs.length) {
      const key = jobs.shift();
      try {
        const r = await fetch(`https://www.rowmaps.com/jsons/${key}`);
        if (!r.ok) { rowTiles.set(key, "missing"); continue; }
        addRowGeo(await r.json()); rowTiles.set(key, "done");
      } catch (e) { rowTiles.delete(key); rowFailed++; }
    }
  };
  await Promise.all([run(), run(), run()]);
  rowMsg(rowFailed ? "Couldn't load rights of way directly from rowmaps. Download the county files (e.g. mutated1.json to mutated4.json) and use Load files below." : "");
}
const rowMsg = (t) => { const el = $("#rowMsg"); if (el) el.textContent = t; };

// downloaded files are kept in this browser (IndexedDB) so they survive reloads
const idb = () => new Promise((res, rej) => { const r = indexedDB.open("walkplanner", 1); r.onupgradeneeded = () => r.result.createObjectStore("row"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function idbAll() { try { const db = await idb(); return await new Promise((res) => { const q = db.transaction("row").objectStore("row").getAll(); q.onsuccess = () => res(q.result); q.onerror = () => res([]); }); } catch (e) { return []; } }
async function idbPut(k, v) { try { const db = await idb(); db.transaction("row", "readwrite").objectStore("row").put(v, k); } catch (e) {} }
async function idbClear() { try { const db = await idb(); db.transaction("row", "readwrite").objectStore("row").clear(); } catch (e) {} }

$("#rowOn").checked = S.rowOn;
$("#rowOn").onchange = (e) => { S.rowOn = e.target.checked; save(); if (S.rowOn) { map.addLayer(rowGroup); loadRowView(); } else map.removeLayer(rowGroup); };
$("#rowCounty").value = S.rowCounty;
$("#rowCounty").onchange = (e) => { S.rowCounty = e.target.value.trim() || "SK"; save(); loadRowView(); };
$("#rowFiles").onchange = async (e) => {
  let n = 0;
  for (const f of e.target.files) {
    try { const txt = await f.text(); n += addRowGeo(JSON.parse(txt)); await idbPut(f.name, txt); }
    catch (err) { rowMsg(`Couldn't read ${f.name}.`); }
  }
  rowMsg(`${n} paths added and saved in this browser.`); e.target.value = "";
};
$("#rowClear").onclick = async () => { await idbClear(); rowGroup.clearLayers(); rowSeen.clear(); rowTiles.clear(); rowMsg("Saved rights-of-way files removed."); loadRowView(); };
map.on("moveend", loadRowView);
if (!S.rowOn) map.removeLayer(rowGroup);
idbAll().then((all) => { all.forEach((txt) => { try { addRowGeo(JSON.parse(txt)); } catch (e) {} }); });

if (S.pts.length) { route(); $("#fit").onclick(); } else draw();
setTimeout(loadRowView, 500);
}
