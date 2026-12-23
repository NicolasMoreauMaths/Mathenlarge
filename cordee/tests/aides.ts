import { chargerContenu, lireContenu } from "../src/content/load-node.ts";
import { verifierContenu } from "../src/content/validate.ts";
import { creerMoteur } from "../src/engine/moteur.ts";

export const contenu = chargerContenu();
export const M = creerMoteur(contenu);
/** Des cartes à partir de leurs nombres */
export const cartes = (...ns: number[]) => ns.map((n, i) => ({ uid: i + 1, n, bonus: null }));
/** Une étape prête à jouer, avec la main et les compagnons voulus */
export function etape(main: number[], compagnons: string[] = [], options: { rival?: string; code?: string } = {}) {
  const run = M.nouvellePartie({ difficulte: "rando", depart: "classique", code: options.code ?? "TEST" });
  M.demarrerEtape(run);
  run.compagnons = compagnons.map((id) => ({ id }));
  const m = run.manche!;
  m.rival = options.rival ?? null; m.meteo = null;
  m.main = main.map((n) => run.paquet.find((c) => c.n === n)!.uid);
  m.pioche = run.paquet.map((c) => c.uid).filter((u) => !m.main.includes(u));
  return { run, m, uids: m.main.slice() };
}
/** Le contenu après une modification, vérifié : pour tester la validation elle-même */
export function apres(modifier: (brut: any) => void) {
  const brut = structuredClone(lireContenu());
  modifier(brut);
  return verifierContenu(brut);
}
