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
const save = () => { try { localStorage.setItem("walkplanner", JSON.stringify(S)); } catch (e) {} saveStateUI(); };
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
    line.on("click", (e) => { L.DomEvent.stop(e); if (!editable()) return; snapshot(); S.pts.splice(i + 1, 0, mkPt(e.latlng.lat, e.latlng.lng, "")); changed(); });
  });
  S.pts.forEach((p, i) => {
    const icon = L.divIcon({ className: "pin", html: `<span class="${i === 0 ? "start" : ""}">${i === 0 ? "S" : i}</span>`, iconSize: [26, 26], iconAnchor: [13, 13] });
    const m = L.marker([p.lat, p.lon], { icon, draggable: editable(), title: p.name }).addTo(markerGroup);
    m.on("dragstart", snapshot);
    m.on("dragend", (e) => { const ll = e.target.getLatLng(); p.lat = ll.lat; p.lon = ll.lng; p.grid = gridOf(p); changed(); });
    m.bindPopup(() => popup(i), { minWidth: 240, maxWidth: 320, maxHeight: Math.round(innerHeight * 0.55), autoPanPaddingTopLeft: [10, 90] });
  });
  stats(); list(); profile();
}

function popup(i) {
  const p = S.pts[i], d = document.createElement("div"), ed = editable();
  d.className = "pop";
  d.innerHTML = (ed ? `<label>Name<input class="nm" value="${esc(p.name)}" placeholder="Waypoint ${i}"></label>` : `<b>${esc(p.name || "Waypoint " + i)}</b>`) + `
    <div class="gr"><span class="muted">${esc(p.grid)}</span>${p.info ? `<button class="ib" aria-label="About this place" aria-expanded="false">i</button>` : ""}</div>
    <div class="info" hidden></div>
    <div class="row">${ed ? `<button class="del">Delete</button>` : ""}<button class="ok">${ed ? "Done" : "Close"}</button></div>`;
  const inp = d.querySelector(".nm"), info = d.querySelector(".info"), ib = d.querySelector(".ib");
  info.textContent = p.info || "";
  if (ib) ib.onclick = () => { info.hidden = !info.hidden; ib.setAttribute("aria-expanded", !info.hidden); };
  if (inp) inp.addEventListener("change", () => { p.name = inp.value; save(); list(); });
  if (ed) d.querySelector(".del").onclick = () => { snapshot(); S.pts.splice(i, 1); map.closePopup(); changed(); };
  d.querySelector(".ok").onclick = () => { if (inp) { p.name = inp.value; save(); } map.closePopup(); list(); };
  return d;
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

let editing = -1, draft = "";
function notesHtml(p, i) {
  if (editing === i) return `<div class="ed"><textarea data-i="${i}" rows="5" aria-label="Notes for this waypoint" placeholder="History, directions, refreshments…">${esc(draft)}</textarea>
    <div class="row"><button class="b p" data-a="save" data-i="${i}">Save</button><button class="b" data-a="cancel" data-i="${i}">Cancel</button></div></div>`;
  if (p.info) return `<details><summary>About this place</summary><p>${esc(p.info)}</p><button class="lnk" data-a="edit" data-i="${i}">Edit notes</button></details>`;
  return `<button class="lnk" data-a="edit" data-i="${i}">+ Add notes</button>`;
}
function list() {
  let cum = 0;
  $("#pts").innerHTML = S.pts.length ? S.pts.map((p, i) => {
    const leg = i > 0 ? legs[i - 1] : null; if (leg) cum += leg.dist;
    return `<li><span class="n">${i === 0 ? "S" : i}</span><div class="t"><b>${esc(p.name || "Waypoint " + i)}</b>
      <small>${esc(p.grid)}${leg ? ` · leg ${fmt(leg.dist)} · total ${fmt(cum)}` : ""}</small>${notesHtml(p, i)}</div>
      <button class="ic" data-a="go" data-i="${i}" aria-label="Show on map">◎</button><button class="ic" data-a="del" data-i="${i}" aria-label="Delete">✕</button></li>`;
  }).join("") + (S.loop && S.pts.length > 2 ? `<li class="muted"><span class="n">S</span><div class="t">Back to start<small>leg ${fmt(legs[legs.length - 1]?.dist || 0)}</small></div></li>` : "")
    : `<li class="muted">No waypoints yet. Tap the map, or add a grid reference below.</li>`;
}
$("#pts").addEventListener("input", (e) => { if (e.target.matches("textarea")) draft = e.target.value; });
$("#pts").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const i = +b.dataset.i;
  if (b.dataset.a === "go") { map.setView([S.pts[i].lat, S.pts[i].lon], 15); sheet(false); return; }
  if (!editable() && b.dataset.a !== "go") return;
  if (b.dataset.a === "edit") { editing = i; draft = S.pts[i].info || ""; list(); const t = $("#pts textarea"); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } return; }
  if (b.dataset.a === "cancel") { editing = -1; list(); return; }
  if (b.dataset.a === "save") { S.pts[i].info = draft.trim(); editing = -1; save(); list(); return; }
  snapshot();
  editing = -1;
  if (b.dataset.a === "del") S.pts.splice(i, 1);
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

