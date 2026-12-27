import { mk, R, ell, poly, outline, dk, lt, mix, rng, pick } from './px.js';

/* Un « look » décrit un personnage, utilisé pour le sprite ET le portrait :
   skin, hair (style), hairC, top, collar, pants, shoes,
   bw (largeur du torse), bodyH, legH, beard ('stubble'|'full'|'mustache'), glasses, phones, print, coat */
const BASE = { skin: '#f0b98d', hair: 'short', hairC: '#4a2f23', top: '#5a7bd8', pants: '#34406b', shoes: '#f2ede2', bw: 10, bodyH: 8, legH: 5, headW: 12 };
export const full = l => ({ ...BASE, ...l });

const SKINS = ['#f7cba4', '#f0b98d', '#e3a273', '#c98457', '#9c6240', '#6f4430'];
const HAIRC = ['#2a1c1c', '#4a2f23', '#7a4a28', '#b5793a', '#e0b45c', '#8f3b2c', '#8d8791', '#1c1a2b'];
const TOPS = ['#5a7bd8', '#d8584f', '#3f9d7a', '#e9e2d0', '#33324a', '#e0a13a', '#8c5bd0', '#e58aa8', '#6b7a8f', '#2f6d8c'];
const PANTS = ['#34406b', '#2a2a3c', '#6d5a48', '#4d5b6e', '#7d7a86'];
export function randomLook(seed) {
  const r = rng(seed * 7919 + 13); for (let i = 0; i < 4; i++) r();
  const hair = pick(r, ['short', 'short', 'long', 'bun', 'curly', 'side', 'ponytail', 'buzz', 'side', 'long', 'bald', 'beanie']);
  const femme = ['long', 'bun', 'ponytail'].includes(hair);
  return full({ skin: pick(r, SKINS), hair, hairC: pick(r, HAIRC), top: pick(r, TOPS), pants: pick(r, PANTS), shoes: pick(r, ['#f2ede2', '#33293f', '#c9503f']), bw: pick(r, [9, 10, 10, 11]), legH: pick(r, [4, 5, 5, 6]), beard: !femme && r() < .4 ? pick(r, ['full', 'stubble', 'mustache']) : null, glasses: r() < .35, phones: r() < .3 ? pick(r, ['#a238ff', '#ff5fa2', '#e9e2d0']) : null, hood: r() < .3 });
}

