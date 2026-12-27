// Couche tactile. Chargée UNIQUEMENT sur téléphone ou tablette (voir la ligne dans index.html) : l'ordinateur ne la télécharge jamais.
// Elle ne modifie aucun jeu : elle envoie les touches que les jeux écoutent déjà, et réécrit à l'écran les consignes de clavier.
import { audio } from '../core/audio.js';
import { dialogKey, dialogOpen } from '../core/dialog.js';
import { keys, frozen, getTarget } from '../world/overworld.js';
import { MINIGAMES } from '../minigames/index.js';
import { HEROS } from '../data/personnages.js';
import * as people from '../data/collegues.js';
import { GAMES } from './games.js';

const $ = s => document.querySelector(s), root = document.documentElement;
export const E = (c, h = '', t = 'div') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };

/* ── Page : plein écran, pas de zoom ni de défilement ── */
for (const n of ['apple-mobile-web-app-capable', 'mobile-web-app-capable']) { const m = document.createElement('meta'); m.name = n; m.content = 'yes'; document.head.append(m); }
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/touch.css', import.meta.url); css.onload = () => fitAll(); document.head.append(css);
root.classList.add('touch'); $('#title .small').textContent = 'Joue à l\'horizontale. Mets le son.';
const scrollable = t => t.closest?.('.t-scroll');
addEventListener('touchmove', e => { if (!scrollable(e.target)) e.preventDefault(); }, { passive: false });
for (const n of ['gesturestart', 'dblclick', 'contextmenu']) addEventListener(n, e => e.preventDefault());
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone : du son même avec le bouton silencieux
const wake = () => audio.unlock();
for (const n of ['touchend', 'click']) addEventListener(n, wake, true);
// Android : plein écran et sens paysage au premier appui (l'iPhone ne le permet pas aux sites)
$('#menu').addEventListener('click', () => { if (!document.fullscreenElement && root.requestFullscreen) root.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => { }); });

/* ── Envoi de touches ── */
export const down = code => dispatchEvent(new KeyboardEvent('keydown', { code, key: '', cancelable: true }));
export const up = code => dispatchEvent(new KeyboardEvent('keyup', { code, key: '' }));
export const tap = code => { down(code); up(code); };

/* ── Calque des commandes ── */
const pad = E('t-pad'); pad.id = 'touch'; document.body.append(pad);
pad.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
const turn = E('t-turn', '<div><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="19" y="6" width="26" height="46" rx="5"/><path d="M8 40v14h14M8 54c8 6 34 8 46-8"/></svg><b>Tourne ton téléphone</b><p>Le jeu se joue à l\'horizontale. Si l\'écran ne tourne pas, désactive le verrouillage de la rotation.</p></div>'); document.body.append(turn);

// press(el, début, fin) : suit un doigt, même s'il sort du bouton
export function press(el, on, off, move) {
  const ids = new Map();
  el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { } ids.set(e.pointerId, on?.(e) ?? null); el.classList.add('in'); });
  const end = e => { if (!ids.has(e.pointerId)) return; const v = ids.get(e.pointerId); ids.delete(e.pointerId); if (!ids.size) el.classList.remove('in'); off?.(e, v); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  if (move) el.addEventListener('pointermove', e => ids.has(e.pointerId) && move(e, ids.get(e.pointerId)));
  return el;
}
export function button(parent, cls, label, code) { const b = E('t-btn ' + cls, `<span>${label}</span>`); if (code) press(b, () => { down(code); }, () => { up(code); }); parent.append(b); return b; }
// Joystick : la base se place sous le pouce. x et y vont de -1 à 1.
export function stick(parent) {
  const z = E('t-zone', '<div class="t-base"><i></i></div>'), base = z.firstChild, nub = base.firstChild, s = { x: 0, y: 0, on: false, el: z }, R = 46; let ox = 0, oy = 0, id = null;
  const set = (x, y) => { const l = Math.hypot(x, y), k = l > R ? R / l : 1; if (l > R * 1.5) { ox += x * (1 - R * 1.5 / l); oy += y * (1 - R * 1.5 / l); place(); } s.x = x * k / R; s.y = y * k / R; nub.style.transform = `translate(${x * k}px,${y * k}px)`; };
  const place = () => { const r = z.getBoundingClientRect(); base.style.left = ox - r.left + 'px'; base.style.top = oy - r.top + 'px'; };
  press(z, e => { if (id !== null) return; id = e.pointerId; s.on = true; ox = e.clientX; oy = e.clientY; base.style.bottom = 'auto'; place(); set(0, 0); }, e => { if (e.pointerId !== id) return; id = null; s.on = false; s.x = s.y = 0; nub.style.transform = ''; base.removeAttribute('style'); }, e => e.pointerId === id && set(e.clientX - ox, e.clientY - oy));
  parent.append(z); return s;
}
// 8 directions à partir du joystick
export function dirs(s, dead = .32) { const l = Math.hypot(s.x, s.y); if (l < dead) return ''; const c = s.x / l, d = s.y / l; return (c < -.383 ? 'L' : c > .383 ? 'R' : '') + (d < -.383 ? 'U' : d > .383 ? 'D' : ''); }
export const ARROW = { L: 'ArrowLeft', R: 'ArrowRight', U: 'ArrowUp', D: 'ArrowDown' };
export function follow(state, want) { for (const k of 'LRUD') { const w = want.includes(k); if (w !== !!state[k]) { state[k] = w; (w ? down : up)(ARROW[k]); } } }

