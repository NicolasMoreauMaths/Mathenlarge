// La copie d'exercice : questions, réponses, corrections.
import type { Defi, Fin, Genre, Resultat } from "../engine/defi.ts";
import { genre as genreReponse, mettreEnPage } from "../engine/ecriture.ts";
import type { Genre as GenreReponse } from "../engine/ecriture.ts";
import type { TOUCHES } from "../schemas/jeu.ts";
import { $, P, R, blocMethode, contenu, defis, image, message, nomClasse, points, poser, reponseEcrite, t } from "./contexte.ts";
import { fermer, ouvrir } from "./fenetres.ts";
import { montrerObjet } from "./fete.ts";
import { note } from "./sons.ts";
import { enregistrer } from "./stockage.ts";
import { rafraichir } from "./tableau.ts";

let defi: Defi | null = null, suite = "";
let quandErreur = () => {}, /* la liste « À revoir » a changé */ quandConseil = () => {};
export const enCours = () => defi != null;
export function abandonner(): void { defi = null; fermer("modal"); }

const champ = () => $<HTMLInputElement>("ans");
const CLAVIERS: Record<GenreReponse, (typeof TOUCHES)[number]> = { num: "nombre", frac: "fraction", lit: "expression", fac: "factorisation", facto: "facteurs", sci: "scientifique", pow: "puissance" };

function afficherTouches(genre: GenreReponse): void {
  const { touches, nomsDesTouches } = contenu.reponses;
  $("keys").innerHTML = touches[CLAVIERS[genre]].map((k) => `<button class="btn" type="button" data-k="${k}" aria-label="${nomsDesTouches[k]!.nom}">${nomsDesTouches[k]!.signe}</button>`).join("")
    + `<button class="btn" type="button" data-bk aria-label="${t("defi.effacer")}">⌫</button>`;
}
function afficherPoints(d: Defi): void {
  $("dots").innerHTML = d.genre === "achat" || d.genre === "maitrise" ? Array.from({ length: R.defi.reussites }, (_, k) => `<i class="${k < d.reussies ? "f" : ""}"></i>`).join("") : "";
}
function titre(d: Defi): string {
  const a = P.A[d.place]!, env = { nom: a.nom, notion: a.notion, n: d.posees + 1 };
  if (d.genre === "achat") return t(d.rattrapage ? "defi.achat_rattrapage" : "defi.achat", env);
  if (d.genre === "maitrise") return t(d.rattrapage ? "defi.maitrise_rattrapage" : "defi.maitrise", env);
  return t("defi." + d.genre, env);
}
function afficherQuestion(d: Defi): void {
  const { enonce, reponse, indice } = d.question;
  poser($("tp"), titre(d));
  $<HTMLImageElement>("tpi").src = image(d.genre === "achat" || d.genre === "maitrise" || d.genre === "revoir" ? P.A[d.place]!.id : contenu.images.questions[d.genre]);
  if (d.genre !== "dore") $("tm").hidden = true;
  afficherTouches(genreReponse(reponse));
  $("modal").classList.remove("corr"); $("modal").scrollTop = 0;
  $("idk").hidden = d.genre === "dore";
  $("q").innerHTML = mettreEnPage(enonce);
  $("q").classList.toggle("long", enonce.replace(/<[^>]+>/g, "").length > 80);
  $("hint").textContent = indice;
  $("fb").textContent = ""; $("go").textContent = t("defi.valider");
  champ().value = ""; champ().disabled = false; champ().focus();
  afficherPoints(d);
}

export function lancer(genre: Genre, place?: number): void {
  defi = defis.commencer(genre, place);
  ouvrir("modal");
  afficherQuestion(defi);
}
export function lancerStyloDore(): void {
  lancer("dore");
  const d = defi, fin = Date.now() + R.styloDore.secondesPourRepondre * 1000, barre = $("tm");
  barre.hidden = false;
  const battre = () => {
    if (defi !== d || d?.phase !== "question") { if (defi === d) barre.hidden = true; clearInterval(iv); return; } // répondu, fermé ou autre question
    const reste = fin - Date.now();
    if (reste <= 0) { clearInterval(iv); barre.hidden = true; abandonner(); message(t("message.dore_trop_tard")); return; }
    barre.querySelector("i")!.style.width = reste / (R.styloDore.secondesPourRepondre * 10) + "%";
    barre.querySelector("span")!.textContent = t("defi.secondes", { n: Math.ceil(reste / 1000) });
  };
  const iv = setInterval(battre, 200);
  battre();
}

