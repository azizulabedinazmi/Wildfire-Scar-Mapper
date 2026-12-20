// Everything the app computes, without the page: reading a scene, mapping it, measuring it and writing the map files.
// It follows the notebook's app.py step by step, so both give the same map.

export const BANDS = { photo: [2, 1, 0], infrared: [5, 3, 2] };
export const NBR_THRESHOLD = -0.165;
const SIZE = 224, STRIDE = 144, MAX_SIDE = 2048;

export class SceneError extends Error {}

/** q-th percentile with linear interpolation, as in NumPy. `sorted` must be in ascending order. */
function percentile(sorted, q) {
  const at = (sorted.length - 1) * q / 100, low = Math.floor(at), high = Math.min(low + 1, sorted.length - 1);
  return sorted[low] + (sorted[high] - sorted[low]) * (at - low);
}

/** What the file says about its place on the ground. */
function readGeoreference(image) {
  const tag = name => image.fileDirectory.getValue(name);
  const scale = tag('ModelPixelScale'), tie = tag('ModelTiepoint'), matrix = tag('ModelTransformation');
  const keys = image.getGeoKeys();
  let affine = null;                                        // x = a*col + b*row + c, y = d*col + e*row + f
  if (matrix) affine = [matrix[0], matrix[1], matrix[3], matrix[4], matrix[5], matrix[7]];
  else if (scale && tie) affine = [scale[0], 0, tie[3] - tie[0] * scale[0], 0, -scale[1], tie[4] + tie[1] * scale[1]];
  if (!keys || !affine) return { affine, projected: false, proj: null, tags: {} };
  const tags = { 33550: scale, 33922: tie, 34264: matrix, 34735: tag('GeoKeyDirectory'), 34736: tag('GeoDoubleParams'), 34737: tag('GeoAsciiParams') };
  if (keys.GTRasterTypeGeoKey === 2) {                       // coordinates mark pixel centres, so move half a pixel
    affine[2] -= (affine[0] + affine[1]) / 2;
    affine[5] -= (affine[3] + affine[4]) / 2;
  }
  const projected = keys.GTModelTypeGeoKey === 1, code = keys.ProjectedCSTypeGeoKey, zoneKey = keys.ProjectionGeoKey;
  let proj = null;
  const utm = (zone, south, datum = 'WGS84') => `+proj=utm +zone=${zone}${south ? ' +south' : ''} +datum=${datum} +units=m`;
  if (keys.GTModelTypeGeoKey === 2) proj = 'EPSG:4326';
  else if (code > 32600 && code <= 32660) proj = utm(code - 32600, false);
  else if (code > 32700 && code <= 32760) proj = utm(code - 32700, true);
  else if (code > 26900 && code <= 26923) proj = utm(code - 26900, false, 'NAD83');
  else if (code === 3857) proj = 'EPSG:3857';
  else if (code === 32767 && zoneKey > 16000 && zoneKey <= 16060) proj = utm(zoneKey - 16000, false);
  else if (code === 32767 && zoneKey > 16100 && zoneKey <= 16160) proj = utm(zoneKey - 16100, true);
  return { affine, projected: projected && (proj !== null || keys.ProjLinearUnitsGeoKey === 9001), proj, tags };
}

/** Read a six-band GeoTIFF as reflectance, with a mask of the pixels that hold data. */
export async function readScene(buffer, GeoTIFF) {
  let image, rasters;
  try {
    image = await (await GeoTIFF.fromArrayBuffer(buffer)).getImage();
  } catch { throw new SceneError('This file could not be read as a GeoTIFF.'); }
  const w = image.getWidth(), h = image.getHeight(), count = image.getSamplesPerPixel();
  if (count !== 6) throw new SceneError(`This file has ${count} band${count === 1 ? '' : 's'}. The model needs six, in this order: blue, green, red, near infrared, SWIR 1, SWIR 2.`);
  if (Math.max(w, h) > MAX_SIDE) throw new SceneError(`This scene is ${w} x ${h} pixels. The limit is ${MAX_SIDE} per side, so please crop it.`);
  try { rasters = await image.readRasters(); } catch { throw new SceneError('The pixels in this file could not be read. It may be damaged or use a compression this app does not support.'); }
  const n = w * h, nodata = image.getGDALNoData(), ok = new Uint8Array(n), x = rasters.map(band => Float32Array.from(band));
  let valid = 0;
  for (let i = 0; i < n; i++) {
    let bad = false, any = false;
    for (const band of x) {
      const v = band[i];
      if (!Number.isFinite(v) || v <= -9999 || (nodata !== null && v === Math.fround(nodata))) { bad = true; band[i] = 0; }
      else if (v !== 0) any = true;
    }
    if (!bad && any) { ok[i] = 1; valid++; }
  }
  if (!valid) throw new SceneError('This scene has no valid pixels.');
  const all = new Float32Array(valid * 6);
  let k = 0;
  for (const band of x) for (let i = 0; i < n; i++) if (ok[i]) all[k++] = band[i];
  if (percentile(all.sort(), 99) > 2) for (const band of x) for (let i = 0; i < n; i++) band[i] /= 1e4;   // stored as reflectance x 10,000
  return { x, ok, valid, w, h, geo: readGeoreference(image) };
}

