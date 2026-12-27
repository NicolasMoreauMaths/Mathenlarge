// L'écran titre, et le lancement ou la reprise d'une ascension.
import { D, E, M, R, t, tt, typo } from "./contexte.ts";
import { resumePaquets } from "./animations.ts";
import { etapeGagnee, finDePartie, ouvrirIntro } from "./bilan.ts";
import { afficherManche } from "./etape.ts";
import { htmlCarte } from "./briques.ts";
import { PETIT, montrerMontagne, montrerTable, peupler } from "./montagne.ts";
import { eventail } from "./parcours.ts";
import { $, fermer, ouvrir, vue } from "./page.ts";
import { defiEnCours, etapesFranchies, htmlBoutonPasseport, htmlPas, nomTampon, passeport, resteAGravir } from "./passeport.ts";
import { htmlChoixClasse, htmlQuetes, htmlRang, nomClasse } from "./progression.ts";
import { afficherRefuge } from "./refuge.ts";
import { oublierPartie, partieGardee, profil, sauverProfil } from "./sauvegarde.ts";
import { ambiance } from "./sons.ts";
import { ouvrirTuto } from "./aide.ts";
import type { OptionsPartie } from "../engine/partie.ts";
import type { Partie } from "../engine/types.ts";

export function ecran(nom: "titre" | "jeu"): void {
  vue(nom);
  if (nom === "jeu") { montrerTable(); return; }
  const { scene, avancee, avanceeTelephone } = M.contenu.decors.titre;
  document.body.classList.remove("duel-en-cours");
  majTitre();
  montrerMontagne(scene, PETIT.matches ? avanceeTelephone : avancee, false); // après les textes : la cordée se place d'après eux
  peupler(partieGardee()?.compagnons.map((c) => c.id) ?? vedettes.slice(0, 3), null);
  ambiance("titre");
}
function texteEtape(numero: number): string {
  const info = M.infoEtape(numero);
  return t("commun.ou", { massif: info.nomMassif, etape: info.nomEtape });
}
export function majTitre(): void {
  const s = partieGardee(), r = profil.record, { questions } = R.entrainement;
  $("btnReprendre").hidden = !s;
  if (s) $("reprendreInfo").textContent = t("accueil.reprendre_info", { lieu: texteEtape(s.etape), niveau: s.defi ? t("bilan.defi") : M.DIFFICULTES[s.difficulte]!.nom, pieces: s.pieces });
  $("btnNouvelle").className = s ? "btn second" : "btn";
  const double = (icone: string, texte: string, info: string) => `<span>${D.icone(icone)} ${texte}</span><small>${info}</small>`;
  $("btnDefi").innerHTML = double("calendrier", t("accueil.defi"), infoDefi());
  $("btnPasseport").innerHTML = htmlBoutonPasseport();
  $("btnEntr").innerHTML = double("question", t("commun.entrainement_titre"), profil.classe ? t("accueil.entrainement_classe", { questions, classe: nomClasse(profil.classe) }) : t("accueil.entrainement_info", { questions }));
  $("titreRang").innerHTML = htmlRang();
  $("quetes").innerHTML = htmlQuetes();
  const battus = Object.keys(profil.rivaux).length;
  $("records").innerHTML = !r.parties ? "" : [
    t("accueil.record_etape", r), r.victoires && t("accueil.record_victoires", { n: r.victoires }), r.meilleure && t("accueil.record_cordee", { points: r.meilleure }),
    battus && t("accueil.record_rivaux", { n: battus }),
  ].filter(Boolean).join("<br>");
}
/** Quelques compagnons tirés au hasard, en décor */
let vedettes: string[] = [];
export function presenterEquipe(): void {
  const choisis = M.contenu.compagnons.slice().sort(() => Math.random() - 0.5).slice(0, R.accueil.compagnons);
  vedettes = choisis.map((c) => c.id);
  $("titreCartes").innerHTML = R.accueil.cartes.map((n) => htmlCarte({ n }, "", "div")).join("");
  $("apercuEquipe").innerHTML = choisis.map((c) => `<span class="medaillon r-${c.rarete}">${D.portrait(c.id)}</span>`).join("") +
    `<span class="apercu-texte">${t("accueil.a_recruter")}<br>${t("accueil.a_defier")}</span>`;
}

