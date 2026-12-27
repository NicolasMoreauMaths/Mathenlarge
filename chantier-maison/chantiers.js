/* ═══ La maison de Basile — les 12 chantiers (énoncés, réponses, erreurs reconnues, rédaction) ═══
   Trois jeux de mesures (PLANS) : la maison a toujours la même forme, seuls les nombres changent.
   Les réponses sont calculées ici, jamais recopiées à la main. Contrôle : node chantier-maison/tests/calculs.cjs */
(function (racine) {
'use strict';
const PLANS = [
 { L:8,  P:6,   TL:16, TP:12, diag:9.8,  H:2.5, M:2.4, ME:1,   EE:2.6, pan:1.6, AB:4.7, G:2.8, av:[1,.8,1.3],   t1:3,   t2:3.6, F:5.3, po:2.5, dx:7 },
 { L:10, P:7.5, TL:20, TP:15, diag:12.7, H:2.9, M:2.4, ME:.7,  EE:2.5, pan:1.8, AB:5.9, G:3.2, av:[1.2,.5,1.3], t1:3.5, t2:4,   F:6.3, po:2.7, dx:8.5 },
 { L:12, P:9,   TL:24, TP:18, diag:14.9, H:3.3, M:2.1, ME:1.5, EE:2.6, pan:2,   AB:7,   G:3.6, av:[1.2,.9,1.5], t1:3.2, t2:4.5, F:7.2, po:3,   dx:10 },
];
const r = (x, d = 2) => Math.round((x + 1e-9) * 10 ** d) / 10 ** d;
const net = x => r(x, 6);
const fr = x => { const [e, d] = String(net(x)).split('.'); return e.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? ',' + d : ''); };
const eu = x => { const s = net(x) % 1 ? r(x).toFixed(2) : String(net(x)); const [e, d] = s.split('.'); return e.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? ',' + d : ''); };
const c2 = x => net(x * x);
const car = s => `${s}<sup>2</sup>`;
const rac = s => `<span class="rac">√<span>${s}</span></span>`;
const L = (...l) => l.map(x => `<div class="l">${x}</div>`).join('');
const TAG = (t, h) => `<div class="et"><b>${t}${/^Étape/.test(t) ? '' : ' :'}</b><div>${h}</div></div>`;   // rédaction des leçons : « On a : / Or : / Donc : », « Étape 1 »…

const exacte = (n, s, v, u) => `${n} a pour valeur exacte ${rac(fr(s))} ${u}, soit environ ${fr(v)} ${u} au centimètre. `;

/* ─── fabriques de questions ─── */
// choix : options [html, vrai ?, explication si on se trompe]
const choix = (q, opts, o = {}) => ({ t:'choix', q, opts, ...o });
// nombres : champs [étiquette, valeur, unité, [[valeur fausse, explication]…]]
const num = (q, champs, o = {}) => ({ t:'num', q, champs, ...o });
/* La rédaction, que Basile a oubliée : l'élève place des étiquettes.
   places : [bonne étiquette, groupe] (dans un même groupe, l'ordre est libre) ; intrus : [étiquette, explication] ; modele : texte avec {{0}}, {{1}}… ; bloc : étiquettes = lignes entières */