/** Burn probability of every pixel: the mean over overlapping 224 pixel windows. */
export async function burnProbability({ x, w, h }, runModel, onWindow = () => {}) {
  const fit = s => Math.max(SIZE, SIZE + Math.ceil((s - SIZE) / STRIDE) * STRIDE), W = fit(w), H = fit(h);
  const total = new Float32Array(W * H), seen = new Float32Array(W * H), windows = [];
  for (let r = 0; r <= H - SIZE; r += STRIDE) for (let c = 0; c <= W - SIZE; c += STRIDE) windows.push([r, c]);
  for (const [i, [r, c]] of windows.entries()) {
    const input = new Float32Array(6 * SIZE * SIZE);
    let k = 0;
    for (const band of x) for (let a = 0; a < SIZE; a++) for (let b = 0; b < SIZE; b++) input[k++] = band[Math.min(r + a, h - 1) * w + Math.min(c + b, w - 1)];
    const p = await runModel(input);
    for (let a = 0; a < SIZE; a++) for (let b = 0; b < SIZE; b++) { const j = (r + a) * W + c + b; total[j] += p[a * SIZE + b]; seen[j]++; }
    if (await onWindow(i + 1, windows.length) === false) return null;                // a newer scene was chosen
  }
  const out = new Float32Array(w * h);
  for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) out[a * w + b] = total[a * W + b] / seen[a * W + b];
  return out;
}

export function burnMask(p, ok, threshold) {
  const t = Math.fround(threshold);
  return Uint8Array.from(p, (v, i) => (v > t && ok[i] ? 1 : 0));
}

export function measure({ x, ok, valid, geo }, mask) {
  const [a, b, , d, e] = geo.affine ?? [], pixel = geo.projected ? Math.abs(a * e - b * d) / 1e4 : 0.09;        // HLS pixels are 30 m
  let burned = 0, formula = 0;
  for (let i = 0; i < mask.length; i++) {
    burned += mask[i];
    const nir = x[3][i], swir = x[5][i];
    if (ok[i] && (nir - swir) / Math.max(nir + swir, 1e-4) < NBR_THRESHOLD) formula++;
  }
  return { hectares: burned * pixel, acres: burned * pixel * 2.47105, share: 100 * burned / valid, formula: formula * pixel, metric: geo.projected };
}

/** Three bands as RGB bytes, each stretched between its 2nd and 98th percentile. */
export function stretch({ x, ok, valid, w, h }, bands) {
  const rgb = new Uint8ClampedArray(w * h * 4).fill(255);
  bands.forEach((band, channel) => {
    const v = x[band], s = new Float32Array(valid);
    let k = 0;
    for (let i = 0; i < v.length; i++) if (ok[i]) s[k++] = v[i];
    s.sort();
    const low = percentile(s, 2), range = Math.max(percentile(s, 98) - low, 1e-4);
    for (let i = 0; i < v.length; i++) rgb[i * 4 + channel] = Math.floor(Math.min(Math.max((v[i] - low) / range, 0), 1) * 255);
  });
  return rgb;
}

/** The infrared view with the burn in orange and a pale outline. */
export function paint(base, mask, w, h) {
  const out = new Uint8ClampedArray(base.length);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c, j = i * 4;
    let edge = false;
    if (r > 2 && c > 2 && r < h - 3 && c < w - 3) for (let a = -2; a <= 2 && !edge; a++) for (let b = -2; b <= 2; b++) if (mask[i + a * w + b] !== mask[i]) { edge = true; break; }
    const colour = edge ? [255, 245, 200] : [0, 1, 2].map(k => Math.floor(mask[i] ? base[j + k] * .62 * .4 + [255, 150, 30][k] * .6 : base[j + k] * .62));
    out.set(colour, j); out[j + 3] = 255;
  }
  return out;
}

