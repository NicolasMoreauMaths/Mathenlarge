// La forme de la réponse : une puissance, des coordonnées, une durée… ont chacune leurs cases toutes prêtes.
// L'élève n'écrit que ce qu'il a trouvé, jamais la mise en forme. Rien d'affiché ici.
import { estJuste } from "./correction.ts";
import type { Brute } from "./questions.ts";

/** Des cases à remplir. `html` : le texte fixe (maths entre $) et les cases, notées {0}, {1}… */
export interface Cases { t: "cases"; html: string; n: number; tuiles?: string[]; /** Étiquette → LaTeX, quand elle ne s'écrit pas en toutes lettres. */ dessin?: Record<string, string>; moins?: boolean; virgule?: boolean; /** Les réponses peuvent être échangées (deux solutions d'une équation). */ libre?: boolean; exact?: boolean; aide?: string; lire(v: string[]): string; juste: string[] }
/** Des nombres à cocher, sur `col` colonnes. */
export interface Coche { t: "coche"; valeurs: number[]; col: number; quoi: string; juste: string[] }
/** Un produit que l'on fabrique facteur par facteur : les signes × se mettent tout seuls. */
export interface Facteurs { t: "facteurs"; nombre: number; touches: number[]; juste: string[] }
export type Forme = Cases | Coche | Facteurs;
/** Une forme décrite par la question elle-même : des cases (`html`, avec {0}, {1}…), ou des nombres à cocher (`coche`). `juste` : la bonne réponse, case par case. */
export interface Modele { juste: string[]; html?: string; tuiles?: string[]; dessin?: Record<string, string>; libre?: boolean; coche?: number[]; col?: number; quoi?: string }
const dessiner = (m: Modele): Forme => m.coche
  ? { t: "coche", valeurs: m.coche, col: m.col ?? m.coche.length, quoi: m.quoi ?? "tous ceux qui conviennent", juste: m.juste }
  : C(m.html!, m.juste.length, m.juste, (v) => v.join(";"), { exact: true, moins: true, virgule: m.juste.some((x) => x.includes(",")), ...(m.tuiles ? { tuiles: m.tuiles } : {}), ...(m.dessin ? { dessin: m.dessin } : {}), ...(m.libre ? { libre: true } : {}) });

