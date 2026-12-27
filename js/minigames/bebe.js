// « Nuit Blanche à Murcia » : Gabriel, un bébé qui hurle, et neuf heures à tenir.
import { audio, midi, Sequencer } from '../core/audio.js';
import { Room } from './bebe-draw.js';

/* ── Réglages faciles à retoucher ── */
const NIGHT = 110;                       // durée de la nuit (22 h → 7 h) en secondes
const CRY = [6.5, 13];                     // montée des hurlements par seconde, début et fin de nuit
const NEEDS = {
  couche: { n: 'Couche', k: 1 }, biberon: { n: 'Biberon', k: 2 }, rot: { n: 'Rot', k: 3 }, bercer: { n: 'Bercer', k: 4 },
};
const LESSONS = [['biberon', 'rot'], ['couche'], ['bercer']]; // les premiers réveils servent d'apprentissage
const CHAINS = [['couche', 'bercer'], ['biberon', 'rot', 'bercer'], ['biberon', 'rot', 'couche'], ['couche', 'biberon', 'rot'], ['bercer'], ['biberon', 'rot']];
const JURONS = ["Me cago en la leche…", "Joder, joder, joder…", "Coño, otra vez…", "Hostia… qué peste.", "La madre que me parió…", "Son las tres, cabrón…", "Yo solo quería dormir, coño."];
const FAUX = ["¡Que no, coño, eso no!", "Pas ça, joder !", "Mais qu'est-ce qu'il VEUT, hostia ?!"];
const BIEN = ["Eso es, mi limoncito…", "Venga, a dormir, cariño…", "Así, así… muy bien."];
const LULL = [76, 74, 71, 72, 74, 76, 79, 78, 76, 74, 76, 71, 69, 71];
const ICO = {
  couche: '<path d="M8 20 H56 L52 34 C46 36 42 42 41 50 H23 C22 42 18 36 12 34 Z" fill="#fff" stroke="#2b2450" stroke-width="4" stroke-linejoin="round"/><path d="M8 20 h11 v8 h-9 M56 20 h-11 v8 h9" fill="#7fd1e8" stroke="#2b2450" stroke-width="3"/><path d="M32 34 c-4-5-10 0 0 7 c10-7 4-12 0-7" fill="#ff8f7a"/>',
  biberon: '<path d="M26 14 c0-8 12-8 12 0 l2 5 H24 Z" fill="#ffb98a" stroke="#2b2450" stroke-width="4" stroke-linejoin="round"/><rect x="19" y="19" width="26" height="8" rx="3" fill="#7fd1e8" stroke="#2b2450" stroke-width="4"/><rect x="18" y="27" width="28" height="32" rx="7" fill="#fff" stroke="#2b2450" stroke-width="4"/><path d="M20 39 h24 v14 q0 4-5 4 H25 q-5 0-5-4 Z" fill="#fff0b8"/><path d="M38 35 h6 M38 43 h6 M38 51 h6" stroke="#2b2450" stroke-width="3"/>',
  rot: '<path d="M10 34 C6 20 20 12 28 18 C34 6 52 10 50 24 C62 28 58 46 46 46 C40 56 26 54 24 47 C14 50 8 42 10 34 Z" fill="#b9e07a" stroke="#2b2450" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="32" r="4" fill="#2b2450"/><circle cx="42" cy="32" r="4" fill="#2b2450"/><ellipse cx="33" cy="41" rx="5" ry="4" fill="#2b2450"/>',
  bercer: '<path d="M44 10 A24 24 0 1 0 56 44 A20 20 0 0 1 44 10 Z" fill="#ffe27a" stroke="#2b2450" stroke-width="4" stroke-linejoin="round"/><path d="M40 20 h10 l-10 12 h10" fill="none" stroke="#8a7be0" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>',
};
const svg = k => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICO[k]}</svg>`;
const E = (c, h = '', t = 'div') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; }, pick = a => a[Math.random() * a.length | 0], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const heure = p => { const m = Math.round(clamp(p) * 54) * 10 + 22 * 60; return `${(m / 60 | 0) % 24} h ${String(m % 60).padStart(2, '0')}`; };

export function start(root, { best = 0, done }) {
  const ui = E('bebe', `<canvas></canvas><div class="bb-clock"><b>22 h 00</b><i><em></em></i></div><div class="bb-cry"><span>Hurlements</span><i><em></em></i></div><div class="bb-sleep"><b>0</b> min de sommeil</div>
    <div class="bb-need"></div><div class="bb-say"></div><div class="bb-tip"></div><div class="bb-pop"></div><div class="bb-bar">${Object.entries(NEEDS).map(([k, v]) => `<button data-k="${k}" aria-label="${v.n}">${svg(k)}<kbd>${v.k}</kbd></button>`).join('')}</div><div class="bb-panel"></div>`);
  root.append(ui); const $ = s => ui.querySelector(s), room = new Room($('canvas')), clock = $('.bb-clock b'), prog = $('.bb-clock em'), cryEl = $('.bb-cry em'), sleepEl = $('.bb-sleep b'), needEl = $('.bb-need'), sayEl = $('.bb-say'), tipEl = $('.bb-tip'), popEl = $('.bb-pop'), panel = $('.bb-panel');
  let st = 'intro', G = {}, T = 0, raf = 0, last = 0, dead = false, over = false, seq, result = { won: false, score: 0 }, record = best, tip = '', sayT = 0; const held = new Set();
  const setSt = s => { st = s; ui.dataset.st = s; };
  const say = t => { sayEl.innerHTML = `<p>${t}</p>`; sayT = 2.6; }, pop = (t, c = '') => { const e = E('p ' + c, t); popEl.replaceChildren(e); setTimeout(() => e.remove(), 1200); };
  const setTip = t => { if (t !== tip) { tip = t; tipEl.innerHTML = t; } };

  function begin() { audio.unlock(); held.clear(); room.p = []; G = { t: 0, cry: 22, mode: 'dodo', wait: 1.6, n: 0, chain: [], need: null, a: null, sleep: 0, face: 'dodo', shake: 0, wail: 0, kid: null, wet: 0, calm: 1, seen: new Set() }; setSt('play'); panel.replaceChildren(); needEl.replaceChildren(); say('Chut… Il dort. Par pitié.'); seq?.stop(); seq = lullaby(); seq.start(); }
  function wake(k) { const n = G.n++; G.chain = [...(LESSONS[n] || pick(CHAINS.filter(c => c !== G.lastC)))]; G.lastC = CHAINS.find(c => c.join() === G.chain.join()); G.mode = 'pleure'; G.cry = Math.max(G.cry, k || 24); next(); say(pick(JURONS)); }
  function next() {
    G.a = null; const k = G.need = G.chain.shift() || null; if (!k) { G.mode = 'dodo'; G.wait = 5.4 - Math.min(2.2, G.t / NIGHT * 2.6) + Math.random(); needEl.replaceChildren(); say(pick(BIEN)); setTip(''); G.kidOk = G.n > 2 && Math.random() < .7; return; }
    G.age = 0; needEl.innerHTML = `<div>${svg(k)}</div>`; mark(); setTip(G.seen.has(k) ? '' : `<kbd>${NEEDS[k].k}</kbd> ${NEEDS[k].n.toLowerCase()}`);
  }
  const mark = () => ui.querySelectorAll('.bb-bar button').forEach(b => b.classList.toggle('on', G.a?.k === b.dataset.k));
  function choose(k) {
    if (st !== 'play' || G.a || G.kid) return; if (G.mode === 'dodo') { G.cry += 14; audio.no(); pop('Tu l\'as réveillé !', 'bad'); return wake(30); }
    if (k !== G.need) { G.cry += 9; G.shake = 12; audio.no(); say(pick(FAUX)); const b = ui.querySelector(`[data-k=${k}]`); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
    G.seen.add(k); audio.ok(); needEl.replaceChildren(); const A = G.a = { k, t: 0, n: 0 }; mark();
    if (k === 'couche') { A.seq = Array.from({ length: 5 }, () => pick(['L', 'R', 'U', 'D'])); A.peeAt = Math.random() < .55 || !G.peed ? 2 : 9; setTip('Tape les flèches dans l\'ordre'); say('Respira por la boca…'); }
    if (k === 'biberon') { A.y = .1; A.v = 0; A.f = 0; setTip('<kbd>Espace</kbd> maintiens et relâche : garde le lait dans la zone'); }
    if (k === 'rot') { A.next = .9; setTip('<kbd>Espace</kbd> quand le cercle se referme'); }
    if (k === 'bercer') { A.ph = 0; setTip('<kbd>←</kbd> <kbd>→</kbd> pousse le berceau au bout du balancement'); }
  }
  function ok(msg) { G.cry = Math.max(0, G.cry - 17); G.calm = 1; pop(msg, 'good'); audio.tone({ f: 660, dur: .1, vol: .1, type: 'triangle' }); audio.tone({ f: 990, dur: .2, vol: .1, at: .09, type: 'triangle' }); room.hearts(); next(); mark(); }
  const oops = (v, m) => { G.cry += v; G.shake = 8; audio.tone({ f: 170, dur: .1, vol: .1, type: 'triangle' }); if (m) pop(m, 'bad'); };
  function key(k) { // L R U D S
    const A = G.a;
    if (G.kid && k === 'S') { const q = G.kid; if (q.out) return; q.n++; audio.tone({ f: 260 + q.n * 30, dur: .05, vol: .08, type: 'triangle' }); if (q.n >= 7) { q.out = true; say('A la cama. ¡YA!'); pop('Au lit !', 'good'); setTip(''); } return; } if (!A) return;
    if (A.k === 'couche') { if (A.pee > 0) { if (k === 'S') { A.pee = 0; A.dodge = .7; pop('Bouclier !', 'good'); audio.noise({ dur: .3, vol: .2, type: 'bandpass', f: 1600 }); setTip('Tape les flèches dans l\'ordre'); } return; } if (k === 'S') return; if (k === A.seq[A.n]) { A.n++; A.pop = 1; audio.noise({ dur: .08, vol: .22, type: 'bandpass', f: 900 + A.n * 260 }); if (A.n === A.peeAt) { A.peeAt = 9; A.pee = 1.15; G.peed = true; setTip('<kbd>Espace</kbd> BOUCLIER !'); audio.alert(); } else if (A.n >= 5) ok('Tout propre !'); } else oops(3.5); }
    if (A.k === 'rot' && k === 'S') { const d = Math.abs(A.next - A.t); if (d < .15) { A.n++; A.pat = 1; A.next += Math.max(.5, .74 - A.n * .04); audio.taiko({ vol: .35, f: 130 }); if (A.n >= 5) { burp(); G.shake = 26; ok('BUUURP !'); } } else { oops(3); A.pat = .5; } }
    if (A.k === 'bercer' && (k === 'L' || k === 'R')) { const s = Math.sin(A.ph), want = k === 'R' ? 1 : -1; if (s * want > .74 && A.lastH !== Math.round(A.ph / Math.PI)) { A.lastH = Math.round(A.ph / Math.PI); A.n++; A.push = want; audio.pluck(midi(LULL[A.n - 1]), { vol: .5, bright: .8 }); audio.pluck(midi(LULL[A.n - 1] - 12), { vol: .25 }); if (A.n >= 7) ok('Il s\'endort…'); } else oops(2.5); }
  }
  function burp() { if (!audio.ctx) return; const c = audio.ctx, t = c.currentTime, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(135, t); o.frequency.linearRampToValueAtTime(78, t + .7); m.frequency.value = 27; mg.gain.value = 38; m.connect(mg).connect(o.frequency); f.type = 'bandpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(800, t + .25); f.frequency.linearRampToValueAtTime(350, t + .7); f.Q.value = 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .04); g.gain.linearRampToValueAtTime(0, t + .75); o.connect(f).connect(g).connect(audio.sfx); o.start(t); m.start(t); o.stop(t + .8); m.stop(t + .8); }
  function wail(v) { // un « ouin » : voix en dents de scie passée dans deux formants
    if (!audio.ctx) return; const c = audio.ctx, t = c.currentTime, d = .62 + Math.random() * .3, o = c.createOscillator(), vb = c.createOscillator(), vg = c.createGain(), g = c.createGain(), b = 390 + Math.random() * 70 + v * 90; o.type = 'sawtooth'; o.frequency.setValueAtTime(b * .8, t); o.frequency.linearRampToValueAtTime(b * 1.3, t + d * .25); o.frequency.linearRampToValueAtTime(b * 1.18, t + d * .6); o.frequency.linearRampToValueAtTime(b * .75, t + d); vb.frequency.value = 7; vg.gain.value = b * .035; vb.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06 + v * .13, t + .06); g.gain.setValueAtTime(.06 + v * .13, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); for (const [f, q] of [[1050, 3], [2900, 5]]) { const k = c.createBiquadFilter(); k.type = 'bandpass'; k.frequency.setValueAtTime(f * .6, t); k.frequency.linearRampToValueAtTime(f, t + d * .3); k.Q.value = q; o.connect(k).connect(g); } g.connect(audio.sfx); g.connect(audio.verb); o.start(t); vb.start(t); o.stop(t + d + .02); vb.stop(t + d + .02); }

  function update(dt) {
    G.t += dt; const p = G.t / NIGHT, rate = CRY[0] + (CRY[1] - CRY[0]) * p, A = G.a; G.wet = Math.max(0, G.wet - dt);
    if (G.mode === 'dodo') {
      G.cry = Math.max(0, G.cry - dt * 7); G.sleep += dt * 540 / NIGHT;
      if (G.kidOk && !G.kid && G.wait < 3.2) { G.kidOk = false; G.kid = { t: 0, n: 0, out: false }; G.wait += 5; say('No, no, no… tú también no…'); setTip('<kbd>Espace</kbd> × 7 : renvoie l\'aîné au lit !'); audio.door(); }
      if (G.kid) { const q = G.kid; q.t += q.out ? -dt * 2.2 : dt; if (q.t > 3.5) { G.kid = null; for (const [i, f] of [392, 523, 466].entries()) audio.tone({ f, dur: .3, vol: .22, type: 'sawtooth', at: i * .16 }); G.cry += 14; G.shake = 20; setTip(''); pop('TUUUT !', 'bad'); wake(38); } else if (q.out && q.t < 0) { G.kid = null; G.wait = Math.min(G.wait, 1.6); } }
      if (!G.kid && G.mode === 'dodo' && (G.wait -= dt) <= 0 && G.t < NIGHT - 3) wake();
    } else { G.age = (G.age || 0) + dt; G.cry += rate * dt * (A ? .3 : 1); }
    if (A) {
      A.t += dt; A.pop = Math.max(0, (A.pop || 0) - dt * 5); A.pat = Math.max(0, (A.pat || 0) - dt * 5); A.push = (A.push || 0) * Math.exp(-dt * 6); if (A.dodge) A.dodge = Math.max(0, A.dodge - dt);
      if (A.pee > 0 && (A.pee -= dt) <= 0) { G.wet = 6; oops(9, 'En pleine figure'); say('¡HOSTIA, EN LA BOCA NO!'); setTip('Tape les flèches dans l\'ordre'); audio.noise({ dur: .6, vol: .3, type: 'bandpass', f: 2400, to: 900 }); }
      if (A.k === 'biberon') { A.v += ((held.has('S') ? 1.05 : -.95) - A.v) * (1 - Math.exp(-dt * 6)); A.y = clamp(A.y + A.v * dt); A.c = .55 + Math.sin(A.t * 1.3) * .2; A.in = Math.abs(A.y - A.c) < .15; A.f = clamp(A.f + (A.in ? dt / 3 : -dt * .07)); if (A.in && Math.floor(A.t * 3.2) !== A.gl) { A.gl = Math.floor(A.t * 3.2); audio.tone({ f: 210, to: 330, type: 'sine', dur: .08, vol: .16 }); } if (A.f >= 1) ok('Tout bu !'); }
      if (A.k === 'rot' && A.t > A.next + .17) { oops(2); A.next = A.t + .7; }
      if (A.k === 'bercer') A.ph += dt * Math.PI / Math.max(.72, .98 - A.n * .02);
    }
    if (G.mode === 'pleure') { const v = clamp(G.cry / 100) * (G.a ? .45 : 1); if ((G.wail -= dt) <= 0) { G.wail = 1.15 - v * .35; wail(v); G.w1 = 1; } }
    G.w1 = Math.max(0, (G.w1 || 0) - dt * 1.5); G.shake *= Math.exp(-dt * 7);
    clock.textContent = heure(p); prog.style.transform = `scaleX(${clamp(p)})`; cryEl.style.transform = `scaleX(${clamp(G.cry / 100)})`; ui.classList.toggle('hot', G.cry > 68); sleepEl.textContent = Math.round(G.sleep);
    if (G.cry >= 100) return end(false); if (G.t >= NIGHT) return end(true);
  }
  function frame(dt, vide) { if (st === 'pause') dt = 0; T += dt; if (sayT > 0 && (sayT -= dt) <= 0) sayEl.replaceChildren(); if (st === 'play') update(dt); if (!vide) room.draw({ T, dt, st, G, p: clamp((G.t || 0) / NIGHT), cry: clamp((G.cry || 0) / 100), won: result.lastWon }); }
  function loop(ts) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (ts - last) / 1000)); last = ts; frame(dt); }

  function intro() { G = { mode: 'dodo', cry: 0, t: 0 }; setSt('intro'); panel.replaceChildren(E('bb-card', `<h2>Nuit blanche à Murcia</h2><p>Gabriel est papa pour la deuxième fois. Regarde ce que veut le bébé, et fais-le vite.</p><div class="how">${Object.entries(NEEDS).map(([k, v]) => `<div>${svg(k)}<b>${v.n}</b><kbd>${v.k}</kbd></div>`).join('')}</div><p><b>Tiens jusqu'à 7 h du matin</b> sans que les hurlements atteignent le maximum.</p>${best ? `<p>Record : ${Math.round(best)} minutes de sommeil.</p>` : ''}<p class="go"><kbd>Espace</kbd> commencer <kbd>Échap</kbd> partir</p>`)); }
  function end(won) {
    setSt('end'); seq?.stop(); needEl.replaceChildren(); sayEl.replaceChildren(); setTip(''); popEl.replaceChildren(); G.a = null; G.kid = null; G.mode = won ? 'dodo' : 'pleure'; const s = Math.round(G.sleep), rec = s > record; record = Math.max(record, s); result = { won: result.won || won, score: Math.max(result.score, s), lastWon: won }; mark();
    if (won) { audio.badge(); G.cry = 0; } else { G.cry = 100; for (let i = 0; i < 3; i++) setTimeout(() => !dead && wail(1), i * 420); }
    panel.replaceChildren(E('bb-card end', `<h2>${won ? 'Le soleil se lève' : 'Tout Murcia est réveillé'}</h2><p>${won ? 'Il dort. Il est sept heures. Ton réveil sonne.' : `Il était ${heure(G.t / NIGHT)}. Les voisins arrivent. Ils ne sourient pas.`}</p><div class="score"><b>${s}</b> minutes de sommeil${rec && s > 20 ? '<span>Record</span>' : ''}</div><p><b>${won ? 'Gabriel t\'embaucherait bien à plein temps.' : 'Prochaine fois, tiens jusqu\'à 7 h.'}</b></p><p class="go"><kbd>Espace</kbd> rejouer <kbd>Échap</kbd> retour au bureau</p>`));
  }
  function pause() { if (st !== 'play') return; setSt('pause'); seq?.stop(); held.clear(); panel.replaceChildren(E('bb-card', `<h2>Pause</h2><p>Le bébé, lui, ne fait pas de pause.</p><p class="go"><kbd>Espace</kbd> reprendre <kbd>Échap</kbd> abandonner</p>`)); }
  function resume() { setSt('play'); panel.replaceChildren(); seq?.start(); last = performance.now(); }
  // boîte à musique en 7/8, évidemment
  function lullaby() { if (!audio.ctx) return { start() { }, stop() { } }; const bus = audio.bus(.9, audio.music), CH = [[52, 59, 64], [48, 55, 64], [43, 59, 62], [50, 57, 66]]; return new Sequencer(104, 2, (n, t) => { const s = n % 7, bar = n / 7 | 0, c = CH[bar % 4], q = G.mode === 'dodo' ? 1 : .45; if (s === 0 || s === 4) audio.tone({ f: midi(c[0]), type: 'sine', dur: 1.2, vol: .22 * q, t, bus }); audio.tone({ f: midi(c[s % 3] + 24), type: 'sine', dur: .5, vol: .055 * q, t, bus, verb: true }); if (s % 2 === 0 && (bar >> 2) % 2) audio.tone({ f: midi(LULL[(bar * 4 + s / 2) % 14] + 12), type: 'triangle', dur: .7, vol: .1 * q, t, bus, verb: true }); }); }

  const quit = r => { if (over) return; over = true; seq?.stop(); setSt('over'); done(r); }, MAP = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', Space: 'S', KeyA: 'L', KeyD: 'R', KeyW: 'U', KeyS: 'D' }, NK = Object.keys(NEEDS);
  const kd = e => {
    const c = e.code; if (c === 'Space' || c.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return;
    if (st === 'play') { const d = /^(Digit|Numpad)([1-4])$/.exec(c); if (d) return choose(NK[d[2] - 1]); if (c === 'Escape' || c === 'KeyP') return pause(); if (MAP[c]) { held.add(MAP[c]); key(MAP[c]); } return; }
    if (c === 'Space' || c === 'Enter') { if (st === 'intro' || st === 'end') begin(); else if (st === 'pause') resume(); } else if (c === 'Escape') { if (st === 'intro') quit({ quit: true }); else if (st === 'pause') quit(result); else if (st === 'end') quit(result); }
  };
  const ku = e => held.delete(MAP[e.code]), vis = () => !vis.off && pause(), hid = () => document.hidden && vis(), rs = () => room.resize(); ui.querySelectorAll('.bb-bar button').forEach(b => { b.onclick = () => { choose(b.dataset.k); b.blur(); }; });
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', vis); document.addEventListener('visibilitychange', hid); addEventListener('resize', rs); intro(); last = performance.now(); raf = requestAnimationFrame(loop);
  return {
    destroy() { dead = true; cancelAnimationFrame(raf); seq?.stop(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', vis); document.removeEventListener('visibilitychange', hid); removeEventListener('resize', rs); },
    dbg: { vis, begin, choose, key, held, get G() { return G; }, get st() { return st; }, get result() { return result; }, sim(s, bot) { cancelAnimationFrame(raf); const cx = audio.ctx; audio.ctx = null; for (let i = 0; i < s * 60 && st === 'play'; i++) { if (bot?.(G) === true) break; frame(1 / 60, true); } audio.ctx = cx; frame(0); return { st, t: +G.t.toFixed(1), cry: Math.round(G.cry), need: G.need, a: G.a?.k, n: G.n, sleep: Math.round(G.sleep) }; } },
  };
}