const placer = (q, modele, places, intrus, o = {}) => ({ t:'place', q, modele, places:places.map((p, i) => Array.isArray(p) ? p : [p, 's' + i]), intrus, ...o });
const LIGNES = (a, b, c) => { let n = 0; const z = (t, k) => `<div class="zone-r"><b>${t} :</b>${Array.from({ length:k }, () => `{{${n++}}}`).join('')}</div>`; return z('On a', a) + z('Or', b) + z('Donc', c); };
const maj = t => t.replace(/^./, x => x.toUpperCase());
const RECI = `La réciproque sert à montrer qu'un triangle est rectangle. Ici, on le sait déjà : on calcule une longueur.`;
function redigePyth(R, o) {   // R : morceaux de la rédaction ; o.red : 'trous', 'trous2', 'ordre', 'intrus', 'erreur'
  const { X, S, Y, hyp, cherche, autre, donnees, eq, calc, fin, ex } = R, cor = TAG('On a', `le triangle ${X}${S}${Y} est rectangle en ${S}.<br>${donnees}`) + TAG('Or', `d'après le théorème de Pythagore :` + L(eq) + calc) + TAG('Donc', fin);
  const th = 'le théorème de Pythagore', re = 'la réciproque du théorème de Pythagore', P = { cor, propre:true };
  if (o.red === 'trous') return [placer(o.redQ, `<div class="et">{{0}} : le triangle ${X}${S}${Y} est {{1}}.<br>${donnees.replace(`: [${hyp}]`, ': {{2}}')}</div><div class="et">{{3}} : d'après {{4}} :${L(eq)}${calc}</div><div class="et">{{5}} : ${fin}</div>`,
    ['On a', `rectangle en ${S}`, `[${hyp}]`, 'Or', th, 'Donc'], [[re, RECI], [`rectangle en ${X}`, `Regarde le petit carré vert sur le schéma : il montre où se trouve l'angle droit.`]], { ...P, piste:`Une rédaction a trois parties : ce qu'on sait, la propriété qu'on utilise, puis la conclusion.` })];
  if (o.red === 'trous2') return [placer(o.redQ, `<div class="et"><b>On a :</b> le triangle ${X}${S}${Y} est {{0}}.<br>${donnees.replace(`: [${hyp}]`, ': {{1}}')}</div><div class="et"><b>Or :</b> d'après {{2}} :${L(eq)}${calc.replace(`${cherche} est une longueur`, '{{3}}')}</div><div class="et"><b>Donc :</b> ${fin.replace('valeur exacte', '{{4}}').replace(/environ/, '{{5}}')}</div>`,
    [`rectangle en ${S}`, `[${hyp}]`, th, `${cherche} est une longueur`, 'valeur exacte', 'environ'], [['la contraposée du théorème de Pythagore', `La contraposée sert à montrer qu'un triangle n'est pas rectangle. Ici, on calcule une longueur.`], [`[${autre}]`, `L'hypoténuse est en face de l'angle droit.`]], { ...P, piste:`Le nombre écrit avec la racine carrée est-il arrondi ? Et celui de la fin ?` })];
  if (o.red === 'erreur') return [
    choix(o.redQ, [
      [`<b>On a :</b> le triangle ${X}${S}${Y} est rectangle en ${S}.`, false, `Cette ligne est juste : c'est ce qu'on sait au départ.`],
      [donnees, false, `Ces données sont justes : vérifie avec le schéma.`],
      [`<b>Or :</b> d'après la réciproque du théorème de Pythagore :${L(eq)}`, true],
      [calc, false, `Les calculs sont justes : ce sont les tiens !`],
      [`<b>Donc :</b> ${fin}`, false, `La conclusion est juste, avec la valeur exacte et l'arrondi.`]], { ordre:false, brouillon:true, piste:`Vérifie chaque ligne : les données, la propriété citée, les calculs, la conclusion.`, cor:L(`La ligne « Or » est à corriger.`) }),
    choix(`Bien vu, c'est la ligne « Or ». Que fallait-il écrire ?`, [[`D'après le théorème de Pythagore`, true], [`D'après la contraposée du théorème de Pythagore`, false, `La contraposée sert à montrer qu'un triangle n'est pas rectangle.`], [`On voit sur le schéma que`, false, `Le schéma aide à comprendre, mais il ne prouve rien. Il faut citer une propriété.`]], P)];
  const c = [[`Le triangle ${X}${S}${Y} est rectangle en ${S}.`, 'a'], [donnees, 'a'], [`D'après le théorème de Pythagore :${L(eq)}`, 'b'], [calc, 'c'], [maj(fin), 'd']];
  return [placer(o.redQ, LIGNES(2, 2, 1), c, o.red === 'intrus' ? [[`D'après la réciproque du théorème de Pythagore :${L(eq)}`, RECI], [`On voit sur le schéma que ${cherche} est le plus long.`, `Regarder le schéma ne prouve rien : on s'appuie sur des données et sur une propriété.`]] : [], { ...P, bloc:true, piste:`« On a » : ce qu'on sait. « Or » : la propriété et les calculs. « Donc » : la réponse à la question.` })];
}
// tableau de proportionnalité : a → b donc c → ?
const tab = (q, l1, l2, a, b, c, u, o = {}) => {
  const v = net(c / a * b), k = net(c / a), f = o.f || fr;
  return { t:'tab', q, l1, l2, a, b, c, f, champs:[['', v, u, [
      [net(b + c - a), `Tu as ajouté le même nombre en haut et en bas. Dans un tableau de proportionnalité, on <b>multiplie</b> par le même nombre.`],
      [net(c * a / b), `Tu as échangé les deux lignes du tableau. Relis ce que représente chaque ligne.`],
      [net(c * b), `Attention : ${fr(b)} correspond à ${fr(a)}, pas à 1.`]]]],
    piste: o.piste || `Pour passer de la première colonne à la deuxième, par quel nombre multiplie-t-on ? Une division te le dira.`,
    // les quatre étapes de la leçon de proportionnalité (4eme_ch2_lecon1), avec la linéarité
    cor: TAG('Étape 1', `Les deux grandeurs proportionnelles sont ${o.gr}.`) + TAG('Étape 2', `On utilise la linéarité.`) + TAG('Étape 3', L(`${fr(c)} ÷ ${fr(a)} = ${fr(k)} : on multiplie par ${fr(k)}.`, `${f(b)} × ${fr(k)} = ${f(v)}`)) + TAG('Étape 4', `Donc, ${o.donc(f(v)).replace(/^./, x => x.toLowerCase())}`) };
};
// calcul d'une longueur dans le triangle rectangle en R, d'hypoténuse [XY] ; ch = 'hyp' ou le sommet du côté de l'angle droit cherché
function pythagore(o) {
  const [X, R, Y] = o.tri, hyp = o.noms?.hyp || X + Y, k1 = o.noms?.k1 || R + X, k2 = o.noms?.k2 || R + Y, u = o.u || 'm';
  const q = [];
  const bonne = `${car(hyp)} = ${car(k1)} + ${car(k2)}`, cherche = o.ch === 'hyp' ? hyp : k1;
  const donnees = `${o.ch === 'hyp' ? `${k1} = ${fr(o.a)} ${u} ; ${k2} = ${fr(o.b)} ${u}` : `${hyp} = ${fr(o.h)} ${u} ; ${k2} = ${fr(o.b)} ${u}`} ; Hypoténuse : [${hyp}]<br>On cherche : ${cherche}`;
  const redige = (calc, fin) => q.push(...redigePyth({ X, S:R, Y, hyp, cherche, autre:k2, donnees, eq:bonne, calc, fin }, o));
  q.push(choix(o.q1 || `Le triangle ${X}${R}${Y} est rectangle en ${R}. Quelle égalité peux-tu écrire ?`, [
    [bonne, true],
    [`${car(k1)} = ${car(hyp)} + ${car(k2)}`, false, `[${k1}] touche l'angle droit : ce n'est pas l'hypoténuse. Le carré qui est seul doit être celui de l'hypoténuse.`],
    [`${hyp} = ${k1} + ${k2}`, false, `Il manque les carrés : le théorème parle des <b>carrés</b> des longueurs.`],
  ], { piste:`Repère l'angle droit sur le schéma. Quel côté est en face de lui ?`,
       cor: L(bonne), brouillon:true }));
  if (o.ch === 'hyp') {
    const a = o.a, b = o.b, s = net(c2(a) + c2(b)), e = Math.sqrt(s), v = r(e), ex = Math.abs(v - e) < 1e-9;
    q.push(num(o.q2, [[hyp + ' =', v, u, [
        [net(a + b), `Tu as additionné les longueurs. En ligne droite, le trajet est plus court que par les deux côtés : ce sont les <b>carrés</b> qu'on additionne.`],
        [s, `Tu as trouvé ${car(hyp)}. Il reste une étape pour obtenir ${hyp}.`],
        [r(Math.sqrt(2 * a + 2 * b)), `Le carré d'un nombre, c'est ce nombre multiplié par lui-même, pas par 2.`],
        [r(Math.sqrt(Math.abs(c2(a) - c2(b)))), `Tu as soustrait les carrés. Ici on cherche l'hypoténuse, le plus long côté : ton résultat doit dépasser ${fr(Math.max(a, b))} ${u}.`]], e]],
      { piste:`L'hypoténuse est le côté cherché. Remplace les deux autres côtés par leurs longueurs, puis pense à la dernière étape : retrouver un nombre dont on connaît le carré.`,
        arr: ex ? '' : 'Arrondis au centimètre (deux chiffres après la virgule).', brouillon:true,
        cor: L(`${car(hyp)} = ${car(fr(a))} + ${car(fr(b))}`, `${car(hyp)} = ${fr(c2(a))} + ${fr(c2(b))}`, `${car(hyp)} = ${fr(s)}`, `${hyp} est une longueur, donc ${hyp} = ${rac(fr(s))} ${ex ? '=' : '≈'} ${fr(v)}.`) }));
    redige(L(`${car(hyp)} = ${car(fr(a))} + ${car(fr(b))}`, `${car(hyp)} = ${fr(c2(a))} + ${fr(c2(b))}`, `${car(hyp)} = ${fr(s)}`, `${hyp} est une longueur, donc ${hyp} = ${rac(fr(s))} ${ex ? '=' : '≈'} ${fr(v)}.`), (ex ? '' : exacte(hyp, s, v, u)) + o.donc(fr(v)));
  } else {
    // on cherche k1 ; h = hypoténuse, b = longueur de k2
    const h = o.h, b = o.b, s = net(c2(h) - c2(b)), e = Math.sqrt(s), v = r(e), ex = Math.abs(v - e) < 1e-9;
    q.push(num(o.q2, [[k1 + ' =', v, u, [
        [r(Math.sqrt(c2(h) + c2(b))), `Tu trouves plus long que l'hypoténuse [${hyp}] : c'est impossible. Relis l'égalité et demande-toi ce que tu cherches.`],
        [net(h - b), `Tu as soustrait les longueurs. L'égalité de Pythagore porte sur les <b>carrés</b> des longueurs.`],
        [s, `Tu as trouvé ${car(k1)}. Il reste une étape pour obtenir ${k1}.`]], e]],
      { piste:`Cette fois, tu connais l'hypoténuse. Remplace les longueurs connues dans l'égalité, puis isole le carré de ${k1}.`,
        arr: ex ? '' : 'Arrondis au centimètre (deux chiffres après la virgule).', brouillon:true,
        cor: L(`${car(fr(h))} = ${car(k1)} + ${car(fr(b))}`, `${fr(c2(h))} = ${car(k1)} + ${fr(c2(b))}`, `${car(k1)} = ${fr(c2(h))} − ${fr(c2(b))}`, `${car(k1)} = ${fr(s)}`, `${k1} est une longueur, donc ${k1} = ${rac(fr(s))} ${ex ? '=' : '≈'} ${fr(v)}.`) }));
    redige(L(`${car(fr(h))} = ${car(k1)} + ${car(fr(b))}`, `${fr(c2(h))} = ${car(k1)} + ${fr(c2(b))}`, `${car(k1)} = ${fr(c2(h))} − ${fr(c2(b))}`, `${car(k1)} = ${fr(s)}`, `${k1} est une longueur, donc ${k1} = ${rac(fr(s))} ${ex ? '=' : '≈'} ${fr(v)}.`), (ex ? '' : exacte(k1, s, v, u)) + o.donc(fr(v)));
  }
  return q;
}
// le triangle XRY est-il rectangle en R ? g = [XY] (plus long côté), a = [RX], b = [RY]
function verifier(o) {
  const [X, R, Y] = o.tri, hyp = o.noms?.hyp || X + Y, k1 = o.noms?.k1 || R + X, k2 = o.noms?.k2 || R + Y;
  const G = c2(o.g), A = c2(o.a), B = c2(o.b), D = net(A + B), oui = G === D, s = oui ? '=' : '≠';
  const dbl = (x) => [[net(2 * x), `Le carré de ${fr(x)}, c'est ${fr(x)} multiplié par lui-même, pas par 2.`]];
  const q = [
    choix(o.q || `Touche le <b>plus long côté</b> du triangle, sur le schéma ou ci-dessous.`, [
      [`[${hyp}]`, true], [`[${k1}]`, false, `Compare les trois longueurs du schéma : [${k1}] n'est pas la plus grande.`], [`[${k2}]`, false, `Compare les trois longueurs du schéma : [${k2}] n'est pas la plus grande.`]],
      { cotes:[hyp, k1, k2], brouillon:true, cor: L(`Plus long côté : [${hyp}]`) }),
    num(`<b>Gauche</b> : calcule le carré du plus long côté.`, [[car(hyp) + ' =', G, '', dbl(o.g)]], { brouillon:true, cor: L(`<i>Gauche</i> ${car(hyp)} = ${car(fr(o.g))}`, `<span class="al">= ${fr(G)}</span>`) }),
    num(`<b>Droite</b> : calcule la somme des carrés des deux autres côtés.`, [[car(k1) + ' =', A, '', dbl(o.a)], [car(k2) + ' =', B, '', dbl(o.b)], ['Somme =', D, '', [[c2(o.a + o.b), `Tu as pris le carré de la somme des longueurs. Il faut la somme des deux carrés.`]]]],
      { brouillon:true, cor: L(`<i>Droite</i> ${car(k1)} + ${car(k2)} = ${car(fr(o.a))} + ${car(fr(o.b))}`, `<span class="al">= ${fr(A)} + ${fr(B)}</span>`, `<span class="al">= ${fr(D)}</span>`) }),
    choix(o.q4, [
      [`${o.oui} : d'après la <b>réciproque</b> du théorème de Pythagore.`, oui, `Compare Gauche et Droite : sont-ils égaux ?`],
      [`${o.non} : d'après la <b>contraposée</b> du théorème de Pythagore.`, !oui, `Compare Gauche et Droite : sont-ils différents ?`],
      oui ? [`${o.non} : d'après la <b>réciproque</b> du théorème de Pythagore.`, false, `La réciproque sert à montrer qu'un triangle <b>est</b> rectangle.`]
          : [`${o.oui} : on le voit bien à l'œil.`, false, `L'œil se trompe de quelques centimètres sans s'en rendre compte. Seuls les calculs décident.`]],
      { ordre:false, piste:`Compare les deux nombres, Gauche et Droite. La réciproque montre qu'un triangle est rectangle ; la contraposée montre qu'il ne l'est pas.`, brouillon:true, cor: L(`${car(hyp)} ${s} ${car(k1)} + ${car(k2)}`, `Le triangle ${X}${R}${Y} ${oui ? 'est' : "n'est pas"} rectangle.`) }),
  ];
  // la rédaction
  const eqs = `${car(hyp)} ${s} ${car(k1)} + ${car(k2)}`, anti = `${car(hyp)} ${oui ? '≠' : '='} ${car(k1)} + ${car(k2)}`, tri = `le triangle ${X}${R}${Y}`, est = `est rectangle en ${R}`, pas = `n'est pas rectangle`;
  const nom = oui ? 'la réciproque' : 'la contraposée', autre = oui ? 'la contraposée' : 'la réciproque', phrase = oui ? o.finOui : o.finNon;
  const gau = L(`<i>Gauche</i> ${car(hyp)} = ${car(fr(o.g))}`, `<span class="al">= ${fr(G)}</span>`), dro = L(`<i>Droite</i> ${car(k1)} + ${car(k2)} = ${car(fr(o.a))} + ${car(fr(o.b))}`, `<span class="al">= ${fr(A)} + ${fr(B)}</span>`, `<span class="al">= ${fr(D)}</span>`);
  const P = { propre:true, cor: TAG('On a', `le plus long côté est [${hyp}].` + gau + dro) + TAG('Or', eqs) + TAG('Donc', `d'après ${nom} du théorème de Pythagore, ${tri} ${oui ? est : pas}. ${phrase}`) };
  const quoi = oui ? `Gauche et Droite sont égaux : quel théorème montre qu'un triangle est rectangle ?` : `Gauche et Droite sont différents : quel théorème montre qu'un triangle n'est pas rectangle ?`;
  if (o.red === 'trous') q.push(placer(o.redQ, `<div class="et">{{0}} : {{1}} est [${hyp}].${gau}${dro}</div><div class="et">{{2}} : ${car(hyp)} {{3}} ${car(k1)} + ${car(k2)}</div><div class="et">{{4}} : d'après {{5}} du théorème de Pythagore, ${tri} {{6}}. ${phrase}</div>`,
    ['On a', 'le plus long côté', 'Or', s, 'Donc', nom, oui ? est : pas], [[autre, quoi], [oui ? '≠' : '=', `Compare les deux résultats, Gauche et Droite.`], [oui ? pas : est, `Relis la ligne « Or » : que peut-on en conclure ?`]], { ...P, piste:`Une rédaction a trois parties : ce qu'on sait et ce qu'on calcule, la comparaison, puis la conclusion.` }));
  else q.push(placer(o.redQ, LIGNES(3, 1, 1), [[`Le plus long côté est [${hyp}].`, 'a'], [gau, 'a'], [dro, 'a'], eqs, `D'après ${nom} du théorème de Pythagore, ${tri} ${oui ? est : pas}. ${phrase}`],
    o.red === 'intrus' ? [[anti, `Compare les deux résultats, Gauche et Droite.`], [`D'après ${autre} du théorème de Pythagore, ${tri} ${oui ? est : pas}. ${phrase}`, quoi]] : [], { ...P, bloc:true, piste:`« On a » : le plus long côté et les calculs. « Or » : la comparaison. « Donc » : le théorème et la conclusion.` }));
  return q;
}
// nombre entier de paquets
const paquets = (tot, un, nom) => { const q = tot / un, v = Math.ceil(net(q)); return [v, net(q) === v ? [] : [
  [r(q, 1), `On ne peut pas acheter ${fr(r(q, 1))} ${nom} : il faut un nombre entier.`], [r(q), `Il faut un nombre entier de ${nom}.`], [net(q), `Il faut un nombre entier de ${nom}.`], [Math.floor(q), `Avec ${Math.floor(q)} ${nom}, il en manquerait un peu.`]]]; };

