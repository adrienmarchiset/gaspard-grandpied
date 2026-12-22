// Construction des 15 niveaux. Un niveau = une suite de morceaux ; les majuscules sont les moments difficiles,
// toujours annoncés par un panneau et suivis d'un point de reprise.
const TU = 48, SOL = 444, VH = 540;
const NIVEAUX = [
  { nom: 'Le potager', theme: 'potager', boss: 'limace', bossNom: 'La Baveuse', en: ['taupe', 'chat'], seq: 'p t p B s p b T f p t p F p' },
  { nom: 'La serre', theme: 'serre', boss: 'tomate', bossNom: 'Tomatak', en: ['taupe', 'chat', 'frelon'], seq: 'p b t C p r p B f t p R s p' },
  { nom: 'Les galeries', theme: 'galeries', boss: 'taupe', bossNom: 'Général Taupinard', en: ['taupe', 'taupe', 'frelon'], seq: 'p s b T t p m E p b f R p t p' },
  { nom: 'La fosse à compost', theme: 'compost', boss: 'compost', bossNom: 'Gros Compost', en: ['frelon', 'chat', 'taupe'], seq: 'p t f F b p r p C s t m B p b p' },
  { nom: 'La basse-cour', theme: 'bassecour', boss: 'coq', bossNom: 'Coco Crochet', en: ['chien', 'chat', 'taupe'], seq: 'p s t D p f b E p t r p T s p' },
  { nom: 'Le verger mort', theme: 'verger', boss: 'reine', bossNom: 'Reine Frelonna', en: ['frelon', 'frelon', 'chat'], seq: 'p t m F s p b f A p t r B p s p' },
  { nom: 'Le champ de blé', theme: 'ble', boss: 'epouvantail', bossNom: 'Paillasson', en: ['chien', 'taupe', 'frelon'], seq: 'p b t B f p s D m p t r V p b p' },
  { nom: 'La mare noire', theme: 'mare', boss: 'crapaud', bossNom: 'Roi Croâ', en: ['frelon', 'chat', 'taupe'], seq: 'p m t E p s f A b p r V t p F p s p' },
  { nom: 'La cour de la ferme', theme: 'ferme', boss: 'brutus', bossNom: 'Brutus', en: ['chien', 'chien', 'taupe'], seq: 'p t b D s f R p m t T p r p Z p' },
  { nom: 'Les toits, la nuit', theme: 'toits', boss: 'duchesse', bossNom: 'Duchesse Griffue', en: ['chat', 'chat', 'frelon'], seq: 'p t s C m p t E f r V p t s A p' },
  { nom: 'La forêt', theme: 'foret', boss: 'sanglier', bossNom: 'Groin-Groin', en: ['chien', 'frelon', 'chat'], seq: 'p b t F s p R m f D p t r p Z s p' },
  { nom: 'Le champ hanté', theme: 'hante', boss: 'citrouille', bossNom: 'Citrouillard', en: ['taupe', 'frelon', 'chat'], seq: 'p t s T m b B f t E p r A p t p' },
  { nom: "L'usine à soupe", theme: 'usine', boss: 'mixator', bossNom: 'Mixator 3000', en: ['taupe', 'chien', 'frelon'], seq: 'p m t A b s Z p r t R f p m V p' },
  { nom: 'La montagne gelée', theme: 'neige', boss: 'congere', bossNom: 'Congère', en: ['chat', 'frelon', 'chien'], glace: 1, seq: 'p s t E m p b F t f R r p s A p' },
  { nom: 'Le manoir du jardinier', theme: 'manoir', boss: 'jardinator', bossNom: 'Le Jardinator', en: ['chien', 'chat', 'frelon', 'taupe'], seq: 'p t b C s m D p f t r A p b t s m Z p' }
];
const MOMENTS = { B: 'Pluie de bêches', T: 'Champ de taupes', F: 'Nuée de frelons', D: 'La meute', R: 'Les ronces', E: 'Les planches pourries', C: 'La gouttière à chats', A: 'Les ascenseurs', V: 'Le grand vol', Z: 'La totale' };
function alea(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function construire(n) {
  const def = NIVEAUX[n], d = n + 1, r = alea(977 * d + 5), col = [], g0 = { v: 0 };
  const N = { n, def, solides: [], plats: [], pics: [], ents: [], items: [], zones: [], reprises: [], panneaux: [], ressorts: [] };
  const X = () => col.length, Y = (g = g0.v) => SOL - g * TU, ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  const sol = (k, g = g0.v) => { for (let i = 0; i < k; i++) col.push(g); }, trou = k => { for (let i = 0; i < k; i++) col.push(null); };
  const px = c => c * TU, car = (c, y, or) => N.items.push({ x: px(c) + 24, y, or: or ? 1 : 0 });
  const ligne = (c, k, y) => { for (let i = 0; i < k; i++) car(c + i, y); }, arc = (c, k, y, h) => { for (let i = 0; i < k; i++) car(c + i, y - Math.sin((i + .5) / k * Math.PI) * h); };
  const plat = (c, y, w, o = {}) => { const p = { x: px(c), y, w: w * TU, x0: px(c), y0: y, ...o }; N.plats.push(p); return p; };
  const ent = (type, c, y, o = {}) => N.ents.push({ type, x: px(c) + 24, y, x0: px(c) + 24, y0: y, ph: r() * 6, ...o });
  const pics = (c, w, y) => N.pics.push({ x: px(c) + 4, y: y - 24, w: w * TU - 8, h: 24 });
  const ennemi = (c, g = g0.v) => { const t = def.en[ri(0, def.en.length - 1)]; ent(t, c, t === 'frelon' ? Y(g) - ri(90, 170) : Y(g)); };
  const M = {
    p() { const k = ri(9, 12), x = X(); sol(k); ligne(x + 2, ri(3, 5), Y() - 34); ennemi(x + k - 3); if (d > 6) ennemi(x + 4); },
    s() { const u = g0.v < 2 ? 1 : -1; for (let i = 0; i < 2; i++) { g0.v += u; const x = X(); sol(4); ligne(x + 1, 2, Y() - 34); } if (d > 2) ennemi(X() - 2); sol(3); g0.v = Math.max(0, g0.v - 1); sol(3); },
    t() { sol(2); const k = Math.min(5, 2 + Math.floor(d / 4) + ri(0, 1)), x = X(); trou(k); arc(x, k, Y() - 60, 70); sol(3); },
    b() { sol(3); const x = X(); sol(6, g0.v + 1); ent('taupe', x + 3, Y(g0.v + 1)); arc(x + 1, 4, Y(g0.v + 1) - 80, 50); sol(4); },
    f() { const x = X(); sol(12); plat(x + 2, Y() - 110, 3); plat(x + 6, Y() - 200, 3); ligne(x + 2, 3, Y() - 144); car(x + 7, Y() - 240, 1); ennemi(x + 9); if (d > 3) ent('chat', x + 3, Y() - 110); },
    r() { const x = X(); sol(8); N.ressorts.push({ x: px(x + 3), y: Y(), t: 9 }); for (let i = 0; i < 4; i++) car(x + 3, Y() - 130 - i * 52); car(x + 6, 90, 1); plat(x + 5, 130, 2); },
    m() { sol(2); const x = X(), k = 6 + Math.floor(d / 6); trou(k); plat(x + 1, Y() - 6, 2, { ax: (k - 3.5) * TU / 2, v: 1 + d * .03, cx: 1 }); arc(x, k, Y() - 80, 40); sol(3); },
    B() { const k = 15 + Math.floor(d * .7), x = X(); sol(k); N.zones.push({ x1: px(x + 1), x2: px(x + k - 1), t: Math.max(.95, 1.9 - d * .06), av: Math.max(.62, 1 - d * .025) }); for (let i = 2; i < k - 2; i += 2) car(x + i, Y() - 34); car(x + (k >> 1), Y() - 130, 1); if (d > 5) pics(x + (k >> 1), 1, Y()); },
    T() { const q = 4 + Math.floor(d / 4), x = X(); sol(q * 3 + 3); for (let i = 0; i < q; i++) { ent('taupe', x + 2 + i * 3, Y(), { ph: i * .75 }); arc(x + 1 + i * 3, 3, Y() - 90, 36); } },
    F() { sol(1); const q = 2 + Math.floor(d / 5), x = X(); for (let i = 0; i < q; i++) { trou(5); const c = X() - 5; ent('frelon', c + 2, Y() - 130 - (i % 2) * 60, { tir: d > 5 }); arc(c, 5, Y() - 60, 80); if (i < q - 1) { trou(2); plat(X() - 2, Y() - 10, 2); } } if (d > 8) ent('frelon', X() - 1, Y() - 230, { tir: 1 }); sol(3); car(x + 2, 90, 1); },
    D() { const x = X(); sol(5); sol(3, g0.v + 1); sol(6); sol(3, g0.v + 1); sol(6); const q = 2 + Math.floor(d / 4); for (let i = 0; i < q; i++) ent('chien', x + 10 + i * 11 / q + i, Y() - 60); ligne(x + 5, 3, Y(g0.v + 1) - 34); ligne(x + 14, 3, Y(g0.v + 1) - 34); arc(x + 8, 6, Y() - 90, 50); car(x + 11, Y() - 230, 1); },
    R() { sol(2); const q = 3 + Math.floor(d / 5), x = X(); for (let i = 0; i < q; i++) { const c = X(); sol(5); pics(c, 4, Y()); if (i % 2 === 0) plat(c + 1, Y() - 90, 2, d > 9 ? { ay: 36, v: 1.6 } : {}); arc(c, 5, Y() - 120, 30); } if (d > 6) ent('frelon', x + 7, Y() - 200, { tir: d > 9 }); car(x + 7, 100, 1); sol(3); },
    E() { sol(1); const q = 4 + Math.floor(d / 4); for (let i = 0; i < q; i++) { const c = X(); trou(3); plat(c + .5, Y() - 10 - (i % 3) * 34, 2, { fr: 1 }); car(c + 1, Y() - 60 - (i % 3) * 34); if (i === (q >> 1)) car(c + 1, Y() - 200, 1); if (d > 7 && i % 3 === 2) ent('frelon', c + 1, Y() - 220); } trou(1); sol(3); },
    C() { sol(2); const q = 3 + Math.floor(d / 5); for (let i = 0; i < q; i++) { const c = X(), h = 80 + (i % 2) * 60; sol(5); pics(c, 5, Y()); plat(c, Y() - h, 3); ent('chat', c + 2, Y() - h); ligne(c, 2, Y() - h - 34); if (i === 1) car(c + 4, 90, 1); } sol(3); },
    A() { sol(1); const q = 3 + Math.floor(d / 6); for (let i = 0; i < q; i++) { const c = X(); trou(4); plat(c + 1, Y() - 70, 2, { ay: 60 + d * 2, v: 1 + d * .035, ph: i * 1.7 }); arc(c, 4, Y() - 150, 30); if (d > 7 && i % 2) ent('frelon', c + 3, Y() - 180, { tir: d > 10 }); if (i === 1) car(c + 1, 80, 1); } trou(1); sol(3); },
    V() { sol(3); const x = X(); N.ressorts.push({ x: px(x - 1), y: Y(), t: 9 }); trou(6); plat(X() - 1, Y() - 20, 2); N.ressorts.push({ x: px(X()), y: Y() - 20, t: 9 }); trou(7); arc(x + 1, 11, Y() - 180, 60); car(x + 5, 70, 1); ent('frelon', x + 3, Y() - 120, { tir: d > 9 }); if (d > 9) ent('frelon', x + 9, Y() - 240, { tir: 1 }); sol(3); },
    Z() { const x = X(); sol(4); pics(X() - 1, 1, Y()); sol(4); trou(4); sol(5); sol(4); pics(X() - 2, 2, Y()); sol(4); N.zones.push({ x1: px(x + 1), x2: px(X() - 1), t: 1.5 - d * .03, av: .7 }); ent('chien', x + 14, Y()); ent('frelon', x + 9, Y() - 170, { tir: 1 }); ent('taupe', x + 6, Y()); for (let i = 1; i < 24; i += 2) car(x + i, Y() - (i > 7 && i < 12 ? 120 : 40)); car(x + 10, 90, 1); }
  };
  sol(8); N.reprises.push({ x: 150, y: Y(), pris: 1 });
  let k = 0;
  for (const t of def.seq.split(' ')) {
    if (t >= 'A' && t <= 'Z') { sol(2); N.panneaux.push({ x: px(X() - 1), y: Y(), nom: MOMENTS[t] }); k++; M[t](); sol(2); N.reprises.push({ x: px(X() - 1), y: Y() }); sol(2); } else M[t]();
  }
  N.durs = k;
  while (g0.v > 0) { g0.v--; sol(2); }
  sol(6); const pv = X(); N.reprises.push({ x: px(pv - 4), y: Y() }); N.porte = px(pv + 1); sol(5);
  N.arene = px(X()); sol(26); N.fin = px(X());
  for (let i = 0; i < col.length;) { let j = i; while (j < col.length && col[j] === col[i]) j++; if (col[i] !== null) N.solides.push({ x: px(i), y: Y(col[i]), w: px(j - i), h: 400 }); i = j; }
  N.total = N.items.reduce((s, i) => s + (i.or ? 5 : 1), 0); N.besoin = Math.ceil(N.total * .45);
  N.items.forEach(i => { i.y = Math.max(70, i.y); });
  return N;
}
