import { T, W, H, buildMap, isOut } from './map.js';
import { mk, R, ell, dk, lt, rng, outline } from './px.js';
import { charSheet, randomLook, CW, FEET } from './people.js';
import { F, WALLDECO } from './furniture.js';
import { HEROS } from '../data/personnages.js';
import { COLLEGUES, SOUPIRS } from '../data/collegues.js';
import { audio } from '../core/audio.js';

const $ = s => document.querySelector(s);
const cv = $('#game'), ctx = cv.getContext('2d'), bubblesEl = $('#bubbles'), hint = $('#hint'), zoneEl = $('#zone'), mini = $('#minimap');
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const START = { x: 5 * T, y: 47.4 * T, dir: 'up' };
const map = buildMap();
const solids = [], sprites = [], npcs = [], actors = [], gates = [];
export const player = { ...START, frame: 0, walkT: 0, sheet: charSheet({ skin: '#f0b98d', hair: 'side', hairC: '#6b3f26', top: '#a238ff', hood: true, pants: '#2b3558', shoes: '#fff6e3' }) };
const cam = { x: 0, y: 0 }; let sw = 320, sh = 180, css = 3, time = 0, mode = 'title', getFlags = () => ({}), curZone = null, target = null, emotes = [];
export const keys = new Set();

