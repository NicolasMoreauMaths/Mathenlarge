// ============================================
//   La cantine des monstres : les commandes et les calculs (aucun affichage ici).
//
//   AJOUTER OU CHANGER UNE COMMANDE : voir SERVICES, plus bas.
//     connus  : valeurs connues de la première grandeur (nombre de monstres, kg, L…)
//     table   : valeur à atteindre (12 monstres au plus)
//     outils  : 'x2' (multiplier), '/2' (partager), '+' (assembler), '-' (retirer)
//               'x?' et '/?' : l'élève choisit lui-même le nombre, de 2 à 10
//     cases   : [connus, table, outils] ; une case est tirée au hasard à chaque partie
//               un 4e élément donne le taux de cette case, s'il ne convient qu'à elle
//     taux    : quantités possibles pour UN monstre, ou prix de 1 kg, 1 L, 1 g (l'élève ne les voit jamais)
//   Les textes d'une grandeur (trajet, lot, plat…) sont dans MATIERES.
//   Après un changement : node --test cantine-des-monstres/tests/*.test.js
// ============================================
(function (racine) {
  'use strict';
  const NB = '\u00a0';
  // La première grandeur. ecrit(n) : la valeur avec son unité ; objet : ce que l'élève déplace
  const s = n => n >= 2 ? 's' : '';
  const MONSTRES = { ecrit: n => n + NB + 'monstre' + s(n), nom: 'plat', objet: () => 'plat pour ', grandeur: 'le nombre de monstres', depuis: 'du nombre de monstres', attendu: 'un nombre de monstres', max: 24, entier: true,
    fois: (k, plus) => `Il y a ${k} fois ${plus ? 'plus' : 'moins'} de monstres`, change: plus => `Il y a ${plus ? 'plus' : 'moins'} de monstres` };
  const achat = (sorte, unite, lettres, produit, de, max) => ({ ecrit: n => nombre(n) + NB + unite, nom: 'lot', objet: () => 'lot de ', grandeur: `${sorte === 'masse' ? 'la masse' : 'le volume'} ${de} (en${NB}${unite})`, depuis: `${sorte === 'masse' ? 'de la masse' : 'du volume'} ${de}`,
    attendu: sorte === 'masse' ? 'une masse' : 'un volume', sorte, unite, lettres, produit, max,
    fois: (k, plus) => `Tu achètes ${k} fois ${plus ? 'plus' : 'moins'} ${de}`, change: plus => `Tu achètes ${plus ? 'plus' : 'moins'} ${de}` });
  // Une distance ou une durée. nom : ce que l'élève déplace (un trajet, ou un trait sur la carte)
  const chemin = (nom, unite, lettres, produit, attendu, grandeur, max, fois, reste = {}) => ({ ecrit: n => nombre(n) + NB + unite, nom, objet: () => nom + ' de ', grandeur: `${grandeur} (en${NB}${unite})`, depuis: 'de ' + grandeur, attendu, unite, lettres, produit, max,
    fois: (k, plus) => fois(`${k} fois`, plus), change: plus => fois('', plus).replace('  ', ' '), ailleurs: ['le prix de la soupe (en\u00a0€)', 'la masse de la charrette (en\u00a0kg)'], ...reste });
  const MIN = chemin('trajet', 'min', 'les minutes', 'la charrette', 'une durée', 'la durée du trajet', 200, (k, plus) => `Ce trajet dure ${k} ${plus ? 'plus' : 'moins'} longtemps`, { entier: true, sorte: 'duree' });
  const KM = chemin('trajet', 'km', 'les kilomètres', 'la charrette', 'une distance', 'la distance parcourue', 120, (k, plus) => `Ce trajet est ${k} plus ${plus ? 'long' : 'court'}`, { sorte: 'distance' });
  const REEL = { ...KM, produit: 'la carte', attendu: 'une distance réelle', grandeur: 'la distance réelle (en\u00a0km)', depuis: 'de la distance réelle' };
  const CARTE = chemin('trait', 'cm', 'les centimètres', 'la carte', 'une distance sur la carte', 'la distance sur la carte', 60, (k, plus) => `Ce trait est ${k} plus ${plus ? 'long' : 'court'}`, { sorte: 'echelle' });
  const route = (mot, unite, uniteLettres, quoi, a, textes) => ({ lieu: 'route', mot, unite, uniteLettres, quoi, grandeur: `${quoi} (en${NB}${unite})`, de: '', meme: 'la même ' + mot, baisse: `ta ${mot} a diminué`, monte: `ta ${mot} a augmenté`, deux: `leurs deux ${mot}s`, a, ...textes });
  const ALLURE = 'La charrette roule toujours à la même allure : en ';
  const PRIX = { meme: 'le même prix', baisse: 'ton prix a baissé', monte: 'ton prix a augmenté', deux: 'leurs deux prix', quoi: 'le prix', grandeur: 'le prix (en\u00a0€)', unite: '€', uniteLettres: 'les euros', mot: 'prix', lieu: 'marche' };
  const MATIERES = {
    ragout: { nom: 'ragoût', quoi: 'la masse de ragoût', grandeur: 'la masse de ragoût (en\u00a0g)', de: 'de ragoût', unite: 'g', uniteLettres: 'les grammes', mot: 'masse' },
    soupe: { nom: 'soupe', quoi: 'le volume de soupe', grandeur: 'le volume de soupe (en\u00a0L)', de: 'de soupe', unite: 'L', uniteLettres: 'les litres', mot: 'volume' },
    jus: { nom: 'jus', quoi: 'le volume de jus de betterave', grandeur: 'le volume de jus de betterave (en\u00a0cL)', de: 'de jus de betterave', unite: 'cL', uniteLettres: 'les centilitres', mot: 'volume' },
    donuts: { nom: 'donuts', quoi: 'le nombre de donuts', grandeur: 'le nombre de donuts', de: '', unite: 'donuts', uniteLettres: 'les donuts', mot: 'grandeur' },
    citrouilles: { ...PRIX, de: 'de citrouilles', a: achat('masse', 'kg', 'les kilogrammes', 'les citrouilles', 'de citrouilles', 80) },
    carottes: { ...PRIX, de: 'de carottes', a: achat('masse', 'kg', 'les kilogrammes', 'les carottes', 'de carottes', 80) },
    betterave: { ...PRIX, de: 'de jus de betterave', a: achat('volume', 'L', 'les litres', 'le jus de betterave', 'de jus de betterave', 80) },
    champignons: { ...PRIX, de: 'de champignons', a: achat('masse', 'g', 'les grammes', 'les champignons', 'de champignons', 4000) },
    // La livraison. connu, question : les textes de l'énoncé ; phrase : la réponse, autour des deux valeurs
    parcours: route('distance', 'km', 'les kilomètres', 'la distance parcourue', MIN, { image: 'route', titre: n => `Un trajet de ${n}`, connu: (n, v) => `${ALLURE}<b>${n}</b>, elle parcourt <b>${v}</b>.`, question: n => `La charrette roule <b>${n}</b>. Quelle distance ?`, phrase: ['Donc, en ', ', la charrette parcourt ', '.'] }),
    duree: route('durée', 'min', 'les minutes', 'la durée du trajet', KM, { image: 'route', entier: true, titre: n => `Une maison à ${n}`, connu: (n, v) => `${ALLURE}<b>${v === '60' + NB + 'min' ? '1' + NB + 'h' : v}</b>, elle parcourt <b>${n}</b>.`, question: n => `Distance à parcourir : <b>${n}</b>. Quelle durée ?`, phrase: ['Donc, pour parcourir ', ', il faut ', '.'] }),
    reelle: route('distance', 'km', 'les kilomètres', 'la distance réelle', CARTE, { image: 'carte', titre: n => `Un trait de ${n} sur la carte`, connu: (n, v) => `Sur la carte, <b>${n}</b> représentent <b>${v}</b> en réalité.`, question: n => `Sur la carte : <b>${n}</b>. Quelle distance réelle ?`, phrase: ['Donc, ', ' sur la carte représentent ', ' en réalité.'] }),
    carte: route('distance', 'cm', 'les centimètres', 'la distance sur la carte', REEL, { image: 'route', titre: n => `Une maison à ${n}`, connu: (n, v) => `Sur la carte, <b>${v}</b> représentent <b>${n}</b> en réalité.`, question: n => `Distance réelle : <b>${n}</b>. Quelle distance sur la carte ?`, phrase: ['Donc, ', ' en réalité sont représentés par ', ' sur la carte.'] })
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
    ] },
    // Deux paires : la même situation, avec la question dans un sens, puis dans l'autre
    { nom: 'La livraison', commandes: [
      { matiere: ['parcours'], taux: [0.15, 0.25, 0.3, 0.35], cases: [[[20], 50, ['/?', 'x?', '+', '-']], [[30], 50, ['/?', 'x?', '+', '-']], [[20], 70, ['/?', 'x?', '+', '-']], [[30], 70, ['/?', 'x?', '+', '-']]],
        piste: 'Quel petit trajet te permettrait de reconstruire toute la durée ?',
        coup: 'Prépare un trajet de 10 min. Ensuite, regarde combien de fois il t\'en faut.' },
      { matiere: ['duree'], taux: [], cases: [[[12], 9, ['/?', 'x?', '+', '-'], 5], [[15], 9, ['/?', 'x?', '+', '-'], 4], [[20], 15, ['/?', 'x?', '+', '-'], 3], [[20], 12, ['/?', 'x?', '+', '-'], 3], [[12], 8, ['/?', 'x?', '+', '-'], 5]],
        piste: 'La question a changé de sens : tu connais la distance, et tu cherches la durée. Compare les deux distances.',
        coup: 'Le trajet connu est trop long. Partage-le pour obtenir un petit trajet, puis répète ce petit trajet.' },
      { matiere: ['reelle'], taux: [1.5, 2.5, 3.5], cases: [[[2], 7, ['/?', 'x?', '+', '-']], [[2], 9, ['/?', 'x?', '+', '-']], [[4], 10, ['/?', 'x?', '+', '-']], [[4], 6, ['/?', 'x?', '+', '-']]],
        piste: 'Quel petit trait tiendrait un nombre entier de fois dans le nouveau trait ?',
        coup: 'Partage le trait connu en 2. Que devient la distance réelle ?' },
      { matiere: ['carte'], taux: [], cases: [[[5], 8, ['/?', 'x?', '+', '-'], .4], [[5], 12, ['/?', 'x?', '+', '-'], .4], [[5], 9, ['/?', 'x?', '+', '-'], .6], [[10], 14, ['/?', 'x?', '+', '-'], .3]],
        piste: 'Cette fois, tu connais la distance réelle : c\'est elle qu\'il faut partager ou répéter.',
        coup: 'Prépare un trajet plus petit, de 1 km ou de 2 km. Combien de fois le faut-il ?' }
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
    const matiere = un(d.matiere), taux = un(Array.isArray(d.taux) ? d.taux : d.taux[matiere]), [connus, table, outils, t] = un(d.cases);
    return { service, rang, matiere, taux: t || taux, connus, table, outils: outils.map(outil), piste: d.piste, coup: d.coup };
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
    if (a.entier && net(n) % 1) return { refus: a.unite ? 'juste' : 'moitie' };
    if (egal(n, Math.round(n * 100) / 100)) n = net(n); else return { refus: 'juste' };
    if (n > a.max) return { refus: 'grand' };
    if (deja.some(x => x.n === n)) return { refus: 'deja', n };
    if (a.unite && decimales(vrai(cmd, n)) > (MATIERES[cmd.matiere].entier ? 0 : 2)) return { refus: 'centimes', n };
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
  const suivi = (cmd, x, t) => `Par rapport au ${objet(cmd, x.n)}, ${t[0].toLowerCase()}${t.slice(1)}`;
  // Pourquoi une valeur est fausse. essai = 1, 2, 3… : l'aide se précise.
  function diagnostic(cmd, p, essai) {
    const m = MATIERES[cmd.matiere], A = premiere(cmd), [a, b] = p.parents, v = p.valeur, o = p.op, q = m.quoi, donuts = m.unite === 'donuts', prix = !!m.a;
    if (essai >= 3) return `Regarde : ${calcul(cmd, p)} = ${valeur(vrai(cmd, p.n), m)}. Écris-le sur l'ardoise, et on repart.`;
    if (essai === 2) return `Le calcul à faire est ${calcul(cmd, p)}. Pose-le sur ton brouillon.`;
    if (v !== null && (o.op === 'x' || o.op === '/')) {
      const d = net(p.n - a.n), plus = d > 0, e = Math.abs(d), sens = plus ? 'plus' : 'moins', rapport = prix ? suivi(cmd, a, A.fois(o.k, plus)) : A.fois(o.k, plus), fois = `${rapport} : que devient ${q} ?`;
      if (egal(v, a.valeur + d)) return `Attention : ${A.ecrit(e)} de ${sens}, ce n'est pas ${nombre(e)}${NB}${donuts ? (e > 1 ? 'donuts' : 'donut') : m.unite} de ${sens} ! ${fois}`;
      if (egal(v, a.valeur)) return `Tu as laissé ${m.meme || 'la même quantité'} que pour ${A.ecrit(a.n)}. ${m.lieu === 'route' ? `${A.fois(o.k, plus)} : que devient ${q} ?` : fois}`;
      if (o.op === '/' && egal(v, Math.round(o.k / a.valeur * 100) / 100)) return `Attention à l'ordre de ta division : c'est ${q} que tu partages. ${fois}`;
      if (plus && v < a.valeur) return `${A.change(true)}, mais ${m.baisse || 'tu as mis moins à manger'}. ${fois}`;
      if (!plus && v > a.valeur) return `${A.change(false)}, mais ${m.monte || 'tu as mis plus à manger'}. ${fois}`;
      return `${rapport}. Que devient ${q} ?`;
    }
    const deux = m.deux || 'leurs deux quantités', le = x => (prix ? 'le ' : 'celui ') + (prix ? objet(cmd, x.n) : 'pour ' + A.ecrit(x.n));
    if (o.op === '+') return `Ce ${A.nom} réunit ${le(a)} et ${le(b)}. Que fais-tu de ${deux} ?`;
    return `Au ${objet(cmd, a.n)}, tu as retiré ${le(b)}. Que fais-tu de ${deux} ?`;
  }

  const ligne = (cmd, p) => { const m = MATIERES[cmd.matiere]; return `${compte(cmd, p.n)}${NB}: ` + (p.connu ? quantite(p.valeur, m) : `${calcul(cmd, p)} = ${quantite(p.valeur, m)}`); };
  // La méthode vraiment utilisée : « 1 kg, puis × » est un passage à l'unité ; le reste, de la linéarité.
  // « 100 g, puis × » ou « 10 min, puis × » : on a choisi une unité plus pratique. Les deux réponses sont justes.
  const methodes = p => { const a = p.op && p.op.op === 'x' && p.parents[0]; return !a ? ['linearite'] : a.n === 1 ? ['unite'] : [10, 100, 1000].includes(a.n) && !a.connu ? ['linearite', 'unite'] : ['linearite']; };
  const methode = p => methodes(p)[0];
  // Le carnet : étape 3. Avec la méthode, dans la rédaction de la leçon ; sans elle, les calculs seuls (l'élève doit la trouver)
  function lignesCalcul(cmd, plat, m) {
    const l = chaine(plat), r = [], n = compte(cmd, plat.n), [a, b] = plat.parents.map(p => compte(cmd, p.n));
    if (m === 'unite') return [`On cherche ${MATIERES[cmd.matiere].quoi} pour ${a}, puis pour ${n}.`, ...l.filter(p => !p.connu).map(p => 'Pour ' + ligne(cmd, p))];
    if (plat.op && plat.op.op === '+') r.push(plat.parents[0] === plat.parents[1] ? `On obtient ${n} avec deux fois ${a}.` : `On obtient ${n} avec ${a} et ${b}.`);
    if (plat.op && plat.op.op === '-') r.push(`On obtient ${n} en retirant ${b} à ${a}.`);
    l.forEach(p => r.push(ligne(cmd, p)));
    return r;
  }
  const etape1 = cmd => `Les deux grandeurs proportionnelles sont ${premiere(cmd).grandeur} et ${MATIERES[cmd.matiere].grandeur}.`;
  // La phrase réponse, en morceaux autour des deux valeurs
  const phrase4 = cmd => { const m = MATIERES[cmd.matiere]; return m.phrase || m.a ? m.phrase || ['Donc, ', ` ${m.de} coûtent `, '.'] : ['Donc, pour ', ', il faut ', `${m.de ? ' ' + m.de : ''}.`]; };
  const etape4 = (cmd, v) => { const [a, b, c] = phrase4(cmd); return a + compte(cmd, cmd.table) + b + quantite(v, MATIERES[cmd.matiere]) + c; };

  // Étiquettes de l'étape 1 : deux bonnes, deux fausses avec leur explication
  function etiquettesGrandeurs(cmd, h) {
    const m = MATIERES[cmd.matiere], A = m.a, maj = t => t[0].toUpperCase() + t.slice(1), ailleurs = t => `${maj(t).replace(/ \(.*/, '')} ? ${m.lieu === 'marche' ? 'Le marchand' : 'La commande'} n'en parle pas. Relis ce qui est écrit sur le papier.`;
    const uniteSeule = t => `« ${maj(t)} », c'est une unité. Précise de quoi on parle : qu'est-ce qui se mesure avec cette unité ?`;
    const fausses = A ? [
      { t: A.produit, p: `« ${maj(A.produit)} », ce n'est pas une grandeur. Dis plutôt ce que l'on mesure.` },
      { t: h() < .5 ? A.lettres : m.uniteLettres, p: '' },
      ...(A.ailleurs || ['la taille du marchand (en\u00a0m)', 'la durée du trajet (en\u00a0min)']).map(t => ({ t, p: ailleurs(t) }))
    ] : [
      { t: 'les monstres', p: '« Les monstres », ce n\'est pas une grandeur. Dis plutôt ce que l\'on compte.' },
      { t: m.uniteLettres, p: m.unite === 'donuts' ? '« Les donuts », ce n\'est pas une grandeur. Dis plutôt ce que l\'on compte.' : '' },
      { t: 'la taille des monstres (en\u00a0m)', p: ailleurs('la taille des monstres') }, { t: 'le prix du repas (en\u00a0€)', p: ailleurs('le prix du repas') }
    ];
    if (!fausses[1].p) fausses[1].p = uniteSeule(fausses[1].t);
    const a = fausses.splice(Math.floor(h() * 2), 1)[0], b = fausses[1 + Math.floor(h() * 2)];
    return melanger([{ t: premiere(cmd).grandeur, ok: true }, { t: m.grandeur, ok: true }, a, b], h);
  }
  // Étiquettes de l'étape 2 : les quatre méthodes de la leçon. L'explication part des calculs de l'élève.
  function etiquettesMethode(cmd, plat, h) {
    const m = MATIERES[cmd.matiere], bonnes = methodes(plat), bonne = bonnes[0], un = compte(cmd, 1), parUn = chaine(plat).some(p => p.n === 1), o = premiere(cmd).nom, vers = ('à ' + m.quoi).replace('à le ', 'au ');
    return melanger([
      { cle: 'linearite', t: 'la linéarité', p: `Tu as bien multiplié et divisé, c'est vrai. Mais regarde par quel ${o} tu es passé : cette méthode porte un nom à elle.` },
      { cle: 'unite', t: 'le passage à l\'unité', p: parUn ? `Tu as bien préparé un ${objet(cmd, 1)}. Mais tu ne l'as pas multiplié pour arriver à ${compte(cmd, cmd.table)}. Relis ton dernier calcul.` : `Avec le passage à l'unité, on cherche d'abord ${m.a ? m.quoi : 'la quantité'} pour ${un}. Vois-tu « ${un} » dans tes calculs ?` },
      { cle: 'coefficient', t: 'le coefficient de proportionnalité', p: bonne === 'unite' ? `Les calculs se ressemblent ! Mais toi, tu as d'abord préparé un ${o} bien particulier. Lequel ?` : `Le coefficient fait passer ${premiere(cmd).depuis} ${vers}. Toi, tu es passé d'un ${o} à un autre ${o}. Regarde encore.` },
      { cle: 'croix', t: 'le produit en croix', p: 'Le produit en croix se fait dans un tableau : on multiplie en diagonale, puis on divise. Est-ce que tu as fait cela ?' }
    ].map(e => ({ ...e, g: 'm', mot: e.cle, ok: bonnes.includes(e.cle) })), h);
  }
  function etiquettesPhrase(cmd, v, h) {
    const m = MATIERES[cmd.matiere], c = cmd.connus[0], k = compte(cmd, c), prix = m.unite === '€';
    return melanger([{ t: compte(cmd, cmd.table), g: 'n', ok: true }, { t: quantite(v, m), g: 'q', ok: true },
      { t: k, g: 'n', p: m.lieu === 'route' ? `${k}, c'est ce que l'on connaissait déjà. Relis la question.` : prix ? `${k}, c'est le lot du marchand. Combien devait-on en acheter ?` : `${k}, c'est la recette connue. Combien sont-ils à table ?` },
      m.lieu === 'route' ? { t: valeur(v, m) + NB + premiere(cmd).unite, g: 'q', p: `Regarde bien l'unité : on cherche ${m.quoi}.` } : m.unite === 'donuts' ? { t: quantite(vrai(cmd, c), m), g: 'q', p: `C'est la quantité pour ${k}, pas pour cette table.` } : { t: valeur(v, m), g: 'q', p: `${valeur(v, m)} quoi ? Il manque l'unité.` }], h);
  }
  function melanger(l, h) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

  const api = { NB, MATIERES, SERVICES, net, egal, nombre, valeur, quantite, premiere, compte, objet, lieu, decimales, lire, outil, alea, tirer, vrai, connu, appliquer, reglages, solution, methode, methodes, chaine, premiereErreur, calcul, diagnostic, ligne, lignesCalcul, etape1, phrase4, etape4, etiquettesGrandeurs, etiquettesMethode, etiquettesPhrase, melanger };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else racine.Commandes = api;
})(typeof self !== 'undefined' ? self : this);
