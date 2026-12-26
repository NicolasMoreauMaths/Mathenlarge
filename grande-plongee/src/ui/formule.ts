// L'éditeur de réponses mathématiques : une ligne de signes, où une fraction et un exposant sont de vraies cases.
// On peut remplir les cases dans n'importe quel ordre. Aucun affichage ici : la page dessine `html()` et envoie les touches.
export type Item = { t: "c"; s: string } | { t: "f"; n: Item[]; d: Item[] } | { t: "e"; e: Item[] };
type Ligne = Item[];
interface Parent { ligne: Ligne; k: number; item: Exclude<Item, { t: "c" }>; ou: "n" | "d" | "e" }
const chiffre = (x?: Item): boolean => x?.t === "c" && /\d/.test(x.s), lettre = (x?: Item): boolean => x?.t === "c" && /[a-zà-ÿ]/i.test(x.s), est = (x: Item | undefined, s: string): boolean => x?.t === "c" && x.s === s;
const TROP = 48, SORTIE = /[+\-−×*=<>≤≥;:]/;

export class Formule {
  readonly racine: Ligne = []; l: Ligne = this.racine; i = 0; private tableur: boolean;
  constructor(tableur = false) { this.tableur = tableur; }
  get vide(): boolean { return !this.racine.length; }
  /** Une case oubliée : on ne valide pas une fraction à moitié écrite. */
  get incomplete(): boolean { const v = (l: Ligne): boolean => l.some((x) => (x.t === "f" ? !x.n.length || !x.d.length || v(x.n) || v(x.d) : x.t === "e" && (!x.e.length || v(x.e)))); return v(this.racine); }
  private parent(l: Ligne = this.l): Parent | null { const f = (r: Ligne): Parent | null => { for (let k = 0; k < r.length; k++) { const x = r[k]!; if (x.t === "c") continue; for (const ou of x.t === "f" ? (["n", "d"] as const) : (["e"] as const)) { const c = this.case(x, ou); if (c === l) return { ligne: r, k, item: x, ou }; const p = f(c); if (p) return p; } } return null; }; return f(this.racine); }
  private case(x: Exclude<Item, { t: "c" }>, ou: "n" | "d" | "e"): Ligne { return x.t === "e" ? x.e : ou === "d" ? x.d : x.n; }
  private va(l: Ligne, i: number): void { this.l = l; this.i = Math.max(0, Math.min(l.length, i)); }
  private taille(l: Ligne = this.racine): number { return l.reduce((n, x) => n + 1 + (x.t === "f" ? this.taille(x.n) + this.taille(x.d) : x.t === "e" ? this.taille(x.e) : 0), 0); }