/* ───────── Rendu du sol et des murs (une seule fois) ───────── */
const [ground, G] = mk(W * T, H * T);
function paintGround() {
  const { wall, floor } = map, r = rng(42);
  const FL = {
    wood(x, y) { const c = '#d3a06b'; R(G, c, x, y, T, T); for (let i = 0; i < 4; i++) { const k = ((x / T * 7 + i * 5 + (y / T) * 3) % 4); R(G, k < 1 ? '#c99460' : k < 2 ? '#d9a974' : c, x, y + i * 4, T, 4); R(G, '#b98452', x, y + i * 4 + 3, T, 1); R(G, '#b98452', x + ((x / T * 5 + i * 7 + y) % 16), y + i * 4, 1, 3); } },
    check(x, y) { R(G, '#f1e7d3', x, y, T, T); R(G, '#e3b9a0', x, y, 8, 8); R(G, '#e3b9a0', x + 8, y + 8, 8, 8); },
    wc(x, y) { R(G, '#cfe5ee', x, y, T, T); for (let i = 0; i < T; i += 8) { R(G, '#a5c4d4', x + i, y, 1, T); R(G, '#a5c4d4', x, y + i, T, 1); } if (r() < .3) R(G, '#e9f6fb', x + 2, y + 2, 5, 5); },
    violet(x, y) { R(G, '#6e58a8', x, y, T, T); for (let i = 0; i < 7; i++) R(G, r() < .5 ? '#7762b3' : '#644f9c', x + r() * 15, y + r() * 15, 2, 1); if ((x / T + y / T) % 4 === 0) R(G, '#836fc0', x + 7, y + 7, 2, 2); },
    green(x, y) { R(G, '#6fa37a', x, y, T, T); for (let i = 0; i < 7; i++) R(G, r() < .5 ? '#7bb086' : '#63956e', x + r() * 15, y + r() * 15, 1, 2); },
    sand(x, y) { R(G, '#efd59a', x, y, T, T); for (let i = 0; i < 6; i++) R(G, r() < .5 ? '#f7e3b2' : '#e0c182', x + r() * 15, y + r() * 15, 2, 1); },
    studio(x, y) { R(G, '#4a3350', x, y, T, T); const a = (x / T + y / T) % 2; R(G, a ? '#543b5b' : '#452f4b', x, y, T, T); R(G, '#6d4f75', x + 3, y + 7, 10, 1); R(G, '#6d4f75', x + 7, y + 3, 1, 10); },
    grass(x, y) { R(G, '#5d9c56', x, y, T, T); for (let i = 0; i < 8; i++) R(G, r() < .5 ? '#6bab62' : '#518c4b', x + r() * 15, y + r() * 14, 1, 2); if (r() < .12) { const c = ['#fff6e3', '#ffc94a', '#ff8fb4'][r() * 3 | 0], a = x + 3 + r() * 9 | 0, b = y + 3 + r() * 9 | 0; R(G, c, a - 1, b, 3, 1); R(G, c, a, b - 1, 1, 3); } },
    path(x, y) { R(G, '#cdbfae', x, y, T, T); R(G, '#b9a996', x, y + 7, T, 1); R(G, '#b9a996', x, y + 15, T, 1); R(G, '#b9a996', x + (y / T % 2 ? 4 : 11), y, 1, 7); R(G, '#b9a996', x + (y / T % 2 ? 12 : 3), y + 8, 1, 7); },
    street(x, y) { R(G, '#8b879c', x, y, T, T); R(G, '#7a768c', x, y + 15, T, 1); R(G, '#7a768c', x + 15, y, 1, T); if (r() < .2) R(G, '#9793a8', x + r() * 12, y + r() * 12, 3, 1); },
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!wall[y][x]) FL[floor[y][x]](x * T, y * T);
  const isW = (x, y) => y < 0 || (y < H && x >= 0 && x < W && wall[y][x]);
  const base = (x, y) => { for (let k = 1; k < 4; k++) if (!isW(x, y + k)) return floor[Math.min(H - 1, y + k)][x]; return 'wood'; };
  // ombres portées au sol
  G.fillStyle = 'rgba(38,16,60,.26)';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!isW(x, y)) { if (isW(x, y - 1)) G.fillRect(x * T, y * T, T, 5); if (isW(x - 1, y)) G.fillRect(x * T, y * T, 4, T); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!wall[y][x]) continue; const X = x * T, Y = y * T, d1 = !isW(x, y + 1), d2 = !d1 && !isW(x, y + 2);
    if (d1 || d2) { // face du mur
      const f = base(x, y), out = isOut(f);
      if (out) { R(G, '#e8d8bf', X, Y, T, T); for (let i = 0; i < 4; i++) { R(G, '#d3bf9f', X, Y + i * 4 + 3, T, 1); R(G, '#d3bf9f', X + ((i % 2) * 8 + 3), Y + i * 4, 1, 3); } if (d1) { R(G, '#a08b86', X, Y + 11, T, 5); R(G, '#bba69c', X, Y + 11, T, 1); } }
      else {
        const c = { check: '#f5c9a8', wc: '#e4f1f6', violet: '#c9b4ef', green: '#cfe6c8', sand: '#a9dfe0', studio: '#6a4a78' }[f] || '#f3e4d3';
        R(G, c, X, Y, T, T); if (f === 'wc') for (let i = 0; i < T; i += 8) { R(G, '#b9d5e2', X + i, Y, 1, T); R(G, '#b9d5e2', X, Y + i, T, 1); }
        if (d2) R(G, lt(c, .35), X, Y, T, 2); if (d1) { R(G, dk(c, .1), X, Y + 9, T, 7); R(G, dk(c, .34), X, Y + 12, T, 4); R(G, dk(c, .2), X, Y + 12, T, 1); }
      }
      if (!isW(x + 1, y)) R(G, 'rgba(38,16,60,.3)', X + 14, Y, 2, T); if (!isW(x - 1, y)) R(G, 'rgba(255,255,255,.35)', X, Y, 1, T);
    } else { // dessus du mur
      const c = '#3a2758'; R(G, c, X, Y, T, T);
      const n = isW(x, y - 1), e = isW(x + 1, y), w = isW(x - 1, y), s = isW(x, y + 1) && isW(x, y + 3) || isW(x, y + 3);
      const hi = '#6a4c97', lo = '#251640'; if (!n) R(G, hi, X, Y, T, 2); if (!w) R(G, hi, X, Y, 2, T); if (!e) R(G, lo, X + 14, Y, 2, T); if (!isW(x, y + 3)) R(G, hi, X, Y + 14, T, 2);
    }
  }
  // façades : fenêtres côté cour et côté rue
  const fw = (x, y) => { R(G, '#a08b86', x, y + 3, 20, 20); R(G, '#fff6e3', x + 1, y + 4, 18, 18); R(G, '#4b4a86', x + 2, y + 5, 16, 16); R(G, '#ffd98a', x + 2, y + 5, 16, 6); R(G, '#6f6fb0', x + 3, y + 12, 5, 7); R(G, '#fff6e3', x + 9, y + 5, 2, 16); R(G, '#c9b9a0', x - 1, y + 22, 22, 2); };
  for (let x = 18; x < 34; x += 3) fw(x * T, 15 * T); for (const a of [2, 36]) for (let x = a; x < a + 13; x += 3) fw(x * T, 50 * T);
  for (const d of map.decos) WALLDECO[d.t](G, Math.round(d.x * T), d.y * T, ...d.a);
  // lumière du jour sous les fenêtres
  G.save(); for (const d of map.decos) if (d.t === 'window') for (let i = 0; i < 3; i++) { G.fillStyle = `rgba(255,240,190,${.17 - i * .04})`; const x = d.x * T, w = (d.a[0] || 40), y = 3 * T; G.beginPath(); G.moveTo(x, y); G.lineTo(x + w, y); G.lineTo(x + w + 18 + i * 5, y + 34 + i * 9); G.lineTo(x + 18 + i * 5, y + 34 + i * 9); G.fill(); } G.restore();
  // tapis du lounge
  G.fillStyle = '#ff8a5c'; G.fillRect(31.5 * T, 9.4 * T, 0, 0);
}

