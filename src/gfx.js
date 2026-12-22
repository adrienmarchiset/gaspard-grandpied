// Outils de dessin cartoon : contour épais, ombre et reflet automatiques.
let c;                       // contexte canvas courant
const INK = '#25103b', W = '#ffffff', TAU = Math.PI * 2;
const sin = Math.sin, cos = Math.cos;
function begin(ctx) { c = ctx; c.lineCap = c.lineJoin = 'round'; }
const cache = new Map();
function D(s) { let p = cache.get(s); if (!p) { p = new Path2D(s); if (cache.size > 3000) cache.clear(); cache.set(s, p); } return p; }
function E(x, y, rx, ry = rx, r = 0) { const p = new Path2D(); p.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, TAU); return p; }
function R(x, y, w, h, r = 8) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
function mix(a, b, k) {
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
const dark = (a, k = .3) => mix(a, '#4a0a6b', k), lite = (a, k = .45) => mix(a, '#fff6d8', k);
function T(x, y, r, s, f) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s); f(); c.restore(); }
function edge(p, dx, dy, col) {   // croissant laissé libre par la forme décalée
  const q = new Path2D(); q.rect(-900, -900, 1800, 1800); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy]));
  c.fillStyle = col; c.fill(q, 'evenodd');
}
const HATCH = (() => { let s = ''; for (let i = -700; i < 700; i += 8) s += `M${i},-340 l340,680`; return new Path2D(s); })();
const nuit = memo(a => mix(a, '#2d0838', .02));
function memo(f) { const m = {}; return k => m[k] || (m[k] = f(k)); }
// F : forme remplie, ombre hachurée à l'encre, liseré froid et contour. o.in = détails découpés dans la forme.
function F(p, col, o = {}) {
  const { lw = 5, s = 8 } = o; col = nuit(col);
  c.save(); c.clip(p); c.fillStyle = col; c.fill(p);
  if (o.in) o.in();
  if (s) {
    const d = s * 1.35, q = new Path2D(); q.rect(-900, -900, 1800, 1800); q.addPath(p, new DOMMatrix([1, 0, 0, 1, -d * .75, -d]));
    c.globalAlpha = o.in ? .5 : .95; c.fillStyle = o.in ? '#1a0430' : ombre(col); c.fill(q, 'evenodd');
    c.globalAlpha = .75; edge(p, s * .32, s * .38, clair(col)); c.globalAlpha = 1;
    if (s >= 7) { const u = new Path2D(); u.rect(-900, -900, 1800, 1800); u.addPath(p, new DOMMatrix([1, 0, 0, 1, -d * 1.25, -d * 1.7])); c.clip(u, 'evenodd'); c.globalAlpha = .6; K(HATCH, 1.5); c.globalAlpha = 1; }
  }
  c.restore();
  if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(p); }
}
const ombre = memo(a => mix(a, '#2a0a55', .34)), clair = memo(a => mix(a, '#ffe9c0', .5));
function K(p, w = 4, col = INK) { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); }
function B(p, col) { c.fillStyle = col; c.fill(p); }
// L : membre souple façon « rubber hose »
function L(d, w, col, o = 5) {
  const p = typeof d === 'string' ? D(d) : d;
  K(p, w + o * 2, INK); K(p, w, dark(col));
  c.save(); c.translate(-w * .1, -w * .12); K(p, w * .72, col); c.restore();
}
// oeil halluciné : orbite creusée, veines, pupille minuscule qui tremble
function eye(x, y, rx, ry, lx = 0, ly = 0, o = {}) {
  const p = E(x, y, rx, ry, o.r || 0), tr = Date.now() * .02 + x;
  c.save(); c.globalAlpha *= .3; B(E(x, y + ry * .22, rx * 1.3, ry * 1.22), '#1a0430'); c.restore();
  c.save(); B(p, o.w || '#fffbe8'); c.clip(p);
  let v = ''; for (let i = 0; i < 5; i++) { const a = i * 1.3 + x, u = cos(a), w = sin(a), n = .5 + (i % 3) * .1; v += `M${x + u * rx},${y + w * ry} L${x + u * rx * .78 + 2},${y + w * ry * .78 - 2} L${x + u * rx * n},${y + w * ry * n}`; }
  K(new Path2D(v), 1.6, '#f0667a');
  const pr = (o.p || Math.min(rx, ry) * .52) * (o.big ? 1 : .74); x += sin(tr * 1.7) * .5; 
  B(o.slit ? E(x + lx, y + ly, pr * .4, pr * 1.9) : E(x + lx, y + ly, pr, pr * 1.1), INK);
  if (!o.slit) B(E(x + lx - pr * .35, y + ly - pr * .4, pr * .3), W);
  if (o.lid) T(x, y - ry + 2 * ry * o.lid, o.a || 0, 1, () => { B(R(-rx * 3, -ry * 4, rx * 6, ry * 4, 0), ombre(nuit(o.lc || '#888888'))); K(D(`M${-rx * 3},0H${rx * 3}`), 4.5); });
  c.restore(); K(p, o.lw || 4.5);
  if (rx > 11) K(D(`M${x - rx * .9},${y + ry * 1.18} Q${x},${y + ry * 1.55} ${x + rx * .9},${y + ry * 1.15}`), 2.6);
}
// bouche : hum = dents humaines et gencives, nues = sans dents, sinon crocs emboîtés
function grin(x, y, w, h, o = {}) {
  T(x, y, o.r || 0, 1, () => {
    const k = o.k ?? .35, n = o.n || 6;
    const p = D(`M${-w},-2 Q0,${h * k} ${w},-2 Q${w * .84},${h} 0,${h * 1.12} Q${-w * .84},${h} ${-w},-2Z`);
    const top = u => h * k * .5 * (1 - u * u), bot = u => h * (.12 + .98 * (1 - u * u * u * u) * (1 - .1 * u * u));
    c.save(); B(p, '#3d0420'); c.clip(p);
    if (o.nues) B(E(0, h * 1.12, w * .5, h * .42), '#d92a52');
    else if (o.hum) {
      B(p, '#d8405c');
      for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, m = (a + b) / 2, t0 = top(m), b0 = bot(m), mid = t0 + (b0 - t0) * .52, g = (i * 7 % 5) * .8, cw = w * 2 / n - 1.5;
        const col = i % 4 === 2 ? '#d9b95a' : '#fff8dc'; F(R(m * w - cw / 2, t0 + 3 + g * .5, cw, Math.max(3, mid - t0 - 3), 3), col, { s: 0, lw: 2.6 }); if (i !== (n >> 1) + 1) F(R(m * w - cw / 2, mid + 1, cw, Math.max(3, b0 - mid - 4 - g), 3), col, { s: 0, lw: 2.6 }); }
    } else {
      B(E(0, h * 1.12, w * .5, h * .42), '#d92a52');
      for (const [m, off] of [[0, 0], [1, .5]]) for (let i = 0; i < n - m; i++) { const u = -1 + 2 * (i + .5 + off) / n, t0 = top(u) - 5, b0 = bot(u) + 5, cw = w / n * 1.06, l = (b0 - t0) * (.62 + (i * 3 % 4) * .07);
        F(D(m ? `M${u * w - cw},${b0} L${u * w + 2},${b0 - l} L${u * w + cw},${b0}Z` : `M${u * w - cw},${t0} L${u * w - 1},${t0 + l} L${u * w + cw},${t0}Z`), '#fff8dc', { s: 2, lw: 2.8 }); }
    }
    c.restore(); K(p, o.lw || 5);
    if (!o.nc) { K(D(`M${-w - 7},6 Q${-w - 7},-8 ${-w + 6},-9 M${-w - 13},0 q-1,-8 5,-13`), 3.6); K(D(`M${w + 7},6 Q${w + 7},-8 ${w - 6},-9 M${w + 13},0 q1,-8 -5,-13`), 3.6); }
  });
}
function fangs(list, len, wd) { for (const [x, y, d = 1] of list) F(D(`M${x - wd},${y} L${x + wd},${y} L${x},${y + len * d}Z`), W, { lw: 3.5, s: 3 }); }
function brow(x, y, w, r, col = INK, h = 9) { T(x, y, r, 1, () => F(D(`M${-w},3 Q0,${-h * 1.3} ${w},-2 Q0,${h * .5} ${-w},3Z`), col, { lw: 4, s: 0 })); }
function star(x, y, r, col, rot = 0) { let s = ''; for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; s += (i ? 'L' : 'M') + (x + cos(a) * q).toFixed(1) + ',' + (y + sin(a) * q).toFixed(1); } const p = new Path2D(s + 'Z'); F(p, col, { lw: 3.5, s: 3 }); }
function spiral(x, y, r, a) { const p = new Path2D(); for (let i = 0; i <= 40; i++) { const k = i / 40, b = a + k * TAU * 2.2; p.lineTo(x + cos(b) * r * k, y + sin(b) * r * k); } K(p, 3.6); }
function glove(x, y, r = 0, s = 1, col = W, fist) {
  T(x, y, r, s, () => { if (fist) { F(D('M-15,-8 C-14,-20 12,-20 16,-8 C20,8 8,17 -4,15 C-16,14 -18,2 -15,-8Z'), col, { s: 5, lw: 5 / Math.max(1, s * .8) }); K(D('M4,-12 V-2 M-5,-13 V-3'), 3 / Math.max(1, s * .7)); }
    else { for (const [a, l] of [[-.55, 19], [0, 22], [.55, 19]]) L(`M0,0 L${sin(a) * l},${-cos(a) * l}`, 10, col, 4.5); L('M0,2 L-17,-3', 10, col, 4.5); F(E(0, 2, 13, 12), col, { s: 4 }); B(E(0, -3, 8, 6), col); } });
}
function puff(x, y, r, col = W, lw = 4) { F(D(`M${x - r},${y} a${r * .5},${r * .5} 0 0 1 ${r * .5},${-r * .55} a${r * .55},${r * .55} 0 0 1 ${r},0 a${r * .5},${r * .5} 0 0 1 ${r * .5},${r * .55} a${r * .5},${r * .5} 0 0 1 ${-r * .55},${r * .5} a${r * .55},${r * .55} 0 0 1 ${-r * .9},0 a${r * .5},${r * .5} 0 0 1 ${-r * .55},${-r * .5}Z`), col, { lw, s: r * .22 }); }
function shadow(w, a = .28) { c.globalAlpha = a; B(E(0, 2, w, w * .11), INK); c.globalAlpha = 1; }

