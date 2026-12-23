import { afficher, calculer } from "./maths.ts";
import type { Enigme } from "./maths.ts";
import { croquis, indices } from "./textes.ts";
import type { Connues } from "./textes.ts";

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;

/** L'ardoise tient dans un coin : on continue à voir et à jouer pendant le calcul. */
export class Ardoise {
  ouverte = false; enigme: Enigme = "lapin"; connues: Connues = {}; private indice = 0; private dernier = 0; private correction = ""; private clic: () => void;
  constructor(clic: () => void) {
    this.clic = clic; const calcul = $<HTMLInputElement>("#calcul");
    for (const t of ["7", "8", "9", "÷", "⌫", "4", "5", "6", "×", "C", "1", "2", "3", "−", "(", "0", ",", "=", "+", ")"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.dataset.t = t; if (t === "⌫") b.ariaLabel = "Effacer le dernier caractère"; if (t === "C") b.ariaLabel = "Tout effacer"; b.className = t === "=" ? "egal" : /[\d,]/.test(t) ? "" : "op"; $("#touches").append(b); }
    $("#touches").addEventListener("click", (e) => {
      const t = (e.target as HTMLElement).dataset.t; if (!t) return; clic(); if (t === "=") return this.evaluer(); if (t === "C") { calcul.value = ""; $("#resultat").textContent = ""; return; }
      const a = calcul.selectionStart ?? calcul.value.length, b = calcul.selectionEnd ?? a, debut = t === "⌫" && a === b ? calcul.value.slice(0, Math.max(0, a - 1)) : calcul.value.slice(0, a), ajout = t === "⌫" ? "" : t; calcul.value = debut + ajout + calcul.value.slice(b); calcul.setSelectionRange(debut.length + ajout.length, debut.length + ajout.length);
    });
    calcul.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" || e.key === "=") { e.preventDefault(); this.evaluer(); } if (e.key === "Escape") this.ouvrir(false); });
    calcul.addEventListener("input", () => { const p = calcul.selectionStart; calcul.value = calcul.value.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ",").replace(/-/g, "−"); calcul.setSelectionRange(p, p); });
    $("#b-calcul").addEventListener("click", () => { clic(); const c = $("#calculatrice"); c.hidden = !c.hidden; $("#b-calcul").setAttribute("aria-expanded", String(!c.hidden)); document.body.classList.toggle("en-calcul", !c.hidden); });
    $("#b-aide").addEventListener("click", () => { clic(); this.indice++; this.dessiner(); }); $("#b-fermer").addEventListener("click", () => { clic(); this.ouvrir(false); });
  }
  private evaluer(): void { const s = $<HTMLInputElement>("#calcul").value; try { this.dernier = calculer(s); $("#resultat").textContent = `= ${afficher(this.dernier)}`; } catch { $("#resultat").textContent = s.trim() ? "Calcul à revoir" : ""; } }
  commencer(e: Enigme): void { this.enigme = e; this.connues = {}; this.indice = 0; this.correction = ""; $<HTMLInputElement>("#calcul").value = ""; $("#resultat").textContent = ""; this.dessiner(); }
  noter(k: Connues): void { Object.assign(this.connues, k); this.dessiner(); }
  /** Après trois essais : la correction de l'ancien tirage, à côté des nouveaux nombres. */
  corriger(html: string): void { this.correction = html; this.indice = Math.max(this.indice, 2); this.dessiner(); $<HTMLDetailsElement>("#correction details").open = true; }
  ouvrir(oui: boolean): void { this.ouverte = oui; $("#ardoise").hidden = !oui; document.body.classList.toggle("en-ardoise", oui); if (oui) this.dessiner(); else (document.activeElement as HTMLElement | null)?.blur(); }
  dessiner(): void {
    $("#croquis").innerHTML = croquis(this.enigme, this.connues, this.indice >= 2); const l = indices[this.enigme], n = Math.min(this.indice, l.length); $("#aide-texte").hidden = !n; if (n) $("#aide-texte").textContent = l[n - 1]!; $("#b-aide").hidden = n >= l.length; $("#b-aide").textContent = n ? "Autre indice" : "Indice";
    $("#unite").hidden = this.enigme !== "grille" || !this.connues.AB; $("#correction").hidden = !this.correction; if (this.correction) $("#correction .redac").innerHTML = this.correction;
  }
}
