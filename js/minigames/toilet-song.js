// « Quarante-Sept Minutes » — morceau original, composé en code et joué par des synthés.
import { audio, midi } from '../core/audio.js';
export const BPM = 136, STEP = 60 / BPM / 4;          // une double-croche
const e8 = (a, l = 2) => a.map((n, i) => [i * 2, n, l]);
const RIFF = [[[0, 64, 3], [3, 67, 3], [6, 69, 2], [8, 71, 3], [11, 69, 3], [14, 67, 2]], [[0, 64, 3], [3, 67, 3], [6, 69, 2], [8, 74, 4], [12, 71, 4]], [[0, 64, 3], [3, 67, 3], [6, 69, 2], [8, 71, 3], [11, 69, 3], [14, 67, 2]], [[0, 69, 2], [2, 67, 2], [4, 64, 4], [8, 62, 2], [10, 64, 6]]];
const VERSE = [[[0, 64, 4], [4, 67, 2], [6, 64, 2], [8, 69, 4], [12, 67, 4]], [[0, 71, 6], [8, 69, 2], [10, 67, 2], [12, 64, 4]], [[0, 64, 4], [4, 67, 2], [6, 64, 2], [8, 69, 4], [12, 71, 4]], [[0, 74, 4], [4, 71, 4], [8, 69, 8]], [[0, 64, 4], [4, 67, 2], [6, 64, 2], [8, 69, 4], [12, 67, 4]], [[0, 71, 6], [8, 69, 2], [10, 67, 2], [12, 64, 4]], [[0, 67, 4], [4, 69, 2], [6, 71, 2], [8, 74, 4], [12, 71, 4]], [[0, 76, 4], [4, 74, 2], [6, 71, 2], [8, 69, 2], [10, 67, 2], [12, 64, 4]]];
const CHORUS = [[[0, 79, 8], [8, 76, 4], [12, 79, 4]], [[0, 74, 8], [8, 71, 4], [12, 74, 4]], [[0, 78, 6], [6, 76, 2], [8, 74, 4], [12, 69, 4]], [[0, 71, 4], [4, 74, 4], [8, 76, 8]], [[0, 79, 8], [8, 76, 2], [10, 79, 2], [12, 84, 4]], [[0, 83, 8], [8, 79, 4], [12, 74, 4]], [[0, 81, 4], [4, 78, 4], [8, 81, 4], [12, 78, 4]], [[0, 76, 12]]];
const BRIDGE = [[[0, 64, 4], [8, 67, 4]], [[0, 69, 4], [8, 67, 4]], [[0, 71, 8], [8, 74, 8]], [[0, 76, 12]]];
const SOLO = [e8([76, 79, 83, 79, 76, 79, 83, 79]), e8([72, 76, 79, 76, 72, 76, 79, 84]), e8([74, 78, 81, 78, 74, 78, 81, 86]), [[0, 88, 6], [6, 86, 2], [8, 83, 4], [12, 79, 4]], [[0, 76, 1], [1, 78, 1], [2, 79, 2], [4, 76, 1], [5, 78, 1], [6, 79, 2], [8, 81, 2], [10, 79, 2], [12, 78, 2], [14, 76, 2]], [[0, 79, 1], [1, 81, 1], [2, 83, 2], [4, 79, 1], [5, 81, 1], [6, 83, 2], [8, 84, 2], [10, 83, 2], [12, 81, 2], [14, 79, 2]], e8([81, 78, 74, 78, 81, 83, 84, 86]), [[0, 88, 12]]];
const E = 40, G = 43, A = 45, C = 48, D = 50, B = 47;
export const SECTIONS = [
  { n: 'Intro', lead: RIFF, ch: [E, E, E, E], fx: 'intro' }, { n: 'Couplet', lead: VERSE, ch: [E, G, E, D, E, G, C, E], fx: 'verse' }, { n: 'Refrain', lead: CHORUS, ch: [C, G, D, E, C, G, D, E], fx: 'chorus' },
  { n: 'Couplet', lead: VERSE, ch: [E, G, E, D, E, G, C, E], fx: 'verse' }, { n: 'Refrain', lead: CHORUS, ch: [C, G, D, E, C, G, D, E], fx: 'chorus' }, { n: 'La Goutte', lead: BRIDGE, ch: [E, A, G, B], fx: 'bridge' },
  { n: 'Solo du Trône', lead: SOLO, ch: [E, C, D, E, E, G, D, E], fx: 'solo' }, { n: 'Dernier refrain', lead: CHORUS, ch: [C, G, D, E, C, G, D, E], fx: 'chorus' }, { n: 'Final', lead: [RIFF[0], [[0, 64, 14]]], ch: [E, E], fx: 'end' },
];
export const LEAD = [], BARS = [];
for (const s of SECTIONS) s.lead.forEach((bar, i) => { const b = BARS.length; BARS.push({ s, i, root: s.ch[i % s.ch.length], last: i === s.lead.length - 1 }); if (!i) s.bar = b; for (const [st, n, l] of bar) LEAD.push({ step: b * 16 + st, n, len: l, sec: s }); });
export const STEPS = BARS.length * 16, DUR = STEPS * STEP;