/* ─── vocabulaire du chantier : mot → définition ─── */
const MOTS = {
  'dalle':`Le sol en béton, bien plat, sur lequel la maison est construite.`,
  'équerre':`Un angle est « d'équerre » quand il est droit : il mesure 90°.`,
  'cordeaux':`Des ficelles tendues entre des piquets. Elles dessinent sur le sol la place exacte de la maison.`,
  'étai':`Une poutre posée en biais, qui tient un mur debout pendant les travaux.`,
  'écharpe':`Une planche posée en diagonale dans un mur en bois. Elle l'empêche de se pencher.`,
  'ferme':`Un grand triangle en bois qui porte le toit. Rien à voir avec les vaches !`,
  'gouttière':`Le petit canal au bord du toit, qui récupère l'eau de pluie.`,
  'pan':`Une des deux faces penchées du toit.`,
  'palette':`Un plateau en bois sur lequel on livre des matériaux par paquets.`,
  'pignon':`La partie triangulaire d'un mur, juste sous le toit.`,
  'auvent':`Un petit toit au-dessus d'une porte, pour attendre à l'abri de la pluie.`,
  'faîtage':`La ligne tout en haut du toit, là où les deux pans se rejoignent.`,
  'mètre cube':`Le volume d'un cube de 1 m de côté. On l'écrit m³.`,
};
const mot = (m, txt) => `<button type="button" class="mot" data-mot="${m}">${txt || m}</button>`;

