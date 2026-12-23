// L'encadré qui explique un type de cordée quand on touche son nom (à activer dans le menu).
import { M, t, typo } from "./contexte.ts";
import { htmlCarte } from "./briques.ts";
import { profil } from "./sauvegarde.ts";
import { son } from "./sons.ts";

let ouverte: { el: HTMLElement; id: string } | null = null;
/** Le nom d'une cordée ; on peut le toucher si l'option est active */
export function nomTouchable(nom: string, id: string): string {
  return profil.definitions ? `<button class="mot-cordee" type="button" data-action="definir" data-cordee="${id}" aria-label="${t("definition.aide", { nom })}">${nom}</button>` : nom;
}
export function fermerDefinition(): boolean {
  if (!ouverte) return false;
  ouverte.el.remove(); ouverte = null;
  return true;
}
export function definir(mot: HTMLElement): void {
  const id = mot.dataset.cordee!, deja = ouverte?.id === id, c = M.CORDEES[id]!;
  fermerDefinition();
  if (deja) return;
  const el = document.createElement("div"), r = mot.getBoundingClientRect();
  el.className = "definition";
  el.setAttribute("role", "status");
  el.innerHTML = `<b>${c.nom}</b><p>${typo(c.regle)}</p><div class="definition-exemple"><small>${t("definition.exemple")}</small><div class="mini-cartes">${c.exemple.map((n) => htmlCarte({ n }, "", "span")).join("")}</div></div>`;
  document.body.append(el);
  // au-dessus du nom, sans sortir de l'écran ; en dessous s'il n'y a pas la place
  const x = Math.min(innerWidth - el.offsetWidth - 10, Math.max(10, r.left + r.width / 2 - el.offsetWidth / 2)), dessus = r.top - el.offsetHeight - 14;
  el.classList.toggle("dessous", dessus < 8);
  el.style.left = x + "px";
  el.style.top = (dessus < 8 ? Math.min(r.bottom + 14, innerHeight - el.offsetHeight - 8) : dessus) + "px";
  el.style.setProperty("--pointe", r.left + r.width / 2 - x + "px");
  ouverte = { el, id };
  son("clic");
}
/** Toucher ailleurs, ou n'importe quelle touche du clavier, ferme l'encadré */
export function installerDefinition(): void {
  document.addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest('[data-action="definir"]')) fermerDefinition(); }, true);
  document.addEventListener("keydown", (e) => { if (fermerDefinition() && e.key === "Escape") e.stopPropagation(); }, true);
  for (const ev of ["resize", "scroll"]) window.addEventListener(ev, fermerDefinition, true);
}
