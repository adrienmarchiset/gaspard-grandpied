// Boucle principale, menus, commandes et sauvegarde.
const $ = s => document.querySelector(s), cv = $('#jeu'); ctx = cv.getContext('2d');
let G = null, ecran = 'titre', niv = 0, dernier = 0, acc = 0, tMenu = 0, vueY = 0;
const CLE = 'gaspard-1'; let sauve = { max: 0, et: {}, m: false, s: false, fin: 0 };
try { sauve = Object.assign(sauve, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) {}
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(sauve)); } catch (e) {} };
Son.regle(sauve.m, sauve.s);
const inp = { g: 0, d: 0, saut: 0, vol: 0, tir: 0, sautP: 0 }, clav = {}, tact = {};
const TOUCHES = { ArrowLeft: 'g', KeyA: 'g', KeyQ: 'g', ArrowRight: 'd', KeyD: 'd', Space: 'saut', ArrowUp: 'saut', KeyW: 'saut', ShiftLeft: 'vol', ShiftRight: 'vol', KeyF: 'vol', KeyV: 'vol', KeyC: 'tir', KeyX: 'tir', Enter: 'tir', ControlLeft: 'tir' };
function fusion() { for (const k of ['g', 'd', 'saut', 'vol', 'tir']) { const v = clav[k] || tact[k] ? 1 : 0; if (k === 'saut' && v && !inp.saut) inp.sautP = 1; inp[k] = v; } }

