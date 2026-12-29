// « Dans ton cahier » : à la fin de chaque mission, la même chose, écrite comme en cours. L'élève complète, puis garde la page.
import { $, el, bouton, riche } from './ui.js';
import { icone } from './icones.js';

const TC = ['1ere_ch4_lecon1.html', 'Second degré'], S1 = ['1erespe_ch1_lecon1.html', 'Second degré : racines et signe'], S3 = ['1erespe_ch3_lecon1.html', 'Forme canonique et discriminant'], S4 = ['1erespe_ch3_lecon2.html', 'Signe et choix de la forme'];
export const lecon = (x, n) => x.classe === '1erespe' ? P[n].spe : TC;
// l : une ligne écrite. t : une ligne à compléter (@ : le trou), r : réponses proposées, b : la bonne, non : ce qu'on répond à l'erreur.
export const P = {
  1: { spe: S3, notion: 'Lire le sommet d\u2019une parabole', enonce: 'La fusée suit la courbe de $f(x)=-0{,}5(x+6)^2+15$. Où éclate-t-elle ?',
    L: [{ l: '$f(x)$ est écrite sous <b>forme canonique</b> : $a(x-\\alpha)^2+\\beta$.' }, { t: 'La parenthèse $(x+6)$ vaut $0$ quand $x=-6$, donc $\\alpha=$ @.', r: ['$6$', '$-6$'], b: 1, non: 'Remplace $x$ par $6$ : $6+6=12$, pas $0$.' }, { t: 'Il reste alors $\\beta=$ @.', r: ['$15$', '$-0{,}5$'], b: 0, non: '$-0{,}5$ est le nombre $a$ : il multiplie le carré.' }, { t: 'Comme $a=-0{,}5<0$, la parabole est ouverte vers le bas : $f$ a un @.', r: ['minimum', 'maximum'], b: 1, non: 'Ouverte vers le bas, comme une fusée : le sommet est le point le plus haut.' }, { l: 'Donc le maximum de $f$ est $15$, atteint en $x=-6$. La fusée éclate au sommet $S(-6\\,;\\,15)$, à $15$ m de haut.' }],
    retenir: 'La courbe de $f(x)=a(x-\\alpha)^2+\\beta$ est une <b>parabole</b> de <b>sommet</b> $S(\\alpha\\,;\\,\\beta)$.' },
  2: { spe: S1, notion: 'Trouver les racines et l\u2019axe de symétrie', enonce: 'La fusée suit la courbe de $f(x)=-0{,}5(x+8)(x-4)$. Où est-elle au ras de l\u2019eau ?',
    L: [{ l: '$f(x)$ est écrite sous <b>forme factorisée</b>. On résout $f(x)=0$.' }, { t: 'Un produit est nul si et seulement si @ est nul.', r: ['l\u2019un de ses facteurs', 'chacun de ses facteurs'], b: 0, non: 'Essaie $x=4$ : un seul facteur vaut $0$, et le produit vaut déjà $0$.' }, { t: '$x+8=0$ ou $x-4=0$, donc $x=$ @ ou $x=4$.', r: ['$8$', '$-8$'], b: 1, non: '$8+8=16$, pas $0$.' }, { l: 'Les <b>racines</b> de $f$ sont $-8$ et $4$ : la fusée part de $-8$ et retombe en $4$.' }, { t: 'L\u2019axe de symétrie passe au milieu des racines : $x=\\dfrac{-8+4}{2}=$ @.', r: ['$-2$', '$-6$'], b: 0, non: '$-8+4=-4$, et la moitié de $-4$ est $-2$.' }],
    retenir: 'Les racines de $f(x)=a(x-x_1)(x-x_2)$ sont $x_1$ et $x_2$. Le sommet est au milieu : $x=\\dfrac{x_1+x_2}{2}$.' },
  3: { spe: S1, notion: 'Calculer une image, comprendre le nombre $a$', enonce: 'La fusée suit la courbe de $f(x)=-0{,}25x^2+30$. À quelle hauteur passe-t-elle en $x=8$ ?',
    L: [{ l: 'On calcule l\u2019<b>image</b> de $8$ par $f$ : on remplace $x$ par $8$.' }, { t: '$f(8)=-0{,}25\\times8^2+30=-0{,}25\\times$ @ $+\\,30$', r: ['$16$', '$64$'], b: 1, non: '$8^2=8\\times8$, pas $8\\times2$.' }, { t: 'Donc $f(8)=$ @.', r: ['$14$', '$46$'], b: 0, non: 'Le nombre $a$ est négatif : on enlève $16$ à $30$.' }, { l: 'En $x=8$, la fusée passe à $14$ m de haut.' }, { t: 'Avec $-1$ à la place de $-0{,}25$, la parabole serait plus @.', r: ['serrée', 'ouverte'], b: 0, non: 'Avec $-1$, elle descend quatre fois plus vite quand on s\u2019éloigne du sommet.' }],
    retenir: 'Si $a<0$, la parabole est ouverte vers le bas. Si $a>0$, vers le haut. Plus $a$ est loin de $0$, plus elle est serrée.' },
  4: { spe: S4, notion: 'Choisir la bonne forme', enonce: 'Une fonction, trois écritures : $f(x)=-0{,}5x^2+2x+16$, $f(x)=-0{,}5(x-8)(x+4)$ et $f(x)=-0{,}5(x-2)^2+18$.',
    L: [{ t: 'Je cherche $f(0)$ : je prends la forme @, et $f(0)=16$.', r: ['développée', 'canonique'], b: 0, non: 'Avec quelle forme les termes en $x$ disparaissent-ils quand $x=0$ ?' }, { t: 'Je cherche les racines : je prends la forme @, et je trouve $8$ et $-4$.', r: ['développée', 'factorisée'], b: 1, non: 'On cherche où un produit est nul.' }, { t: 'Je cherche le maximum : je prends la forme canonique, et c\u2019est @.', r: ['$2$', '$18$'], b: 1, non: '$2$ dit où le maximum est atteint. Le maximum est une hauteur.' }, { l: 'Le maximum de $f$ est $18$, atteint en $x=2$.' }],
    retenir: 'Développée : $f(0)$. Factorisée : les racines et le signe. Canonique : le sommet.' },
  5: { spe: S4, notion: 'Résoudre $f(x)>k$', enonce: '$f(x)=-0{,}25(x+2)^2+35$. Où la fusée est-elle à plus de $10$ m de haut ?',
    L: [{ l: 'On résout l\u2019<b>inéquation</b> $f(x)>10$. On cherche d\u2019abord les limites : $f(x)=10$.' }, { t: '$-0{,}25(x+2)^2=-25$, donc $(x+2)^2=$ @.', r: ['$100$', '$-100$'], b: 0, non: 'Moins divisé par moins : le quotient est positif. Et un carré n\u2019est jamais négatif.' }, { t: 'Deux nombres ont pour carré $100$ : $x+2=10$ ou $x+2=-10$, donc $x=8$ ou $x=$ @.', r: ['$-8$', '$-12$'], b: 1, non: 'On enlève $2$ à $-10$.' }, { t: 'La parabole est ouverte vers le bas : elle est au-dessus de la droite $y=10$ @ ces deux valeurs.', r: ['entre', 'à l\u2019extérieur de'], b: 0, non: 'Pense au voilier : où était-il à l\u2019abri, sous la trajectoire ?' }, { l: '$S=\\,]{-12}\\,;\\,8[$. Les crochets sont ouverts : en $-12$ et en $8$, la hauteur est exactement $10$ m, pas plus.' }],
    retenir: 'Résoudre $f(x)>k$, c\u2019est chercher où la courbe est <b>au-dessus de la droite</b> $y=k$. Les limites sont les solutions de $f(x)=k$.' },
  6: { spe: S3, notion: 'Lire vite, sans se tromper de signe', enonce: 'Deux formules à lire sans calcul : $f(x)=-0{,}5(x+7)^2+25$ et $g(x)=-0{,}2(x-3)(x+9)$.',
    L: [{ t: 'Le maximum de $f$ est $25$, atteint en $x=$ @.', r: ['$7$', '$-7$'], b: 1, non: 'Quelle valeur de $x$ annule $x+7$ ?' }, { t: 'Les racines de $g$ sont @.', r: ['$-3$ et $9$', '$3$ et $-9$'], b: 1, non: 'Remplace $x$ par $9$ dans $x+9$ : tu trouves $18$.' }],
    retenir: 'Devant une parenthèse, une seule question : <b>quelle valeur de $x$ l\u2019annule ?</b>' },
  7: { spe: S4, notion: 'Retrouver une fonction', enonce: 'Une fusée part de $x=2$ et culmine à $32$ m en $x=10$. Quelle est sa formule ?',
    L: [{ t: 'On connaît le sommet : on écrit la forme @.', r: ['canonique', 'factorisée'], b: 0, non: 'Quelle forme montre le sommet ?' }, { l: '$f(x)=a(x-10)^2+32$. Il reste à trouver $a$.' }, { t: 'Au départ, la fusée est au ras de l\u2019eau : $f(2)=$ @.', r: ['$32$', '$0$'], b: 1, non: '$32$ m, c\u2019est la hauteur au sommet.' }, { l: 'Or $f(2)=a\\times(-8)^2+32=64a+32$.' }, { t: 'Donc $64a=-32$, et $a=$ @.', r: ['$-0{,}5$', '$-2$'], b: 0, non: 'On divise $-32$ par $64$, pas l\u2019inverse.' }, { l: '$f(x)=-0{,}5(x-10)^2+32$' }],
    retenir: 'On choisit la forme avec ce qu\u2019on connaît (sommet ou racines). Un point de plus donne $a$.' },
};
const lien = (x, n) => { const [u, t] = lecon(x, n); return `<a class="lecon" href="../${u}" target="_blank" rel="noopener">${icone('suite')}<span>Leçon : ${t}</span></a>`; };

