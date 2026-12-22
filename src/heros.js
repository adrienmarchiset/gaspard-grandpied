// Gaspard, le lapin, et les carottes. Origine (0,0) = sol sous le personnage, tourné vers la droite.
const FUR = '#a05aff', CREAM = '#ffedc8', PINK = '#ff74a6', SCARF = '#ff2f45';
function ear(x, y, r, len = 92, bend = 0, w = 1) {
  T(x, y, r, 1, () => {
    const p = (k, l) => D(`M${-9 * k},4 C${-30 * w * k},${-l * .35} ${-24 * w * k + bend * .5},${-l * .85} ${bend},${-l} C${30 * w * k + bend * .4},${-l * .8} ${26 * w * k},${-l * .3} ${9 * k},4Z`);
    const q = x > 0 ? D(`M-9,4 C${-30 * w},${-len * .35} ${-24 * w + bend * .5},${-len * .85} ${bend},${-len} C${20 * w + bend * .5},${-len * .92} ${23 * w + bend * .3},${-len * .8} ${21 * w + bend * .2},${-len * .72} L${7 * w},${-len * .66} L${19 * w},${-len * .55} L${8 * w},${-len * .47} L${22 * w},${-len * .4} C${20 * w},${-len * .2} 12,${-len * .1} 9,4Z`) : p(1, len);
    F(q, FUR, { s: 7 }); c.save(); c.clip(q); c.translate(0, -8); B(p(.5, len * .8), PINK); c.restore(); if (x < 0) { L(`M${-21 * w},${-len * .52} L${20 * w},${-len * .42}`, 9, '#e8dcb8', 3.5); L(`M${-20 * w},${-len * .4} L${21 * w},${-len * .5}`, 9, '#e8dcb8', 3.5); } else K(D(`M-2,-12 Q${-6 * w},${-len * .4} ${bend * .5 - 2},${-len * .75} M-3,${-len * .35} l9,-10 M-5,${-len * .5} l-9,-9`), 2, '#7a1038');
  });
}
function foot(x, y, r = 0, s = 1) {
  T(x, y, r, s, () => { F(D('M-26,-2 C-36,-30 -8,-36 12,-30 C36,-40 72,-28 68,-8 C67,0 60,0 52,0 L-18,0 C-24,0 -26,-1 -26,-2Z'), FUR, { s: 7 }); K(D('M50,-29 Q55,-22 51,-14 M35,-32 Q41,-24 37,-15'), 4); for (const [a, b] of [[64, -5], [55, -2], [45, -1]]) F(D(`M${a - 4},${b - 7} L${a + 9},${b + 2} L${a - 4},${b + 2}Z`), '#e8dcb8', { lw: 2.8, s: 0 }); });
}
function sole(x, y, r, s = 1) {
  T(x, y, r, s, () => { F(D('M0,2 C-24,2 -24,-26 -21,-44 C-20,-74 20,-74 21,-44 C24,-26 24,2 0,2Z'), FUR, { s: 6 }); B(E(0, -20, 12, 14), PINK); for (const [a, b] of [[-12, -46], [0, -52], [12, -46]]) B(E(a, b, 5, 7), PINK); });
}
function tail(x, y, s = 1) { puff(x, y, 17 * s, CREAM); }
function scarf(t, k = 1) {   // foulard qui claque
  const f = sin(t * 9) * 7 * k;
  L(`M-22,-92 Q-48,${-104 + f} -70,${-92 - f}`, 13, SCARF); L(`M-22,-90 Q-44,${-84 - f} -62,${-70 + f}`, 13, dark(SCARF, .12));
}
function rHead(t, m, ears) {
  // tête centrée sur (0,0)
  ears();
  F(D('M-46,4 C-50,-36 -26,-54 4,-54 C38,-54 52,-28 50,0 C64,14 56,42 22,44 C-10,48 -44,40 -46,4Z'), FUR, { s: 9 });
  F(D('M-8,18 C-6,2 12,4 24,4 C44,0 62,8 60,22 C56,42 26,46 10,42 C-4,38 -10,30 -8,18Z'), CREAM, { lw: 4, s: 3 });
  if (m === 'dizzy') { B(E(-4, -18, 18, 25), W); K(E(-4, -18, 18, 25), 4.5); B(E(30, -18, 17, 24), W); K(E(30, -18, 17, 24), 4.5); spiral(-4, -18, 15, t * 5); spiral(30, -18, 14, -t * 5); }
  else {
    const tired = m === 'tired', bl = (t % 3.1) < .12 ? 1 : 0, o = { lc: FUR, p: 8.5, lid: bl || (tired ? .45 : m === 'cheeky' ? .33 : 0), a: tired ? .2 : 0 }, lx = m === 'cheeky' ? 7 : 5;
    eye(-4, -19, 18, 26, lx, 4, o); eye(30, -19, 17, 25, lx, 4, { ...o, a: -o.a });
    if (m === 'happy') { brow(-8, -56, 14, -.2); brow(34, -55, 14, .2); } if (m === 'fly') { brow(-6, -52, 14, .25); brow(33, -51, 14, -.25); } if (m === 'cheeky') { brow(-8, -44, 15, .2); brow(33, -56, 14, .1); }
    if (tired) { brow(-8, -50, 13, -.4); brow(35, -50, 13, .4); }
  }
  points(-34, -30, -20, -48, 3, 5); K(D('M-40,4 l12,5 M-40,10 l9,3'), 2.4);
  // bouche
  const open = m === 'fly' ? 24 : 18;
  if (m === 'dizzy' || m === 'tired') { const w = m === 'tired' ? 3 * sin(t * 14) : 0; F(E(24, 29, 13, 9 + w), '#6b0a35', { s: 0 }); L(`M28,32 Q34,${44 + w} 32,${50 + w}`, 9, '#ff5d7d', 3.5); }
  else { c.save(); grin(24, 18, 28, open, { nues: 1, nc: 1 }); F(D('M13,21 H25 V40 L19,36 L14,39Z'), '#fff8dc', { lw: 3, s: 0 }); F(D('M26,21 H37 L36,31 L31,28 L27,36Z'), '#f2dc94', { lw: 3, s: 0 }); K(D('M-6,20 Q-8,14 -2,12 M54,20 Q57,14 51,12'), 4.5); c.restore(); }
  F(D('M16,4 C16,-6 38,-6 38,4 C38,12 30,16 27,16 C24,16 16,12 16,4Z'), '#ff3d7f', { lw: 4, s: 4 });
  K(D('M-14,20 L-36,14 M-14,28 L-36,30'), 2.6);
}
function rBody() { F(D('M-30,-46 C-34,-78 -20,-98 2,-98 C26,-98 36,-74 34,-46 C32,-22 -28,-22 -30,-46Z'), FUR, { s: 9 }); F(D('M-10,-44 C-12,-72 0,-84 14,-82 C30,-78 32,-60 29,-44 C26,-30 -8,-30 -10,-44Z'), CREAM, { lw: 0, s: 5 }); points(4, -72, 14, -42, 5, 5); }
function collar() { L('M-20,-92 Q4,-82 24,-91', 14, SCARF); }
const LAPIN = {
  repos(t) {
    const b = sin(t * 3) * 2; shadow(62); scarf(t * .5, .7); tail(-34, -40);
    foot(-30, -3, 0, 1.1); foot(10, 1, (t % 1.2) < .2 ? -.2 : 0, 1.2);
    T(0, b, 0, 1, () => { L('M-22,-76 Q-50,-62 -34,-46', 12, FUR); glove(-32, -46, 2.6, .85, W, 1); rBody(); collar(); T(0, -136, 0, 1, () => rHead(t, 'happy', () => { ear(-22, -42, -.28 + sin(t * 2) * .05, 92, -8); ear(12, -46, .16 - sin(t * 2) * .05, 94, 24); })); L('M26,-76 Q72,-60 84,-104', 12, FUR); glove(86, -111, .15 + sin(t * 6) * .25); });
  },
  course(t, mood = 'fly') {
    const a = t * 15, h = Math.abs(sin(a)) * 9; shadow(58);
    for (let i = 0; i < 3; i++) { const k = (t * 2.4 + i / 3) % 1; c.globalAlpha = 1 - k; puff(-50 - k * 70, -8 - k * 16, 8 + k * 9, '#8d7aa8', 3.5); } c.globalAlpha = 1;
    T(0, -h - 6, .14, 1, () => {
      scarf(t * 2, 1.4); tail(-36, -44);
      const lg = (p, x) => { const u = cos(p), v = Math.max(0, sin(p)); L(`M${x},-38 Q${x + u * 26 + 8},-26 ${x + u * 38 - 4},${-14 - v * 24}`, 15, FUR); foot(x + u * 40 - 8, 2 - v * 24, u * -.35 + v * .55, 1.12); };
      lg(a + Math.PI, -6); L(`M-18,-78 Q${-30 - cos(a) * 14},-58 ${-20 + cos(a) * 34},-52`, 12, FUR); glove(-20 + cos(a) * 36, -52, 1.2, .85, W, 1);
      rBody(); lg(a, 6); collar();
      T(6, -134, -.06, 1, () => rHead(t, mood, () => { ear(-22, -40, -1.15 + sin(a) * .12, 96, -14); ear(2, -48, -.85 + sin(a + 1) * .12, 98, -14); }));
      L(`M22,-76 Q${40 - cos(a) * 10},-54 ${30 - cos(a) * 36},-54`, 12, FUR); glove(30 - cos(a) * 38, -54, 1.2, .9, W, 1);
    });
  },
  vol(t) {
    const f = sin(t * 13), y = -46 + sin(t * 3) * 7; shadow(40, .2);
    for (const x of [-52, 0, 52]) { const k = (t * 1.8 + x) % 1, kk = k < 0 ? k + 1 : k; c.globalAlpha = 1 - kk; K(D(`M${x - 10},${(-46 + kk * 26).toFixed(0)} q10,8 20,0`), 5, W); } c.globalAlpha = 1;
    T(0, y, .1, 1, () => {
      scarf(t * 1.6, 1.3); tail(-36, -46);
      foot(-36, -10, .75, 1.08); foot(0, -10, .5, 1.18);
      L('M-20,-78 Q-46,-82 -58,-100', 12, FUR); glove(-60, -104, -.8, .9);
      rBody(); collar();
      T(2, -136, -.08, 1, () => rHead(t, 'fly', () => { ear(-24, -40, -1.25 + f * .5, 112, -26 * f, 1.35); ear(20, -44, 1.25 - f * .5, 112, 26 * f, 1.35); }));
      L('M24,-78 Q62,-66 84,-92', 12, FUR); glove(88, -98, .6, .95, W, 1);
    });
  },
  tir(t) {
    const k = (t * 1.5) % 1, rec = k < .2 ? (1 - k / .2) : 0; shadow(62);
    for (let i = 0; i < 3; i++) { const u = (k + i / 3) % 1; crotte(56 + u * 100, -50 - sin(u * Math.PI) * 14, 8.5, u * 9); }
    if (rec) T(60, -50, 0, .6 + rec * .5, () => { for (let i = -2; i < 3; i++) K(D(`M${8 * cos(i * .5)},${8 * sin(i * .5)} L${24 * cos(i * .5)},${24 * sin(i * .5)}`), 5, '#ffe14a'); });
    T(-rec * 8, 0, 0, 1, () => {
      foot(-52, -3, 0, 1.08); foot(-14, 0, 0, 1.15);
      F(D('M-42,-34 C-50,-72 -20,-92 14,-84 C46,-80 58,-56 46,-34 C34,-16 -34,-14 -42,-34Z'), FUR, { s: 9 });
      tail(46 + rec * 4, -66, 1.15);
      L('M-34,-62 Q-62,-50 -60,-26', 12, FUR); glove(-60, -22, 3.1, .85);
      L('M-46,-84 Q-34,-74 -16,-78', 14, SCARF); L(`M-22,-78 Q4,${-98 + sin(t * 8) * 5} 18,-92`, 12, SCARF);
      T(-34, -122, .1, .98, () => rHead(t, 'cheeky', () => { ear(-22, -42, -.5 - rec * .2, 92, -16); ear(12, -46, -.12 - rec * .3, 94, -20); }));
    });
  },
  fatigue(t) {
    const p = sin(t * 9) * 3; LAPIN.course(t * .75, 'tired');
    for (let i = 0; i < 4; i++) { const k = (t * 1.4 + i / 4) % 1; T(-10 - k * 58 + i * 8, -196 - sin(k * 3) * 24 + i * 4 + p, -.8, 1 - k * .5, () => F(D('M0,-13 C9,0 9,9 0,9 C-9,9 -9,0 0,-13Z'), '#5fd8ff', { lw: 3.5, s: 3 })); }
  },
  etourdi(t) {
    const w = sin(t * 2.6) * .09; shadow(74); tail(-42, -16);
    T(0, 0, w * .5, 1, () => {
      T(0, 32, 0, 1, () => { rBody(); collar(); });
      L('M-24,-46 Q-54,-34 -56,-10', 12, FUR); glove(-58, -8, 2.9, .9); L('M26,-46 Q58,-36 62,-12', 12, FUR); glove(64, -8, -2.9, .9);
      T(2, -102, w, 1, () => rHead(t, 'dizzy', () => { ear(-26, -36, -1.75 + w, 88, -30); ear(16, -46, .9 + w * 2, 60, 34); }));
      sole(-32, 4, -.42, 1.12); sole(40, 4, .38, 1.12);
    });
    for (let i = 0; i < 5; i++) { const a = t * 3 + i * TAU / 5, z = sin(a); T(cos(a) * 66 + 4, -176 + z * 14, 0, .85 + z * .2, () => i % 2 ? star(0, 0, 14, '#ffe14a', t * 3) : T(0, 8, .5, .3, () => CAROTTE.normale(t))); }
  }
};
function crotte(x, y, r, a = 0) { F(E(x, y, r * 1.12, r * .92, a), '#7a4a21', { lw: 4, s: 3 }); }

