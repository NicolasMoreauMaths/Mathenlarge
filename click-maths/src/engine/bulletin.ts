// Le bulletin : ce que le jeu a retenu de chaque thème, pour l'élève et pour lui seul.
import type { Partie } from "./partie.ts";

export type Theme = { place: number; justes: number; reponses: number; dernieres: string; echelon: number; score: { justes: number; sur: number }; niveau: number };

export function creerBulletin(partie: Partie) {
  const { bulletin: B, reglages: R } = partie.contenu;

  /** échelon 0 : pas travaillé ; 1 : trop peu de réponses ; puis 2, 3, 4, 5 : les appréciations de bulletin.json */
  function theme(place: number): Theme {
    const s = partie.s, justes = s.good[place]!, reponses = justes + s.err[place]!, dernieres = s.rc[place]!.replace(/[^01]/g, "").slice(-B.dernieresReponses);
    const score = dernieres.length >= B.reponsesMinimum ? { justes: [...dernieres].filter((c) => c === "1").length, sur: dernieres.length } : { justes, sur: reponses };
    let echelon = 0;
    if (reponses) echelon = reponses < B.reponsesMinimum ? 1 : 1 + B.appreciations.filter((a) => score.justes / score.sur >= a.reussite).length;
    // niveau atteint : le plus haut où l'élève a réussi un défi entier
    let niveau = -1;
    for (const n of [0, 1, 2]) if (s.gt[3 * place + n]! >= R.defi.reussites) niveau = n;
    if (s.own[place]! > 0) niveau = Math.max(niveau, Math.min(2, Math.floor((s.own[place]! - 1) / R.defi.exemplairesParNiveau)));
    return { place, justes, reponses, dernieres, echelon, score, niveau: s.mas[place] ? 2 : niveau };
  }
  const themesDe = (classe: number) => partie.ordre.filter((i) => partie.rangClasse[i] === classe).map(theme);
  const appreciation = (t: Theme) => (t.echelon === 0 ? B.aucuneReponse : t.echelon === 1 ? B.peuDeReponses : B.appreciations[t.echelon - 2]!.nom);

  /** L'avis général sur la classe : thème fort, thème à revoir, thèmes qui restent */
  function avis(classe: number) {
    const l = themesDe(classe), taux = (t: Theme) => t.score.justes / t.score.sur;
    return {
      vide: !l.some((t) => t.reponses),
      fort: l.filter((t) => t.echelon === 5).sort((a, b) => b.reponses - a.reponses)[0] ?? null,
      revoir: l.filter((t) => t.echelon === 2 || t.echelon === 3).sort((a, b) => taux(a) - taux(b))[0] ?? null,
      reste: l.filter((t) => t.echelon < 2).length,
      toutTresBien: l.every((t) => t.echelon === 5),
    };
  }
  /** Mention du conseil de classe (1, 2, 3…) : le score du brevet, plus un point si tous les thèmes sont au moins satisfaisants */
  function mention(bonnes: number): number {
    const points = bonnes + (themesDe(partie.s.lvl!).every((t) => t.echelon >= 4) ? B.pointSiToutSatisfaisant : 0);
    return Math.max(1, B.mentions.filter((m) => points >= m.points).length);
  }
  return { theme, themesDe, appreciation, avis, mention };
}
export type ModuleBulletin = ReturnType<typeof creerBulletin>;