/** Outlines of the mask along pixel edges: one polygon, with its holes, for each connected area. */
export function outlines(mask, w, h) {
  const label = new Int32Array(w * h), stack = [];
  let areas = 0;
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || label[start]) continue;
    label[start] = ++areas; stack.push(start);
    while (stack.length) {
      const i = stack.pop(), c = i % w;
      for (const [j, inside] of [[i - w, i >= w], [i + w, i + w < mask.length], [i - 1, c > 0], [i + 1, c < w - 1]]) if (inside && mask[j] && !label[j]) { label[j] = areas; stack.push(j); }
    }
  }
  const at = (r, c) => (r < 0 || c < 0 || r >= h || c >= w ? 0 : label[r * w + c]);
  // Walk with the area on the right-hand side. Directions: 0 east, 1 south, 2 west, 3 north.
  const STEP = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const right = (r, c, d) => [[r, c], [r, c - 1], [r - 1, c - 1], [r - 1, c]][d], left = (r, c, d) => [[r - 1, c], [r, c], [r, c - 1], [r - 1, c - 1]][d];
  const isEdge = (r, c, d, id) => at(...right(r, c, d)) === id && at(...left(r, c, d)) !== id;
  const used = new Uint8Array(w * h), polygons = Array.from({ length: areas }, () => ({ outer: null, holes: [] }));
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const id = at(r, c);
    if (!id || at(r - 1, c) === id || used[r * w + c]) continue;                     // every ring has an eastward edge on top of a pixel
    const ring = [];
    let y = r, x = c, d = 0, area = 0;
    do {
      if (d === 0) used[y * w + x] = 1;
      const [dy, dx] = STEP[d], y2 = y + dy, x2 = x + dx;
      area += x * y2 - x2 * y;
      y = y2; x = x2;
      const turn = [3, 0, 1].find(t => isEdge(y, x, (d + t) % 4, id));              // left first: rings may touch at a corner but never cross
      if (turn !== 0) ring.push([x, y]);
      d = (d + turn) % 4;
    } while (y !== r || x !== c || d !== 0);
    ring.push(ring[0]); ring.reverse();                                               // GeoJSON wants outer rings anticlockwise
    if (area > 0) polygons[id - 1].outer = ring; else polygons[id - 1].holes.push(ring);
  }
  return polygons.map(p => [p.outer, ...p.holes]);
}

export function toGeoJSON(mask, { w, h, geo }, hectares, proj4) {
  if (!geo.proj) return null;
  const [a, b, c, d, e, f] = geo.affine, toDegrees = proj4(geo.proj, 'EPSG:4326');
  const place = ([x, y]) => toDegrees.forward([a * x + b * y + c, d * x + e * y + f]).map(v => Math.round(v * 1e6) / 1e6);
  const features = outlines(mask, w, h).map(rings => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: rings.map(ring => ring.map(place)) } }));
  return JSON.stringify({ type: 'FeatureCollection', properties: { burned_hectares: Math.round(hectares * 10) / 10 }, features });
}

/** A one-band GeoTIFF (1 = burned) that keeps the position tags of the scene. */
export function toGeoTIFF(mask, { w, h, geo }) {
  const SHORT = 3, LONG = 4, DOUBLE = 12, ASCII = 2, BYTES = { 2: 1, 3: 2, 4: 4, 12: 8 };
  const entries = [[256, LONG, [w]], [257, LONG, [h]], [258, SHORT, [8]], [259, SHORT, [1]], [262, SHORT, [1]], [273, LONG, [0]], [277, SHORT, [1]], [278, LONG, [h]], [279, LONG, [w * h]]];
  for (const [tag, value] of Object.entries(geo.tags)) {
    if (!value) continue;
    const text = typeof value === 'string' ? value.replace(/\0*$/, '\0') : null;
    entries.push([+tag, text ? ASCII : +tag === 34735 ? SHORT : DOUBLE, text ? [...text].map(ch => ch.charCodeAt(0)) : [...value]]);
  }
  entries.sort((p, q) => p[0] - q[0]);
  let at = 8 + 2 + entries.length * 12 + 4;
  at += at % 2;
  const offsets = entries.map(([, type, values]) => { const size = values.length * BYTES[type]; if (size <= 4) return 0; const here = at; at += size + size % 2; return here; });
  const view = new DataView(new ArrayBuffer(at + w * h)), put = { 2: 'setUint8', 3: 'setUint16', 4: 'setUint32', 12: 'setFloat64' };
  entries.find(entry => entry[0] === 273)[2] = [at];
  view.setUint16(0, 0x4949); view.setUint16(2, 42, true); view.setUint32(4, 8, true); view.setUint16(8, entries.length, true);
  entries.forEach(([tag, type, values], i) => {
    const entry = 10 + i * 12;
    view.setUint16(entry, tag, true); view.setUint16(entry + 2, type, true); view.setUint32(entry + 4, values.length, true);
    if (offsets[i]) view.setUint32(entry + 8, offsets[i], true);
    values.forEach((v, k) => view[put[type]]((offsets[i] || entry + 8) + k * BYTES[type], v, true));
  });
  new Uint8Array(view.buffer).set(mask, at);
  return view.buffer;
}