  // ─── Écrire ───
  /** Une touche du pavé. « x² » écrit l'inconnue au carré, ou élève au carré celle qu'on vient d'écrire ; « ( )² » prépare la parenthèse, ou met au carré celle qu'on vient de fermer. */
  touche(t: string): void {
    if (t === "( )²") { if (this.taille() >= TROP) return; this.finirCase(); const av = this.l[this.i - 1]; if (av?.t === "c" && av.s === ")") { if (this.l[this.i]?.t !== "e") this.l.splice(this.i, 0, { t: "e", e: [{ t: "c", s: "2" }] }); this.i++; return; } this.l.splice(this.i, 0, { t: "c", s: "(" }, { t: "c", s: ")" }, { t: "e", e: [{ t: "c", s: "2" }] }); this.i++; return; }
    if (/^[a-z]²$/.test(t)) { this.finirCase(); if (!est(this.l[this.i - 1], t[0]!)) this.signe(t[0]!); if (this.l[this.i]?.t !== "e") this.signe("²"); return; } this.taper(t);
  }
  taper(s: string): void { for (const c of s) this.signe(c); }
  private signe(c: string): void {
    if (this.taille() >= TROP) return; if (/\s/.test(c)) { this.sortir(); return; } if (c === "÷") c = "/"; if (c === "−" || c === "–") c = "-"; if (c === ".") c = ",";
    // La parenthèse déjà refermée : on passe par-dessus au lieu d'en écrire une deuxième.
    if (c === ")" && est(this.l[this.i], ")") && this.solde() === 0) { this.i++; return; } if (c === "²" && this.l[this.i]?.t === "e") { this.i++; return; }
    if (c === "²" || c === "³") { this.finirCase(); this.l.splice(this.i, 0, { t: "e", e: [{ t: "c", s: c === "²" ? "2" : "3" }] }); this.i++; return; }
    // « x2 » tapé pour « x² » : juste après une inconnue, un 2 ne peut être que le carré.
    const av = this.l[this.i - 1]; if (c === "2" && !this.tableur && av?.t === "c" && /[abnxy]/.test(av.s)) { this.signe("²"); return; }
    if (c === "^") { this.finirCase(); const e: Item = { t: "e", e: [] }; this.l.splice(this.i, 0, e); this.va(e.e, 0); return; }
    if (c === "/" && !this.tableur) { this.fraction(); return; }
    const p = this.parent();
    // Après un exposant ou un dénominateur, un signe d'opération continue le calcul sur la ligne.
    if (p && this.i === this.l.length && this.l.length && !this.ouverte()) { const signe = SORTIE.test(c); if (p.ou === "e" ? signe || /[a-zà-ÿ()]/i.test(c) : p.ou === "d" ? signe : /[=<>≤≥;]/.test(c) && !(p.item as { d: Ligne }).d.length) { this.sortir(); this.signe(c); return; } }
    // Juste après une fraction dont une case est vide : c'est cette case que l'on voulait remplir.
    const f = this.l[this.i - 1]; if (f?.t === "f" && (!f.n.length || !f.d.length)) { const v = f.n.length ? f.d : f.n; this.va(v, 0); this.signe(c); return; }
    this.l.splice(this.i, 0, { t: "c", s: c }); this.i++;
  }
  private solde(): number { return this.l.reduce((n, x) => n + (est(x, "(") ? 1 : est(x, ")") ? -1 : 0), 0); }
  /** Vrai si une parenthèse est encore ouverte avant le curseur, dans cette case. */
  private ouverte(): boolean { let n = 0; for (const x of this.l.slice(0, this.i)) { if (est(x, "(")) n++; if (est(x, ")")) n--; } return n > 0; }
  private finirCase(): void { if (this.parent()?.ou === "e") this.sortir(); }
  /** La touche fraction. Ce qui touche le curseur devient le numérateur ; sinon deux cases vides, à remplir dans l'ordre qu'on veut. */
  private fraction(): void {
    const p = this.parent(); if (p?.ou === "n") { const f = p.item as { d: Ligne }; this.va(f.d, f.d.length); return; } if (p?.ou === "d") return; if (p) { this.sortir(); this.fraction(); return; }
    if (this.l[this.i - 1]?.t === "f") { const f = this.l[this.i - 1] as { d: Ligne }; this.va(f.d, f.d.length); return; }
    let a = this.i; const mot = this.l.slice(0, a).map((x) => (x.t === "c" ? x.s : "¤")).join(""); if (/(^|[^a-z])(km|m)$/i.test(mot) && !/^[A-Z]+$/.test(mot.slice(-2))) { this.l.splice(this.i++, 0, { t: "c", s: "/" }); return; }   // km/h
    if (est(this.l[a - 1], ")")) { let n = 0; while (a > 0) { a--; if (est(this.l[a], ")")) n++; if (est(this.l[a], "(") && --n === 0) break; } if (n) a = this.i; else if (a === 0 || !this.l[a - 1] || this.colle(this.l[a - 1])) while (a > 0 && this.colle(this.l[a - 1])) a--; }
    else while (a > 0 && this.colle(this.l[a - 1])) a--;
    let n = this.l.splice(a, this.i - a); this.i = a; if (n.length > 2 && est(n[0], "(") && est(n.at(-1), ")") && this.paire(n)) n = n.slice(1, -1); const f: Item = { t: "f", n, d: [] };
    // Un nombre juste après le curseur, c'est le dénominateur.
    let b = this.i; while (b < this.l.length && this.colle(this.l[b])) b++; f.d = this.l.splice(this.i, b - this.i);
    this.l.splice(this.i, 0, f); this.va(n.length ? f.d : f.n, 0);
  }
  private paire(n: Ligne): boolean { let k = 0; for (let i = 0; i < n.length; i++) { if (est(n[i], "(")) k++; if (est(n[i], ")") && --k === 0) return i === n.length - 1; } return false; }
  private colle(x?: Item): boolean { return !!x && (chiffre(x) || lettre(x) || est(x, ",") || x.t === "e"); }
  /** Efface à gauche du curseur. */
  effacer(): void {
    if (est(this.l[this.i - 1], "(") && est(this.l[this.i], ")")) { this.l.splice(--this.i, this.l[this.i + 2]?.t === "e" ? 3 : 2); return; }
    if (this.i > 0) { const x = this.l[this.i - 1]!; if (x.t === "c" || (x.t === "e" && x.e.length < 2)) { this.l.splice(--this.i, 1); return; } const c = x.t === "e" ? x.e : x.d; this.va(c, c.length); if (c.length) this.effacer(); return; }
    const p = this.parent(); if (!p) return; if (p.ou === "e") { if (!this.l.length) p.ligne.splice(p.k, 1); this.va(p.ligne, p.k); return; }
    const f = p.item as { n: Ligne; d: Ligne }; if (p.ou === "d" && f.d.length) { this.va(f.n, f.n.length); return; } if (p.ou === "n" && f.n.length) { this.va(p.ligne, p.k); return; }
    // Une case vide que l'on efface : la barre disparaît, ce qui était écrit reste.
    const reste = p.ou === "d" ? f.n : f.d; p.ligne.splice(p.k, 1, ...reste); this.va(p.ligne, p.k + (p.ou === "d" ? reste.length : 0));
  }
  supprimer(): void { if (this.i < this.l.length) { const x = this.l[this.i]!; if (x.t === "c") { this.l.splice(this.i, 1); return; } this.droite(); if (!this.l.length) this.effacer(); } }

