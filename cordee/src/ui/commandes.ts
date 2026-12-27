// Ce que font les boutons, les cartes et le clavier.
import { E, M, R } from "./contexte.ts";
import { choisir, ecran, lancer, lancerDefi, majTitre, nouvelle, ouvrirDefi, ouvrirNouvelle, passerTuto, reprendre, suivreClasse } from "./accueil.ts";
import { allerTuto, ouvrirTuto } from "./aide.ts";
import { commencerEtape, ouvrirIntro } from "./bilan.ts";
import { ouvrirCompagnon, ouvrirLoupe, ouvrirRival } from "./briques.ts";
import { abandonner, basculerSon, changerVolume, demanderAbandon, ouvrirCarnet, ouvrirCredits, ouvrirMenu, ouvrirPaquet, ouvrirParcours } from "./carnet.ts";
import { definir, installerDefinition } from "./definition.ts";
import { installerSurvol } from "./survol.ts";
import { deplacerAuClavier, deplacerCompagnon } from "./deplacer.ts";
import { continuerEntrainement, lancerEntrainement, ouvrirEntrainement, repondreEntrainement } from "./entrainement.ts";
import { direAstuce, donnerIndice, echangerSelection, jouerSelection, majApercu, majEquipe, toucherCarte, trierMain } from "./etape.ts";
import { $, fermer, fermerFiche, vise } from "./page.ts";
import { ouvrirPasseport } from "./passeport.ts";
import { acheterFiche, afficherRefuge, appliquerOutil, entrerRefuge, ouvrirChoixCarte, recruter, relancer, repondre, viser } from "./refuge.ts";
import { profil, sauver, sauverProfil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import type { Reglage } from "./sons.ts";

const nombre = (b: HTMLElement, cle: string) => +b.dataset[cle]!;
function choixPreparation(quoi: "difficulte" | "depart" | "classe") {
  return (b: HTMLElement) => { choisir(quoi, b.dataset.id || null); son(b.classList.contains("verrou") ? "erreur" : "clic"); ouvrirNouvelle(true); };
}

/** data-action="…" → ce qui se passe */
const ACTIONS: Record<string, (b: HTMLElement) => void> = {
  "fermer": fermer,
  "fermer-fiche": fermerFiche,
  "titre": () => { fermer(); ecran("titre"); },
  "regles": () => ouvrirTuto(false),
  "tuto-suiv": () => allerTuto(1),
  "tuto-prec": () => allerTuto(-1),
  "onglet": (b) => ouvrirCarnet(b.dataset.onglet),
  "progres": () => { son("clic"); ouvrirCarnet("progres"); },
  "carnet": () => { son("fenetre"); ouvrirCarnet(); },
  "paquet": () => { son("fenetre"); ouvrirPaquet(); },
  "parcours": () => { son("fenetre"); ouvrirParcours(); },
  "credits": ouvrirCredits,
  "menu": ouvrirMenu,
  "loupe": () => { fermer(); basculerLoupe(); },
  // menu
  "volume": (b) => changerVolume(b.dataset.quoi as Reglage, nombre(b, "n")),
  "son": () => { basculerSon(); ouvrirMenu(); },
  "vitesse": () => { profil.vite = !profil.vite; sauverProfil(); ouvrirMenu(); },
  "guide": () => { profil.guide = !profil.guide; sauverProfil(); ouvrirMenu(); },
  "definitions": () => { profil.definitions = !profil.definitions; sauverProfil(); ouvrirMenu(); if (E.run?.manche && E.run.phase === "jeu" && !E.occupe) majApercu(); },
  "abandonner": demanderAbandon,
  "abandonner-oui": abandonner,
  // préparation
  "nouvelle": () => { fermer(); ecran("titre"); ouvrirNouvelle(); },
  "choisir-classe": choixPreparation("classe"),
  "choisir-niveau": choixPreparation("difficulte"),
  "choisir-paquet": choixPreparation("depart"),
  "lancer": lancer,
  "lancer-defi": lancerDefi,
  "defi-classe": (b) => { profil.classe = b.dataset.id || null; suivreClasse(); sauverProfil(); son("clic"); ouvrirDefi(true, true); majTitre(); },
  "defi-debut": () => { son("clic"); ouvrirDefi(true); },
  "repartir": () => { fermer(); reprendre(); },
  // passeport des refuges
  "passeport": () => { son("fenetre"); ouvrirPasseport(); },
  "passeport-mois": (b) => { son("fenetre"); ouvrirPasseport(nombre(b, "n"), true); },
  "passeport-defi": () => { son("clic"); ouvrirDefi(); },
  // entraînement
  "entrainement": () => { passerTuto(); son("clic"); ouvrirEntrainement(); },
  "entr-classe": (b) => { profil.classe = b.dataset.id || null; suivreClasse(); sauverProfil(); son("clic"); ouvrirEntrainement(); majTitre(); },
  "entr-lancer": (b) => { son("clic"); lancerEntrainement(b.dataset.theme || null); },
  "entr-repondre": (b) => repondreEntrainement(nombre(b, "i")),
  "entr-suite": continuerEntrainement,
  // étape
  "commencer": commencerEtape,
  "trier": trierMain,
  "definir": (b) => { if (!E.occupe) definir(b); },
  "gauche": (b) => deplacerCompagnon(nombre(b, "slot"), -1),
  "droite": (b) => deplacerCompagnon(nombre(b, "slot"), 1),
  "vendre": (b) => {
    const run = E.run!;
    M.vendreCompagnon(run, nombre(b, "slot"));
    son("piece"); fermerFiche(); sauver();
    if (run.phase === "refuge") { afficherRefuge(); return; }
    majEquipe();
    if (run.manche) majApercu();
  },
  // refuge
  "refuge": entrerRefuge,
  "repondre": (b) => repondre(nombre(b, "i")),
  "recruter": recruter,
  "fiche": acheterFiche,
  "outil": (b) => ouvrirChoixCarte(nombre(b, "idx")),
  "appliquer": appliquerOutil,
  "relancer": relancer,
  "suivant": () => { M.etapeSuivante(E.run!); ouvrirIntro(); },
};

function auClic(e: MouseEvent): void {
  if (E.vientDeGlisser) { e.preventDefault(); e.stopPropagation(); return; }
  const cible = vise(e, "#fenetre .compagnon[data-cible]") as HTMLButtonElement | null;
  if (cible && E.choix) { if (!cible.disabled) viser(cible, { slot: nombre(cible, "cible") }); return; }
  const b = vise(e, "[data-action]") as HTMLButtonElement | null;
  if (b) {
    if (b.disabled) return;
    const f = ACTIONS[b.dataset.action!];
    if (f) { f(b); return; }
  }
  const rival = vise(e, "[data-rival]");
  if (rival && !rival.classList.contains("vitrine") && rival.dataset.rival) { ouvrirRival(rival.dataset.rival); return; }
  const comp = vise(e, ".compagnon[data-comp]");
  if (comp && !comp.classList.contains("vitrine")) {
    const { comp: id, slot, offre } = comp.dataset;
    ouvrirCompagnon(id!, { slot: slot != null ? +slot : null, offre: offre != null ? +offre : null });
    return;
  }
  // Cartes dans une fenêtre : choix pour un outil, ou loupe
  const carte = vise(e, "#fenetre .grille-paquet .carte");
  if (carte) {
    if (E.avalerClic) { E.avalerClic = false; return; }
    if (E.choix) viser(carte, { uid: nombre(carte, "uid") }); else ouvrirLoupe(nombre(carte, "n"), nombre(carte, "uid"));
    return;
  }
  // Clic sur le voile : ferme
  if (e.target === $("loupe")) fermerFiche();
  else if (e.target === $("modale") && !$("modale").dataset.fixe) fermer();
}
function auClicMain(e: MouseEvent): void {
  const el = vise(e, ".carte");
  if (!el || E.occupe || !E.run?.manche || E.vientDeGlisser) return;
  if (E.avalerClic) { E.avalerClic = false; return; }
  if (E.loupeActive) ouvrirLoupe(nombre(el, "n"), nombre(el, "uid")); else toucherCarte(el);
}

/* ── Loupe : clic droit ou appui long sur n'importe quelle carte ── */
let minuterie: ReturnType<typeof setTimeout> | undefined;
export function oublierAppuiLong(): void { clearTimeout(minuterie); }
const CARTE = ".carte[data-n]", loupeSur = (el: HTMLElement) => ouvrirLoupe(nombre(el, "n"), +(el.dataset.uid ?? 0));
function installerLoupe(): void {
  document.addEventListener("contextmenu", (e) => {
    const el = vise(e, CARTE);
    if (el) { e.preventDefault(); loupeSur(el); }
  });
  document.addEventListener("pointerdown", (e) => {
    const el = vise(e, CARTE);
    if (!el || e.button) return;
    oublierAppuiLong();
    minuterie = setTimeout(() => {
      E.avalerClic = true;
      setTimeout(() => { E.avalerClic = false; }, 700);
      loupeSur(el);
    }, R.delais.appuiLong);
  });
  for (const ev of ["pointerup", "pointercancel", "scroll"]) document.addEventListener(ev, oublierAppuiLong, true);
  document.addEventListener("pointermove", (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) >= 6) oublierAppuiLong(); }, true);
}
function basculerLoupe(): void {
  const { run } = E;
  E.loupeActive = !E.loupeActive;
  $("btnLoupe").hidden = !E.loupeActive;
  document.body.classList.toggle("loupe-active", E.loupeActive);
  son("clic");
  if (run?.manche && !E.occupe && run.phase === "jeu") majApercu(E.loupeActive ? direAstuce("apercu.loupe_active") : null);
}

