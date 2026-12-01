// WGS84 <-> OS National Grid (Helmert + Transverse Mercator), ~5 m accuracy
const OSGB = (() => {
  const d2r = Math.PI / 180, r2d = 180 / Math.PI;
  const AIRY = { a: 6377563.396, b: 6356256.909 }, WGS = { a: 6378137, b: 6356752.3142 };
  const F0 = 0.9996012717, lat0 = 49 * d2r, lon0 = -2 * d2r, N0 = -100000, E0 = 400000;
  const toXYZ = (lat, lon, el) => {
    const e2 = 1 - (el.b * el.b) / (el.a * el.a), s = Math.sin(lat), nu = el.a / Math.sqrt(1 - e2 * s * s);
    return [nu * Math.cos(lat) * Math.cos(lon), nu * Math.cos(lat) * Math.sin(lon), nu * (1 - e2) * s];
  };
  const fromXYZ = ([x, y, z], el) => {
    const e2 = 1 - (el.b * el.b) / (el.a * el.a), p = Math.hypot(x, y);
    let lat = Math.atan2(z, p * (1 - e2));
    for (let i = 0; i < 10; i++) { const s = Math.sin(lat), nu = el.a / Math.sqrt(1 - e2 * s * s); lat = Math.atan2(z + e2 * nu * s, p); }
    return [lat, Math.atan2(y, x)];
  };
  const helmert = ([x, y, z], sign) => {
    const tx = -446.448 * sign, ty = 125.157 * sign, tz = -542.06 * sign, s = 20.4894e-6 * sign;
    const rx = (-0.1502 / 3600) * d2r * sign, ry = (-0.247 / 3600) * d2r * sign, rz = (-0.8421 / 3600) * d2r * sign;
    return [tx + (1 + s) * x - rz * y + ry * z, ty + rz * x + (1 + s) * y - rx * z, tz - ry * x + rx * y + (1 + s) * z];
  };
  const { a, b } = AIRY, e2 = 1 - (b * b) / (a * a), n = (a - b) / (a + b), n2 = n * n, n3 = n2 * n;
  const meridian = (lat) => {
    const dl = lat - lat0, sl = lat + lat0;
    return b * F0 * ((1 + n + 1.25 * n2 + 1.25 * n3) * dl - (3 * n + 3 * n2 + 2.625 * n3) * Math.sin(dl) * Math.cos(sl)
      + (1.875 * n2 + 1.875 * n3) * Math.sin(2 * dl) * Math.cos(2 * sl) - (35 / 24) * n3 * Math.sin(3 * dl) * Math.cos(3 * sl));
  };
  function toEN(latDeg, lonDeg) {
    const [lat, lon] = fromXYZ(helmert(toXYZ(latDeg * d2r, lonDeg * d2r, WGS), 1), AIRY);
    const s = Math.sin(lat), c = Math.cos(lat), t = Math.tan(lat);
    const nu = a * F0 / Math.sqrt(1 - e2 * s * s), rho = a * F0 * (1 - e2) / Math.pow(1 - e2 * s * s, 1.5), eta2 = nu / rho - 1;
    const M = meridian(lat), I = M + N0, II = nu / 2 * s * c, III = nu / 24 * s * c ** 3 * (5 - t * t + 9 * eta2);
    const IIIA = nu / 720 * s * c ** 5 * (61 - 58 * t * t + t ** 4), IV = nu * c, V = nu / 6 * c ** 3 * (nu / rho - t * t);
    const VI = nu / 120 * c ** 5 * (5 - 18 * t * t + t ** 4 + 14 * eta2 - 58 * t * t * eta2), dL = lon - lon0;
    return [E0 + IV * dL + V * dL ** 3 + VI * dL ** 5, I + II * dL ** 2 + III * dL ** 4 + IIIA * dL ** 6];
  }
  function toLatLon(E, N) {
    let lat = lat0, M = 0;
    do { lat = (N - N0 - M) / (a * F0) + lat; M = meridian(lat); } while (Math.abs(N - N0 - M) >= 0.00001);
    const s = Math.sin(lat), c = Math.cos(lat), t = Math.tan(lat);
    const nu = a * F0 / Math.sqrt(1 - e2 * s * s), rho = a * F0 * (1 - e2) / Math.pow(1 - e2 * s * s, 1.5), eta2 = nu / rho - 1;
    const VII = t / (2 * rho * nu), VIII = t / (24 * rho * nu ** 3) * (5 + 3 * t * t + eta2 - 9 * t * t * eta2);
    const IX = t / (720 * rho * nu ** 5) * (61 + 90 * t * t + 45 * t ** 4), X = 1 / (c * nu), XI = 1 / (c * 6 * nu ** 3) * (nu / rho + 2 * t * t);
    const XII = 1 / (c * 120 * nu ** 5) * (5 + 28 * t * t + 24 * t ** 4), XIIA = 1 / (c * 5040 * nu ** 7) * (61 + 662 * t * t + 1320 * t ** 4 + 720 * t ** 6);
    const dE = E - E0;
    const la = lat - VII * dE ** 2 + VIII * dE ** 4 - IX * dE ** 6, lo = lon0 + X * dE - XI * dE ** 3 + XII * dE ** 5 - XIIA * dE ** 7;
    const [wl, wo] = fromXYZ(helmert(toXYZ(la, lo, AIRY), -1), WGS);
    return [wl * r2d, wo * r2d];
  }
  const L = "ABCDEFGHJKLMNOPQRSTUVWXYZ";
  function toGridRef(E, N, digits = 8) {
    const e100k = Math.floor(E / 100000), n100k = Math.floor(N / 100000);
    if (e100k < 0 || e100k > 6 || n100k < 0 || n100k > 12) return "";
    let l1 = (19 - n100k) - (19 - n100k) % 5 + Math.floor((e100k + 10) / 5), l2 = (19 - n100k) * 5 % 25 + e100k % 5;
    const h = digits / 2, f = 10 ** (5 - h);
    const e = String(Math.floor((E % 100000) / f)).padStart(h, "0"), nn = String(Math.floor((N % 100000) / f)).padStart(h, "0");
    return `${L[l1]}${L[l2]} ${e} ${nn}`;
  }
  function parseGridRef(str) {
    const m = String(str).toUpperCase().replace(/\s+/g, "").match(/^([A-HJ-Z])([A-HJ-Z])(\d+)$/);
    if (!m || m[3].length % 2 || m[3].length < 2 || m[3].length > 10) return null;
    let l1 = L.indexOf(m[1]), l2 = L.indexOf(m[2]);
    const e100k = ((l1 - 2) % 5) * 5 + (l2 % 5), n100k = 19 - Math.floor(l1 / 5) * 5 - Math.floor(l2 / 5);
    const h = m[3].length / 2, f = 10 ** (5 - h);
    // centre of the square the reference describes
    return [e100k * 100000 + (+m[3].slice(0, h) + 0.5) * f, n100k * 100000 + (+m[3].slice(h) + 0.5) * f];
  }
  return { toEN, toLatLon, toGridRef, parseGridRef };
})();
if (typeof module !== "undefined") module.exports = OSGB;
