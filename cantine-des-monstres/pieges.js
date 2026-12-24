// ============================================
//   La cantine des monstres, service 5 : les commandes piégées (aucun affichage ici).
//   L'élève ne sait pas d'avance si les deux grandeurs sont proportionnelles. Il suit la leçon :
//   nommer les grandeurs, calculer les trois quotients dans le même ordre, puis conclure.
//
//   AJOUTER OU CHANGER UNE COMMANDE : voir TYPES.
//     cas.non : [situations, question] quand ce n'est pas proportionnel ; situations = [[x, y], [x, y], [x, y]]
//     cas.oui : idem quand c'est proportionnel. Chaque quotient y ÷ x tombe juste, avec deux chiffres au plus.
//   Après un changement : node --test cantine-des-monstres/tests/*.test.js
// ============================================
(function (racine) {
  'use strict';
  const C = typeof module !== 'undefined' && module.exports ? require('./commandes.js') : racine.Commandes, { NB, net, egal, nombre } = C;
  const maj = t => t[0].toUpperCase() + t.slice(1), s = n => n >= 2 ? 's' : '', euros = v => C.quantite(v, { unite: '€' });
  const absent = (t, qui) => ({ t, p: `${maj(t).replace(/ \(.*/, '')} ? ${qui} n'en parle pas. Relis ce qui est écrit sur le papier.` });
  const chose = t => ({ t, p: `« ${maj(t)} », ce n'est pas une grandeur. Dis plutôt ce que l'on mesure ou ce que l'on compte.` });
  const unite = t => ({ t, p: `« ${maj(t)} », c'est une unité. Précise de quoi on parle : qu'est-ce qui se mesure avec cette unité ?` });
  const table = (taux, xs) => xs.map(x => [x, net(x * taux)]), oui = (tauxs, xs, q) => tauxs.flatMap(t => xs.map(x => [table(t, x), q]));

  // x, y : les deux grandeurs. ecrit : la valeur avec son unité ; court : le nom dans « prix ÷ nombre de donuts »
  // sujet + accord + a : « la taille / proportionnelle / à l'âge du monstre »
  // rate : ce que l'on voit quand l'élève tamponne à tort « proportionnelles » ; morale : l'explication, une fois la commande finie
  const TYPES = {
    taille: {
      titre: 'Une chaise pour plus tard', image: null, mots: ['grandeur'],
      x: { ecrit: n => n + NB + 'ans', grandeur: 'l\'âge du monstre (en années)', court: 'l\'âge' }, y: { ecrit: v => nombre(v) + NB + 'cm', grandeur: 'la taille du monstre (en\u00a0cm)', court: 'la taille' },
      sujet: 'la taille', accord: 'proportionnelle', a: 'à l\'âge du monstre',
      recit: (x, y, l) => `Ce monstre réserve une chaise pour ses <b>${x(l.q)}</b>. On l'a mesuré : <b>${y(l.s[0][1])}</b> à ${x(l.s[0][0])}, <b>${y(l.s[1][1])}</b> à ${x(l.s[1][0])}, <b>${y(l.s[2][1])}</b> à ${x(l.s[2][0])}.`,
      question: x => `Quelle sera sa taille à <b>${x}</b> ?`,
      fausses: [[chose('le monstre'), unite('les centimètres')], [absent('la masse du monstre (en\u00a0kg)', 'La commande'), absent('le prix de la chaise (en\u00a0€)', 'La commande')]],
      cas: { non: [[[[2, 60], [5, 100], [10, 150]], 20], [[[2, 50], [4, 80], [8, 120]], 20], [[[2, 70], [4, 100], [10, 160]], 20]], oui: [] },
      rate: v => ({ cri: 'Aïe ! Ma tête !', texte: `Avec la proportionnalité, il mesurerait <b>${nombre(v / 100)}${NB}m</b> à 20 ans. As-tu déjà vu quelqu'un grandir comme ça ?` }),
      morale: () => 'On grandit vite quand on est petit, puis de moins en moins vite. Doubler l\'âge ne double pas la taille.',
      reponse: (l, v) => ({ phrase: ['Donc, avec ces mesures, ', '.'], bonne: 'on ne peut pas calculer sa taille à 20 ans', fausses: [{ t: `il mesurera ${nombre(v / 100)} m à 20 ans`, p: 'Ce calcul marcherait si la taille était proportionnelle à l\'âge. Relis ta conclusion.' }, { t: `il mesurera ${nombre(l.s[2][1] / 50)} m à 20 ans`, p: 'Tu as doublé sa taille à 10 ans ? Relis ta conclusion : a-t-on le droit de faire ça ?' }] })
    },
    affiche: {
      titre: 'Des donuts à emporter', image: 'plat-donuts', mots: ['grandeur', 'prix'],
      x: { ecrit: n => n + NB + 'donut' + s(n), grandeur: 'le nombre de donuts', court: 'le nombre de donuts' }, y: { ecrit: euros, grandeur: 'le prix (en\u00a0€)', court: 'le prix' },
      sujet: 'le prix', accord: 'proportionnel', a: 'au nombre de donuts',
      recit: (x, y, l) => `Ce client a recopié l'affiche du pâtissier. Un sachet de <b>${x(l.s[0][0])}</b> coûte <b>${y(l.s[0][1])}</b>, un sachet de <b>${l.s[1][0]}</b> coûte <b>${y(l.s[1][1])}</b> et un sachet de <b>${l.s[2][0]}</b> coûte <b>${y(l.s[2][1])}</b>.`,
      question: x => `Quel serait le prix d'un sachet de <b>${x}</b> ?`,
      fausses: [[chose('les donuts'), unite('les euros')], [absent('la masse d\'un donut (en\u00a0g)', 'L\'affiche'), absent('l\'âge du pâtissier (en\u00a0années)', 'L\'affiche')]],
      cas: { non: [[[[2, 3], [5, 7.5], [10, 12]], 20], [[[2, 5], [4, 10], [10, 20]], 20], [[[4, 6], [5, 7.5], [10, 13]], 12], [[[2, 4], [4, 7], [5, 8]], 12]], oui: oui([1.5, 2.5, 1.2], [[2, 5, 10], [4, 5, 10], [2, 4, 10]], 8) },
      rate: v => ({ cri: 'Ce n\'est pas mon prix !', texte: `Tu annonces <b>${euros(v)}</b>, mais le pâtissier n'est pas d'accord.` }),
      morale: () => 'Plus le sachet est grand, moins chaque donut coûte cher : le pâtissier baisse son prix pour ceux qui en prennent beaucoup.',
      pourquoi: k => `Chaque donut coûte toujours le même prix, ${euros(k)}. Il n'y avait aucun piège.`,
      reponse: (l, v) => l.prop ? { phrase: ['Donc, un sachet de ', ' coûte ', '.'] } : { phrase: ['Donc, avec cette affiche, ', '.'], bonne: 'on ne peut pas calculer le prix du sachet', fausses: [{ t: `le sachet coûte ${euros(v)}`, p: 'Ce calcul marcherait si le prix était proportionnel au nombre de donuts. Relis ta conclusion.' }, { t: `le sachet coûte ${euros(l.s[2][1])}`, p: `${euros(l.s[2][1])}, c'est le prix d'un sachet de ${l.s[2][0]} donuts.` }] }
    },
    cuisson: {
      titre: 'Des citrouilles bien cuites', image: 'plat-cuisson', mots: ['grandeur', 'duree'],
      x: { ecrit: n => n + NB + 'citrouille' + s(n), grandeur: 'le nombre de citrouilles', court: 'le nombre de citrouilles' }, y: { ecrit: v => nombre(v) + NB + 'min', grandeur: 'la durée de cuisson (en\u00a0min)', court: 'la durée' },
      sujet: 'la durée de cuisson', accord: 'proportionnelle', a: 'au nombre de citrouilles',
      recit: (x, y, l) => `Ma marmite géante cuit toutes les citrouilles en même temps. J'ai noté : ${l.s.map(([a, b]) => `<b>${x(a)}</b>, <b>${y(b)}</b>`).join(' ; ')}.`,
      question: x => `Combien de temps faut-il pour cuire <b>${x}</b> ?`,
      fausses: [[chose('les citrouilles'), unite('les minutes')], [absent('la masse d\'une citrouille (en\u00a0kg)', 'Le papier'), absent('la température (en\u00a0°C)', 'Le papier')]],
      cas: { non: [[[[1, 60], [2, 60], [5, 60]], 10], [[[2, 40], [4, 40], [5, 40]], 10], [[[1, 30], [2, 30], [5, 30]], 10]], oui: [] },
      rate: v => ({ cri: 'C\'est tout brûlé !', texte: `Tu as laissé la marmite sur le feu pendant <b>${nombre(v)}${NB}min</b> !` }),
      morale: l => `Toutes les citrouilles cuisent en même temps : ${l.s[0][0]} ou ${l.q}, c'est aussi long. On a pu répondre, mais sans la proportionnalité.`,
      reponse: (l, v) => ({ phrase: [`Donc, pour ${l.q}${NB}citrouilles, il faut `, '.'], bonne: l.s[0][1] + NB + 'min', fausses: [{ t: nombre(v) + NB + 'min', p: 'Ce calcul marcherait si la durée était proportionnelle au nombre de citrouilles. Relis ta conclusion, puis les trois situations.' }, { t: l.s[0][1] * 2 + NB + 'min', p: 'Regarde les trois situations : quand j\'ajoute des citrouilles, est-ce que la durée change ?' }, { t: l.q + NB + 'min', p: `${l.q}, c'est le nombre de citrouilles. On cherche une durée.` }] })
    },
    frais: {
      titre: 'De la soupe livrée à la maison', image: 'plat-soupe', mots: ['grandeur', 'prix'],
      x: { ecrit: n => n + NB + 'bol' + s(n), grandeur: 'le nombre de bols de soupe', court: 'le nombre de bols' }, y: { ecrit: euros, grandeur: 'le prix (en\u00a0€)', court: 'le prix' },
      sujet: 'le prix', accord: 'proportionnel', a: 'au nombre de bols',
      recit: (x, y, l) => `La livraison coûte <b>${l.fixe}${NB}€</b>, une seule fois. En plus, chaque bol de soupe coûte <b>${l.bol}${NB}€</b>. J'ai donc fait payer : ${l.s.map(([a, b]) => `<b>${y(b)}</b> pour <b>${x(a)}</b>`).join(', ')}.`,
      question: x => `Quel est le prix de <b>${x}</b>, avec la livraison ?`,
      fausses: [[chose('la soupe'), unite('les euros')], [absent('la distance jusqu\'à la maison (en\u00a0km)', 'Le papier'), absent('le volume d\'un bol (en\u00a0cL)', 'Le papier')]],
      cas: { non: [[[[1, 5], [2, 7], [5, 13]], 10, 3, 2], [[[1, 7], [2, 10], [4, 16]], 10, 4, 3], [[[1, 6], [2, 8], [4, 12]], 10, 4, 2]], oui: [] },
      rate: v => ({ cri: 'C\'est beaucoup trop cher !', texte: `Tu lui demandes <b>${euros(v)}</b>. Il a payé la livraison plusieurs fois !` }),
      morale: l => `Les ${l.fixe}${NB}€ de livraison se paient une seule fois, et c'est ce qui casse la proportionnalité. On a pu répondre, mais autrement : ${l.fixe} + ${l.q} × ${l.bol} = ${l.fixe + l.q * l.bol}.`,
      reponse: (l, v) => ({ phrase: [`Donc, ${l.q}${NB}bols de soupe livrés coûtent `, '.'], bonne: euros(l.fixe + l.q * l.bol), fausses: [{ t: euros(v), p: 'Avec ce prix, on paie la livraison pour chaque bol. Combien de fois faut-il la payer ?' }, { t: euros(l.q * l.bol), p: 'C\'est le prix des bols tout seuls. Et la livraison ?' }, { t: euros(l.s[2][1]), p: `C'est le prix pour ${l.s[2][0]} bols. Relis la question.` }] })
    },
    tonneau: {
      titre: 'Le tonneau de jus de betterave', image: 'plat-betterave', mots: ['grandeur', 'duree', 'volume'],
      x: { ecrit: n => n + NB + 'min', grandeur: 'la durée (en\u00a0min)', court: 'la durée' }, y: { ecrit: v => nombre(v) + NB + 'L', grandeur: 'le volume de jus (en\u00a0L)', court: 'le volume' },
      sujet: 'le volume de jus', accord: 'proportionnel', a: 'à la durée',
      recit: (x, y, l) => `J'ouvre le robinet d'un tonneau et je mesure ce qui a coulé : <b>${y(l.s[0][1])}</b> en <b>${x(l.s[0][0])}</b>, <b>${y(l.s[1][1])}</b> en <b>${x(l.s[1][0])}</b>, <b>${y(l.s[2][1])}</b> en <b>${x(l.s[2][0])}</b>.`,
      question: x => `Quel volume de jus aura coulé en <b>${x}</b> ?`,
      fausses: [[chose('le tonneau'), unite('les litres')], [absent('la masse du tonneau (en\u00a0kg)', 'Le papier'), absent('le prix du jus (en\u00a0€)', 'Le papier')]],
      cas: { non: [[[[2, 24], [5, 50], [10, 80]], 12], [[[2, 9], [4, 18], [10, 40]], 12], [[[2, 16], [4, 30], [10, 60]], 12]], oui: oui([4.5, 1.5, 3.5], [[2, 5, 10], [4, 5, 10], [2, 4, 10]], 12) },
      rate: v => ({ cri: 'Ma cruche n\'est pas pleine !', texte: `Tu lui as promis <b>${nombre(v)}${NB}L</b>, mais il en a coulé moins que ça.` }),
      morale: () => 'Au début, le tonneau est plein et le jus coule fort. Ensuite, il coule de moins en moins vite.',
      pourquoi: k => `Le jus coule toujours aussi vite : ${nombre(k)}${NB}L chaque minute. Il n'y avait aucun piège.`,
      reponse: (l, v) => l.prop ? { phrase: ['Donc, en ', ', il coule ', ' de jus.'] } : { phrase: ['Donc, avec ces mesures, ', '.'], bonne: 'on ne peut pas calculer le volume de jus', fausses: [{ t: `il coulera ${nombre(v)} L de jus`, p: 'Ce calcul marcherait si le volume était proportionnel à la durée. Relis ta conclusion.' }, { t: `il coulera ${nombre(l.s[2][1])} L de jus`, p: `${nombre(l.s[2][1])} L, c'est pour ${l.s[2][0]} min.` }] }
    }
  };
  // L'ordre du service. Les commandes 2 et 4 sont proportionnelles, ou pas : au moins une des deux l'est.
  C.SERVICES.push({ nom: 'Les commandes piégées', commandes: [{ piege: ['taille'] }, { piege: ['affiche'] }, { piege: ['cuisson', 'frais'] }, { piege: ['tonneau'] }] });
  const PIEGES = C.SERVICES.length - 1, avant = C.tirer, lieuAvant = C.lieu;
  C.tirer = (service, rang, graine) => {
    if (service !== PIEGES) return avant(service, rang, graine);
    const h = C.alea(graine * 37 + rang * 113 + 11), un = l => l[Math.floor(h() * l.length)], sort = Math.floor(C.alea(graine * 17 + 3)() * 3); h();
    const type = un(C.SERVICES[service].commandes[rang].piege), prop = rang === 1 ? sort !== 0 : rang === 3 ? sort !== 1 : false, [s3, q, fixe, bol] = un(TYPES[type].cas[prop ? 'oui' : 'non']);
    return { service, rang, piege: type, prop, s: s3, q, fixe, bol };
  };
  C.lieu = cmd => cmd.piege ? 'reserve' : lieuAvant(cmd);

  const T = c => TYPES[c.piege], quotient = ([x, y]) => net(y / x), ecritY = (c, v) => T(c).y.ecrit(v), brutY = (c, v) => ecritY(c, v).split(NB)[0];
  const coefficient = c => quotient(c.s[0]), naif = c => net(coefficient(c) * c.q);   // naif : ce que donnerait la proportionnalité
  const etape1 = c => `Les deux grandeurs sont ${T(c).x.grandeur} et ${T(c).y.grandeur}.`;
  const nomQuotient = c => `${T(c).y.court.replace(/^(la |le |l')/, '')} ÷ ${T(c).x.court.replace(/^(la |le |l')/, '')}`;
  const conclusion = c => `Les quotients ${c.prop ? 'sont tous égaux' : 'ne sont pas tous égaux'}, donc ${T(c).sujet} ${c.prop ? 'est' : 'n\'est pas'} ${T(c).accord} ${T(c).a}.`;
  const phraseConclusion = c => ['Les quotients ', { g: 'e' }, `, donc ${T(c).sujet} `, { g: 'p' }, ` ${T(c).a}.`];
  const melanger = C.melanger;
  function etiquettesGrandeurs(c, h) { const [a, b] = T(c).fausses; return melanger([{ t: T(c).x.grandeur, ok: true }, { t: T(c).y.grandeur, ok: true }, a[Math.floor(h() * a.length)], b[Math.floor(h() * b.length)]], h); }
  function etiquettesOrdre(c, h) { const [x, y] = c.s[0]; return melanger([{ t: T(c).y.court, g: 'y', ok: true }, { t: T(c).x.court, g: 'x', ok: true }], h).map(e => ({ ...e, ailleurs: `Dans cet ordre, on calculerait ${x} ÷ ${y} : ça ne tombe pas juste ! Essaie dans l'autre sens.` })); }
  function etiquettesConclusion(c, h) {
    const q = c.s.map(quotient), deux = new Set(q).size === 2, ad = T(c).accord, l = q.map(nombre).join(' ; ');
    return melanger([
      { t: 'sont tous égaux', g: 'e', ok: c.prop, p: deux ? `Deux quotients sont égaux, oui. Mais les trois ? ${l}.` : `Relis tes trois quotients : ${l}.` },
      { t: 'ne sont pas tous égaux', g: 'e', ok: !c.prop, p: `Relis tes trois quotients : ${l}.` },
      { t: `est ${ad}`, g: 'p', ok: c.prop, p: 'Il faudrait que tous les quotients soient égaux.' },
      { t: `n'est pas ${ad}`, g: 'p', ok: !c.prop, p: 'Quand tous les quotients sont égaux, que peut-on dire des deux grandeurs ?' }
    ], h).map(e => ({ ...e, ailleurs: e.g === 'e' ? 'Cette étiquette parle des quotients : elle va dans l\'autre case.' : 'Cette étiquette, c\'est la conclusion : elle va dans l\'autre case.' }));
  }
  // Le calcul quand c'est proportionnel : question × quotient commun, dans l'ordre que l'on veut
  function etiquettesCalcul(c, h) {
    const k = coefficient(c), [x, y] = c.s[2]; return melanger([{ t: nombre(c.q), ok: true }, { t: nombre(k), ok: true }, { t: brutY(c, y), p: `${ecritY(c, y)}, c'est pour ${T(c).x.ecrit(x)}. Sers-toi plutôt du nombre que tu as trouvé trois fois.` }, { t: nombre(x), p: `On ne cherche pas pour ${T(c).x.ecrit(x)}. Relis la question.` }], h);
  }
  function etiquettesMethode(c, h) {
    const t = T(c), k = nombre(coefficient(c)), un = t.x.ecrit(1);
    return melanger([
      { cle: 'coefficient', t: 'le coefficient de proportionnalité', ok: true }, { cle: 'unite', t: 'le passage à l\'unité', ok: true },
      { cle: 'linearite', t: 'la linéarité', p: `Avec la linéarité, on passe d'une situation connue à une autre. Toi, tu as multiplié par ${k}. D'où vient ce nombre ?` },
      { cle: 'croix', t: 'le produit en croix', p: 'Le produit en croix se fait dans un tableau : on multiplie en diagonale, puis on divise. Est-ce que tu as fait cela ?' }
    ].map(e => ({ ...e, g: 'm', mot: e.cle, un })), h);
  }
  // Étape 3, dans la rédaction de la leçon. Sans méthode : le calcul seul
  function lignesCalcul(c, v, methode) {
    const t = T(c), [x, y] = c.s[0], k = coefficient(c), r = ecritY(c, v);
    if (methode === 'unite') return [`On cherche ${t.y.court} pour ${t.x.ecrit(1)}, puis pour ${t.x.ecrit(c.q)}.`, `Pour ${t.x.ecrit(1)}${NB}: ${brutY(c, y)} ÷ ${x} = ${ecritY(c, k)}`, `Pour ${t.x.ecrit(c.q)}${NB}: ${brutY(c, k)} × ${c.q} = ${r}`];
    if (methode === 'coefficient') return [`On multiplie ${t.x.court} par le coefficient.`, `Coefficient${NB}: ${brutY(c, y)} ÷ ${x} = ${nombre(k)}`, `${c.q} × ${nombre(k)} = ${r}`];
    return [`${c.q} × ${nombre(k)} = ${r}`];
  }
  const reponse = c => T(c).reponse(c, naif(c));
  function etiquettesReponse(c, h) {
    const r = reponse(c), v = naif(c), [x, y] = c.s[2];
    if (!c.prop) return melanger([{ t: r.bonne, ok: true }, ...r.fausses], h);
    return melanger([{ t: T(c).x.ecrit(c.q), g: 'n', ok: true }, { t: ecritY(c, v), g: 'q', ok: true }, { t: T(c).x.ecrit(x), g: 'n', p: `${T(c).x.ecrit(x)}, c'est ce que l'on connaissait déjà. Relis la question.` }, { t: ecritY(c, y), g: 'q', p: `${ecritY(c, y)}, c'est pour ${T(c).x.ecrit(x)}. Relis la question.` }], h)
      .map(e => ({ ...e, ailleurs: 'Relis la phrase : cette étiquette va dans l\'autre case.' }));
  }
  const trousReponse = c => { const [a, b, d] = reponse(c).phrase; return c.prop ? [a, { g: 'n' }, b, { g: 'q' }, d] : [a, {}, b]; };
  const phraseReponse = c => { const r = reponse(c), [a, b, d] = r.phrase; return c.prop ? a + T(c).x.ecrit(c.q) + b + ecritY(c, naif(c)) + d : a + r.bonne + b; };
  // Une erreur dans un quotient, puis dans le dernier calcul : l'aide se précise
  function diagnosticQuotient(c, i, v, essai) {
    const [x, y] = c.s[i], b = brutY(c, y);
    if (essai >= 3) return `Regarde : ${b} ÷ ${x} = ${nombre(quotient(c.s[i]))}. Écris-le sur l'ardoise.`;
    if (essai === 1 && v !== null) {
      if (egal(v, net(y * x))) return `Tu as multiplié. Un quotient, c'est le résultat d'une division : ${b} ÷ ${x}.`;
      if (egal(v, net(y - x))) return `Tu as soustrait. Un quotient, c'est le résultat d'une division : ${b} ÷ ${x}.`;
    }
    return `Pour vérifier une division, on multiplie : ${x} × ${v === null ? '…' : nombre(v)} donne-t-il ${b} ?`;
  }
  function diagnosticCalcul(c, v, essai) {
    const k = coefficient(c), j = naif(c), [x, y] = c.s[2];
    if (essai >= 3) return `Regarde : ${c.q} × ${nombre(k)} = ${brutY(c, j)}. Écris-le sur l'ardoise.`;
    if (essai === 2) return `Pose ${c.q} × ${nombre(k)} sur ton brouillon, puis place bien la virgule.`;
    return c.q > x && v < y || c.q < x && v > y ? `Pour ${T(c).x.ecrit(x)}, on a déjà ${ecritY(c, y)}. Ta réponse pour ${T(c).x.ecrit(c.q)} est-elle possible ?` : `Reprends ton calcul : ${c.q} × ${nombre(k)}.`;
  }
  const morale = c => c.prop ? T(c).pourquoi(coefficient(c)) : T(c).morale(c);
  C.pieges = { TYPES, PIEGES, type: T, quotient, coefficient, naif, ecritY, brutY, etape1, nomQuotient, conclusion, phraseConclusion, etiquettesGrandeurs, etiquettesOrdre, etiquettesConclusion, etiquettesCalcul, etiquettesMethode, lignesCalcul, etiquettesReponse, trousReponse, phraseReponse, diagnosticQuotient, diagnosticCalcul, morale,
    titre: c => T(c).titre, recit: c => T(c).recit(T(c).x.ecrit, v => ecritY(c, v), c).replace(/ ([:;?!])/g, NB + '$1'), question: c => T(c).question(T(c).x.ecrit(c.q)).replace(/ \?/g, NB + '?'), rate: c => T(c).rate(naif(c)) };
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof self !== 'undefined' ? self : this);