// Modify / View mode: View locks the route so it can be explored without accidental changes.
S.mode = S.mode || "modify";
function editable() { return S.mode !== "view"; }
function applyMode() {
  const ed = editable();
  document.body.classList.toggle("viewmode", !ed);
  $("#modeEdit").setAttribute("aria-pressed", ed); $("#modeView").setAttribute("aria-pressed", !ed);
  $("#undo").disabled = !ed; $("#reverse").disabled = !ed;
  $("#helpEdit").hidden = !ed; $("#helpView").hidden = ed;
  if (!ed) editing = -1;
  map.closePopup(); save(); draw();
}
$("#modeEdit").onclick = () => { S.mode = "modify"; applyMode(); };
$("#modeView").onclick = () => { S.mode = "view"; applyMode(); };
map.on("click", (e) => { if (!editable()) return; snapshot(); S.pts.push(mkPt(e.latlng.lat, e.latlng.lng, "")); changed(); });
$("#undo").onclick = () => { if (!editable() || !history.length) return; S.pts = JSON.parse(history.pop()); changed(); };
$("#reverse").onclick = () => { if (!editable()) return; snapshot(); S.pts.reverse(); changed(); };
$("#loop").checked = S.loop; $("#loop").onchange = (e) => { S.loop = e.target.checked; changed(); };
$("#fit").onclick = () => { if (S.pts.length) map.fitBounds(S.pts.map((p) => [p.lat, p.lon]), { padding: [40, 40] }); };