/* Partition : la hauteur des notes donne la piste (grave à gauche, aigu à droite). */
export function chart(diff) {
  const out = []; let lastS = -99, lastLane = -1, lastN = 0;
  for (const s of SECTIONS) {
    const L = LEAD.filter(n => n.sec === s), hs = [...new Set(L.map(n => n.n))].sort((a, b) => a - b);
    for (const n of L) {
      const gap = [4, 2, 1][diff]; if (n.step - lastS < gap || (diff === 0 && n.step % 4) || (diff === 1 && n.step % 2 && n.step - lastS < 3)) continue;
      let lane = Math.min(3, Math.floor(hs.indexOf(n.n) / hs.length * 4)); if (lane === lastLane && n.n !== lastN) lane += n.n > lastN ? (lane < 3 ? 1 : -1) : (lane > 0 ? -1 : 1);
      const hold = n.len >= 6 ? (n.len - (diff === 2 ? 1 : 2)) * STEP : 0, t = n.step * STEP; out.push({ t, lane, hold, step: n.step });
      const dbl = diff && ['chorus', 'end'].includes(s.fx) && n.step % 16 === 0 || (diff === 2 && s.fx === 'chorus' && n.step % 8 === 0 && n.len >= 4); if (dbl) out.push({ t, lane: lane > 1 ? lane - 2 : lane + 2, hold, step: n.step });
      lastS = n.step; lastLane = lane; lastN = n.n;
    }
  }
  return out;
}