/* ───────── Peuplement ───────── */
const solid = (x, y, w, h, ref) => { const s = { x, y, w, h, ref }; solids.push(s); return s; };
function populate() {
  for (const o of map.objs) {
    const img = F[o.t](o.v), bx = o.x * T, by = (o.y + o.h) * T, w = o.w * T;
    sprites.push({ img, x: Math.round(bx + w / 2 - img.width / 2), y: Math.round(by - img.height + 1), z: o.flat ? -1 : by - 1, steam: o.steam });
    if (!o.flat) solid(bx + (o.t === 'tree' ? 9 : 1), by - o.h * T + 3, w - (o.t === 'tree' ? 18 : 2), o.h * T - 4, o);
    if (o.look) actors.push({ kind: 'obj', o, x: bx + w / 2, y: by - o.h * 8, w, h: o.h * T, say: o.look });
  }
  const chU = F.chairUp(), chD = F.chairDown(); let ci = 0;
  const pools = {}, used = {}; for (const c of COLLEGUES) if (c.x === undefined) (pools[c.team] ||= []).push(c);
  for (const s of map.seats) {
    const x = s.x * T, up = s.dir === 'up', y = s.dir === 'down' ? s.y * T + 2 : up ? s.y * T + 13 : s.y * T + 8;
    if (s.dir === 'down') sprites.push({ img: chD, x: x - 8, y: y - 23, z: y - .6 }); if (up) sprites.push({ img: chU, x: x - 8, y: y - 15, z: y + .6 });
    solid(x - 6, up ? y - 9 : y - 9, 12, 9);
    if (!s.on) continue;
    const team = map.zones.find(z => s.x >= z.x0 && s.x <= z.x1 + 1 && s.y >= z.y0 && s.y < z.y1 + 1).team, P = pools[team]; used[team] = (used[team] || 0) + 1; const d = P[(used[team] - 1) % P.length], look = d.look || randomLook(ci + 3); ci++;
    npcs.push({ kind: 'npc', d, name: d.name, look, lines: d.lines, i: 0, x, y, dir: s.dir, home: s.dir, seat: true, sheet: charSheet(look) });
  }
  for (const t in used) if (used[t] !== pools[t].length) console.info(`Équipe ${t} : ${used[t]} places pour ${pools[t].length} collègues.`);
  for (const d of COLLEGUES.filter(c => c.x !== undefined)) { const look = d.look || randomLook(d.name.length); npcs.push({ kind: 'npc', d, name: d.name, look, lines: d.lines, i: 0, x: d.x * T, y: d.y * T, dir: d.dir, home: d.dir, walk: d.walk, x0: d.x * T, sheet: charSheet(look), t: 0 }); }
  for (const h of HEROS) npcs.push({ kind: 'hero', h, name: h.name, look: h.look, x: h.x * T, y: h.y * T, dir: h.dir, home: h.dir, sheet: charSheet(h.look) });
  for (const n of npcs) { if (!n.seat) n.solid = solid(n.x - 6, n.y - 8, 12, 8, n); actors.push(n); }
  for (const g of map.gates) { const o = { kind: 'gate', id: g.id, g, open: 0, x: (g.x + g.w / 2) * T, y: (g.y + g.h / 2) * T, w: g.w * T, h: g.h * T }; o.solid = solid(g.x * T, g.y * T + (g.dir === 'h' ? 12 : 0), o.w, o.h - (g.dir === 'h' ? 14 : 0)); gates.push(o); actors.push(o); }
}
const blocked = (x, y) => {
  const l = x - 5, r = x + 5, t = y - 7, b = y;
  for (const [a, c] of [[l, t], [r - .01, t], [l, b - .01], [r - .01, b - .01]]) { const tx = Math.floor(a / T), ty = Math.floor(c / T); if (tx < 0 || ty < 0 || tx >= W || ty >= H || map.wall[ty][tx]) return true; }
  for (const s of solids) if (!s.off && r > s.x && l < s.x + s.w && b > s.y && t < s.y + s.h) return true;
  return false;
};

