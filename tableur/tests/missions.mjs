/* node tableur/tests/missions.mjs — chaque formule demandée : le modèle et ses écritures équivalentes passent, les erreurs classiques sont refusées et expliquées */
import { verifier, verifierPrevision, modeleComplet } from '../controle.js';
import { calculer, decaler, plage, lire, nom, estFormule, estErreur, arbreDe, cellulesDe } from '../formules.js';
globalThis.document = { createElement: () => ({ append() {}, setAttribute() {}, getContext: () => ({}) , classList: { toggle() {} } }) }; globalThis.Image = class { addEventListener() {} };
const { expliquer } = await import('../messages.js');
let n = 0, ko = 0; const codes = {}; const dire = (...x) => { ko++; console.log('KO', ...x); };
const etaler = en => modeleComplet(en);
for (const cl of ['5e', '4e', '3e']) {
  const { CHAPITRES } = await import(`../missions-${cl}.js`), ids = new Set();
  for (const m of CHAPITRES.flatMap(c => c.missions)) {
    if (ids.has(m.id)) dire('id en double', m.id); ids.add(m.id);
    let cel = {}; const poser = f => { cel = {}; f.l.forEach((lg, i) => lg.forEach((v, j) => { if (v !== '' && v != null) cel[nom(j + 1, i + 1)] = v; })); };
    if (m.feuille) poser(m.feuille);
    const etapes = []; for (const e of m.etapes) { if (e.t === 'serie') for (let t = 0; t < 12; t++) for (let k = 0; k < e.n; k++) etapes.push(e.cree(k)); else etapes.push({ etape: e }); }
    for (const { feuille, etape: e } of etapes) {
      if (feuille) poser(feuille); if (e.vide) plage(e.vide).forEach(r => delete cel[r]); if (e.depart) for (const [r, v] of Object.entries(e.depart)) if (v === '') delete cel[r]; else cel[r] = v;
      const q = typeof e.q === 'function' ? '' : e.q || ''; if (/[\u{1F300}-\u{1FAFF}]/u.test(q)) dire(m.id, 'emoji');
      if (e.t === 'choix') { const L = e.choix.map(o => String([].concat(o)[0])); n++; if (new Set(L).size !== L.length) dire(m.id, 'choix en double', L.join(' | ')); }
      if (e.t === 'prevoir') { const a = lire(e.de), b = lire(e.vers), src = cel[e.de], bon = decaler(src, b.c - a.c, b.l - a.l); n += 4; if (!verifierPrevision(bon, src, e.de, e.vers).ok) dire(m.id, 'prévision juste refusée', bon); if (!verifierPrevision(bon.toLowerCase().replace(/([+*])/g, ' $1 ').replace(/\$/g, ''), src, e.de, e.vers).ok) dire(m.id, 'prévision sans $ refusée', bon); if (bon !== src && verifierPrevision(src, src, e.de, e.vers).ok) dire(m.id, 'source acceptée', src); if (verifierPrevision(bon.slice(1), src, e.de, e.vers).ok) dire(m.id, 'sans = accepté'); }
      if (e.t === 'donnee') { const g = (c => { const v = calculer(c), f = r => v(r); f.est = r => typeof v(r) === 'number'; f.n = r => typeof v(r) === 'number' ? v(r) : 0; f.t = r => String(v(r)); return f; }); n++; if (e.but(g(cel))) dire(m.id, 'but déjà atteint'); Object.assign(cel, e.sol); if (!e.but(g(cel))) dire(m.id, 'solution refusée', JSON.stringify(e.sol)); }
      const existe = r => { const p = lire(r); return p && cel[r] !== undefined; };
      if (e.t === 'clic') { n++; if (!e.confirme && m.id !== '5a1' && m.id !== '5r08' && m.id !== '3r02' && m.id !== '4c1' && m.id !== '3b2' && !e.bon.every(existe)) dire(m.id, 'cellule à cliquer vide', e.bon.join()); }
      if (e.t === 'nom') { n++; if (!/^[A-E][1-6]$/.test(e.r)) dire(m.id, 'nom de case', e.r); }
      if (e.t === 'tete') { n++; if (!/^([A-E]|[1-9])$/.test(e.bon)) dire(m.id, 'colonne ou ligne', e.bon); }
      if (e.t === 'remplir') { const L = [].concat(e.libre).flatMap(z => plage(z)); for (const [r, v] of Object.entries(e.en)) { n++; if (!L.includes(r)) dire(m.id, 'case fermée', r); if (cel[r] === v) dire(m.id, 'case déjà juste', r); } Object.assign(cel, e.en); }
      if (e.t === 'nombre' && e.apres) { n++; const c = { ...cel, ...e.apres }, V = calculer(c), b = typeof e.rep === 'number' ? e.rep : null, cible = Object.keys(e.apres)[0], vu = estFormule(e.apres[cible]) ? V(cible) : V(/([A-Z]\d+) \?$/.exec(q)[1]); if (Math.abs(vu - b) > 1e-9) dire(m.id, 'le tableur affiche', vu, 'réponse', b); }
      if (e.apres) Object.assign(cel, e.apres);
      if (e.t === 'trous') { n++; const f = Object.values(e.en)[0]; let reste = f; for (const x of e.trous) { if (x !== '_') { if (!reste.startsWith(x)) { dire(m.id, 'trous et formule différents', f); break; } reste = reste.slice(x.length); } else { const t = [...e.etiquettes].sort((a, b) => b.length - a.length).find(t => reste.startsWith(t)); if (!t) { dire(m.id, 'étiquette manquante', reste); break; } reste = reste.slice(t.length); } } }
      if (e.t !== 'formule' && e.t !== 'trous') continue;
      const M = etaler(e.en), base = { ...cel }; Object.keys(M).forEach(r => delete base[r]); const avec = o => ({ ...base, ...o }), V = calculer(avec(M)), tetes = Object.keys(e.en).map(z => plage(z)[0]);
      const oui = (o, q2) => { n++; const d = verifier(avec(o), e); if (d.etat !== 'ok') dire(m.id, q2, 'refusé :', d.code, d.cellule, o[d.cellule]); };
      const non = (o, q2) => { n++; const d = verifier(avec(o), e); if (d.etat === 'ok') return dire(m.id, q2, 'accepté :', JSON.stringify(o).slice(0, 140)); if (d.etat === 'partiel') return; codes[d.code] = (codes[d.code] || 0) + 1; const x = expliquer(d, { cellules: avec(o), val: calculer(avec(o)), titre: () => null }); if (!x.textes.length || x.textes.some(t => !t || /undefined|NaN|null|\[object/.test(t))) dire(m.id, q2, 'message', d.code, JSON.stringify(x.textes)); };
      const tout = f => Object.fromEntries(Object.entries(M).map(([r, x]) => [r, f(x, r)]));
      oui(M, 'modèle'); oui(tout(f => f.toLowerCase().replace(/"[^"]*"|[+*/;-]/g, s => s[0] === '"' ? s : ` ${s} `)), 'minuscules et espaces'); oui(tout(f => '=(' + f.slice(1) + ')'), 'parenthèses');
      oui(tout(f => f.replace(/^=([^()+*/;"^-]+)([+*])([^()+*/;"^-]+)$/, '=$3$2$1')), 'échange');
      oui(tout(f => f.replace(/SOMME\(([A-Z]\d+:[A-Z]\d+)\)/g, (_, z) => '(' + plage(z).join('+') + ')')), 'somme avec des +'); if (!Object.values(cel).some(v => v === '') && m.id !== '5d5') oui(tout(f => f.replace(/MOYENNE\(([A-Z]\d+:[A-Z]\d+)\)/g, (_, z) => `SOMME(${z})/${plage(z).length}`)), 'moyenne calculée');
      non(tout((f, r) => typeof V(r) === 'number' ? V(r) : V(r)), 'valeurs à la main'); non(tout(f => f.slice(1)), 'sans =');
      const chiffre = f => f.replace(/"[^"]*"/g, s => s.replace(/./g, '\u0001')) === f ? f.replace(/\$?([A-Z])\$?(\d+)(?!\d)(?![:])/g, (s, a, b, i) => f[i - 1] === ':' ? s : typeof V(a + b) === 'number' ? String(V(a + b)).replace('.', ',') : s) : f;
      if (!/ALEA/.test(Object.values(M)[0]) && tout(chiffre)[tetes[0]] !== M[tetes[0]] && !Object.values(tout(chiffre)).some(f => /--|\+-|\*-/.test(f))) non(tout(chiffre), 'nombres à la place des cellules');
      const op = { '+': '-', '-': '+', '*': '+', '/': '*' }; const r0 = tetes[0]; if (/[+\-*/]/.test(M[r0].replace(/"[^"]*"/g, ''))) non({ ...M, [r0]: M[r0].replace(/[+\-*/]/, s => op[s]) }, 'mauvaise opération');
      if (/:[A-Z]\d/.test(M[r0]) && !/\$/.test(M[r0])) non({ ...M, [r0]: M[r0].replace(/([A-Z])(\d+):([A-Z])(\d+)/, (_, a, b, c, d) => a === c ? `${a}${b}:${c}${d - 1}` : `${a}${b}:${nom(lire(c + d).c - 1, +d)}`) }, 'plage trop courte');
      for (const z of Object.keys(e.en)) { const P = plage(z); if (P.length > 1 && /\$/.test(e.en[z])) { const t0 = lire(P[0]), s = e.en[z].replace(/\$/g, ''); non({ ...M, ...Object.fromEntries(P.map(c => { const p = lire(c); return [c, decaler(s, p.c - t0.c, p.l - t0.l)]; })) }, 'sans $'); } if (P.length > 1) { const x = { ...M }; delete x[P[P.length - 1]]; non(x, 'dernière cellule oubliée'); if (m.id !== '4b3' && !/ALEA/.test(M[P[0]])) non({ ...M, [P[1]]: M[P[0]] }, 'deuxième ligne identique'); } }
      if (e.depart && !['4c1', '3b2'].includes(m.id)) { const x = { ...M, ...e.depart }; if (Object.keys(e.depart).some(r => M[r] && e.depart[r] !== M[r])) non(x, 'départ laissé'); }
      Object.assign(cel, M);
    }
  }
}
console.log(`missions : ${n - ko}/${n}`, JSON.stringify(codes)); process.exitCode = ko ? 1 : 0;
