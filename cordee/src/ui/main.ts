// Démarrage du jeu.
import { D, E, P, t } from "./contexte.ts";
import { ecran, presenterEquipe } from "./accueil.ts";
import { ouvrirIntro } from "./bilan.ts";
import { montrerSon } from "./carnet.ts";
import { installerCommandes } from "./commandes.ts";
import { installerGlisser } from "./deplacer.ts";
import { afficherManche } from "./etape.ts";
import { $, fermer, fermerFiche } from "./page.ts";
import { evenement, quetes } from "./progression.ts";
import { afficherRefuge } from "./refuge.ts";
import { profil } from "./sauvegarde.ts";
import { mesurerSon } from "./sons.ts";

const avecTexte = (icone: string, cle: string) => `${D.icone(icone)} <span>${t(cle)}</span>`;
const DEPART: Record<string, string> = {
  btnCarnet: avecTexte("carnet", "page.carnet"), btnMenu: D.icone("menu"), btnPaquet: avecTexte("paquet", "jeu.paquet"), btnLoupe: avecTexte("loupe", "jeu.loupe"), btnIndice: avecTexte("indice", "jeu.indice"),
  btnJouer: `${D.icone("corde")} ${t("jeu.jouer")}`, btnEchanger: `${D.icone("echange")} ${t("jeu.echanger")}`,
  icoCordees: D.icone("corde"), icoEchanges: D.icone("echange"), icoPieces: P,
  cordeeDecor: D.decorCordee(), // une petite cordée de grimpeurs sur la crête du décor
  legende: t("jeu.reperes"),
};
for (const [id, html] of Object.entries(DEPART)) $(id).innerHTML = html;
montrerSon();
installerCommandes();
installerGlisser();
presenterEquipe();
ecran("titre");

// Pour les essais automatiques
Object.assign(window, {
  __cordee: {
    run: () => E.run, profil, mesurerSon, quetes, evenement, occupe: () => E.occupe, sel: () => E.sel.slice(),
    rafraichir: () => { const { run } = E; if (run!.phase === "refuge") afficherRefuge(); else if (run!.manche) afficherManche(); },
    intro: () => { const run = E.run!; fermer(); fermerFiche(); E.occupe = false; run.manche = null; run.refuge = null; run.phase = "intro"; ouvrirIntro(); },
  },
});