export const CW = 28, CH = 46, FEET = 43;
export function drawChar(look, dir = 'down', frame = 0, seated = false) {
  const L = full(look), [c, g] = mk(CW, CH), cx = 14;
  const legH = seated ? 2 : L.legH, st = seated ? 0 : frame === 1 ? -1 : frame === 2 ? 1 : 0, side = dir === 'left' || dir === 'right';
  const lift = st ? 1 : 0, bw = side ? Math.max(7, L.bw - 2) : L.bw, bodyT = FEET - legH - L.bodyH - lift, hw = side ? L.headW - 1 : L.headW, hh = 11, hT = bodyT - hh + 2, hx = cx - (hw >> 1), bx = cx - (bw >> 1);
  const sk = L.skin, skd = dk(sk, .22), top = L.top, topd = dk(top, .25), P = L.pants, Pd = dk(P, .3);
  // jambes
  const lw = side ? 4 : (bw >> 1) - 1, ly = FEET - legH;
  const leg = (x, up, col) => { R(g, col, x, ly - lift, lw, legH - up + lift - 1); R(g, L.shoes, x - (side && dir === 'left' ? 1 : 0), FEET - up - 2, lw + (side ? 1 : 0), 2); };
  if (side) { const o = st * 2; leg(cx - 2 - o, st > 0 ? 1 : 0, Pd); leg(cx - 2 + o, st < 0 ? 1 : 0, P); }
  else { leg(bx + (bw & 1 ? 1 : 1), st > 0 ? 2 : 0, P); leg(cx + (bw & 1) + 0, st < 0 ? 2 : 0, dk(P, .12)); }
  // cheveux longs derrière
  const H = L.hairC, Hd = dk(H, .3), Hl = lt(H, .25), long = ['long', 'surfer'].includes(L.hair);
  if (long && dir !== 'up') R(g, Hd, hx - 1, hT + 3, hw + 2, L.hair === 'surfer' ? 12 : 13);
  if (L.hair === 'ponytail' && side) R(g, H, dir === 'right' ? hx - 3 : hx + hw, hT + 3, 3, 8);
  // torse
  R(g, top, bx, bodyT, bw, L.bodyH); R(g, topd, bx + bw - 2, bodyT, 2, L.bodyH); R(g, topd, bx, bodyT + L.bodyH - 1, bw, 1);
  if (L.print === 'hawaii') for (const [x, y, k] of [[1, 2, 0], [4, 4, 1], [7, 1, 0], [2, 6, 1], [8, 5, 0], [5, 7, 0]]) if (x < bw) { R(g, k ? '#ffe9a8' : '#ff6f7d', bx + x, bodyT + y, 2, 1); }
  if (L.print === 'bolt' && dir !== 'up') { R(g, '#ffd23f', cx, bodyT + 2, 2, 2); R(g, '#ffd23f', cx - 1, bodyT + 4, 2, 2); }
  if (L.print === 'broc' && dir !== 'up') { R(g, '#5fb34a', cx - 2, bodyT + 2, 4, 2); R(g, '#a9d67c', cx - 1, bodyT + 4, 2, 2); }
  if (L.print === 'lemon' && dir !== 'up') { R(g, '#ffe03a', cx - 2, bodyT + 3, 4, 2); R(g, '#5fb34a', cx + 1, bodyT + 2, 1, 1); }
  if (L.apron && dir !== 'up') { R(g, L.apron, bx + 1, bodyT + 2, bw - 2, L.bodyH); R(g, dk(L.apron, .15), bx + 1, bodyT + L.bodyH - 2, bw - 2, 1); }
  if (L.coat && dir !== 'up' && !side) { R(g, L.coat, cx - 1, bodyT, 2, L.bodyH); R(g, '#c9d3e6', cx - 2, bodyT, 1, L.bodyH); }
  if (L.coat && !seated) { R(g, top, bx, ly - lift, side ? bw : 3, 3); if (!side) R(g, topd, bx + bw - 3, ly - lift, 3, 3); if (dir === 'up') R(g, topd, bx, ly - lift, bw, 3); }
  if (dir === 'down' && !L.coat) { R(g, skd, cx - 1, bodyT, 3, 1); if (L.hood) R(g, topd, cx - 3, bodyT, 1, 2), R(g, topd, cx + 3, bodyT, 1, 2); }
  // bras
  const aw = L.bw > 11 ? 4 : 3, sl = L.shortSleeve ? 3 : L.bodyH - 2;
  const arm = (x, dy, col) => { R(g, col, x, bodyT + 1 + dy, aw, sl); R(g, sk, x, bodyT + 1 + dy + sl, aw, L.bodyH - 1 - sl + 1); R(g, skd, x + aw - 1, bodyT + 1 + dy + sl, 1, L.bodyH - sl); };
  if (side) arm(cx - (aw >> 1) + st * 2 * (dir === 'left' ? -1 : 1), 0, topd);
  else { arm(bx - aw + 1, st, top); arm(bx + bw - 1, -st, topd); }
  // tête
  R(g, sk, hx + 1, hT, hw - 2, hh); R(g, sk, hx, hT + 1, hw, hh - 2); R(g, skd, hx + 2, hT + hh - 1, hw - 4, 1); R(g, skd, hx + hw - 1, hT + 4, 1, hh - 6);
  const face = dir !== 'up', fdir = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
  if (face) {
    const ey = hT + 5;
    // barbe
    if (L.beard === 'stubble') { const b = mix(sk, L.beardC || H, .28); R(g, b, hx + (fdir > 0 ? 3 : 0), hT + 8, hw - (fdir ? 3 : 0), 2); R(g, b, hx + 1 + (fdir > 0 ? 2 : 0), hT + 10, hw - 2 - (fdir ? 2 : 0), 1); }
    if (L.beard === 'full') { const b = L.beardC || H; R(g, b, hx + (fdir > 0 ? 3 : 0), hT + 7, hw - (fdir ? 3 : 0), 3); R(g, b, hx + 1 + (fdir > 0 ? 2 : 0), hT + 10, hw - 2 - (fdir ? 2 : 0), 2); if (!fdir) R(g, skd, cx - 1, hT + 9, 3, 1); }
    if (L.beard === 'short') { const b = mix(L.beardC || H, sk, .18); R(g, b, hx + (fdir > 0 ? 4 : 0), hT + 8, hw - (fdir ? 4 : 0), 2); R(g, b, hx + 1 + (fdir > 0 ? 3 : 0), hT + 10, hw - 2 - (fdir ? 3 : 0), 1); if (!fdir) R(g, dk(sk, .4), cx - 1, hT + 9, 2, 1); }
    if (L.beard === 'mustache') R(g, H, fdir ? cx + fdir * 3 - 1 : cx - 3, hT + 8, fdir ? 4 : 6, 1);
    if (!L.beard) R(g, dk(sk, .4), fdir ? cx + fdir * 3 : cx - 1, hT + 9, 2, 1);
    const E = '#24163a';
    if (fdir) { const x = fdir > 0 ? hx + hw - 4 : hx + 2; R(g, E, x, ey, 2, 3); R(g, '#fff', fdir > 0 ? x + 1 : x, ey, 1, 1); R(g, sk, fdir > 0 ? hx + hw : hx - 1, ey + 2, 1, 2); }
    else for (const x of [cx - 4, cx + 2]) { R(g, E, x, ey, 2, 3); if (L.eye) R(g, L.eye, x, ey + 1, 2, 2); R(g, '#fff', x, ey, 1, 1); }
    if (L.brow) { if (!fdir) { R(g, H, cx - 5, ey - 2, 3, 1); R(g, H, cx + 2, ey - 2, 3, 1); } else R(g, H, fdir > 0 ? hx + hw - 5 : hx + 1, ey - 2, 4, 1); }
    if (L.glasses) { const G = mix(sk, '#3a2a5a', .62); if (fdir) { const x = fdir > 0 ? hx + hw - 5 : hx + 1; R(g, G, x, ey - 1, 4, 1); R(g, G, x, ey + 3, 4, 1); R(g, G, x, ey, 1, 3); R(g, G, x + 3, ey, 1, 3); } else { for (const x of [cx - 5, cx + 1]) { R(g, G, x, ey - 1, 4, 1); R(g, G, x, ey + 3, 4, 1); R(g, G, x, ey, 1, 3); R(g, G, x + 3, ey, 1, 3); } R(g, G, cx - 1, ey, 2, 1); } }
    if (L.headShades) R(g, '#15101f', hx + 1, hT, hw - 2, 2);
    if (L.shades) { R(g, '#15101f', fdir ? (fdir > 0 ? hx + 4 : hx) : hx + 1, ey, fdir ? hw - 4 : hw - 2, 3); R(g, '#7a5cff', fdir ? hx + 5 : hx + 3, ey, 2, 1); }
  }
  hairSmall(g, L, dir, { hx, hT, hw, hh, cx, H, Hd, Hl, fdir });
  if (L.phones) { R(g, L.phones, hx + 1, hT - 2, hw - 2, 1); if (side) { R(g, L.phones, cx - 2, hT + 3, 4, 5); R(g, lt(L.phones, .4), cx - 1, hT + 4, 2, 3); } else { R(g, L.phones, hx - 1, hT - 1, 2, 9); R(g, L.phones, hx + hw - 1, hT - 1, 2, 9); R(g, dk(L.phones, .3), hx + hw, hT + 4, 1, 4); } }
  return outline(c);
}
function hairSmall(g, L, dir, m) {
  const { hx, hT, hw, hh, cx, H, Hd, Hl, fdir } = m, up = dir === 'up', S = L.hair;
  const back = h => { R(g, H, hx, hT, hw, h); R(g, Hd, hx, hT + h - 1, hw, 1); };
  const capTop = t => { R(g, H, hx + 1, hT - t, hw - 2, t + 2); R(g, H, hx, hT - t + 1, hw, t + 2); R(g, Hl, hx + 3, hT - t + 1, 4, 1); };
  const sidehair = (len) => { if (fdir > 0) R(g, H, hx, hT, 5, len); else if (fdir < 0) R(g, H, hx + hw - 5, hT, 5, len); else { R(g, H, hx, hT, 1, len); R(g, H, hx + hw - 1, hT, 1, len); } };
  if (S === 'bald') { R(g, lt(L.skin, .6), hx + 3, hT + 1, 3, 1); R(g, lt(L.skin, .6), hx + 3, hT + 2, 1, 1); if (up) R(g, dk(L.skin, .15), hx + 1, hT + hh - 3, hw - 2, 1); return; }
  if (S === 'buzz') { const b = mix(H, L.skin, .25); if (up) R(g, b, hx, hT, hw, 7); else { R(g, b, hx + 1, hT - 0, hw - 2, 2); sidehair.call(0, 4); } return; }
  if (S === 'beanie') { const b = L.topC || '#c9503f'; R(g, b, hx + 1, hT - 3, hw - 2, 3); R(g, b, hx, hT - 1, hw, 4); R(g, dk(b), hx, hT + 2, hw, 1); if (up) R(g, H, hx, hT + 3, hw, 5); else sidehair(6); R(g, b, hx, hT, hw, 2); return; }
  if (S === 'curly' || S === 'broccoli') {
    const big = S === 'broccoli' ? 1 : 0;
    if (up) back(8);
    const blobs = big ? [[-6, 1, 4], [-3, -3, 4], [1, -4, 5], [5, -2, 4], [7, 2, 3.4]] : [[-5, 0, 3], [-2, -1, 3], [2, -2, 3], [5, 0, 3]];
    for (const [x, y, r] of blobs) ell(g, Hd, cx + x, hT + y + 1, r, r); for (const [x, y, r] of blobs) ell(g, H, cx + x - .5, hT + y, r - .6, r - .6);
    for (const [x, y] of blobs) R(g, Hl, cx + x - 1, hT + y - 1, 2, 1);
    if (!up) { sidehair(4); if (!fdir) { R(g, L.skin, hx + 2, hT + 4, hw - 4, 1); } }
    return;
  }
  capTop(S === 'surfer' ? 3 : 2);
  if (up) { back(long(S) ? 11 : 8); if (long(S)) { R(g, H, hx - 1, hT + 2, hw + 2, 12); R(g, Hl, hx + 2, hT + 3, 1, 9); R(g, Hl, hx + 7, hT + 4, 1, 8); R(g, Hd, hx - 1, hT + 13, hw + 2, 1); } if (S === 'ponytail') { R(g, Hd, cx - 2, hT + 2, 4, 1); R(g, H, cx - 2, hT + 3, 4, 10); R(g, Hl, cx - 1, hT + 4, 1, 7); } }
  else {
    sidehair(long(S) ? 10 : 5);
    if (S === 'short') { R(g, H, hx + 1, hT + 2, hw - 2, 1); R(g, H, hx + (fdir < 0 ? 1 : 4), hT + 3, 4, 1); }
    if (S === 'crop') { R(g, H, hx + 1, hT + 1, hw - 2, 2); R(g, Hl, hx + 2, hT - 1, 3, 1); }
    if (S === 'side') { R(g, H, hx + 1, hT + 2, hw - 5, 2); R(g, H, hx + 1, hT + 4, 3, 1); }
    if (S === 'bun' || S === 'ponytail') R(g, H, hx + 1, hT + 2, hw - 2, 1);
    if (S === 'long') { R(g, H, hx + 1, hT + 2, 4, 2); R(g, H, hx + 6, hT + 2, hw - 7, 1); }
    if (S === 'surfer') { R(g, H, hx + 1, hT + 1, 3, 3); R(g, H, hx + hw - 4, hT + 1, 3, 3); R(g, Hl, hx, hT + 5, 1, 6); R(g, Hl, hx + 2, hT - 2, 5, 1); if (!fdir) { R(g, H, hx - 1, hT + 4, 2, 9); R(g, H, hx + hw - 1, hT + 4, 2, 9); } }
  }
  if (S === 'bun') { ell(g, Hd, cx, hT - 3, 3.4, 3); ell(g, H, cx - .4, hT - 3.5, 2.8, 2.6); }
}
const long = s => s === 'long' || s === 'surfer';

