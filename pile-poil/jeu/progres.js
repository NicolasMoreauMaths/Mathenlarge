// La partie de l'élève, gardée sur son appareil, et ce qui se gagne
import { pourClasse, COMMANDES } from './commandes.js';
const CLE = 'mathenlarge_pile_poil', neuve = () => ({ v: 1, classe: 0, jours: {}, etoiles: {}, pieces: 0, a: { creme: 1, hachoir: 1 }, couteau: 'hachoir', deco: 'creme', faits: {}, feu: 0, reg: { musique: .6, bruits: .8 } });
export const lire = () => { try { const p = JSON.parse(localStorage.getItem(CLE)); if (p?.v === 1) { const n = neuve(); return { ...n, ...p, a: { ...n.a, ...p.a }, reg: { ...n.reg, ...p.reg } }; } } catch { /* partie illisible : on repart */ } return neuve(); };
export const garder = x => { try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* navigation privée */ } };
export const COUTEAUX = { hachoir: { nom: 'Le hachoir', m: 'cooking-knife-chopping', prix: 0 }, chef: { nom: 'Le couteau de chef', m: 'cooking-knife', prix: 80 }, table: { nom: 'Le couteau de table', m: 'utensil-knife', prix: 120 }, pelle: { nom: 'La pelle à tarte', m: 'cake-slicer', prix: 200 }, fromage: { nom: 'Le coupe-fromage', m: 'cheese-slicer', prix: 300 }, roulette: { nom: 'La roulette à pizza', m: 'pizza-cutter', prix: 450 } };
export const DECOS = { creme: { nom: 'Crème fouettée', m: 'whipped-cream', e: 4, prix: 0 }, fraise: { nom: 'Fraises', m: 'strawberry', e: 3.4, prix: 100 }, cookie: { nom: 'Mini-cookies', m: 'cookie-chocolate', e: 4, prix: 180 }, donut: { nom: 'Mini-donuts', m: 'donut-sprinkles', e: 2.2, prix: 350 } };
/** L'ordre des nouveautés : un départ facile, puis les commandes de la classe, puis les autres */
export const ordre = c => ['egales', ...pourClasse(c).filter(k => k !== 'egales').sort((a, b) => COMMANDES[a].classe - COMMANDES[b].classe)];
/** Le programme d'un service : une nouveauté, deux révisions, un coup de feu, et un banquet tous les trois services */
export function programme(classe, jour, h) {
  const O = ordre(classe), n = O[jour - 1], vus = O.slice(0, Math.min(jour - 1, O.length)), S = [], r = n ? vus : O, tire = h.m(r);
  if (n) S.push([n, 0]); if (tire[0]) S.push([tire[0], 1]); if (n) S.push([n, 1]); if (tire[1]) S.push([tire[1], 1]); if (!n) S.push([tire[2] || tire[0], 1]); if (S.length < 3) S.push([O[1], 0]);
  S.push(['feu', Math.min(2, Math.floor(jour / 3))]); if (jour % 3 === 0) S.push(['banquet', jour > 6 ? 1 : 0]); return S;
}
/** Les succès rapportent de l'XP sur le site, une seule fois chacun */
export const crediter = x => { const o = {}; for (const c in x.jours) for (let j = 1; j <= x.jours[c] && j <= ordre(+c).length; j++) o[`service-${c}-${j}`] = 10; for (const f in x.faits) o[f] = 15; try { return window.mlXpAteliers?.crediter('pile-poil', o) || 0; } catch { return 0; } };
