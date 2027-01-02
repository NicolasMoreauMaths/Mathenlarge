// node essais.mjs : chaque commande est faisable, et le hasard aussi.
import { AFFAIRES, auHasard } from './affaires.js'; import { etats, solutions, juger, nb } from './regles.js';
let n = 0; const mal = [];
for (const a of AFFAIRES) a.etapes.forEach((t, i) => { const E = etats[t.o](t), S = solutions(t), dep = t.juge(t.e0).every(x => x.ok); n++;
  if (!S.length) mal.push(a.id + i + ' impossible'); const e = S[0]; if (e) { const r = juger(t, e, t.vrai(e).map(x => nb(x))); if (!r.ok) mal.push(a.id + i + ' refuse la bonne réponse ' + JSON.stringify(r)); t.bilan(e); if (t.vrai(e).some(x => Math.abs(x * 100 - Math.round(x * 100)) > 1e-6 && !t.tol)) mal.push(a.id + i + ' nombre trop long ' + t.vrai(e)); }
  console.log(a.id, i + 1, `${S.length}/${E.length}`, JSON.stringify(S.slice(0, 4)), e ? t.vrai(e).map(x => nb(x)).join(' ; ') : '', dep ? 'DÉJÀ BON AU DÉPART' : ''); });
// Jamais d'un coup de maximum (ni de minimum), et toujours un effet à calculer.
const BOUT = { axe: t => { const E = etats.axe(t); return [E[0], E.at(-1)]; }, echelle: t => [etats.echelle(t)[0], etats.echelle(t).at(-1)], image: t => [etats.image(t)[0], etats.image(t).at(-1)], resume: t => t.d.invite ? [{ q: 'moyenne', x: 0 }, { q: 'moyenne', x: t.d.invite }] : [] };
const bout = (t, n) => { if (t.demasque) return; for (const e of BOUT[t.o]?.(t) || []) if (t.juge(e).every(x => x.ok)) mal.push(n + ' passe au bout : ' + JSON.stringify(e)); if (['axe', 'echelle', 'image'].includes(t.o) && !t.calcul) mal.push(n + ' sans calcul'); };
AFFAIRES.forEach(a => a.etapes.forEach((t, i) => bout(t, a.id + i)));
const vu = {}; for (let i = 0; i < 4000; i++) { const t = auHasard(), S = solutions(t); bout(t, 'hasard ' + t.fab); vu[t.fab] ??= [1e9, 0]; vu[t.fab] = [Math.min(vu[t.fab][0], S.length), Math.max(vu[t.fab][1], S.length)]; if (!S.length) mal.push('hasard ' + t.fab); if (S[0] && !juger(t, S[0], t.vrai(S[0]).map(x => nb(x))).ok) mal.push('hasard refuse ' + t.fab + t.vrai(S[0])); }
console.log(vu); console.log(mal.length ? mal.slice(0, 20) : n + ' commandes, 0 impossible'); process.exit(mal.length ? 1 : 0);
