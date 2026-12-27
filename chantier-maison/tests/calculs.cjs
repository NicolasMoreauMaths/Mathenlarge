// Vérifie les énoncés des trois maisons : node chantier-maison/tests/calculs.cjs
const { PLANS, chantiers, MOTS } = require('../chantiers.js'); let ko = 0, n = 0;
const dit = (c, m) => { n++; if (!c) { ko++; console.log('✗', m); } };
const verdicts = [];
PLANS.forEach((p, i) => { let red = 0; const v = [0, 0];
  chantiers(i).forEach((c, j) => { const ou = `maison ${i + 1}, ${c.nom}`;
    // l'ordre des questions suit la rédaction : On a, Or, calculs, Donc
    const ordre = c.q.map(q => q.part || '').join(''); if (ordre) { red++; dit(/^(aocd|aaocd|aaaod)$/.test(ordre), `${ou} : ordre de la rédaction ${ordre}`); const T = c.q.filter(q => q.part).map(q => (q.cor.match(/<b>(On a|Or|Donc) :/) || [])[1]).filter(Boolean); dit(T.join() === 'On a,Or,Donc', `${ou} : ${T}`); }
    c.q.forEach((q, k) => { const la = `${ou}, question ${k + 1}`, t = JSON.stringify(q);
      dit(!/NaN|undefined|Infinity/.test(t), la + ' : valeur manquante'); dit(q.cor, la + ' : pas de correction');
      if (q.t === 'tab') dit(['Étape 1','Étape 2','Étape 3','Étape 4'].every(e => q.cor.includes(e)), la + ' : quatre étapes de la leçon');
      if (q.part === 'd' && /≈.*√|√.*≈/.test(c.q[k - 1].cor)) dit(/valeur exacte.*environ/.test(q.cor), la + ' : valeur exacte absente');
      if (q.t === 'choix') { dit(q.opts.filter(o => o[1]).length === 1, la + ' : une seule bonne réponse'); dit(q.opts.every(o => o[1] || o[2]), la + ' : erreur non expliquée'); }
      else if (q.t === 'place') { const T = q.places.map(x => x[0]).concat(q.intrus.map(x => x[0])); dit(new Set(T).size === T.length, la + ' : deux étiquettes identiques'); dit(q.places.every((_, z) => q.modele.includes(`{{${z}}}`)) && !q.modele.includes(`{{${q.places.length}}}`), la + ' : cases et étiquettes'); dit(q.intrus.every(x => x[1]), la + ' : intrus non expliqué'); }
      else q.champs.forEach(f => { dit(f[1] > 0 && Math.abs(f[1] * 100 - Math.round(f[1] * 100)) < 1e-6 , `${la} : ${f[1]}`); f[3].forEach(e => dit(Math.abs(e[0] - f[1]) > 1e-6, `${la} : l'erreur ${e[0]} est la bonne réponse`)); });
      if (/la réciproque du théorème de Pythagore, le/.test(q.cor)) v[0]++; if (/la contraposée du théorème de Pythagore, le/.test(q.cor)) v[1]++;
      (t.match(/data-mot=\\"([^\\]+)/g) || []).forEach(m => dit(MOTS[m.slice(11)], la + ' : mot non expliqué ' + m)); });
    (c.histoire.match(/data-mot="([^"]+)/g) || []).forEach(m => dit(MOTS[m.slice(10)], ou + ' : mot ' + m)); });
  dit(red === 9, `maison ${i + 1} : ${red} rédactions`);
  dit(v[0] >= 1 && v[1] >= 1, `maison ${i + 1} : réciproque ${v[0]}, contraposée ${v[1]}`); verdicts.push(v.join('/'));
  // recalcul indépendant
  const C = chantiers(i), val = (a, b, f = 0) => C[a - 1].q[b - 1].champs[f][1], R = (x, d = 100) => Math.round(x * d) / d, eg = (a, b, m) => dit(Math.abs(a - b) < 1e-6, `${m} : ${a} ≠ ${b}`);
  eg(val(1, 5), Math.sqrt(p.TL ** 2 + p.TP ** 2), 'tuyau'); eg(val(3, 2), R(p.L * p.P * .15), 'béton'); eg(val(5, 3), R(Math.sqrt(p.pan ** 2 + p.H ** 2)), 'écharpe');
  const h = R(Math.sqrt(p.AB ** 2 - (p.L / 2) ** 2)); eg(val(6, 4), h, 'ferme'); eg(val(6, 6), R(2 * p.AB + p.L + h), 'bois'); eg(val(7, 1), p.G / 4, 'pied'); eg(val(8, 2), p.AB * p.P * 40, 'tuiles');
  eg(val(9, 2), R(p.L * p.H + p.L * R(h, 10) / 2 - 5), 'façade'); eg(val(9, 4), Math.ceil(val(9, 2) / 5 / 2.5 - 1e-9), 'pots'); eg(val(11, 6), p.t1 * p.t2 / 2, 'terrasse'); eg(val(12, 4), R(Math.hypot(p.F - p.po, p.dx)), 'guirlande');
  eg(R(p.G, 10), R(p.H + .3, 10), 'gouttière = dalle + mur'); eg(p.F, R(p.G + h, 10), 'hauteur du faîtage');
});
console.log(`${n} contrôles, ${ko} erreur(s) ; réciproque/contraposée par maison : ${verdicts.join(', ')}`); process.exit(ko ? 1 : 0);