/* ───────── Mise à jour ───────── */
let stepD = 0;
export let frozen = false; export const freeze = v => { frozen = v; if (v) keys.clear(); };
function update(dt) {
  time += dt; const F0 = getFlags();
  for (const g of gates) { const w = F0[g.id] ? 1 : 0; if (w && g.open === 0 && mode === 'play') g.t0 = 1; g.open += Math.sign(w - g.open) * Math.min(Math.abs(w - g.open), dt * 1.6); g.solid.off = g.open > .6; }
  for (const n of npcs) {
    const near = Math.hypot(n.x - player.x, n.y - player.y);
    if (n.walk && !frozen) {
      n.t -= dt; if (n.t < 0) { n.t = 1.2 + Math.random() * 2.5; n.go = Math.random() < .7 ? (n.x > n.x0 + n.walk * 8 ? -1 : n.x < n.x0 - n.walk * 8 ? 1 : Math.random() < .5 ? -1 : 1) : 0; }
      n.moving = false;
      if (n.go && near > 26) { const nx = n.x + n.go * 26 * dt; n.solid.off = true; if (!blocked(nx, n.y) && Math.abs(nx - n.x0) < n.walk * 16) { n.x = nx; n.dir = n.go > 0 ? 'right' : 'left'; n.moving = true; n.wt = (n.wt || 0) + dt * 6; } else n.go = 0; n.solid.off = false; n.solid.x = n.x - 6; }
    } else n.moving = false;
    if (n.kind === 'hero' && !frozen && near < 60 && mode === 'play') {
      n.dir = Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x > n.x ? 'right' : 'left') : (player.y > n.y ? 'down' : 'up');
      if (!n.seen) { n.seen = true; if (!F0[n.h.id]) { emote(n, '!'); audio.alert(); } }
    } else if (!frozen && near > 80 && !n.walk) n.dir = n.home;
  }
  if (mode === 'play' && !frozen) {
    let dx = 0, dy = 0; const k = (...c) => c.some(a => keys.has(a));
    if (k('ArrowLeft', 'KeyA')) dx--; if (k('ArrowRight', 'KeyD')) dx++; if (k('ArrowUp', 'KeyW')) dy--; if (k('ArrowDown', 'KeyS')) dy++;
    const run = k('ShiftLeft', 'ShiftRight'), sp = (run ? 150 : 86) * dt; player.moving = false;
    if (dx || dy) {
      const pd = DIRS[player.dir]; if (!(pd[0] && pd[0] === dx) && !(pd[1] && pd[1] === dy)) player.dir = dy ? (dy > 0 ? 'down' : 'up') : dx > 0 ? 'right' : 'left';
      const n = dx && dy ? .7071 : 1, ox = player.x, oy = player.y;
      if (dx) { if (!blocked(player.x + dx * sp * n, player.y)) player.x += dx * sp * n; else if (!dy) slide('y', dx * sp, 0); }
      if (dy) { if (!blocked(player.x, player.y + dy * sp * n)) player.y += dy * sp * n; else if (!dx) slide('x', 0, dy * sp); }
      const m = Math.hypot(player.x - ox, player.y - oy); player.moving = m > .05; player.walkT += dt * (run ? 13 : 8); stepD += m; if (stepD > 22) { stepD = 0; audio.step(); }
    }
    target = findTarget(); const z = map.zones.find(z => player.x >= z.x0 * T && player.x < (z.x1 + 1) * T && player.y >= z.y0 * T && player.y < (z.y1 + 1) * T);
    if (z && z !== curZone) { curZone = z; zoneEl.replaceChildren(z.name); const s = document.createElement('small'); s.textContent = z.sub; zoneEl.append(s); zoneEl.classList.add('on'); clearTimeout(zoneEl.t); zoneEl.t = setTimeout(() => zoneEl.classList.remove('on'), 2000); }
    sighs(dt);
  } else { player.moving = false; if (frozen) target = null; }
  const label = target && mode === 'play' && !frozen ? (target.kind === 'obj' ? 'Regarder' : target.kind === 'gate' ? 'Ouvrir' : `Parler à ${target.name}`) : '';
  hint.classList.toggle('on', !!label); if (label && hint.dataset.l !== label) { hint.dataset.l = label; hint.innerHTML = '<kbd>Espace</kbd> '; hint.append(label); }
  // caméra
  let tx, ty; if (mode === 'title') { const a = (time * .025) % 1, P = [[8, 44], [8, 8], [25, 8], [43, 8], [43, 44]], q = (a < .5 ? a * 2 : 2 - a * 2) * 4, i = Math.min(3, q | 0), f = q - i; tx = (P[i][0] + (P[i + 1][0] - P[i][0]) * f) * T; ty = (P[i][1] + (P[i + 1][1] - P[i][1]) * f) * T; cam.x = tx - sw / 2; cam.y = ty - sh / 2; }
  else { tx = player.x - sw / 2; ty = player.y - 12 - sh / 2; const s = 1 - Math.exp(-dt * 9); cam.x += (tx - cam.x) * s; cam.y += (ty - cam.y) * s; }
  cam.x = Math.max(0, Math.min(W * T - sw, cam.x)); cam.y = Math.max(0, Math.min(H * T - sh, cam.y));
}
// Aide à passer les coins : on glisse si l'espace est libre juste à côté
function slide(axis, vx, vy) { for (const o of [4, -4, 7, -7]) { const x = player.x + (axis === 'x' ? o : vx), y = player.y + (axis === 'y' ? o : vy); if (!blocked(x, y) && !blocked(player.x + (axis === 'x' ? Math.sign(o) : 0), player.y + (axis === 'y' ? Math.sign(o) : 0))) { player[axis] += Math.sign(o) * .9; return; } } }
function findTarget() {
  const [dx, dy] = DIRS[player.dir], px = player.x + dx * 13, py = player.y - 4 + dy * 13; let best = null, bd = 1e9;
  for (const a of actors) {
    if (a.kind === 'gate' && a.open > .5) continue; let d;
    if (a.kind === 'npc' || a.kind === 'hero') { const ax = a.x - player.x, ay = a.y - player.y, along = ax * dx + ay * dy; d = Math.hypot(a.x - px, a.y - 4 - py); if (along < 0 || d > (a.kind === 'hero' ? 24 : 20)) continue; d -= 12; if (a.kind === 'hero') d -= 10; }
    else { const cx = Math.max(a.x - a.w / 2, Math.min(px, a.x + a.w / 2)), cy = Math.max(a.y - a.h / 2, Math.min(py, a.y + a.h / 2)); d = Math.hypot(px - cx, py - cy); if (d > 6) continue; }
    if (d < bd) { bd = d; best = a; }
  }
  return best;
}
export const playerLow = () => (player.y - cam.y) / sh > .66;
export const getTarget = () => target;
export function facePlayer(n) { if (n.kind === 'npc' || n.kind === 'hero') n.dir = Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x > n.x ? 'right' : 'left') : (player.y > n.y ? 'down' : 'up'); }
export const gateOwner = id => HEROS.find(h => h.id === id);

