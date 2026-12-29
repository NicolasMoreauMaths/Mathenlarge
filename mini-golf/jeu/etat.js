// La progression, gardée dans le navigateur de l'élève.
const CLE = 'mini-golf';
export const CLASSES = ['6e', '5e', '4e', '3e'];
const neuve = () => ({ v: 1, etoiles: { '6e': [], '5e': [], '4e': [], '3e': [] }, record: {}, jours: {}, suite: null, succes: [], aide: {}, reglages: { musique: .7, bruits: .8 } });
export const lire = () => { try { const p = JSON.parse(localStorage.getItem(CLE)); if (p?.v === 1) { const n = neuve(); return { ...n, ...p, etoiles: { ...n.etoiles, ...p.etoiles }, reglages: { ...n.reglages, ...p.reglages } }; } } catch { /* partie illisible : on repart */ } return neuve(); };
export const garder = x => { try { localStorage.setItem(CLE, JSON.stringify(x)); } catch { /* navigation privée */ } };
export const effacer = x => { Object.assign(x, neuve(), { reglages: x.reglages, succes: x.succes }); garder(x); };
/** Trois étoiles : du premier coup. Deux : calcul repris et juste. Une : fini au putter. */
export const total = (x, c) => x.etoiles[c].reduce((s, e) => s + (e || 0), 0);
export const ouvert = (x, c, i) => i === 0 || !!x.etoiles[c][i - 1] || !!x.etoiles[c][i];
export const SUCCES = CLASSES.flatMap(c => [
  ...[...Array(9)].map((_, i) => [`${c}-${i + 1}`, 5, x => (x.etoiles[c][i] || 0) >= 2]),
  [`${c}-fini`, 20, x => x.etoiles[c].filter(Boolean).length === 9], [`${c}-parfait`, 40, x => total(x, c) === 27]
]);
export const crediter = x => { const o = {}; for (const [id, xp, f] of SUCCES) { if (!x.succes.includes(id) && f(x)) x.succes.push(id); if (x.succes.includes(id)) o[id] = xp; } try { window.mlXpAteliers?.crediter('mini-golf', o); } catch { /* sans le site autour */ } };
/** Le parcours du jour : les mêmes neuf trous pour toute la classe, de plus en plus difficiles */
export const cleJour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const graineDe = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
