// node tests/simuler.js : fait jouer des combats par l'ordinateur et vérifie les règles au passage.
import { readFileSync } from "node:fs";
import { creerCombat } from "../moteur.js";
const D = JSON.parse(readFileSync(new URL("../donnees.json", import.meta.url)));
const N = 5000, [a, b] = D.combattants;
for (const [moi, lui] of [[a, b], [b, a]]) for (const style of ["réfléchi", "au hasard"]) {
  let gagnes = 0, tours = 0, min = 99, max = 0;
  for (let i = 0; i < N; i++) {
    const c = creerCombat(D, moi, lui); let t = 0;
    while (!c.fini) {
      const l = c.libres("joueur");
      const evts = c.tour(style === "réfléchi" ? c.choisir("joueur") : l[Math.floor(Math.random() * l.length)] ?? D.regles.attaque_de_secours);
      for (const e of evts) {
        if (e.pv !== undefined && !(e.pv >= 0 && e.pv <= c[e.camp].max)) throw new Error("PV hors bornes " + JSON.stringify(e));
        const phrase = (e.texte ?? "").replace(/\{(\w+)\}/g, (_, k) => e.valeurs?.[k] ?? `{${k}}`);
        if (/[{}]|undefined/.test(phrase)) throw new Error("Phrase incomplète : " + phrase);
      }
      if (++t > 200) throw new Error("Combat sans fin");
    }
    gagnes += c.fini === "gagne"; tours += t; min = Math.min(min, t); max = Math.max(max, t);
  }
  console.log(`${moi} contre ${lui}, joueur ${style} : ${(100 * gagnes / N).toFixed(0)} % gagnés, ${(tours / N).toFixed(1)} tours (${min} à ${max})`);
}