function retour(d: Defi, r: Exclude<Resultat, { remarque: string }>, sansReponse: boolean): string {
  if (r.juste) {
    const cle = r.suite === "rattrapee" ? "defi.juste_rattrape" : r.suite === "encore" ? "defi.juste_encore" : "defi.juste";
    return `<span class="ok">${t(cle, { n: r.restent })}</span>`;
  }
  const debut = t(sansReponse ? "defi.pas_de_souci" : r.deuxiemeErreur ? "defi.pas_encore" : "defi.rate");
  const apres = r.suite === "fermer" ? t("defi.pas_de_bonus") : r.suite === "rattrapage" ? t(r.deuxiemeErreur ? "defi.relis" : "defi.rien_perdu") : "";
  return `<span class="ko">${t("defi.reponse_etait", { debut, reponse: reponseEcrite(d.question.reponse) })}</span>${blocMethode(d.question.methode)}${apres ? `<span class="su">${apres}</span>` : ""}`;
}
/** Valider, ou passer à la suite. « sansReponse » : l'élève a touché « Je ne sais pas » */
function valider(sansReponse = false): void {
  const d = defi;
  if (!d) return;
  if (d.phase === "correction") {
    if (suite === "terminer") { finir(d); return; }
    if (suite === "fermer") { abandonner(); return; }
    afficherQuestion(defis.poser(d));
    return;
  }
  if (!sansReponse && !champ().value.trim()) return;
  const r = defis.repondre(d, sansReponse ? null : champ().value);
  if ("remarque" in r) { $("fb").innerHTML = `<span class="nu">${t("remarque." + r.remarque, r)}</span>`; champ().focus(); return; }
  note(r.juste ? "bonne" : "mauvaise");
  if (!r.juste) quandErreur();
  if (r.suite === "gagne") {
    if (d.genre === "dore") message(t("message.achat_dore")); else note("achat");
    if (d.genre === "revoir") { quandErreur(); message(t("message.erreur_refaite", { n: r.restent })); }
    abandonner(); enregistrer(); rafraichir();
    if (d.genre === "achat" || d.genre === "maitrise") montrerObjet(d.place, d.genre === "maitrise");
    return;
  }
  suite = r.suite;
  $("fb").innerHTML = retour(d, r, sansReponse);
  $("go").textContent = t(suite === "terminer" ? "defi.terminer" : suite === "fermer" ? "defi.fermer" : suite === "rattrapage" ? "defi.nouvel_essai" : "defi.suivante");
  champ().disabled = true; $("idk").hidden = true;
  $("modal").classList.toggle("corr", !r.juste);
  afficherPoints(d); rafraichir();
  $("go").focus({ preventScroll: true });
  // petit écran : si la correction dépasse, on l'amène en haut pour qu'elle se lise dans l'ordre, jusqu'au bouton
  const m = $("modal");
  if ($("go").getBoundingClientRect().bottom > innerHeight - 8) m.scrollTo({ top: m.scrollTop + $("fb").getBoundingClientRect().top - 12, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}

function finir(d: Defi): void {
  const fin = defis.terminer(d);
  abandonner(); enregistrer(); rafraichir();
  if (fin.genre === "brevet" && fin.reussi) quandConseil(); else message(annonce(fin));
}
function annonce(f: Fin): string {
  if (f.genre === "coffre") return t("message.coffre", { points: points(f.points), double: f.double });
  if (f.genre === "brevet") return t("message.brevet_rate", { bonnes: f.bonnes });
  return f.reussi ? t("message.defi_reussi", { jours: f.jours, bonus: Math.round(100 * R.economie.bonusParJour * Math.min(f.jours, R.economie.joursMax)) }) : t("message.defi_rate", { bonnes: f.bonnes });
}

export function brancherDefi(options: { erreur: () => void; conseil: () => void }): void {
  quandErreur = options.erreur; quandConseil = options.conseil;
  $("go").onclick = () => valider();
  $("no").onclick = abandonner;
  $("idk").onclick = () => { if (defi?.phase === "question" && defi.genre !== "dore") valider(true); };
  champ().onkeydown = (e) => { if (e.key === "Enter") valider(); };
  $("keys").onpointerdown = (e) => { if ((e.target as Element).closest("button")) e.preventDefault(); }; // le clavier du téléphone reste ouvert
  $("keys").onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button"), a = champ();
    if (!b || a.disabled) return;
    let i = a.selectionStart ?? a.value.length;
    const j = a.selectionEnd ?? a.value.length;
    if (b.dataset.k) a.setRangeText(b.dataset.k, i, j, "end"); else { if (i === j && i > 0) i--; a.setRangeText("", i, j, "end"); }
    a.focus();
  };
}
export const annoncerPassage = (classe: number | null, etoiles: number) => message(classe == null ? t("message.diplome", { etoiles }) : t("message.passage", { classe: nomClasse(classe), etoiles }));
