// Musique 8 bits générée en direct : deux voix carrées, une basse triangle, une batterie de bruit.
const Son = (() => {
  let ac, mus, fx, maitre, bruitBuf, onde12, onde25, minuteur = 0, piste = null, pasN = 0, tNote = 0, coupe = { m: false, s: false };
  const F = n => 440 * Math.pow(2, (n - 69) / 12), NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
    maitre = ac.createDynamicsCompressor(); maitre.connect(ac.destination); mus = ac.createGain(); fx = ac.createGain(); mus.connect(maitre); fx.connect(maitre); regle();
    bruitBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = bruitBuf.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % 4 === 0) v = Math.random() * 2 - 1; d[i] = v; }
    const pulse = r => { const n = 32, a = new Float32Array(n), b = new Float32Array(n); for (let i = 1; i < n; i++) b[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * r); return ac.createPeriodicWave(b, a); }; onde12 = pulse(.125); onde25 = pulse(.25);
  }
  function regle() { if (!ac) return; mus.gain.value = coupe.m ? 0 : .34; fx.gain.value = coupe.s ? 0 : .5; }
  function note(t, f, d, w, v, bus = mus, f2) { const o = ac.createOscillator(), g = ac.createGain(); if (typeof w === 'string') o.type = w; else o.setPeriodicWave(w); o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + d * .55); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .02); }
  function bruit(t, d, v, hz = 1000, bus = mus, type = 'highpass') { const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = bruitBuf; q.type = type; q.frequency.value = hz; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + d); }
  // Notation : une case = une double croche. « a4 » note, « - » tenue, « . » silence.
  const lis = s => { const r = []; for (const x of s.trim().split(/\s+/)) { if (x === '-') { const q = [...r].reverse().find(y => y); r.push(null); if (q) q.l++; } else if (x === '.') r.push(null); else { const m = x.match(/^([a-g])(#|b)?(\d)$/); r.push({ n: NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1), l: 1 }); } } return r; };
  // accords : fondamentale + tierce, une mesure (16 cases) chacun
  const TH = {
    titre: { bpm: 112, acc: 'a2m a2m d3m e3M a2m f2M b2o e3M', mel: `a4 - e5 - c5 - e5 - a4 - e5 - d#5 - e5 - a4 - c5 - b4 - a4 - g#4 - a4 - b4 - - -
      d5 - a5 - f5 - a5 - d5 - f5 - e5 - d5 - c5 - b4 - g#4 - b4 - e4 - - - . . . .
      a4 - e5 - c5 - e5 - a5 - g#5 - a5 - e5 - f5 - e5 - d5 - c5 - a4 - - - c5 - - -
      b4 - d5 - f5 - g#5 - a5 - f5 - d5 - b4 - g#4 - b4 - e5 - d5 - b4 - g#4 - e4 - - -`, bat: 'k.h.s.h.k.h.s.hh', arp: 1 },
    jardin: { bpm: 138, acc: 'd3m d3m g2m a2M d3m a#2M g2m a2M', mel: `d5 . d5 e5 f5 - d5 - a4 - d5 - f5 - e5 - d5 . d5 e5 f5 - a5 - g#5 - a5 - f5 - d5 -
      a#4 . a#4 c5 d5 - g5 - f5 - d5 - a#4 - d5 - c#5 - e5 - a5 - g5 - e5 - c#5 - a4 - - -
      d5 . f5 . a5 - d6 - c6 - a5 - f5 - a5 - a#5 - a5 - f5 - d5 - f5 - a#4 - d5 - f5 -
      g5 . g5 a5 a#5 - g5 - d5 - g5 - a#5 - g5 - a5 - g5 - e5 - c#5 - a4 - c#5 - e5 - . .`, bat: 'k.h.s.hkk.hks.h.' },
    ferme: { bpm: 152, acc: 'e3m e3m c3M b2M e3m a2m b2M e3m', mel: `e5 - . e5 g5 - f#5 - e5 - b4 - g4 - b4 - e5 - . e5 g5 - b5 - a5 - g5 - f#5 - e5 -
      c5 - . e5 g5 - c6 - b5 - g5 - e5 - g5 - f#5 - d#5 - b4 - d#5 - f#5 - a5 - b5 - - -
      e5 e5 . e5 g5 - e5 - b5 b5 . b5 g5 - b5 - c6 - b5 - a5 - e5 - c5 - e5 - a5 - g5 -
      f#5 - . f#5 a5 - f#5 - d#5 - f#5 - b4 - d#5 - e5 - g5 - b5 - g5 - e5 - - - - - . .`, bat: 'k.hhs.h.k.k.s.hs' },
    marais: { bpm: 126, acc: 'c3m g#2M g2M c3m f2m c3m d3o g2M', mel: `c5 - - . g5 - - . f#5 - g5 - d#5 - c5 - g#4 - - . d#5 - - . d5 - d#5 - c5 - g#4 -
      b4 - - . d5 - - . f5 - d#5 - d5 - b4 - c5 - d#5 - g5 - c6 - g5 - - - d#5 - - -
      f5 - - . g#5 - - . g5 - f5 - d#5 - c5 - d#5 - - . g5 - - . f#5 - g5 - d#5 - c5 -
      d5 - f5 - g#5 - b5 - c6 - g#5 - f5 - d5 - b4 - d5 - g5 - f5 - d5 - b4 - g4 - - -`, bat: 'k..hs..hk.khs..h', arp: 1 },
    toits: { bpm: 146, acc: 'f#2m f#2m d3M e3M b2m f#2m g#2o c#3M', mel: `f#4 a4 c#5 f#5 e5 - c#5 - a4 - c#5 - f#4 - . . f#4 a4 c#5 f#5 g#5 - a5 - g#5 - f#5 - c#5 - . .
      d5 - f#5 - a5 - f#5 - d5 - a4 - d5 - f#5 - e5 - g#5 - b5 - g#5 - e5 - b4 - e5 - g#5 -
      b5 - . b5 a5 - f#5 - d5 - f#5 - b4 - d5 - c#5 - . c#5 f#5 - a5 - g#5 - f#5 - c#5 - a4 -
      b4 - d5 - g#5 - f5 - d5 - b4 - g#4 - b4 - c#5 - f5 - g#5 - b5 - c#6 - - - . . . .`, bat: 'k.h.s.h.khk.s.hh' },
    usine: { bpm: 160, acc: 'g2m g2m d#3M d3M g2m c3m a2o d3M', mel: `g4 g5 . g4 a#4 . d5 . g5 - f#5 - d5 - a#4 - g4 g5 . g4 a#4 . d5 . a5 - a#5 - a5 - g5 -
      d#5 . g5 . a#5 . g5 . d#5 - d5 - d#5 - g5 - f#5 . a5 . d6 . a5 . f#5 - d5 - a4 - c5 -
      a#4 . d5 . g5 . a#5 . a5 - g5 - d5 - a#4 - c5 . d#5 . g5 . c6 . a#5 - g5 - d#5 - c5 -
      a4 . c5 . d#5 . f#5 . a5 - f#5 - d#5 - c5 - d5 - f#5 - a5 - c6 - d6 - . . d6 d6 . .`, bat: 'k.hks.hkk.hks.sh' },
    boss: { bpm: 172, acc: 'e3m f3M e3m d#3M e3m g3M a2m b2M', mel: `e5 e5 . e5 f5 . e5 . b4 . e5 . g5 . f#5 . f5 f5 . f5 a5 . f5 . c5 . f5 . a5 . g#5 .
      e5 e5 . e5 g5 . b5 . e6 . b5 . g5 . e5 . d#5 d#5 . d#5 g5 . a#5 . g5 . d#5 . a#4 . d#5 .
      e5 - b5 - a#5 - b5 - g5 - e5 - f#5 - g5 - b5 - g5 - d5 - g5 - b5 - d6 - b5 - g5 -
      a5 a5 . a5 c6 . a5 . e5 . a5 . c6 . b5 . b4 . d#5 . f#5 . a5 . b5 b5 . b5 b5 . . .`, bat: 'k.hkskhkk.hkskss' }
  };
  for (const k in TH) { const t = TH[k]; t.m = lis(t.mel); t.a = t.acc.split(' ').map(x => { const m = x.match(/^([a-g]#?\d)(.)$/), b = lis(m[1])[0].n; return [b, b + (m[2] === 'M' ? 4 : 3), b + (m[2] === 'o' ? 6 : 7)]; }); t.n = t.a.length * 16; }
  function sequence() {
    if (!ac || !piste) return; const p = piste, d = 60 / p.bpm / 4; if (tNote < ac.currentTime - .3) tNote = ac.currentTime + .05;
    while (tNote < ac.currentTime + .18) {
      const i = pasN % p.t.n, tour = Math.floor(pasN / p.t.n), a = p.t.a[i >> 4], q = i & 15, m = p.t.m[i], t = tNote, tr = p.tr;
      if (m && !(tour % 4 === 3 && (i >> 4) % 2 === 0 && !p.boss)) { note(t, F(m.n + tr), d * m.l * .92, onde25, .17); if (tour % 2) note(t + d * 1.5, F(m.n + tr), d * m.l * .8, onde12, .05); }
      if (p.t.arp || tour % 2 || p.boss) note(t, F(a[q % 3] + 24 + tr), d * .8, onde12, .055); else if (q % 4 === 2) { note(t, F(a[1] + 12 + tr), d * 1.2, onde12, .07); note(t, F(a[2] + 12 + tr), d * 1.2, onde12, .07); }
      if (q % 2 === 0) note(t, F(a[0] + tr - (q % 8 === 6 ? 5 : 0) + (q % 4 === 2 && p.t.bpm > 130 ? 12 : 0)), d * 1.7, 'triangle', .3);
      const b = p.t.bat[q]; if (b === 'k') note(t, 150, .1, 'triangle', .5, mus, 42); if (b === 's') bruit(t, .11, .22, 1400); if (b === 'h') bruit(t, .03, .08, 7000);
      tNote += d; pasN++;
    }
  }
  const THN = ['jardin', 'jardin', 'marais', 'marais', 'ferme', 'marais', 'ferme', 'marais', 'ferme', 'toits', 'jardin', 'marais', 'usine', 'toits', 'usine'], TRN = [0, 2, 0, -2, 0, 3, 3, 1, -2, 0, -3, -4, 0, 4, 2];
  function joue(nom, n = 0) { arret(); const boss = nom === 'boss', t = TH[nom === 'niveau' ? THN[n] : nom]; piste = { t, tr: nom === 'niveau' ? TRN[n] : boss ? n % 5 - 2 : 0, bpm: t.bpm + (nom === 'niveau' ? n * 1.2 : boss ? n * 1.8 : 0), boss }; pasN = 0; if (ac) tNote = ac.currentTime + .06; minuteur = setInterval(sequence, 50); }
  function arret() { clearInterval(minuteur); piste = null; }
  const seq = (ns, d, w, v = .3) => ns.forEach((n, i) => n && note(ac.currentTime + i * d, F(n), d * 1.1, w, v, fx));
  const FX = {
    carotte: () => seq([76, 83], .055, onde25, .25), or: () => seq([72, 76, 79, 84, 88], .06, onde25, .3), saut: () => note(ac.currentTime, 240, .16, onde25, .22, fx, 620), vol: () => bruit(ac.currentTime, .09, .25, 500, fx, 'bandpass'),
    tir: () => { note(ac.currentTime, 190, .1, 'square', .18, fx, 70); bruit(ac.currentTime, .05, .15, 700, fx, 'bandpass'); }, splat: () => bruit(ac.currentTime, .07, .16, 500, fx, 'lowpass'), touche: () => note(ac.currentTime, 420, .07, 'square', .2, fx, 160), boss: () => note(ac.currentTime, 260, .08, 'square', .22, fx, 90),
    tue: () => { bruit(ac.currentTime, .2, .35, 900, fx); seq([67, 60, 55], .05, onde25, .25); }, aie: () => note(ac.currentTime, 700, .3, onde12, .35, fx, 120), mort: () => seq([72, 71, 70, 69, 68, 62, 56, 50], .11, onde25, .3),
    chute: () => { note(ac.currentTime, 900, .5, onde25, .3, fx, 80); bruit(ac.currentTime + .4, .25, .4, 300, fx, 'lowpass'); }, reveil: () => seq([60, 67], .06, onde25, .2), souffle: () => seq([64, 0, 64, 0, 64], .08, onde12, .3), alerte: () => note(ac.currentTime, 1100, .5, onde12, .14, fx, 300),
    beche: () => { bruit(ac.currentTime, .16, .5, 250, fx, 'lowpass'); note(ac.currentTime, 1800, .18, onde12, .12, fx, 1500); }, taupe: () => bruit(ac.currentTime, .2, .22, 300, fx, 'bandpass'), bzz: () => note(ac.currentTime, 170, .4, 'sawtooth', .16, fx, 260), wouf: () => { note(ac.currentTime, 330, .1, 'sawtooth', .28, fx, 120); note(ac.currentTime + .14, 300, .1, 'sawtooth', .28, fx, 100); },
    miaou: () => { note(ac.currentTime, 500, .14, onde25, .18, fx, 900); note(ac.currentTime + .14, 900, .22, onde25, .18, fx, 380); }, crache: () => note(ac.currentTime, 340, .13, 'sawtooth', .16, fx, 110), choc: () => { bruit(ac.currentTime, .3, .5, 200, fx, 'lowpass'); note(ac.currentTime, 110, .25, 'triangle', .5, fx, 35); }, bond: () => note(ac.currentTime, 120, .25, 'square', .18, fx, 360),
    grogne: () => note(ac.currentTime, 95, .45, 'sawtooth', .28, fx, 60), griffe: () => bruit(ac.currentTime, .12, .35, 3500, fx), mixe: () => { note(ac.currentTime, 80, 1.8, 'sawtooth', .16, fx, 240); bruit(ac.currentTime, 1.6, .16, 1500, fx, 'bandpass'); }, rage: () => { note(ac.currentTime, 200, .7, 'sawtooth', .35, fx, 50); seq([52, 53, 52, 53, 52], .09, 'square', .22); },
    sonne: () => seq([84, 79, 84, 79], .07, onde12, .22), ressort: () => note(ac.currentTime, 160, .28, onde25, .28, fx, 1100), craque: () => bruit(ac.currentTime, .14, .25, 1200, fx, 'bandpass'), casse: () => bruit(ac.currentTime, .25, .4, 700, fx, 'bandpass'), reprise: () => seq([67, 72, 76, 79], .07, onde25, .26), jauge: () => seq([72, 76, 79, 84, 79, 84], .08, onde25, .32), coeur: () => seq([79, 84, 91], .07, onde12, .3), pousse: () => note(ac.currentTime, 200, .15, onde25, .16, fx, 500),
    danger: () => seq([52, 0, 52, 51], .12, onde12, .32), entreBoss: () => seq([40, 41, 40, 41, 40, 46], .15, 'sawtooth', .25), bossMort: () => { for (let i = 0; i < 7; i++) bruit(ac.currentTime + i * .17, .3, .45, 200 + i * 120, fx, 'lowpass'); note(ac.currentTime, 400, 1.4, 'sawtooth', .3, fx, 30); }, fini: () => seq([60, 64, 67, 72, 0, 67, 72, 76, 79, 84], .11, onde25, .34), trou: () => note(ac.currentTime, 600, .5, onde25, .25, fx, 60), clic: () => note(ac.currentTime, 520, .06, onde25, .2, fx, 700)
  };
  function fait(n) { if (ac && !coupe.s && FX[n]) FX[n](); }
  return { init, joue, arret, fait, regle(m, s) { coupe = { m, s }; regle(); }, pause() { ac && ac.suspend(); }, reprend() { ac && ac.resume(); }, TH };
})();