function carotte(t, col, o = {}) {
  const b = sin(t * 4 + (o.ph || 0)), q = 1 + b * .04;
  T(0, -b * 4 - 6, sin(t * 2.2 + (o.ph || 0)) * .07, [2 - q, q], () => {
    for (const [a, l] of [[-.75, 46], [.75, 46], [-.32, 60], [.36, 58], [0, 66]]) T(0, -112, a + sin(t * 3 + a) * .06, 1, () => F(D(`M-5,4 C-20,${-l * .4} -12,${-l * .9} 0,${-l} C12,${-l * .9} 20,${-l * .4} 5,4Z`), '#6fd036', { s: 5, lw: 4.5 }));
    F(D('M0,4 C-14,2 -30,-34 -42,-72 C-54,-108 -28,-122 0,-120 C28,-122 54,-108 42,-72 C30,-34 14,2 0,4Z'), col, { s: 10 });
    c.save(); c.clip(D('M0,4 C-14,2 -30,-34 -42,-72 C-54,-108 -28,-122 0,-120 C28,-122 54,-108 42,-72 C30,-34 14,2 0,4Z')); F(D('M50,-58 C34,-60 36,-48 27,-46 C32,-38 18,-34 21,-26 C12,-22 16,-10 30,-8 L60,-20Z'), '#c4480a', { s: 4, lw: 4 }); c.restore(); K(D('M-6,-34 l6,8 l-7,8 l5,8 M-30,-60 l7,7 l-4,7'), 2.6); perle(23, -22, t, JUS, 40);
    K(D('M-33,-44 Q-24,-39 -18,-43 M27,-36 Q20,-31 13,-35 M-14,-16 Q-8,-12 -2,-16'), 4, dark(col, .5));
    const sq = o.wink;
    eye(-17, -93, 17, 21, 2, 1, { p: 7 }); if (sq) { B(E(18, -91, 14, 15), '#c4480a'); croix(18, -91, 9); } else eye(19, -91, 13, 16, 1, 1, { p: 5.5 });
    if (o.brow) { brow(-18, -115, 12, .3); brow(20, -115, 12, -.3); } else { brow(-19, -117, 11, -.25); brow(21, -117, 11, .25); }
    grin(0, -72, 38, 33, { hum: 1, n: 8, k: .45 });
  });
}
const CAROTTE = {
  normale(t) { carotte(t, '#ff8412'); },
  clin(t) { carotte(t, '#ff8412', { wink: 1, ph: 1 }); },
  doree(t) { for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * TAU / 4; star(cos(a) * 70, -78 + sin(a) * 70, 8 + 4 * sin(t * 5 + i * 2), '#fff6b0', t); } carotte(t, '#ffd21f', { brow: 1, ph: 2 }); }
};
