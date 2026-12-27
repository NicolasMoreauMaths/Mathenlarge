const $ = (s: string) => document.querySelector<HTMLElement>(s)!;

/** Calcule une ligne écrite avec + − × ÷ et des parenthèses. Une ligne qui n'a pas de sens donne null. */
export function calculer(t: string): number | null {
  const m = t.replace(/\s/g, "").match(/\d+(?:,\d+)?|[+−×÷()]/g) ?? []; if (!m.length || m.join("") !== t.replace(/\s/g, "")) return null; let i = 0;
  const facteur = (): number => { const x = m[i++]; if (x === "(") { const r = somme(); if (m[i++] !== ")") throw 0; return r; } if (x === "−") return -facteur(); if (!x || !/^\d/.test(x)) throw 0; return Number(x.replace(",", ".")); };
  const produit = (): number => { let r = facteur(); while (m[i] === "×" || m[i] === "÷") { const o = m[i++], y = facteur(); r = o === "×" ? r * y : r / y; } return r; };
  const somme = (): number => { let r = produit(); while (m[i] === "+" || m[i] === "−") { const o = m[i++], y = produit(); r = o === "+" ? r + y : r - y; } return r; };
  try { const r = somme(); return i === m.length && Number.isFinite(r) ? Math.round(r * 1e6) / 1e6 : null; } catch { return null; }
}
const ecrit = (n: number) => String(n).replace(".", ",").replace("-", "−");

/** Une petite calculatrice posée à droite de l'écran pendant une énigme. */
export class Calculatrice {
  private z = $("#calculatrice"); private ligne = ""; private fini = false; private clic: () => void; private change: () => void;
  constructor(clic: () => void, change: () => void) {
    this.clic = clic; this.change = change; const t = this.z.querySelector(".touches")!;
    for (const x of ["C", "(", ")", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ",", "⌫", "="]) { const b = document.createElement("button"); b.type = "button"; b.textContent = x; if (x === "⌫") b.setAttribute("aria-label", "Effacer le dernier signe"); if (x === "C") b.setAttribute("aria-label", "Tout effacer"); b.className = /\d|,/.test(x) ? "chiffre" : x === "=" ? "egal" : ""; b.addEventListener("click", () => this.taper(x)); t.append(b); }
    this.z.addEventListener("keydown", (e) => { const k = ({ "*": "×", "/": "÷", "-": "−", ".": ",", Backspace: "⌫", Delete: "C" } as Record<string, string>)[e.key] ?? e.key; if (/^[\d,+−×÷()⌫C=]$/.test(k)) { this.taper(k); e.preventDefault(); e.stopPropagation(); } else if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
  }
  get ouverte(): boolean { return !this.z.hidden; }
  bord(): number { return this.z.getBoundingClientRect().left; }
  basculer(): void { this.z.hidden = !this.z.hidden; this.montrer(""); this.clic(); this.change(); }
  fermer(): void { if (this.z.hidden) return; this.z.hidden = true; this.change(); }
  private taper(x: string): void {
    this.clic(); if (x === "C") { this.ligne = ""; this.fini = false; } else if (x === "⌫") { this.ligne = this.ligne.slice(0, -1); this.fini = false; }
    else if (x === "=") { const r = calculer(this.ligne); if (r === null) { this.montrer(this.ligne ? "Calcul incomplet" : ""); return; } this.montrer(`${this.ligne} =`, ecrit(r)); this.ligne = ecrit(r); this.fini = true; return; }
    else { if (this.fini && /[\d,(]/.test(x)) this.ligne = ""; this.fini = false; if (this.ligne.length < 24) this.ligne += x; } this.montrer("");
  }
  private montrer(haut: string, bas = this.ligne): void { this.z.querySelector("small")!.textContent = haut; this.z.querySelector("output")!.textContent = bas || "0"; }
}