/* ─── les 12 chantiers ─── */
function chantiers(i) {
  const p = PLANS[i], C = [];
  const m = x => fr(x) + ' m', E = (...o) => Object.assign({}, ...o);
  { // 1. Le terrain
    const per = net(2 * (p.TL + p.TP)), n = per / 3.5, d = Math.hypot(p.TL, p.TP);
    C.push({ nom:'Le terrain', piece:'La clôture', scene:['AB','BC','CD','DA','AC*'],
      histoire:`Bienvenue ! Inès et Karim m'ont confié la construction de leur maison. Ce terrain ABCD est un rectangle. On commence par poser une clôture tout autour.`,
      fin:`Terrain fermé, eau branchée. On peut creuser !`,
      fig:k => ({ pts:{A:[0,0],B:[p.TL,0],C:[p.TL,p.TP],D:[0,p.TP]}, seg:[['AB',m(p.TL)],['BC',m(p.TP)],['CD'],['DA'],...(k > 1 ? [['AC', k > 3 ? m(d) : '?', 'jaune']] : [])], droit:['B','D'], plein:['ABCD'] }),
      q:[ num(`Quelle longueur de clôture faut-il pour faire le tour complet du terrain ?`, [['Tour =', per, 'm', [[net(p.TL + p.TP), `Tu n'as compté que deux côtés. Un rectangle en a quatre.`], [net(p.TL * p.TP), `Tu as calculé l'aire (la place à l'intérieur). On cherche la longueur du tour.`]]]],
            { piste:`Imagine que tu marches le long de la clôture, en partant de A et en revenant à A. Quelle distance parcours-tu ?`, cor:TAG('Calcul', L(`2 × (${fr(p.TL)} + ${fr(p.TP)}) = ${fr(per)}`)) + TAG('Donc', `Il faut ${fr(per)} m de clôture.`) }),
          num(`La clôture est vendue en panneaux de 3,5 m. Combien de panneaux faut-il ?`, [['Panneaux :', n, '', [[net(per * 3.5), `Tu as multiplié. Demande-toi plutôt combien de fois 3,5 m tiennent dans le tour.`]]]],
            { piste:`Combien de panneaux mis bout à bout pour faire le tour ?`, cor:TAG('Calcul', L(`${fr(per)} ÷ 3,5 = ${fr(n)}`)) + TAG('Donc', `Il faut ${fr(n)} panneaux.`) }),
          ...pythagore({ tri:['A','B','C'], noms:{hyp:'AC',k1:'AB',k2:'BC'}, ch:'hyp', a:p.TL, b:p.TP, red:'trous', redQ:`Inès et Karim veulent une preuve écrite de nos calculs. Mais l'école, c'est loin pour moi : la rédaction de Pythagore, je ne m'en souviens plus qu'à moitié ! Complète mon carnet.`, q1:`Le robinet est en A. Je veux tendre un tuyau d'eau en ligne droite de A jusqu'à C. Quelle égalité est vraie dans le triangle ABC, rectangle en B ?`, q2:`Quelle longueur de tuyau faut-il de A à C ?`, donc:v => `Il faut ${v} m de tuyau.` }) ] });
  }
  { // 2. L'équerrage
    const bon = Math.hypot(p.L, p.P);
    C.push({ nom:"Les cordeaux", piece:'Le tracé de la maison', scene:['AB','BC','AC*'],
      histoire:`On trace la maison au sol avec des ${mot('cordeaux')}. L'angle en B doit être droit, sinon rien ne tombera juste plus tard ! J'ai mesuré les trois côtés du triangle ABC.`,
      fin:`J'ai déplacé le piquet C : la diagonale est bonne, l'angle est d'${mot('équerre')}. Les maçons peuvent venir.`,
      fig:k => ({ pts:{A:[0,0],B:[p.L,0],C:[p.L - (k > 5 ? 0 : p.L * .025),p.P],D:[-(k > 5 ? 0 : p.L * .025),p.P]}, sans:['D'], seg:[['AB',m(p.L)],['BC',m(p.P)],['AC', k > 5 ? m(bon) : k > 4 ? '?' : m(p.diag),'jaune'],['CD','', 'fin'],['DA','','fin']], droit:k > 5 ? ['B'] : [], doute:k < 5 ? ['B'] : [], plein:['ABC'] }),
      q:[ ...verifier({ tri:['A','B','C'], noms:{hyp:'AC',k1:'AB',k2:'BC'}, g:p.diag, a:p.L, b:p.P, red:'trous', redQ:`Là aussi, il faut l'écrire au propre. J'ai retrouvé un vieux modèle, mais il est plein de trous. Tu peux le compléter ?`, q4:`Alors, l'angle en B est-il droit ?`, oui:'Oui', non:'Non', finNon:`L'angle en B n'est pas droit : il faut déplacer le piquet C.` }),
          num(`Je vais déplacer le piquet C, sans changer AB ni BC. Quelle longueur la diagonale [AC] doit-elle avoir pour que l'angle en B soit droit ?`, [['AC =', bon, 'm', [[net(c2(bon)), `C'est le carré de la bonne longueur. Il reste une étape.`], [net(p.L + p.P), `Tu as additionné les longueurs : ce sont les carrés qu'il faut additionner.`], [p.diag, `C'est la longueur de tout à l'heure, celle qui ne convient pas.`]]]],
            { piste:`Tu as déjà fait presque tout le travail : à quoi le carré de AC doit-il être égal pour que le triangle soit rectangle ?`, cor:TAG('On veut', `le triangle ABC rectangle en B, d'hypoténuse [AC].`) + TAG('Or', `d'après le théorème de Pythagore :` + L(`${car('AC')} = ${car('AB')} + ${car('BC')}`, `${car('AC')} = ${fr(c2(bon))}`, `AC est une longueur, donc AC = ${rac(fr(c2(bon)))} = ${fr(bon)}.`)) + TAG('Donc', `La diagonale [AC] doit mesurer ${fr(bon)} m.`) }) ] });
  }
  { // 3. La dalle
    const S = net(p.L * p.P), V = net(S / 6 * .9);
    C.push({ nom:'La dalle', piece:'La dalle en béton', scene:['AB','BC','CD','DA'],
      histoire:`Les maçons vont couler la ${mot('dalle')} en béton. C'est un rectangle ABCD. À nous de commander la bonne quantité : trop peu, et le chantier s'arrête !`,
      fin:`La dalle est sèche, bien plate et d'équerre. C'est ici que mon vrai travail commence : le bois !`,
      fig:() => ({ pts:{A:[0,0],B:[p.L,0],C:[p.L,p.P],D:[0,p.P]}, seg:[['AB',m(p.L)],['BC',m(p.P)],['CD'],['DA']], droit:['A','B','C','D'], plein:['ABCD'] }),
      q:[ num(`Quelle est l'aire de la dalle ?`, [['Aire =', S, 'm²', [[net(2 * (p.L + p.P)), `C'est le périmètre (la longueur du tour). On cherche la surface à couvrir.`], [net(S / 2), `Tu as trouvé la moitié : la dalle est un rectangle entier, pas un triangle.`]]]],
            { piste:`Quelle figure est la dalle ? Combien de carrés de 1 m de côté pourrait-on poser dessus ?`, cor:TAG('Calcul', L(`${fr(p.L)} × ${fr(p.P)} = ${fr(S)}`)) + TAG('Donc', `L'aire de la dalle est ${fr(S)} m².`) }),
          tab(`Avec cette épaisseur, il faut 0,9 m³ de béton (0,9 ${mot('mètre cube')}) pour couvrir 6 m². Le volume de béton est proportionnel à l'aire. Quel volume commander ?`, 'Aire (en m²)', 'Béton (en m³)', 6, .9, S, 'm³', { gr:`l'aire de la dalle (en m²) et le volume de béton (en m³)`, donc:v => `Il faut commander ${v} m³ de béton.` }),
          tab(`Le béton coûte 250 € pour 2 m³. Combien allons-nous payer ?`, 'Béton (en m³)', 'Prix (en €)', 2, 250, V, '€', { gr:`le volume de béton (en m³) et le prix (en €)`, f:eu, donc:v => `Le béton coûtera ${v} €.` }) ] });
  }
  { // 4. Le premier mur
    const oui = net(c2(p.M) + c2(p.ME)) === c2(p.EE);
    C.push({ nom:'Le premier mur', piece:'Deux murs debout', scene:['PM','PE','ME*'],
      histoire:`Premier mur levé ! Un ${mot('étai')}, la poutre [ME], le tient debout. La dalle est horizontale : le mur [PM] est donc vertical si l'angle en P est droit. J'ai pris trois mesures.`,
      fin:oui ? `Mur bien vertical, on le fixe pour de bon. Et on lève le deuxième !` : `J'ai redressé le mur en réglant l'étai, puis je l'ai fixé. Heureusement qu'on a vérifié !`,
      fig:() => ({ pts:{P:[0,0],E:[p.ME,0],M:[0,p.M]}, seg:[['PM',m(p.M),'gros'],['PE',m(p.ME)],['ME',m(p.EE),'jaune']], doute:['P'], plein:['PEM'] }),
      q: verifier({ tri:['M','P','E'], noms:{hyp:'ME',k1:'PM',k2:'PE'}, g:p.EE, a:p.M, b:p.ME, red:'ordre', redQ:`J'avais tout noté sur des bouts de papier… et le vent les a mélangés. Remets chaque ligne à sa place.`, q4:`Le mur est-il vertical ?`, oui:'Oui', non:'Non', finOui:`Le mur est vertical.`, finNon:`Le mur n'est pas vertical.` }) });
  }
  { // 5. Les écharpes
    const d = r(Math.hypot(p.pan, p.H)), cadre = net(2 * (p.pan + p.H)), tot = net(cadre + d);
    C.push({ nom:'Les écharpes', piece:'Les quatre murs', scene:['RS','ST','TU','UR','RT*'],
      histoire:`Un cadre en bois, ça se penche facilement. Dans chaque coin de la maison, je pose une ${mot('écharpe')} : une planche en diagonale, de R à T. Le cadre RSTU est un rectangle.`,
      fin:`Quatre murs solides, plus rien ne bouge. La maison prend forme !`,
      fig:k => ({ pts:{R:[0,0],S:[p.pan,0],T:[p.pan,p.H],U:[0,p.H]}, seg:[['RS',m(p.pan)],['ST',m(p.H)],['TU'],['UR'],['RT', k > 2 ? '≈ ' + m(d) : '?','jaune']], droit:['S','U'], plein:['RST'] }),
      q:[ choix(`Je connais les deux côtés du cadre et je cherche la longueur de l'écharpe [RT]. Quel outil vas-tu utiliser ?`, [
            [`Le théorème de Pythagore`, true], [`La réciproque du théorème de Pythagore`, false, `La réciproque sert à montrer qu'un triangle est rectangle. Ici, on le sait déjà : le cadre est un rectangle.`], [`La contraposée du théorème de Pythagore`, false, `La contraposée sert à montrer qu'un triangle n'est pas rectangle. Ici, on cherche une longueur.`]],
            { piste:`Que cherches-tu : une longueur, ou à savoir si un angle est droit ?`, cor:TAG('Outil', `On cherche une longueur dans un triangle rectangle : on utilise le théorème de Pythagore.`) }),
          ...pythagore({ tri:['R','S','T'], noms:{hyp:'RT',k1:'RS',k2:'ST'}, ch:'hyp', a:p.pan, b:p.H, red:'ordre', redQ:`J'ai toutes les phrases, mais laquelle va où ? Range les lignes de la rédaction.`, q2:`Quelle est la longueur de l'écharpe [RT] ?`, donc:v => `L'écharpe mesure environ ${v} m.` }),
          num(`Pour un coin, j'ai besoin des quatre côtés du cadre et de l'écharpe. Quelle longueur de bois faut-il en tout ? Utilise ta longueur arrondie.`, [['Bois =', tot, 'm', [[cadre, `C'est le périmètre du cadre. Il manque une planche.`], [net(p.pan + p.H + d), `C'est le tour du triangle RST. Il manque deux côtés du cadre.`]]]],
            { piste:`Compte les planches sur le schéma. Combien y en a-t-il ?`, cor:TAG('Calcul', L(`2 × (${fr(p.pan)} + ${fr(p.H)}) + ${fr(d)} = ${fr(tot)}`)) + TAG('Donc', `Il faut environ ${fr(tot)} m de bois par coin.`) }) ] });
  }
  { // 6. Les fermes
    const b = p.L / 2, h = r(Math.sqrt(c2(p.AB) - c2(b))), per = net(2 * p.AB + p.L + h), cinq = net(5 * per);
    C.push({ nom:'Les fermes du toit', piece:'La charpente', scene:['AB','AC','BC','AH*'],
      histoire:`Le toit repose sur des triangles en bois, qu'on appelle des ${mot('ferme','fermes')}. Le triangle ABC est isocèle en A. La poutre [AH] est au milieu : elle est perpendiculaire à [BC].`,
      fin:`Cinq fermes levées ! Quand la charpente est finie, on accroche un bouquet tout en haut : c'est la tradition des charpentiers.`,
      fig:k => ({ pts:{B:[0,0],C:[p.L,0],A:[b,h],H:[b,0]}, seg:[['AB',m(p.AB)],['AC',m(p.AB)],['BH',k > 0 ? m(b) : ''],['HC',k > 0 ? m(b) : ''],['AH',k > 2 ? '≈ ' + m(h) : '?','jaune',.74]], cote:['BC',m(p.L)], droit:['H'], plein:['ABH'] }),
      q:[ num(`Quelle est la longueur BH ?`, [['BH =', b, 'm', [[p.L, `C'est la longueur de toute la poutre [BC].`]]]], { piste:`Le triangle est isocèle en A. Où se trouve le point H sur [BC] ?`, cor:TAG('On a', `ABC est isocèle en A, donc H est le milieu de [BC].` + L(`BH = ${fr(p.L)} ÷ 2 = ${fr(b)}`)) }),
          ...pythagore({ tri:['A','H','B'], noms:{hyp:'AB',k1:'AH',k2:'BH'}, h:p.AB, b, red:'trous2', redQ:`On a, Or, Donc : ça, grâce à toi, je m'en souviens ! Ce sont les mots précis qui m'échappent. Aide-moi à finir.`, q2:`Quelle est la hauteur [AH] de la ferme ?`, donc:v => `La poutre [AH] mesure environ ${v} m.` }),
          num(`Une ferme se compose des poutres [AB], [AC], [BC] et [AH]. Quelle longueur de bois faut-il pour <b>une</b> ferme, puis pour les <b>cinq</b> fermes du toit ?`, [['Une ferme :', per, 'm', [[net(2 * p.AB + p.L), `Il manque la poutre du milieu, [AH].`], [net(p.AB + p.L + h), `Il manque une poutre : [AB] et [AC] sont deux poutres différentes.`], [net(p.AB + b + h), `C'est le tour du triangle ABH. La ferme entière est plus grande.`]]], ['Cinq fermes :', cinq, 'm', []]],
            { piste:`Fais la liste des quatre poutres et de leurs longueurs avant de calculer.`, cor:TAG('Calcul', L(`${fr(p.AB)} + ${fr(p.AB)} + ${fr(p.L)} + ${fr(h)} = ${fr(per)}`, `5 × ${fr(per)} = ${fr(cinq)}`)) + TAG('Donc', `Il faut environ ${fr(per)} m de bois par ferme, et ${fr(cinq)} m pour les cinq.`) }) ] });
  }
  { // 7. L'échelle
    const pied = net(p.G / 4), e = r(Math.hypot(p.G, pied));
    C.push({ nom:"L'échelle", piece:'Les planches du toit', scene:['MG','ME','EG*'],
      histoire:`L'automne arrive, il faut fermer le toit ! Mais on ne monte pas sur une échelle n'importe comment. La règle de sécurité : pour 4 m de hauteur, le pied de l'échelle est à 1 m du mur.`,
      fin:`Échelle bien calée, personne ne glisse. J'ai pu clouer toutes les planches du toit.`,
      fig:k => ({ pts:{M:[0,0],E:[pied,0],G:[0,p.G]}, seg:[['MG',m(p.G),'gros'],['ME',k > 0 ? m(pied) : '?'],['EG',k > 2 ? '≈ ' + m(e) : '?','jaune']], droit:['M'], plein:['MEG'] }),
      q:[ tab(`Je dois atteindre la ${mot('gouttière')}, en G. La distance au mur est proportionnelle à la hauteur. À quelle distance du mur placer le pied de l'échelle ?`, 'Hauteur (en m)', 'Distance au mur (en m)', 4, 1, p.G, 'm', { gr:`la hauteur (en m) et la distance au mur (en m)`, donc:v => `Le pied de l'échelle doit être à ${v} m du mur.` }),
          ...pythagore({ tri:['E','M','G'], noms:{hyp:'EG',k1:'ME',k2:'MG'}, ch:'hyp', a:pied, b:p.G, red:'intrus', redQ:`J'ai essayé tout seul, mais j'ai écrit deux lignes de trop. Range les bonnes lignes et laisse les autres de côté.`, q1:`Le mur [MG] est vertical et le sol est horizontal. Quelle égalité peux-tu écrire dans le triangle EMG ?`, q2:`Quelle longueur l'échelle doit-elle avoir pour arriver juste en G ?`, donc:v => `L'échelle doit mesurer environ ${v} m.` }) ] });
  }
  { // 8. Les tuiles
    const un = net(p.AB * p.P), S = net(2 * un), n = net(S * 20), [pal, err] = paquets(n, 240, 'palettes');
    C.push({ nom:'Les tuiles', piece:'Le toit en tuiles', scene:['AB','BE','EF','FA'],
      histoire:`Place aux tuiles ! Le toit a deux ${mot('pan','pans')} identiques. Chacun est un rectangle, comme ABEF. [AB] a la même longueur que les poutres penchées de tout à l'heure.`,
      fin:`Il peut pleuvoir : la maison est au sec. Pendant que tu comptais les tuiles, j'ai habillé les murs de planches.`,
      fig:() => ({ pts:{B:[0,0],E:[p.P,0],F:[p.P,p.AB],A:[0,p.AB]}, seg:[['AB',m(p.AB)],['BE',m(p.P)],['EF'],['FA']], droit:['A','B','E','F'], plein:['ABEF'] }),
      q:[ num(`Quelle est l'aire <b>totale</b> du toit ?`, [['Aire =', S, 'm²', [[un, `C'est l'aire d'un seul pan. Combien y en a-t-il ?`], [net(2 * (p.AB + p.P)), `C'est le périmètre d'un pan. On cherche la surface à couvrir.`]]]], { piste:`Le schéma ne montre qu'un seul côté du toit.`, cor:TAG('Calcul', L(`${fr(p.AB)} × ${fr(p.P)} = ${fr(un)}`, `2 × ${fr(un)} = ${fr(S)}`)) + TAG('Donc', `L'aire du toit est ${fr(S)} m².`) }),
          tab(`Pour couvrir 4 m², il faut 80 tuiles. Combien de tuiles faut-il pour tout le toit ?`, 'Aire (en m²)', 'Nombre de tuiles', 4, 80, S, 'tuiles', { gr:`l'aire du toit (en m²) et le nombre de tuiles`, donc:v => `Il faut ${v} tuiles.` }),
          num(`Les tuiles sont livrées par ${mot('palette','palettes')} de 240. Combien de palettes faut-il commander ?`, [['Palettes :', pal, '', err]], { piste:`On ne livre que des palettes entières, et il ne doit pas manquer de tuiles.`, cor:TAG('Calcul', L(`${fr(n)} ÷ 240 ${Math.abs(r(n / 240) - n / 240) < 1e-9 ? '=' : '≈'} ${fr(r(n / 240))}`)) + TAG('Donc', `Il faut commander ${pal} palettes.`) }) ] });
  }
  { // 9. La peinture
    const h = r(Math.sqrt(c2(p.AB) - c2(p.L / 2)), 1), R = net(p.L * p.H), T = net(p.L * h / 2), S = net(R + T - 5), lit = net(S / 5), [pots, err] = paquets(lit, 2.5, 'pots');
    C.push({ nom:'La peinture', piece:'La façade peinte', scene:['PQ','QR','RS','ST','TP','TR*'],
      histoire:`Inès et Karim ont choisi un beau vert pour la façade. Elle est faite d'un rectangle PQRT et, au-dessus, d'un ${mot('pignon')} : le triangle TRS, de hauteur ${fr(h)} m.`,
      fin:`Quelle allure ! J'ai aussi posé la porte et les fenêtres. On dirait déjà une vraie maison.`,
      fig:k => ({ pts:{P:[0,0],Q:[p.L,0],R:[p.L,p.H],S:[p.L / 2,p.H + h],T:[0,p.H]}, trous:[[.14,0,.12,.8],[.39,.38,.17,.42],[.7,.38,.17,.42]].map(([x,y,w,hh]) => [x * p.L,y * p.H,w * p.L,hh * p.H]), haut:[p.L / 2,p.H,p.H + h,m(h)], seg:[['PQ',m(p.L)],['QR',m(p.H)],['RS'],['ST'],['TP'],['TR','','jaune']], droit:['P','Q'], plein:['PQRST'] }),
      q:[ num(`Calcule l'aire du rectangle PQRT, puis l'aire du triangle TRS.`, [['Rectangle :', R, 'm²', [[net(2 * (p.L + p.H)), `C'est le périmètre. On cherche l'aire.`]]], ['Triangle :', T, 'm²', [[net(p.L * h), `C'est l'aire d'un rectangle. Un triangle de même base et de même hauteur en occupe la moitié.`]]]],
            { piste:`Pour le triangle, la base est [TR] et la hauteur est tracée en pointillés.`, cor:TAG('Calcul', L(`${fr(p.L)} × ${fr(p.H)} = ${fr(R)}`, `${fr(p.L)} × ${fr(h)} ÷ 2 = ${fr(T)}`)) }),
          num(`La porte a une aire de 2 m² et chaque fenêtre une aire de 1,5 m². On ne les peint pas ! Quelle aire faut-il peindre ?`, [['À peindre :', S, 'm²', [[net(R + T), `Tu as peint la porte et les fenêtres !`], [net(R + T - 3.5), `Regarde bien le schéma : combien y a-t-il de fenêtres ?`], [net(R + T + 5), `La porte et les fenêtres ne sont pas à peindre : il ne faut pas les ajouter.`]]]],
            { piste:`Commence par la façade entière, puis enlève ce qui n'est pas en bois. Combien de fenêtres vois-tu ?`, cor:TAG('Calcul', L(`${fr(R)} + ${fr(T)} − 2 − 2 × 1,5 = ${fr(S)}`)) + TAG('Donc', `Il faut peindre ${fr(S)} m².`) }),
          tab(`Pour peindre 20 m² (avec deux couches), il faut 4 litres de peinture. Combien de litres faut-il pour notre façade ?`, 'Aire (en m²)', 'Peinture (en L)', 20, 4, S, 'L', { gr:`l'aire à peindre (en m²) et le volume de peinture (en L)`, donc:v => `Il faut ${v} L de peinture.` }),
          num(`La peinture est vendue en pots de 2,5 L. Combien de pots faut-il acheter ?`, [['Pots :', pots, '', err]], { piste:`On n'achète que des pots entiers, et il ne faut pas manquer de peinture.`, cor:TAG('Calcul', L(`${fr(lit)} ÷ 2,5 ${Math.abs(r(lit / 2.5) - lit / 2.5) < 1e-9 ? '=' : '≈'} ${fr(r(lit / 2.5))}`)) + TAG('Donc', `Il faut acheter ${pots} pots.`) }) ] });
  }
  { // 10. L'auvent
    const [a, b, g] = p.av, oui = net(c2(a) + c2(b)) === c2(g);
    C.push({ nom:"L'auvent", piece:"L'auvent de l'entrée", scene:['AB','AC','BC*'],
      histoire:`Il fait froid, on se dépêche ! Je viens de poser un ${mot('auvent')} au-dessus de la porte. La planche [AB] doit être perpendiculaire au mur [AC]. La poutre [BC] la soutient.`,
      fin:oui ? `Parfaitement perpendiculaire. On peut attendre à la porte sans se mouiller !` : `J'ai recoupé la poutre et tout recommencé. Maintenant, l'auvent est bien perpendiculaire au mur.`,
      fig:() => ({ pts:{A:[a,b],B:[0,b - (oui ? 0 : .06)],C:[a,0]}, seg:[['AB',m(a)],['AC',m(b),'gros'],['BC',m(g),'jaune']], doute:['A'], plein:['ABC'] }),
      q: verifier({ tri:['B','A','C'], noms:{hyp:'BC',k1:'AB',k2:'AC'}, g, a, b, red:'intrus', redQ:`Encore deux lignes de trop dans mon brouillon. À toi de choisir celles qui forment la bonne rédaction.`, q4:`La planche [AB] est-elle perpendiculaire au mur ?`, oui:'Oui', non:'Non', finOui:`La planche [AB] est perpendiculaire au mur.`, finNon:`La planche [AB] n'est pas perpendiculaire au mur.` }) });
  }
  { // 11. La terrasse
    const h = r(Math.hypot(p.t1, p.t2)), per = net(p.t1 + p.t2 + h), S = net(p.t1 * p.t2 / 2);
    C.push({ nom:'La terrasse', piece:'La terrasse', scene:['AB','AC','BC*'],
      histoire:`Une envie d'Inès : une terrasse en triangle, contre la maison. Le triangle ABC est rectangle en A. Il faudra une barrière le long de [BC], pour que personne ne tombe.`,
      fin:`Une terrasse pas comme les autres. Cet été, ils y prendront le petit-déjeuner !`,
      fig:k => ({ pts:{A:[0,0],B:[p.t1,0],C:[0,p.t2]}, tourne:true, seg:[['AB',m(p.t1)],['AC',m(p.t2),'gros'],['BC',k > 1 ? '≈ ' + m(h) : '?','jaune']], droit:['A'], plein:['ABC'] }),
      q:[ ...pythagore({ tri:['B','A','C'], noms:{hyp:'BC',k1:'AB',k2:'AC'}, ch:'hyp', a:p.t1, b:p.t2, red:'erreur', redQ:`Cette fois, j'ai tout rédigé sans aide ! Mais Inès dit qu'il y a une erreur. Touche la ligne qui ne va pas.`, q1:`Pour connaître la longueur de la barrière [BC], quelle égalité vas-tu utiliser ?`, q2:`Quelle est la longueur de la barrière [BC] ?`, donc:v => `La barrière mesure environ ${v} m.` }),
          num(`Karim veut poser une bande lumineuse tout autour de la terrasse. Quelle longueur faut-il ? Utilise ta longueur arrondie.`, [['Tour =', per, 'm', [[S, `C'est l'aire de la terrasse. On cherche la longueur de son tour.`], [net(p.t1 + p.t2), `Il manque un côté de la terrasse.`]]]], { piste:`Combien de côtés a la terrasse ?`, cor:TAG('Calcul', L(`${fr(p.t1)} + ${fr(p.t2)} + ${fr(h)} = ${fr(per)}`)) + TAG('Donc', `Il faut environ ${fr(per)} m de bande lumineuse.`) }),
          num(`Quelle est l'aire de la terrasse ?`, [['Aire =', S, 'm²', [[net(p.t1 * p.t2), `C'est l'aire d'un rectangle entier. La terrasse n'en est que la moitié.`], [per, `C'est le périmètre. On cherche la surface à couvrir de planches.`]]]], { piste:`Un triangle rectangle, c'est quelle partie d'un rectangle ?`, cor:TAG('Calcul', L(`${fr(p.t1)} × ${fr(p.t2)} ÷ 2 = ${fr(S)}`)) + TAG('Donc', `L'aire de la terrasse est ${fr(S)} m².`) }),
          tab(`Les planches de terrasse coûtent 90 € pour 2 m². Combien coûtera le plancher de la terrasse ?`, 'Aire (en m²)', 'Prix (en €)', 2, 90, S, '€', { gr:`l'aire de la terrasse (en m²) et le prix (en €)`, f:eu, donc:v => `Le plancher coûtera ${v} €.` }) ] });
  }
  { // 12. La guirlande : recherche avec moins d'étapes
    const d = net(p.F - p.po), g = r(Math.hypot(d, p.dx)), e = Math.hypot(d, p.dx), n = Math.ceil(g / 2), s12 = net(c2(d) + c2(p.dx));
    const don12 = `GK = PS = ${fr(p.dx)} m<br>FK = ${fr(p.F)} − ${fr(p.po)} = ${fr(d)} m<br>Hypoténuse : [FG]<br>On cherche : FG`, eq12 = L(`${car('FG')} = ${car('FK')} + ${car('GK')}`), calc12 = L(`${car('FG')} = ${car(fr(d))} + ${car(fr(p.dx))}`, `${car('FG')} = ${fr(s12)}`, `FG est une longueur, donc FG = ${rac(fr(s12))} ≈\u00a0${fr(g)}.`), fin12 = exacte('FG', s12, g, 'm') + `La guirlande mesure environ ${fr(g)} m.`;
    C.push({ nom:'La guirlande', piece:'La fête !', scene:['FG*','FS','GP'],
      histoire:`Dernier soir de chantier ! Pour fêter ça, on tend une guirlande du ${mot('faîtage')}, en F, jusqu'au sommet du poteau, en G. Cette fois, je te laisse chercher sans détailler les étapes.`,
      fin:`Voilà. Au printemps, il n'y avait ici que de l'herbe. Merci pour ton aide : sans tes calculs, cette maison ne tiendrait pas debout.`,
      fig:k => ({ pts:{P:[0,0],S:[p.dx,0],F:[p.dx,p.F],G:[0,p.po]}, seg:[['PS',m(p.dx)],['SF',m(p.F),'gros'],['PG',m(p.po),'gros'],['FG',k > 0 ? '≈ ' + m(g) : '?','jaune']], droit:['P','S'], plein:['PSFG'] }),
      q:[ num(`Le poteau et la maison sont verticaux, le sol est horizontal. Quelle est la longueur FG de la guirlande, bien tendue ?`, [['FG =', g, 'm', [[r(Math.hypot(p.F, p.dx)), `Tu as utilisé toute la hauteur de la maison. Mais la guirlande ne part pas du sol : elle part du sommet du poteau.`], [net(d + p.dx), `Tu as additionné des longueurs. Dans un triangle rectangle, ce sont les carrés qu'on additionne.`], [net(c2(d) + c2(p.dx)), `C'est le carré de la longueur cherchée. Il reste une étape.`], [d, `C'est la différence de hauteur entre F et G. C'est utile, mais ce n'est pas encore la guirlande.`]], e]],
            { arr:'Arrondis au centimètre (deux chiffres après la virgule).', piste:`Il n'y a pas de triangle sur le schéma : à toi d'en faire apparaître un. Trace sur ton brouillon la ligne horizontale qui part de G.`,
              brouillon:true, cor:L(`FK = ${fr(d)} m ; GK = ${fr(p.dx)} m`) + calc12 }),
          placer(`Dernière page du carnet ! Je te laisse la ranger : il y a deux lignes de trop.`, LIGNES(2, 2, 1), [[`Soit K le point de [FS] à la même hauteur que G. Le triangle FKG est rectangle en K.`, 'a'], [don12, 'b'], [`D'après le théorème de Pythagore :${eq12}`, 'c'], [calc12, 'd'], [fin12, 'e']],
            [[`D'après la réciproque du théorème de Pythagore :${eq12}`, RECI], [`Le triangle FSG est rectangle en S. Son hypoténuse est [FG].`, `L'angle droit en S est entre [FS] et le sol, mais G n'est pas au sol. Quel triangle as-tu vraiment utilisé ?`]],
            { bloc:true, propre:true, piste:`Commence par le triangle rectangle que tu as fait apparaître : il faut d'abord dire où est le point K.`, cor:TAG('On a', `soit K le point de [FS] à la même hauteur que G. Le triangle FKG est rectangle en K.<br>${don12}`) + TAG('Or', `d'après le théorème de Pythagore :` + eq12 + calc12) + TAG('Donc', fin12) }),
          num(`La guirlande est vendue en rouleaux de 2 m, à 7 € le rouleau. Combien allons-nous payer ?`, [['Prix =', n * 7, '€', [[r(g / 2 * 7), `On ne peut pas acheter un morceau de rouleau.`], [Math.floor(g / 2) * 7, `Avec si peu de rouleaux, la guirlande serait trop courte.`], [n, `C'est le nombre de rouleaux. On cherche le prix.`]]]],
            { piste:`Combien de rouleaux entiers faut-il d'abord ?`, cor:TAG('Calcul', L(`${fr(g)} ÷ 2 ≈ ${fr(r(g / 2))} : il faut ${n} rouleaux.`, `${n} × 7 = ${n * 7}`)) + TAG('Donc', `Nous allons payer ${n * 7} €.`) }) ] });
  }
  return C;
}
const SAISONS = [
  { nom:'Printemps', ic:'flower-2', txt:'Le terrain et les fondations' }, { nom:'Été', ic:'sun', txt:'Les murs et la charpente' },
  { nom:'Automne', ic:'leaf', txt:'Le toit et la façade' }, { nom:'Hiver', ic:'snowflake', txt:'Les finitions et la fête' }];
const api = { PLANS, MOTS, SAISONS, chantiers, fr };
if (typeof module !== 'undefined') module.exports = api; else racine.CHANTIERS = api;
})(this);
