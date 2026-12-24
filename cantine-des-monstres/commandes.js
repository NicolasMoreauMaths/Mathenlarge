// ============================================
//   La cantine des monstres : les commandes et les calculs (aucun affichage ici).
//
//   AJOUTER OU CHANGER UNE COMMANDE : voir SERVICES, plus bas.
//     connus  : nombres de monstres des recettes connues
//     table   : nombre de monstres à servir (12 au plus)
//     outils  : 'x2' (multiplier), '/2' (partager), '+' (assembler), '-' (retirer)
//     cases   : [connus, table, outils] ; une case est tirée au hasard à chaque partie
//     taux    : quantités possibles pour UN monstre (l'élève ne les voit jamais)
//   Après un changement : node --test cantine-des-monstres/tests/*.test.js
// ============================================
(function (racine) {
  'use strict';
  const NB = '\u00a0';
  const MATIERES = {
    ragout: { nom: 'ragoût', quoi: 'la masse de ragoût', grandeur: 'la masse de ragoût (en\u00a0g)', de: 'de ragoût', unite: 'g', uniteLettres: 'les grammes', mot: 'masse' },
    soupe: { nom: 'soupe', quoi: 'le volume de soupe', grandeur: 'le volume de soupe (en\u00a0L)', de: 'de soupe', unite: 'L', uniteLettres: 'les litres', mot: 'volume' },
    jus: { nom: 'jus', quoi: 'le volume de jus de betterave', grandeur: 'le volume de jus de betterave (en\u00a0cL)', de: 'de jus de betterave', unite: 'cL', uniteLettres: 'les centilitres', mot: 'volume' },
    donuts: { nom: 'donuts', quoi: 'le nombre de donuts', grandeur: 'le nombre de donuts', de: '', unite: 'donuts', uniteLettres: 'les donuts', mot: 'grandeur' }
  };

  const SERVICES = [
    { nom: 'Doubler, partager', commandes: [
      { matiere: ['ragout'], taux: [75], cases: [[[4], 8, ['x2']]],
        piste: 'Compare le nombre de monstres de la recette et celui de la table.',
        coup: 'La table est deux fois plus grande : glisse la recette connue dans la grande marmite.' },
      { matiere: ['donuts'], taux: [2, 3, 4, 5], cases: [[[12], 4, ['/3', 'x2']], [[10], 5, ['/2', 'x3']], [[9], 3, ['/3', 'x2']]],
        piste: 'La table est plus petite que la recette connue. Quel outil fait des parts ?',
        coup: 'Glisse la recette connue sur la planche à découper, puis demande-toi ce que devient le nombre de donuts.' },
      { matiere: ['soupe', 'jus'], taux: { soupe: [0.5, 1.5, 2.5], jus: [15, 25, 30] }, cases: [[[4], 6, ['x3', '/2']], [[8], 12, ['x3', '/2']], [[10], 4, ['x2', '/5']]],
        piste: 'Un seul outil ne suffit pas. Quel plat intermédiaire peux-tu préparer ?',
        coup: 'Commence par partager la recette connue. Ensuite, repars de ce nouveau plat.' }
    ] },
    { nom: 'Assembler, retirer', commandes: [
      { matiere: ['ragout'], taux: [60, 80, 90, 120], cases: [[[3, 5], 8, ['+', 'x2']], [[4, 7], 11, ['+', 'x2']], [[2, 7], 9, ['+', 'x2']]],
        piste: 'Tu connais deux recettes. Regarde bien leurs deux nombres de monstres.',
        coup: 'Mets les deux recettes connues dans le saladier, l\'une après l\'autre.' },
      { matiere: ['soupe', 'jus'], taux: { soupe: [0.4, 0.6, 1.2], jus: [15, 25, 35] }, cases: [[[10, 2], 8, ['-', 'x3']], [[12, 3], 9, ['-', 'x2']], [[12, 2], 10, ['-', 'x3']]],
        piste: 'La grande recette est un peu trop grande pour cette table. De combien de monstres ?',
        coup: 'Utilise l\'assiette de service : mets la grande recette, puis celle qu\'il faut enlever.' },
      { matiere: ['donuts'], taux: [3, 4, 5, 6], cases: [[[4], 10, ['x2', '/2', '+']], [[2], 5, ['x2', '/2', '+']]],
        piste: 'Avec quels plats, mis ensemble, peut-on nourrir toute la table ?',
        coup: 'Prépare d\'abord un plat plus grand et un plat plus petit que la recette connue.' },
      { matiere: ['ragout'], taux: [40, 60, 70, 90], cases: [[[4], 11, ['x3', '/4', '+', '-']], [[5], 9, ['x2', '/5', '+', '-']], [[6], 11, ['x2', '/6', '+', '-']]],
        piste: 'Cherche un plat proche de la taille de la table, même s\'il est un peu trop grand.',
        coup: 'Prépare un grand plat avec la marmite et un tout petit plat avec la planche. Lequel faut-il retirer ?' }
    ] }
  ];

  const net = v => Math.round(v * 1e6) / 1e6;
  const egal = (a, b) => Math.abs(a - b) < 1e-6;
  function nombre(v) {
    const [e, d] = String(net(v)).split('.');
    return e.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? ',' + d : '');
  }
  const quantite = (v, m) => nombre(v) + NB + (m.unite === 'donuts' && v < 2 ? 'donut' : m.unite);
  const monstres = n => n + NB + (n > 1 ? 'monstres' : 'monstre');
  function lire(texte) {
    const t = String(texte).replace(/[\s\u00a0\u202f]/g, '').replace('.', ',');
    return /^\d+(,\d+)?$/.test(t) ? Number(t.replace(',', '.')) : null;
  }
  function outil(code) {
    const op = code[0], k = Number(code.slice(1)) || 0;
    return { code, op, k, signe: { x: '×' + NB + k, '/': '÷' + NB + k, '+': '+', '-': '−' }[op],
      nom: { x: 'Grande marmite', '/': 'Planche à découper', '+': 'Saladier', '-': 'Assiette de service' }[op],
      verbe: { x: k === 2 ? 'Doubler' : 'Multiplier par ' + k, '/': 'Partager en ' + k, '+': 'Assembler', '-': 'Retirer' }[op] };
  }

  function alea(graine) { let g = (graine >>> 0) || 1; return () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function tirer(service, rang, graine) {
    const d = SERVICES[service].commandes[rang], h = alea(graine * 31 + service * 7 + rang * 101 + 5); h();
    const un = l => l[Math.floor(h() * l.length)];
    const matiere = un(d.matiere), taux = un(Array.isArray(d.taux) ? d.taux : d.taux[matiere]), [connus, table, outils] = un(d.cases);
    return { service, rang, matiere, taux, connus, table, outils: outils.map(outil), piste: d.piste, coup: d.coup };
  }

  const vrai = (cmd, n) => net(n * cmd.taux);
  const connu = (cmd, n) => ({ n, valeur: vrai(cmd, n), connu: true, parents: [], op: null });

  // Ce que donne un outil. Renvoie { n, parents, op } ou { refus }
  function appliquer(o, plats, deja) {
    let n, p = plats;
    if (o.op === 'x') n = p[0].n * o.k;
    else if (o.op === '/') { n = p[0].n / o.k; if (n % 1) return { refus: 'moitie' }; }
    else if (o.op === '+') n = p[0].n + p[1].n;
    else { if (p[0].n < p[1].n) p = [p[1], p[0]]; n = p[0].n - p[1].n; if (!n) return { refus: 'vide' }; }
    if (n > 24) return { refus: 'grand' };
    if (deja.some(x => x.n === n)) return { refus: 'deja', n };
    return { n, valeur: null, connu: false, parents: p, op: o };
  }
  // Les plats utilisés pour en obtenir un, du plus ancien au plus récent
  function chaine(plat) { const l = []; (function v(p) { p.parents.forEach(v); if (!l.includes(p)) l.push(p); })(plat); return l; }
  const premiereErreur = (cmd, plat) => chaine(plat).find(p => p.valeur === null || !egal(p.valeur, vrai(cmd, p.n))) || null;

  function calcul(p) {
    const [a, b] = p.parents;
    return p.op.op === 'x' ? nombre(a.valeur) + ' × ' + p.op.k : p.op.op === '/' ? nombre(a.valeur) + ' ÷ ' + p.op.k
      : nombre(a.valeur) + (p.op.op === '+' ? ' + ' : ' − ') + nombre(b.valeur);
  }
  // Pourquoi une valeur est fausse. essai = 1, 2, 3… : l'aide se précise.
  function diagnostic(cmd, p, essai) {
    const m = MATIERES[cmd.matiere], [a, b] = p.parents, v = p.valeur, o = p.op, q = m.quoi, donuts = m.unite === 'donuts';
    if (essai >= 3) return `Regarde : ${calcul(p)} = ${nombre(vrai(cmd, p.n))}. Écris-le sur l'ardoise, et on repart.`;
    if (essai === 2) return `Le calcul à faire est ${calcul(p)}. Pose-le sur ton brouillon.`;
    if (v !== null && (o.op === 'x' || o.op === '/')) {
      const d = p.n - a.n;
      if (egal(v, a.valeur + d)) return `Attention : ${Math.abs(d)} ${Math.abs(d) > 1 ? 'monstres' : 'monstre'} de ${d > 0 ? 'plus' : 'moins'}, ce n'est pas ${Math.abs(d)} ${donuts ? (Math.abs(d) > 1 ? 'donuts' : 'donut') : m.unite} de ${d > 0 ? 'plus' : 'moins'} ! Il y a ${o.k} fois ${d > 0 ? 'plus' : 'moins'} de monstres : que devient ${q} ?`;
      if (egal(v, a.valeur)) return `Tu as laissé la même quantité que pour ${monstres(a.n)}. Il y a ${o.k} fois ${d > 0 ? 'plus' : 'moins'} de monstres : que devient ${q} ?`;
      if (d > 0 && v < a.valeur) return `Il y a plus de monstres, mais tu as mis moins à manger. Il y a ${o.k} fois plus de monstres : que devient ${q} ?`;
      if (d < 0 && v > a.valeur) return `Il y a moins de monstres, mais tu as mis plus à manger. Il y a ${o.k} fois moins de monstres : que devient ${q} ?`;
      return `Il y a ${o.k} fois ${d > 0 ? 'plus' : 'moins'} de monstres. Que devient ${q} ?`;
    }
    if (o.op === '+') return `Ce plat réunit celui pour ${monstres(a.n)} et celui pour ${monstres(b.n)}. Que fais-tu de leurs deux quantités ?`;
    return `Au plat pour ${monstres(a.n)}, tu as retiré celui pour ${monstres(b.n)}. Que fais-tu de leurs deux quantités ?`;
  }

  const ligne = (cmd, p) => { const m = MATIERES[cmd.matiere]; return `${monstres(p.n)}${NB}: ` + (p.connu ? quantite(p.valeur, m) : `${calcul(p)} = ${quantite(p.valeur, m)}`); };
  // Le carnet : étape 3, dans la rédaction de la leçon
  function lignesCalcul(cmd, plat) {
    const l = chaine(plat), r = [];
    if (plat.op && plat.op.op === '+') r.push(plat.parents[0] === plat.parents[1] ? `On obtient ${monstres(plat.n)} avec deux fois ${monstres(plat.parents[0].n)}.` : `On obtient ${monstres(plat.n)} avec ${monstres(plat.parents[0].n)} et ${monstres(plat.parents[1].n)}.`);
    if (plat.op && plat.op.op === '-') r.push(`On obtient ${monstres(plat.n)} en retirant ${monstres(plat.parents[1].n)} à ${monstres(plat.parents[0].n)}.`);
    l.forEach(p => r.push(ligne(cmd, p)));
    return r;
  }
  const etape1 = cmd => `Les deux grandeurs proportionnelles sont le nombre de monstres et ${MATIERES[cmd.matiere].grandeur}.`;
  const etape4 = (cmd, v) => { const m = MATIERES[cmd.matiere]; return `Donc, pour ${monstres(cmd.table)}, il faut ${quantite(v, m)}${m.de ? ' ' + m.de : ''}.`; };

  // Étiquettes de l'étape 1 : deux bonnes, deux fausses avec leur explication
  function etiquettesGrandeurs(cmd, h) {
    const m = MATIERES[cmd.matiere];
    const fausses = [
      { t: 'les monstres', p: '« Les monstres », ce n\'est pas une grandeur. Dis plutôt ce que l\'on compte.' },
      { t: m.uniteLettres, p: m.unite === 'donuts' ? '« Les donuts », ce n\'est pas une grandeur. Dis plutôt ce que l\'on compte.' : `« ${m.uniteLettres[0].toUpperCase() + m.uniteLettres.slice(1)} », c'est une unité. Précise de quoi on parle : qu'est-ce qui se mesure avec cette unité ?` },
      { t: 'la taille des monstres (en\u00a0m)', p: 'La taille des monstres ? La commande n\'en parle pas. Relis ce qui est écrit sur le papier.' },
      { t: 'le prix du repas (en\u00a0€)', p: 'Le prix du repas ? La commande n\'en parle pas. Relis ce qui est écrit sur le papier.' }
    ];
    const a = fausses.splice(Math.floor(h() * 2), 1)[0], b = fausses[1 + Math.floor(h() * 2)];
    return melanger([{ t: 'le nombre de monstres', ok: true }, { t: m.grandeur, ok: true }, a, b], h);
  }
  // Étiquettes de l'étape 2 : les quatre méthodes de la leçon. L'explication part des calculs de l'élève.
  // Dans les services 1 et 2, tous les chemins possibles sont de la linéarité.
  function etiquettesMethode(cmd, plat, h) {
    const parUn = chaine(plat).some(p => p.n === 1), vers = ('à ' + MATIERES[cmd.matiere].quoi).replace('à le ', 'au ');
    return melanger([{ t: 'la linéarité', g: 'm', ok: true },
      { t: 'le passage à l\'unité', g: 'm', mot: 'unite', p: parUn ? 'Tu as bien préparé un plat pour 1 monstre. Mais tu ne l\'as pas multiplié pour nourrir toute la table. Relis ton dernier calcul.' : 'Avec le passage à l\'unité, on cherche d\'abord la quantité pour 1 monstre. Vois-tu « 1 monstre » dans tes calculs ?' },
      { t: 'le coefficient de proportionnalité', g: 'm', mot: 'coefficient', p: `Le coefficient fait passer du nombre de monstres ${vers}. Toi, tu es passé d'un plat à un autre plat. Regarde encore.` },
      { t: 'le produit en croix', g: 'm', mot: 'croix', p: 'Le produit en croix se fait dans un tableau : on multiplie en diagonale, puis on divise. Est-ce que tu as fait cela ?' }], h);
  }
  function etiquettesPhrase(cmd, v, h) {
    const m = MATIERES[cmd.matiere], c = cmd.connus[0];
    return melanger([{ t: monstres(cmd.table), g: 'n', ok: true }, { t: quantite(v, m), g: 'q', ok: true },
      { t: monstres(c), g: 'n', p: `${monstres(c)}, c'est la recette connue. Combien sont-ils à table ?` },
      m.unite === 'donuts' ? { t: quantite(vrai(cmd, c), m), g: 'q', p: `C'est la quantité pour ${monstres(c)}, pas pour cette table.` } : { t: nombre(v), g: 'q', p: `${nombre(v)} quoi ? Il manque l'unité.` }], h);
  }
  function melanger(l, h) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

  const api = { NB, MATIERES, SERVICES, net, egal, nombre, quantite, monstres, lire, outil, alea, tirer, vrai, connu, appliquer, chaine, premiereErreur, calcul, diagnostic, ligne, lignesCalcul, etape1, etape4, etiquettesGrandeurs, etiquettesMethode, etiquettesPhrase, melanger };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else racine.Commandes = api;
})(typeof self !== 'undefined' ? self : this);
