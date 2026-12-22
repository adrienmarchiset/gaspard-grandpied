// Moteur du jeu, sans affichage : pas fixe de 1/60 s. Les évènements (sons, particules) passent par G.ev(nom, x, y).
const DT = 1 / 60, G0 = 1750, VCOURSE = 250, COURSE_MAX = 8, ETOURDI = 3, VOL_MAX = 2.2, CLE_BOSS = 0;
function nouvellePartie(n, ev = () => {}) {
  const N = construire(n), p = { x: 150, y: SOL, vx: 0, vy: 0, w: 34, h: 60, dir: 1, pv: 4, max: 4, inv: 0, vol: VOL_MAX, course: 0, stun: 0, tir: 0, sol: 1, coy: 0, buf: 0, t: 0, colle: 0 };
  return { N, p, ev, n, t: 0, cam: 0, vw: 960, jauge: 0, pris: 0, morts: 0, tirs: [], etirs: [], beches: [], flaques: [], mort: 0, etat: 'jeu', rep: N.reprises[0], boss: null, zt: 1, msg: null, sec: { x: 150, y: SOL }, fige: 0, pousse: 0 };
}
const touche = (a, b) => a.x - a.w / 2 < b.x + b.w / 2 && a.x + a.w / 2 > b.x - b.w / 2 && a.y - a.h < b.y && a.y > b.y - b.h;
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), vers = (v, c, d) => v < c ? Math.min(c, v + d) : Math.max(c, v - d);
function solSous(G, x) { let y = 999; for (const s of G.N.solides) if (x >= s.x && x <= s.x + s.w) y = Math.min(y, s.y); return y; }