/* ── La fenêtre « Nouvelle ascension » ── */
let prepa: { difficulte: string; depart: string; code: string; classe: string | null } | null = null;

export function ouvrirNouvelle(garde = false): void {
  const paquets = resumePaquets();
  if (!prepa) {
    prepa = { ...profil.choix, code: "", classe: profil.classe };
    if (!M.PAQUETS[prepa.depart] || !M.paquetDebloque(prepa.depart, paquets)) prepa.depart = R.parDefaut.paquet;
  }
  if (!M.DIFFICULTES[prepa.difficulte]) prepa.difficulte = R.parDefaut.difficulte;
  const { difficulte, depart, code } = prepa, s = partieGardee(), q = M.PAQUETS[depart]!, ouvert = M.paquetDebloque(depart, paquets);
  const niveaux = R.difficultes.map((d) => {
    const actif = d.id === difficulte;
    return `<button type="button" class="choix-niveau n-${d.id}${actif ? " actif" : ""}" data-action="choisir-niveau" data-id="${d.id}" aria-pressed="${actif}">${D.icone(d.icone)}<b>${d.nom}</b><small>${d.sous}</small></button>`;
  }).join("");
  const sacs = M.contenu.paquets.map((x) => {
    const ok = M.paquetDebloque(x.id, paquets), actif = x.id === depart;
    const pastille = !ok ? `<i class="pastille">${D.icone("cadenas")}</i>` : profil.succes[x.id + "|" + difficulte] ? `<i class="pastille gagne" title="${t("preparation.gagne")}">${D.icone("etoile")}</i>` : "";
    return `<button type="button" class="choix-paquet${actif ? " actif" : ""}${ok ? "" : " verrou"}" data-action="choisir-paquet" data-id="${x.id}" aria-pressed="${actif}" aria-label="${ok ? x.nom : t("preparation.verrouille", { nom: x.nom })}">` +
      `${eventail(x)}<span>${x.nom}</span>${pastille}</button>`;
  }).join("");
  ouvrir(`<div class="sur-titre">${t("preparation.sur_titre")}</div><h2>${t("preparation.titre")}</h2>${htmlChoixClasse(prepa.classe, "choisir-classe")}` +
    `<div class="rayon-titre">${t("preparation.niveau")}</div><div class="choix-niveaux">${niveaux}</div><p class="choix-desc">${typo(M.DIFFICULTES[difficulte]!.desc)}</p>` +
    `<div class="rayon-titre">${t("preparation.paquet")}</div><div class="choix-paquets">${sacs}</div><p class="choix-desc"><b>${q.nom}</b> — ${typo(q.desc)}` +
    (ouvert ? "" : `<br><span class="alerte-ligne">${D.icone("cadenas")} ${t("preparation.debloquer")} ${typo(q.deblocage!.texte)}</span>`) + "</p>" +
    `<details class="code-zone"${code ? " open" : ""}><summary>${t("preparation.code")}</summary><p>${tt("preparation.code_aide")}</p>` +
    `<input id="champCode" type="text" maxlength="${R.codePartie.longueurMax}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t("preparation.code_exemple")}" value="${code}" aria-label="${t("preparation.code_nom")}"></details>` +
    htmlRemplace(s) + htmlPied("lancer", ouvert ? t("commun.cest_parti") : t("preparation.paquet_verrouille"), !ouvert), { garde });
}
function htmlRemplace(s: Partie | null): string { return s ? `<p class="astuce-ligne">${tt("commun.remplace", { lieu: texteEtape(s.etape) })}</p>` : ""; }
function htmlPied(action: string, texte: string, inactif = false): string {
  return `<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">${t("commun.annuler")}</button><button class="btn" type="button" data-action="${action}"${inactif ? " disabled" : ""}>${texte}</button></div>`;
}
/** Change un choix de la fenêtre sans perdre le code déjà tapé */
export function choisir(quoi: "difficulte" | "depart" | "classe", id: string | null): void {
  lireCode();
  if (quoi === "classe") prepa!.classe = id;
  else prepa![quoi] = id!;
}
/** La classe a été changée ailleurs (entraînement) */
export function suivreClasse(): void { if (prepa) prepa.classe = profil.classe; }
function lireCode(): void {
  const c = $("champCode") as HTMLInputElement | null;
  if (c && prepa) prepa.code = M.normaliserCode(c.value);
}
export function lancer(): void {
  lireCode();
  const { difficulte, depart, code, classe } = prepa!;
  if (!M.paquetDebloque(depart, resumePaquets())) return;
  profil.choix = { difficulte, depart };
  profil.classe = classe || null;
  prepa!.code = "";
  fermer();
  demarrer({ difficulte, depart, code, classe: profil.classe });
}
function demarrer(options: OptionsPartie): void {
  oublierPartie();
  E.run = M.nouvellePartie(options);
  profil.record.parties = (profil.record.parties || 0) + 1;
  sauverProfil();
  E.sel = []; E.occupe = false;
  ouvrirIntro();
}
export function nouvelle(): void { if (profil.tuto) ouvrirNouvelle(); else ouvrirTuto(true); }
export function passerTuto(): void { if (!profil.tuto) { profil.tuto = true; sauverProfil(); } }

