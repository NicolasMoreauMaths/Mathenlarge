// Sève — règles du jeu, sans affichage : le même code sert au jeu et au robot de test.
(function (racine) {
'use strict';
const T = 8, LV = 320, HV = 184, DT = 1 / 60;

// ─── Réglages du mouvement (pixels et secondes) ───
const R = {
  vMax: 92, accSol: 1000, accAir: 680, freinSol: 900, freinAir: 420,
  gravite: 880, chuteMax: 168, chuteRapide: 236, glisse: 34,
  saut: -114, tenue: 0.19, coyote: 0.1, tampon: 0.11,
  murX: 128, murBloque: 0.13,
  elan: 238, elanDuree: 0.15, elanSortie: 150, gel: 0.045,
  grimpe: -44, descend: 78, souffle: 2.2, champignon: -232,
};

// ─── Salles : construites dans des coordonnées communes, l'une prolonge l'autre ───
const salles = [];
function salle(nom, x, y, w, h, bas, dessine) {
  const g = new Uint8Array(w * h), o = [];
  const s = { nom, x: x * T, y: y * T, w: w * T, h: h * T, cw: w, ch: h, g, objets: o, bas, i: salles.length };
  const pose = (v) => (a, b, c, d) => { for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) if (i >= 0 && j >= 0 && i < w && j < h) g[j * w + i] = v; };
  const obj = (type, extra) => (a, b, n) => { o.push({ type, x: s.x + a * T, y: s.y + b * T, n: n || 1, i: o.length, ...extra }); };
  dessine({
    sol: pose(1), vide: pose(0),
    // ronces : haut (pointent vers le haut), bas, gauche, droite
    rh: pose(2), rb: pose(3), rg: pose(4), rd: pose(5), filet: pose(6),
    champi: obj('champi'), rosee: obj('rosee'), feuille: obj('feuille'),
    luciole: obj('luciole'), repere: obj('repere'), texte: (a, b, t) => o.push({ type: 'texte', x: s.x + a * T, y: s.y + b * T, t }),
    ami: obj('ami'), lampe: obj('lampe'),
  });
  s.reperes = o.filter(q => q.type === 'repere');
  salles.push(s);
}

salle('Le portail', 0, 0, 40, 23, 'mort', b => {
  b.sol(0, 0, 1, 22); b.sol(0, 0, 39, 1); b.sol(2, 2, 6, 3); b.sol(27, 2, 39, 5);
  b.sol(0, 18, 13, 22); b.sol(14, 16, 21, 22); b.sol(22, 21, 26, 22); b.rh(22, 20, 26, 20); b.sol(27, 15, 39, 22);
  b.repere(4, 18); b.texte(9, 8, 'saut'); b.lampe(12, 18); b.lampe(34, 15); b.luciole(24, 12);
});
salle('Le mur de lierre', 40, 0, 40, 23, 'mort', b => {
  b.sol(0, 0, 39, 1); b.sol(0, 2, 6, 5); b.sol(33, 2, 39, 5);
  b.sol(0, 15, 7, 22); b.sol(8, 21, 13, 22); b.rh(8, 20, 13, 20);
  b.sol(14, 7, 17, 22); b.sol(18, 13, 23, 22); b.sol(24, 21, 29, 22); b.rh(24, 20, 29, 20); b.sol(30, 11, 39, 22);
  b.repere(2, 15); b.texte(8, 6, 'grimpe'); b.lampe(20, 13); b.lampe(36, 11); b.luciole(27, 8);
});
salle('La grande allée', 80, 0, 40, 23, 'mort', b => {
  b.sol(0, 0, 27, 1); b.sol(0, 2, 5, 5); b.sol(35, 0, 39, 22); b.sol(26, 2, 27, 4);
  b.sol(0, 11, 8, 22); b.sol(9, 21, 20, 22); b.rh(9, 20, 20, 20); b.sol(21, 12, 34, 22);
  b.sol(30, 6, 32, 6);
  b.repere(2, 11); b.texte(12, 5, 'elan'); b.texte(29, 9, 'elanhaut'); b.lampe(6, 11); b.lampe(24, 12); b.luciole(15, 15);
});
salle('Les champignons', 80, -23, 40, 23, 'mort', b => {
  b.sol(0, 0, 39, 1); b.sol(0, 2, 3, 22); b.sol(4, 20, 27, 22); b.filet(28, 20, 34, 20); b.sol(35, 20, 39, 22);
  b.sol(36, 9, 39, 19); b.sol(30, 9, 35, 11); b.sol(12, 11, 18, 13); b.sol(4, 2, 6, 8);
  b.rh(21, 19, 23, 19); b.champi(8, 20); b.rosee(24, 7);
  b.repere(31, 20); b.lampe(15, 11); b.lampe(37, 9); b.lampe(26, 20); b.luciole(8, 5);
});
salle('Les feuilles mortes', 120, -23, 40, 23, 'mort', b => {
  b.sol(0, 0, 28, 1); b.sol(0, 2, 3, 4); b.sol(0, 9, 5, 22); b.sol(38, 0, 39, 22);
  b.feuille(9, 9, 3); b.feuille(16, 8, 3); b.feuille(23, 10, 3); b.sol(29, 10, 37, 22); b.sol(28, 0, 31, 5);
  b.sol(6, 21, 28, 22); b.rh(6, 20, 28, 20); b.rosee(20, 5);
  b.repere(2, 9); b.lampe(4, 9); b.lampe(35, 10); b.luciole(26, 15);
});
salle('Le puits de verre', 120, -46, 40, 23, 'mort', b => {
  b.sol(0, 0, 31, 1); b.sol(0, 2, 2, 22); b.sol(38, 0, 39, 22); b.sol(22, 20, 31, 22); b.filet(32, 20, 37, 20);
  b.sol(3, 21, 21, 22); b.rh(3, 20, 21, 20); b.sol(12, 17, 17, 19); b.sol(5, 7, 7, 19); b.rd(8, 17, 8, 19);
  b.rosee(13, 5); b.rosee(20, 6); b.sol(25, 8, 31, 9); b.rh(25, 7, 26, 7); b.sol(25, 10, 26, 14);
  b.repere(35, 20); b.repere(6, 7); b.lampe(24, 20); b.lampe(29, 8); b.lampe(14, 17); b.luciole(10, 11);
});
salle('La canopée', 120, -92, 40, 46, 'mort', b => {
  b.sol(0, 0, 9, 1); b.sol(16, 0, 39, 1); b.sol(0, 2, 1, 45); b.sol(38, 2, 39, 45);
  b.sol(22, 43, 31, 45); b.filet(32, 43, 37, 43); b.sol(2, 44, 21, 45); b.rh(2, 43, 21, 43);
  b.champi(24, 43); b.sol(17, 34, 21, 36); b.feuille(11, 33, 3); b.sol(4, 24, 6, 38); b.rd(7, 35, 7, 38);
  b.rosee(12, 22); b.rosee(19, 21); b.sol(25, 21, 31, 23); b.champi(30, 21); b.sol(34, 12, 37, 14);
  b.feuille(27, 11, 3); b.rosee(23, 8); b.sol(14, 10, 18, 12); b.rh(17, 9, 18, 9);
  b.repere(35, 43); b.repere(19, 34); b.repere(5, 24); b.repere(27, 21); b.repere(36, 12);
  b.lampe(28, 43); b.lampe(18, 34); b.lampe(29, 21); b.lampe(35, 12); b.lampe(15, 10); b.luciole(33, 27);
});
salle('La lanterne', 120, -115, 40, 23, 'mort', b => {
  b.sol(0, 0, 0, 22); b.sol(39, 0, 39, 22); b.sol(1, 18, 9, 22); b.filet(10, 18, 15, 18); b.sol(16, 18, 38, 22); b.sol(24, 17, 38, 17);
  b.repere(12, 18); b.lampe(20, 18); b.lampe(35, 17); b.ami(32, 17);
});

const salleEn = (x, y) => salles.find(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h);
function tuile(s, cx, cy) {              // cx, cy en cases du monde
  let i = cx - s.x / T, j = cy - s.y / T;
  if (i >= 0 && j >= 0 && i < s.cw && j < s.ch) return s.g[j * s.cw + i];
  const v = salleEn(cx * T, cy * T);
  if (v) return v.g[(cy - v.y / T) * v.cw + cx - v.x / T];
  return j < 0 || j >= s.ch ? 0 : 1;
}

// Boîte du personnage : 6 × 11, x et y = coin haut gauche.
const LP = 6, HP = 11;
function creer(iSalle = 0, iRep = 0) {
  const e = { salle: iSalle, rep: iRep, morts: 0, temps: 0, lucioles: {}, suivent: [], fini: false, ev: [], objets: [], gel: 0, p: null };
  naitre(e); return e;
}
function naitre(e) {
  const s = salles[e.salle], r = s.reperes[e.rep] || s.reperes[0];
  e.p = { x: r.x + 1, y: r.y - HP, vx: 0, vy: 0, sens: 1, sol: true, mur: 0, coy: 0, tamp: 0, tampE: 0, tenue: 0,
    elans: 1, elanT: 0, ex: 0, ey: 0, bloque: 0, bloqueS: 0, souffle: R.souffle, grimpe: false, mort: false, recharge: 0, saute: false };
  e.suivent = []; objets(e);
}
function objets(e) { e.objets = salles[e.salle].objets.map(() => 0); }   // minuterie par objet

function plein(e, x, y, w, h) {
  const s = salles[e.salle];
  const x0 = Math.floor(x / T), x1 = Math.floor((x + w - .001) / T), y0 = Math.floor(y / T), y1 = Math.floor((y + h - .001) / T);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (tuile(s, i, j) === 1) return true;
  for (const o of s.objets) if (o.type === 'feuille' && !(e.objets[o.i] < 0) && x < o.x + o.n * T && x + w > o.x && y < o.y + 6 && y + h > o.y) return true;
  return false;
}
function filetSous(e, x, bas0, bas1) {
  const s = salles[e.salle], j = Math.floor(bas1 / T);
  if (bas0 > j * T + .001 || bas1 < j * T) return null;
  for (let i = Math.floor(x / T); i <= Math.floor((x + LP - .001) / T); i++) if (tuile(s, i, j) === 6) return j * T;
  return null;
}
function ronces(e) {
  const p = e.p, s = salles[e.salle];
  for (let j = Math.floor(p.y / T); j <= Math.floor((p.y + HP - .01) / T); j++) for (let i = Math.floor(p.x / T); i <= Math.floor((p.x + LP - .01) / T); i++) {
    const t = tuile(s, i, j); if (t < 2 || t > 5) continue;
    // zone mortelle plus petite que le dessin, et sans danger si l'on s'éloigne des pointes
    let a = i * T + 1, b = j * T + 1, c = a + 6, d = b + 6;
    if (t === 2) { b += 3; if (p.vy < 0) continue; } if (t === 3) { d -= 3; if (p.vy > 0) continue; }
    if (t === 4) { a += 3; if (p.vx < 0) continue; } if (t === 5) { c -= 3; if (p.vx > 0) continue; }
    if (p.x < c && p.x + LP > a && p.y < d && p.y + HP > b) return true;
  }
  return false;
}
function bougeX(e, d) {
  const p = e.p, pas = Math.sign(d); let r = Math.abs(d);
  while (r > 0) {
    const q = Math.min(1, r) * pas;
    if (plein(e, p.x + q, p.y, LP, HP)) {
      // élan horizontal : on passe par-dessus un rebord accroché de peu
      if (p.elanT > 0 && p.ey === 0) { let ok = 0; for (const k of [1, 2, 3, 4]) if (!plein(e, p.x + q, p.y - k, LP, HP)) { p.y -= k; ok = 1; break; } if (ok) continue; }
      p.x = pas > 0 ? Math.round(p.x + LP) - LP : Math.round(p.x); p.vx = 0; return true;
    }
    p.x += q; r -= 1;
  } return false;
}
function bougeY(e, d) {
  const p = e.p, pas = Math.sign(d); let r = Math.abs(d);
  while (r > 0) {
    const q = Math.min(1, r) * pas;
    if (q > 0) { const f = filetSous(e, p.x, p.y + HP, p.y + HP + q); if (f !== null) { p.y = f - HP; p.vy = 0; return true; } }
    if (plein(e, p.x, p.y + q, LP, HP)) {
      // tête accrochée à un coin : on décale un peu au lieu de casser le saut
      if (pas < 0) { let ok = 0; for (const k of [1, -1, 2, -2, 3, -3, 4, -4]) if (!plein(e, p.x + k, p.y + q, LP, HP)) { p.x += k; ok = 1; break; } if (ok) continue; }
      p.y = Math.round(p.y); p.vy = 0; return true;
    }
    p.y += q; r -= 1;
  } return false;
}
const vers = (v, c, d) => v < c ? Math.min(v + d, c) : Math.max(v - d, c);

// c : { x, y (−1, 0, 1), saut, elan, prise (tenus), sautP, elanP (appuyés à cet instant) }
function pas(e, c) {
  e.ev.length = 0; const p = e.p;
  if (e.fini) { p.vx = vers(p.vx, 0, 20); return; }
  if (c.sautP) p.tamp = R.tampon; if (c.elanP) p.tampE = R.tampon;
  e.temps += DT;
  if (e.gel > 0) { e.gel -= DT; return; }
  p.tamp -= DT; p.tampE -= DT; p.bloque -= DT; p.recharge -= DT;
  const s = salles[e.salle];
  for (const o of s.objets) {
    let t = e.objets[o.i];
    if (o.type === 'feuille') {
      if (t > 0) { t -= DT; if (t <= 0) { t = -2.4; e.ev.push(['tombe', o.x + o.n * 4, o.y]); } }
      else if (t < 0) { t += DT; if (t >= 0) t = (p.x < o.x + o.n * T && p.x + LP > o.x && p.y < o.y + 8 && p.y + HP > o.y) ? -.1 : 0; }
    } else if (t > 0) t = Math.max(0, t - DT);
    e.objets[o.i] = t;
  }

  const etaitSol = p.sol;
  p.sol = p.vy >= 0 && (plein(e, p.x, p.y + 1, LP, HP) || filetSous(e, p.x, p.y + HP, p.y + HP + 1) !== null);
  if (p.sol) {
    if (!etaitSol) e.ev.push(['pose', p.x + 3, p.y + HP]);
    p.coy = R.coyote; p.souffle = R.souffle;
    if (p.elanT <= 0 && p.recharge <= 0) p.elans = 1;
    for (const o of s.objets) if (o.type === 'feuille' && e.objets[o.i] === 0 && Math.abs(p.y + HP - o.y) < 2 && p.x < o.x + o.n * T && p.x + LP > o.x) { e.objets[o.i] = .5; e.ev.push(['craque', o.x + o.n * 4, o.y]); }
    if (e.suivent.length && p.elanT <= 0) { for (const k of e.suivent) e.lucioles[k] = 1; e.suivent = []; e.ev.push(['gagne', p.x + 3, p.y]); }
  } else p.coy -= DT;
  const mD = plein(e, p.x + 2, p.y, LP, HP), mG = plein(e, p.x - 2, p.y, LP, HP);
  p.mur = p.sens > 0 ? (mD ? 1 : mG ? -1 : 0) : (mG ? -1 : mD ? 1 : 0);
  if (c.x && p.elanT <= 0 && !p.grimpe) p.sens = c.x;

  // ── Élan : huit directions ──
  if (p.tampE > 0 && p.elans > 0 && p.recharge <= 0) {
    let ex = c.x, ey = c.y; if (!ex && !ey) ex = p.sens; const n = Math.hypot(ex, ey);
    p.tampE = 0; p.elans--; p.elanT = R.elanDuree; p.recharge = .2; p.ex = ex; p.ey = ey; p.tenue = 0; p.grimpe = false; p.saute = false;
    p.vx = ex / n * R.elan; p.vy = ey / n * R.elan; e.gel = R.gel; if (ex) p.sens = ex;
    e.ev.push(['elan', p.x + 3, p.y + 5, ex, ey]); return;
  }

  if (p.elanT > 0) {
    p.elanT -= DT;
    if (p.elanT <= 0) { const n = Math.hypot(p.ex, p.ey); p.vx = p.ex / n * R.elanSortie; p.vy = p.ey < 0 ? p.ey / n * R.elanSortie * .8 : p.vy * .6; }
  } else {
    // ── Escalade ──
    const colle = p.sens > 0 ? mD : mG;
    p.grimpe = !!(c.prise && colle && p.souffle > 0 && p.bloque <= 0 && (p.vy >= -60 || p.grimpe));
    if (p.grimpe) {
      while (!plein(e, p.x + p.sens, p.y, LP, HP)) p.x += p.sens;
      p.vx = 0; p.vy = c.y < 0 ? R.grimpe : c.y > 0 ? R.descend : 0;
      p.souffle -= DT * (c.y < 0 ? 1 : c.y > 0 ? 0 : .28);
      // arrivé en haut : petit bond sur le rebord
      if (c.y < 0 && !plein(e, p.x + p.sens, p.y - 1, LP, 6)) { p.grimpe = false; p.vy = -118; p.vx = p.sens * 50; p.bloque = .16; p.bloqueS = p.sens; }
    } else {
      const dir = p.bloque > 0 ? p.bloqueS : c.x, but = dir * R.vMax;
      const vite = Math.abs(p.vx) > R.vMax && Math.sign(p.vx) === dir;
      p.vx = vers(p.vx, but, DT * (vite ? 380 : dir ? (p.sol ? R.accSol : R.accAir) : (p.sol ? R.freinSol : R.freinAir)));
      let max = c.y > 0 ? R.chuteRapide : R.chuteMax;
      if (c.x && p.vy > 0 && ((c.x > 0 && mD) || (c.x < 0 && mG)) && c.y <= 0) { max = R.glisse; if (!p.sol) e.ev.push(['glisse', p.x + (c.x > 0 ? 6 : 0), p.y + 4]); }
      if (p.tenue > 0 && c.saut && p.saute) { p.tenue -= DT; } else {
        p.tenue = 0;
        const g = R.gravite * (Math.abs(p.vy) < 34 && c.saut ? .5 : 1);
        p.vy = p.vy > max ? vers(p.vy, max, DT * 1400) : Math.min(max, p.vy + g * DT);
      }
    }
  }
  // ── Sauts ──
  if (p.tamp > 0) {
    const pris = (v, son) => { p.vy = v; p.tamp = 0; p.coy = 0; p.tenue = R.tenue; p.saute = true; p.grimpe = false; p.sol = false; p.elanT = 0; e.ev.push([son, p.x + 3, p.y + HP]); };
    if (p.coy > 0) { const file = p.elanT > 0 && p.ey >= 0 && p.ex; pris(R.saut, 'saut'); if (file) p.vx = p.ex * 205; else p.vx += c.x * 18; }
    else if (p.grimpe && c.x !== -p.sens) { p.souffle -= .5; pris(R.saut * .96, 'saut'); p.tenue *= .7; p.bloque = .12; p.bloqueS = 0; }
    else if (mD || mG) { const m = p.mur || (mD ? 1 : -1); pris(R.saut * .97, 'saut'); p.vx = -m * R.murX; p.sens = -m; p.bloque = R.murBloque; p.bloqueS = -m; }
  }

  const vy0 = p.vy;
  bougeX(e, p.vx * DT); if (bougeY(e, p.vy * DT) && vy0 < 0) p.tenue = 0;

  // ── Objets ──
  const cx = p.x + 3, cy = p.y + 5.5;
  for (const o of s.objets) {
    if (o.type === 'champi' && p.vy >= 0 && p.x < o.x + 14 && p.x + LP > o.x - 6 && p.y + HP > o.y - 7 && p.y + HP <= o.y + 1) {
      p.y = o.y - 7 - HP; p.vy = R.champignon; p.vx *= .5; p.elans = 1; p.souffle = R.souffle; p.elanT = 0; p.tenue = 0; p.saute = false; p.coy = 0; p.sol = false; e.objets[o.i] = .4; e.ev.push(['champi', o.x + 4, o.y - 6]);
    }
    if (o.type === 'rosee' && e.objets[o.i] === 0 && p.elans < 1 && Math.hypot(cx - o.x - 4, cy - o.y - 4) < 12) { p.elans = 1; p.souffle = R.souffle; p.recharge = 0; e.objets[o.i] = 2.5; e.gel = .05; e.ev.push(['rosee', o.x + 4, o.y + 4]); }
    if (o.type === 'luciole') { const k = e.salle + ':' + o.i; if (!e.lucioles[k] && !e.suivent.includes(k) && Math.hypot(cx - o.x - 4, cy - o.y - 4) < 12) { e.suivent.push(k); e.ev.push(['luciole', o.x + 4, o.y + 4]); } }
    if (o.type === 'repere' && p.sol && Math.abs(cx - o.x - 4) < 20 && Math.abs(p.y + HP - o.y) < 2) e.rep = s.reperes.indexOf(o);
    if (o.type === 'ami' && p.sol && o.x - cx < 26) { e.fini = true; e.ev.push(['fin', cx, cy]); }
  }

  if (ronces(e)) return meurt(e);
  // ── Changer de salle ──
  if (cx < s.x || cx >= s.x + s.w || cy < s.y || cy >= s.y + s.h) {
    const n = salleEn(cx, cy);
    if (!n || n.i < s.i && cy >= s.y + s.h) { if (cy > s.y + s.h) meurt(e); return; }
    const monte = cy < s.y; e.salle = n.i; objets(e); p.elans = 1; p.souffle = R.souffle; p.elanT = 0;
    if (monte) { p.vy = Math.min(p.vy, -205); p.tenue = 0; }
    let d = 1e9; n.reperes.forEach((r, i) => { const q = Math.abs(r.x - p.x) + Math.abs(r.y - p.y); if (q < d) { d = q; e.rep = i; } });
    // en revenant sur ses pas, on renaît tout de même à un repère de la salle
    e.ev.push(['salle', n.i]);
  }
}
function meurt(e) { e.p.mort = true; e.morts++; e.ev.push(['mort', e.p.x + 3, e.p.y + 5]); }

racine.Seve = { T, LV, HV, DT, LP, HP, R, salles, tuile, creer, naitre, pas, nbLucioles: salles.reduce((n, s) => n + s.objets.filter(o => o.type === 'luciole').length, 0) };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.Seve;