  // ─── Se déplacer ───
  gauche(): void { if (this.i > 0) { const x = this.l[this.i - 1]!; if (x.t === "c") this.i--; else { const c = x.t === "f" ? x.d : x.e; this.va(c, c.length); } return; } const p = this.parent(); if (!p) return; if (p.ou === "d") { const n = (p.item as { n: Ligne }).n; this.va(n, n.length); } else this.va(p.ligne, p.k); }
  droite(): void { if (this.i < this.l.length) { const x = this.l[this.i]!; if (x.t === "c") this.i++; else this.va(x.t === "f" ? x.n : x.e, 0); return; } const p = this.parent(); if (!p) return; if (p.ou === "n") this.va((p.item as { d: Ligne }).d, 0); else this.va(p.ligne, p.k + 1); }
  /** Passe du haut au bas d'une fraction, ou entre dans celle qui est à côté. */
  vertical(bas: boolean): boolean { const p = this.parent(); if (p?.item.t === "f") { const c = bas ? p.item.d : p.item.n; if (c === this.l) return false; this.va(c, c.length); return true; } if (p) { if (bas) this.sortir(); return bas; } const x = [this.l[this.i - 1], this.l[this.i]].find((q) => q?.t === "f") as { n: Ligne; d: Ligne } | undefined; if (!x) return false; const c = bas ? x.d : x.n; this.va(c, c.length); return true; }
  /** Sort de la case : du haut vers le bas s'il est vide, sinon après la fraction. */
  sortir(): boolean { const p = this.parent(); if (!p) return false; if (p.ou === "n" && !(p.item as { d: Ligne }).d.length) this.va((p.item as { d: Ligne }).d, 0); else if (p.ou === "d" && this.l.length && !(p.item as { n: Ligne }).n.length) this.va((p.item as { n: Ligne }).n, 0); else this.va(p.ligne, p.k + 1); return true; }
  debut(): void { this.va(this.racine, 0); } fin(): void { this.va(this.racine, this.racine.length); }
  /** Place le curseur : `chemin` suit les cases depuis la ligne principale, par exemple [2, "d"] puis la position 1. */
  placer(chemin: (number | string)[], i: number): void { let l = this.racine; for (let k = 0; k < chemin.length; k += 2) { const x = l[Number(chemin[k])]; if (!x || x.t === "c") return; l = this.case(x, chemin[k + 1] as "n"); } this.va(l, i); }

