// La partie : gardée dans le navigateur, reprise à la manche près.
const CLE = 'bouquet_final_partie';
/** Le second degré est un chapitre de 1ère : il n'y a plus de parcours de 2nde. Une ancienne partie garde tout, on redemande seulement la classe (pour la bonne leçon). */
export const CLASSES = [['1erestc', '1ère tronc commun'], ['1erespe', '1ère spécialité']];
const neuve = () => ({ v: 1, classe: null, faits: {}, propres: {}, finis: {}, public: 14, cours: null, record: 0, spectacle: [], succes: [], reglages: { musique: .7, bruits: .8, image: 'auto' } });
export const lire = () => { try { const p = JSON.parse(localStorage.getItem(CLE)); if (p?.v === 1) { const n = neuve(); if (!CLASSES.some(c => c[0] === p.classe)) p.classe = null; return { ...n, ...p, reglages: { ...n.reglages, ...p.reglages } }; } } catch { /* partie illisible : on repart */ } return neuve(); };
export const garder = x => { try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* navigation privée */ } };
export const effacer = x => { const r = x.reglages; Object.assign(x, neuve(), { reglages: r, succes: x.succes, record: x.record }); garder(x); };
export const PIECES = [['pivoine', 'La pivoine', 0], ['palmier', 'Le palmier', 1], ['saule', 'Le saule pleureur', 2], ['anneau', "L'anneau", 3], ['crepitant', 'Le crépitant', 4], ['croisette', 'La croisette', 5], ['coeur', 'Le cœur', 6]];
export const gagnees = x => PIECES.filter(p => !p[2] || x.finis[p[2]]);
export const ordre = () => [1, 2, 3, 4, 5, 6, 7];
export const ouverte = (x, n) => n === 1 || !!x.finis[n] || (n <= 3 ? !!x.finis[n - 1] : n === 4 || n === 6 ? !!x.finis[3] : n === 5 ? !!x.finis[4] : !!x.finis[6]);
export const suivante = x => ordre(x).find(n => !x.finis[n]);
export const SUCCES = [
  ...[1, 2, 3, 4, 5, 6].map(n => ['m' + n, 20, x => x.finis[n]]), ['m7', 40, x => x.finis[7]],
  ['trois-nets', 15, x => Object.keys(x.propres).filter(k => x.propres[k]).length >= 3], ['net-10', 20, x => Object.keys(x.propres).filter(k => x.propres[k]).length >= 10], ['net-20', 30, x => Object.keys(x.propres).filter(k => x.propres[k]).length >= 20],
  ['nuit-15', 15, x => x.record >= 15], ['nuit-30', 25, x => x.record >= 30], ['nuit-50', 40, x => x.record >= 50],
];
export const crediter = x => { for (const [id, , f] of SUCCES) if (!x.succes.includes(id) && f(x)) x.succes.push(id); const o = {}; for (const [id, xp] of SUCCES) if (x.succes.includes(id)) o[id] = xp; try { window.mlXpAteliers?.crediter('bouquet-final', o); } catch { /* sans le site autour */ } };
