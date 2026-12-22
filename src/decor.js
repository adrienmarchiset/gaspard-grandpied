// Décors : un ciel fixe et deux bandes à défilement différent par niveau, dessinés une seule fois puis réutilisés.
const THEMES = {
  potager: { ciel: ['#6a3fd0', '#ff9a7a'], ray: '#ffd08a', astre: '#ffe9a0', fond: '#8a54c8', pres: '#5a3a9e', herbe: '#6fd046', terre: '#9a5a34', loin: ['arbre', 'colline', 'moulin'], avant: ['barriere', 'chou', 'chou', 'epouv'] },
  serre: { ciel: ['#1f8a8a', '#c8f08a'], ray: '#e8ffb0', astre: '#fff6b8', fond: '#4ab89a', pres: '#24806e', herbe: '#8ae04a', terre: '#8a5a3a', loin: ['serre', 'serre', 'feuille'], avant: ['pot', 'feuille', 'pot', 'feuille'] },
  galeries: { ciel: ['#4a2458', '#c86a4a'], ray: '#ff9a5a', astre: null, fond: '#8a4460', pres: '#5e2c50', herbe: '#c88a4a', terre: '#7a4030', plafond: 1, loin: ['stalac', 'champi', 'stalac'], avant: ['racine', 'lanterne', 'champi', 'os'] },
  compost: { ciel: ['#4a5a1e', '#e0d04a'], ray: '#f4f08a', astre: '#e8ff8a', fond: '#8a9a34', pres: '#566a20', herbe: '#a8c832', terre: '#6e5030', loin: ['tas', 'arbre', 'tas'], avant: ['poubelle', 'os', 'champi', 'poubelle'] },
  bassecour: { ciel: ['#3a78d8', '#ffc88a'], ray: '#ffe8b0', astre: '#fff0b8', fond: '#7a9ae0', pres: '#a85a4a', herbe: '#e0c04a', terre: '#a86a3a', loin: ['grange', 'colline', 'arbre'], avant: ['barriere', 'meule', 'barriere', 'pot'] },
  verger: { ciel: ['#7a2a5a', '#ffb45a'], ray: '#ffd88a', astre: '#ffd070', fond: '#b04a6a', pres: '#6e2450', herbe: '#c8a03a', terre: '#7a4438', loin: ['arbre', 'arbre', 'colline'], avant: ['ruche', 'barriere', 'ruche', 'os'] },
  ble: { ciel: ['#d0522e', '#ffe07a'], ray: '#fff0a8', astre: '#fff4c0', fond: '#e08a3a', pres: '#a85a24', herbe: '#ffd23a', terre: '#a8642e', loin: ['moulin', 'colline', 'colline'], avant: ['ble', 'ble', 'epouv', 'ble'] },
  mare: { ciel: ['#143c6e', '#5ad0c0'], ray: '#a8f4e0', astre: '#e0fff0', fond: '#2e7a94', pres: '#174e6c', herbe: '#4ac890', terre: '#3a5a6a', eau: 1, loin: ['arbre', 'colline', 'arbre'], avant: ['roseau', 'champi', 'roseau', 'os'] },
  ferme: { ciel: ['#a82e4e', '#ffa86a'], ray: '#ffd0a0', astre: '#ffe4b0', fond: '#c85a5e', pres: '#7e2c44', herbe: '#b8a040', terre: '#8a5040', loin: ['grange', 'moulin', 'grange'], avant: ['niche', 'barriere', 'os', 'meule'] },
  toits: { ciel: ['#28257e', '#a07aff'], ray: '#c8b0ff', astre: '#fff8d0', fond: '#5a50c0', pres: '#352e8a', herbe: '#e0705a', terre: '#8a3e52', toit: 1, loin: ['maison', 'maison', 'maison'], avant: ['cheminee', 'antenne', 'cheminee', 'cheminee'] },
  foret: { ciel: ['#14584e', '#a8e07a'], ray: '#d8ffa8', astre: '#f0ffc0', fond: '#2e8a6a', pres: '#175244', herbe: '#5cc84a', terre: '#6e4a34', loin: ['sapin', 'sapin', 'sapin'], avant: ['tronc', 'champi', 'sapin', 'tronc'] },
  hante: { ciel: ['#3c1a78', '#ff8a4a'], ray: '#ffb880', astre: '#ffc060', fond: '#6e3aa8', pres: '#44207a', herbe: '#9a6ad8', terre: '#5a3a5e', loin: ['arbre', 'colline', 'arbre'], avant: ['tombe', 'citrouille', 'tombe', 'grille'] },
  usine: { ciel: ['#6a2e3e', '#ffa05a'], ray: '#ffc890', astre: null, fond: '#a8585a', pres: '#6e3448', herbe: '#a8b0c8', terre: '#5e5a78', metal: 1, loin: ['usine', 'tuyau', 'usine'], avant: ['engrenage', 'tuyau', 'bidon', 'engrenage'] },
  neige: { ciel: ['#2e64c8', '#c8ecff'], ray: '#ffffff', astre: '#ffffff', fond: '#7ab0e8', pres: '#4a7cc4', herbe: '#ffffff', terre: '#8ab4e0', loin: ['mont', 'mont', 'sapin'], avant: ['sapin', 'glace', 'sapin', 'tombe'] },
  manoir: { ciel: ['#2a1656', '#e0407a'], ray: '#ff8aa8', astre: '#ffd8b0', fond: '#6a2a7e', pres: '#3e1a5c', herbe: '#7a9a4a', terre: '#5a3450', loin: ['manoir', 'arbre', 'arbre'], avant: ['grille', 'tombe', 'grille', 'lanterne'] }
};
// accessoires : origine au sol, col = couleur de base (déjà fondue dans l'air)
const ACC = {
  arbre(k) { K(D('M0,10 C-14,-60 14,-90 -4,-150 C-10,-190 14,-210 6,-250'), 24, k); K(D('M0,-90 C30,-110 40,-130 66,-128 M44,-124 C54,-140 50,-156 62,-170 M-2,-140 C-30,-156 -30,-180 -56,-186 M4,-190 C26,-204 30,-226 50,-236'), 11, k); },
  colline(k) { F(D('M-210,20 C-150,-130 -60,-150 20,-90 C90,-140 170,-60 220,20Z'), k, { lw: 0, s: 14 }); },
  moulin(k) { F(D('M-34,10 L-22,-150 Q0,-180 22,-150 L34,10Z'), k, { lw: 4, s: 7 }); T(0, -140, .5, 1, () => { for (let i = 0; i < 4; i++) T(0, 0, i * Math.PI / 2, 1, () => { K(D('M0,0 V-100'), 6, INK); F(D('M2,-26 H26 V-100 H2Z'), lite(k, .25), { lw: 3, s: 3 }); }); }); F(E(0, -140, 9), k, { s: 2, lw: 4 }); F(R(-11, -40, 22, 50, 10), dark(k, .45), { s: 0, lw: 3 }); },
  serre(k) { const p = D('M-90,10 V-90 Q0,-190 90,-90 V10Z'); F(p, lite(k, .3), { lw: 0, s: 0 }); K(p, 6, k); K(D('M-90,-90 H90 M-45,10 V-124 M0,10 V-140 M45,10 V-124 M-90,-40 H90'), 5, k); },
  feuille(k) { for (const [a, l] of [[-.8, 90], [-.3, 130], [.25, 120], [.75, 95]]) T(0, 6, a, 1, () => { F(D(`M-6,0 C-34,${-l * .4} -20,${-l * .9} 0,${-l} C20,${-l * .9} 34,${-l * .4} 6,0Z`), k, { lw: 4, s: 6 }); K(D(`M0,-6 V${-l * .8}`), 3); }); },
  pot(k) { ACC.feuille(mix(k, '#4ae05a', .35)); F(D('M-30,-34 H30 L22,8 H-22Z'), mix(k, '#d86a3a', .5), { lw: 4, s: 6 }); F(R(-35, -44, 70, 14, 4), mix(k, '#d86a3a', .5), { lw: 4, s: 3 }); },
  chou(k) { const g = mix(k, '#6fe05a', .5); for (const x of [-22, 22]) F(E(x, -14, 26, 22), g, { lw: 4, s: 5 }); F(E(0, -24, 28, 26), lite(g, .2), { lw: 4, s: 6 }); K(D('M0,-46 Q-4,-24 0,-4 M0,-24 L16,-34 M0,-20 L-16,-30'), 3); },
  barriere(k) { for (let x = -60; x <= 60; x += 30) F(D(`M${x - 10},8 V-52 L${x},-68 L${x + 10},-52 V8Z`), lite(k, .15), { lw: 4, s: 4 }); F(R(-78, -40, 156, 11, 3), k, { lw: 4, s: 3 }); },
  epouv(k) { L('M0,8 V-120', 8, k, 4); L('M-50,-86 H50', 8, k, 4); F(E(0, -124, 20, 22), lite(k, .3), { lw: 4, s: 5 }); croix(-7, -126, 4); croix(8, -126, 4); F(D('M-34,-136 L34,-138 L8,-176Z'), k, { lw: 4, s: 4 }); F(D('M-34,-92 H34 L26,-26 L8,-36 L-6,-24 L-24,-34Z'), k, { lw: 4, s: 6 }); },
  stalac(k) { for (const [x, l, w] of [[-70, 150, 34], [-10, 240, 44], [60, 120, 30]]) F(D(`M${x - w},-460 L${x + w},-460 L${x},${-460 + l}Z`), k, { lw: 0, s: 9 }); F(D('M-60,10 L-30,-90 L0,10Z M30,10 L60,-60 L90,10Z'), k, { lw: 0, s: 6 }); },
  champi(k) { for (const [x, s] of [[-20, 1], [24, .65]]) T(x, 6, 0, s, () => { F(R(-9, -46, 18, 50, 7), lite(k, .5), { lw: 4, s: 4 }); F(D('M-38,-40 C-38,-90 38,-90 38,-40Z'), mix(k, '#ff4a5a', .45), { lw: 4, s: 7 }); B(E(-14, -58, 6), '#fff0d0'); B(E(12, -64, 5), '#fff0d0'); }); },
  racine(k) { K(D('M-40,-460 C-50,-380 -10,-370 -30,-300 M-34,-400 C0,-380 10,-350 0,-320 M20,-460 C10,-400 50,-380 36,-330'), 12, k); },
  lanterne(k) { L('M0,8 V-118', 7, k, 4); L('M0,-118 H30', 6, k, 4); const g = c.createRadialGradient(30, -88, 4, 30, -88, 70); g.addColorStop(0, '#ffe07acc'); g.addColorStop(1, '#ffe07a00'); c.fillStyle = g; c.fillRect(-40, -160, 140, 140); F(R(19, -108, 22, 32, 5), '#ffe07a', { lw: 4, s: 4 }); },
  os(k) { crane(0, -8, 1.3, -.15, lite(k, .55)); K(D('M26,4 L66,-8'), 13, INK); K(D('M26,4 L66,-8'), 7, lite(k, .55)); },
  tas(k) { F(D('M-150,20 C-140,-60 -90,-70 -60,-120 C-30,-170 30,-160 50,-110 C80,-70 130,-60 150,20Z'), k, { lw: 0, s: 14 }); for (const [x, y] of [[-60, -60], [20, -90], [60, -40]]) K(D(`M${x},${y} l18,-26 M${x + 4},${y - 20} l14,6`), 5, dark(k, .3)); },
  poubelle(k) { F(D('M-30,-70 H30 L24,8 H-24Z'), k, { lw: 4, s: 7 }); K(D('M-12,-60 L-9,0 M12,-60 L9,0'), 3); T(4, -74, -.18, 1, () => F(R(-38, -12, 74, 13, 5), lite(k, .2), { lw: 4, s: 3 })); eye(-10, -84, 7, 7, 1, 1, {}); eye(8, -88, 7, 7, 1, 1, {}); },
  grange(k) { F(D('M-90,10 V-90 L-60,-150 H60 L90,-90 V10Z'), k, { lw: 4, s: 12 }); F(R(-30, -66, 60, 76, 3), dark(k, .4), { lw: 4, s: 0 }); K(D('M-30,-66 L30,10 M30,-66 L-30,10'), 4, lite(k, .4)); F(R(-14, -124, 28, 26, 3), '#ffe07a', { lw: 4, s: 0 }); },
  meule(k) { F(D('M-54,8 C-60,-60 -30,-100 0,-104 C30,-100 60,-60 54,8Z'), mix(k, '#ffd84a', .55), { lw: 4, s: 10 }); K(D('M-30,-30 l10,-20 M-6,-50 l8,-20 M20,-24 l10,-18 M-10,-10 l8,-14'), 3); },
  ruche(k) { ACC.arbre(k); K(D('M54,-128 V-108'), 4); for (const [y, r] of [[-96, 14], [-82, 20], [-66, 21], [-52, 15]]) F(E(54, y, r, 10), mix(k, '#ffc83a', .65), { lw: 4, s: 3 }); B(E(54, -66, 6), INK); },
  ble(k) { for (let i = -5; i < 6; i++) { const x = i * 15, h = 74 + (i * 37 % 5) * 7; K(D(`M${x},10 Q${x + 4},${-h * .5} ${x + 8},${-h}`), 5, mix(k, '#ffd23a', .5)); F(E(x + 9, -h - 10, 6, 16, .15), mix(k, '#ffe05a', .7), { lw: 3, s: 3 }); } },
  roseau(k) { for (const [x, h] of [[-26, 100], [-6, 140], [16, 116], [34, 84]]) { K(D(`M${x},10 V${-h}`), 5, k); F(R(x - 7, -h - 26, 14, 38, 7), mix(k, '#a8623a', .6), { lw: 3.5, s: 3 }); } },
  niche(k) { F(D('M-50,8 V-56 L0,-100 L50,-56 V8Z'), mix(k, '#e05a4a', .5), { lw: 4, s: 9 }); F(D('M-22,8 V-26 Q0,-56 22,-26 V8Z'), INK, { lw: 0, s: 0 }); eye(-7, -22, 5, 5, 1, 0, { w: '#ffe14a' }); eye(8, -22, 5, 5, 1, 0, { w: '#ffe14a' }); },
  maison(k) { F(D('M-70,10 V-130 L0,-190 L70,-130 V10Z'), k, { lw: 0, s: 10 }); for (const [x, y] of [[-34, -100], [16, -100], [-34, -50], [16, -50]]) B(R(x, y, 20, 26, 3), (x + y) % 3 ? '#ffe07a' : dark(k, .3)); B(R(30, -196, 16, 40, 0), k); },
  cheminee(k) { F(R(-24, -90, 48, 100, 3), mix(k, '#e0705a', .5), { lw: 4, s: 8 }); F(R(-30, -100, 60, 14, 3), k, { lw: 4, s: 3 }); K(D('M-24,-60 H24 M-24,-30 H24 M0,-86 V-60 M-10,-60 V-30 M10,-30 V6'), 3); puff(0, -124, 16, lite(k, .4), 3); },
  antenne(k) { K(D('M0,8 V-120 M-34,-110 H34 M-24,-92 H24 M-14,-74 H14'), 10, INK); K(D('M0,8 V-120 M-34,-110 H34 M-24,-92 H24 M-14,-74 H14'), 4, lite(k, .4)); },
  sapin(k) { B(R(-9, -30, 18, 44, 0), dark(k, .4)); for (const [y, w] of [[-20, 66], [-70, 54], [-118, 40]]) F(D(`M${-w},${y} L0,${y - 84} L${w},${y} Q0,${y + 16} ${-w},${y}Z`), k, { lw: 3.5, s: 8 }); },
  tronc(k) { F(D('M-40,8 C-30,-10 -34,-40 -30,-54 H32 C36,-30 34,-10 46,8Z'), mix(k, '#a8623a', .5), { lw: 4, s: 8 }); F(E(1, -54, 31, 10), '#e8c08a', { lw: 4, s: 0 }); K(E(1, -54, 16, 5), 2.5); eye(-8, -26, 8, 9, 1, 1, { w: '#ffe14a' }); eye(12, -26, 8, 9, 1, 1, { w: '#ffe14a' }); },
  tombe(k) { T(0, 0, .06, 1, () => { F(D('M-28,10 V-56 C-28,-92 28,-92 28,-56 V10Z'), lite(k, .35), { lw: 4, s: 8 }); K(D('M0,-66 V-30 M-11,-54 H11 M-16,-14 H16'), 4); }); },
  citrouille(k) { F(E(-24, -28, 26, 32), '#ff9a3a', { lw: 4, s: 6 }); F(E(24, -28, 26, 32), '#ff9a3a', { lw: 4, s: 6 }); F(E(0, -28, 26, 35), '#ffa84a', { lw: 4, s: 7 }); L('M0,-62 L6,-76', 8, '#4a9a3a', 4); B(D('M-24,-34 l16,4 l-14,8Z M24,-34 l-16,4 l14,8Z M-26,-16 l12,6 l8,-6 l8,6 l8,-6 l14,2 l-14,14 h-24Z'), INK); },
  grille(k) { for (let x = -66; x <= 66; x += 22) { K(D(`M${x},10 V-100`), 8, INK); K(D(`M${x},10 V-100`), 3.5, lite(k, .25)); F(D(`M${x - 7},-98 L${x},-122 L${x + 7},-98Z`), lite(k, .25), { lw: 3, s: 0 }); } K(D('M-78,-80 H78 M-78,-14 H78'), 9, INK); K(D('M-78,-80 H78 M-78,-14 H78'), 4, lite(k, .25)); },
  usine(k) { F(D('M-120,10 V-90 L-80,-130 V-90 L-40,-130 V-90 L0,-130 V-90 H20 V-220 H56 V-90 H120 V10Z'), k, { lw: 0, s: 10 }); for (const x of [-96, -56, -16, 70]) B(R(x, -60, 24, 22, 2), '#ffd07a'); puff(44, -250, 26, lite(k, .3), 0); },
  tuyau(k) { const g = mix(k, '#8ab0c8', .45); L('M-70,8 V-90 Q-70,-120 -40,-120 H40 Q70,-120 70,-90 V8', 24, g, 4); for (const y of [-60, -10]) for (const x of [-70, 70]) F(R(x - 19, y, 38, 11, 3), g, { lw: 4, s: 2 }); },
  engrenage(k) { T(0, -46, .2, 1, () => { for (let i = 0; i < 8; i++) T(0, 0, i * TAU / 8, 1, () => F(R(-10, -56, 20, 20, 3), mix(k, '#c8a05a', .5), { lw: 4, s: 2 })); F(E(0, 0, 42), mix(k, '#c8a05a', .5), { lw: 4, s: 7 }); F(E(0, 0, 13), INK, { s: 0 }); }); },
  bidon(k) { F(R(-28, -76, 56, 84, 7), mix(k, '#4ac86a', .45), { lw: 4, s: 8 }); K(D('M-28,-52 H28 M-28,-18 H28'), 4); crane(0, -36, .7); },
  mont(k) { F(D('M-170,20 L-30,-230 L20,-170 L60,-210 L190,20Z'), k, { lw: 0, s: 14 }); B(D('M-30,-230 L-70,-158 L-44,-170 L-24,-146 L-4,-168 L10,-158 L20,-170Z M60,-210 L34,-184 L52,-176 L70,-160 L88,-162Z'), '#ffffff'); },
  glace(k) { F(D('M-40,8 L-30,-60 L-10,-20 L4,-104 L20,-26 L36,-66 L44,8Z'), '#c8f0ff', { lw: 4, s: 6 }); },
  manoir(k) { F(D('M-150,10 V-120 L-120,-170 L-90,-120 V-140 H-40 V-200 L0,-270 L40,-200 V-140 H90 V-120 L120,-170 L150,-120 V10Z'), k, { lw: 0, s: 12 }); for (const [x, y] of [[-130, -100], [-70, -110], [-12, -180], [50, -110], [110, -100], [-70, -50], [50, -50]]) B(R(x, y, 22, 32, 11), '#ffd05a'); B(D('M-20,10 V-50 Q0,-80 20,-50 V10Z'), dark(k, .4)); }
};
function toile(w, h, ech, f) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * ech); cv.height = Math.ceil(h * ech); const av = c; begin(cv.getContext('2d')); c.scale(ech, ech); f(); c = av; cv.lw = w; cv.lh = h; return cv; }
function peintDecor(n, ech) {
  const t = THEMES[NIVEAUX[n].theme], r = alea(n * 31 + 7), D0 = {}; D0.t = t;
  D0.ciel = toile(1260, 540, Math.min(1, ech * .6), () => {
    const g = c.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, t.ciel[0]); g.addColorStop(1, t.ciel[1]); c.fillStyle = g; c.fillRect(0, 0, 1260, 540);
    const x = 820, y = 210; c.globalAlpha = .16; c.fillStyle = t.ray; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * 1500, y + sin(a) * 1500); c.lineTo(x + cos(a + .2) * 1500, y + sin(a + .2) * 1500); c.fill(); } c.globalAlpha = 1;
    if (t.astre) { const h = c.createRadialGradient(x, y, 50, x, y, 230); h.addColorStop(0, t.astre + 'aa'); h.addColorStop(1, t.astre + '00'); c.fillStyle = h; c.fillRect(x - 240, y - 240, 480, 480); B(E(x, y, 84), t.astre); c.globalAlpha = .16; B(E(x - 28, y - 20, 15), INK); B(E(x + 30, y - 16, 11), INK); B(D(`M${x - 40},${y + 18} Q${x},${y + 62} ${x + 44},${y + 14} Q${x},${y + 38} ${x - 40},${y + 18}Z`), INK); c.globalAlpha = 1; }
    if (!t.plafond) for (let i = 0; i < 6; i++) { c.globalAlpha = .5; puff(100 + i * 210 + r() * 80, 60 + r() * 130, 22 + r() * 22, lite(t.ciel[1], .4), 0); } c.globalAlpha = 1;
  });
  const bande = (L, liste, pas, coul, base, s0, brume) => toile(L, 540, Math.min(1.5, ech * .8), () => {
    B(D(`M0,${base} Q${L * .25},${base - 34} ${L * .5},${base} T${L},${base} V560 H0Z`), coul); const k = Math.floor(L / pas);
    for (let i = 0; i < k; i++) { const x = (i + .5) * pas + (r() - .5) * pas * .3, s = s0 * (.8 + r() * .45), q = liste[i % liste.length], f = r() < .5 ? -1 : 1; for (const dx of [0, -L, L]) if (x + dx > -260 && x + dx < L + 260) T(x + dx, base + 6, 0, [s * f, s], () => ACC[q](coul)); }
    if (t.plafond) B(D(`M0,0 H${L} V40 Q${L * .75},80 ${L * .5},44 T0,40Z`), coul); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = brume; c.fillStyle = t.ciel[1]; c.fillRect(0, 0, L, 560);
  });
  D0.loin = bande(1260, t.loin, 210, mix(t.fond, t.ciel[1], .3), 420, .95, .34); D0.pres = bande(1512, t.avant, 252, mix(t.pres, t.fond, .25), 452, 1.02, .16);
  const herbe = t.herbe, terre = t.terre;
  D0.sol = toile(192, 340, ech, () => {
    B(R(0, 0, 192, 340, 0), terre); for (let i = 0; i < 16; i++) { const x = r() * 176 + 8, y = 44 + r() * 280; c.globalAlpha = .55; if (t.metal) { K(D(`M0,${60 + i * 48} H192 M${i * 48},0 V340`), 3, dark(terre, .3)); B(E(i * 48 + 10, 70 + (i % 5) * 48, 3), lite(terre, .4)); } else if (t.toit) K(D(`M${i * 24 % 192},${24 + Math.floor(i / 8) * 40} q12,18 24,0`), 3, dark(terre, .3)); else B(E(x, y, 5 + r() * 7, 4 + r() * 4), i % 2 ? dark(terre, .22) : lite(terre, .15)); } c.globalAlpha = 1;
    if (!t.metal && !t.toit) { crane(140, 150, .7, .3, lite(terre, .35)); K(D('M30,210 l26,-9'), 8, lite(terre, .3)); }
    let s = 'M0,-6 H192 V22'; for (let x = 192; x > 0; x -= 24) s += t.metal || t.toit ? ` L${x - 24},22` : ` Q${x - 6},${40 + (x % 48 ? 6 : -4)} ${x - 12},22 Q${x - 18},${34 + (x % 72 ? 5 : 0)} ${x - 24},22`; B(D(s + 'Z'), dark(herbe, .3)); c.save(); c.translate(0, -7); B(D(s + 'Z'), herbe); c.restore(); B(R(0, 0, 192, 5, 0), lite(herbe, .45)); K(D('M0,1 H192'), 5);
  });
  D0.pic = toile(48, 34, ech, () => { for (const x of [7, 24, 41]) F(D(`M${x - 9},36 Q${x - 3},16 ${x},3 Q${x + 4},16 ${x + 9},36Z`), t.metal ? '#c8d0e0' : n === 13 ? '#c8f0ff' : '#c84a7a', { lw: 3, s: 4 }); });
  return D0;
}