const liste = (r: string): string[] => r.replace(/[()\sa-z]/gi, "").split(/;/), C = (h: string, n: number, juste: string[], lire: Cases["lire"], plus: Partial<Cases> = {}): Cases => ({ t: "cases", html: h, n, juste, lire, ...plus });
export function forme(q: Brute): Forme | null {
  if (q.qcm || !q.rep?.length) return null; if (q.modele) return dessiner(q.modele); const R = q.rep.map((r) => r.replace(/²/g, "^2").replace(/\s/g, "")), un = (x: RegExp) => R.find((r) => x.test(r)), e = q.e.replace(/<[^>]*>/g, " ").replace(/\s+/g, " "); let r: string | undefined;
  if ((r = un(/^10\^-?\d+$/)) && /puissance de \$?10/.test(e)) return C("<span class=\"puissance\">$10$<sup>{0}</sup></span>", 1, [r.slice(3)], ([a]) => `10^${a}`, { moins: true });
  if (/note-t-on|notation|avec trois lettres/.test(e)) {
    if ((r = un(/^[[(][a-z]{2}[\])]$/i))) { const l = r.slice(1, 3).toUpperCase(), o = l[1]! + l[0]!; return C("{0}{1}{2}", 3, [r[0]!, l, r[3]!], (v) => v.join(""), { tuiles: ["[", "(", ...[l, o].sort(), ")", "]"] }); }
    if ((r = un(/^\([a-z]{2}\)⊥\([a-z]{2}\)$/i))) { const [a, b] = r.toUpperCase().match(/[A-Z]{2}/g)!; return C("{0} {1} {2}", 3, [`(${a})`, "⊥", `(${b})`], (v) => v.join(""), { tuiles: [`(${a})`, `(${b})`, `[${a}]`, `[${b}]`, "⊥", "="] }); }
    if ((r = un(/^[a-z]{3}$/i))) { const l = [...r.toUpperCase()]; return C("<span class=\"chapeau\">{0}{1}{2}</span>", 3, l, (v) => v.join(""), { tuiles: [...l].sort() }); }
  }
  if ((r = un(/^[\d.,]+(<[\d.,]+){2,}$/))) { const l = r.replace(/\./g, ",").split("<"); return C(l.map((_, i) => `{${i}}`).join(" $<$ "), l.length, l, (v) => v.join("<"), { tuiles: [...e.matchAll(/\d+(?:(?:\{,\}|,)\d+)?/g)].map((m) => m[0]!.replace(/[{}]/g, "")).filter((x) => l.includes(x)) }); }
  if (/plus petit au plus grand/.test(e) && (r = un(/^[a-z]+(;[a-z]+){2,}$/))) { const l = r.split(";"); return C(l.map((_, i) => `{${i}}`).join(" $<$ "), l.length, l, (v) => v.join(";"), { tuiles: l.slice().sort((a, b) => e.indexOf(a) - e.indexOf(b)) }); }
  if (/somme d.un entier et d.une fraction/.test(e) && (r = un(/^\d+\+\d+\/\d+$/))) return C('{0} $+$ <span class="frac-c">{1}<u></u>{2}</span>', 3, r.split(/[+/]/), ([a, b, c]) => `${a}+${b}/${c}`);
  if (/entiers? .*(se suivent|juste avant)/.test(e) && (r = un(/^\d+;\d+$/))) return C(`{0} $<$ <span class="milieu">$${e.match(/\$([^$]*\d[^$]*)\$/)![1]}$</span> $<$ {1}`, 2, liste(r), (v) => v.join(";"));
  if (/aire et le périmètre/.test(e) && (r = un(/^\d+;\d+$/))) return C("<span class=\"bloc\">aire : {0} cm²</span> <span class=\"bloc\">périmètre : {1} cm</span>", 2, liste(r), (v) => v.join(";"));
  if (/(Quels nombres sont|lesquels sont)/.test(e) && (r = un(/^\d+(;\d+)*$/))) { const v = e.match(/\$\$([^$]+)\$\$/)![1]!.match(/\d+/g)!.map(Number); return { t: "coche", valeurs: v, col: v.length, quoi: "tous ceux qui conviennent", juste: liste(r) }; }
  if ((r = un(/^\(-?[\d.,]+;-?[\d.,]+\)$/))) return C("$($ {0} <b>;</b> {1} $)$", 2, liste(r).map((x) => x.replace(".", ",")), ([a, b]) => `(${a};${b})`, { moins: true, virgule: true });
  if (/coordonnées/.test(e) && (r = un(/^-?\d+;-?\d+;-?\d+$/))) return C("$($ {0} <b>;</b> {1} <b>;</b> {2} $)$", 3, liste(r), (v) => v.join(";"), { moins: true });
  if ((r = un(/^\d+h\d+$/))) return C(`{0} <b>h</b> {1}${/heure de départ|à quelle heure/i.test(e) ? "" : " <b>min</b>"}`, 2, r.split("h"), ([h, m]) => `${Number(h)}h${m!.padStart(2, "0")}`);
  if (/pointillés/.test(e) && /programme|tracer/.test(e) && (r = un(/^\d+;\d+$/))) return C("<span class=\"bloc\">répéter {0} fois,</span> <span class=\"bloc\">tourner de {1} degrés</span>", 2, liste(r), (v) => v.join(";"));
  if (/quartile/.test(e) && (r = un(/^\d+;\d+$/))) return C("<span class=\"bloc\">1<sup>er</sup> quartile : {0}</span> <span class=\"bloc\">3<sup>e</sup> quartile : {1}</span>", 2, liste(r), (v) => v.join(";"));
  if (/ratio/.test(e) && (r = un(/^\d+;\d+$/))) return C("{0} <b>et</b> {1}", 2, liste(r), (v) => v.join(";"));
  if (/division euclidienne/.test(e) && (r = un(/^\d+;\d+$/))) return C("<span class=\"bloc\">quotient : {0}</span> <span class=\"bloc\">reste : {1}</span>", 2, liste(r), (v) => v.join(";"));
  if (/ratio/.test(e) && (r = un(/^\d+:\d+$/))) return C("{0} <b>:</b> {1}", 2, r.split(":"), (v) => v.join(":"));
  if (/ldots.*\\times.*\\ldots/.test(e) && (r = un(/^\d+x\d+$/))) return C("{0} $\\times$ {1}", 2, r.split("x"), (v) => v.join("x"));
  const parmi = e.match(/parmi ((?:\d+, )+\d+)/); if (parmi && (r = un(/^\d+(;\d+)*$/))) { const v = parmi[1]!.split(", ").map(Number); return { t: "coche", valeurs: v, col: v.length, quoi: "tous ceux qui conviennent", juste: liste(r) }; }
  if (/multiples de/.test(e) && (r = un(/^\d+(;\d+)+$/))) { const l = liste(r).map(Number), k = l[0]!, v = [...l]; for (const x of [k + 10, 2 * k + 1, 3 * k - 1, 4 * k + 2, 5 * k + 1, k + 1, 10 + 3 * k, 6 * k - 2, 7 * k + 1, 8 * k - 1]) if (v.length < 12 && x % k && !v.includes(x)) v.push(x); return { t: "coche", valeurs: v.sort((a, b) => a - b), col: 6, quoi: `les ${l.length} multiples de ${k}`, juste: l.map(String) }; }
  const k = Number(e.match(/x\^2 (?:=|-) (\d+)/)?.[1] ?? 0), n = Math.sqrt(k); if (/équation/.test(e) && k && Number.isInteger(n) && un(/^-\d+$/)) return solutions([n, 2 * n, k / 2, k], [-n, n]);
  const m = e.match(/\(x - (\d+)\)\(x \+ (\d+)\) = 0/); if (m) { const a = Number(m[1]), b = Number(m[2]); return solutions([a, b, a * b, a + b], [a, -b]); }
  if (/antécédent/.test(e) && (r = un(/^-?\d+;-?\d+$/))) return { t: "coche", valeurs: [-4, -3, -2, -1, 0, 1, 2, 3, 4, 16], col: 5, quoi: "le ou les antécédents", juste: liste(r) };
  if (/ratio/.test(e) && (r = un(/^\d+;\d+;\d+$/))) return C("{0} <b>;</b> {1} <b>;</b> {2}", 3, liste(r), (v) => v.join(";"));
  if ((r = un(/^(carre|triangle|figure)\d+$/))) return C(`${r.replace(/\d+/, "").replace("carre", "carré")} {0}`, 1, [r.replace(/\D+/, "")], ([a]) => a!);
  if ((r = un(/^[a-z]{2}\^2=[a-z]{2}\^2\+[a-z]{2}\^2$/))) { const l = r.toUpperCase().match(/[A-Z]{2}/g)!; return C("{0}<sup>$2$</sup> $=$ {1}<sup>$2$</sup> $+$ {2}<sup>$2$</sup>", 3, l, ([a, b, c]) => `${a}^2=${b}^2+${c}^2`, { tuiles: [...l].sort() }); }
  if ((r = un(/^([a-z]{2}\/[a-z]{2}=){2}[a-z]{2}\/[a-z]{2}$/))) { const l = r.toUpperCase().match(/[A-Z]{2}/g)!, f = (i: number) => `<span class="frac-c">{${i}}<u></u>{${i + 1}}</span>`; return C(`${f(0)} $=$ ${f(2)} $=$ ${f(4)}`, 6, l, (v) => `${v[0]}/${v[1]}=${v[2]}/${v[3]}=${v[4]}/${v[5]}`, { tuiles: [...l].sort() }); }
  if (/facteurs premiers/.test(e)) { const l: number[] = []; for (let v = valeur(e), d = 2; v > 1; ) if (v % d) d++; else { l.push(d); v /= d; } return { t: "facteurs", nombre: valeur(e), touches: [2, 3, 4, 5, 6, 7, 9, 11], juste: l.map(String) }; }
  if (/diviseurs de/.test(e) && (r = un(/^\d+(;\d+)+$/))) { const N = valeur(e), d = liste(r).map(Number), v = [...d]; for (const x of [2 * N, 3, 2, 4, 6, 8, 5, 7, 9, 12, 10, 15, 14]) if (v.length < 12 && !v.includes(x)) v.push(x); return { t: "coche", valeurs: v.sort((a, b) => a - b), col: 6, quoi: "tous les diviseurs", juste: d.map(String) }; }
  if (/premiers nombres premiers/.test(e.replace(/\s+/g, " ")) && (r = un(/^\d+(;\d+)+$/))) return { t: "coche", valeurs: Array.from({ length: 15 }, (_, i) => i + 1), col: 5, quoi: "les nombres de ta liste", juste: liste(r) };
  if (/pavage/.test(e) && (r = un(/^\d+(;\d+)+$/))) return { t: "coche", valeurs: Array.from({ length: 25 }, (_, i) => i + 1), col: 5, quoi: "les cases de l'image", juste: liste(r) };
  return null;
}
/** Des solutions à trouver toutes, au milieu de leurs opposés et des calculs que l'on fait trop vite. */
const solutions = (l: number[], juste: number[]): Coche => { const v = [...new Set(l.flatMap((x) => [-x, x]))].sort((a, b) => a - b); return { t: "coche", valeurs: v, col: v.length > 6 ? 4 : v.length, quoi: "la ou les solutions", juste: juste.map(String) }; };
const valeur = (e: string): number => Number(e.replace(/[$\s]/g, "").match(/(?:poser|diviseursde|premiersde)(\d+)/)?.[1] ?? 0);

