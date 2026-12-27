// Commandes tactiles de chaque mini-jeu. mount() pose les boutons et renvoie une fonction appelée à chaque image (true : partie en cours).
// text : [sélecteur, texte reconnu, remplacement] pour les consignes de clavier.
import { E, press, button, stick, dirs, follow, down, up, tap } from './touch.js';

const LANES = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'], geo = { cx: 0, hw: 1 };
const arrow = r => `<svg viewBox="0 0 24 24" style="transform:rotate(${r}deg)"><path d="M12 20V5M5 12l7-7 7 7"/></svg>`;
const show = (e, v) => { if (e.hidden === !!v) e.hidden = !v; };

export const GAMES = {
  /* Tofu : le doigt déplace le tofu. On garde la vitesse maximale du clavier, donc la même difficulté. */
  tofu: {
    text: [['.tf-card li', /glisser sur la planche/, 'Fais glisser ton doigt pour déplacer le tofu.']],
    mount({ pad, h }) {
      const z = E('t-full'), D = h.dbg, st = {}; pad.append(z); let to = null, x0 = 0, g0 = 0;
      press(z, e => { x0 = e.clientX; g0 = D.G.x; to = g0; }, () => { to = null; }, e => { to = g0 + (e.clientX - x0) / innerWidth * 17; const lim = 5.5; if (Math.abs(to) > lim) { to = Math.sign(to) * lim; g0 = to; x0 = e.clientX; } });
      return on => { const G = D.G, d = on && to !== null ? to - (G.x + G.v / 11) : 0; follow(st, Math.abs(d) < .12 ? '' : d < 0 ? 'L' : 'R'); };
    },
  },

  /* Toilet Hero : on tape sur les pistes ; pile et câble de l'ampli au doigt. */
  toilet: {
    async prepare() {
      const { Stage, KEYS } = await import('../minigames/toilet-draw.js'); if (Stage.t) return; Stage.t = 1; KEYS.fill('');
      const rs = Stage.prototype.resize; Stage.prototype.resize = function () { rs.call(this); this.hw = Math.min(this.H * .6, this.W * .3); geo.cx = this.cx; geo.hw = this.hw; };
    },
    text: [
      ['.how p', /^Appuie/, 'Tape sur la piste quand la note arrive sur la lunette.'],
      ['.th-side p', /La touche/, 'Tapote la piste grise, sans lâcher les autres.'],
      ['.th-inc.wires>p:not(.n)', /Tourne la pile/, 'Déplace la pile avec un doigt, tourne-la avec les boutons : <b class="pl">+</b> sur <b class="pl">+</b>, <b class="mi">−</b> sur <b class="mi">−</b>.'],
      ['.th-inc.jack>p:not(.n)', /Amène la fiche/, 'Glisse la fiche avec un doigt jusque dans la prise, à fond.'],
      ['.th-inc.wires>p', /D F J K/, 'Remets tes pouces sur les pistes…'],
    ],
    mount({ pad, h, ui }) {
      const D = h.dbg, lanes = E('t-full'), batt = E('t-full'), tl = button(pad, 't-rot l', '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 3-6M9 2L7 6l5 2"/></svg>', 'KeyD'), tr = button(pad, 't-rot r', '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-3-6M15 2l2 4-5 2"/></svg>', 'KeyF');
      pad.prepend(lanes, batt);
      const lane = x => Math.max(0, Math.min(3, Math.floor((x - geo.cx) / (geo.hw * .5) + 2)));
      press(lanes, e => { const l = lane(e.clientX), G = D.G; if (G.inc?.k === 'corde' && l === G.broken) { tap('Space'); return null; } down(LANES[l]); return LANES[l]; }, (e, c) => { c && up(c); });
      const f = new Map(); let tw = null; const ang = () => { const [a, b] = [...f.values()]; return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; };
      press(batt, e => { f.set(e.pointerId, { x: e.clientX, y: e.clientY }); tw = f.size === 2 ? ang() : null; }, e => { f.delete(e.pointerId); tw = null; }, e => {
        const p = f.get(e.pointerId), I = D.G.inc; if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (I?.k !== 'pile' && I?.k !== 'ampli' || I.wait || I.cool > .45) return;
        const k = 1 / (ui.querySelector('.wires svg')?.getScreenCTM()?.a || .6) / f.size, c = v => Math.max(-40, Math.min(40, v)); I.x += c(dx * k * 1.15); I.y += c(dy * k * 1.15); if (f.size === 2 && I.k === 'pile') { const a = ang(); if (tw !== null) I.a += (a - tw + 540) % 360 - 180; tw = a; }
      });
      return on => { const k = on ? D.G.inc?.k : ''; show(lanes, k !== 'pile' && k !== 'ampli'); show(batt, k === 'pile' || k === 'ampli'); show(tl, k === 'pile'); show(tr, k === 'pile'); if (k !== 'pile' && k !== 'ampli') f.clear(); };
    },
  },

  /* Skate : joystick (on pousse tout seul), trois boutons. */
  skate: {
    text: [
      ['.sk-card h2', /^KevinPro/, 'Kevin Pro Skater'],
      ['.sk-card dl', /tournoyer/, '<dt>Joystick</dt><dd>diriger Kevin, et tournoyer en l\'air</dd><dt><kbd>Sauter</kbd></dt><dd>maintiens, puis lâche</dd><dt><kbd>Flip</kbd></dt><dd>en l\'air, avec ou sans direction</dd><dt><kbd>Grab</kbd></dt><dd>en l\'air, maintiens</dd>'],
      ['.sk-tasks em', /^Espace sur/, '« Sauter » sur le tremplin, puis « Flip »'], ['.sk-tasks em', /^Espace au/, '« Sauter » au bord, puis garde ← ou →'],
      ['.sk-tip', /pour pousser/, 'Pose ton pouce à gauche pour avancer'], ['.sk-tip', /^Espace lâche/, 'Lâche <kbd>Sauter</kbd> en haut du tremplin'], ['.sk-tip', /^F maintenant/, '<kbd>Flip</kbd> maintenant !'], ['.sk-tip', /^Espace au/, '<kbd>Sauter</kbd> au bord, puis tourne'],
    ],
    mount({ pad, h }) {
      const D = h.dbg, s = stick(pad), st = {}; let acc = 0; button(pad, 'b1', 'Sauter', 'Space'); button(pad, 'b2', 'Flip', 'KeyF'); button(pad, 'b3', 'Grab', 'KeyG');
      return on => {
        if (!on || !s.on) return follow(st, ''); if (D.P.m === 'air') return follow(st, dirs(s, .4));
        // au sol, on dose le virage : la touche est tenue une partie du temps, selon l'inclinaison du pouce
        const m = Math.min(1, Math.max(0, (Math.abs(s.x) - .16) / .7)); acc += m; const turn = acc >= 1; if (turn) acc -= 1; follow(st, (s.y > .72 ? 'D' : 'U') + (turn ? s.x < 0 ? 'L' : 'R' : ''));
      };
    },
  },

  /* Bébé : un bouton adapté à chaque geste, rien d'autre à l'écran. */
  bebe: {
    async prepare() { // écran très large : on dézoome pour garder toute la chambre (et la jauge du biberon) visible
      const { Room } = await import('../minigames/bebe-draw.js'); if (Room.t) return; Room.t = 1; const rs = Room.prototype.resize;
      Room.prototype.resize = function () { rs.call(this); const s = Math.max(this.ch / 720, this.cw / 2100) * this.d; if (s < this.s) { this.s = s; this.ox = this.cw * this.d / 2 - 650 * s; this.oy = (this.ch * this.d - 720 * s) / 2; } };
      const gs = Room.prototype.gestures; Room.prototype.gestures = function (G, T) { // chaque jauge descend sur le berceau, sans cacher le bébé ni passer sous les boutons
        const g = this.g, a = G.a?.k, bas = { couche: 128, biberon: 26, rot: 72, bercer: 62 }[a];
        if (bas) g.setTransform = () => { delete g.setTransform; const k = Math.min(1, this.cw / 900, a === 'biberon' ? (this.ch - 128) / 354 : 1) * this.d; g.setTransform(k, 0, 0, k, this.cw * this.d / 2 - 730 * k, (this.ch - bas) * this.d - 604 * k); };
        gs.call(this, G, T);
      };
    },
    text: [
      ['.bb-tip span', /^Tape les flèches/, 'Touche les flèches dans l\'ordre'], ['.bb-tip span', /^Maintiens Espace/, 'Maintiens pour monter : reste dans le vert'], ['.bb-tip span', /^Espace quand/, 'Tape quand le cercle blanc touche le rond'],
      ['.bb-tip span', /^← →/, 'Pousse quand la boule arrive au bout'], ['.bb-tip span', /BOUCLIER/, 'BOUCLIER !'], ['.bb-tip span', /^Espace ×/, 'Tape 7 fois : renvoie l\'aîné au lit !'],
    ],
    mount({ pad, h }) {
      const D = h.dbg, any = E('t-full'), big = button(pad, 't-big', ''), four = E('t-four'), two = E('t-two'); pad.prepend(any); pad.append(four, two);
      for (const z of [any, big]) press(z, () => { down('Space'); big.classList.add('in'); }, () => { up('Space'); big.classList.remove('in'); });
      for (const [c, r] of [['ArrowLeft', -90], ['ArrowUp', 0], ['ArrowDown', 180], ['ArrowRight', 90]]) button(four, '', arrow(r), c); for (const [c, r] of [['ArrowLeft', -90], ['ArrowRight', 90]]) button(two, '', arrow(r), c);
      let lab = null; return on => {
        const G = D.G, a = on ? G.a : null, m = !on ? '' : G.kid ? 'Au lit !' : a?.k === 'couche' ? a.pee > 0 ? 'Bouclier' : '4' : a?.k === 'biberon' ? 'Maintiens' : a?.k === 'rot' ? 'Tape' : a?.k === 'bercer' ? '2' : '';
        if (m === lab) return; lab = m; const b = m && m !== '4' && m !== '2'; if (b) big.firstChild.textContent = m; else up('Space'); show(any, b); show(big, b); show(four, m === '4'); show(two, m === '2');
      };
    },
  },

  /* Padel : joystick, frapper, lob. On touche un adversaire pour le choisir. */
  padel: {
    text: [
      ['.pd-card dl', /courir et viser/, '<div><dt>Joystick</dt><dd>courir et viser</dd></div><div><dt><kbd>Frapper</kbd></dt><dd>smash si la balle est haute</dd></div><div><dt><kbd>Lob</kbd></dt><dd>par-dessus</dd></div>'],
      ['.pd-tip', /^Espace servir/, '<kbd>Frapper</kbd> pour servir'], ['.pd-tip', /^Va dans/, 'Va dans le cercle, puis <kbd>Frapper</kbd> quand il se referme'],
    ],
    mount({ pad }) { const s = stick(pad), st = {}; button(pad, 'b1', 'Frapper', 'Space'); button(pad, 'b2', 'Lob', 'KeyF'); return on => follow(st, on ? dirs(s, .25) : ''); },
  },
};