export function charSheet(look) {
  const o = {}; for (const d of ['down', 'up', 'left', 'right']) o[d] = [0, 1, 2].map(f => drawChar(look, d, f));
  o.seat = { down: drawChar(look, 'down', 0, true), up: drawChar(look, 'up', 0, true), left: drawChar(look, 'left', 0, true), right: drawChar(look, 'right', 0, true) };
  return o;
}

// Portrait 56×56 affiché dans les dialogues.
export function drawPortrait(canvas, look, { mouth = 0, blink = 0 } = {}) {
  const L = full(look), [c, g] = mk(56, 56), sk = L.skin, sd = dk(sk, .2), sl = lt(sk, .25), H = L.hairC, Hd = dk(H, .32), Hl = lt(H, .22), T = L.top, Td = dk(T, .28);
  const wide = (L.bw - 10) * 2.2, tall = L.bodyH + L.legH - 13, cx = 28, cy = 25 - Math.max(-3, Math.min(3, tall)), fw = 11.5 + (L.bw > 11 ? 1.5 : 0), fh = 13 + (tall > 2 ? 1.2 : tall < 0 ? -1 : 0);
  const S = L.hair;
  if (S === 'surfer') { ell(g, Hd, cx, cy + 5, 16, 19); ell(g, H, cx - 13, cy + 10, 5, 13); ell(g, H, cx + 13, cy + 10, 5, 13); }
  if (S === 'long') { ell(g, Hd, cx, cy + 4, 15, 18); R(g, Hd, cx - 15, cy + 4, 30, 17); }
  if (S === 'ponytail') ell(g, Hd, cx + 14, cy + 4, 5, 12);
  // buste
  ell(g, Td, cx, 59, 20 + wide, 18); ell(g, T, cx - 1.5, 59.5, 18.5 + wide, 17); R(g, sd, cx - 5, cy + 9, 10, 9); ell(g, sd, cx, cy + 17, 6, 4); ell(g, sk, cx - 1, cy + 16, 4.5, 3);
  if (L.hood) { ell(g, Td, cx - 9, cy + 19, 5, 3); ell(g, Td, cx + 9, cy + 19, 5, 3); }
  if (L.coat) { poly(g, L.coat, [[cx - 6, cy + 17], [cx + 6, cy + 17], [cx + 3, 56], [cx - 3, 56]]); poly(g, lt(T, .5), [[cx - 7, cy + 15], [cx - 2, 50], [cx - 9, 46]]); poly(g, lt(T, .5), [[cx + 7, cy + 15], [cx + 2, 50], [cx + 9, 46]]); }
  if (L.print === 'hawaii') for (const [x, y, k] of [[-15, 47, 0], [-8, 50, 1], [12, 47, 0], [6, 51, 1], [-13, 53, 1], [16, 52, 0], [0, 52, 0]]) { const q = k ? '#ffe9a8' : '#ff6f7d'; ell(g, q, cx + x, y, 2.4, 2.4); R(g, '#fff', cx + x - 1, y - 1, 1, 1); }
  if (L.print === 'bolt') poly(g, '#ffd23f', [[cx + 1, 44], [cx - 4, 51], [cx, 51], [cx - 2, 56], [cx + 5, 49], [cx + 1, 49]]);
  if (L.print === 'broc') { ell(g, '#4f9f40', cx, 49, 5, 3.5); R(g, '#a9d67c', cx - 1, 51, 3, 5); }
  if (L.print === 'lemon') { ell(g, '#ffe03a', cx, 51, 5.5, 3.6); R(g, '#fff6b0', cx - 3, 49, 3, 1); R(g, '#5fb34a', cx + 3, 47, 3, 2); }
  if (L.apron) { R(g, L.apron, cx - 10, 47, 20, 9); R(g, L.apron, cx - 9, cy + 18, 2, 10); R(g, L.apron, cx + 7, cy + 18, 2, 10); }
  if (L.necklace) for (let i = -4; i <= 4; i++) R(g, i % 2 ? '#fff6e3' : '#ffc94a', cx + i * 2 - 1, cy + 19 - Math.round(i * i / 5), 2, 2);
  // oreilles, tête
  ell(g, sd, cx - fw, cy + 2, 3, 4); ell(g, sd, cx + fw, cy + 2, 3, 4);
  ell(g, sd, cx, cy, fw + .5, fh); ell(g, sk, cx - .8, cy - .4, fw - .3, fh - .6); if (L.bw > 11) { ell(g, sk, cx - .5, cy + 5, fw - .5, 8); }
  ell(g, mix(sk, '#ff6a5c', .22), cx - 7, cy + 5, 2.5, 1.6); ell(g, mix(sk, '#ff6a5c', .22), cx + 7, cy + 5, 2.5, 1.6);
  // barbe
  const B = L.beardC || H;
  if (L.beard === 'stubble') { const b = mix(sk, B, .3); for (let y = 5; y < 14; y++) for (let x = -12; x < 12; x++) { if ((x * x) / (fw * fw) + (y * y) / (fh * fh) > .96 || (Math.abs(x) < 7 && y < 7)) continue; R(g, b, cx + x, cy + y); if ((x * 7 + y * 5) % 4 === 0) R(g, mix(sk, B, .55), cx + x, cy + y); } }
  if (L.beard === 'full') { ell(g, B, cx, cy + 9, fw, 8); R(g, B, cx - fw, cy + 2, 3, 7); R(g, B, cx + fw - 3, cy + 2, 3, 7); ell(g, sk, cx, cy + 3.5, 7.5, 4); ell(g, lt(B, .12), cx - 4, cy + 12, 3, 2); }
  if (L.beard === 'short') { const b = mix(B, sk, .12); ell(g, b, cx, cy + 8, fw - .5, fh - 7); R(g, b, cx - fw, cy + 2, 2, 6); R(g, b, cx + fw - 2, cy + 2, 2, 6); ell(g, sk, cx - .5, cy + 3.2, 8.5, 4); ell(g, sk, cx, cy + 9, 4, 1.6); R(g, b, cx - 5, cy + 6, 10, 1); }
  if (L.beard === 'mustache') ell(g, B, cx, cy + 7, 6, 1.8);
  // yeux
  for (const s of [-1, 1]) {
    const x = cx + s * 5;
    if (blink) R(g, dk(sk, .5), x - 2, cy + 1, 4, 1);
    else { R(g, '#fff', x - 2, cy - 1, 4, 4); R(g, '#2a1a40', x - 1 + (s > 0 ? -1 : 0) + 1, cy - 1, 2, 4); if (L.eye) { R(g, L.eye, x - 1, cy - 1, 3, 4); R(g, '#1a1230', x, cy, 1, 2); } R(g, '#fff', x, cy - 1, 1, 1); R(g, dk(sk, .45), x - 2, cy - 2, 4, 1); }
    const by = cy - 5 + (L.brow ? 1 : 0), th = L.brow ? 2 : 1; if (S !== 'bald' || L.beard) { R(g, S === 'bald' ? B : Hd, x - 3, by + (L.brow && s < 0 ? 0 : 0), 6, th); }
  }
  R(g, sd, cx - 1, cy + 3, 3, 1); R(g, sd, cx + 1, cy + 1, 1, 2); R(g, sl, cx - 1, cy + 1, 1, 1);
  if (mouth) { ell(g, '#5a1f33', cx, cy + 8.5, 3.6, 2.2); R(g, '#fff', cx - 2, cy + 7, 4, 1); } else { R(g, dk(sk, .5), cx - 3, cy + 8, 6, 1); R(g, dk(sk, .5), cx + 3, cy + 7, 1, 1); }
  // coiffures
  const cap = (dy, h) => { g.save(); g.beginPath(); g.rect(0, 0, 56, cy - 5 + h); g.clip(); ell(g, H, cx, cy - 1 + dy, fw + 1.8, fh + 1.5); g.restore(); };
  if (S === 'bald') { ell(g, lt(sk, .55), cx - 4, cy - 9, 3.5, 1.8); }
  if (S === 'short') { cap(-1, 0); poly(g, H, [[cx - 12, cy - 8], [cx - 12, cy + 1], [cx - 10, cy + 1], [cx - 9, cy - 5], [cx + 2, cy - 4], [cx + 6, cy - 6], [cx + 10, cy - 5], [cx + 10, cy + 1], [cx + 13, cy + 1], [cx + 13, cy - 8]]); ell(g, Hl, cx - 4, cy - 12, 5, 1.5); }
  if (S === 'crop') { cap(-1.5, -1); for (let i = -10; i < 11; i += 4) poly(g, H, [[cx + i, cy - 7], [cx + i + 5, cy - 7], [cx + i + 1, cy - 3.6]]); R(g, H, cx - 13, cy - 7, 3, 7); R(g, H, cx + 11, cy - 7, 2, 7); ell(g, Hl, cx - 4, cy - 12.5, 5, 1.5); }
  if (S === 'buzz') { const b = mix(H, sk, .25); g.save(); g.beginPath(); g.rect(0, 0, 56, cy - 6); g.clip(); ell(g, b, cx, cy, fw + .8, fh + .6); g.restore(); }
  if (S === 'side') { cap(-1.5, 0); poly(g, H, [[cx - 13, cy - 9], [cx - 13, cy + 2], [cx - 10, cy + 1], [cx - 8, cy - 4], [cx + 7, cy - 6], [cx + 11, cy - 3], [cx + 13, cy - 8]]); ell(g, Hl, cx + 1, cy - 12, 6, 1.5); }
  if (S === 'bun' || S === 'ponytail') { if (S === 'bun') { ell(g, Hd, cx, cy - 16, 6.5, 5.5); ell(g, H, cx - 1, cy - 17, 5.5, 4.5); } cap(-1, 0); poly(g, H, [[cx - 12, cy - 7], [cx - 12, cy + 2], [cx - 9, cy - 4], [cx, cy - 7], [cx + 9, cy - 4], [cx + 12, cy + 2], [cx + 13, cy - 7]]); ell(g, Hl, cx - 3, cy - 11, 5, 1.4); }
  if (S === 'long') { cap(-1.5, 0); poly(g, H, [[cx - 14, cy - 9], [cx - 15, cy + 20], [cx - 10, cy + 20], [cx - 10, cy], [cx - 2, cy - 8], [cx + 10, cy], [cx + 10, cy + 20], [cx + 15, cy + 20], [cx + 14, cy - 9]]); ell(g, Hl, cx - 4, cy - 11, 5, 1.6); }
  if (S === 'surfer') { cap(-2.5, 0); poly(g, H, [[cx - 14, cy - 10], [cx - 16, cy + 16], [cx - 9, cy + 13], [cx - 10, cy + 2], [cx - 5, cy - 3], [cx, cy - 9], [cx + 6, cy - 4], [cx + 11, cy + 2], [cx + 10, cy + 14], [cx + 16, cy + 17], [cx + 14, cy - 10]]); for (const [x, y] of [[-13, -2], [-12, 5], [12, 0], [12, 7]]) R(g, Hl, cx + x, cy + y, 1, 6); ell(g, Hl, cx - 5, cy - 13, 6, 1.6); }
  if (S === 'beanie') { const b = '#c9503f'; g.save(); g.beginPath(); g.rect(0, 0, 56, cy - 5); g.clip(); ell(g, b, cx, cy - 3, fw + 2, fh + 2); g.restore(); R(g, dk(b, .2), cx - 13, cy - 7, 27, 4); for (let i = -12; i < 13; i += 3) R(g, dk(b, .4), cx + i, cy - 7, 1, 4); R(g, H, cx - 13, cy - 3, 2, 6); R(g, H, cx + 11, cy - 3, 2, 6); }
  if (S === 'curly' || S === 'broccoli') { const b = S === 'broccoli' ? [[-12, -5, 6], [-9, -12, 7], [0, -16, 8], [9, -12, 7], [12, -5, 6], [-4, -9, 5], [5, -9, 5]] : [[-11, -4, 4.5], [-8, -10, 5.5], [0, -12, 6], [8, -10, 5.5], [11, -4, 4.5], [-3, -7, 3.5], [4, -7, 3.5]]; for (const [x, y, r] of b) ell(g, Hd, cx + x, cy + y + 1, r, r); for (const [x, y, r] of b) ell(g, H, cx + x - .8, cy + y, r - 1, r - 1); for (const [x, y, r] of b) { ell(g, Hl, cx + x - r * .35, cy + y - r * .4, r * .3, r * .25); } }
  if (L.headShades) { for (const s of [-1, 1]) { ell(g, '#15101f', cx + s * 6, cy - 10, 5, 3.2); R(g, '#ff8a5c', cx + s * 6 - 2, cy - 12, 4, 1); } R(g, '#15101f', cx - 2, cy - 11, 4, 1); }
  if (L.glasses) for (const s of [-1, 1]) { const x = cx + s * 5; for (const [a, b, w, h] of [[-4, -3, 8, 1], [-4, 4, 8, 1], [-4, -3, 1, 8], [3, -3, 1, 8]]) R(g, '#1d1230', x + a, cy + b, w, h); R(g, '#1d1230', cx - 1, cy, 2, 1); }
  if (L.shades) { for (const s of [-1, 1]) { ell(g, '#15101f', cx + s * 5.5, cy + 1, 5, 3.6); R(g, '#8a6cff', cx + s * 5.5 - 2, cy - 1, 3, 1); } R(g, '#15101f', cx - 12, cy - 1, 24, 1); }
  if (L.phones) { const p = L.phones; for (let a = 0; a < 40; a++) { const t = Math.PI * (1 + a / 39); R(g, p, cx + Math.cos(t) * (fw + 3) - 1, cy + Math.sin(t) * (fh + 5) - 1, 3, 3); } for (const s of [-1, 1]) { ell(g, p, cx + s * (fw + 2), cy + 2, 4, 6); ell(g, lt(p, .4), cx + s * (fw + 2) - 1, cy + 1, 1.6, 3); } }
  outline(c);
  const o = canvas.getContext('2d'); o.imageSmoothingEnabled = false;
  const bg = L.bg || '#5a35a0'; o.fillStyle = bg; o.fillRect(0, 0, 56, 56); o.fillStyle = lt(bg, .13); for (let i = -56; i < 56; i += 12) for (let y = 0; y < 56; y++) o.fillRect(i + y, y, 5, 1); o.drawImage(c, 0, 0);
}