/** La page à compléter. Se ferme avec « Continuer ». */
export function dansTonCahier(j, n) {
  return j.p(ok => {
    const q = P[n], z = $('#cahier'); $('#pupitre').hidden = $('#parole').hidden = true; z.hidden = false; z.innerHTML = `<div class="page"><h2>Dans ton cahier</h2><p class="notion">${riche(q.notion)}</p><p class="enonce">${riche(q.enonce)}</p><div class="lignes"></div></div>`; const page = z.firstChild, L = page.querySelector('.lignes'); z.scrollTop = 0; let i = 0;
    const bas = e => requestAnimationFrame(() => e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    const suite = () => {
      const s = q.L[i++]; if (!s) { page.append(el('p', 'retenir', `<b>À retenir</b>${riche(q.retenir)}`)); const f = el('div', 'fin', lien(j.x, n)), b = bouton('Continuer' + icone('suite'), 'suite', () => { j.son.clic(); z.hidden = true; ok(); }); f.append(b); page.append(f); bas(f); return; }
      if (s.l) { L.append(el('p', '', riche(s.l))); return suite(); }
      const [a, b] = s.t.split('@'), p = el('p', '', `${riche(a)}<span class="trou">?</span>${riche(b)}`), r = el('div', 'reponses'), dit = el('p', 'non'); L.append(p, r);
      s.r.forEach((t, k) => { const u = el('button', '', riche(t)); u.onclick = () => { if (k !== s.b) { u.disabled = true; j.son.fx('faux', { v: .4 }); dit.innerHTML = riche(s.non); r.after(dit); bas(dit); return; } j.son.fx('juste', { v: .5 }); const v = p.querySelector('.trou'); v.innerHTML = riche(t); v.classList.add('plein'); r.remove(); dit.remove(); suite(); }; r.append(u); }); if (i > 1) bas(r);
    }; suite();
  });
}
/** Le cahier relié : tout ce qui a été appris, notion par notion. */
export function monCahier(j, titre = 'Mon cahier') {
  j.fenetre(titre, d => { const g = el('div', 'carnet'); for (const n of Object.keys(P)) if (j.x.finis[n]) g.append(el('div', 'fiche', `<h3>${riche(P[n].notion)}</h3><p>${riche(P[n].retenir)}</p>${lien(j.x, n)}`)); d.append(g); });
}