function taille() {
  const w = innerWidth, h = innerHeight; let cw = w, ch = h; const portrait = w / h < 1.35; if (portrait) ch = Math.min(h * .62, w * 540 / 860); else if (w / h > 2.31) cw = h * 2.31;
  VW = Math.max(400, 540 * cw / ch); const dpr = Math.min(devicePixelRatio || 1, 3), px = Math.min(ch * dpr, 900), e = px / 540; document.body.classList.toggle('portrait', portrait);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.width = Math.round(VW * e); cv.height = Math.round(px); document.documentElement.style.setProperty('--ch', ch + 'px');
  if (Math.abs(e - ECH) > .01) { ECH = e; banque.clear(); if (G) decor = peintDecor(niv, ECH); } if (G) G.vw = VW; if (G) dessineTout(0);
}
function montre(nom) { ecran = nom; document.querySelectorAll('.ecran').forEach(e => e.hidden = e.id !== nom); document.body.classList.toggle('enjeu', nom === 'enjeu'); const b = $('#' + nom + ' .principal'); if (b && matchMedia('(hover:hover)').matches) b.focus(); }
function evenement(n, x, y, k) {
  Son.fait(n); if (G) effets(n, x || 0, y || 0, k); if (navigator.vibrate && (n === 'aie' || n === 'beche')) try { navigator.vibrate(n === 'aie' ? 60 : 20); } catch (e) {}
  if (n === 'entreBoss') Son.joue('boss', niv); if (n === 'retour' && Son.dernier === 'boss') Son.joue('niveau', niv); if (n === 'bossMort') Son.arret(); Son.dernier = n === 'entreBoss' ? 'boss' : n === 'retour' ? '' : Son.dernier; if (n === 'fini') setTimeout(victoire, 700);
}
function lanceNiveau(n) {
  $('#aide').hidden = true; relache();
  niv = n; const d = NIVEAUX[n]; Son.arret(); $('#c-num').textContent = `Niveau ${n + 1}`; $('#c-nom').textContent = d.nom; const N = construire(n); $('#c-info').textContent = `${N.durs} moments difficiles, puis ${d.bossNom}`; const v = $('#c-boss').getContext('2d'); montre('carte');
  setTimeout(() => { vignette(v, 'b_' + d.boss); }, 20);
  setTimeout(() => { for (const k of [...banque.keys()]) if (k.startsWith('b_') && !k.startsWith('b_' + d.boss)) banque.delete(k); parts = []; jaugeAff = 0; decor = peintDecor(n, ECH); G = nouvellePartie(n, evenement); G.vw = VW; G.cam = 0; precalcule(['repos', 'course', 'vol', 'carotte', 'etourdi', 'tir', 'or', 'fatigue', ...new Set(d.en), 'beche', 'b_' + d.boss]); }, 60);
  setTimeout(() => { if (ecran !== 'carte') return; montre('enjeu'); acc = 0; dernier = performance.now(); Son.joue('niveau', n); if (n === 0 && !sauve.et[0]) aide(); }, 1900);
}
let file = []; function precalcule(l) { file = []; for (const k of l) for (let i = 0; i < IMG[k][3]; i++) file.push([k, (i + .01) / IMG[k][3] * IMG[k][2]]); }
function aide() { const a = $('#aide'); a.hidden = false; setTimeout(() => a.hidden = true, 9000); }
function vignette(v, nom, t = .9) { const q = image(nom, t), w = v.canvas.width, h = v.canvas.height, k = Math.min(w / q.width, h / q.height); v.clearRect(0, 0, w, h); v.drawImage(q, (w - q.width * k) / 2, (h - q.height * k) / 2, q.width * k, q.height * k); }
function victoire() {
  const g = G, et = 1 + (g.pris >= g.N.total * .8 ? 1 : 0) + (g.morts === 0 ? 1 : 0); sauve.et[niv] = Math.max(sauve.et[niv] || 0, et); sauve.max = Math.max(sauve.max, Math.min(14, niv + 1)); if (niv === 14) sauve.fin = 1; garde();
  $('#v-titre').textContent = niv === 14 ? 'Le potager est libre !' : `${g.N.def.bossNom} : au tapis !`; $('#v-et').innerHTML = [0, 1, 2].map(i => `<i class="${i < et ? 'on' : ''}"></i>`).join('');
  $('#v-txt').innerHTML = `<li class="ok">Boss vaincu</li><li class="${g.pris >= g.N.total * .8 ? 'ok' : ''}">Carottes : ${g.pris} sur ${g.N.total} (il en faut ${Math.ceil(g.N.total * .8)})</li><li class="${g.morts ? '' : 'ok'}">${g.morts ? `Tombé ${g.morts} fois` : 'Sans perdre tous tes cœurs'}</li>`;
  $('#v-fin').hidden = niv !== 14; $('#v-suite').hidden = niv === 14; montre('victoire'); Son.joue('titre');
}
function menuNiveaux() {
  const l = $('#liste'); l.innerHTML = NIVEAUX.map((d, i) => `<button data-n="${i}" ${i > sauve.max ? 'disabled' : ''}><canvas width="150" height="112"></canvas><b>${i + 1}. ${d.nom}</b><span class="et">${[0, 1, 2].map(k => `<i class="${k < (sauve.et[i] || 0) ? 'on' : ''}"></i>`).join('')}</span></button>`).join(''); $('#tout').hidden = sauve.max >= 14; montre('niveaux');
  const e = ECH; let i = 0; const bs = [...l.children]; (function un() { if (ecran !== 'niveaux' || i >= bs.length) return; const I = IMG['b_' + NIVEAUX[i].boss], v = bs[i].querySelector('canvas').getContext('2d'); const av = c; begin(v); c.save(); c.translate(75, 105); c.scale(.36, .36); I[0](.9); c.restore(); c = av; i++; setTimeout(un, 0); })();
}
function pause() { if (ecran !== 'enjeu' || !G || G.etat !== 'jeu') return; relache(); montre('pause'); Son.pause(); }
function reprend() { Son.reprend(); montre('enjeu'); dernier = performance.now(); acc = 0; }
function relache() { for (const k in clav) clav[k] = 0; for (const k in tact) tact[k] = 0; fusion(); inp.sautP = 0; document.querySelectorAll('.t').forEach(b => b.classList.remove('on')); }
function titre() { G = null; Son.reprend(); montre('titre'); Son.joue('titre'); }
function dessineTitre(dt) {
  tMenu += dt; if (!decor || decor.n !== 'titre') { decor = peintDecor(11, ECH); decor.n = 'titre'; } const t = tMenu, m = VW / 2; ctx.drawImage(decor.ciel, 0, 0, Math.max(1260, VW), 540);
  const tour = (q, v) => { let x = -((t * v) % q.lw); for (; x < VW; x += q.lw) ctx.drawImage(q, x, 0, q.lw + .6, 540); }; tour(decor.loin, 14); tour(decor.pres, 34); let x = -((t * 90) % 192); for (; x < VW; x += 192) ctx.drawImage(decor.sol, x, 450, 192.6, 340);
  for (let i = 0; i < 5; i++) { const q = (VW + 200 - (t * 90 + i * 260) % (VW + 400)); pose(i === 2 ? 'or' : 'carotte', t + i, q, 452, { sx: 1.5, sy: 1.5 }); }
  pose('chien', t, m - 290 + sin(t) * 20, 452, { sx: 1.35, sy: 1.35 }); pose('vol', t, m + 10, 330 + sin(t * 1.7) * 16, { sx: 1.5, sy: 1.5 }); pose('frelon', t, m + 310, 330 + cos(t * 2) * 14, { f: -1, sx: 1.2, sy: 1.2 });
}
function dessineTout(dt) { ctx.setTransform(ECH, 0, 0, ECH, 0, 0); if (G && ecran !== 'titre' && ecran !== 'niveaux') dessine(G, dt); else dessineTitre(dt); }
function boucle(n) {
  requestAnimationFrame(boucle); const dt = Math.min(.1, (n - dernier) / 1000 || 0); if (dt < .012 && ecran !== 'enjeu') return; dernier = n;
  for (let i = 0; i < 2 && file.length; i++) image(...file.shift());
  if (ecran === 'enjeu' && G) { fusion(); acc += dt; let k = 0; while (acc >= DT && k++ < 5) { pas(G, inp); inp.sautP = 0; acc -= DT; } if (k > 5) acc = 0; dessineTout(dt); }
  else if (ecran === 'titre' || ecran === 'niveaux') dessineTout(dt);
}
// commandes tactiles : on relit tous les doigts à chaque évènement, ce qui permet de glisser d'une touche à l'autre
const bt = [...document.querySelectorAll('.t')];
function doigts(ev) {
  if (ecran !== 'enjeu') return; if (ev.cancelable) ev.preventDefault(); for (const k in tact) tact[k] = 0;
  for (const q of ev.touches) { let best = null, dm = 1e9; for (const b of bt) { const r = b.getBoundingClientRect(), dx = Math.max(r.left - q.clientX, 0, q.clientX - r.right), dy = Math.max(r.top - q.clientY, 0, q.clientY - r.bottom), d = Math.hypot(dx, dy); if (d < 26 && d < dm) { dm = d; best = b; } } if (best) tact[best.dataset.k] = 1; }
  bt.forEach(b => b.classList.toggle('on', !!tact[b.dataset.k])); fusion();
}
for (const e of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) $('#enjeu').addEventListener(e, ev => { if (ev.target.closest('#b-pause')) return; doigts(ev); }, { passive: false });
bt.forEach(b => { b.addEventListener('mousedown', e => { e.preventDefault(); tact[b.dataset.k] = 1; b.classList.add('on'); fusion(); }); for (const e of ['mouseup', 'mouseleave']) b.addEventListener(e, () => { tact[b.dataset.k] = 0; b.classList.remove('on'); fusion(); }); });
addEventListener('touchstart', () => document.body.classList.add('tactile'), { passive: true, once: true }); if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('tactile');
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { ecran === 'enjeu' ? pause() : ecran === 'pause' && reprend(); return; } const k = TOUCHES[e.code]; if (k && ecran === 'enjeu') { e.preventDefault(); if (!e.repeat) { clav[k] = 1; fusion(); } } });
addEventListener('keyup', e => { const k = TOUCHES[e.code]; if (k) { clav[k] = 0; fusion(); } });
addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Son.pause(); } else if (ecran !== 'pause') Son.reprend(); });
window.onAppPause = () => { pause(); Son.pause(); }; window.onAppResume = () => { if (ecran !== 'pause') Son.reprend(); };
window.onBackKey = () => { if (ecran === 'enjeu') { pause(); return true; } if (ecran === 'pause') { reprend(); return true; } if (ecran !== 'titre') { titre(); return true; } return false; };
function sons() { $('#s-m').textContent = `Musique : ${sauve.m ? 'non' : 'oui'}`; $('#s-s').textContent = `Bruitages : ${sauve.s ? 'non' : 'oui'}`; $('#s-m2').textContent = $('#s-m').textContent; $('#s-s2').textContent = $('#s-s').textContent; }
const clic = (s, f) => document.querySelectorAll(s).forEach(b => b.addEventListener('click', e => { Son.init(); Son.fait('clic'); f(e); }));
document.addEventListener('pointerdown', () => { const neuf = !Son.pret; Son.init(); Son.pret = 1; if (neuf && ecran === 'titre') Son.joue('titre'); }, { once: true });
clic('#jouer', () => lanceNiveau(sauve.fin ? 0 : sauve.max)); clic('#choix', menuNiveaux); clic('.retour', titre); clic('#b-pause', pause); clic('#reprendre', reprend); clic('#recommencer', () => { Son.reprend(); lanceNiveau(niv); }); clic('#v-suite', () => lanceNiveau(niv + 1)); clic('#v-encore', () => lanceNiveau(niv)); clic('#v-menu,#p-menu', () => { Son.reprend(); G = null; Son.joue('titre'); menuNiveaux(); });
clic('#tout', () => { sauve.max = 14; garde(); menuNiveaux(); }); clic('#s-m,#s-m2', () => { sauve.m = !sauve.m; Son.regle(sauve.m, sauve.s); garde(); sons(); }); clic('#s-s,#s-s2', () => { sauve.s = !sauve.s; Son.regle(sauve.m, sauve.s); garde(); sons(); });
$('#liste').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { Son.init(); Son.fait('clic'); lanceNiveau(+b.dataset.n); } });
// icônes des touches, dessinées avec les vrais morceaux du lapin
for (const [id, f] of [['vol', () => { c.translate(0, 10); ear(-14, 20, -.95, 78, -8, 1.3); ear(14, 20, .95, 78, 8, 1.3); F(E(0, 20, 20, 18), FUR, { s: 5 }); }], ['tir', () => { crotte(-22, 14, 18); crotte(16, 20, 15); crotte(2, -16, 17); }], ['saut', () => { c.translate(-20, 24); foot(0, 0, -.35, 1.05); }]]) { const v = $(`.t[data-k=${id}] canvas`).getContext('2d'); begin(v); c.save(); c.translate(70, 70); f(); c.restore(); }
sons(); addEventListener('resize', taille); taille(); montre('titre'); requestAnimationFrame(boucle); if (document.fonts) document.fonts.load('20px Creepster');
window.__test = { get G() { return G; }, get ecran() { return ecran; }, lanceNiveau, dessineTout, pas, inp, set G(v) { G = v; } };
