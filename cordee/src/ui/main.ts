// Démarrage du jeu.
import { D, E, M, t } from "./contexte.ts";
import { ecran, presenterEquipe } from "./accueil.ts";
import { ouvrirIntro } from "./bilan.ts";
import { montrerSon } from "./carnet.ts";
import { installerCommandes } from "./commandes.ts";
import { installerGlisser } from "./deplacer.ts";
import { afficherManche } from "./etape.ts";
import { $, fermer, fermerFiche } from "./page.ts";
import { evenement, quetes, rattraperPasseport } from "./progression.ts";
import { afficherRefuge } from "./refuge.ts";
import { profil } from "./sauvegarde.ts";
import { crediterAnciens } from "./site.ts";
import { chargerEffets, installerParticules } from "./particules.ts";
import { habiller, prechargerCartes } from "./habillage.ts";
import { installerMontagne } from "./montagne.ts";
import { etatSons, installerSons } from "./sons.ts";
import { mesurerSon } from "./synthe.ts";

const DEPART: Record<string, string> = {
  retourSite: `${D.icone("fleche")}<span>${t("page.retour")}</span>`, btnCarnet: D.icone("carnet"), btnMenu: D.icone("menu"), btnIndice: D.icone("indice"),
};
habiller();
for (const [id, html] of Object.entries(DEPART)) $(id).innerHTML = html;
montrerSon();
installerParticules($("particules") as HTMLCanvasElement);
installerMontagne();
installerSons();
installerCommandes();
installerGlisser();
presenterEquipe();
ecran("titre");
crediterAnciens();
rattraperPasseport();
// le reste des images, une fois la page affichée
window.addEventListener("load", () => { chargerEffets(); prechargerCartes(); });

// Pour les essais automatiques
Object.assign(window, {
  __cordee: {
    run: () => E.run, neuf: M.creerCompagnon, profil, mesurerSon, etatSons, quetes, evenement, occupe: () => E.occupe, sel: () => E.sel.slice(),
    rafraichir: () => { const { run } = E; if (run!.phase === "refuge") afficherRefuge(); else if (run!.manche) afficherManche(); },
    intro: () => { const run = E.run!; fermer(); fermerFiche(); E.occupe = false; run.manche = null; run.refuge = null; run.phase = "intro"; ouvrirIntro(); },
  },
});
