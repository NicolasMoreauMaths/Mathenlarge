import { chargerContenu } from "../src/content/load-node.ts";
import { generateur } from "../src/engine/hasard.ts";
import { creerMoteur } from "../src/engine/moteur.ts";

export const contenu = chargerContenu();
export const copie = <T>(x: T): T => JSON.parse(JSON.stringify(x));
/** Un jeu tout neuf, avec un hasard et une horloge que l'on commande */
export function nouveauJeu(graine = 1, classe: string | null = "4e") {
  const horloge = { ms: new Date(2026, 8, 7, 10).getTime() }, moteur = creerMoteur(contenu, { maintenant: () => horloge.ms, rng: generateur(graine) });
  if (classe) moteur.partie.choisirClasse(contenu.classes.findIndex((c) => c.id === classe));
  return { ...moteur, horloge };
}
/** Ce que taperait un élève pour donner la bonne réponse */
export function taper(attendu: string): string {
  if (attendu.startsWith("facto:")) {
    const l: number[] = [];
    let n = +attendu.slice(6);
    for (let p = 2; n > 1; p++) while (n % p === 0) { l.push(p); n /= p; }
    return l.join(" × ");
  }
  if (attendu.startsWith("pow:")) return attendu.slice(4).replace(":", "^");
  return attendu.replace(".", ",");
}
