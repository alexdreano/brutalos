import { audio, worldMusic } from './core/audio.js';
import { say, dialogKey, dialogOpen } from './core/dialog.js';
import { world, player, keys, freeze, frozen, getTarget, facePlayer, gateOwner, setNext, playerLow } from './world/overworld.js';
import { HEROS, QUEST_END } from './data/personnages.js';
import { MINIGAMES } from './minigames/index.js';

const $ = s => document.querySelector(s), KEY = 'deezer-quest'; // ancien nom gardé exprès : le changer effacerait les parties en cours
const blank = () => ({ flags: {}, best: {}, pos: null });
let save = blank(); try { save = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
let screen = 'title', game = null;

function refreshHud() {
  const n = HEROS.find(h => !save.flags[h.id]); setNext(n); $('#quest-text').textContent = n ? n.quest : QUEST_END;
  $('#badges').replaceChildren(...HEROS.map(h => { const b = document.createElement('b'); b.textContent = h.icon; b.title = h.badge; b.classList.toggle('on', !!save.flags[h.id]); return b; }));
}
/* ── Transition façon combat Pokémon ── */
function wipe(out) {
  const c = $('#wipe'), g = c.getContext('2d'), W = c.width = 24, H = c.height = 14; c.hidden = false;
  const o = []; let a = 0, b = 0, x1 = W - 1, y1 = H - 1; while (a <= x1 && b <= y1) { for (let i = a; i <= x1; i++) o.push([i, b]); for (let i = b + 1; i <= y1; i++) o.push([x1, i]); if (b < y1) for (let i = x1 - 1; i >= a; i--) o.push([i, y1]); if (a < x1) for (let i = y1 - 1; i > b; i--) o.push([a, i]); a++; b++; x1--; y1--; }
  g.fillStyle = '#0c0616'; if (!out) { g.fillRect(0, 0, W, H); o.reverse(); }
  return new Promise(r => { const t0 = performance.now(), D = out ? 650 : 420; let k = 0; const f = () => { const p = Math.min(1, (performance.now() - t0) / D); while (k < p * o.length) { const [x, y] = o[k++]; out ? g.fillRect(x, y, 1, 1) : g.clearRect(x, y, 1, 1); } if (p < 1) setTimeout(f, 12); else { if (!out) c.hidden = true; r(); } }; f(); });
}
async function launch(id) {
  const M = MINIGAMES[id], root = $('#stage'); audio.battle(); worldMusic.stop(); await Promise.all([wipe(true), audio.heal(true)]); audio.busy = true; world.pause(); screen = 'game'; root.replaceChildren(); root.hidden = false;
  let mod; try { mod = await M.load(); } catch (e) { console.error(e); }
  const res = await new Promise(done => {
    if (!mod) { const t = document.createElement('div'); t.className = 'mg-toast'; t.textContent = "Le mini-jeu n'a pas pu se charger. Vérifie ta connexion internet, puis réessaie."; root.append(t); setTimeout(() => done({ error: true, net: true }), 3500); wipe(false); return; }
    game = mod.start(root, { best: save.best[id] || 0, done }); wipe(false);
  });
  await wipe(true); game?.destroy?.(); game = null; audio.busy = false; root.replaceChildren(); root.hidden = true; screen = 'play'; world.resume(); worldMusic.start(); await wipe(false);
  if (res.score > (save.best[id] || 0)) save.best[id] = res.score; store(); return res;
}
async function giveBadge(h) { save.flags[h.id] = true; store(); audio.badge(); refreshHud(); await say({}, [`Tu obtiens le ${h.badge} ${h.icon} !`]); if (world.map.gates.some(g => g.id === h.id)) audio.door(); }
async function talkHero(n) {
  const h = n.h, P = { name: h.name, look: h.look }, M = MINIGAMES[h.game], done = save.flags[h.id];
  if (!M) { await say(P, done ? h.after : h.before); if (!done) await giveBadge(h); return; }
  const best = save.best[h.game];
  const lines = done ? [...h.after, ...(best ? [`Ton record : ${M.unit(best)}.`] : [])] : h.before;
  if (await say(P, lines, { ask: done ? h.askAgain : h.ask }) !== 0) return;
  const r = await launch(h.game); if (r.quit) return;
  if (r.error) { if (!done && !r.net) { await say({}, ["Ton appareil n'affiche pas la 3D. Tant pis pour l'épreuve, le badge est offert."]); await giveBadge(h); } return; }
  if (r.won) { await say(P, done ? [`${M.unit(r.score)}. Pas mal du tout.`] : h.win); if (!done) await giveBadge(h); }
  else { await say(P, done ? h.lose : h.pity); if (!done) await giveBadge(h); } // une partie jouée suffit pour le badge
}
async function interact() {
  const t = getTarget(); if (!t) return; freeze(true); audio.select();
  try {
    if (t.kind === 'hero') { facePlayer(t); await talkHero(t); }
    else if (t.kind === 'npc') { facePlayer(t); await say({ name: t.name, look: t.look }, t.name.startsWith('Martine') && !t.i++ ? t.lines : [t.lines[t.i++ % t.lines.length]]); }
    else if (t.kind === 'gate') { const o = gateOwner(t.id); audio.no(); await say({}, [`Portique verrouillé. Il faut le ${o.badge} ${o.icon}, et c'est ${o.name} qui le donne.`]); }
    else await say({}, [t.say]);
  } finally { freeze(false); save.pos = { x: player.x, y: player.y, dir: player.dir }; store(); }
}
/* ── Écran titre ── */
let items = [], sel = 0;
function menu(list) { items = list; sel = 0; $('#menu').replaceChildren(...list.map((m, i) => { const b = document.createElement('button'); b.textContent = m.t; b.onmouseenter = () => { sel = i; mark(); }; b.onclick = () => { audio.unlock(); audio.ok(); m.f(); }; return b; })); mark(); }
const mark = () => [...$('#menu').children].forEach((b, i) => b.classList.toggle('sel', i === sel));
function mainMenu() { const has = Object.keys(save.flags).length || save.pos; menu([...(has ? [{ t: 'Continuer', f: play }] : []), { t: 'Nouvelle partie', f: () => has ? menu([{ t: 'Garder ma partie', f: mainMenu }, { t: 'Tout effacer et recommencer', f: () => { save = blank(); store(); play(); } }]) : play() }]); }
// Pendant la balade, on charge les mini-jeux (et le moteur 3D) l'un après l'autre pour qu'ils démarrent sans attente.
let warm = false;
function preload() { if (warm) return; warm = true; setTimeout(async () => { for (const M of Object.values(MINIGAMES)) try { await M.load(); } catch { } }, 2500); }
function play() { preload(); screen = 'play'; $('#title').hidden = true; $('#hud').hidden = false; refreshHud(); world.setMode('play', save.pos); worldMusic.start(); }

addEventListener('keydown', e => {
  audio.unlock(); if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.key.toLowerCase() === 'm' && !e.repeat) audio.toggleMute();
  if (screen === 'title') { if (e.repeat) return; const n = items.length; if (/ArrowUp|KeyW/.test(e.code)) { sel = (sel + n - 1) % n; audio.select(); } else if (/ArrowDown|KeyS/.test(e.code)) { sel = (sel + 1) % n; audio.select(); } else if (/Space|Enter/.test(e.code)) { e.preventDefault(); audio.ok(); return items[sel].f(); } mark(); return; }
  if (screen !== 'play') return;
  if (dialogOpen()) { if (!e.repeat) { e.preventDefault(); dialogKey(e.code); } return; }
  if (frozen) return;
  if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) interact(); return; }
  keys.add(e.code);
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear()); addEventListener('pointerdown', () => audio.unlock());
addEventListener('pagehide', () => { if (screen !== 'title') { save.pos = { x: player.x, y: player.y, dir: player.dir }; store(); } });

say.placeTop = playerLow; world.init(() => save.flags); mainMenu();
// Raccourci pratique : ?jeu=tofu ou ?jeu=toilet lance directement un mini-jeu.
const q = new URLSearchParams(location.search).get('jeu');
if (MINIGAMES[q]) { play(); freeze(true); (async () => { let r; do { r = await launch(q); } while (!r.quit && !r.error); freeze(false); })(); }
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.DQ = { world, player, keys, get save() { return save; }, get game() { return game; }, launch };