const JUS = '#ff7a1a', BAVE = '#b8ff3d';
function points(x1, y1, x2, y2, n = 5, l = 6) { let s = `M${x1},${y1} L${x2},${y2}`; const dx = x2 - x1, dy = y2 - y1, q = Math.hypot(dx, dy), ux = -dy / q * l, uy = dx / q * l; for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = x1 + dx * k, y = y1 + dy * k; s += `M${x - ux},${y - uy} L${x + ux},${y + uy}`; } K(D(s), 3); }
function tache(x, y, r, col = JUS) { B(D(`M${x - r},${y} C${x - r},${y - r * 1.1} ${x + r},${y - r} ${x + r},${y} L${x + r * .8},${y + r * 1.5} Q${x + r * .55},${y + r * 2} ${x + r * .4},${y + r * 1.3} L${x + r * .2},${y + r * .7} L${x - r * .1},${y + r * 2.1} Q${x - r * .35},${y + r * 2.6} ${x - r * .5},${y + r * 1.9} L${x - r * .6},${y + r * .7}Z`), col); }
function perle(x, y, t, col = JUS, d = 60) { const k = ((t * .8 + x * .13) % 1 + 1) % 1, y2 = y + (k < .4 ? 0 : (k - .4) / .6 * d), s = k < .4 ? k / .4 : 1; c.save(); c.globalAlpha = k > .85 ? (1 - k) / .15 : 1; T(x, y2, 0, s, () => F(D('M0,-13 C8,-1 8,8 0,8 C-8,8 -8,-1 0,-13Z'), col, { lw: 3, s: 3 })); c.restore(); }
function croix(x, y, r = 10) { K(D(`M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`), 5.5); }
function crane(x, y, s = 1, r = 0, col = '#efe4c4') { T(x, y, r, s, () => { F(D('M-18,-4 C-22,-34 22,-34 18,-4 C18,4 12,6 11,10 L11,17 H-11 L-11,10 C-12,6 -18,4 -18,-4Z'), col, { s: 6, lw: 4 }); B(E(-8, -7, 5.5, 6.5), INK); B(E(8, -7, 5.5, 6.5), INK); B(D('M0,0 L4,6 H-4Z'), INK); K(D('M-5,10 V17 M1,10 V17 M6,10 V17'), 2.4); }); }
function couteau(x, y, r, s = 1) { T(x, y, r, s, () => { F(D('M-7,0 L-8,-34 H8 L7,0Z'), '#c9d6e6', { s: 4, lw: 4 }); F(R(-13, -40, 26, 8, 3), '#6b6f86', { s: 2, lw: 4 }); F(R(-6, -68, 12, 29, 5), '#6b2f1a', { s: 4, lw: 4 }); }); }
