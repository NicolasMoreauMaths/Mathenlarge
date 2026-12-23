import { afficher, calculer, jugerEgalite } from "./maths.ts";
import type { Egalite, Enigme, Longueur } from "./maths.ts";
import { INCONNUE } from "./maths.ts";
import { croquis, egalite, fraction, indices } from "./textes.ts";
import type { Connues } from "./textes.ts";

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const TOUCHES = ["7", "8", "9", "÷", "⌫", "4", "5", "6", "×", "C", "1", "2", "3", "−", "(", "0", ",", "=", "+", ")"], CARTES: Longueur[] = ["AM", "BC", "AB", "MN"];

/** L'ardoise tient dans un coin : on continue à voir et à jouer pendant le calcul. */
export class Ardoise {
  ouverte = false; enigme: Enigme = "lapin"; connues: Connues = {}; private indice = 0; private correction = "";
  private cases: (Longueur | null)[] = [null, null, null, null]; private jugement: Egalite = "incomplete"; private clic: () => void; private bon: () => void;
  constructor(clic: () => void, bon: () => void) {
    this.clic = clic; this.bon = bon; const calcul = $<HTMLInputElement>("#calcul");
    for (const t of TOUCHES) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.dataset.t = t; if (t === "⌫") b.ariaLabel = "Effacer le dernier caractère"; if (t === "C") b.ariaLabel = "Tout effacer"; b.className = t === "=" ? "egal" : /[\d,]/.test(t) ? "" : "op"; $("#touches").append(b); }
    $("#touches").addEventListener("click", (e) => {
      const t = (e.target as HTMLElement).dataset.t; if (!t) return; clic(); if (t === "=") return this.evaluer(); if (t === "C") { calcul.value = ""; $("#resultat").textContent = ""; return; }
      const a = calcul.selectionStart ?? calcul.value.length, b = calcul.selectionEnd ?? a, debut = t === "⌫" && a === b ? calcul.value.slice(0, Math.max(0, a - 1)) : calcul.value.slice(0, a), ajout = t === "⌫" ? "" : t; calcul.value = debut + ajout + calcul.value.slice(b); calcul.setSelectionRange(debut.length + ajout.length, debut.length + ajout.length); $("#resultat").textContent = "";
    });
    calcul.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" || e.key === "=") { e.preventDefault(); this.evaluer(); } if (e.key === "Escape") this.ouvrir(false); });
    calcul.addEventListener("input", () => { const p = calcul.selectionStart; calcul.value = calcul.value.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ",").replace(/-/g, "−").replace(/[^\d,×÷−+() ]/g, ""); calcul.setSelectionRange(p, p); $("#resultat").textContent = ""; });
    $("#b-calcul").addEventListener("click", () => { clic(); this.outil($("#calculatrice").hidden ? "calculatrice" : null); }); $("#b-egalite").addEventListener("click", () => { clic(); this.outil($("#egalite").hidden ? "egalite" : null); });
    $("#b-aide").addEventListener("click", () => { clic(); this.indice++; this.dessiner(); }); $("#b-fermer").addEventListener("click", () => { clic(); this.ouvrir(false); });
    this.brancherCartes();
  }
  private evaluer(): void { const s = $<HTMLInputElement>("#calcul").value; try { $("#resultat").textContent = `= ${afficher(calculer(s))}`; } catch { $("#resultat").textContent = s.trim() ? "Calcul à revoir" : ""; } }
  /** Un seul outil à la fois : l'ardoise reste petite. */
  private outil(nom: "calculatrice" | "egalite" | null): void { for (const [n, b] of [["calculatrice", "#b-calcul"], ["egalite", "#b-egalite"]] as const) { $(`#${n}`).hidden = n !== nom; $(b).setAttribute("aria-expanded", String(n === nom)); } document.body.classList.toggle("en-calcul", nom !== null); }

  /* ── L'égalité : quatre cartes à glisser (ou à toucher) dans les quotients ── */
  private brancherCartes(): void {
    const zone = $("#egalite"); let carte: { n: Longueur; de: number; x: number; y: number; f: HTMLElement | null } | null = null;
    zone.addEventListener("pointerdown", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-n]"); if (!b?.dataset.n) return; carte = { n: b.dataset.n as Longueur, de: Number(b.dataset.i ?? -1), x: e.clientX, y: e.clientY, f: null }; });
    addEventListener("pointermove", (e) => { if (!carte) return; if (!carte.f && Math.hypot(e.clientX - carte.x, e.clientY - carte.y) > 7) { const f = carte.f = document.createElement("div"); f.className = "carte volante"; f.textContent = carte.n; document.body.append(f); zone.querySelector(`[data-n="${carte.n}"]`)?.classList.add("prise"); } if (carte.f) { carte.f.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-60%)`; for (const c of zone.querySelectorAll(".case")) c.classList.toggle("vise", c === this.sous(e)); } });
    addEventListener("pointerup", (e) => { const c = carte; carte = null; if (!c?.f) return; c.f.remove(); const s = this.sous(e), i = s ? Number(s.dataset.i) : -1; this.ranger(c.n, i, c.de); glisse = true; setTimeout(() => (glisse = false), 0); });
    addEventListener("pointercancel", () => { carte?.f?.remove(); carte = null; this.dessinerEgalite(); }); let glisse = false;
    zone.addEventListener("click", (e) => { if (glisse) return; const b = (e.target as HTMLElement).closest<HTMLElement>("[data-n]"); if (!b?.dataset.n) return; const n = b.dataset.n as Longueur; if (b.dataset.i) this.ranger(n, -1, Number(b.dataset.i)); else { const i = this.cases.indexOf(null); if (i >= 0) this.ranger(n, i, -1); } });
  }
  private sous(e: PointerEvent): HTMLElement | null { return (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("#egalite .case") ?? null; }
  private ranger(n: Longueur, i: number, de: number): void { this.clic(); const autre = i >= 0 ? this.cases[i]! : null; if (de >= 0) this.cases[de] = i >= 0 ? autre : null; if (i >= 0) this.cases[i] = n; const avant = this.jugement; this.jugement = jugerEgalite(this.cases); if (this.jugement !== avant && (this.jugement === "juste" || this.jugement === "renversee")) this.bon(); const clavier = $("#egalite").contains(document.activeElement); this.dessinerEgalite(); if (clavier) ($("#egalite .cartes .carte") ?? $("#egalite .case.carte"))?.focus(); }
  private dessinerEgalite(): void {
    const c = this.cases, j = this.jugement, x = INCONNUE[this.enigme], un = (i: number) => { const n = c[i]; return `<button type="button" class="case${n ? " carte" : ""}" data-i="${i}" ${n ? `data-n="${n}" aria-label="${n}, toucher pour l'enlever"` : 'aria-label="Case vide" tabindex="-1"'}>${n ?? ""}</button>`; };
    $("#egalite .quotients").innerHTML = `<div>${un(0)}<i></i>${un(1)}</div><b>=</b><div>${un(2)}<i></i>${un(3)}</div>`; $("#egalite .cartes").innerHTML = CARTES.filter((n) => !c.includes(n)).map((n) => `<button type="button" class="carte" data-n="${n}">${n}</button>`).join("");
    const nb = (n: Longueur) => (n === x ? `<em>${n}</em>` : this.connues[n]?.replace(" m", "") ?? n), bon = j === "juste" || j === "renversee"; const m = $("#egalite .mot"); m.className = `mot ${bon ? "bon" : j === "fausse" ? "faux" : ""}`; m.innerHTML = j === "incomplete" ? egalite.consigne : egalite[j] + (bon ? `<span class="remplacee">${fraction(nb(c[0]!), nb(c[1]!))} = ${fraction(nb(c[2]!), nb(c[3]!))}</span>` : "");
  }

  commencer(e: Enigme): void { this.enigme = e; this.connues = {}; this.indice = 0; this.correction = ""; this.cases = [null, null, null, null]; this.jugement = "incomplete"; $<HTMLInputElement>("#calcul").value = ""; $("#resultat").textContent = ""; this.outil(null); this.dessiner(); }
  noter(k: Connues): void { Object.assign(this.connues, k); this.dessiner(); }
  /** Après trois essais : la correction de l'ancien tirage, à côté des nouveaux nombres. */
  corriger(html: string): void { this.correction = html; this.indice = Math.max(this.indice, 2); this.outil(null); this.dessiner(); $<HTMLDetailsElement>("#correction details").open = true; }
  ouvrir(oui: boolean): void { this.ouverte = oui; $("#ardoise").hidden = !oui; document.body.classList.toggle("en-ardoise", oui); $("#b-ardoise").setAttribute("aria-expanded", String(oui)); if (oui) this.dessiner(); else (document.activeElement as HTMLElement | null)?.blur(); }
  dessiner(): void {
    $("#croquis").innerHTML = croquis(this.enigme, this.connues, this.indice >= 2); const l = indices[this.enigme], n = this.indice; $("#aide-texte").hidden = !n; if (n) $("#aide-texte").textContent = l[(n - 1) % l.length]!; $("#b-aide").textContent = n ? `Indice ${n % l.length + 1}` : "Indice"; // après le dernier, on peut relire le premier
    $("#unite").hidden = this.enigme !== "grille" || !this.connues.AB; $("#correction").hidden = !this.correction; if (this.correction) $("#correction .redac").innerHTML = this.correction; this.dessinerEgalite();
  }
}
