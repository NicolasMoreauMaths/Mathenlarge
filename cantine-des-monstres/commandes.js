// ============================================
//   La cantine des monstres : les commandes et les calculs (aucun affichage ici).
//
//   AJOUTER OU CHANGER UNE COMMANDE : voir SERVICES, plus bas.
//     connus  : valeurs connues de la première grandeur (nombre de monstres, kg, L…)
//     table   : valeur à atteindre (12 monstres au plus)
//     outils  : 'x2' (multiplier), '/2' (partager), '+' (assembler), '-' (retirer)
//               'x?' et '/?' : l'élève choisit lui-même le nombre, de 2 à 10
//     cases   : [connus, table, outils] ; une case est tirée au hasard à chaque partie
//     taux    : quantités possibles pour UN monstre, ou prix de 1 kg, 1 L, 1 g (l'élève ne les voit jamais)
//   Après un changement : node --test cantine-des-monstres/tests/*.test.js
// ============================================
(function (racine) {
  'use strict';
  const NB = '\u00a0';
  // La première grandeur. ecrit(n) : la valeur avec son unité ; objet : ce que l'élève déplace
  const s = n => n >= 2 ? 's' : '';
  const MONSTRES = { ecrit: n => n + NB + 'monstre' + s(n), objet: () => 'plat pour ', grandeur: 'le nombre de monstres', depuis: 'du nombre de monstres', attendu: 'un nombre de monstres', max: 24, entier: true,
    fois: (k, plus) => `Il y a ${k} fois ${plus ? 'plus' : 'moins'} de monstres`, change: plus => `Il y a ${plus ? 'plus' : 'moins'} de monstres` };
  const achat = (sorte, unite, lettres, produit, de, max) => ({ ecrit: n => nombre(n) + NB + unite, objet: () => 'lot de ', grandeur: `${sorte === 'masse' ? 'la masse' : 'le volume'} ${de} (en${NB}${unite})`, depuis: `${sorte === 'masse' ? 'de la masse' : 'du volume'} ${de}`,
    attendu: sorte === 'masse' ? 'une masse' : 'un volume', sorte, unite, lettres, produit, max,
    fois: (k, plus) => `Tu achètes ${k} fois ${plus ? 'plus' : 'moins'} ${de}`, change: plus => `Tu achètes ${plus ? 'plus' : 'moins'} ${de}` });
  const PRIX = { quoi: 'le prix', grandeur: 'le prix (en\u00a0€)', unite: '€', uniteLettres: 'les euros', mot: 'prix', lieu: 'marche' };
  const MATIERES = {
    ragout: { nom: 'ragoût', quoi: 'la masse de ragoût', grandeur: 'la masse de ragoût (en\u00a0g)', de: 'de ragoût', unite: 'g', uniteLettres: 'les grammes', mot: 'masse' },
    soupe: { nom: 'soupe', quoi: 'le volume de soupe', grandeur: 'le volume de soupe (en\u00a0L)', de: 'de soupe', unite: 'L', uniteLettres: 'les litres', mot: 'volume' },
    jus: { nom: 'jus', quoi: 'le volume de jus de betterave', grandeur: 'le volume de jus de betterave (en\u00a0cL)', de: 'de jus de betterave', unite: 'cL', uniteLettres: 'les centilitres', mot: 'volume' },
    donuts: { nom: 'donuts', quoi: 'le nombre de donuts', grandeur: 'le nombre de donuts', de: '', unite: 'donuts', uniteLettres: 'les donuts', mot: 'grandeur' },
    citrouilles: { ...PRIX, de: 'de citrouilles', a: achat('masse', 'kg', 'les kilogrammes', 'les citrouilles', 'de citrouilles', 80) },
    carottes: { ...PRIX, de: 'de carottes', a: achat('masse', 'kg', 'les kilogrammes', 'les carottes', 'de carottes', 80) },
    betterave: { ...PRIX, de: 'de jus de betterave', a: achat('volume', 'L', 'les litres', 'le jus de betterave', 'de jus de betterave', 80) },
    champignons: { ...PRIX, de: 'de champignons', a: achat('masse', 'g', 'les grammes', 'les champignons', 'de champignons', 4000) }
  };
  const premiere = cmd => MATIERES[cmd.matiere].a || MONSTRES;
  const compte = (cmd, n) => premiere(cmd).ecrit(n);
  const objet = (cmd, n, gras) => premiere(cmd).objet() + (gras ? `<b>${compte(cmd, n)}</b>` : compte(cmd, n));
  const lieu = cmd => MATIERES[cmd.matiere].lieu || 'cantine';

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
    ] },
    { nom: 'Le marché', commandes: [
      { matiere: ['citrouilles'], taux: [2, 3, 4, 6], cases: [[[3], 7, ['/?', 'x?']], [[4], 7, ['/?', 'x?']], [[3], 5, ['/?', 'x?']], [[5], 7, ['/?', 'x?']]],
        piste: 'Ce n\'est ni le double, ni la moitié. Quel petit lot permettrait ensuite d\'atteindre n\'importe quelle masse ?',
        coup: 'Partage le lot du marchand pour obtenir un lot de 1 kg. Ensuite, charge ce petit lot plusieurs fois dans la charrette.' },
      { matiere: ['betterave'], taux: [1.2, 1.4, 1.6, 2.4], cases: [[[5], 3, ['/?', 'x?', '+', '-']], [[5], 8, ['/?', 'x?', '+', '-']], [[5], 7, ['/?', 'x?', '+', '-']], [[10], 7, ['/?', 'x?', '+', '-']]],
        piste: 'Tu as maintenant quatre ustensiles. Quel premier lot serait utile pour la suite ?',
        coup: 'Partage le lot du marchand pour obtenir un lot plus petit. Le prix sera un nombre à virgule : pose ton calcul.' },
      { matiere: ['carottes'], taux: [1.5, 2.5, 3.5], cases: [[[6], 9, ['/?', 'x?', '+', '-']], [[8], 12, ['/?', 'x?', '+', '-']], [[4], 10, ['/?', 'x?', '+', '-']], [[6], 15, ['/?', 'x?', '+', '-']]],
        piste: 'Il y a plusieurs chemins. Cherche un lien entre les deux masses avant de partager.',
        coup: 'Prépare un lot deux fois plus petit que celui du marchand. Que peux-tu faire avec lui ?' },
      { matiere: ['champignons'], taux: [0.012, 0.015, 0.018], cases: [[[200], 500, ['/?', 'x?', '+', '-']], [[200], 700, ['/?', 'x?', '+', '-']], [[300], 500, ['/?', 'x?', '+', '-']], [[400], 700, ['/?', 'x?', '+', '-']]],
        piste: 'Un lot de 1 g, ce serait minuscule ! Quel petit lot est plus pratique ici ?',
        coup: 'Prépare un lot de 100 g. Ensuite, regarde combien de fois il t\'en faut.' }
    ] }
  ];

  const net = v => Math.round(v * 1e6) / 1e6;
  const egal = (a, b) => Math.abs(a - b) < 1e-6;
  function nombre(v) {
    const [e, d] = String(net(v)).split('.');
    return e.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? ',' + d : '');
  }
  // Les prix à virgule s'écrivent avec deux chiffres : 4,50 €
  const valeur = (v, m) => m.unite === '€' && net(v) % 1 ? nombre(Math.floor(net(v))) + ',' + String(Math.round(net(v) % 1 * 100)).padStart(2, '0') : nombre(v);
  const quantite = (v, m) => valeur(v, m) + NB + (m.unite === 'donuts' && v < 2 ? 'donut' : m.unite);
  function lire(texte) {
    const t = String(texte).replace(/[\s\u00a0\u202f]/g, '').replace('.', ',');
    return /^\d+(,\d+)?$/.test(t) ? Number(t.replace(',', '.')) : null;
  }
  function outil(code) {
    const op = code[0], k = Number(code.slice(1)) || 0;
    return { code, op, k, libre: code[1] === '?', signe: { x: '×' + (k ? NB + k : ''), '/': '÷' + (k ? NB + k : ''), '+': '+', '-': '−' }[op],
      nom: { x: 'Grande marmite', '/': 'Planche à découper', '+': 'Saladier', '-': 'Assiette de service' }[op],
      verbe: { x: !k ? 'Multiplier' : k === 2 ? 'Doubler' : 'Multiplier par ' + k, '/': k ? 'Partager en ' + k : 'Partager', '+': 'Assembler', '-': 'Retirer' }[op] };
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

  const decimales = v => (String(net(v)).split('.')[1] || '').length;
  // Ce que donne un outil. Renvoie { n, parents, op } ou { refus }
  function appliquer(o, plats, deja, cmd) {
    const a = premiere(cmd); let n, p = plats;
    if (o.op === 'x') n = p[0].n * o.k;
    else if (o.op === '/') n = p[0].n / o.k;
    else if (o.op === '+') n = p[0].n + p[1].n;
    else { if (p[0].n < p[1].n) p = [p[1], p[0]]; n = p[0].n - p[1].n; if (!net(n)) return { refus: 'vide' }; }
    if (a.entier && n % 1) return { refus: 'moitie' };
    if (egal(n, Math.round(n * 100) / 100)) n = net(n); else return { refus: 'juste' };
    if (n > a.max) return { refus: 'grand' };
    if (deja.some(x => x.n === n)) return { refus: 'deja', n };
    if (a.unite && decimales(vrai(cmd, n)) > 2) return { refus: 'centimes', n };
    return { n, valeur: null, connu: false, parents: p, op: o };
  }
  // Tous les réglages d'un outil : ceux que l'élève peut choisir
  const reglages = o => o.libre ? [2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => outil(o.op + k)) : [o];
  // Un des plus courts chemins, avec les ardoises justes (pour les essais automatiques)
  function solution(cmd) {
    let file = [cmd.connus.map(n => connu(cmd, n))];
    for (let t = 0; t < 4; t++) {
      const suite = [], vus = new Set();
      for (const plats of file) for (const o of cmd.outils.flatMap(reglages)) for (const a of plats) for (const b of '+-'.includes(o.op) ? plats : [null]) {
        const p = appliquer(o, b ? [a, b] : [a], plats, cmd); if (p.refus) continue;
        p.valeur = vrai(cmd, p.n); if (p.n === cmd.table) return p;
        const l = [...plats, p], cle = l.map(x => x.n).sort().join(); if (!vus.has(cle)) { vus.add(cle); suite.push(l); }
      }
      file = suite;
    }
    return null;
  }
  // Les plats utilisés pour en obtenir un, du plus ancien au plus récent
  function chaine(plat) { const l = []; (function v(p) { p.parents.forEach(v); if (!l.includes(p)) l.push(p); })(plat); return l; }
  const premiereErreur = (cmd, plat) => chaine(plat).find(p => p.valeur === null || !egal(p.valeur, vrai(cmd, p.n))) || null;

  function calcul(cmd, p) {
    const [a, b] = p.parents, v = x => valeur(x.valeur, MATIERES[cmd.matiere]);
    return p.op.op === 'x' ? v(a) + ' × ' + p.op.k : p.op.op === '/' ? v(a) + ' ÷ ' + p.op.k : v(a) + (p.op.op === '+' ? ' + ' : ' − ') + v(b);
  }
  // Pourquoi une valeur est fausse. essai = 1, 2, 3… : l'aide se précise.
  function diagnostic(cmd, p, essai) {
    const m = MATIERES[cmd.matiere], A = premiere(cmd), [a, b] = p.parents, v = p.valeur, o = p.op, q = m.quoi, donuts = m.unite === 'donuts', prix = m.unite === '€';
    if (essai >= 3) return `Regarde : ${calcul(cmd, p)} = ${valeur(vrai(cmd, p.n), m)}. Écris-le sur l'ardoise, et on repart.`;
    if (essai === 2) return `Le calcul à faire est ${calcul(cmd, p)}. Pose-le sur ton brouillon.`;
    if (v !== null && (o.op === 'x' || o.op === '/')) {
      const d = net(p.n - a.n), plus = d > 0, e = Math.abs(d), sens = plus ? 'plus' : 'moins', rapport = prix ? `Par rapport au ${objet(cmd, a.n)}, ${A.fois(o.k, plus).replace('Tu', 'tu')}` : A.fois(o.k, plus), fois = `${rapport} : que devient ${q} ?`;
      if (egal(v, a.valeur + d)) return `Attention : ${A.ecrit(e)} de ${sens}, ce n'est pas ${nombre(e)}${NB}${donuts ? (e > 1 ? 'donuts' : 'donut') : m.unite} de ${sens} ! ${fois}`;
      if (egal(v, a.valeur)) return `Tu as laissé ${prix ? 'le même prix' : 'la même quantité'} que pour ${A.ecrit(a.n)}. ${fois}`;
      if (o.op === '/' && egal(v, Math.round(o.k / a.valeur * 100) / 100)) return `Attention à l'ordre de ta division : c'est ${q} que tu partages. ${fois}`;
      if (plus && v < a.valeur) return `${A.change(true)}, mais ${prix ? 'ton prix a baissé' : 'tu as mis moins à manger'}. ${fois}`;
      if (!plus && v > a.valeur) return `${A.change(false)}, mais ${prix ? 'ton prix a augmenté' : 'tu as mis plus à manger'}. ${fois}`;
      return `${rapport}. Que devient ${q} ?`;
    }
    const deux = prix ? 'leurs deux prix' : 'leurs deux quantités', le = x => (prix ? 'le ' : 'celui ') + (prix ? objet(cmd, x.n) : 'pour ' + A.ecrit(x.n));
    if (o.op === '+') return `Ce ${prix ? 'lot' : 'plat'} réunit ${le(a)} et ${le(b)}. Que fais-tu de ${deux} ?`;
    return `Au ${objet(cmd, a.n)}, tu as retiré ${le(b)}. Que fais-tu de ${deux} ?`;
  }

  const ligne = (cmd, p) => { const m = MATIERES[cmd.matiere]; return `${compte(cmd, p.n)}${NB}: ` + (p.connu ? quantite(p.valeur, m) : `${calcul(cmd, p)} = ${quantite(p.valeur, m)}`); };
  // La méthode vraiment utilisée : « 1 kg, puis × » est un passage à l'unité ; le reste, de la linéarité
  const methode = p => p.op && p.op.op === 'x' && p.parents[0].n === 1 ? 'unite' : 'linearite';
  // Le carnet : étape 3. Avec la méthode, dans la rédaction de la leçon ; sans elle, les calculs seuls (l'élève doit la trouver)
  function lignesCalcul(cmd, plat, m) {
    const l = chaine(plat), r = [], n = compte(cmd, plat.n), [a, b] = plat.parents.map(p => compte(cmd, p.n));
    if (m === 'unite') return [`On cherche ${MATIERES[cmd.matiere].quoi} pour ${compte(cmd, 1)}, puis pour ${n}.`, ...l.filter(p => !p.connu).map(p => 'Pour ' + ligne(cmd, p))];
    if (plat.op && plat.op.op === '+') r.push(plat.parents[0] === plat.parents[1] ? `On obtient ${n} avec deux fois ${a}.` : `On obtient ${n} avec ${a} et ${b}.`);
    if (plat.op && plat.op.op === '-') r.push(`On obtient ${n} en retirant ${b} à ${a}.`);
    l.forEach(p => r.push(ligne(cmd, p)));
    return r;
  }
  const etape1 = cmd => `Les deux grandeurs proportionnelles sont ${premiere(cmd).grandeur} et ${MATIERES[cmd.matiere].grandeur}.`;
  // La phrase réponse, en morceaux autour des deux valeurs
  const phrase4 = cmd => { const m = MATIERES[cmd.matiere]; return m.a ? ['Donc, ', ` ${m.de} coûtent `, '.'] : ['Donc, pour ', ', il faut ', `${m.de ? ' ' + m.de : ''}.`]; };
  const etape4 = (cmd, v) => { const [a, b, c] = phrase4(cmd); return a + compte(cmd, cmd.table) + b + quantite(v, MATIERES[cmd.matiere]) + c; };

  // Étiquettes de l'étape 1 : deux bonnes, deux fausses avec leur explication
  function etiquettesGrandeurs(cmd, h) {
    const m = MATIERES[cmd.matiere], A = m.a, maj = t => t[0].toUpperCase() + t.slice(1), ailleurs = t => `${t} ? ${A ? 'Le marchand' : 'La commande'} n'en parle pas. Relis ce qui est écrit sur le papier.`;
    const uniteSeule = t => `« ${maj(t)} », c'est une unité. Précise de quoi on parle : qu'est-ce qui se mesure avec cette unité ?`;
    const fausses = A ? [
      { t: A.produit, p: `« ${maj(A.produit)} », ce n'est pas une grandeur. Dis plutôt ce que l'on mesure.` },
      { t: h() < .5 ? A.lettres : m.uniteLettres, p: '' },
      { t: 'la taille du marchand (en\u00a0m)', p: ailleurs('La taille du marchand') }, { t: 'la durée du trajet (en\u00a0min)', p: ailleurs('La durée du trajet') }
    ] : [
      { t: 'les monstres', p: '« Les monstres », ce n\'est pas une grandeur. Dis plutôt ce que l\'on compte.' },
      { t: m.uniteLettres, p: m.unite === 'donuts' ? '« Les donuts », ce n\'est pas une grandeur. Dis plutôt ce que l\'on compte.' : '' },
      { t: 'la taille des monstres (en\u00a0m)', p: ailleurs('La taille des monstres') }, { t: 'le prix du repas (en\u00a0€)', p: ailleurs('Le prix du repas') }
    ];
    if (!fausses[1].p) fausses[1].p = uniteSeule(fausses[1].t);
    const a = fausses.splice(Math.floor(h() * 2), 1)[0], b = fausses[1 + Math.floor(h() * 2)];
    return melanger([{ t: premiere(cmd).grandeur, ok: true }, { t: m.grandeur, ok: true }, a, b], h);
  }
  // Étiquettes de l'étape 2 : les quatre méthodes de la leçon. L'explication part des calculs de l'élève.
  function etiquettesMethode(cmd, plat, h) {
    const m = MATIERES[cmd.matiere], prix = m.unite === '€', bonne = methode(plat), un = compte(cmd, 1), parUn = chaine(plat).some(p => p.n === 1), o = prix ? 'lot' : 'plat', vers = ('à ' + m.quoi).replace('à le ', 'au ');
    return melanger([
      { cle: 'linearite', t: 'la linéarité', p: `Tu as bien multiplié et divisé, c'est vrai. Mais regarde par quel ${o} tu es passé : cette méthode porte un nom à elle.` },
      { cle: 'unite', t: 'le passage à l\'unité', p: parUn ? `Tu as bien préparé un ${objet(cmd, 1)}. Mais tu ne l'as pas multiplié pour arriver à ${compte(cmd, cmd.table)}. Relis ton dernier calcul.` : `Avec le passage à l'unité, on cherche d'abord ${prix ? 'le prix' : 'la quantité'} pour ${un}. Vois-tu « ${un} » dans tes calculs ?` },
      { cle: 'coefficient', t: 'le coefficient de proportionnalité', p: bonne === 'unite' ? `Les calculs se ressemblent ! Mais toi, tu as d'abord préparé un ${o} bien particulier. Lequel ?` : `Le coefficient fait passer ${premiere(cmd).depuis} ${vers}. Toi, tu es passé d'un ${o} à un autre ${o}. Regarde encore.` },
      { cle: 'croix', t: 'le produit en croix', p: 'Le produit en croix se fait dans un tableau : on multiplie en diagonale, puis on divise. Est-ce que tu as fait cela ?' }
    ].map(e => ({ ...e, g: 'm', mot: e.cle, ok: e.cle === bonne })), h);
  }
  function etiquettesPhrase(cmd, v, h) {
    const m = MATIERES[cmd.matiere], c = cmd.connus[0], k = compte(cmd, c), prix = m.unite === '€';
    return melanger([{ t: compte(cmd, cmd.table), g: 'n', ok: true }, { t: quantite(v, m), g: 'q', ok: true },
      { t: k, g: 'n', p: prix ? `${k}, c'est le lot du marchand. Combien devait-on en acheter ?` : `${k}, c'est la recette connue. Combien sont-ils à table ?` },
      m.unite === 'donuts' ? { t: quantite(vrai(cmd, c), m), g: 'q', p: `C'est la quantité pour ${k}, pas pour cette table.` } : { t: valeur(v, m), g: 'q', p: `${valeur(v, m)} quoi ? Il manque l'unité.` }], h);
  }
  function melanger(l, h) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

  const api = { NB, MATIERES, SERVICES, net, egal, nombre, valeur, quantite, premiere, compte, objet, lieu, decimales, lire, outil, alea, tirer, vrai, connu, appliquer, reglages, solution, methode, chaine, premiereErreur, calcul, diagnostic, ligne, lignesCalcul, etape1, phrase4, etape4, etiquettesGrandeurs, etiquettesMethode, etiquettesPhrase, melanger };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else racine.Commandes = api;
})(typeof self !== 'undefined' ? self : this);