  // ─── Relire ───
  /** La réponse telle que le correcteur l'attend : « 3/4 », « (x+1)/2 », « x^2 ». */
  texte(l: Ligne = this.racine): string {
    let r = ""; const groupe = (q: Ligne, bas: boolean) => { const t = this.texte(q); if (est(q[0], "(") && est(q.at(-1), ")") && this.paire(q)) return t; return (bas ? /[+\-×*=]/ : /.[+\-×*=]/).test(t) || (bas && /\d[a-z]|[a-z(]./i.test(t) && !/^[A-Za-z]{1,2}$/.test(t)) ? `(${t})` : t; };
    l.forEach((x, k) => { if (x.t === "c") { if (l[k - 1]?.t === "f" && this.colle(x)) r += "*"; r += x.s; } else if (x.t === "e") r += `^${this.texte(x.e)}`; else { if (k && (this.colle(l[k - 1]) || l[k - 1]!.t === "f")) r += "*"; r += `${groupe(x.n, false)}/${groupe(x.d, true)}`; } }); return r;
  }
  /** Le dessin de la réponse. `curseur` : montrer où l'on écrit. */
  html(curseur = true): string {
    const ligne = (l: Ligne, ch: string): string => { const ici = curseur && l === this.l, c = '<i class="cur"></i>'; let r = "";
      l.forEach((x, k) => { if (ici && k === this.i) r += c; const id = `${ch}${k}`; if (x.t === "f") r += `<span class="fr" data-k="${k}">${this.boite(ligne(x.n, `${id}.n.`), x.n, "n", `${id}.n`)}<u></u>${this.boite(ligne(x.d, `${id}.d.`), x.d, "d", `${id}.d`)}</span>`; else if (x.t === "e") r += `<span class="ex" data-k="${k}">${this.boite(ligne(x.e, `${id}.e.`), x.e, "e", `${id}.e`)}</span>`; else r += this.glyphe(l, k); });
      return r + (ici && this.i === l.length ? c : ""); };
    return `<span class="li" data-c="">${ligne(this.racine, "")}</span>`;
  }
  private boite(h: string, l: Ligne, ou: string, ch: string): string { return `<span class="li ca ${ou}${l.length ? "" : " vi"}${l === this.l ? " ici" : ""}" data-c="${ch}">${h}</span>`; }
  private glyphe(l: Ligne, k: number): string {
    const s = (l[k] as { s: string }).s, a = l[k - 1], b = l[k + 1], dessin = (t: string, c: string) => `<span class="${c}" data-k="${k}">${t}</span>`;
    if (/\d/.test(s)) return dessin(s, "nb"); if (s === ",") return dessin(s, chiffre(a) && !est(b, "(") ? "nb" : "ve"); if (s === "x" && (chiffre(a) || a?.t === "e") && chiffre(b)) return dessin("×", "op"); if (/[a-zà-ÿ]/i.test(s)) return dessin(s, this.droit(l, k) ? "un" : "va");
    if (s === "-") return dessin("−", !a || (a.t === "c" && /[-+×*=(<>;/]/.test(a.s)) ? "nb" : "op"); if (s === "*") return dessin(this.tableur ? "*" : "×", "op"); if (/[+×=<>≤≥:]/.test(s)) return dessin(s.replace("<", "&lt;").replace(">", "&gt;"), "op"); if (s === ";") return dessin(s, "ve"); return dessin(s === "&" ? "&amp;" : s, "nb");
  }
  /** Les unités (cm, km, h, min) s'écrivent droit ; les inconnues et les points, en italique. */
  private droit(l: Ligne, k: number): boolean { let a = k, b = k; while (lettre(l[a - 1])) a--; while (lettre(l[b + 1])) b++; const m = l.slice(a, b + 1).map((x) => (x as { s: string }).s).join(""); return this.tableur || m.length > 2 || /^(h|km|cm|mm|kg|g|m|L)$/.test(m) && (chiffre(l[a - 1]) || est(l[a - 1], "/")); }
}