$("#gridForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!editable()) return;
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

// ---- saved routes (kept in this browser)
let routes = null;
try { routes = JSON.parse(localStorage.getItem("wp-routes")); } catch (e) {}
const keep = () => { try { localStorage.setItem("wp-routes", JSON.stringify(routes)); } catch (e) {} };
const snap = (r) => JSON.stringify([r.name, !!r.loop, r.pts.map((p) => [+p.lat.toFixed(6), +p.lon.toFixed(6), p.name || "", p.info || ""])]);
const totalDist = () => legs.reduce((t, l) => t + l.dist, 0);
if (!Array.isArray(routes)) {  // first visit: start with the Suffolk Halls Walk as an example
  const pts = SAMPLE.pts.map(([n, g, info]) => { const [lat, lon] = OSGB.toLatLon(...OSGB.parseGridRef(g)); return mkPt(lat, lon, n, info); });
  routes = [{ id: "suffolk-halls", name: SAMPLE.name, loop: SAMPLE.loop, pts, dist: 0, savedAt: Date.now() }];
  keep();
}
const current = () => routes.find((r) => r.id === S.currentId);
const dirty = () => { const c = current(); return c ? snap(c) !== snap(S) : S.pts.length > 0; };
function saveStateUI() {
  const el = $("#saveState"); if (!el) return;
  try { el.textContent = !S.pts.length ? "" : dirty() ? "Not saved" : "Saved"; } catch (e) {}  // saved routes not loaded yet during start-up
}
let pendingDelete = null, pendingLeave = null;
function renderSaved() {
  const fmtDate = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  $("#saved").innerHTML = routes.length ? routes.slice().sort((x, y) => y.savedAt - x.savedAt).map((r) => `<li class="${r.id === S.currentId ? "cur" : ""}">
    <div class="t"><b>${esc(r.name || "Untitled route")}</b><small>${r.pts.length} waypoints${r.dist ? " · " + fmt(r.dist) : ""}${r.loop ? " · circular" : ""} · saved ${fmtDate(r.savedAt)}</small></div>
    ${pendingDelete === r.id
      ? `<span class="ask">Delete?</span><button class="danger" data-a="rmyes" data-id="${esc(r.id)}">Delete</button><button data-a="rmno" data-id="${esc(r.id)}">Keep</button>`
      : `<button data-a="open" data-id="${esc(r.id)}">Open</button><button data-a="rm" data-id="${esc(r.id)}" aria-label="Delete saved route">✕</button>`}</li>`).join("")
    : `<li class="muted">No saved routes yet. Plan a route, give it a name and tap Save.</li>`;
  saveStateUI();
}
// Ask on the page (not a pop-up, which some browsers block) before discarding unsaved changes.
function leaveThen(action) {
  if (!dirty()) { action(); return; }
  pendingLeave = action; $("#leaveAsk").hidden = false;
}
$("#leaveAsk").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const act = pendingLeave; pendingLeave = null; $("#leaveAsk").hidden = true;
  if (b.dataset.a === "save") { $("#saveRoute").onclick(); act && act(); }
  if (b.dataset.a === "discard") act && act();
});
function loadRoute(r) {
  snapshot();
  S.name = r.name; S.loop = !!r.loop; S.pts = r.pts.map((p) => ({ ...p })); S.currentId = r ? r.id : null;
  $("#loop").checked = S.loop; $("#name").value = S.name;
  changed(); renderSaved();
  if (S.pts.length) $("#fit").onclick();
}
$("#saveRoute").onclick = () => {
  if (!S.pts.length) { $("#saveState").textContent = "Add some waypoints first."; return; }
  if (!S.name.trim()) { S.name = "My walk"; $("#name").value = S.name; }
  let r = current();
  if (!r) { r = { id: "r" + Date.now().toString(36) }; routes.push(r); S.currentId = r.id; }
  Object.assign(r, { name: S.name, loop: S.loop, pts: S.pts.map((p) => ({ ...p })), dist: totalDist(), savedAt: Date.now() });
  keep(); save(); renderSaved();
};
$("#newRoute").onclick = () => leaveThen(() => {
  snapshot(); S.pts = []; S.name = "New route"; S.loop = false; S.currentId = null;
  $("#loop").checked = false; $("#name").value = S.name; changed(); renderSaved(); sheet(false);
});
$("#saved").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const r = routes.find((x) => x.id === b.dataset.id); if (!r) return;
  if (b.dataset.a === "open") { if (r.id === S.currentId) { sheet(false); return; } leaveThen(() => { loadRoute(r); sheet(false); }); }
  if (b.dataset.a === "rm") { pendingDelete = r.id; renderSaved(); }
  if (b.dataset.a === "rmno") { pendingDelete = null; renderSaved(); }
  if (b.dataset.a === "rmyes") {
    routes = routes.filter((x) => x !== r); if (S.currentId === r.id) S.currentId = null;
    pendingDelete = null; keep(); save(); renderSaved();
  }
});
$("#name").addEventListener("input", saveStateUI);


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