/* ── Défi du jour ── */
function tamponDuJour() { return passeport().parJour[M.codeDuJour().slice(R.defiDuJour.prefixe.length)]; }
/** Sous le bouton « Défi du jour » : le tampon, ou ce qu'il reste à gravir */
function infoDefi(): string {
  const tampon = tamponDuJour(), run = defiEnCours();
  if (run) return t("accueil.defi_en_cours", { reste: resteAGravir() });
  if (tampon) return t("accueil.defi_tamponne", { nom: nomTampon(tampon) });
  return profil.jour[M.codeDuJour()]?.etapes ? t("accueil.defi_essaye", { reste: resteAGravir() }) : t("accueil.defi_info");
}
function dateDuJour(): string { try { return new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long" }); } catch { return ""; } }
/** neuf : l'élève veut recommencer depuis le début, même si un défi est en cours */
export function ouvrirDefi(neuf = false, garde = false): void {
  passerTuto();
  const run = neuf ? null : defiEnCours(), jour = profil.jour[M.codeDuJour()], tampon = tamponDuJour(), autre = partieGardee();
  const tete = `<div class="sur-titre">${dateDuJour()}</div><h2>${D.icone("calendrier")} ${t("defi.titre")}</h2>`;
  if (run) {
    const n = etapesFranchies(run);
    ouvrir(`${tete}<p>${tt("defi.en_cours", { n, reste: M.NB_ETAPES - n, classe: run.classe ? nomClasse(run.classe) : "" })}</p>${htmlPas(n)}` +
      (run.retours ? `<p class="astuce-ligne">${tt("defi.au_camp", { n: run.retours })}</p>` : "") +
      `<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="defi-debut">${t("defi.recommencer")}</button><button class="btn" type="button" data-action="repartir">${t("defi.reprendre")}</button></div>`);
    return;
  }
  const { classe } = profil;
  ouvrir(`${tete}<p>${tt("defi.texte")}</p>${htmlPas(0)}<p>${tt(tampon ? (tampon.mentions ? "defi.tampon_fait" : "defi.tampon_ancien") : "defi.tampon")}</p>${htmlChoixClasse(classe, "defi-classe", true)}` +
    (jour?.etapes && !tampon ? `<div class="encart sac">${t("defi.deja", { n: jour.etapes })}</div>` : "") + htmlRemplace(autre) + htmlPied("lancer-defi", t(classe ? "defi.relever" : "defi.choisis_classe"), !classe), { garde });
}
export function lancerDefi(): void {
  if (!profil.classe) { ouvrirDefi(true); return; }
  fermer();
  demarrer({ difficulte: R.defiDuJour.difficulte, depart: R.defiDuJour.paquet, code: M.codeDuJour(), defi: "jour", classe: profil.classe });
}

export function reprendre(): void {
  const run = partieGardee();
  if (!run) { majTitre(); return; }
  E.run = run; E.sel = []; E.occupe = false;
  ecran("jeu");
  if (run.phase === "jeu" && run.manche) {
    const etat = M.etatManche(run);
    afficherManche(etat === "encours");
    if (etat === "gagne") { E.occupe = true; void etapeGagnee(); } else if (etat === "perdu") finDePartie();
  } else if ((run.phase === "bilan" || run.phase === "refuge") && run.refuge) {
    run.phase = "refuge";
    afficherRefuge();
  } else {
    run.phase = "intro";
    ouvrirIntro();
  }
}
