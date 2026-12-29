/* etapes.js — les façons de jouer. Une mission est une suite d'étapes. */
/* écrire une formule ; en : { 'D2:D9': '=B2*C2' } (la formule de la première cellule, puis recopiée) */
export const F = (q, en, o = {}) => ({ t: 'formule', q, en, ...o });
/* changer une donnée jusqu'à ce que « but » soit vrai */
export const D = (q, cellules, but, sol, o = {}) => ({ t: 'donnee', q, cellules: [].concat(cellules), but, sol, ...o });
/* cliquer sur la bonne cellule, ou sur toutes les bonnes */
export const C = (q, bon, o = {}) => ({ t: 'clic', q, bon: [].concat(bon), ...o });
/* répondre par un nombre ; rep : un nombre ou g => nombre */
export const N = (q, rep, o = {}) => ({ t: 'nombre', q, rep, ...o });
/* choisir ; la première proposition est la bonne, les autres sont [texte, pourquoi c'est faux] */
export const Q = (q, choix, o = {}) => ({ t: 'choix', q, choix, ...o });
/* prévoir la formule recopiée de « de » vers « vers » ; copie : la zone que le tableur remplit ensuite */
export const P = (q, de, vers, copie, o = {}) => ({ t: 'prevoir', q, de, vers, copie, ...o });
/* construire un graphique */
export const G = (q, noms, valeurs, sorte, o = {}) => ({ t: 'graphique', q, noms, valeurs, sorte, ...o });
/* sélectionner une plage */
export const Z = (q, bon, o = {}) => ({ t: 'plage', q, bon, ...o });
/* la petite fiche d'une notion nouvelle, au moment où on en a besoin */
export const NEUF = f => ({ t: 'fiche', f });
/* plusieurs manches tirées au hasard : cree(k) => { feuille?, etape } ; une erreur, et la manche est remplacée */
export const S = (n, cree) => ({ t: 'serie', n, cree });

export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const parmi = l => l[Math.floor(Math.random() * l.length)];
export const melange = l => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const suite = (a, b, pas = 1) => { const r = []; for (let v = a; v <= b + 1e-9; v += pas) r.push(Math.round(v * 1e6) / 1e6); return r; };
