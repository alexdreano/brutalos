// « Toilet Hero » : le concert de Florent. Règles, galères de scène, interface.
import { audio } from '../core/audio.js';
import { Band, chart, SECTIONS, STEP, STEPS, DUR, BPM } from './toilet-song.js';
import { Stage, LANE, KEYS } from './toilet-draw.js';

/* ── Réglages faciles à retoucher ── */
const LEVEL = { app: 1.55, miss: 3.2, gain: 1.2, inc: ['corde', 'ampli', 'pile', 'corde'], mult: 1.5 }; // vitesse, sévérité, pannes
const CODES = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
const MASH = 20;                                     // appuis pour changer une corde
const JACK = { vit: 360, tol: 15, aide: 36, fond: 60 }; // câble de l'ampli : vitesse (px/s), tolérance, zone où la prise guide la fiche, profondeur du clic
const BATT = { vit: 330, tour: 210, pos: 24, ang: 13 }; // pile : vitesse (px/s), rotation (°/s), tolérances de position et d'angle
const fmt = n => Math.round(n).toLocaleString('fr-FR'), E = (c, h = '', t = 'div') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; }, shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

export function start(root, { best = 0, done }) {
  const ui = E('toilet', `<canvas></canvas>
    <div class="th-score"><b>0</b><span class="mul">×1</span><i class="combo"></i></div>
    <div class="th-crowd"><span>Public</span><div><em></em></div></div>
    <div class="th-song"><span></span><i><em></em></i></div>
    <div class="th-judge"></div><div class="th-side"></div><div class="th-mid"></div><div class="th-panel"></div>`); root.append(ui);
  const $ = s => ui.querySelector(s), stage = new Stage($('canvas')), sEl = $('.th-score b'), mEl = $('.mul'), cEl = $('.combo'), hEl = $('.th-crowd em'), pEl = $('.th-song em'), secEl = $('.th-song span'), judge = $('.th-judge'), side = $('.th-side'), mid = $('.th-mid'), panel = $('.th-panel');
  let st = 'intro', band = null, raf = 0, last = 0, T = 0, dead = false, over = false, record = best, result = { won: false, score: 0 }, G = {};
  const held = [false, false, false, false];

  /* ── Horloge : le temps du morceau suit l'horloge audio ──
     Si le téléphone ou l'ordinateur coupe le son, cette horloge se fige : le concert continue alors sur l'horloge du système (lag). */
  let lag = 0, seenA = -1, seenP = 0, lastP = 0; const mute = () => performance.now() / 1000 - seenP > .25;
  const clock = () => { const a = audio.now, p = performance.now() / 1000; if (a !== seenA) { seenA = a; seenP = p; } else if (mute()) lag += Math.min(.1, p - lastP); lastP = p; return a + lag; };
  const lat = () => Math.min(.25, audio.ctx?.outputLatency || 0), songT = () => G.running ? clock() - G.t0 - lat() : G.frozen;
  function run(from, lead) { audio.unlock(); band.open(); G.t0 = clock() + lead - from; G.next = Math.max(0, Math.ceil(from / STEP - .01)); G.running = true; const n = Math.round(lead / (STEP * 4)); for (let i = 1; i <= Math.min(4, n); i++) { const at = lead - i * STEP * 4; if (at > 0) { audio.tone({ f: 1700, type: 'square', dur: .04, vol: .16, at }); audio.noise({ dur: .04, vol: .2, type: 'bandpass', f: 2600, at }); } } }
  function halt() { G.frozen = Math.max(-2, clock() - G.t0 - lat()); G.running = false; band.stopAll(.04); }

  function begin() {
    band?.destroy(); band = new Band(); const D = LEVEL; G = { D, notes: chart(1), t: -3, frozen: -3, score: 0, combo: 0, max: 0, hp: 60, ok: 0, perf: 0, tot: 0, inc: null, broken: -1, ampOn: true, power: true, fixed: 0, sec: -1, shake: 0, first: 0 };
    const inc = shuffle(D.inc), a = 11, b = DUR - 17, w = (b - a) / inc.length; G.plan = inc.map((k, i) => ({ k, t: a + w * (i + .1 + Math.random() * .6) })); for (let i = 1; i < inc.length; i++) if (inc[i] === inc[i - 1]) { const j = inc.findIndex((x, q) => q < i - 1 && x !== inc[i] && inc[q - 1] !== inc[i]); if (j >= 0) { [G.plan[i].k, G.plan[j].k] = [G.plan[j].k, G.plan[i].k]; inc.splice(0, inc.length, ...G.plan.map(p => p.k)); } }
    st = 'play'; ui.dataset.st = st; panel.replaceChildren(); side.replaceChildren(); mid.replaceChildren(); run(0, STEP * 16 + .4);
  }
  /* ── Écrans ── */
  function intro() {
    st = 'intro'; ui.dataset.st = st; G = { notes: [], t: 0, hp: 70, power: true, ampOn: true, broken: -1, combo: 0, shake: 0, D: LEVEL };
    panel.replaceChildren(E('th-poster', `<h1>Toilet Hero</h1>
      <div class="how"><div class="lanes">${KEYS.map((k, i) => `<kbd style="background:${LANE[i]}">${k}</kbd>`).join('')}</div><p>Appuie quand la note arrive sur la lunette.</p></div>
      <div class="warn"><div><svg viewBox="0 0 60 54" aria-hidden="true"><path d="M30 4 L56 50 H4 Z" fill="#ffd42e" stroke="#120d1f" stroke-width="5" stroke-linejoin="round"/><path d="M30 20 V34" stroke="#120d1f" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="42" r="3.4" fill="#120d1f"/></svg><b>Flo a la poisse !</b></div><p>Son matériel va lâcher en plein concert. Répare vite.</p></div>
      <p class="go"><kbd>Espace</kbd> jouer <kbd>Échap</kbd> partir</p>${best ? `<p class="rec">Record : ${fmt(best)}</p>` : ''}`));
  }
  function finish(won) {
    halt(); st = 'end'; ui.dataset.st = st; mid.replaceChildren(); side.replaceChildren(); const acc = G.tot ? G.ok / G.tot : 0, rec = G.score > record; record = Math.max(record, G.score); result = { won: result.won || won, score: Math.max(result.score, Math.round(G.score)) };
    const n = won ? Math.max(1, Math.min(5, Math.ceil((acc - .35) / .12))) : 0, t = won ? ['', 'Fuite légère', 'Ça coule', 'Bon débit', 'Grandes eaux', 'Dieu de la Cuvette'][n] : 'Chasse tirée';
    panel.replaceChildren(E('th-poster end', `<p class="over">${won ? 'Le public en redemande' : 'Le public a tiré la chasse'}</p><h1>${t}</h1><div class="rolls">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">🧻</i>`).join('')}</div><div class="total"><b>${fmt(G.score)}</b> points${rec && G.score > 0 ? '<span>Nouveau record</span>' : ''}</div><dl><div><dt>Notes jouées</dt><dd>${Math.round(acc * 100)} %</dd></div><div><dt>Meilleure série</dt><dd>${G.max}</dd></div><div><dt>Galères réparées</dt><dd>${G.fixed}</dd></div></dl><p class="go"><kbd>Espace</kbd> rejouer <kbd>Échap</kbd> retour au bureau</p>`)); if (won) { stage.streamers(40); cheer(1); audio.badge(); } else { cheer(-1); flush(); }
  }
  const cheer = k => k > 0 ? (audio.noise({ dur: 2.4, vol: .28, type: 'bandpass', f: 1100, to: 1600, q: .5, attack: .4 }), audio.noise({ dur: 2, vol: .14, type: 'bandpass', f: 2600, q: 1, attack: .5 })) : audio.tone({ f: 190, to: 110, type: 'sawtooth', dur: 1.1, vol: .11, attack: .2 }), flush = () => { audio.noise({ dur: 2.6, vol: .5, type: 'bandpass', f: 1900, to: 220, q: .7, attack: .15 }); };
  function pause() { if (st !== 'play') return; st = 'pause'; if (G.running) { halt(); G.wasRun = true; } else G.wasRun = false; ui.dataset.st = st; held.fill(false); G.inc?.h?.clear(); panel.replaceChildren(E('th-poster small', `<h1>Pause pipi</h1><p class="go"><kbd>Espace</kbd> reprendre <kbd>Échap</kbd> abandonner</p>`)); }
  function resume() { st = 'play'; ui.dataset.st = st; panel.replaceChildren(); if (G.wasRun) { band.amp(G.ampOn); run(G.frozen, STEP * 12); } }

  /* ── Jugement des notes ── */
  const say = (t, c) => { const e = E('j ' + c, t); judge.replaceChildren(e); };
  const mul = () => Math.min(4, 1 + Math.floor(G.combo / 10));
  function good(n, q) { n.done = true; n.miss = false; n.holding = n.hold > 0; n.held = 0; G.tot++; G.ok++; G.combo++; G.max = Math.max(G.max, G.combo); G.score += [100, 70, 40][q] * mul() * G.D.mult; if (!q) G.perf++; G.hp = Math.min(100, G.hp + G.D.gain * (q ? .8 : 1.2)); band.lead(true); stage.hit(n.lane, !q); say(['Parfait', 'Bien', 'Limite'][q], 'q' + q); if (G.combo % 25 === 0) { stage.streamers(9); cheer(1); say(`${G.combo} d'affilée !`, 'big'); } }
  function miss(n) { n.done = true; n.miss = true; if (off(n.lane) || n.skip) return; G.tot++; if (G.combo > 9) audio.tone({ f: 150, to: 90, type: 'sawtooth', dur: .18, vol: .1 }); G.combo = 0; G.hp -= G.D.miss; band.lead(false); say('Raté', 'bad'); }
  const off = l => G.broken === l || !G.ampOn;
  function press(l) {
    held[l] = true; if (st !== 'play' || !G.running) return; if (G.broken === l) { audio.tone({ f: 90, dur: .06, vol: .1, type: 'triangle' }); return; } if (!G.ampOn) return;
    const t = songT(); let b = null, bd = .15; for (let i = G.first; i < G.notes.length; i++) { const n = G.notes[i], d = Math.abs(n.t - t); if (n.t > t + .2) break; if (!n.done && n.lane === l && d < bd) { b = n; bd = d; } }
    if (b) good(b, bd < .05 ? 0 : bd < .095 ? 1 : 2); else if (t > 0 && !(G.elan?.l === l && t < G.elan.t)) { G.hp -= .7; audio.noise({ dur: .04, vol: .1, type: 'bandpass', f: 700 }); }
  }
  const release = l => { held[l] = false; for (const n of G.notes) if (n.holding && n.lane === l) { n.holding = false; if (n.t + n.hold - songT() > .25) band?.lead(false); } };

  /* ── Galères de scène ── */
  const grace = s => { const t = songT(); for (const n of G.notes) if (!n.done && n.t < t + s) n.skip = true; };
  function incident(k) {
    G.shake = 16; for (const n of G.notes) n.holding = false;
    if (k === 'corde') { const l = Math.random() * 4 | 0; G.inc = { k, n: 0 }; G.broken = l; audio.tone({ f: 900, to: 130, type: 'sawtooth', dur: .35, vol: .22 }); audio.noise({ dur: .08, vol: .4, f: 3000 }); side.replaceChildren(E('th-inc', `<h3>Corde cassée !</h3><p>La touche <kbd style="background:${LANE[l]}">${KEYS[l]}</kbd> est morte. Continue à jouer et martèle-la, ou Espace :</p><div class="mash"><kbd style="background:${LANE[l]}">${KEYS[l]}</kbd><kbd>Espace</kbd><b>0<small>/${MASH}</small></b></div><i class="bar"><em></em></i>`)); }
    if (k === 'ampli') { const sy = 95 + Math.random() * 110, bas = sy < 150; G.inc = { k, h: new Set(), sx: 400, sy, x: 200 + Math.random() * 40, y: sy + (bas ? 1 : -1) * (75 + Math.random() * 45), vx: 0, vy: 0, mou: 0 }; G.ampOn = false; band.amp(false); audio.noise({ dur: .3, vol: .4, type: 'lowpass', f: 900 }); audio.tone({ f: 100, dur: .5, vol: .16, type: 'sawtooth' }); jack(); }
    if (k === 'pile') { const a = pick2([0, 180]) + (Math.random() - .5) * 70; G.inc = { k, bad: 0, h: new Set(), sx: 478, sy: 196, sa: a, x: 130, y: 250, a: a + 110 + Math.random() * 140, vx: 0, vy: 0, va: 0, cool: 0 }; halt(); G.power = false; audio.tone({ f: 330, to: 30, type: 'sawtooth', dur: 1.1, vol: .2 }); wires(); }
  }
  function repaired(msg) { G.fixed++; G.score += 500 * G.D.mult; G.hp = Math.min(100, G.hp + 9); G.inc = null; G.lastFix = songT(); say(msg, 'big'); cheer(1); stage.streamers(5); }
  /* L'ampli se débranche : on amène la fiche devant la prise et on l'enfonce jusqu'au clic. Le concert continue pendant ce temps. */
  function jack() {
    const I = G.inc, X = I.sx + 14, K = '#120d1f';
    const w = I.el = E('th-inc wires jack', `<h3>Ampli débranché !</h3><p>Amène la fiche devant la prise et enfonce-la jusqu'au clic.</p>
      <svg viewBox="0 0 640 300" font-family="Barlow Condensed"><rect width="640" height="300" fill="#2b0a1c"/><path d="M0 262 H640 V300 H0 Z" fill="#451430"/>
      <path class="cab" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path class="cab" fill="none" stroke="#ff2e7e" stroke-width="12" stroke-linecap="round"/>
      <g class="fi" stroke="${K}" stroke-width="5" stroke-linejoin="round"><path d="M-170 -10 L-140 -15 V15 L-170 10 Z" fill="#ff2e7e"/><rect x="-142" y="-21" width="78" height="42" rx="7" fill="#d9dce6"/><path d="M-126 -17 V17 M-114 -17 V17 M-102 -17 V17" stroke-width="4" opacity=".45"/><path d="M-64 -8 H-22 V-5 H-17 V-8 H-10 L0 0 L-10 8 H-17 V5 H-22 V8 H-64 Z" fill="#ffd98a" stroke-width="4"/><path d="M-46 -7 V7" stroke-width="4"/></g>
      <g><rect x="${X}" y="14" width="250" height="262" rx="14" fill="#2f2447" stroke="${K}" stroke-width="6"/><rect x="${X + 34}" y="30" width="230" height="54" fill="#e8b33a" stroke="${K}" stroke-width="5"/><text x="${X + 46}" y="69" font-size="32" font-weight="800" fill="${K}">MARCHIOTTE</text><rect x="${X + 34}" y="100" width="230" height="160" fill="#1c1430" stroke="${K}" stroke-width="5"/><circle cx="${X + 136}" cy="180" r="62" fill="#4b3f68" stroke="${K}" stroke-width="6"/><circle class="hp" cx="${X + 136}" cy="180" r="26" fill="#8a7fae" stroke="${K}" stroke-width="5"/></g>
      <g transform="translate(${I.sx} ${I.sy})"><rect class="halo" x="-7" y="-37" width="36" height="74" rx="10" fill="none" stroke="#ffd42e" stroke-width="8"/><rect y="-30" width="22" height="60" rx="5" fill="#c9cddb" stroke="${K}" stroke-width="5"/><path d="M0 -12 H13 V12 H0" fill="${K}"/></g>
      <g class="zap" fill="none" stroke="#fff27a" stroke-width="7" stroke-linejoin="round" opacity="0" transform="translate(${I.sx} ${I.sy})"><path d="M-14 -48 L-26 -70 L-10 -66 L-18 -92M-14 48 L-28 66 L-12 68 L-24 92"/></g></svg>
      <p class="n"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> déplacer la fiche</p>`); mid.replaceChildren(w);
    I.fi = w.querySelector('.fi'); I.halo = w.querySelector('.halo'); I.cab = w.querySelectorAll('.cab'); showJack(I);
  }
  function showJack(I) {
    const ok = I.in || Math.abs(I.y - I.sy) < JACK.tol, a = I.in ? 0 : Math.max(-11, Math.min(11, I.mou * .035)), r = a * Math.PI / 180, tx = I.x - 166 * Math.cos(r), ty = I.y - 166 * Math.sin(r);
    I.fi.setAttribute('transform', `translate(${I.x.toFixed(1)} ${I.y.toFixed(1)}) rotate(${a.toFixed(1)})`); I.cab.forEach(c => c.setAttribute('d', `M-30 268 C${(tx * .5).toFixed(1)} 300 ${(tx - 80).toFixed(1)} ${(ty + 26 - I.mou * .12).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`)); I.halo.setAttribute('stroke', ok ? '#7dff8a' : '#ffd42e');
  }
  function plug(I, dt) {
    const h = I.h, on = (a, b) => (h.has(b) ? 1 : 0) - (h.has(a) ? 1 : 0), k = 1 - Math.exp(-dt * 13), y0 = I.y; I.vx += (on('l', 'r') * JACK.vit - I.vx) * k; I.vy += (on('u', 'd') * JACK.vit - I.vy) * k;
    I.x = Math.max(150, I.x + I.vx * dt); I.y = Math.max(40, Math.min(262, I.y + I.vy * dt)); const e = I.y - I.sy;
    if (I.x <= I.sx) I.in = I.bute = false;
    else if (I.in || Math.abs(e) < JACK.tol) { if (!I.in) { I.in = true; audio.noise({ dur: .04, vol: .3, type: 'bandpass', f: 3200 }); } I.y = I.sy; }
    else { I.x = I.sx + .01; I.vx = Math.max(0, I.vx); if (Math.abs(e) < JACK.aide) I.y -= Math.sign(e) * Math.min(Math.abs(e), 150 * dt); if (!I.bute) { I.bute = true; audio.tone({ f: 150, to: 80, type: 'triangle', dur: .09, vol: .3 }); G.shake = 5; } } // à côté du trou : elle bute, et glisse vers la prise si elle en est proche
    I.mou += (((I.y - (I.py ?? y0)) / Math.max(dt, .001)) - I.mou) * k; I.py = I.y; showJack(I); if (I.in && I.x >= I.sx + JACK.fond) clic(I);
  }
  function clic(I) {
    I.x = I.sx + JACK.fond; I.mou = 0; showJack(I); const w = I.el; w.classList.add('ok'); w.querySelector('h3').textContent = 'Rebranché !'; w.querySelector('p').innerHTML = 'Remets tes doigts sur <b>D F J K</b>…'; w.querySelector('.n').style.visibility = 'hidden'; setTimeout(() => w.remove(), 650);
    G.ampOn = true; band.amp(true); band.lead(true); audio.noise({ dur: .05, vol: .5, type: 'bandpass', f: 1500 }); audio.tone({ f: 110, dur: .3, vol: .22, type: 'sawtooth' }); grace(1.3); repaired('Rebranché !');
  }
  /* La guitare s'éteint : on tourne la pile, on la déplace, on la clipse. Le dessin est créé une seule fois, ensuite seule sa position change. */
  const pick2 = a => a[Math.random() * a.length | 0], RED = '#ff3b3b', BLU = '#3d74ff', gap = (a, b) => ((a - b) % 360 + 540) % 360 - 180; // écart d'angle, de -180 à 180
  function wires() {
    const I = G.inc, sign = (x, t, c) => `<g transform="translate(${x} 0)"><g class="up"><path d="M-9 0 H9${t === '+' ? ' M0 -9 V9' : ''}" stroke="${c}" stroke-width="6" stroke-linecap="round"/></g></g>`;
    const w = I.el = E('th-inc wires', `<h3>Plus de jus !</h3><p>Tourne la pile et pousse-la sur sa prise : <b class="pl">+</b> sur <b class="pl">+</b>, <b class="mi">−</b> sur <b class="mi">−</b>.</p>
      <svg viewBox="0 0 640 390" font-family="Barlow Condensed"><rect width="640" height="390" fill="#2b0a1c"/><rect x="16" y="16" width="608" height="358" rx="14" fill="#17714c"/><g stroke="#49c98a" stroke-width="5" fill="none"><path d="M16 60 H200 L226 90 H410 L440 60 H624M16 338 H280 L300 352 H624M226 90 V338"/></g>
      <path class="cab" fill="none" stroke="#120d1f" stroke-width="26" stroke-linecap="round"/><path class="cab" fill="none" stroke="${RED}" stroke-width="9" transform="translate(-5 -4)"/><path class="cab" fill="none" stroke="#22202b" stroke-width="9" transform="translate(5 5)"/>
      <g class="sk"><rect x="-74" y="-46" width="148" height="92" rx="16" fill="#1c1826" stroke="#120d1f" stroke-width="5"/><rect class="halo" x="-74" y="-46" width="148" height="92" rx="16" fill="none" stroke="#ffd42e" stroke-width="6"/><circle cx="-34" r="25" fill="${RED}"/><circle cx="34" r="25" fill="${BLU}"/>${sign(-34, '+', '#fff')}${sign(34, '-', '#fff')}</g>
      <g class="bt"><rect x="-68" y="-34" width="148" height="84" rx="12" fill="#0007"/><rect x="-74" y="-42" width="148" height="84" rx="12" fill="#e8a33a" stroke="#120d1f" stroke-width="5"/><path d="M0 -39.500 H62 Q71.500 -39.500 71.500 -30 V30 Q71.500 39.500 62 39.500 H0 Z" fill="#26222f"/><circle cx="-34" r="23" fill="#d9dce6" stroke="#120d1f" stroke-width="4"/><circle cx="34" r="23" fill="#d9dce6" stroke="#120d1f" stroke-width="4"/>${sign(-34, '+', '#d4141c')}${sign(34, '-', '#1f4fd0')}</g>
      <g class="zap" fill="none" stroke="#fff27a" stroke-width="7" stroke-linejoin="round"><path d="M-20 -60 L-4 -84 L6 -66 L22 -96M60 -30 L84 -44 L82 -22 L108 -34M-60 30 L-86 40 L-80 54 L-108 68M20 60 L30 82 L44 74 L56 100"/></g></svg>
      <p class="n"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> déplacer <kbd>D</kbd><kbd>F</kbd> tourner</p>`); mid.replaceChildren(w);
    I.bt = w.querySelector('.bt'); I.sk = w.querySelector('.sk'); I.halo = w.querySelector('.halo'); I.zap = w.querySelector('.zap'); I.cab = w.querySelectorAll('.cab'); I.ups = [...w.querySelectorAll('.up')]; showBatt(I);
  }
  function showBatt(I) {
    const d = Math.hypot(I.x - I.sx, I.y - I.sy), good = Math.abs(gap(I.a, I.sa)) < BATT.ang; I.bt.setAttribute('transform', `translate(${I.x.toFixed(1)} ${I.y.toFixed(1)}) rotate(${I.a.toFixed(1)})`); I.sk.setAttribute('transform', `translate(${I.sx} ${I.sy}) rotate(${I.sa.toFixed(1)})`); I.ups.forEach((u, i) => u.setAttribute('transform', `rotate(${(-(i < 2 ? I.sa : I.a)).toFixed(1)})`));
    I.cab.forEach(c => c.setAttribute('d', `M660 340 C600 330 ${I.sx + 90} ${I.sy + 90} ${I.sx} ${I.sy}`)); I.halo.setAttribute('stroke', I.wait || good ? '#7dff8a' : '#ffd42e'); I.halo.setAttribute('stroke-width', good ? 11 : 6); I.zap.setAttribute('transform', `translate(${I.sx} ${I.sy}) scale(${1 + (1 - I.cool) * .3})`); I.zap.style.opacity = I.cool > .35 ? 1 : 0; I.d = d;
  }
  const BK = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyD: 'g', KeyF: 'h' };
  function battery(I, dt) {
    if (I.wait) { const k = 1 - Math.exp(-dt * 16); I.x += (I.sx - I.x) * k; I.y += (I.sy - I.y) * k; I.a += gap(I.sa, I.a) * k; return showBatt(I); }
    const h = I.h, on = (a, b) => (h.has(b) ? 1 : 0) - (h.has(a) ? 1 : 0), dx = on('l', 'r'), dy = on('u', 'd'), l = Math.hypot(dx, dy) || 1, k = 1 - Math.exp(-dt * 12); I.cool = Math.max(0, I.cool - dt * 1.6); const free = I.cool > .45 ? 0 : 1;
    I.vx += (dx / l * BATT.vit * free - I.vx) * k; I.vy += (dy / l * BATT.vit * free - I.vy) * k; I.va += (on('g', 'h') * BATT.tour - I.va) * k; I.a += I.va * dt; I.x = Math.max(70, Math.min(570, I.x + I.vx * dt)); I.y = Math.max(70, Math.min(320, I.y + I.vy * dt));
    let ex = I.x - I.sx, ey = I.y - I.sy, d = Math.hypot(ex, ey) || 1; const g = Math.abs(gap(I.a, I.sa));
    if (g < BATT.ang) { if (d < BATT.pos) { I.wait = true; plugged(I); } }
    else if (d < 62) { // mal alignée : elle bute contre la prise ; à l'envers, elle fait des étincelles
      if (g > 150 && I.cool <= 0) { I.cool = 1; I.bad++; I.vx = ex / d * 620; I.vy = ey / d * 620; G.hp -= 6; G.shake = 16; audio.noise({ dur: .3, vol: .45, type: 'highpass', f: 2600 }); audio.tone({ f: 70, dur: .3, vol: .2, type: 'sawtooth' }); say('À l\'envers !'); }
      I.x = I.sx + ex / d * 62; I.y = I.sy + ey / d * 62;
    } showBatt(I);
  }
  function plugged(I) {
    I.el.classList.add('ok'); I.el.querySelector('h3').textContent = 'Ça repart !'; I.el.querySelector('p').innerHTML = 'Remets tes doigts sur <b>D F J K</b>…'; I.el.querySelector('.n').style.visibility = 'hidden'; audio.ok(); audio.noise({ dur: .05, vol: .4, type: 'bandpass', f: 1500 }); audio.badge();
    const go = () => { if (dead || G.inc !== I) return; if (st === 'pause') return setTimeout(go, 200); mid.replaceChildren(); G.power = true; repaired('Le jus est revenu !'); band.lead(true); run(G.frozen, STEP * 16); G.lastFix = G.frozen; }; setTimeout(go, 1000);
  }

  function update(dt) {
    const t = G.t = songT(), I = G.inc; if (G.running) while (G.next < STEPS && G.t0 + G.next * STEP < clock() + .13) { const at = G.t0 + G.next * STEP - lag; if (at > audio.now - .03 && !mute()) band.step(G.next, Math.max(at, audio.now)); G.next++; }
    for (let i = G.first; i < G.notes.length && G.running; i++) { const n = G.notes[i]; if (n.t > t + .1) break; if (!n.done && t - n.t > .15) miss(n); if (n.holding) { n.held += dt; G.score += dt * 120 * mul() * G.D.mult; if (Math.random() < dt * 14) stage.vib[n.lane] = 1; if (t >= n.t + n.hold) n.holding = false; } }
    while (G.first < G.notes.length && G.notes[G.first].done && !G.notes[G.first].holding && G.notes[G.first].t + G.notes[G.first].hold < t - .5) G.first++;
    if (I?.k === 'ampli') { G.hp = Math.max(4, G.hp - dt * 2.4); plug(I, dt); } if (I?.k === 'pile') { if (!I.wait) G.hp = Math.max(4, G.hp - dt * 1.1); battery(I, dt); } if (I?.k === 'corde') G.hp = Math.max(4, G.hp - dt * .8);
    if (!I && G.running && G.plan.length && t > G.plan[0].t && t > (G.lastFix ?? -9) + 5) { const p = G.plan.shift(); if (t < DUR - 9) incident(p.k); }
    const bar = Math.floor(t / STEP / 16), s = SECTIONS.findLastIndex(x => x.bar <= bar); if (s !== G.sec && s >= 0) { G.sec = s; secEl.textContent = SECTIONS[s].n; }
    if (G.hp <= 0) return finish(false); if (t > DUR + 1.6) return finish(true);
    sEl.textContent = fmt(G.score); mEl.textContent = '×' + mul(); mEl.dataset.m = mul(); cEl.textContent = G.combo > 4 ? `${G.combo} notes` : ''; hEl.style.transform = `scaleY(${Math.max(0, G.hp) / 100})`; hEl.dataset.l = G.hp < 28 ? 'low' : G.hp < 60 ? 'mid' : 'top'; pEl.style.transform = `scaleX(${Math.max(0, Math.min(1, t / DUR))})`;
  }
  function draw(dt) { T += dt; G.shake *= Math.exp(-dt * 8); const beat = st === 'intro' || st === 'end' ? T * 2 : G.t / (STEP * 4); stage.draw({ time: T, dt, beat, t: G.t, hp: G.hp, power: G.power, ampOn: G.ampOn, broken: G.broken, notes: st === 'intro' || st === 'end' ? [] : G.notes, approach: G.D.app, bpA: STEP * 4 / G.D.app, held, combo: G.combo, hot: G.combo > 29, shake: G.shake > .5 ? G.shake : 0, st }); }
  function loop(ts) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (ts - last) / 1000)); last = ts; if (st === 'play') update(dt); draw(st === 'pause' ? 0 : dt); }

  const kd = e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const c = e.code, l = CODES.indexOf(c); if (c === 'Space' || c.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return;
    if (st === 'play') {
      const I = G.inc; if (c === 'Escape') return pause();
      if (I?.k === 'pile' || I?.k === 'ampli') { if (BK[c]) I.h.add(BK[c]); return; }
      if (I?.k === 'corde' && (c === 'Space' || l === G.broken)) { I.n++; audio.tone({ f: 200 + I.n * 32, dur: .05, vol: .1, type: 'triangle' }); const b = side.querySelector('.mash b'); if (b) { b.firstChild.data = I.n; side.querySelector('.bar em').style.transform = `scaleX(${I.n / MASH})`; } if (I.n >= MASH) { G.elan = { l: G.broken, t: songT() + .8 }; /* élan : les appuis en trop juste après ne pénalisent pas */ G.broken = -1; side.replaceChildren(); grace(.35); repaired('Corde changée !'); } return; }
      if (l >= 0) press(l); return;
    }
    if (st === 'intro') { if (c === 'Space' || c === 'Enter') { audio.unlock(); begin(); } else if (c === 'Escape') quit({ quit: true }); }
    else if (st === 'pause') { if (c === 'Space' || c === 'Enter') resume(); else if (c === 'Escape') quit(result); }
    else if (st === 'end') { if (c === 'Space' || c === 'Enter') begin(); else if (c === 'Escape') quit(result); }
  };
  const ku = e => { G.inc?.h?.delete(BK[e.code]); const l = CODES.indexOf(e.code); if (l >= 0) release(l); }, vis = () => !vis.off && pause(), rs = () => stage.resize(); const quit = r => { if (over) return; over = true; band?.destroy(); st = 'over'; done(r); };
  const hid = () => document.hidden && vis(); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', vis); document.addEventListener('visibilitychange', hid); addEventListener('resize', rs);
  document.fonts?.load("40px 'Rubik Wet Paint'"); intro(); last = performance.now(); raf = requestAnimationFrame(loop);
  return { destroy() { dead = true; cancelAnimationFrame(raf); band?.destroy(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', vis); document.removeEventListener('visibilitychange', hid); removeEventListener('resize', rs); }, dbg: { vis, get G() { return G; }, get st() { return st; }, incident, songT, press, release, seek(t) { band.stopAll(.01); for (const n of G.notes) if (n.t < t) n.done = true; G.plan = G.plan.filter(p => p.t > t); run(t, .3); }, frame(dt = 1 / 60) { if (st === 'play') update(dt); draw(dt); }, get band() { return band; } } };
}