/** Ce que l'élève a rempli, quelle que soit la forme. */
export class Remplissage {
  readonly f: Forme; v: string[]; ici = 0;
  constructor(f: Forme) { this.f = f; this.v = f.t === "cases" ? Array.from({ length: f.n }, () => "") : []; }
  get complet(): boolean { return this.f.t === "cases" ? this.v.every((x) => (this.f as Cases).tuiles ? !!x : /[\dA-Z]/.test(x) && !/,$/.test(x)) : this.v.length > 0; }
  get vide(): boolean { return this.v.every((x) => !x); }
  texte(): string { return this.f.t === "cases" ? this.f.lire(this.v) : this.f.t === "coche" ? [...this.v].sort((a, b) => Number(a) - Number(b)).join(";") : this.v.join("x"); }
  /** Les bons nombres, mais pas dans leurs cases (quotient et reste inversés) : le correcteur de la page ne regarde pas l'ordre. */
  private croise(): boolean { const f = this.f; return f.t === "cases" && !f.tuiles && f.n > 1 && this.v.some((x, i) => x !== f.juste[i]) && [...this.v].sort().join("|") === [...f.juste].sort().join("|"); }
  /** Case par case : 04 vaut 4, et 3,70 vaut 3,7. */
  private exactes(f: Cases): boolean { const net = (x: string) => (/^-?\d+(,\d+)?$/.test(x) ? String(Number(x.replace(",", "."))) : x), tri = (l: string[]) => (f.libre ? l.map(net).sort() : l.map(net)).join("|"); return tri(this.v) === tri(f.juste); }
  /** Pour des nombres à cocher, il les faut tous, et rien d'autre. */
  bon(q: Brute): boolean { if (this.f.t === "cases" && this.f.exact) return this.exactes(this.f); if (!q.juge && this.croise()) return false; return this.f.t === "coche" ? this.v.length === this.f.juste.length && this.f.juste.every((x) => this.v.includes(x)) : estJuste(q, this.texte()); }
  /** Remplit d'un coup, comme le ferait un élève (essais automatiques). */
  remplir(l: string[]): void { l.forEach((x, i) => { if (this.f.t === "coche") this.cocher(x); else if (this.f.t === "cases" && this.f.tuiles) this.poser(x); else { if (this.f.t === "cases") this.viser(i); for (const c of x) this.taper(c); } }); }
  viser(i: number): void { this.ici = i; if (this.f.t === "cases" && this.f.tuiles) this.v[i] = ""; }
  /** Passe à la case suivante. Faux s'il n'y en a plus. */
  suivant(): boolean { if (this.f.t !== "cases" || this.ici >= this.f.n - 1) return false; this.ici++; return true; }
  precedent(): void { if (this.ici > 0) this.ici--; }
  private manque(): void { const n = this.v.length, k = Array.from({ length: n }, (_, i) => (this.ici + i) % n).find((i) => !this.v[i]); if (k !== undefined) this.ici = k; }
  /** Va à la première case vide. */
  aRemplir(): void { this.ici = Math.max(0, this.v.findIndex((x) => !x)); }
  /** Pose une étiquette dans la case visée, ou l'enlève si elle est déjà posée. */
  poser(t: string): void { const k = this.v.indexOf(t); if (k >= 0) { this.v[k] = ""; this.ici = k; return; } if (this.v[this.ici]) this.manque(); this.v[this.ici] = t; this.manque(); }
  cocher(x: string): void { const k = this.v.indexOf(x); if (k >= 0) this.v.splice(k, 1); else this.v.push(x); }
  private lettres = "";
  taper(c: string): void {
    const f = this.f; if (c === "−" || c === "–") c = "-"; if (c === ".") c = ",";
    if (f.t === "coche") return;
    if (f.t === "facteurs") { if (/[2-9]/.test(c)) { if (this.v.length < 8) this.v.push(c); } else if (c === "1" && this.lettres === "1") { this.v.push("11"); this.lettres = ""; return; } else if (/[²^]/.test(c) && this.v.length) { this.v.push(this.v.at(-1)!); this.lettres = "^"; return; } this.lettres = c === "1" ? "1" : ""; return; }
    if (f.tuiles && !f.tuiles.every((x) => /^[A-Z]{2}$/.test(x))) { this.epeler(c, f.tuiles); return; }
    if (f.tuiles) { if (!/[a-z]/i.test(c)) return; this.lettres = (this.lettres + c.toUpperCase()).slice(-2); const [a, b] = this.lettres; const t = f.tuiles.find((x) => x === `${a}${b}` || x === `${b}${a}`); if (t && !this.v.includes(t)) { this.poser(t); this.lettres = ""; } return; }
    if (/[;:h\sx×*/+<]/i.test(c) || (c === ")" && f.n > 1)) { if (this.v[this.ici]) this.suivant(); return; }
    const v = this.v[this.ici]!; if (c === "-") { if (f.moins) this.v[this.ici] = v.startsWith("-") ? v.slice(1) : `-${v}`; return; }
    if (c === ",") { if (f.virgule && /\d$/.test(v) && !v.includes(",")) this.v[this.ici] = `${v},`; return; } if (/\d/.test(c) && v.length < 6) this.v[this.ici] = v + c;
  }
  /** Étiquettes de toutes sortes (nombres, crochets, mots) : on pose celle que l'on a fini d'écrire. */
  private epeler(c: string, tuiles: string[]): void {
    for (const s of [this.lettres + c, c]) { const l = tuiles.filter((x) => x.toLowerCase().startsWith(s.toLowerCase()) && !this.v.includes(x)); if (!l.length) continue; if (l.length === 1 && l[0]!.length === s.length) { this.poser(l[0]!); this.lettres = ""; } else this.lettres = s; return; }
    this.lettres = "";
  }
  effacer(): void { if (this.f.t !== "cases") { this.v.pop(); return; } if (this.f.tuiles) { if (!this.v[this.ici]) for (let i = this.v.length - 1; i >= 0; i--) if (this.v[i] && (i < this.ici || !this.v.slice(0, this.ici).some(Boolean))) { this.ici = i; break; } this.v[this.ici] = ""; return; } const v = this.v[this.ici]!; if (v) this.v[this.ici] = v.slice(0, -1); else this.precedent(); }
}
