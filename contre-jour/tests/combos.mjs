// Joue les enchaînements annoncés dans le jeu et vérifie qu'ils touchent jusqu'au bout. Usage : node tests/combos.mjs
import { Combat, T } from '../js/moteur.js'; let faux = 0;
const essai = (id, nom, masque, attendu, dist = 1.2, x0 = 0) => {
  const c = new Combat(id, id === 'kael' ? 'nyx' : 'kael', { entrainement: true }); while (c.phase !== 'combat') c.pas([0, 0]); c.j[0].x = x0; c.j[1].x = x0 + dist; const L = [], ev = []; let max = 0, deg = 0;
  for (let i = 0; i < 420; i++) { c.pas([masque(i, c), 0]); for (const e of c.ev) { if (e.type === 'touche') L.push(e.coup); else if (/mur|rebond|contre/.test(e.type)) L.push('(' + e.type + ')'); } c.ev.length = 0; if (c.j[0].combo >= max) { max = c.j[0].combo; deg = Math.max(deg, c.j[0].comboDeg); } if (max && !c.j[0].combo) break; }
  const ok = max >= attendu; if (!ok) faux++; console.log(ok ? 'ok ' : 'NON', id, nom.padEnd(26), `${max} coups, ${deg} dégâts :`, L.join(' '));
};
const martele = (b, n = 7) => i => i % n < 3 ? b : 0, suite = L => { let k = 0, vu = 0; return (i, c) => { const p = c.j[0]; if (k < L.length && (k === 0 ? i === 1 : p.touche && p.nomCoup !== vu && i % 2)) { vu = k ? p.nomCoup : 0; return L[k++]; } return 0; }; };
for (const id of ['kael', 'nyx']) for (const d of [.9, 1.3]) {
  essai(id, `marteler Léger à ${d} m`, martele(T.P), 5, d); essai(id, `marteler Moyen à ${d} m`, martele(T.K), 6, d); essai(id, `marteler Lourd à ${d} m`, martele(T.L), 2, d);
  essai(id, 'marteler lentement Léger', martele(T.P, 15), 4, d); essai(id, 'J K L', suite([T.P, T.K, T.L]), 3, d); essai(id, 'J K L + avant spécial', suite([T.P, T.K, T.L, T.D | T.S]), 4, d);
  essai(id, 'bas+L puis moyen', (i, c) => i < 3 ? T.B | T.L : c.j[0].touche || c.j[0].y > 0 ? martele(T.K)(i) : 0, 3, d); essai(id, 'J J ultime', (i, c) => { if (i === 0) c.j[0].energie = 100; return suiteX(i, c); }, 9, d); essai(id, 'Lourd près du mur', martele(T.L), 2, d, 3.5);
}
function suiteX(i, c) { const p = c.j[0]; return i === 1 ? T.P : p.nomCoup === 'P' && p.touche && i % 2 ? T.P : p.nomCoup === 'P2' && p.touche && i % 2 ? T.X : 0; }
process.exitCode = faux ? 1 : 0;