/* ───────── Bulles ───────── */
let sighT = 1.5, lastSigh = 0;
function bubble(n, text, dur, big) { const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text; if (big) el.style.cssText = 'font:700 30px var(--p2);color:#d8203f;padding:8px 10px'; bubblesEl.append(el); emotes.push({ n, el, t: dur }); }
const emote = (n, t) => bubble(n, t, 1.1, true);
function sighs(dt) { sighT -= dt; if (sighT > 0) return; sighT = 1.6 + Math.random() * 2.2; const c = npcs.filter(n => n.kind === 'npc' && Math.hypot(n.x - player.x, n.y - player.y) < 105 && !emotes.some(e => e.n === n)); if (!c.length || emotes.length > 1) return; let i; do i = Math.random() * SOUPIRS.length | 0; while (i === lastSigh); lastSigh = i; bubble(c[Math.random() * c.length | 0], SOUPIRS[i], 2.4); }
function placeBubbles(dt) { emotes = emotes.filter(e => { e.t -= dt; if (e.t < 0 || (frozen && !e.el.style.color)) { e.el.remove(); return false; } const h = e.n.seat ? 28 : 30 + ((e.n.look.legH || 5) - 5) + ((e.n.look.bodyH || 8) - 8); e.el.style.transform = `translate(calc(${((e.n.x - cam.x) * css).toFixed(1)}px - 50%), calc(${((e.n.y - h - 5 - cam.y) * css).toFixed(1)}px - 100%))`; return true; }); }