/* ── Clavier ── */
function auClavier(e: KeyboardEvent): void {
  const modale = !$("modale").hidden, loupe = !$("loupe").hidden, { run } = E, cible = e.target as Element | null;
  if (e.key === "Escape") {
    if (loupe) fermerFiche(); else if (modale && !$("modale").dataset.fixe) fermer();
    return;
  }
  if (cible && ["INPUT", "TEXTAREA"].includes(cible.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.shiftKey && (e.key === "ArrowLeft" || e.key === "ArrowRight") && run && !E.occupe && !modale && !loupe && cible) {
    if (deplacerAuClavier(cible, e.key === "ArrowLeft" ? -1 : 1)) { e.preventDefault(); return; }
  }
  if (E.entr?.q && modale && !loupe) {
    if (/^[1-9]$/.test(e.key) && +e.key <= E.entr.q.choix.length && E.entr.q.reponse == null) { repondreEntrainement(+e.key - 1); e.preventDefault(); }
    return;
  }
  if (modale || loupe || $("ecranJeu").hidden || !run?.manche || run.phase !== "jeu" || E.occupe) return;
  const { touches } = R;
  if (/^[0-9]$/.test(e.key)) {
    ($("main").children[e.key === "0" ? 9 : +e.key - 1] as HTMLElement | undefined)?.click();
    e.preventDefault();
    return;
  }
  switch (e.key.toUpperCase()) {
    case "ENTER":
      if (cible?.tagName === "BUTTON" && !cible.closest("#main")) return; // un bouton a le focus : il fait son travail
      e.preventDefault(); void jouerSelection(); return;
    case touches.echanger: void echangerSelection(); return;
    case touches.indice: donnerIndice(); return;
    case touches.loupe: basculerLoupe(); return;
  }
}

export function installerCommandes(): void {
  document.addEventListener("click", auClic);
  $("main").addEventListener("click", auClicMain);
  installerLoupe();
  installerDefinition();
  installerSurvol();
  document.addEventListener("keydown", auClavier);
  // toucher la table pendant le calcul l'accélère
  $("ecranJeu").addEventListener("pointerdown", () => { if (E.occupe) E.accelere = true; });
  const boutons: Record<string, () => void> = {
    btnJouer: jouerSelection, btnEchanger: echangerSelection, btnIndice: donnerIndice, btnDefi: () => ouvrirDefi(), btnEntr: () => ACTIONS["entrainement"]!($("btnEntr")), titreRang: () => ACTIONS["progres"]!($("titreRang")),
    btnPioche: () => ACTIONS["paquet"]!($("btnPioche")), btnLoupe: basculerLoupe, marque: () => ACTIONS["parcours"]!($("marque")), btnCarnet: () => ACTIONS["carnet"]!($("btnCarnet")), btnSon: basculerSon, btnMenu: ouvrirMenu,
    btnNouvelle: nouvelle, btnReprendre: reprendre, btnRegles: () => ouvrirTuto(false), btnPasseport: () => ACTIONS["passeport"]!($("btnPasseport")),
  };
  for (const [id, f] of Object.entries(boutons)) $(id).addEventListener("click", () => { f(); });
}
