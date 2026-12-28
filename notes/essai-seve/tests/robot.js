// Robot : prouve que chaque salle est franchissable depuis chaque repère, et chaque luciole attrapable.
// Recherche guidée par la distance à parcourir (en contournant les murs). node tests/robot.js [salle]
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const S = require('../moteur.js'), { T } = S, DUREE_MAX = 25000;
const copie = e => ({ ...e, p: { ...e.p }, objets: e.objets.slice(), lucioles: { ...e.lucioles }, suivent: e.suivent.slice(), ev: [] });
const gestes = [];
for (const x of [1, -1, 0]) for (const y of [-1, 0, 1]) for (const a of ['', 's', 'e', 'p', 'ps']) {
  if (y && !(a === 'e' || a === 'p')) continue; if (a === 'e' && !x && !y) continue;
  gestes.push({ x, y, a });
}
function distances(s, cibles) {
  const d = new Int32Array(s.cw * s.ch).fill(9999), f = [];
  for (const [i, j] of cibles) { d[j * s.cw + i] = 0; f.push([i, j]); }
  for (let t = 0; t < f.length; t++) { const [i, j] = f[t], v = d[j * s.cw + i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = i + a, r = j + b; if (q < 0 || r < 0 || q >= s.cw || r >= s.ch) continue; const k = r * s.cw + q; if (s.g[k] !== 1 && !(s.g[k] >= 2 && s.g[k] <= 5) && d[k] > v + 1) { d[k] = v + 1; f.push([q, r]); } } }
  return d;
}
class Tas { constructor() { this.a = []; } push(v) { const a = this.a; let i = a.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (a[p].c <= a[i].c) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, r = a[0], v = a.pop(); if (a.length) { a[0] = v; let i = 0; for (;;) { let m = i, l = 2 * i + 1; if (l < a.length && a[l].c < a[m].c) m = l; if (l + 1 < a.length && a[l + 1].c < a[m].c) m = l + 1; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return r; } }
function cherche(i, rep, but, dist, depart) {
  const s = S.salles[i], vus = new Set(), tas = new Tas(), t0 = Date.now(); let mieux = 9999;
  const cout = (e, n) => { const a = Math.max(0, Math.min(s.cw - 1, Math.floor((e.p.x + 3 - s.x) / T))), b = Math.max(0, Math.min(s.ch - 1, Math.floor((e.p.y + 5 - s.y) / T))); const d = e.suivent.length ? 0 : dist[b * s.cw + a]; if (d < mieux) mieux = d; return d * 1.2 + n * .6; };
  const e0 = depart ? copie(depart) : S.creer(i, rep); tas.push({ e: e0, n: 0, c: 0, prec: null });
  while (tas.a.length && Date.now() - t0 < DUREE_MAX) {
    const N = tas.pop();
    for (const g of gestes) for (const duree of g.a === 'e' ? [13] : [5, 14]) {
      const e = copie(N.e); let fini = false;
      for (let k = 0; k < duree && !fini; k++) {
        S.pas(e, { x: g.x, y: g.y, saut: g.a.includes('s'), prise: g.a.includes('p'), sautP: !k && g.a.includes('s'), elanP: !k && g.a === 'e' });
        if (e.p.mort) break; if (but(e)) fini = true; else if (e.salle !== i) break;
      }
      const M = { e, n: N.n + duree / 10, prec: N, g, duree };
      if (fini) { const fin = copie(e), l = []; for (let q = M; q.prec; q = q.prec) l.unshift([q.g.x, q.g.y, q.g.a, q.duree]); return { ok: true, fin, l, s: (Date.now() - t0) / 1000 }; }
      if (e.p.mort || e.salle !== i) continue;
      const p = e.p, c = [p.x / 4 | 0, p.y / 4 | 0, Math.round(p.vx / 60), Math.round(p.vy / 50), p.elans, p.sol, p.tenue > 0, Math.ceil(p.souffle), e.suivent.length].join();
      if (vus.has(c)) continue; vus.add(c); M.c = cout(e, M.n); tas.push(M);
    }
  }
  return { ok: false, mieux, etats: vus.size, epuise: !tas.a.length };
}
function tache({ i, rep, luciole, depart }) {
  const s = S.salles[i], cibles = [];
  if (luciole) { const o = s.objets.find(q => q.type === 'luciole'); cibles.push([(o.x - s.x) / T, (o.y - s.y) / T]); return cherche(i, rep, e => Object.keys(e.lucioles).length > 0, distances(s, cibles)); }
  const n = S.salles[i + 1];
  if (!n) { const o = s.objets.find(q => q.type === 'ami'); cibles.push([(o.x - s.x) / T, (o.y - s.y) / T - 1]); return cherche(i, rep, e => e.fini, distances(s, cibles), depart); }
  for (let a = 0; a < s.cw; a++) for (let b = 0; b < s.ch; b++) if (s.g[b * s.cw + a] === 0) for (const [q, r] of [[1, 0], [-1, 0], [0, -1]]) { const X = s.x / T + a + q, Y = s.y / T + b + r; if (X * T >= n.x && X * T < n.x + n.w && Y * T >= n.y && Y * T < n.y + n.h && S.tuile(n, X, Y) !== 1) cibles.push([a, b]); }
  return cherche(i, rep, e => e.salle === i + 1, distances(s, cibles), depart);
}
if (!isMainThread) { parentPort.on('message', t => parentPort.postMessage({ t, r: tache(t) })); }
else if (process.argv[2] === 'suite') {   // toute la montée d'une traite : chaque salle commence là où la précédente s'est vraiment terminée
  let e, l = []; for (let i = 0; i < S.salles.length; i++) { const r = tache({ i, rep: 0, depart: e }); if (!r.ok) { console.log('BLOQUÉ salle', i, r.mieux); process.exit(1); } l.push(...r.l); e = r.fin; }
  require('fs').writeFileSync(__dirname + '/montee.json', JSON.stringify(l)); console.log('montée d’une traite : OK,', l.length, 'gestes,', e.temps.toFixed(1), 's de jeu,', e.morts, 'chute');
}
else {
  const seule = process.argv[2] === undefined ? null : process.argv[2].split(',').map(Number), taches = [];
  S.salles.forEach((s, i) => { if (seule && !seule.includes(i)) return; s.reperes.forEach((_, rep) => taches.push({ i, rep })); if (s.objets.some(o => o.type === 'luciole')) s.reperes.forEach((_, rep) => taches.push({ i, rep, luciole: true })); });
  const chemins = {}, res = []; let fait = 0; const total = taches.length;
  for (let k = 0; k < 4; k++) { const w = new Worker(__filename); const suite = () => { const t = taches.shift(); if (t) w.postMessage(t); else w.terminate(); };
    w.on('message', ({ t, r }) => { res.push({ t, ok: r.ok }); if (r.ok && !t.luciole) chemins[t.i + ':' + t.rep] = r.l;
      console.log(`${t.i} ${S.salles[t.i].nom} · repère ${t.rep}${t.luciole ? ' · luciole' : ''} : ${r.ok ? 'OK, ' + r.l.length + ' gestes, ' + r.s.toFixed(1) + ' s' : 'ÉCHEC, au plus près ' + r.mieux + ' cases, ' + r.etats + ' états' + (r.epuise ? ' (tout exploré)' : '')}`);
      if (++fait === total) { require('fs').writeFileSync(__dirname + '/chemins.json', JSON.stringify(chemins));
        // une luciole suffit d'être attrapable depuis UN repère de sa salle
        const mauvais = res.filter(q => !q.ok && !(q.t.luciole && res.some(z => z.ok && z.t.luciole && z.t.i === q.t.i))); console.log(mauvais.length ? 'À REVOIR : ' + mauvais.length : 'TOUT PASSE'); process.exitCode = mauvais.length ? 1 : 0; }
      suite(); }); suite(); }
}