function blesse(G, sx, force) {
  const p = G.p; if ((p.inv > 0 && !force) || G.mort || G.etat !== 'jeu') return;
  if (G.dieu) { G.coups = (G.coups || 0) + 1; p.inv = 1.6; return; }
  p.pv--; p.inv = 1.8; p.vy = -380; p.vx = (p.x < sx ? -1 : 1) * 240; if (G.boss) { p.vy = -560; p.vx = (p.x < G.N.arene + 480 ? 1 : -1) * 250; p.vol = VOL_MAX; } p.stun = 0; p.course = 0; G.ev('aie', p.x, p.y - 30); G.secousse = .25;
  if (p.pv <= 0) { G.mort = 1.6; G.morts++; G.ev('mort', p.x, p.y - 30); }
}
function reapparait(G) {
  const p = G.p, r = G.rep; Object.assign(p, { x: r.x, y: r.y, vx: 0, vy: 0, pv: p.max, inv: 2, vol: VOL_MAX, course: 0, stun: 0 });
  G.mort = 0; G.tirs = []; G.etirs = []; G.beches = []; G.flaques = []; G.boss = null; G.sec = { x: r.x, y: r.y };
  G.N.ents = G.N.ents.filter(e => !e.sbire); for (const e of G.N.ents) if (!e.ko) Object.assign(e, { x: e.x0, y: e.y0, vx: 0, vy: 0, st: 0, tm: 0 });
  for (const q of G.N.plats) { q.tm = 0; q.casse = 0; }
}
function bouge(G, o, glisse) {   // déplacement + collisions pour le joueur, les chiens et les chats
  const S = G.N.solides; o.x += o.vx * DT; o.mur = 0;
  for (const s of S) if (o.x + o.w / 2 > s.x && o.x - o.w / 2 < s.x + s.w && o.y > s.y + 3 && o.y - o.h < s.y + s.h) {
    if (o.y - s.y < 14 && o.vy >= 0) { o.y = s.y; continue; }
    if (o.x < s.x + s.w / 2) o.x = s.x - o.w / 2; else o.x = s.x + s.w + o.w / 2; o.vx = 0; o.mur = 1;
  }
  const y0 = o.y; o.vy = Math.min(o.vy + G0 * DT * (o.g ?? 1), 800); o.y += o.vy * DT; const av = o.sol; o.sol = 0; o.plat = null;
  if (o.vy >= 0) {
    for (const s of S) if (o.x + o.w / 2 > s.x + 2 && o.x - o.w / 2 < s.x + s.w - 2 && y0 <= s.y + 4 && o.y >= s.y) { o.y = s.y; o.vy = 0; o.sol = 1; }
    for (const q of G.N.plats) if (!q.casse && o.x + o.w / 2 > q.x + 2 && o.x - o.w / 2 < q.x + q.w - 2 && y0 <= q.y + 8 + Math.abs(q.dy || 0) && o.y >= q.y - (av ? 3 : 0)) { o.y = q.y; o.vy = 0; o.sol = 1; o.plat = q; }
  }
}
function pas(G, i) {
  const { N, p } = G; G.t += DT; G.secousse = Math.max(0, (G.secousse || 0) - DT);
  if (G.fige > 0) { G.fige -= DT; if (!G.boss || G.boss.ko) return; }
  if (G.mort) { G.mort -= DT; p.vy += G0 * DT; p.y += p.vy * DT; if (G.mort <= 0) { G.ev('retour'); reapparait(G); } return; }
  // plateformes
  for (const q of N.plats) {
    const ox = q.x, oy = q.y, a = G.t * (q.v || 1) + (q.ph || 0);
    if (q.ax) q.x = q.x0 + (q.cx ? q.ax : 0) + Math.sin(a) * q.ax; if (q.ay) q.y = q.y0 + Math.sin(a) * q.ay;
    q.dx = q.x - ox; q.dy = q.y - oy; if (Math.abs(q.dx) > 40 || Math.abs(q.dy) > 40) q.dx = q.dy = 0;
    if (q.tm) { q.tm += DT; if (!q.casse && q.tm > .75) { q.casse = 1; G.ev('casse', q.x + q.w / 2, q.y); } if (q.tm > 3.6) { q.tm = 0; q.casse = 0; } }
  }
  if (p.sol && p.plat && !p.plat.casse) { p.x += p.plat.dx || 0; p.y += p.plat.dy || 0; if (p.plat.fr && !p.plat.tm) { p.plat.tm = DT; G.ev('craque', p.x, p.y); } }
  // joueur
  p.t += DT; p.inv -= DT; p.tir -= DT; p.colle -= DT; const glace = N.def.glace && p.sol && !p.plat;
  if (p.stun > 0) { p.stun -= DT; p.vx = vers(p.vx, 0, 700 * DT); if (p.stun <= 0) { p.course = 0; G.ev('reveil', p.x, p.y); } }
  else {
    const d = (i.d ? 1 : 0) - (i.g ? 1 : 0), vm = VCOURSE * (p.colle > 0 ? .5 : 1);
    p.vx = vers(p.vx, d * vm + (G.vent || 0), (p.sol ? (glace ? 420 : d ? 1700 : 2300) : 1300) * DT); if (d) p.dir = d;
    if (p.sol) { if (d && Math.abs(p.vx) > 90) p.course += DT; else p.course = Math.max(0, p.course - 5 * DT); }
    if (p.course > 6 && !p.sf) { p.sf = 1; G.ev('souffle', p.x, p.y); } if (p.course < 5) p.sf = 0;
    if (p.course >= COURSE_MAX) { p.stun = ETOURDI; p.vx *= .8; G.ev('chute', p.x, p.y); }
    if (i.sautP) p.buf = .13; p.buf -= DT; p.coy = p.sol ? .1 : p.coy - DT;
    if (p.buf > 0 && p.coy > 0) { p.vy = -690; p.buf = p.coy = 0; p.sol = 0; p.haut = 1; G.ev('saut', p.x, p.y); }
    if (p.haut && !i.saut && p.vy < -260) p.vy = -260; if (p.vy >= 0) p.haut = 0;
    p.enVol = 0; if (i.vol) { if (p.vol > 0) { p.vol -= DT; p.vy = vers(p.vy, -235, 3600 * DT); p.enVol = 1; if ((p.bat = (p.bat || 0) - DT) < 0) { p.bat = .24; G.ev('vol', p.x, p.y); } } else { p.vy = Math.min(p.vy, 150); p.enVol = 2; } }
    if (i.tir && p.tir <= -.02) { p.tir = .27; G.tirs.push({ x: p.x + p.dir * 26, y: p.y - 24, vx: p.dir * 560 + p.vx * .3, vy: -70, w: 14, h: 14, t: 0 }); G.ev('tir', p.x + p.dir * 24, p.y - 24); }
  }
  const auSol = p.sol; bouge(G, p); if (!auSol && p.sol) G.ev('pose', p.x, p.y);
  if (p.y < 70) { p.y = 70; p.vy = Math.max(0, p.vy); }
  const a = G.boss ? N.arene + 20 : 20, z = G.boss ? N.arene + Math.min(G.vw, N.fin - N.arene) - 20 : N.porte + 20; p.x = borne(p.x, a, z);
  if (p.sol && p.stun <= 0) { p.vol = Math.min(VOL_MAX, p.vol + 2.6 * DT); if (!p.plat && p.inv < 1 && !N.pics.some(q => p.x + 60 > q.x && p.x - 60 < q.x + q.w)) { const s = N.solides.find(s => p.x > s.x + 30 && p.x < s.x + s.w - 30 && p.y === s.y); if (s) G.sec = { x: p.x, y: p.y }; } }
  if (p.y > 640) { blesse(G, p.x, 1); G.ev('trou', p.x, 500); if (!G.mort) { Object.assign(p, { x: G.sec.x, y: G.sec.y, vx: 0, vy: 0, inv: 2, vol: VOL_MAX }); G.chutes = (G.chutes || 0) + 1; } }
  for (const q of N.pics) if (p.x + 12 > q.x && p.x - 12 < q.x + q.w && p.y > q.y + 6 && p.y - p.h < q.y + q.h) blesse(G, q.x + q.w / 2);
  for (const q of N.ressorts) { q.t += DT; if (p.vy >= 0 && Math.abs(p.x - q.x) < 36 && p.y > q.y - 34 && p.y <= q.y + 6) { p.vy = -980; p.y = q.y - 35; p.sol = 0; p.haut = 0; p.vol = VOL_MAX; q.t = 0; G.ev('ressort', q.x, q.y); } }
  // carottes
  for (const c of N.items) if (!c.pris && Math.abs(c.x - p.x) < 34 && Math.abs(c.y - (p.y - 32)) < 46) {
    c.pris = 1; const v = c.or ? 5 : 1; G.pris += c.pousse ? 0 : v; const av = G.jauge >= N.besoin, k = Math.floor(G.jauge / N.besoin); G.jauge += v; G.ev(c.or ? 'or' : 'carotte', c.x, c.y);
    if (c.coeur && p.pv < p.max) { p.pv++; G.ev('coeur', p.x, p.y - 60); } if (!av && G.jauge >= N.besoin) { G.ev('jauge', p.x, p.y - 90); }
    if (Math.floor(G.jauge / N.besoin) > k && p.pv < p.max) { p.pv++; G.ev('coeur', p.x, p.y - 60); }
  }
  for (const r of N.reprises) if (!r.pris && Math.abs(r.x - p.x) < 40 && Math.abs(r.y - p.y) < 160) { r.pris = 1; G.rep = r; if (p.pv < p.max) p.pv++; G.ev('reprise', r.x, r.y); }
  for (const q of N.panneaux) if (!q.vu && p.x > q.x - 30) { q.vu = 1; G.msg = { t: q.nom, d: 2.4 }; G.ev('danger'); }
  if (G.msg && (G.msg.d -= DT) <= 0) G.msg = null;
  // porte du boss
  if (!G.boss && p.x > N.porte - 40 && G.etat === 'jeu') {
    if (G.jauge >= N.besoin) entreBoss(G);
    else { G.msg = { t: `Il manque ${N.besoin - G.jauge} carottes`, d: .4 }; if ((G.pousse += DT) > 1.1 && N.items.filter(c => c.pousse && !c.pris).length < 4) { G.pousse = 0; N.items.push({ x: N.porte - 70 - 45 * Math.floor(G.t * 7 % 4), y: solSous(G, N.porte) - 34, or: 0, pousse: 1 }); G.ev('pousse', N.porte - 100, p.y); } }
  }
  // zones de bêche
  const zo = !G.boss && N.zones.find(q => p.x > q.x1 && p.x < q.x2);
  if (zo) { if ((G.zt -= DT) <= 0) { G.zt = zo.t; tombeBeche(G, p.x + p.vx * .45, zo.av); } } else G.zt = .7;
  for (const b of G.beches) { b.t += DT; if (!b.hit && b.t > b.av) { const y = solSous(G, b.x); b.y = Math.min(y, (b.t - b.av) / .1 * y); if (b.y >= y) { b.hit = b.t; G.ev('beche', b.x, y > 900 ? 560 : y); G.secousse = .12; } if (touche(p, { x: b.x, y: b.y, w: 42, h: 500 })) blesse(G, b.x); } }
  G.beches = G.beches.filter(b => !b.hit || b.t - b.hit < .7);
  // tirs du lapin
  for (const s of G.tirs) {
    s.t += DT; s.vy += 260 * DT; s.x += s.vx * DT; s.y += s.vy * DT; if (s.t > 1.2) s.ko = 1;
    if (s.y > solSous(G, s.x) + 2) { s.ko = 1; G.ev('splat', s.x, s.y); }
    for (const e of N.ents) if (!e.ko && !s.ko && e.bx && touche(s, e.bx)) { s.ko = 1; e.pv--; e.fl = .12; G.ev('touche', s.x, s.y); if (e.pv <= 0) { e.ko = 1; G.ev('tue', e.x, e.y - 30); } }
    for (const e of G.etirs) if (e.pv && !s.ko && touche(s, e)) { s.ko = 1; if (--e.pv <= 0) { e.ko = 1; G.ev('tue', e.x, e.y); } }
    const b = G.boss; if (b && !s.ko && !b.ko && !b.cache && touche(s, b.hit)) { s.ko = 1; if (!b.pret) continue; b.pv -= b.sonne ? 2 : 1; b.fl = .1; G.ev('boss', s.x, s.y); if (b.pv <= 0) finBoss(G); else if (b.phase === 1 && b.pv <= b.max / 2) { b.phase = 2; G.ev('rage', b.x, b.y - 100); N.items.push({ x: p.x < b.x ? N.arene + 90 : N.arene + 800, y: 250, or: 1, coeur: 1, pousse: 1 }); G.secousse = .5; } }
  }
  G.tirs = G.tirs.filter(s => !s.ko);
  for (const e of N.ents) if (!e.ko && Math.abs(e.x - p.x) < 1100) ennemi(G, e);
  for (const f of G.flaques) { f.t -= DT; if (p.sol && Math.abs(p.x - f.x) < 42 && Math.abs(p.y - f.y) < 8) p.colle = .2; } G.flaques = G.flaques.filter(f => f.t > 0);
  tirsEnnemis(G); if (G.boss) pasBoss(G);
  const cible = G.boss ? N.arene - Math.max(0, (G.vw - (N.fin - N.arene)) / 2) : borne(p.x - G.vw * .42 + p.dir * 40, 0, N.arene - G.vw * .55);
  G.cam += (cible - G.cam) * (1 - Math.pow(.002, DT));
}
function tombeBeche(G, x, av) { G.beches.push({ x, t: 0, av, y: -200 }); G.ev('alerte', x, 0); }