// ---- official public rights of way (council open data via rowmaps.com, OGL)
// The app works out which council covers the area on screen, then loads that council's paths for the visible squares.
const ROW_TYPES = { Fo: ["Footpath", "#c2255c", "6 5"], Br: ["Bridleway", "#2b8a3e", "12 6"], Re: ["Restricted byway", "#e8590c", "12 4 3 4"], BO: ["Byway open to all traffic", "#6741d9", ""] };
const AUTH = "B1 Brecon Beacons National Park|B2 Bournemouth, Christchurch and Poole|BA Bradford|BB Blackburn with Darwen|BC Bracknell Forest|BD Barking and Dagenham|BE Bridgend|BF Bedford|BG Blaenau Gwent|BH Brighton and Hove|BI Birmingham|BK Central Bedfordshire|BL Barnsley|BM Buckinghamshire|BO Bolton|BP Blackpool|BR Bromley|BS Bath and North East Somerset|BX Bexley|BY Bury|BZ Bristol|CA Calderdale|CB Cambridgeshire|CC Cheshire West and Chester|CD Cardiff|CE Ceredigion|CF Caerphilly|CH Cheshire East|CN Cornwall|CT Carmarthenshire|CU Cumbria|CV Coventry|CW Conwy|DB Derby|DE Denbighshire|DL Darlington|DN Devon|DR Doncaster|DT Dorset|DU Durham|DY Derbyshire|DZ Dudley|EG Ealing|ES East Sussex|EX Essex|EY East Riding of Yorkshire|FL Flintshire|GH Gateshead|GR Gloucestershire|GY Gwynedd|HA Halton|HD Hertfordshire|HE Herefordshire|HG Haringey|HI Hillingdon|HP Hampshire|HS Hounslow|IA Isle of Anglesey|IW Isle of Wight|KG Kingston upon Thames|KH Kingston upon Hull|KL Kirklees|KN Knowsley|KT Kent|L1 Lake District National Park|LA Lancashire|LC Leicester|LD Leeds|LL Lincolnshire|LP Liverpool|LT Leicestershire|MA Manchester|MB Middlesbrough|ME Medway|MK Milton Keynes|MM Monmouthshire|MT Merthyr Tydfil|N2 North Northamptonshire|N3 West Northamptonshire|NC North East Lincolnshire|ND Northumberland|NE Newport|NG Nottingham|NI North Lincolnshire|NK Norfolk|NP Neath Port Talbot|NS North Somerset|NT Nottinghamshire|NW Newcastle upon Tyne|NY North Yorkshire|OH Oldham|ON Oxfordshire|PB Pembrokeshire|PE Peterborough|PO Portsmouth|PW Powys|PY Plymouth|RB Redbridge|RC Redcar and Cleveland|RD Rochdale|RG Reading|RH Rhondda Cynon Taf|RL Rutland|RO Rotherham|SA Sandwell|SC Salford|SD Swindon|SE Sefton|SF Staffordshire|SG South Gloucestershire|SH Shropshire|SK Suffolk|SM Stockton-on-Tees|SN St Helens|SO Southampton|SP Sheffield|SQ Solihull|SS Swansea|ST Somerset|SU Surrey|SV Sunderland|SY South Tyneside|SZ Sutton|TB Torbay|TF Torfaen|TR Trafford|TS Tameside|TU Thurrock|VG Vale of Glamorgan|W1 Westmorland and Furness|WA Walsall|WB West Berkshire|WC Windsor and Maidenhead|WE Wakefield|WF Waltham Forest|WG Warrington|WH Wolverhampton|WJ Wokingham|WK Warwickshire|WN Wigan|WO Worcestershire|WP Telford and Wrekin|WR Wirral|WS West Sussex|WT Wiltshire|WX Wrexham|YK York|YT Slough|YY Stockport".split("|").map((x) => [x.slice(0, 2), x.slice(3)]);
const norm = (t) => String(t).toLowerCase().replace(/&/g, "and").replace(/\b(city|county|borough|district|metropolitan|royal) of\b|\b(council|county|city|borough|unitary authority|national park)\b/g, "").replace(/[^a-z]+/g, " ").trim();
const AUTH_BY_NAME = new Map(AUTH.map(([c, n]) => [norm(n), c]));
AUTH_BY_NAME.set("cumberland", "CU"); AUTH_BY_NAME.set("cumbria", "CU");  // Cumbria's data still covers Cumberland
const PARKS = { L1: ["CU", "W1"], B1: ["PW", "MM", "CT", "RH", "MT", "BG", "TF"] };  // national parks publish separately
const AUTH_NAME = new Map(AUTH);
const rowRenderer = L.canvas({ padding: 0.5 });
const rowTiles = new Map(), rowSeen = new Set();
S.rowOn = S.rowOn ?? true;
try { indexedDB.deleteDatabase("walkplanner"); } catch (e) {}  // files loaded by hand in earlier versions are no longer needed

