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
/* La rédaction se construit AU FUR ET À MESURE, dans l'ordre des leçons (4eme_ch3_lecon1, 4eme_ch11_lecon1) :
     une longueur : On a (part 'a') → Or ('o') → calculs ('c') → Donc ('d') ;
     réciproque ou contraposée : On a = plus long côté, Gauche, Droite ('a' trois fois) → Or ('o') → Donc ('d').
   Chaque question écrit sa ligne dans le carnet. L'aide diminue d'un chantier à l'autre (o.niv).
   placer : l'élève pose des étiquettes. places : [bonne étiquette, groupe (ordre libre dans un groupe), explication si elle est mal placée] ;
   intrus : [étiquette, explication] ; modele : texte avec {{0}}, {{1}}… ; bloc : étiquettes = lignes entières ; voir : le schéma sert à répondre */
const placer = (q, modele, places, intrus, o = {}) => ({ t:'place', q, modele, places:places.map((p, i) => Array.isArray(p) ? [p[0], p[1] || 's' + i, p[2]] : [p, 's' + i]), intrus, ...o });
const PART = (t, h) => `<div class="et"><b>${t} :</b> ${h}</div>`, LIGNES = (t, n) => `<div class="zone-r"><b>${t} :</b>${Array.from({ length:n }, (_, i) => `{{${i}}}`).join('')}</div>`;
const min = t => t.replace(/^[^<]/, x => x.toLowerCase());
const TH = 'le théorème de Pythagore', RE = 'la réciproque du théorème de Pythagore', CO = 'la contraposée du théorème de Pythagore';
const RECI = `La réciproque sert à montrer qu'un triangle est rectangle. Ici, on le sait déjà : on calcule une longueur.`, CONT = `La contraposée sert à montrer qu'un triangle n'est pas rectangle. Ici, on calcule une longueur.`;
const TOT_OR = `« Or » annonce la propriété qu'on utilise. Avant, il faut écrire ce qu'on sait.`, TOT_DONC = `« Donc » sert à conclure. On n'en est pas encore là !`;
const VOIT = `Le schéma aide à comprendre, mais il ne prouve rien. Il faut citer une propriété.`;
// R : ce que la rédaction contient ; calc : la question de calcul, posée à sa place entre « Or » et « Donc »
function redige(R, o, calc) {
  const { X, S, Y, hyp, k1, k2, n, don, s, v, ex, u } = R, T = o.txt, tri = `${X}${S}${Y}`, val = fr(v), rs = `${rac(fr(s))} ${u}`;
  const eq = `${car(hyp)} = ${car(k1)} + ${car(k2)}`, f1 = [`${car(k1)} = ${car(hyp)} + ${car(k2)}`, `[${k1}] touche l'angle droit : ce n'est pas l'hypoténuse. Le carré qui est seul doit être celui de l'hypoténuse.`], f2 = [`${hyp} = ${k1} + ${k2}`, `Il manque les carrés : le théorème parle des <b>carrés</b> des longueurs.`];
  const rep = o.donc(val), fin = ex ? min(rep) : exacte(n, s, v, u) + rep;
  const A = { part:'a', cor:TAG('On a', `le triangle ${tri} est rectangle en ${S}.<br>${don}<br>Hypoténuse : [${hyp}]<br>On cherche : ${n}`), piste:`Que sait-on avant de calculer ? Où est l'angle droit ? Quel côté est en face de lui ?` };
  const O = { part:'o', cor:TAG('Or', `d'après le théorème de Pythagore :` + L(eq)), piste:`On sait que le triangle est rectangle et on cherche une longueur. Dans l'égalité, le carré de l'hypoténuse est seul.` };
  const D = { part:'d', cor:TAG('Donc', fin), piste:`La conclusion répond à la question de Basile. Le nombre écrit avec la racine carrée est-il arrondi ? Et l'autre ?` };
  const angle = [`rectangle en ${X}`, `Regarde le petit carré vert sur le schéma : il montre où se trouve l'angle droit.`], hypo = [`[${k2}]`, `L'hypoténuse est en face de l'angle droit.`];
  const croc = `Avec des crochets, [${hyp}] est le côté. Sans crochets, ${hyp} est sa longueur : c'est elle qu'on calcule.`;
  const faux = [`${n} a pour valeur exacte ${val} ${u}.`, `${val} est un arrondi. La valeur exacte s'écrit avec la racine carrée.`], bon = `${n} a pour valeur exacte ${rs}, soit environ ${val} ${u} au centimètre.`;
  let a, b, d;
  if (o.niv === 1 || o.niv === 3) { // textes à trous (niveau 1 : même « On a », « Or », « Donc » sont à retrouver)
    const un = o.niv === 1, t = (m, h) => un ? `<div class="et">{{0}} : ${h}</div>` : PART(m, h.replace(/\{\{(\d)\}\}/g, (_, i) => `{{${i - 1}}}`)), c = m => un ? [m] : [];
    const cherche = n === hyp ? [n, '', croc] : n;
    a = placer(T.a, t('On a', `le triangle ${tri} est {{1}}.<br>${don}<br>Hypoténuse : {{2}}<br>On cherche : {{3}}`), [...c('On a'), `rectangle en ${S}`, [`[${hyp}]`, '', n === hyp ? croc : ''], cherche], [...(un ? [['Or', TOT_OR], ['Donc', TOT_DONC]] : []), angle, hypo], { ...A, voir:true });
    b = placer(T.o, t('Or', `d'après {{1}} :<div class="l">{{2}}</div>`), [...c('Or'), TH, eq], [...(un ? [['Donc', TOT_DONC]] : [[CO, CONT]]), [RE, RECI], f1, f2], { ...O, voir:true });
    d = ex ? placer(T.d, t('Donc', `{{1}}.`), [...c('Donc'), min(rep).replace(/\.$/, '')], [['Or', `« Or » annonce une propriété. Ici, les calculs sont finis : on répond à la question.`], [`le triangle ${tri} est rectangle`, `On le savait déjà au départ. La conclusion répond à la question posée.`], [`${car(n)} = ${fr(s)}`, `C'est une étape du calcul, pas la réponse à la question.`]], D)
      : placer(T.d, t('Donc', `${n} a pour {{1}} ${rs}, soit {{2}} ${val} ${u} {{3}}. ${rep.replace('environ', `<span class="nw">environ</span>`)}`), [...c('Donc'), 'valeur exacte', 'environ', 'au centimètre'], [['valeur arrondie', `Le nombre écrit avec la racine carrée n'est pas arrondi.`], ['exactement', `${val} est un arrondi : ce n'est pas la valeur exacte.`], ['au dixième', `Compte les chiffres après la virgule : il y en a deux.`]], D);
  } else if (o.niv === 2) { // des lignes entières, dont certaines n'ont rien à faire là
    a = placer(T.a, LIGNES('On a', 4), [[`Le triangle ${tri} est rectangle en ${S}.`, 'a'], [don, 'a'], [`Hypoténuse : [${hyp}]`, 'a'], [`On cherche : ${n}`, 'a']], [[`Hypoténuse : [${k2}]`, hypo[1]], [`D'après le théorème de Pythagore`, `C'est la propriété qu'on va utiliser : elle s'écrit après, dans « Or ».`]], { ...A, bloc:true });
    b = placer(T.o, PART('Or', `d'après {{0}} :<div class="l">{{1}}</div>`), [TH, eq], [[RE, RECI], [CO, CONT], f1, f2], { ...O, voir:true });
    d = placer(T.d, LIGNES('Donc', 2), [[bon, 'd'], [rep, 'd']], [faux, [`Le triangle ${tri} est rectangle en ${S}.`, `On le savait déjà : c'est dans « On a ». La conclusion répond à la question posée.`]], { ...D, bloc:true });
  } else if (o.niv === 4) { // l'élève décide de ce qui s'écrit, et quand
    const B = (t, h) => `<b>${t} :</b> ${h}`;
    a = choix(T.a, [[B('On a', `le triangle ${tri} est rectangle en ${S}.<br>${don}<br>Hypoténuse : [${hyp}]<br>On cherche : ${n}`), true], [B('Or', `d'après le théorème de Pythagore, ${eq}.`), false, `Avant d'utiliser un théorème, on écrit ce qu'on sait. Sinon, rien ne montre qu'on a le droit de l'utiliser.`], [B('Donc', `on calcule la longueur ${n}.`), false, `« Donc » sert à conclure. Pour l'instant, on n'a encore rien écrit !`]], A);
    b = choix(T.o, [[B('Or', `d'après le théorème de Pythagore :` + L(eq)), true], [B('Or', `d'après la réciproque du théorème de Pythagore :` + L(eq)), false, RECI], [B('Or', `on voit sur le schéma que :` + L(eq)), false, VOIT], [B('Or', `d'après le théorème de Pythagore :` + L(f1[0])), false, f1[1]]], O);
    d = choix(T.d, [[B('Donc', `${bon} ${rep}`), true], [B('Donc', `${faux[0]} ${rep}`), false, faux[1]], [B('Donc', `${car(n)} = ${fr(s)}.`), false, `C'est une étape du calcul. La conclusion répond à la question posée.`]], D);
  } else { // Basile rédige seul, une partie après l'autre, et l'élève trouve ses erreurs
    const ok = `Cette ligne est juste.`, H = { ordre:false };
    a = choix(T.a, [[`<b>On a :</b> le triangle ${tri} est rectangle en ${S}.`, false, `${ok} Le petit carré vert du schéma le montre bien en ${S}.`], [don, false, `${ok} Compare avec le schéma.`], [`Hypoténuse : [${k2}]`, true], [`On cherche : ${n}`, false, `${ok} C'est bien ce que Basile veut connaître.`]], { ...A, ...H, juste:`L'hypoténuse est [${hyp}], en face de l'angle droit.` });
    b = choix(T.o, [[`<b>Or :</b> d'après la réciproque du théorème de Pythagore :`, true], [eq, false, `Cette égalité est juste : le carré de l'hypoténuse est seul.`]], { ...O, ...H, juste:`On connaît l'angle droit et on cherche une longueur : c'est le théorème de Pythagore.` });
    d = choix(T.d, [[`<b>Donc :</b> ${n} a pour valeur exacte ${rs},`, false, `${ok} La racine carrée donne bien la valeur exacte.`], [`soit exactement ${val} ${u}.`, true], [rep, false, `${ok} Elle répond à la question.`]], { ...D, ...H, juste:`${val} est un arrondi : on écrit « environ ».` });
  }
  return [a, b, { ...calc, part:'c' }, d];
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
  const [X, S, Y] = o.tri, { hyp, k1, k2 } = o.noms, u = 'm', H = o.ch === 'hyp', n = H ? hyp : k1, b = o.b;
  const s = net(H ? c2(o.a) + c2(b) : c2(o.h) - c2(b)), e = Math.sqrt(s), v = r(e), ex = Math.abs(v - e) < 1e-9;
  const don = H ? `${k1} = ${fr(o.a)} ${u} ; ${k2} = ${fr(b)} ${u}` : `${hyp} = ${fr(o.h)} ${u} ; ${k2} = ${fr(b)} ${u}`;
  const racine = `${n} est une longueur, donc ${n} = ${rac(fr(s))} ${ex ? '=' : '≈'}\u00a0${fr(v)}.`, arr = ex ? '' : 'Arrondis au centimètre (deux chiffres après la virgule).';
  const calc = H ? num(o.txt.c, [[n + ' =', v, u, [
        [net(o.a + b), `Tu as additionné les longueurs. En ligne droite, le trajet est plus court que par les deux côtés : ce sont les <b>carrés</b> qu'on additionne.`],
        [s, `Tu as trouvé ${car(hyp)}. Il reste une étape pour obtenir ${hyp}.`],
        [r(Math.sqrt(2 * o.a + 2 * b)), `Le carré d'un nombre, c'est ce nombre multiplié par lui-même, pas par 2.`],
        [r(Math.sqrt(Math.abs(c2(o.a) - c2(b)))), `Tu as soustrait les carrés. Ici on cherche l'hypoténuse, le plus long côté : ton résultat doit dépasser ${fr(Math.max(o.a, b))} ${u}.`]], e]],
      { arr, piste:`Remplace les deux côtés de l'angle droit par leurs longueurs dans l'égalité, puis pense à la dernière étape : retrouver un nombre dont on connaît le carré.`,
        cor:L(`${car(hyp)} = ${car(fr(o.a))} + ${car(fr(b))}`, `${car(hyp)} = ${fr(c2(o.a))} + ${fr(c2(b))}`, `${car(hyp)} = ${fr(s)}`, racine) })
    : num(o.txt.c, [[n + ' =', v, u, [
        [r(Math.sqrt(c2(o.h) + c2(b))), `Tu trouves plus long que l'hypoténuse [${hyp}] : c'est impossible. Relis l'égalité et demande-toi ce que tu cherches.`],
        [net(o.h - b), `Tu as soustrait les longueurs. L'égalité de Pythagore porte sur les <b>carrés</b> des longueurs.`],
        [s, `Tu as trouvé ${car(k1)}. Il reste une étape pour obtenir ${k1}.`]], e]],
      { arr, piste:`Cette fois, tu connais l'hypoténuse. Remplace les longueurs connues dans l'égalité, puis isole le carré de ${k1}.`,
        cor:L(`${car(fr(o.h))} = ${car(k1)} + ${car(fr(b))}`, `${fr(c2(o.h))} = ${car(k1)} + ${fr(c2(b))}`, `${car(k1)} = ${fr(c2(o.h))} − ${fr(c2(b))}`, `${car(k1)} = ${fr(s)}`, racine) });
  return redige({ X, S, Y, hyp, k1, k2, n, don, s, v, ex, u }, o, calc);
}
// le triangle XRY est-il rectangle en R ? g = [XY] (plus long côté), a = [RX], b = [RY] ; niv 1 : textes à trous, 2 : on touche le schéma, 3 : phrases entières à choisir
function verifier(o) {
  const [X, R, Y] = o.tri, { hyp, k1, k2 } = o.noms, T = o.txt, tri = `le triangle ${X}${R}${Y}`;
  const G = c2(o.g), A = c2(o.a), B = c2(o.b), D = net(A + B), oui = G === D, sg = oui ? '=' : '≠', an = oui ? '≠' : '=';
  const dbl = x => [[net(2 * x), `Le carré de ${fr(x)}, c'est ${fr(x)} multiplié par lui-même, pas par 2.`]];
  const egal = z => `${car(hyp)} ${z} ${car(k1)} + ${car(k2)}`, est = `est rectangle en ${R}`, pas = `n'est pas rectangle`, nom = oui ? 'la réciproque' : 'la contraposée', autre = oui ? 'la contraposée' : 'la réciproque';
  const finOui = o.finOui || '', phrase = oui ? finOui : o.finNon, inverse = oui ? o.finNon : finOui;
  const pasG = c => `Compare les trois longueurs du schéma : [${c}] n'est pas la plus grande.`, HYP = `On ne sait pas encore si le triangle est rectangle ! On ne peut donc pas parler d'hypoténuse.`, CMP = `Compare les deux résultats, Gauche et Droite.`;
  const quoi = oui ? `Gauche et Droite sont égaux : quel théorème montre qu'un triangle est rectangle ?` : `Gauche et Droite sont différents : quel théorème montre qu'un triangle n'est pas rectangle ?`, relis = `Relis la ligne « Or » : que peut-on en conclure ?`;
  const PA = { part:'a', cor:TAG('On a', `le plus long côté est [${hyp}].`), piste:`Avant de calculer, on repère un côté particulier du triangle. Lequel, et pourquoi pas encore « l'hypoténuse » ?` };
  const PO = { part:'o', cor:TAG('Or', egal(sg)), piste:`Compare les deux nombres du carnet, Gauche et Droite.` };
  const PD = { part:'d', cor:TAG('Donc', `d'après ${nom} du théorème de Pythagore, ${tri} ${oui ? est : pas}. ${phrase}`), piste:`La réciproque montre qu'un triangle est rectangle ; la contraposée montre qu'il ne l'est pas.` };
  const B1 = (t, h) => `<b>${t} :</b> ${h}`; let a, b, d;
  if (o.niv === 1) {
    a = placer(T.a, `<div class="et">{{0}} : {{1}} est {{2}}.</div>`, ['On a', 'le plus long côté', `[${hyp}]`], [['Or', `« Or » viendra quand on comparera les résultats. Avant, il faut écrire ce qu'on sait.`], [`l'hypoténuse`, HYP], [`[${k1}]`, pasG(k1)]], { ...PA, voir:true });
    b = placer(T.o, `<div class="et">{{0}} : ${car(hyp)} {{1}} ${car(k1)} + ${car(k2)}</div>`, ['Or', sg], [['Donc', TOT_DONC], [an, CMP]], PO);
    d = placer(T.d, `<div class="et">{{0}} : d'après {{1}} du théorème de Pythagore, ${tri} {{2}}.</div>`, ['Donc', nom, oui ? est : pas], [['Or', `La comparaison est faite. Maintenant, on conclut.`], [autre, quoi], [oui ? pas : est, relis]], PD);
  } else if (o.niv === 2) {
    a = choix(T.a, [[`[${hyp}]`, true], [`[${k1}]`, false, pasG(k1)], [`[${k2}]`, false, pasG(k2)]], { ...PA, cotes:[hyp, k1, k2] });
    b = choix(T.o, [[egal('='), oui, CMP], [egal('≠'), !oui, CMP], [`${hyp} ${sg} ${k1} + ${k2}`, false, `On vient de calculer des <b>carrés</b> : ce sont eux qu'on compare.`]], PO);
    d = placer(T.d, PART('Donc', `d'après {{0}} du théorème de Pythagore, ${tri} {{1}}. {{2}}`), [nom, oui ? est : pas, phrase], [[autre, quoi], [oui ? pas : est, relis], [inverse, relis]], PD);
  } else {
    a = choix(T.a, [[B1('On a', `le plus long côté est [${hyp}].`), true], [B1('On a', `l'hypoténuse est [${hyp}].`), false, HYP], [B1('Or', `d'après le théorème de Pythagore, ${egal('=')}.`), false, `Le théorème de Pythagore s'utilise quand on sait déjà que le triangle est rectangle. Ici, c'est justement ce qu'on veut vérifier.`]], PA);
    b = choix(T.o, [[B1('Or', egal('=')), oui, CMP], [B1('Or', egal('≠')), !oui, CMP], [B1('Donc', `${tri} ${oui ? est : pas}.`), false, `Il manque une ligne : avant de conclure, on écrit la comparaison de Gauche et Droite.`]], PO);
    d = choix(T.d, [[PD.cor.replace(/<div class="et"><b>Donc :<\/b><div>(.*)<\/div><\/div>$/, (_, h) => B1('Donc', h)), true], [B1('Donc', `d'après ${autre} du théorème de Pythagore, ${tri} ${oui ? est : pas}. ${phrase}`), false, quoi], [B1('Donc', `d'après ${autre} du théorème de Pythagore, ${tri} ${oui ? pas : est}. ${inverse}`), false, relis], [B1('Donc', `on voit bien que ${tri} ${oui ? est : pas}.`), false, `L'œil ne prouve rien. On cite le théorème qui permet de conclure.`]], PD);
  }
  return [a,
    num(T.g || `<b>Gauche</b> : calcule le carré du plus long côté.`, [[car(hyp) + ' =', G, '', dbl(o.g)]], { part:'a', cor:L(`<i>Gauche</i> ${car(hyp)} = ${car(fr(o.g))}`, `<span class="al">= ${fr(G)}</span>`) }),
    num(`<b>Droite</b> : calcule la somme des carrés des deux autres côtés.`, [[car(k1) + ' =', A, '', dbl(o.a)], [car(k2) + ' =', B, '', dbl(o.b)], ['Somme =', D, '', [[c2(o.a + o.b), `Tu as pris le carré de la somme des longueurs. Il faut la somme des deux carrés.`]]]],
      { part:'a', cor:L(`<i>Droite</i> ${car(k1)} + ${car(k2)} = ${car(fr(o.a))} + ${car(fr(o.b))}`, `<span class="al">= ${fr(A)} + ${fr(B)}</span>`, `<span class="al">= ${fr(D)}</span>`) }),
    b, d];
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
      fig:k => ({ pts:{A:[0,0],B:[p.TL,0],C:[p.TL,p.TP],D:[0,p.TP]}, seg:[['AB',m(p.TL)],['BC',m(p.TP)],['CD'],['DA'],...(k > 1 ? [['AC', k > 4 ? m(d) : '?', 'jaune']] : [])], droit:['B','D'], plein:['ABCD'] }),
      q:[ num(`Quelle longueur de clôture faut-il pour faire le tour complet du terrain ?`, [['Tour =', per, 'm', [[net(p.TL + p.TP), `Tu n'as compté que deux côtés. Un rectangle en a quatre.`], [net(p.TL * p.TP), `Tu as calculé l'aire (la place à l'intérieur). On cherche la longueur du tour.`]]]],
            { piste:`Imagine que tu marches le long de la clôture, en partant de A et en revenant à A. Quelle distance parcours-tu ?`, cor:TAG('Calcul', L(`2 × (${fr(p.TL)} + ${fr(p.TP)}) = ${fr(per)}`)) + TAG('Donc', `Il faut ${fr(per)} m de clôture.`) }),
          num(`La clôture est vendue en panneaux de 3,5 m. Combien de panneaux faut-il ?`, [['Panneaux :', n, '', [[net(per * 3.5), `Tu as multiplié. Demande-toi plutôt combien de fois 3,5 m tiennent dans le tour.`]]]],
            { piste:`Combien de panneaux mis bout à bout pour faire le tour ?`, cor:TAG('Calcul', L(`${fr(per)} ÷ 3,5 = ${fr(n)}`)) + TAG('Donc', `Il faut ${fr(n)} panneaux.`) }),
          ...pythagore({ tri:['A','B','C'], noms:{hyp:'AC',k1:'AB',k2:'BC'}, ch:'hyp', a:p.TL, b:p.TP, niv:1, txt:{
            a:`Je veux tendre un tuyau en ligne droite de A jusqu'à C. Il faut tout rédiger, mais la rédaction de Pythagore, je l'ai oubliée ! On commence par ce qu'on sait. Aide-moi.`,
            o:`Merci, ça me revient ! On sait que le triangle est rectangle. Quelle propriété va nous servir ?`,
            c:`Remplace les longueurs dans cette égalité et calcule. Quelle est la longueur AC ?`,
            d:`Les calculs sont finis. Quelle phrase écrire pour répondre à ma question sur le tuyau ?` }, donc:v => `Il faut ${v} m de tuyau.` }) ] });
  }
  { // 2. L'équerrage
    const bon = Math.hypot(p.L, p.P);
    C.push({ nom:"Les cordeaux", piece:'Le tracé de la maison', scene:['AB','BC','AC*'],
      histoire:`On trace la maison au sol avec des ${mot('cordeaux')}. L'angle en B doit être droit, sinon rien ne tombera juste plus tard ! J'ai mesuré les trois côtés du triangle ABC.`,
      fin:`J'ai déplacé le piquet C : la diagonale est bonne, l'angle est d'${mot('équerre')}. Les maçons peuvent venir.`,
      fig:k => ({ pts:{A:[0,0],B:[p.L,0],C:[p.L - (k > 5 ? 0 : p.L * .025),p.P],D:[-(k > 5 ? 0 : p.L * .025),p.P]}, sans:['D'], seg:[['AB',m(p.L)],['BC',m(p.P)],['AC', k > 5 ? m(bon) : k > 4 ? '?' : m(p.diag),'jaune'],['CD','', 'fin'],['DA','','fin']], droit:k > 5 ? ['B'] : [], doute:k < 5 ? ['B'] : [], plein:['ABC'] }),
      q:[ ...verifier({ tri:['A','B','C'], noms:{hyp:'AC',k1:'AB',k2:'BC'}, g:p.diag, a:p.L, b:p.P, niv:1, txt:{
            a:`Je veux savoir si l'angle en B est droit. Par quoi commence la rédaction, cette fois ?`,
            o:`Gauche et Droite sont calculés. Qu'est-ce que j'écris ensuite ?`,
            d:`Alors, l'angle en B est-il droit ? Écris la conclusion.` }, finNon:`L'angle en B n'est pas droit : il faut déplacer le piquet C.` }),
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
      q: verifier({ tri:['M','P','E'], noms:{hyp:'ME',k1:'PM',k2:'PE'}, g:p.EE, a:p.M, b:p.ME, niv:2, txt:{
            a:`On commence par « On a : le plus long côté est… ». Lequel ? Touche-le sur le schéma ou ci-dessous.`,
            o:`Regarde Gauche et Droite dans le carnet. Quelle ligne vient après « Or » ?`,
            d:`Le mur est-il vertical ? Complète la conclusion.` }, finOui:`Le mur est vertical.`, finNon:`Le mur n'est pas vertical.` }) });
  }
  { // 5. Les écharpes
    const d = r(Math.hypot(p.pan, p.H)), cadre = net(2 * (p.pan + p.H)), tot = net(cadre + d);
    C.push({ nom:'Les écharpes', piece:'Les quatre murs', scene:['RS','ST','TU','UR','RT*'],
      histoire:`Un cadre en bois, ça se penche facilement. Dans chaque coin de la maison, je pose une ${mot('écharpe')} : une planche en diagonale, de R à T. Le cadre RSTU est un rectangle.`,
      fin:`Quatre murs solides, plus rien ne bouge. La maison prend forme !`,
      fig:k => ({ pts:{R:[0,0],S:[p.pan,0],T:[p.pan,p.H],U:[0,p.H]}, seg:[['RS',m(p.pan)],['ST',m(p.H)],['TU'],['UR'],['RT', k > 2 ? '≈ ' + m(d) : '?','jaune']], droit:['S','U'], plein:['RST'] }),
      q:[ ...pythagore({ tri:['R','S','T'], noms:{hyp:'RT',k1:'RS',k2:'ST'}, ch:'hyp', a:p.pan, b:p.H, niv:2, txt:{
            a:`Je cherche la longueur de l'écharpe [RT]. J'avais noté des phrases sur des bouts de papier, mais le vent les a mélangés. Lesquelles vont dans « On a » ?`,
            o:`Et maintenant, quelle propriété ? Et quelle égalité ?`,
            c:`Remplace et calcule. Quelle est la longueur RT ?`,
            d:`Deux bouts de papier forment la conclusion. Lesquels ?` }, donc:v => `L'écharpe mesure environ ${v} m.` }),
          num(`Pour un coin, j'ai besoin des quatre côtés du cadre et de l'écharpe. Quelle longueur de bois faut-il en tout ? Utilise ta longueur arrondie.`, [['Bois =', tot, 'm', [[cadre, `C'est le périmètre du cadre. Il manque une planche.`], [net(p.pan + p.H + d), `C'est le tour du triangle RST. Il manque deux côtés du cadre.`]]]],
            { piste:`Compte les planches sur le schéma. Combien y en a-t-il ?`, cor:TAG('Calcul', L(`2 × (${fr(p.pan)} + ${fr(p.H)}) + ${fr(d)} = ${fr(tot)}`)) + TAG('Donc', `Il faut environ ${fr(tot)} m de bois par coin.`) }) ] });
  }
  { // 6. Les fermes
    const b = p.L / 2, h = r(Math.sqrt(c2(p.AB) - c2(b))), per = net(2 * p.AB + p.L + h), cinq = net(5 * per);
    C.push({ nom:'Les fermes du toit', piece:'La charpente', scene:['AB','AC','BC','AH*'],
      histoire:`Le toit repose sur des triangles en bois, qu'on appelle des ${mot('ferme','fermes')}. Le triangle ABC est isocèle en A. La poutre [AH] est au milieu : elle est perpendiculaire à [BC].`,
      fin:`Cinq fermes levées ! Quand la charpente est finie, on accroche un bouquet tout en haut : c'est la tradition des charpentiers.`,
      fig:k => ({ pts:{B:[0,0],C:[p.L,0],A:[b,h],H:[b,0]}, seg:[['AB',m(p.AB)],['AC',m(p.AB)],['BH',k > 0 ? m(b) : ''],['HC',k > 0 ? m(b) : ''],['AH',k > 3 ? '≈ ' + m(h) : '?','jaune',.74]], cote:['BC',m(p.L)], droit:['H'], plein:['ABH'] }),
      q:[ num(`Quelle est la longueur BH ?`, [['BH =', b, 'm', [[p.L, `C'est la longueur de toute la poutre [BC].`]]]], { piste:`Le triangle est isocèle en A. Où se trouve le point H sur [BC] ?`, cor:TAG('Calcul', `ABC est isocèle en A, donc H est le milieu de [BC].` + L(`BH = ${fr(p.L)} ÷ 2 = ${fr(b)}`)) }),
          ...pythagore({ tri:['A','H','B'], noms:{hyp:'AB',k1:'AH',k2:'BH'}, h:p.AB, b, niv:3, txt:{
            a:`On a, Or, Donc : ça, grâce à toi, je m'en souviens ! Je cherche la hauteur [AH] de la ferme. Complète le début.`,
            o:`Quelle propriété, et quelle égalité dans le triangle AHB ?`,
            c:`Remplace et calcule. Quelle est la longueur AH ?`,
            d:`Ce sont les mots précis qui m'échappent. Aide-moi à finir.` }, donc:v => `La poutre [AH] mesure environ ${v} m.` }),
          num(`Une ferme se compose des poutres [AB], [AC], [BC] et [AH]. Quelle longueur de bois faut-il pour <b>une</b> ferme, puis pour les <b>cinq</b> fermes du toit ?`, [['Une ferme :', per, 'm', [[net(2 * p.AB + p.L), `Il manque la poutre du milieu, [AH].`], [net(p.AB + p.L + h), `Il manque une poutre : [AB] et [AC] sont deux poutres différentes.`], [net(p.AB + b + h), `C'est le tour du triangle ABH. La ferme entière est plus grande.`]]], ['Cinq fermes :', cinq, 'm', []]],
            { piste:`Fais la liste des quatre poutres et de leurs longueurs avant de calculer.`, cor:TAG('Calcul', L(`${fr(p.AB)} + ${fr(p.AB)} + ${fr(p.L)} + ${fr(h)} = ${fr(per)}`, `5 × ${fr(per)} = ${fr(cinq)}`)) + TAG('Donc', `Il faut environ ${fr(per)} m de bois par ferme, et ${fr(cinq)} m pour les cinq.`) }) ] });
  }
  { // 7. L'échelle
    const pied = net(p.G / 4), e = r(Math.hypot(p.G, pied));
    C.push({ nom:"L'échelle", piece:'Les planches du toit', scene:['MG','ME','EG*'],
      histoire:`L'automne arrive, il faut fermer le toit ! Mais on ne monte pas sur une échelle n'importe comment. La règle de sécurité : pour 4 m de hauteur, le pied de l'échelle est à 1 m du mur.`,
      fin:`Échelle bien calée, personne ne glisse. J'ai pu clouer toutes les planches du toit.`,
      fig:k => ({ pts:{M:[0,0],E:[pied,0],G:[0,p.G]}, seg:[['MG',m(p.G),'gros'],['ME',k > 0 ? m(pied) : '?'],['EG',k > 3 ? '≈ ' + m(e) : '?','jaune']], droit:['M'], plein:['MEG'] }),
      q:[ tab(`Je dois atteindre la ${mot('gouttière')}, en G. La distance au mur est proportionnelle à la hauteur. À quelle distance du mur placer le pied de l'échelle ?`, 'Hauteur (en m)', 'Distance au mur (en m)', 4, 1, p.G, 'm', { gr:`la hauteur (en m) et la distance au mur (en m)`, donc:v => `Le pied de l'échelle doit être à ${v} m du mur.` }),
          ...pythagore({ tri:['E','M','G'], noms:{hyp:'EG',k1:'ME',k2:'MG'}, ch:'hyp', a:pied, b:p.G, niv:4, txt:{
            a:`Le mur [MG] est vertical et le sol est horizontal. Je cherche la longueur de l'échelle [EG]. Qu'est-ce que j'écris en premier ?`,
            o:`Et ensuite, qu'est-ce que j'écris ?`,
            c:`Remplace et calcule. Quelle est la longueur EG ?`,
            d:`Dernière partie : laquelle de ces conclusions est la bonne ?` }, donc:v => `L'échelle doit mesurer environ ${v} m.` }) ] });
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
      q: verifier({ tri:['B','A','C'], noms:{hyp:'BC',k1:'AB',k2:'AC'}, g, a, b, niv:3, txt:{
            a:`Je veux savoir si la planche [AB] est perpendiculaire au mur. Qu'est-ce que j'écris en premier ?`,
            o:`Gauche et Droite sont calculés. Quelle est la ligne suivante ?`,
            d:`La planche [AB] est-elle perpendiculaire au mur ? Choisis la bonne conclusion.` }, finOui:`La planche [AB] est perpendiculaire au mur.`, finNon:`La planche [AB] n'est pas perpendiculaire au mur.` }) });
  }
  { // 11. La terrasse
    const h = r(Math.hypot(p.t1, p.t2)), per = net(p.t1 + p.t2 + h), S = net(p.t1 * p.t2 / 2);
    C.push({ nom:'La terrasse', piece:'La terrasse', scene:['AB','AC','BC*'],
      histoire:`Une envie d'Inès : une terrasse en triangle, contre la maison. Le triangle ABC est rectangle en A. Il faudra une barrière le long de [BC], pour que personne ne tombe.`,
      fin:`Une terrasse pas comme les autres. Cet été, ils y prendront le petit-déjeuner !`,
      fig:k => ({ pts:{A:[0,0],B:[p.t1,0],C:[0,p.t2]}, tourne:true, seg:[['AB',m(p.t1)],['AC',m(p.t2),'gros'],['BC',k > 2 ? '≈ ' + m(h) : '?','jaune']], droit:['A'], plein:['ABC'] }),
      q:[ ...pythagore({ tri:['B','A','C'], noms:{hyp:'BC',k1:'AB',k2:'AC'}, ch:'hyp', a:p.t1, b:p.t2, niv:5, txt:{
            a:`Je cherche la longueur de la barrière [BC]. Cette fois, je rédige tout seul ! Mais Inès dit qu'il y a une erreur. Touche la ligne qui ne va pas.`,
            o:`Je continue avec « Or »… et j'ai encore fait une erreur ! Touche-la.`,
            c:`À toi le calcul ! Quelle est la longueur BC ?`,
            d:`Je conclus. Il reste une erreur, la dernière ! Touche-la.` }, donc:v => `La barrière mesure environ ${v} m.` }),
          num(`Karim veut poser une bande lumineuse tout autour de la terrasse. Quelle longueur faut-il ? Utilise ta longueur arrondie.`, [['Tour =', per, 'm', [[S, `C'est l'aire de la terrasse. On cherche la longueur de son tour.`], [net(p.t1 + p.t2), `Il manque un côté de la terrasse.`]]]], { piste:`Combien de côtés a la terrasse ?`, cor:TAG('Calcul', L(`${fr(p.t1)} + ${fr(p.t2)} + ${fr(h)} = ${fr(per)}`)) + TAG('Donc', `Il faut environ ${fr(per)} m de bande lumineuse.`) }),
          num(`Quelle est l'aire de la terrasse ?`, [['Aire =', S, 'm²', [[net(p.t1 * p.t2), `C'est l'aire d'un rectangle entier. La terrasse n'en est que la moitié.`], [per, `C'est le périmètre. On cherche la surface à couvrir de planches.`]]]], { piste:`Un triangle rectangle, c'est quelle partie d'un rectangle ?`, cor:TAG('Calcul', L(`${fr(p.t1)} × ${fr(p.t2)} ÷ 2 = ${fr(S)}`)) + TAG('Donc', `L'aire de la terrasse est ${fr(S)} m².`) }),
          tab(`Les planches de terrasse coûtent 90 € pour 2 m². Combien coûtera le plancher de la terrasse ?`, 'Aire (en m²)', 'Prix (en €)', 2, 90, S, '€', { gr:`l'aire de la terrasse (en m²) et le prix (en €)`, f:eu, donc:v => `Le plancher coûtera ${v} €.` }) ] });
  }
  { // 12. La guirlande : il n'y a pas de triangle sur le schéma, il faut d'abord en trouver un
    const d = net(p.F - p.po), e = Math.hypot(d, p.dx), g = r(e), n = Math.ceil(g / 2), s = net(c2(d) + c2(p.dx)), eq = L(`${car('FG')} = ${car('FK')} + ${car('GK')}`), rep = `La guirlande mesure environ ${fr(g)} m.`;
    C.push({ nom:'La guirlande', piece:'La fête !', scene:['FG*','FS','GP'],
      histoire:`Dernier soir de chantier ! Le poteau et la maison sont verticaux, le sol est horizontal. Pour fêter ça, on tend une guirlande du ${mot('faîtage')}, en F, jusqu'au sommet du poteau, en G.`,
      fin:`Voilà. Au printemps, il n'y avait ici que de l'herbe. Merci pour ton aide : sans tes calculs, cette maison ne tiendrait pas debout.`,
      fig:k => ({ pts:{P:[0,0],S:[p.dx,0],F:[p.dx,p.F],G:[0,p.po],...(k > 0 ? { K:[p.dx,p.po] } : {})}, seg:[['PS',m(p.dx)],['SF',k > 0 ? '' : m(p.F),'gros'],['PG',m(p.po),'gros'],...(k > 0 ? [['GK',k > 1 ? m(p.dx) : '','fin'],['FK',k > 1 ? m(d) : '','gros']] : []),['FG',k > 3 ? '≈ ' + m(g) : '?','jaune']], droit:k > 0 ? ['P','S','K'] : ['P','S'], plein:[k > 0 ? 'GKF' : 'PSFG'] }),
      q:[ placer(`Je cherche la longueur FG de la guirlande. Mais il n'y a pas de triangle rectangle sur le schéma ! Lequel faut-il faire apparaître pour commencer la rédaction ?`, LIGNES('On a', 2), [[`Soit K le point de [FS] à la même hauteur que G.`, 'a'], [`Le triangle FKG est rectangle en K.`, 'a']],
            [[`Le triangle FSG est rectangle en S.`, `L'angle droit en S est entre [FS] et le sol, mais G n'est pas au sol. Trace [SG] sur ton brouillon : l'angle est-il encore droit ?`], [`Le triangle PSG est rectangle en P.`, `C'est vrai, mais la guirlande [FG] n'est pas un côté de ce triangle.`]],
            { bloc:true, part:'a', piste:`Sur ton brouillon, trace la ligne horizontale qui part de G. Que rencontre-t-elle ?`, cor:TAG('On a', `soit K le point de [FS] à la même hauteur que G. Le triangle FKG est rectangle en K.`) }),
          num(`Dans « On a », il faut aussi les longueurs connues. La maison mesure ${m(p.F)} de haut, de S à F. Quelles sont les longueurs GK et FK ?`, [['GK =', p.dx, 'm', []], ['FK =', d, 'm', [[p.F, `C'est toute la hauteur de la maison. Le point K n'est pas au sol.`], [p.po, `C'est la hauteur du poteau, donc la longueur KS. On cherche FK.`], [net(p.F + p.po), `[FK] est un morceau de [FS] : il ne peut pas être plus long.`]]]],
            { part:'a', piste:`GKSP est un rectangle. Quels côtés ont la même longueur ?`, cor:`<div class="suite">GK = PS = ${m(p.dx)}<br>FK = ${fr(p.F)} − ${fr(p.po)} = ${m(d)}<br>Hypoténuse : [FG]<br>On cherche : FG</div>` }),
          placer(`Quelle propriété, et quelle égalité ?`, PART('Or', `d'après {{0}} :<div class="l">{{1}}</div>`), [TH, `${car('FG')} = ${car('FK')} + ${car('GK')}`], [[RE, RECI], [CO, CONT], [`${car('FK')} = ${car('FG')} + ${car('GK')}`, `[FK] touche l'angle droit : ce n'est pas l'hypoténuse.`], [`FG = FK + GK`, `Il manque les carrés : le théorème parle des <b>carrés</b> des longueurs.`]],
            { part:'o', voir:true, piste:`Dans l'égalité, le carré de l'hypoténuse est seul.`, cor:TAG('Or', `d'après le théorème de Pythagore :` + eq) }),
          num(`Remplace et calcule. Quelle est la longueur FG ?`, [['FG =', g, 'm', [[net(d + p.dx), `Tu as additionné des longueurs. Dans un triangle rectangle, ce sont les carrés qu'on additionne.`], [s, `C'est le carré de la longueur cherchée. Il reste une étape.`]], e]],
            { part:'c', arr:'Arrondis au centimètre (deux chiffres après la virgule).', piste:`Remplace FK et GK par leurs longueurs dans l'égalité, puis pense à la dernière étape.`, cor:L(`${car('FG')} = ${car(fr(d))} + ${car(fr(p.dx))}`, `${car('FG')} = ${fr(c2(d))} + ${fr(c2(p.dx))}`, `${car('FG')} = ${fr(s)}`, `FG est une longueur, donc FG = ${rac(fr(s))} ≈\u00a0${fr(g)}.`) }),
          placer(`Dernière ligne du carnet ! Range la conclusion.`, LIGNES('Donc', 2), [[`FG a pour valeur exacte ${rac(fr(s))} m, soit environ ${fr(g)} m au centimètre.`, 'd'], [rep, 'd']], [[`FG a pour valeur exacte ${fr(g)} m.`, `${fr(g)} est un arrondi. La valeur exacte s'écrit avec la racine carrée.`], [`Le triangle FKG est rectangle.`, `On le savait déjà : c'est dans « On a ». La conclusion répond à la question posée.`]],
            { bloc:true, part:'d', piste:`La conclusion répond à la question : quelle est la longueur de la guirlande ?`, cor:TAG('Donc', exacte('FG', s, g, 'm') + rep) }),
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