/* ── Bureaux ── */
let tick = null, game = null;
function world() {
  pad.replaceChildren(); pad.dataset.m = 'world'; const s = stick(pad), talk = E('t-talk'); press(talk, () => { tap('Space'); }); pad.append(talk);
  const snd = E('t-btn t-snd', ''), icon = () => { snd.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${audio.muted ? '<path d="M16 9l5 6M21 9l-5 6"/>' : '<path d="M16 9c2 2 2 4 0 6M18 6c4 4 4 8 0 12"/>'}</svg>`; }; icon(); snd.setAttribute('aria-label', 'Son'); press(snd, () => { audio.toggleMute(); icon(); }); pad.append(snd);
  let lab = null; const mine = {}, hold = (c, v) => { if (v) { keys.add(c); mine[c] = 1; } else if (mine[c]) { keys.delete(c); mine[c] = 0; } }; // ne touche pas aux touches d'un vrai clavier
  tick = () => {
    const play = !$('#hud').hidden && !frozen; pad.classList.toggle('off', !play);
    const d = play ? dirs(s, .22) : ''; for (const k of 'LRUD') hold(ARROW[k], d.includes(k)); // pas de course au joystick : trop rapide sur un petit écran
    const t = play && getTarget(), l = t ? (t.kind === 'obj' ? 'Regarder' : t.kind === 'gate' ? 'Ouvrir' : `Parler à ${t.name}`) : ''; if (l !== lab) { lab = l; if (l) talk.textContent = l; talk.classList.toggle('on', !!l); }
  };
}
// Dialogues : on touche n'importe où pour continuer. Avec un choix à l'écran, seuls les boutons répondent.
$('#dialog').addEventListener('click', e => { if ($('#choices').children.length && !e.target.closest('button')) e.stopImmediatePropagation(); }, true);
$('#world').addEventListener('click', e => { if (dialogOpen() && !e.target.closest('#dialog') && !$('#choices').children.length) dialogKey('Space'); });

/* ── Consignes : le clavier disparaît, les touches deviennent des boutons ── */
const CODE = { 'Espace': 'Space', 'Échap': 'Escape', 'R': 'KeyR' }, CARDS = '.tf-card,.th-poster,.sk-card,.bb-card,.pd-card';
function goButtons(go) {
  const list = []; let code = null; for (const n of [...go.childNodes]) { if (n.nodeName === 'KBD') code = CODE[n.textContent] || null; else if (n.nodeType === 3 && n.data.trim() && code) { list.push([code, n.data.trim()]); code = null; } }
  go.className = 't-go'; go.replaceChildren(...list.map(([c, l], i) => { const b = E(i ? '' : 'main', '', 'button'); b.textContent = l[0].toUpperCase() + l.slice(1); b.onclick = e => { e.stopPropagation(); wake(); tap(c); }; return b; }));
}
function fit(card) { // la carte est réduite juste ce qu'il faut pour tenir dans l'écran
  let z = 1; const cs = getComputedStyle(pad), W = innerWidth - 2 * Math.max(parseFloat(cs.paddingLeft), parseFloat(cs.paddingRight)) - 12, H = innerHeight - 16;
  for (let i = 0; i < 8; i++) { card.style.setProperty('--z', z); card.style.scale = z; card.style.width = 'max-content'; card.style.maxWidth = Math.min(W / z, 880) + 'px'; const k = Math.min(H / card.offsetHeight, W / card.offsetWidth) / z; if (k >= .999) break; z *= Math.max(.7, i > 5 ? k : Math.sqrt(k) * .995); }
}
const watch = new ResizeObserver(l => requestAnimationFrame(() => { for (const { target: c } of l) if (c.isConnected && c.offsetHeight * (parseFloat(c.style.scale) || 1) > innerHeight - 14) fit(c); })); // police ou image arrivée après coup
const fitAll = () => document.querySelectorAll(CARDS).forEach(fit);
function adapt(n) {
  const all = s => [...(n.matches?.(s) ? [n] : []), ...n.querySelectorAll(s)];
  for (const [sel, re, html] of game?.def.text || []) for (const e of all(sel)) if (re.test(e.textContent)) e.innerHTML = typeof html === 'function' ? html(e) : html;
  all('.go').forEach(goButtons); all(CARDS).forEach(c => { fit(c); watch.observe(c); });
}
const obs = new MutationObserver(list => { const seen = new Set(); for (const m of list) if (!seen.has(m.target) && [...m.addedNodes].some(a => a.nodeType === 1)) { seen.add(m.target); if (m.target.isConnected) adapt(m.target); } obs.takeRecords(); });
obs.observe($('#stage'), { childList: true, subtree: true });

/* ── Mini-jeux : on enveloppe leur démarrage pour poser les bonnes commandes ── */
for (const [id, M] of Object.entries(MINIGAMES)) {
  const load = M.load, def = GAMES[id];
  M.load = async () => {
    const mod = await load(); await def.prepare?.();
    return { ...mod, start(r, o) {
      game = { def }; const h = mod.start(r, o), ui = r.querySelector('[data-st]') || r.querySelector('.' + id) || r.lastElementChild; game.h = h; game.ui = ui; pad.replaceChildren(); pad.dataset.m = id;
      const play = def.mount({ pad, h, ui }), ps = E('t-btn t-pause', '<svg viewBox="0 0 24 24"><path d="M7 5v14M17 5v14"/></svg>'); ps.setAttribute('aria-label', 'Pause'); press(ps, () => { tap('Escape'); }); pad.append(ps); adapt(r);
      let was = false; tick = () => { const on = ui.dataset.st === 'play'; pad.classList.toggle('off', !on); if (on || was) play?.(on); was = on; };
      const kill = h.destroy; h.destroy = () => { try { kill.call(h); } finally { play?.(false); game = null; world(); } }; return h;
    } };
  };
}
/* ── Répliques qui citent le clavier ── */
const swap = a => a?.forEach((t, i) => { if (typeof t !== 'string') return; a[i] = t.replace(/Flèches pour marcher, Maj pour courir, Espace pour parler aux gens/, 'Pouce gauche pour marcher, bouton de droite pour parler aux gens').replace(/Espace en haut du tremplin, puis F\b/, '« Sauter » en haut du tremplin, puis « Flip »'); });
for (const v of [...Object.values(people), HEROS]) if (Array.isArray(v)) for (const p of v) for (const a of Object.values(p || {})) if (Array.isArray(a)) swap(a);

/* ── Rotation de l'écran ── */
const flip = matchMedia('(orientation: portrait)'), onFlip = () => { if (flip.matches) { keys.clear(); if (game?.ui.dataset.st === 'play') tap('Escape'); } setTimeout(fitAll, 60); setTimeout(fitAll, 400); };
flip.addEventListener('change', onFlip); addEventListener('resize', () => setTimeout(fitAll, 30)); document.fonts?.addEventListener?.('loadingdone', fitAll);
// Un vrai clavier est branché : on range les boutons jusqu'au prochain contact
addEventListener('keydown', e => e.isTrusted && root.classList.add('t-kbd')); addEventListener('touchstart', () => root.classList.remove('t-kbd'), true);

world(); (function loop() { requestAnimationFrame(loop); tick?.(); })();
