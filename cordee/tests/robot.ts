// Un joueur automatique : il joue toujours la meilleure cordée et achète ce qu'il peut.
export type Etape = { rival: string | null; meteo: string | null; objectif: number; score: number; pieces: number; question: string; compagnons: string };

export function jouerPartie(M: any, options: { difficulte: string; depart: string; code: string; classe: string | null }, max = 14): { run: any; etapes: Etape[] } {
  const run = M.nouvellePartie(options), etapes: Etape[] = [];
  while (etapes.length < max) {
    const m = M.demarrerEtape(run);
    while (M.etatManche(run) === "encours") {
      const top = M.meilleureMain(run);
      // une première cordée faible : on échange d'abord des cartes
      if (m.echanges > 0 && top.best.res.total * m.cordees < m.objectif - m.score) M.echanger(run, m.main.filter((u: number) => !top.uids.includes(u)).slice(0, 3));
      M.jouer(run, M.meilleureMain(run).uids);
    }
    const gagne = M.etatManche(run) === "gagne";
    if (gagne) M.terminerEtape(run);
    etapes.push({ rival: m.rival, meteo: m.meteo, objectif: m.objectif, score: m.score, pieces: run.pieces, question: gagne ? run.refuge.question.enonce : "", compagnons: run.compagnons.map((c: any) => c.id + (c.fin ? "+" + c.fin : "")).join(" ") });
    if (!gagne) break;
    M.repondreQuestion(run, run.refuge.question.bonne);
    for (const i of [0, 1, 2]) M.acheterCompagnon(run, i);
    M.acheterOutil(run, 0, run.paquet[0].uid); M.acheterFiche(run, 0); M.relancer(run); M.acheterCompagnon(run, 0);
    M.etapeSuivante(run);
  }
  return { run, etapes };
}