/* ── Le groupe ── */
export class Band {
  constructor() {
    const c = audio.ctx; this.c = c; this.out = audio.bus(.85, audio.master); this.gtr = audio.bus(1, this.out); // tout ce qui passe par l'ampli
    this.leadGate = audio.bus(1, this.gtr);
    const curve = k => { const a = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; a[i] = Math.tanh(x * k); } return a; };
    const amp = (k, lp, vol, dest) => { const i = c.createGain(), w = c.createWaveShaper(), hp = c.createBiquadFilter(), f = c.createBiquadFilter(), m = c.createBiquadFilter(), g = c.createGain(); w.curve = curve(k); w.oversample = '2x'; hp.type = 'highpass'; hp.frequency.value = 90; f.type = 'lowpass'; f.frequency.value = lp; m.type = 'peaking'; m.frequency.value = 900; m.gain.value = 4; m.Q.value = .7; g.gain.value = vol; i.connect(w).connect(hp).connect(m).connect(f).connect(g).connect(dest); return [i, g]; };
    [this.rh] = amp(9, 3100, .13, this.gtr); let lg;[this.ld, lg] = amp(6, 4200, .2, this.leadGate);
    const d = c.createDelay(1), fb = c.createGain(), wet = c.createGain(); d.delayTime.value = STEP * 3; fb.gain.value = .3; wet.gain.value = .3; lg.connect(d); d.connect(fb).connect(d); d.connect(wet).connect(this.leadGate); lg.connect(audio.verb); this.nodes = new Set();
  }
  osc(type, f, t, d, v, dest, det = 0, vib) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.setValueAtTime(v, Math.max(t + .006, t + d - .03)); g.gain.linearRampToValueAtTime(0, t + d); if (vib) { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = 5.6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(22, t + Math.min(d, .5)); l.connect(a).connect(o.detune); l.start(t); l.stop(t + d); } o.connect(g).connect(dest); o.start(t); o.stop(t + d + .01); this.nodes.add(o); o.onended = () => this.nodes.delete(o); return o; }
  chord(r, t, d, v = .3) { for (const [n, k] of [[0, 1], [7, .8], [12, .7]]) { this.osc('sawtooth', midi(r + n), t, d, v * k, this.rh, -6); this.osc('sawtooth', midi(r + n), t, d, v * k * .8, this.rh, 7); } }
  step(n, t) { // joue la double-croche n à l'instant audio t
    const b = BARS[n >> 4]; if (!b) return; const s = n % 16, fx = b.s.fx, r = b.root, o = this.out, S = STEP;
    const kick = (v = .85) => { audio.tone({ f: 150, to: 44, type: 'sine', dur: .2, vol: v, t, bus: o }); audio.noise({ dur: .012, vol: .25, f: 2500, t, bus: o }); }, snare = (v = .5) => { audio.noise({ dur: .17, vol: v, type: 'highpass', f: 1300, t, bus: o, verb: true }); audio.tone({ f: 240, to: 150, type: 'triangle', dur: .11, vol: v, t, bus: o }); }, hat = (v = .1, d = .04) => audio.noise({ dur: d, vol: v, f: 8000, t, bus: o });
    if (s === 0 && b.i === 0 && fx !== 'bridge') audio.noise({ dur: 1.5, vol: .28, f: 5200, t, bus: o, verb: true });
    const fill = b.last && s >= 12 && fx !== 'end';
    if (fx === 'intro') { if (b.i > 1) { if (s === 0 || s === 10) kick(); if (s % 4 === 0) hat(); if (b.last && s >= 8 && s % 2 === 0) snare(.25 + s * .02); } else if (s % 4 === 0) hat(.12); }
    else if (fx === 'verse') { if (s === 0 || s === 6 || s === 8) kick(); if (s === 4 || s === 12) snare(); if (s % 2 === 0) hat(s % 4 ? .06 : .1); }
    else if (fx === 'chorus') { if ([0, 3, 8, 10, 11].includes(s)) kick(); if (s === 4 || s === 12) snare(.6); if (s % 4 === 0) hat(.2, .16); }
    else if (fx === 'solo') { if (s % 4 === 0) kick(); if (s === 4 || s === 12) snare(.6); if (s % 2 === 0) hat(.12, .06); }
    else if (fx === 'bridge') { if (s % 8 === 0 || s === 5) { audio.tone({ f: 900 + (s * 97 % 400), to: 1900, type: 'sine', dur: .09, vol: .22, t, bus: o, verb: true }); } if (s === 0) kick(.5); if (b.last) { if (s % 2 === 0) snare(.12 + s * .025); if (s === 8) audio.noise({ dur: 1, vol: .35, type: 'bandpass', f: 400, to: 2600, attack: .7, t, bus: o }); } }
    else if (fx === 'end') { if (b.i === 0) { if (s % 4 === 0) kick(); if (s === 4 || s === 12) snare(); hat(.06); } else if (s === 0) { kick(1); snare(.6); audio.noise({ dur: 2.4, vol: .35, f: 4200, t, bus: o, verb: true }); } }
    if (fill && s % 1 === 0 && fx !== 'bridge') { snare(.3); audio.tone({ f: 260 - s * 9, to: 80, type: 'sine', dur: .14, vol: .5, t, bus: o }); }
    // basse
    const bass = (f, d) => { this.osc('sawtooth', midi(f - 12), t, d, .1, o); this.osc('triangle', midi(f - 12), t, d, .3, o); };
    if (fx === 'bridge') { if (s % 8 === 0) bass(r, S * 6); } else if (fx === 'end' && b.i) { if (!s) bass(r, S * 14); } else if (fx !== 'intro' || b.i > 1) { if (s % 2 === 0) bass(s === 14 ? r + 7 : r, S * 1.7); }
    // guitare rythmique
    if (fx === 'verse' || fx === 'end' && !b.i) { if ([0, 3, 6, 8, 11, 14].includes(s)) this.chord(r, t, S * (s === 0 || s === 8 ? 1.6 : 1), .26); } else if (fx === 'chorus') { if (s === 0 || s === 6 || s === 12) this.chord(r, t, S * (s === 12 ? 3.6 : 5.6), .32); } else if (fx === 'solo') { if (s % 2 === 0) this.chord(r, t, S * 1.1, .22); } else if (fx === 'end' && !s) this.chord(r, t, S * 15, .36); else if (fx === 'intro' && b.i > 1 && s === 0) this.chord(r, t, S * 7, .25);
    for (const n2 of LEAD_AT[n] || []) { const d = n2.len * S * .96; this.osc('sawtooth', midi(n2.n), t, d, .3, this.ld, -4, n2.len >= 4); this.osc('square', midi(n2.n), t, d, .13, this.ld, 5, n2.len >= 4); if (fx === 'chorus') this.osc('sawtooth', midi(n2.n - 12), t, d, .16, this.ld); }
  }
  lead(on) { this.leadGate.gain.setTargetAtTime(on ? 1 : .04, audio.now, .012); }
  amp(on) { this.gtr.gain.setTargetAtTime(on ? 1 : 0, audio.now, .01); }
  stopAll(fade = .05) { const t = audio.now; this.out.gain.cancelScheduledValues(t); this.out.gain.setTargetAtTime(0, t, fade); for (const n of this.nodes) try { n.stop(t + fade * 5); } catch { } }
  open() { this.out.gain.cancelScheduledValues(audio.now); this.out.gain.setTargetAtTime(.85, audio.now, .02); }
  destroy() { this.stopAll(.03); setTimeout(() => this.out.disconnect(), 400); }
}
const LEAD_AT = {}; for (const n of LEAD) (LEAD_AT[n.step] ||= []).push(n);
