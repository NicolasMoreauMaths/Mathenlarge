// L'encadré qui explique : un type de cordée quand on touche son nom (à activer dans le menu),
// et tout ce que montre la souris (survol.ts).
import { M, t, typo } from "./contexte.ts";
import { htmlCarte } from "./briques.ts";
import { profil } from "./sauvegarde.ts";
import { son } from "./sons.ts";

/** L'appareil a une vraie souris (ou un pavé tactile) */
export const SOURIS = !!window.matchMedia?.("(hover:hover) and (pointer:fine)").matches;
let ouverte: { el: HTMLElement; cible: HTMLElement; id: string | null } | null = null;
/** Le nom d'une cordée ; on peut le toucher si l'option est active, et toujours le survoler à la souris */
export function nomTouchable(nom: string, id: string): string {
  return profil.definitions ? `<button class="mot-cordee" type="button" data-action="definir" data-cordee="${id}" aria-label="${t("definition.aide", { nom })}">${nom}</button>` : SOURIS ? `<span class="mot-cordee" data-cordee="${id}">${nom}</span>` : nom;
}
export function fermerDefinition(): boolean {
  if (!ouverte) return false;
  ouverte.el.remove(); ouverte = null;
  return true;
}
export function bulleOuverte(): HTMLElement | null { return ouverte?.cible ?? null; }
export function htmlDefinition(id: string): string {
  const c = M.CORDEES[id]!;
  return `<b>${c.nom}</b><p>${typo(c.regle)}</p><div class="definition-exemple"><small>${t("definition.exemple")}</small><div class="mini-cartes">${c.exemple.map((n) => htmlCarte({ n }, "", "span")).join("")}</div></div>`;
}
export function definir(mot: HTMLElement): void {
  const id = mot.dataset.cordee!, deja = ouverte?.id === id;
  fermerDefinition();
  if (deja) return;
  ouvrirBulle(mot, htmlDefinition(id));
  ouverte!.id = id;
  son("clic");
}
/** Pose l'encadré près de la cible. aCote : à sa gauche, pour ne pas cacher ses voisines */
export function ouvrirBulle(cible: HTMLElement, html: string, aCote = false): void {
  fermerDefinition();
  const el = document.createElement("div"), r = cible.getBoundingClientRect();
  el.className = "definition";
  el.setAttribute("role", "status");
  el.innerHTML = html;
  document.body.append(el);
  ouverte = { el, cible, id: null };
  if (aCote && r.left - el.offsetWidth - 14 > 8) {
    const haut = Math.max(8, Math.min(innerHeight - el.offsetHeight - 8, r.top));
    el.classList.add("a-cote");
    el.style.left = r.left - el.offsetWidth - 14 + "px";
    el.style.top = haut + "px";
    el.style.setProperty("--pointe", Math.min(el.offsetHeight - 24, r.top + r.height / 2 - haut) + "px");
    return;
  }
  // au-dessus du nom, sans sortir de l'écran ; en dessous s'il n'y a pas la place
  const x = Math.min(innerWidth - el.offsetWidth - 10, Math.max(10, r.left + r.width / 2 - el.offsetWidth / 2)), dessus = r.top - el.offsetHeight - 14;
  el.classList.toggle("dessous", dessus < 8);
  el.style.left = x + "px";
  el.style.top = (dessus < 8 ? Math.min(r.bottom + 14, innerHeight - el.offsetHeight - 8) : dessus) + "px";
  el.style.setProperty("--pointe", r.left + r.width / 2 - x + "px");
}
/** Toucher ailleurs, ou n'importe quelle touche du clavier, ferme l'encadré */
export function installerDefinition(): void {
  document.addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest('[data-action="definir"]')) fermerDefinition(); }, true);
  document.addEventListener("keydown", (e) => { if (fermerDefinition() && e.key === "Escape") e.stopPropagation(); }, true);
  for (const ev of ["resize", "scroll"]) window.addEventListener(ev, fermerDefinition, true);
}
