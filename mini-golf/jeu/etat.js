// La progression, gardée dans le navigateur de l'élève.
import { RAYONS } from './vestiaire.js';
import { FINAL } from './trous.js';
const CLE = 'mini-golf';
export const CLASSES = ['6e', '5e', '4e', '3e'];
const TENUE = { perso: 'b', balle: 'rouge', trace: 'simple', drapeau: 'rouge' };
const neuve = () => ({ v: 1, etoiles: { '6e': [], '5e': [], '4e': [], '3e': [] }, record: {}, jours: {}, suite: null, succes: [], aide: {}, faits: { sans: {}, jours: [] }, gagnes: [], vus: [], tenue: { ...TENUE }, reglages: { musique: .7, bruits: .8 } });
export const lire = () => { try { const p = JSON.parse(localStorage.getItem(CLE)); if (p?.v === 1) { const n = neuve(), x = { ...n, ...p, etoiles: { ...n.etoiles, ...p.etoiles }, faits: { ...n.faits, ...p.faits }, tenue: { ...n.tenue, ...p.tenue }, reglages: { ...n.reglages, ...p.reglages } }; for (const k in RAYONS) if (!RAYONS[k][1][x.tenue[k]]) x.tenue[k] = TENUE[k]; return x; } } catch { /* partie illisible : on repart */ } return neuve(); };
export const garder = x => { try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* navigation privée */ } };
/** Les étoiles repartent à zéro ; ce qui a été gagné (succès, tenues) reste. */
export const effacer = x => { Object.assign(x, neuve(), { reglages: x.reglages, succes: x.succes, gagnes: x.gagnes, vus: x.vus, tenue: x.tenue }); garder(x); };
/** Trois étoiles : du premier coup. Deux : calcul repris et juste. Une : fini au putter. */
export const total = (x, c) => x.etoiles[c].reduce((s, e) => s + (e || 0), 0), toutes = x => CLASSES.reduce((s, c) => s + total(x, c), 0);
const neuf = (x, c) => x.etoiles[c].slice(0, 9);
export const ouvert = (x, c, i) => i === 0 || !!x.etoiles[c][i - 1] || !!x.etoiles[c][i];
/** Les succès de la vitrine : [identifiant, nom, ce qu'il faut faire, icône, où en est l'élève : [fait, à faire]] */
export const HAUTS = [
  ['un', 'Trou en un', 'Rentre une balle du premier coup.', 'golf', x => [x.faits.un, 1]],
  ['dixieme', 'Au dixième', 'Trois calculs décimaux justes d\'affilée.', 'cible', x => [x.faits.dix, 3]],
  ['indice', 'Sans filet', 'Réussis les 9 trous d\'un parcours sans ouvrir un seul indice.', 'indice', x => [Math.max(0, ...Object.values(x.faits.sans).map(l => l.length)), 9]],
  ['effort', 'Au bout de l\'effort', 'Trouve ton erreur, corrige-la, et rentre la balle sans putter.', 'cahier', x => [x.faits.effort, 1]],
  ['slalom', 'Slalom', 'Passe entre deux animaux du premier coup.', 'slalom', x => [x.faits.slalom, 1]],
  ['barriere', 'Passage à niveau', 'Franchis trois barrières du premier coup.', 'barriere', x => [x.faits.barriere, 3]],
  ['fantomes', 'Chasseur de fantômes', 'Place cinq fantômes ou drapeaux justes, sans te tromper.', 'fantome', x => [x.faits.fantomes, 5]],
  ['angles', 'Au degré près', 'Trouve trois angles du premier coup.', 'angle', x => [x.faits.angles, 3]],
  ['encore', 'Encore une', 'Refais cinq trous avec d\'autres nombres, et réussis-les.', 'rejouer', x => [x.faits.encore, 5]],
  ['jour', 'Parcours du jour', 'Termine un parcours du jour.', 'jour', x => [x.faits.jours.length, 1]],
  ['trois', 'Habitué du club', 'Termine un parcours du jour, trois jours différents.', 'calendrier', x => [x.faits.jours.length, 3]],
  ['deux', 'Partenaires', 'Termine un parcours à deux.', 'deux', x => [x.faits.deux, 1]],
  ['final', 'Le grand trou', 'Termine un trou final.', 'trophee', x => [CLASSES.filter(c => x.etoiles[c][9]).length, 1]],
  ...CLASSES.flatMap(c => [
    [`${c}-fini`, 'Parcours fini', `Termine les 9 premiers trous de ${c}.`, 'drapeau', x => [neuf(x, c).filter(Boolean).length, 9]],
    [`${c}-parfait`, 'Sans faute', `Trois étoiles sur les 9 premiers trous de ${c}.`, 'etoile', x => [neuf(x, c).reduce((s, e) => s + (e || 0), 0), 27]],
    [`${c}-final`, FINAL[c].nom, `Trois étoiles au trou final de ${c}.`, 'couronne', x => [x.etoiles[c][9] || 0, 3]] ])
];
const fait = f => x => { const [a, b] = f(x); return (a || 0) >= b; };
const XP = { fini: 20, parfait: 40, final: 25 };
export const SUCCES = [...CLASSES.flatMap(c => [...Array(9)].map((_, i) => [`${c}-${i + 1}`, 5, x => (x.etoiles[c][i] || 0) >= 2])), ...HAUTS.map(h => [h[0], XP[h[0].split('-')[1]] || 10, fait(h[4])])];
/** Retient les succès obtenus et ce qu'ils débloquent ; renvoie ce qui est nouveau */
export const crediter = x => {
  const o = {}, neufs = []; for (const [id, xp, f] of SUCCES) { if (!x.succes.includes(id) && f(x)) { x.succes.push(id); if (HAUTS.some(h => h[0] === id)) neufs.push(id); } if (x.succes.includes(id)) o[id] = xp; }
  const T = toutes(x), lots = []; for (const r in RAYONS) for (const id in RAYONS[r][1]) { const a = RAYONS[r][1][id], k = r + '-' + id; if ((a.e || a.s) && !x.gagnes.includes(k) && (a.e ? T >= a.e : x.succes.includes(a.s))) { x.gagnes.push(k); lots.push([r, id]); } }
  try { window.mlXpAteliers?.crediter('mini-golf', o); } catch { /* sans le site autour */ } return { succes: neufs, lots };
};
export const possede = (x, r, id) => { const a = RAYONS[r][1][id]; return !(a.e || a.s) || x.gagnes.includes(r + '-' + id); };
/** Le parcours du jour : les mêmes neuf trous pour toute la classe, de plus en plus difficiles */
export const cleJour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const graineDe = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
