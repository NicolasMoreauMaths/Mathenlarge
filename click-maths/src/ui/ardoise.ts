// Le tableau noir et le clavier : la question s'écrit sur le tableau, au-dessus du bureau, et la réponse se compose touche par touche.
import type { Reponses } from "../schemas/jeu.ts";
import { rapport } from "../engine/ecriture.ts";
import { VIDE, deplacer, ecrireSaisie, effacer, signeTape, taper } from "../engine/saisie.ts";
import type { Saisie } from "../engine/saisie.ts";
import { $, contenu, t } from "./contexte.ts";
import { bruit } from "./sons.ts";

const { claviers, nomsDesTouches } = contenu.reponses, DERRIERE = ["big", "refaire", "persob", "sonb", "chest", "daily", "bbtn"], PETIT = matchMedia("(max-width:899px)");
let saisie: Saisie = VIDE, rangees: string[] = [], ecrit = false; // ecrit : l'élève peut écrire
let retour: HTMLElement | null = null, defile = 0, depart = 0;

export const reponseTapee = () => saisie.texte;

/* ── Ouvrir, fermer ── */
function bloquerDerriere(oui: boolean): void {
  document.body.classList.toggle("question", oui);
  for (const id of DERRIERE) $(id).inert = oui;
  document.querySelector<HTMLElement>(".droite")!.inert = oui;
}
export function ouvrirArdoise(): void {
  const q = $("question");
  clearTimeout(depart); q.classList.remove("part"); // il était peut-être en train de s'en aller
  if (document.body.classList.contains("question")) return;
  retour = document.activeElement as HTMLElement | null; defile = scrollY;
  q.hidden = false; bloquerDerriere(true);
  if (PETIT.matches) scrollTo(0, 0);
  mesurer(); bruit("tableau");
}
export function fermerArdoise(): void {
  const q = $("question");
  if (q.hidden || q.classList.contains("part")) return;
  ecrit = false; bloquerDerriere(false); bruit("tableau_part");
  if (PETIT.matches) scrollTo(0, defile);
  if (retour?.isConnected) retour.focus({ preventScroll: true });
  q.classList.add("part");
  depart = window.setTimeout(() => { q.hidden = true; q.classList.remove("part"); }, 220);
}
/** Le tableau et le clavier se partagent la hauteur, du haut du bureau au bas de l'écran */
function mesurer(): void {
  const q = $("question");
  if (q.hidden) return;
  q.style.setProperty("--libre", Math.max(250, innerHeight - q.parentElement!.getBoundingClientRect().top - (PETIT.matches ? 0 : 12)) + "px");
  q.style.setProperty("--scene", $("scene").clientHeight + "px");
  q.style.setProperty("--large", PETIT.matches ? "100%" : Math.min(document.querySelector(".gauche")!.clientWidth, 1.6 * $("scene").clientWidth) + "px");
  ajusterTexte();
}
/** L'écriture la plus grande qui tient sur le tableau */
export function ajusterTexte(): void {
  const e = $("ecran");
  for (let taille = 27; taille >= 15; taille--) { e.style.fontSize = taille + "px"; if (e.scrollHeight <= e.clientHeight + 1) break; }
  e.scrollTop = 0;
}

/* ── Le clavier ── */
const dessin = (signe: string) => (signe === "fraction" ? rapport(`<i class="trou"></i>`, `<i class="trou"></i>`) : signe === "exposant" ? `a<sup><i class="trou"></i></sup>` : signe);
export function preparerSaisie(type: keyof Reponses["claviers"]): void {
  if (rangees !== claviers[type]) {
    rangees = claviers[type];
    $("rangs").innerHTML = rangees.map((r) => `<div>${[...r].map((k) => { const n = nomsDesTouches[k]; return `<button type="button" class="touche${n ? " signe" : ""}" data-k="${k}"${n ? ` aria-label="${n.nom}"` : ""}>${n ? dessin(n.signe) : k}</button>`; }).join("")}</div>`).join("");
  }
  saisie = VIDE; ecrit = true;
  $("clavier").classList.remove("fini");
  afficherSaisie();
}
/** La réponse est donnée : elle reste au tableau, le clavier se met en pause */
export function figerSaisie(): void { ecrit = false; $("clavier").classList.add("fini"); afficherSaisie(); }
function afficherSaisie(): void {
  $("ans").innerHTML = `<span>${ecrireSaisie(saisie, ecrit)}</span>`;
  $("dit").textContent = saisie.texte ? t("defi.ta_reponse", { reponse: saisie.texte }) : "";
  $<HTMLButtonElement>("go").disabled = ecrit && !/\d|x/.test(saisie.texte);
}
function changer(suivante: Saisie, son: "craie" | "effacer"): void {
  if (!ecrit || (suivante.texte === saisie.texte && suivante.ici === saisie.ici)) return;
  saisie = suivante; bruit(son);
  $("fb").textContent = ""; // une remarque s'efface dès que l'élève corrige
  afficherSaisie();
}
export function brancherArdoise(valider: () => void): void {
  $("clavier").onmousedown = (e) => e.preventDefault(); // le curseur du clavier ne se pose pas sur les touches : Entrée valide toujours
  $("rangs").onclick = (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-k]"); if (b) changer(taper(saisie, b.dataset.k!), "craie"); };
  $("bk").onclick = () => changer(effacer(saisie), "effacer");
  $("go").onclick = valider;
  addEventListener("resize", mesurer);
  void document.fonts?.ready.then(ajusterTexte);
}
/** Le vrai clavier marche aussi. Répond vrai si la touche a servi. */
export function toucheTapee(e: KeyboardEvent): boolean {
  if ((e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState("AltGraph")) return false;
  const surBouton = document.activeElement instanceof HTMLButtonElement && $("question").contains(document.activeElement);
  if (e.key === "Enter") { if (surBouton) return false; if (!e.repeat && !$<HTMLButtonElement>("go").disabled) $("go").click(); return true; }
  if (e.key === "Backspace") { changer(effacer(saisie), "effacer"); return true; }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { changer(deplacer(saisie, e.key === "ArrowLeft" ? -1 : 1), "craie"); return true; }
  if (e.key === "²" && rangees.join("").includes("^")) { changer(taper(taper(saisie, "^"), "2"), "craie"); return true; }
  const signe = signeTape(e.key, rangees);
  if (signe) changer(taper(saisie, signe), "craie");
  return signe != null;
}
