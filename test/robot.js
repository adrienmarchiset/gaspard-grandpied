// Robot de test : traverse chaque niveau et combat chaque boss, sans affichage.
// node test/robot.js [dieu]   (dieu = on compte les coups sans mourir)
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['niveaux', 'moteur', 'combats'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n');
const dieu = process.argv.includes('dieu'), un = process.argv.find(a => /^\d+$/.test(a));
const S = vm.runInNewContext(`(()=>{${src};return{nouvellePartie,pas,NIVEAUX,SOL,solSous,construire}})()`, { console, Math });
function porte(G, x, y) { return S.solSous(G, x) < 700 && S.solSous(G, x) >= y - 170 || G.N.plats.some(q => !q.casse && x > q.x && x < q.x + q.w && q.y > y - 60); }
function pilote(G, m) {
  const { p, N } = G, i = { g: 0, d: 0, saut: 0, vol: 0, tir: 0, sautP: 0 }, b = G.boss;
  const pic = x => N.pics.some(q => x > q.x - 14 && x < q.x + q.w + 14 && p.y > q.y - 10 - (p.sol ? 0 : 60) && p.y < q.y + 60);
  if (b) {
    // chaque vie essaie un style différent (distances, réflexes) : on vérifie qu'un humain moyen a de quoi gagner
    if (m.vie !== G.morts) { m.vie = G.morts; m.near = 170 + Math.random() * 170; m.loin = 80 + Math.random() * 120; m.alt = 150 + Math.random() * 130; }
    const dx = b.x - p.x, s = Math.sign(dx) || 1, W = Math.min(G.vw, N.fin - N.arene), g = p.x - N.arene, dr = W - g;
    const vb = b.x - (m.bx ?? b.x); m.bx = b.x; const fonce = b.alerte || Math.abs(vb) > 3.5 || b.y < S.SOL - 10 || b.tasse;
    const danger = [...G.etirs.filter(e => (e.x - p.x) * e.vx < 0 || Math.abs(e.x - p.x) < 60 || e.att > 0), ...G.beches.filter(q => !q.hit)].filter(e => Math.abs(e.x - p.x) < m.loin && Math.abs((e.y > 0 ? e.y : p.y) - p.y + 30) < 110)[0];
    if (m.trav && (p.x - m.trav.x) * m.trav.s > 0) m.trav = null;
    if (!m.trav && fonce && Math.abs(dx) < m.near + 110 && b.y > S.SOL - 60) m.trav = { s, x: b.x + s * 230, t: G.t }; if (m.trav && G.t - m.trav.t > 2) m.trav = null;
    if (m.trav) { i.sautP = p.sol; i.saut = 1; i.vol = !p.sol && p.vy > -300 && p.y > S.SOL - 330 ? 1 : 0; if (p.y < S.SOL - m.alt || Math.abs(dx) > 200) i[m.trav.s > 0 ? 'd' : 'g'] = 1; }
    else if (b.y < S.SOL - 40 && Math.abs(dx) < 220) i[(s > 0 ? g < 130 : dr > 130) ? 'd' : 'g'] = 1;
    else { if (Math.abs(dx) < m.near) i[s > 0 ? (g > 70 ? 'g' : 'd') : (dr > 70 ? 'd' : 'g')] = 1; else if (p.dir !== s) i[s > 0 ? 'd' : 'g'] = 1; if (danger) { i.sautP = p.sol; i.saut = 1; i.vol = p.vy > -100; if (danger.k === 'liane') { i.saut = i.sautP = i.vol = 0; } if (danger.k === 'liane' || danger.vy > 60 || danger.t !== undefined && danger.av) { i.g = i.d = 0; i[danger.x > p.x ? (g > 60 ? 'g' : 'd') : (dr > 60 ? 'd' : 'g')] = 1; } } }
    i.tir = Math.sign(dx) === p.dir; return i;
  }
  const ahead = [30, 60, 95].map(k => p.x + k); i.d = 1; if (p.course > 6.3) m.rep = 1; if (p.course < .5) m.rep = 0;
  const zone = N.zones.some(q => p.x > q.x1 - 30 && p.x < q.x2), sur = p.sol && !p.plat && !pic(p.x);
  if (m.rep && sur && !zone) i.d = 0;
  const e = N.ents.find(e => !e.ko && e.x > p.x - 20 && e.x < p.x + 330 && Math.abs(e.y - p.y) < 190); if (e && Math.abs((e.type === 'frelon' ? e.y + 0 : e.y) - p.y) < 60) { i.tir = 1; if (p.sol && e.x - p.x < 260 && e.bx) i.d = 0; if (p.sol && e.type === 'taupe' && !e.bx && e.x - p.x < 120 && e.x - p.x > 45) i.d = 0; }
  const vide = ahead.some(x => !porte(G, x, p.y)), piq = ahead.some(pic), mur = p.mur || N.solides.some(s => s.x > p.x && s.x < p.x + 60 && s.y < p.y - 10);
  if (e && e.type !== 'taupe' && e.x - p.x < 90) m.saute = 1;
  if (p.sol && (vide || piq || mur || m.saute) && (i.d || p.plat)) { i.sautP = 1; m.saute = 0; i.d = 1; } i.saut = 1;
  if (!p.sol) { i.d = 1; const des = [0, 50, 100].map(k => p.x + k), ok = des.every(x => porte(G, x, p.y)) && !des.some(pic); if (!ok && p.vy > -60 && p.y > 170) i.vol = 1; if (p.vol < .1 && !ok) i.vol = 1; if (p.plat) i.d = 1; }
  if (p.x > N.porte - 30 && !b && G.jauge < N.besoin || m.ret) { const c = N.items.find(c => c.pousse && !c.pris); m.ret = !!c && G.jauge < N.besoin; i.saut = i.sautP = i.vol = i.d = i.g = 0; if (c) i[c.x < p.x ? 'g' : 'd'] = 1; return i; }
  if (p.enVol && G.N.plats.some(q => !q.casse && q.x < p.x + 10 && q.x + q.w > p.x - 10 && q.y > p.y && q.y < p.y + 150) && p.vol < 1.2) { i.vol = 0; i.d = 0; }
  return i;
}
let ko = 0; console.log('niveau                    durs long. carottes  parcours  combat  coups chutes');
S.NIVEAUX.forEach((d, n) => {
  if (un && +un !== n + 1) return; const ev = {}, G = S.nouvellePartie(n, k => ev[k] = (ev[k] || 0) + 1), m = {}; G.dieu = dieu; if (process.env.B) { G.jauge = 999; G.p.x = G.N.porte; G.p.y = 300; G.rep = G.N.reprises[G.N.reprises.length - 1]; } let t = 0, tb = 0, maxx = 0, tx = 0;
  while (t < 900 && G.etat !== 'fini') { S.pas(G, pilote(G, m)); t += 1 / 60; if (G.boss) tx = t; if (G.boss && !tb) { tb = t; G.cb = G.coups; } if (G.p.x > maxx + 5) { maxx = G.p.x; tx = t; } if (!G.boss && t - tx > 90) break; if (process.env.T && (G.coups || 0) > (m.c || 0)) { m.c = G.coups; if (!G.boss) console.log('coup tuile', (G.p.x / 48).toFixed(1), 'y', G.p.y | 0, 'stun', G.p.stun.toFixed(1), 'zone', G.N.zones.some(q => G.p.x > q.x1 && G.p.x < q.x2)); } if (!isFinite(G.p.x)) throw 'NaN'; }
  const ok = G.etat === 'fini'; if (!ok) ko++;
  console.log(`${ok ? 'OK ' : 'KO '} ${String(n + 1).padStart(2)} ${d.nom.padEnd(24)} ${G.N.durs} ${String(Math.round(G.N.porte / 48)).padStart(4)}  ${G.pris}/${G.N.besoin}/${G.N.total}   ${(tb || t).toFixed(0).padStart(5)}s ${(tb ? t - tb : 0).toFixed(0).padStart(5)}s  ${G.cb ?? G.coups ?? 0}+${(G.coups || 0) - (G.cb || 0)}  ${G.chutes || 0} morts ${G.morts} ${ok ? '' : 'x=' + Math.round(maxx / 48) + ' ' + G.p.y.toFixed(0)}`);
});
if (process.env.T) {}
process.exit(ko ? 1 : 0);
