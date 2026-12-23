// Petits outils pour manipuler la page.
import { E, t } from "./contexte.ts";

export function $(id: string): HTMLElement { return document.getElementById(id)!; }
export function bouton(id: string): HTMLButtonElement { return $(id) as HTMLButtonElement; }
export function tous(selecteur: string, dans: ParentNode = document): HTMLElement[] { return [...dans.querySelectorAll<HTMLElement>(selecteur)]; }
/** L'élément visé par un évènement, ou son plus proche parent qui correspond */
export function vise(e: Event, selecteur: string): HTMLElement | null { return (e.target as Element).closest<HTMLElement>(selecteur); }

export function rejouerAnim(el: Element | null | undefined, classe: string): void {
  if (!el) return;
  el.classList.remove(classe);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(classe);
}

/* ── Fenêtres ── */

function croix(action: string): string { return `<button class="fermer" type="button" data-action="${action}" aria-label="${t("commun.fermer")}">✕</button>`; }
export function ouvrir(html: string, o: { fixe?: boolean; large?: boolean; classe?: string; garde?: boolean } = {}): void {
  const f = $("fenetre"), haut = o.garde ? f.scrollTop : 0;
  f.className = "fenetre" + (o.large ? " large" : "") + (o.classe ? " " + o.classe : "");
  f.innerHTML = (o.fixe ? "" : croix("fermer")) + html;
  $("modale").dataset.fixe = o.fixe ? "1" : "";
  $("modale").hidden = false;
  f.scrollTop = haut;
  const b = f.querySelector<HTMLElement>(".btn:not(.fantome):not(.second)");
  if (b && !o.garde) b.focus({ preventScroll: true });
}
export function fermer(): void { $("modale").hidden = true; $("fenetre").innerHTML = ""; E.choix = null; E.entr = null; }
export function ouvrirFiche(html: string): void {
  $("fenetreLoupe").innerHTML = croix("fermer-fiche") + html;
  $("loupe").hidden = false;
}
export function fermerFiche(): void { $("loupe").hidden = true; $("fenetreLoupe").innerHTML = ""; }

/* ── Écrans ── */
/** L'écran affiché ; les styles montrent et cachent le reste */
export function vue(nom: "titre" | "jeu" | "refuge"): void {
  document.body.dataset.vue = nom;
  $("ecranTitre").hidden = nom !== "titre";
  $("ecranJeu").hidden = nom === "titre";
}