const PV = { taupe: 2, frelon: 1, chien: 2, chat: 2 };
function ennemi(G, e) {
  const p = G.p, d = G.n + 1; e.pv ??= PV[e.type] + (d > 9 ? 1 : 0); e.tm = (e.tm || 0) + DT; e.fl = (e.fl || 0) - DT; e.t = G.t + e.ph; let mal = 1;
  if (e.type === 'taupe') { const k = (e.t * .55) % 1; e.haut = k > .06 && k < .82; if (e.haut && !e.av && Math.abs(e.x - p.x) < 500) G.ev('taupe', e.x, e.y); e.av = e.haut; e.bx = e.haut ? { x: e.x, y: e.y, w: 48, h: 62 } : null; }
  else if (e.type === 'frelon') {
    e.st ||= 0; const dx = p.x - e.x;
    if (e.st === 0) { e.x += (e.x0 + Math.sin(e.t * 1.1) * 60 - e.x) * .05; e.y += (e.y0 + Math.sin(e.t * 2.6) * 18 - e.y) * .06; e.dir = dx < 0 ? -1 : 1;
      if (e.tm > 2.2 && Math.abs(dx) < 330) { e.tm = 0; if (e.tir && !e.alt) { e.alt = 1; vise(G, e.x, e.y - 20, 250, 'dard'); } else { e.alt = 0; e.st = 1; e.vx = borne(dx * 1.1, -260, 260); e.vy = borne((p.y - 30 - e.y) * 1.3, 40, 300); G.ev('bzz', e.x, e.y); } } }
    else { e.x += e.vx * DT; e.y += e.vy * DT; e.vy -= 330 * DT; if (e.tm > 1.5) { e.st = 0; e.tm = 0; e.x0 = borne(e.x, e.x0 - 200, e.x0 + 200); } }
    e.bx = { x: e.x, y: e.y + 14, w: 52, h: 36 };
  } else if (e.type === 'chien') {
    e.w = 56; e.h = 44; e.vx ||= 0; e.vy ||= 0; const dx = p.x - e.x, vu = Math.abs(dx) < 400 && Math.abs(p.y - e.y) < 170;
    e.dir ||= -1; if (vu && !e.vu) G.ev('wouf', e.x, e.y); e.vu = vu;
    if (e.sol) { if (vu) { if (Math.abs(dx) > 30) e.dir = Math.sign(dx); } else if (e.tm > 2) { e.tm = 0; e.dir *= -1; }
      const v = vu ? 165 + d * 6 : 60, dev = solSous(G, e.x + e.dir * 40); if (dev > e.y + 60) { e.vx = 0; if (!vu) e.dir *= -1; } else e.vx = e.dir * v; if (e.mur) e.vy = -520; }
    bouge(G, e); if (e.y > 700) e.ko = 1; e.bx = { x: e.x, y: e.y, w: 58, h: 46 };
  } else if (e.type === 'chat') {
    e.w = 40; e.h = 50; e.vx ||= 0; e.vy ||= 0; const dx = p.x - e.x; if (e.sol) { e.vx = 0; e.dir = Math.sign(dx) || 1; if (e.tm > 1.5 && Math.abs(dx) < 270 && Math.abs(p.y - e.y) < 220) { if (!e.pre) { e.pre = e.tm; G.ev('miaou', e.x, e.y); } if (e.tm - e.pre > .35) { e.pre = 0; e.tm = 0; e.vx = borne(dx * 1.35, -300, 300); e.vy = -560; } } }
    const q = e.vx; bouge(G, e); if (!e.sol) e.vx = q; if (e.y > 700) e.ko = 1; e.bx = { x: e.x, y: e.y, w: 44, h: 56 };
  }
  if (e.bx && touche(p, { ...e.bx, w: e.bx.w - 10, h: e.bx.h - 8 })) blesse(G, e.x);
}
// projectiles ennemis
function lance(G, x, y, vx, vy, k, o = {}) { const e = { x, y, vx, vy, k, w: 24, h: 24, t: 0, vie: 5, ...o }; G.etirs.push(e); return e; }
function vise(G, x, y, v, k, o = {}, da = 0) { const p = G.p, a = Math.atan2(p.y - 32 - y, p.x - x) + da; G.ev('crache', x, y); return lance(G, x, y, Math.cos(a) * v, Math.sin(a) * v, k, o); }
function cloche(G, x, y, tx, T, k, o = {}) { const g = o.g || 900, ty = solSous(G, tx) > 900 ? SOL : solSous(G, tx); return lance(G, x, y, (tx - x) / T, (ty - y - g * T * T / 2) / T, k, { ...o, g }); }
function tirsEnnemis(G) {
  const p = G.p;
  for (const e of G.etirs) {
    e.t += DT; if (e.att > 0) { e.att -= DT; continue; }
    if (e.g) e.vy += e.g * DT; if (e.guide) { const a = Math.atan2(p.y - 30 - e.y, p.x - e.x); e.vx += Math.cos(a) * e.guide * DT; e.vy += Math.sin(a) * e.guide * DT; const v = Math.hypot(e.vx, e.vy), m = e.vmax || 170; if (v > m) { e.vx *= m / v; e.vy *= m / v; } }
    if (e.onde) e.y0 ??= e.y; if (e.sinus) { e.y0 ??= e.y; e.y = e.y0 + Math.sin(e.t * 4) * e.sinus; } if (e.retour && e.t > e.retour) e.vx += e.rx * DT;
    e.x += e.vx * DT; if (!e.sinus) e.y += e.vy * DT;
    const s = solSous(G, e.x); if (e.y >= s - 2 && e.vy >= 0 && (e.g || e.vy > 0)) { if (e.reb > 0) { e.reb--; e.y = s - 3; e.vy = -Math.abs(e.vy) * .8; } else if (e.roule) { e.y = s; e.vy = 0; } else { e.ko = 1; G.ev('splat', e.x, e.y, e.k); if (e.flaque) G.flaques.push({ x: e.x, y: s, t: 6 }); } }
    if (e.t > e.vie || e.x < G.cam - 200 || e.x > G.cam + G.vw + 200) e.ko = 1;
    if (touche(p, { x: e.x, y: e.y + (e.pied ? 0 : e.h / 2 - 4), w: e.w - 8, h: e.h - 8 })) { blesse(G, e.x); if (!e.onde && !e.roule) e.ko = 1; }
  }
  G.etirs = G.etirs.filter(e => !e.ko);
}