function addRowGeo(geo) {
  (geo.features || []).forEach((f) => {
    const pr = f.properties || {};
    const desc = String(pr.description ?? pr.Description ?? pr.desc ?? Object.values(pr).find((v) => typeof v === "string" && /^(Fo|Br|Re|BO)\|/.test(v)) ?? "");
    const t = ROW_TYPES[desc.slice(0, 2)] || ROW_TYPES.Fo, id = String(pr.name ?? pr.Name ?? "") + "|" + desc + "|" + JSON.stringify(f.geometry?.coordinates?.[0] ?? "");
    if (rowSeen.has(id)) return; rowSeen.add(id);
    const g = f.geometry; if (!g) return;
    const lines = g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : [];
    lines.forEach((ln) => L.polyline(ln.map((c) => [c[1], c[0]]), { renderer: rowRenderer, color: t[1], weight: 3, opacity: 0.85, dashArray: t[2], interactive: false }).addTo(rowGroup));
  });
}

// Which council covers a point? Asked of OpenStreetMap's Nominatim (at most one request a second), remembered in this browser.
let authCache = {};
try { authCache = JSON.parse(localStorage.getItem("wp-auth") || "{}"); } catch (e) {}
let lastAsk = 0;
async function authorityAt(lat, lon) {
  const key = (Math.round(lat * 20) / 20).toFixed(2) + "," + (Math.round(lon * 20) / 20).toFixed(2);
  if (key in authCache) return authCache[key];
  const wait = 1100 - (Date.now() - lastAsk); if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastAsk = Date.now();
  const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1&accept-language=en`);
  const j = await r.json(), ad = j.address || {};
  const found = [];
  for (const v of [ad.county, ad.state_district, ad.city, ad.town, ad.municipality, ad.city_district, ad.borough, ad.region]) {
    const c = v && AUTH_BY_NAME.get(norm(v)); if (c && !found.includes(c)) found.push(c);
  }
  authCache[key] = found;
  try { localStorage.setItem("wp-auth", JSON.stringify(authCache)); } catch (e) {}
  return found;
}

const tileName = (lon10, lat10, code) => `${String(Math.abs(lon10)).padStart(2, "0")}${lon10 < 0 ? "W" : "E"}${String(lat10).padStart(3, "0")}${code}.json`;
// Councils whose data this site hosts (data/row/index.json, kept up to date by a GitHub Action).
let hosted = null;
const hostedList = async () => hosted || (hosted = fetch("data/row/index.json").then((r) => r.json()).catch(() => { hosted = null; return []; }));
let rowRun = 0;
async function loadRowView() {
  if (!S.rowOn) return;
  if (map.getZoom() < 12) { rowMsg("Zoom in to see rights of way."); return; }
  const run = ++rowRun, b = map.getBounds(), c = b.getCenter();
  const probes = [c, b.getNorthWest(), b.getNorthEast(), b.getSouthWest(), b.getSouthEast()];
  const auths = new Set();
  for (const p of probes) {
    try { (await authorityAt(p.lat, p.lng)).forEach((a) => auths.add(a)); } catch (e) {}
    if (run !== rowRun) return;  // map moved on; a newer load will take over
  }
  for (const [park, within] of Object.entries(PARKS)) if (within.some((a) => auths.has(a))) auths.add(park);
  if (!auths.size) { rowMsg("No council rights-of-way data is available for this area."); return; }
  const have = new Set(await hostedList());
  const shown = [...auths].filter((a) => have.has(a)), missing = [...auths].filter((a) => !have.has(a) && !(a in PARKS));
  for (const a of [...auths]) if (!have.has(a)) auths.delete(a);
  const names = (l) => l.filter((a) => !(a in PARKS)).map((a) => AUTH_NAME.get(a)).join(", ");
  rowMsg((shown.length ? "Showing rights of way for " + names(shown) + ". " : "") + (missing.length ? names(missing) + " not added yet." : ""));
  if (!auths.size) return;
  const jobs = [];
  for (const cc of auths)
    for (let x = Math.floor(b.getWest() * 10); x <= Math.floor(b.getEast() * 10); x++)
      for (let y = Math.floor(b.getSouth() * 10); y <= Math.floor(b.getNorth() * 10); y++)
        for (const code of Object.keys(ROW_TYPES)) {
          const key = `${cc}/${tileName(x, y, code)}`;
          if (!rowTiles.has(key)) { rowTiles.set(key, 1); jobs.push(key); }
        }
  const worker = async () => {
    while (jobs.length) {
      const key = jobs.shift();
      try { const r = await fetch(`data/row/${key}`); if (r.ok) addRowGeo(await r.json()); }
      catch (e) { rowTiles.delete(key); }  // try again next time the map moves
    }
  };
  await Promise.all([worker(), worker(), worker()]);
}
const rowMsg = (t) => { const el = $("#rowMsg"); if (el) el.textContent = t; };

// ---- council glossary; the site owner can switch councils on and off (commits data/authorities.txt)
const REPO = location.hostname.endsWith(".github.io") ? location.hostname.split(".")[0] + "/" + (location.pathname.split("/")[1] || "walk-planner") : "countbastion/walk-planner";
const GH = `https://api.github.com/repos/${REPO}/contents/data/authorities.txt`;
let ghKey = ""; try { ghKey = localStorage.getItem("wp-gh-key") || ""; } catch (e) {}
let cText = "", cSha = "", cOn = new Set(), cWant = new Set(), cReady = new Set();
const cLine = /^(#\s*)?([A-Z0-9]{2})\s+(.+)$/;
const b64d = (b) => decodeURIComponent(escape(atob(b.replace(/\n/g, "")))), b64e = (t) => btoa(unescape(encodeURIComponent(t)));
const ghHead = () => ({ Authorization: "Bearer " + ghKey, Accept: "application/vnd.github+json" });
async function loadCouncils() {
  try {
    if (ghKey) { const j = await (await fetch(GH + "?t=" + Date.now(), { headers: ghHead(), cache: "no-store" })).json(); if (!j.content) throw new Error(j.message || "no access"); cText = b64d(j.content); cSha = j.sha; }
    else cText = await (await fetch("data/authorities.txt", { cache: "no-store" })).text();
  } catch (e) { cMsg("Couldn't read the council list" + (ghKey ? " with that key (" + e.message + ")." : ".")); cText = ""; }
  cOn = new Set(cText.split("\n").map((l) => l.trim().match(cLine)).filter((m) => m && !m[1]).map((m) => m[2]));
  cWant = new Set(cOn);
  try { cReady = new Set(await (await fetch("data/row/index.json", { cache: "no-store" })).json()); } catch (e) {}
  renderCouncils();
}
const cMsg = (t) => { $("#cMsg").textContent = t; };
function renderCouncils() {
  const q = norm($("#cSearch").value), owner = !!ghKey;
  const list = AUTH.slice().sort((a, b) => a[1].localeCompare(b[1])).filter(([c, n]) => !q || norm(n).includes(q) || c.toLowerCase() === q);
  $("#cSum").textContent = `Councils included (${cOn.size} of ${AUTH.length})`;
  $("#cList").innerHTML = list.map(([c, n]) => {
    const on = cWant.has(c), note = cOn.has(c) && !cReady.has(c) ? "being added" : cWant.has(c) !== cOn.has(c) ? (on ? "will be added" : "will be removed") : "";
    return `<li><label><input type="checkbox" data-c="${c}" ${on ? "checked" : ""} ${owner ? "" : "disabled"}> ${esc(n)} ${note ? `<small>${note}</small>` : ""}<code>${c}</code></label></li>`;
  }).join("") || `<li class="muted" style="padding:10px">No council matches that.</li>`;
  $("#cOwner").hidden = !owner; $("#cIam").hidden = owner; $("#cKeyBox").hidden = true;
  if (!owner && !$("#cMsg").textContent) cMsg("Ticked councils have rights of way on the map. Ask the site's organiser to add others.");
}
$("#cSearch").addEventListener("input", renderCouncils);
$("#cList").addEventListener("change", (e) => { const c = e.target.dataset.c; if (!c) return; e.target.checked ? cWant.add(c) : cWant.delete(c); cMsg(""); renderCouncils(); });
$("#cIam").onclick = () => { $("#cKeyBox").hidden = false; $("#cIam").hidden = true; $("#cKey").focus(); };
$("#cKeySave").onclick = () => { ghKey = $("#cKey").value.trim(); if (!ghKey) return; try { localStorage.setItem("wp-gh-key", ghKey); } catch (e) {} $("#cKey").value = ""; cMsg("Key saved. Tick or untick councils, then Save changes."); loadCouncils(); };
$("#cForget").onclick = () => { ghKey = ""; try { localStorage.removeItem("wp-gh-key"); } catch (e) {} cMsg("Key removed from this browser."); loadCouncils(); };
$("#cSave").onclick = async () => {
  const add = [...cWant].filter((c) => !cOn.has(c)), del = [...cOn].filter((c) => !cWant.has(c));
  if (!add.length && !del.length) { cMsg("Nothing has changed."); return; }
  const text = cText.split("\n").map((l) => { const m = l.trim().match(cLine); return m ? (cWant.has(m[2]) ? "" : "# ") + m[2] + "  " + m[3] : l; }).join("\n");
  const names = (l) => l.map((c) => AUTH_NAME.get(c)).join(", ");
  const msg = [add.length ? "Add " + names(add) : "", del.length ? "Remove " + names(del) : ""].filter(Boolean).join("; ") + " (rights of way)";
  cMsg("Saving…");
  try {
    const r = await fetch(GH, { method: "PUT", headers: ghHead(), body: JSON.stringify({ message: msg, content: b64e(text), sha: cSha }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.message || r.status);
    cMsg("Saved. " + (add.length ? "Paths for " + names(add) + " will appear in about 5 minutes; reload then." : "Change will take effect in a few minutes."));
    cText = text; cSha = j.content.sha; cOn = new Set(cWant); renderCouncils();
  } catch (e) { cMsg("Couldn't save: " + e.message + ". Check the key has Contents read and write access to " + REPO + "."); }
};
$("#councils").addEventListener("toggle", () => { if ($("#councils").open && !cText) loadCouncils(); });
$("#cSum").textContent = "Councils included";

$("#rowOn").checked = S.rowOn;
$("#rowOn").onchange = (e) => { S.rowOn = e.target.checked; save(); if (S.rowOn) { map.addLayer(rowGroup); loadRowView(); } else { map.removeLayer(rowGroup); rowMsg(""); } };
map.on("moveend", loadRowView);
if (!S.rowOn) map.removeLayer(rowGroup);

applyMode();
renderSaved();
if (S.pts.length) { route(); $("#fit").onclick(); } else draw();
setTimeout(loadRowView, 500);
}
