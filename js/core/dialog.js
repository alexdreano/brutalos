import { audio } from './audio.js';
import { drawPortrait } from '../world/people.js';
const $ = s => document.querySelector(s);
const box = $('#dialog'), who = $('#who'), text = $('#text'), next = $('#next'), choices = $('#choices'), por = $('#portrait');
let cur = null;
export const dialogOpen = () => !!cur;

// say({name, look}, ['ligne', …], {ask, options}) → Promise(index du choix ou undefined)
export function say(p, lines, { ask, options } = {}) {
  return new Promise(res => {
    const q = lines.map(t => ({ t })); if (ask) q.push({ t: ask, options: options || ['Oui', 'Pas maintenant'] });
    cur = { p, q, i: -1, res, voice: 0.7 + ((p.name || '').length * 37 % 10) / 12 }; box.hidden = false; box.classList.toggle('top', !!say.placeTop?.()); document.querySelector('#keys').style.visibility = 'hidden';
    por.hidden = !p.look; who.textContent = p.name || ''; who.hidden = !p.name; advance();
  });
}
function advance() {
  const c = cur; c.i++;
  if (c.i >= c.q.length) return close();
  c.n = 0; c.full = c.q[c.i].t; c.done = false; text.textContent = ''; choices.replaceChildren(); next.classList.remove('on');
  clearInterval(c.timer); c.timer = setInterval(tick, 24); face(0);
}
function face(m) { if (cur?.p.look) drawPortrait(por, cur.p.look, { mouth: m, blink: Math.random() < .06 }); }
function tick() {
  const c = cur; if (!c) return; c.n++;
  text.textContent = c.full.slice(0, c.n); const ch = c.full[c.n - 1];
  if (c.n % 3 === 1 && /\p{L}/u.test(ch || '')) audio.blip(c.voice);
  if (c.n % 5 === 0) face((c.n / 5) % 2);
  if (c.n >= c.full.length) finish();
}
function finish() {
  const c = cur; clearInterval(c.timer); c.done = true; text.textContent = c.full; face(0);
  const o = c.q[c.i].options;
  if (!o) return next.classList.add('on');
  c.sel = 0; o.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => close(i); b.onmouseenter = () => { c.sel = i; mark(); }; choices.append(b); }); mark();
}
const mark = () => [...choices.children].forEach((b, i) => b.classList.toggle('sel', i === cur.sel));
function close(v) { const c = cur; clearInterval(c.timer); cur = null; box.hidden = true; document.querySelector('#keys').style.visibility = ''; if (v !== undefined) audio.ok(); c.res(v); }
export function dialogKey(code) {
  const c = cur; if (!c) return;
  if (['Space', 'Enter', 'NumpadEnter', 'KeyE'].includes(code)) { if (!c.done) finish(); else if (c.q[c.i].options) close(c.sel); else { audio.select(); advance(); } }
  else if (c.done && c.q[c.i].options && /Arrow|Key[WASD]/.test(code)) { const n = c.q[c.i].options.length; c.sel = (c.sel + (/Left|Up|KeyA|KeyW/.test(code) ? n - 1 : 1)) % n; audio.select(); mark(); }
  else if (code === 'Escape' && c.q[c.i].options && c.done) close(1);
}
box.addEventListener('click', e => { if (!e.target.closest('button')) dialogKey('Space'); });
