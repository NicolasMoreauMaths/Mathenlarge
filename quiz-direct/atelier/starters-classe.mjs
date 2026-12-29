// Les Starters 31 et 32 de 3e n'ont pas les mêmes questions dans la page de révision (3emelestarterfinal.html) et dans la page
// projetée en classe (3emelestarter31.html, 3emelestarter32.html). Le quiz suit la page projetée : énoncé, figure et correction
// sont lus dedans ; ici, seulement la réponse attendue et les erreurs expliquées. Première proposition = la bonne.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const nb = (j, u) => ({ k: 'nb', j, ...(u ? { u } : {}) });
const choix = (bon, ...l) => ({ k: 'qcm', c: [{ t: `$${bon}$`, ok: 1 }, ...l.map(([t, w]) => ({ t: `$${t}$`, w }))] });
const UN_CHIFFRE = 'En écriture scientifique, il y a un seul chiffre avant la virgule, et ce n’est pas zéro.';

export const CLASSE = {
  '3e-31': {
    1: nb('9'),
    2: choix('10^{4}', ['10^{3}', '$100^3 = (10^2)^3$ : on multiplie les exposants, $2 \\times 3 = 6$.'], ['10^{8}', 'L’exposant $-2$ est négatif : $6 + (-2) = 4$.'], ['10^{1}', '$100$ n’est pas $10$ : $100 = 10^2$.']),
    3: nb('13'),
    4: nb('260,21'),
    7: nb('5', 'cm'),
    8: choix('3 \\times 10^{8}', ['3 \\times 10^{2}', 'On soustrait les exposants : $5 - (-3) = 8$.'], ['3 \\times 10^{-8}', 'Vérifie le signe : $5 - (-3) = 8$.'], ['4 \\times 10^{8}', 'Les nombres se divisent : $6 \\div 2 = 3$.']),
    10: choix('4{,}58 \\times 10^{-3}', ['4{,}58 \\times 10^{3}', '$0{,}00458$ est plus petit que $1$ : l’exposant est négatif.'], ['45{,}8 \\times 10^{-4}', UN_CHIFFRE], ['4{,}58 \\times 10^{-2}', 'Vérifie l’exposant : $4{,}58 \\times 10^{-2} = 0{,}0458$.']),
  },
  '3e-32': {
    2: choix('10^{-3}', ['10^{3}', 'On soustrait l’exposant du bas à celui du haut : $1 - 4 = -3$.'], ['10^{5}', 'On divise par $10^4$ : on soustrait $4$, on ne l’ajoute pas.'], ['10^{-4}', '$(10^3)^2$ : on multiplie les exposants, $3 \\times 2 = 6$.']),
    4: choix('(3x-5)(3x+5)', ['(3x-5)^2', 'Un carré donnerait un double produit, ici il n’y en a pas.'], ['(9x-5)(9x+5)', '$9x^2$ est le carré de $3x$, pas de $9x$.'], ['(3x-25)(3x+25)', '$25$ est le carré de $5$.']),
    6: nb('-3,3'),
    7: choix('3{,}2 \\times 10^{4}', ['9{,}5 \\times 10^{7}', 'On n’ajoute pas les exposants dans une addition : calcule d’abord chaque nombre.'], ['9{,}5 \\times 10^{4}', 'Les puissances sont différentes : on ne peut pas ajouter $2{,}5$ et $7$ directement.'], ['32 \\times 10^{3}', UN_CHIFFRE]),
    8: nb('-1,5'),
    9: nb('11'),
  },
};

const PAGES = {};
function questions(n) {
  if (!PAGES[n]) {
    const t = readFileSync(join(dirname(fileURLToPath(import.meta.url)), `../../3emelestarter${n}.html`), 'utf8');
    const a = t.indexOf('const QUESTIONS = [');
    PAGES[n] = vm.runInNewContext(t.slice(a + 18, t.indexOf('\n];', a) + 2));
  }
  return PAGES[n];
}

/** La question n° i d'un Starter projeté, ou undefined si la page de révision convient. */
export function enClasse(niv, n, i) {
  const r = CLASSE[`${niv}-${n}`]?.[i];
  if (!r) return undefined;
  const q = questions(n)[i - 1], a = q.a.replace(/<span class="lab-block">.*?<\/span>\s*/, '');
  return { id: `${niv}-${n}-c${i}`, t: q.t, e: q.e, a, ...(q.f ? { f: q.f } : {}), ...(q.fc ? { fc: q.fc } : {}), ...(q.wide ? { l: 1 } : {}), r };
}
