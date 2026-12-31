/* controle.js — la formule est-elle juste ?
   On ne compare jamais le texte : on change les données plusieurs fois et on regarde si la formule de l'élève suit.
   Toutes les écritures justes sont donc acceptées. Ensuite seulement, on cherche l'erreur classique. */
import { calculer, faute, arbreDe, decaler, estFormule, estErreur, cellulesDe, visiter, plage, lire, nom, graine, nombre, afficher, net } from './formules.js';

export function modeleComplet(en) { const m = {}; for (const [z, f] of Object.entries(en)) { const p = plage(z), s = lire(p[0]); for (const c of p) { const q = lire(c); m[c] = decaler(f, q.c - s.c, q.l - s.l); } } return m; }
const pareil = (a, b) => {
  if (estErreur(a) || estErreur(b)) return estErreur(a) && estErreur(b);
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
};
/* des jeux de données différents, avec les mêmes formules */
export function jeux(cellules, modele, extra = [], n = 7) {
  const cibles = new Set(Object.keys(modele)), h = graine(20261), R = [cellules, ...extra.map(e => ({ ...cellules, ...e }))], seuils = [], textes = [];
  let avecTexte = false; for (const f of Object.values(modele)) visiter(arbreDe(f), a => { if (a.t === 's' && !/^[<>=]/.test(a.v)) textes.push(a.v); if (a.t === 'op' && /[<>=]/.test(a.o)) { avecTexte = true;[a.a, a.b].forEach(x => { if (x.t === 'n') seuils.push(x.v); if (x.t === 'r' && typeof cellules[nom(x.c, x.l)] === 'number') seuils.push(cellules[nom(x.c, x.l)]); }); } if (a.t === 'f' && a.f === 'NB.SI') { avecTexte = true; if (a.args[1].t === 's') { const m = /(\d+(?:,\d+)?)$/.exec(a.args[1].v); if (m) seuils.push(parseFloat(m[1].replace(',', '.'))); } } });
  /* une cellule encore vide, mais utilisée par le modèle, peut se remplir */
  const creuses = [...new Set(Object.values(modele).flatMap(f => [...cellulesDe(arbreDe(f))]))].filter(r => !cibles.has(r) && (cellules[r] === undefined || cellules[r] === ''));
  const colTexte = {}; if (avecTexte) for (const [r, v] of Object.entries(cellules)) if (typeof v === 'string' && v && !estFormule(v) && !cibles.has(r)) { const c = lire(r).c; (colTexte[c] = colTexte[c] || []).push(r); }
  for (let i = 0; i < n; i++) {
    const c = { ...cellules };
    for (const [r, v] of Object.entries(cellules)) {
      if (typeof v !== 'number' || cibles.has(r)) continue;
      const q = h(); c[r] = seuils.length && q < .35 ? seuils[Math.floor(h() * seuils.length)] + Math.floor(h() * 3) - 1 : i % 3 === 0 ? 2 + Math.floor(h() * 60) : i % 3 === 1 ? Math.round((Math.abs(v) + 1) * (.4 + h() * 1.8) * 4) / 4 : v + 1 + Math.floor(h() * 9);
    }
    for (const L of Object.values(colTexte)) { const vals = L.slice(1).map(r => cellules[r]); L.slice(1).forEach(r => { c[r] = vals[Math.floor(h() * vals.length)]; }); }
    if (i % 2) creuses.forEach(r => { c[r] = 1 + Math.floor(h() * 30); });
    R.push(c);
  }
  return R;
}
const litteraux = a => { const s = []; visiter(a, x => { if (x.t === 'n') s.push(x.v); }); return s; };
const plagesDe = a => { const s = []; visiter(a, x => { if (x.t === 'f') x.args.forEach(y => { if (y.t === 'p') s.push(nom(y.a.c, y.a.l) + ':' + nom(y.b.c, y.b.l)); }); }); return s; };
const fonctionsDe = a => { const s = []; visiter(a, x => { if (x.t === 'f') s.push(x.f); }); return s; };
export const dansTexte = raw => typeof raw === 'string' && !estFormule(raw) && (/[A-Za-z]{1,2}\d+\s*[-+*/×÷:x]|[-+*/×÷]\s*[A-Za-z]{1,2}\d|^\s*[A-Za-z]{1,2}\d+\s*$|^\s*(SOMME|MOYENNE|MIN|MAX|M[EÉ]DIANE|SI|NB)\b.*\(|\d\s*[-+*/×÷x]\s*\d/i.test(raw));

/* Rend { etat: 'ok' | 'partiel' | 'faux', cellule, code, … } */
export function verifier(cellules, etape) {
  const modele = modeleComplet(etape.en), cibles = Object.keys(modele), vides = cibles.filter(c => cellules[c] === undefined || cellules[c] === ''), pleines = cibles.filter(c => !vides.includes(c));
  if (!pleines.length) return { etat: 'partiel', vides };
  const attendu0 = calculer({ ...cellules, ...modele });
  for (const c of pleines) {
    const raw = cellules[c];
    if (!estFormule(raw)) {
      if (etape.valeurs && pareil(raw, attendu0(c))) continue;
      if (typeof raw === 'number') return { etat: 'faux', cellule: c, code: 'valeur', juste: pareil(raw, attendu0(c)) };
      return { etat: 'faux', cellule: c, code: dansTexte(raw) ? 'sans_egal' : 'texte' };
    }
    const f = faute(raw); if (f) return { etat: 'faux', cellule: c, code: f.code, info: f.info };
  }
  if (etape.interdit) for (const c of pleines) { const x = estFormule(cellules[c]) && [...cellulesDe(arbreDe(cellules[c]))].find(r => etape.interdit.includes(r)); if (x) return { etat: 'faux', cellule: c, code: 'triche', info: x }; }
  /* avec du hasard dans la feuille, il faut plus de tirages pour voir une plage trop courte */
  const nb = Object.keys(cellules).length, hasard = Object.values({ ...cellules, ...modele }).some(f => typeof f === 'string' && /ALEA/.test(f)), J = jeux(cellules, modele, etape.cas, !hasard ? 7 : nb < 80 ? 40 : 20), M = J.map((d, i) => calculer({ ...d, ...modele }, i + 1)), E = J.map((d, i) => calculer({ ...d, ...Object.fromEntries(pleines.map(c => [c, cellules[c]])) }, i + 1));
  const premieres = Object.keys(etape.en).map(z => plage(z)[0]);
  /* une cellule qui dépend d'une cellule cible fausse n'est pas la coupable : on calcule chacune avec le modèle autour */
  const seule = c => J.map((d, i) => { const v = calculer({ ...d, ...modele, [c]: cellules[c] }, i + 1); return [v(c), M[i](c)]; });
  const fausses = []; let global = true;
  for (const c of pleines) if (!J.every((d, i) => pareil(E[i](c), M[i](c)))) global = false;
  if (global) return vides.length ? { etat: 'partiel', vides } : { etat: 'ok' };
  for (const c of pleines) { const s = seule(c); if (!s.every(([a, b]) => pareil(a, b))) fausses.push([c, s]); }
  if (!fausses.length) { /* juste une par une mais pas ensemble : références croisées entre cibles */ return { etat: 'faux', cellule: pleines[0], code: 'cercle' }; }
  const [c, s] = fausses[0], raw = cellules[c], a = arbreDe(raw), am = arbreDe(modele[c]), base = { etat: 'faux', cellule: c }, now = s[0];
  if (estErreur(E[0](c)) && E[0](c).err === '#CERCLE' || cellulesDe(a).has(c)) return { ...base, code: 'cercle' };
  const zone = Object.keys(etape.en).find(z => plage(z).includes(c)), tete = plage(zone)[0], pos = lire(c), pt = lire(tete);
  if (c !== tete && !fausses.some(f => f[0] === tete) && cellules[tete] && estFormule(cellules[tete])) {
    const suite = decaler(cellules[tete], pos.c - pt.c, pos.l - pt.l);
    if (suite === raw || net(suite).toUpperCase() === net(raw).toUpperCase()) {
      const rs = cellulesDe(a), rm = cellulesDe(am), trop = [...rm].filter(r => !rs.has(r)), fix = [...rs].filter(r => !rm.has(r));
      const bloque = dollarEnTrop(cellules[tete], modele[tete]);
      return { ...base, code: bloque ? 'dollar_trop' : 'dollar', attendue: trop[0], trouvee: fix[0], tete };
    }
  }
  const refs = cellulesDe(a), refsM = cellulesDe(am), num = s.filter(([x, y]) => typeof x === 'number' && typeof y === 'number');
  if (pareil(...now) && (typeof now[0] !== 'object')) {
    const manque = [...refsM].filter(r => !refs.has(r)); if (manque.length && !plagesDe(am).length) return { ...base, code: 'valeur_fixe', manque: manque[0] };
    if (fonctionsDe(am).includes('SI') || fonctionsDe(am).includes('NB.SI')) return { ...base, code: 'seuil' };
    if (manque.length) return { ...base, code: 'plage_courte', manque: manque[0] };
    return { ...base, code: 'chance' };
  }
  if (estErreur(now[0])) return { ...base, code: now[0].err === '#VALEUR!' ? 'mot_dans_calcul' : now[0].err === '#DIV/0!' ? 'div0' : 'erreur', coupable: [...refs].find(r => typeof cellules[r] === 'string' && cellules[r] && !estFormule(cellules[r])) };
  if (num.length > 2) {
    if (num.every(([x, y]) => pareil(x, -y))) return { ...base, code: 'sens_moins' };
    if (/\//.test(modele[c]) && num.every(([x, y]) => pareil(x * y, 1) || pareil(x, 0))) return { ...base, code: 'sens_divise' };
    if (/\(/.test(modele[c].replace(/[A-Z.]+\(/g, '')) && !fonctionsDe(am).length) { const sans = modele[c].replace(/[()]/g, ''), z = J.map(d => calculer({ ...d, ...modele, [c]: sans })(c)); if (s.every(([x], i) => pareil(x, z[i]))) return { ...base, code: 'priorite' }; }
    if (num.every(([x, y]) => pareil(x, y * 100)) || num.every(([x, y]) => pareil(x * 100, y))) return { ...base, code: 'cent' };
  }
  const ps = plagesDe(a), pm = plagesDe(am);
  if (pm.length && !ps.length && fonctionsDe(a).length && /;/.test(raw) && !/SI/.test(raw.toUpperCase())) return { ...base, code: 'point_virgule_plage' };
  if (pm.length && ps.length && pm[0] !== ps[0] && fonctionsDe(a)[0] === fonctionsDe(am)[0]) { const A = plage(ps[0]), B = plage(pm[0]), moins = B.filter(r => !A.includes(r)), plus = A.filter(r => !B.includes(r)); return { ...base, code: moins.length ? 'plage_courte' : 'plage_longue', manque: moins[0], trop: plus[0] }; }
  if (pm.length && ps.length && pm[0] === ps[0] && fonctionsDe(a)[0] !== fonctionsDe(am)[0]) return { ...base, code: 'autre_fonction', info: fonctionsDe(a)[0] };
  if (litteraux(a).some(n => !litteraux(am).includes(n)) && [...refsM].some(r => !refs.has(r))) return { ...base, code: 'valeur_fixe', manque: [...refsM].find(r => !refs.has(r)) };
  const trop = [...refs].filter(r => !refsM.has(r)), manque = [...refsM].filter(r => !refs.has(r));
  if (trop.length && refs.size <= 8) return { ...base, code: 'autre_cellule', trop: trop[0], manque: manque[0] };
  if (manque.length) return { ...base, code: 'manque', manque: manque[0] };
  return { ...base, code: 'operation' };
}
function dollarEnTrop(f, m) { const n = s => (s.match(/\$/g) || []).length; return n(f) > n(m); }

/* « Ta formule calcule 12 + 4 = 16 » */
export function dechiffrer(raw, val, fmt) {
  const a = arbreDe(raw); if (!a) return '';
  const T = x => {
    switch (x.t) {
      case 'n': return nombre(x.v); case 's': return '« ' + x.v + ' »';
      case 'r': { const r = nom(x.c, x.l), v = val(r); return v === '' ? '0 (' + r + ' est vide)' : typeof v === 'number' ? (v < 0 ? '(' + nombre(v) + ')' : nombre(v)) : '« ' + afficher(v) + ' »'; }
      case '()': return '(' + T(x.a) + ')'; case '-': return '−' + T(x.a); case '%': return T(x.a) + ' %';
      case 'op': return T(x.a) + ' ' + ({ '*': '×', '/': '÷', '-': '−' }[x.o] || x.o) + ' ' + T(x.b);
      case 'f': return x.f + '(' + x.args.map(y => y.t === 'p' ? nom(y.a.c, y.a.l) + ':' + nom(y.b.c, y.b.l) : T(y)).join(' ; ') + ')';
    }
  };
  return T(a);
}

/* Prévoir la formule recopiée : la réponse doit donner le même résultat, et utiliser les bonnes cellules */
export function verifierPrevision(rep, source, de, vers) {
  const s = lire(de), v = lire(vers), bonne = decaler(source, v.c - s.c, v.l - s.l); let t = net(rep); if (!t) return { code: 'vide', bonne }; if (t[0] !== '=') return { code: 'sans_egal', bonne };
  const f = faute(t); if (f) return { code: f.code, info: f.info, bonne };
  const refs = new Set([...cellulesDe(arbreDe(t)), ...cellulesDe(arbreDe(bonne)), ...cellulesDe(arbreDe(source))]), h = graine(77);
  const memes = g => { for (let i = 0; i < 6; i++) { const d = {}; refs.forEach(r => { d[r] = 2 + Math.floor(h() * 90) + i; }); if (!pareil(calculer({ ...d, ZZ9: t })('ZZ9'), calculer({ ...d, ZZ9: g })('ZZ9'))) return false; } return true; };
  if (memes(bonne)) return { ok: true, dollar: /\$/.test(bonne) && !/\$/.test(t), bonne };
  if (memes(source)) return { code: 'pas_decale', bonne };
  if (/\$/.test(source) && memes(decaler(source.replace(/\$/g, ''), v.c - s.c, v.l - s.l))) return { code: 'bloque', bonne };
  if (memes(decaler(source, v.l - s.l, v.c - s.c))) return { code: 'sens_recopie', bonne };
  return { code: 'compte', bonne };
}
