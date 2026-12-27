// Petits outils de dessin pixel-art (tout est généré en code, sans images).
export function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; }
export const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const hex = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(a => a + a).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const dk = (c, t = 0.2) => mix(c, '#1a0f38', t);
export const lt = (c, t = 0.2) => mix(c, '#fff4dc', t);
// Ellipse et polygone sans anticrénelage
export function ell(g, c, cx, cy, rx, ry) { g.fillStyle = c; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y + .5 - cy) / ry) ** 2; if (k <= 0) continue; const w = Math.sqrt(k) * rx, a = Math.round(cx - w), b = Math.round(cx + w); if (b > a) g.fillRect(a, y, b - a, 1); } }
export function poly(g, c, p) {
  g.fillStyle = c; const ys = p.map(a => a[1]), lo = Math.floor(Math.min(...ys)), hi = Math.ceil(Math.max(...ys));
  for (let y = lo; y < hi; y++) {
    const m = y + .5, xs = [];
    for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; if ((y1 <= m) !== (y2 <= m)) xs.push(x1 + (m - y1) * (x2 - x1) / (y2 - y1)); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) g.fillRect(a, y, b - a, 1); }
  }
}
// Contour sombre autour de tout ce qui est opaque : donne l'unité graphique.
export function outline(c, col = [26, 15, 44]) {
  const g = c.getContext('2d'), { width: w, height: h } = c, im = g.getImageData(0, 0, w, h), d = im.data, src = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 120 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i]) continue; if ((x && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y && src[i - w]) || (y < h - 1 && src[i + w])) { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255; } }
  g.putImageData(im, 0, 0); return c;
}
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d); s = Math.imul(s ^ s >>> 12, 0x297a2d39); s ^= s >>> 15; return (s >>> 0) / 4294967296; }; }
export const pick = (r, a) => a[Math.floor(r() * a.length)];
