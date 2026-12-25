// Le dessin des formes de réponse : cases à remplir, étiquettes à poser, nombres à cocher, produit de facteurs.
import type { Forme, Remplissage } from "../moteur/forme.ts";
import { icone } from "./icones.ts";

const joli = (x: string): string => x.replace("-", "−").replace(".", ",");
/** Une étiquette : du texte, ou une écriture mathématique (fraction, racine, carré). */
const etiquette = (f: Forme, x: string): string => (f.t === "cases" && f.dessin?.[x] ? `$${f.dessin[x]}$` : joli(x));
const lettre = (x: string): boolean => /^[A-Z]{1,3}$/.test(x);
/** La réponse en cours. `actif` : avec les cases et le curseur ; sinon, la réponse seule, pour la relire. */
export function rempli(r: Remplissage, actif: boolean): string {
  const f = r.f, cur = '<i class="cur"></i>';
  if (f.t === "coche") return `<span class="gabarit relu">${[...r.v].sort((a, b) => Number(a) - Number(b)).map((x) => `<span>${joli(x)}</span>`).join("<span>;</span>")}</span>`;
  if (f.t === "facteurs") return `<span class="gabarit${actif ? "" : " relu"}"><span>${f.nombre}</span><span class="op">=</span>${r.v.join('<span class="op">×</span>')}${actif ? (r.v.length ? '<span class="op suite">×</span>' : "") + `<span class="trou ici">${cur}</span>` : ""}</span>`;
  const h = f.html.replace(/\$[^$]*\$|\{(\d)\}/g, (tout, k?: string) => { if (k === undefined) return tout; /* des maths : \dfrac{7}{3} n'est pas une case */ const i = Number(k), v = r.v[i]!, ici = actif && r.ici === i; return `<span class="trou${f.tuiles ? " etiq" : ""}${lettre(v || f.tuiles?.[0] || "") ? " lettres" : ""}${ici ? " ici" : ""}${v ? " plein" : ""}" data-case="${i}">${etiquette(f, v)}${ici && !f.tuiles ? cur : ""}</span>`; });
  return `<span class="gabarit${actif ? "" : " relu"}">${h}</span>`;
}
/** Les touches propres à une forme. À la souris, le clavier de l'ordinateur remplace les chiffres. */
export function touchesForme(p: HTMLElement, f: Forme, doigt: boolean): void {
  const b = (t: string, h: string, c = "touche", nom = "") => `<button type="button" class="${c}" data-t="${t}"${nom ? ` aria-label="${nom}"` : ""}>${h}</button>`, eff = b("effacer", icone("effacer"), "touche", "Effacer");
  if (f.t === "coche") { p.className = `coches${f.valeurs.length > 15 ? " serre" : ""}`; p.style.setProperty("--n", String(f.col)); p.innerHTML = f.valeurs.map((v) => b(String(v), joli(String(v)), "case")).join(""); return; }
  if (f.t === "facteurs") { p.className = "tuiles facteurs"; p.style.setProperty("--n", String(f.touches.length + 1)); p.innerHTML = f.touches.map((v) => b(String(v), String(v))).join("") + eff; return; }
  if (f.tuiles) { p.className = `tuiles${f.tuiles.length > 3 ? " six" : ""}`; p.style.setProperty("--n", String(f.tuiles.length)); p.innerHTML = f.tuiles.map((v) => b(v, f.dessin ? etiquette(f, v) : v, lettre(v) ? "touche lettres" : "touche")).join(""); return; }
  if (!doigt) return;
  p.innerHTML = `<div class="chiffres">${[7, 8, 9, 4, 5, 6, 1, 2, 3].map((v) => b(String(v), String(v))).join("")}${f.moins ? b("-", "−", "touche", "Moins") : "<i></i>"}${b("0", "0")}${f.virgule ? b(",", ",", "touche", "Virgule") : "<i></i>"}</div><div class="signes" style="--c:1">${eff}${f.n > 1 ? b("suivante", icone("droite"), "touche", "Case suivante") : ""}</div>`;
}
/** Marque les étiquettes posées et les nombres cochés. */
export function grille(p: HTMLElement, r: Remplissage): void { if (r.f.t === "facteurs" || (r.f.t === "cases" && !r.f.tuiles)) return; p.querySelectorAll<HTMLElement>("[data-t]").forEach((e) => { const on = r.v.includes(e.dataset.t!); e.classList.toggle("pose", on); e.setAttribute("aria-pressed", String(on)); }); }