/* ───────── Dessin ───────── */
const FR = [0, 1, 0, 2];
function drawGate(g) {
  const o = g.open, e = 1 - (1 - o) ** 3, x = g.g.x * T - cam.x | 0, y = g.g.y * T - cam.y | 0, led = getFlags()[g.id] ? '#6dff9e' : '#ff4f5f';
  if (g.g.dir === 'h') {
    const pw = 14, s = e * 13 | 0;
    for (const k of [0, 1]) { const px = k ? x + 17 + s : x + 1 - s, vis = pw - s; if (vis > 0) { const X = k ? px : x + 1; ctx.fillStyle = 'rgba(150,215,255,.55)'; ctx.fillRect(X, y + 14, vis, 32); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(X + 2, y + 17, Math.min(3, vis - 2), 14); ctx.fillStyle = '#e9e2d0'; ctx.fillRect(X, y + 13, vis, 2); ctx.fillRect(X, y + 44, vis, 2); } }
    ctx.fillStyle = '#1a0f2c'; ctx.fillRect(x - 1, y + 9, 3, 39); ctx.fillRect(x + 30, y + 9, 3, 39); ctx.fillRect(x, y + 6, 32, 7); ctx.fillStyle = led; ctx.fillRect(x + 11, y + 8, 10, 3); ctx.fillRect(x + 30, y + 30, 2, 3);
  } else {
    const h = Math.round(34 * (1 - e)); ctx.fillStyle = 'rgba(150,215,255,.65)'; ctx.fillRect(x + 5, y - 2, 6, h); ctx.fillStyle = '#fff'; ctx.fillRect(x + 6, y, 1, Math.max(0, h - 4)); ctx.fillStyle = '#1a0f2c'; ctx.fillRect(x + 4, y - 6, 8, 4); ctx.fillStyle = led; ctx.fillRect(x + 6, y - 5, 4, 2);
  }
}
function draw() {
  ctx.fillStyle = '#140b22'; ctx.fillRect(0, 0, sw, sh);
  const cx = Math.round(cam.x), cy = Math.round(cam.y); cam.x = Math.round(cam.x * 100) / 100; ctx.drawImage(ground, -cx, -cy);
  const L = [], inV = (x, y, w, h) => x + w > cx && x < cx + sw && y + h > cy && y < cy + sh;
  for (const s of sprites) if (inV(s.x, s.y - 12, s.img.width, s.img.height + 12)) L.push([s.z, 0, s]);
  for (const n of npcs) if (inV(n.x - 14, n.y - 44, 28, 48)) L.push([n.y, 1, n]);
  for (const g of gates) L.push([(g.g.y + g.g.h) * T - 1, 2, g]);
  if (mode === 'play') L.push([player.y, 3, player]);
  L.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of L) {
    if (k === 0) { ctx.drawImage(o.img, o.x - cx, o.y - cy); if (o.steam) for (let i = 0; i < 3; i++) { const a = (time * .7 + i / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${.7 * (1 - a)})`; ctx.fillRect(o.x + 8 + Math.round(Math.sin(a * 7 + i) * 2) - cx, o.y - 1 - a * 10 - cy | 0, 2, 2); } continue; }
    if (k === 2) { drawGate(o); continue; }
    const x = Math.round(o.x) - cx, y = Math.round(o.y) - cy;
    if (!o.seat) { ctx.fillStyle = 'rgba(30,12,50,.3)'; ctx.fillRect(x - 6, y - 2, 12, 3); ctx.fillRect(x - 4, y - 3, 8, 5); }
    const img = o.seat ? o.sheet.seat[o.dir] : o.sheet[o.dir][o.moving ? FR[Math.floor(k === 3 ? o.walkT : o.wt) % 4] : 0];
    const br = !o.moving && Math.sin(time * 2.6 + o.x) > .55 ? 1 : 0;
    if (br) { ctx.drawImage(img, 0, 0, CW, FEET - 6, x - CW / 2, y - FEET + 1, CW, FEET - 6); ctx.drawImage(img, 0, FEET - 6, CW, 10, x - CW / 2, y - 6, CW, 10); } else ctx.drawImage(img, x - CW / 2, y - FEET);
    // repère sur le prochain personnage clé
    if (k === 1 && o.kind === 'hero' && o.h.id === next?.id && mode === 'play' && !frozen) { const b = Math.round(Math.abs(Math.sin(time * 4)) * 3), t = y - 37 - ((o.look.legH || 5) + (o.look.bodyH || 8) - 13) - b; for (const [c, e] of [['#1a0f2c', 1], ['#ffc94a', 0]]) { ctx.fillStyle = c; for (let i = 0; i < 4; i++) ctx.fillRect(x - 4 + i - e, t + i - e, 8 - i * 2 + e * 2, 1 + e * 2); } }
  }
}
let next = null; export const setNext = h => { next = h; };
const [miniBase, MG] = mk(W, H);
function paintMini() { const C = { wood: '#d3a06b', check: '#f1d3b8', wc: '#cfe5ee', violet: '#8f78cc', green: '#7db889', sand: '#efd59a', studio: '#8a5f95' }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) R(MG, map.wall[y][x] ? '#fff6e3' : C[map.floor[y][x]] || '#2a1a44', x, y); for (const s of solids) if (s.ref?.t) R(MG, 'rgba(50,25,80,.35)', s.x / T, s.y / T, Math.max(1, s.w / T), Math.max(1, s.h / T)); mini.width = W * 3; mini.height = H * 3; }
function drawMini() { const m = mini.getContext('2d'); m.imageSmoothingEnabled = false; m.drawImage(miniBase, 0, 0, W * 3, H * 3); const f = getFlags(); for (const h of HEROS) { const on = h.id === next?.id; if (on && time % .7 > .45) continue; m.fillStyle = '#1a0f2c'; m.fillRect(h.x * 3 - 5, h.y * 3 - 7, 10, 10); m.fillStyle = f[h.id] ? '#6dff9e' : on ? '#ffc94a' : '#ff5fa2'; m.fillRect(h.x * 3 - 3, h.y * 3 - 5, 6, 6); } m.fillStyle = '#1a0f2c'; m.fillRect(player.x / T * 3 - 5, player.y / T * 3 - 7, 10, 10); m.fillStyle = '#a238ff'; m.fillRect(player.x / T * 3 - 4, player.y / T * 3 - 6, 8, 8); m.fillStyle = '#fff'; m.fillRect(player.x / T * 3 - 2, player.y / T * 3 - 4, 4, 4); }

function resize() { const d = window.devicePixelRatio || 1, w = innerWidth * d, h = innerHeight * d, s = Math.max(1, Math.round(Math.min(w / 380, h / 220))); sw = Math.ceil(w / s); sh = Math.ceil(h / s); css = s / d; cv.width = sw; cv.height = sh; cv.style.width = sw * css + 'px'; cv.style.height = sh * css + 'px'; ctx.imageSmoothingEnabled = false; }

let raf = 0, last = 0, mt = 0;
function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; update(dt); draw(); placeBubbles(dt); if ((mt -= dt) < 0 && mode === 'play') { mt = .1; drawMini(); } }
export const world = {
  init(flags) { getFlags = flags; paintGround(); populate(); paintMini(); addEventListener('resize', resize); resize(); for (const g of gates) g.open = flags()[g.id] ? 1 : 0; this.resume(); },
  setMode(m, pos) { mode = m; if (m === 'play') { Object.assign(player, START, pos || {}); if (blocked(player.x, player.y) || !map.zones.some(z => player.x >= z.x0 * T && player.x < (z.x1 + 1) * T && player.y >= z.y0 * T && player.y < (z.y1 + 1) * T)) Object.assign(player, START); cam.x = player.x - sw / 2; cam.y = player.y - sh / 2; curZone = null; for (const g of gates) g.open = getFlags()[g.id] ? 1 : 0; for (const n of npcs) n.seen = false; } },
  resume() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } },
  pause() { cancelAnimationFrame(raf); raf = 0; keys.clear(); },
  step(s) { update(s); draw(); }, npcs, solids, map, blocked,
};
