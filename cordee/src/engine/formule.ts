// Le petit langage de formules des fichiers de données (pas d'« eval »).
//
//   n % 2 = 0                      comparaisons : = != < <= > >= dans
//   premier(n) et n > 10           logique : et, ou, non
//   n > 1 ? 's' : ''               choix
//   [x * 2 pour x dans 1..5 si x != 3]    listes
//   entier(3, 9)                   tirage au hasard (questions)
//
// Un « texte à trous » est un texte où {formule} est remplacé par sa valeur.

import { basePuissance, diviseurs, ecritureFacteurs, estCarre, estCube, estPremier, exposant, exposantDe, facteurs, fr, pgcd } from "./maths.ts";
import { entier, melanger, tirer } from "./hasard.ts";
import type { Rng } from "./hasard.ts";

export type Valeur = any; // eslint-disable-line -- les formules manipulent nombres, textes et listes
export type Env = Record<string, Valeur> & { rng?: Rng | null };
export type Calcul = (env: Env) => Valeur;

type Fonction = (env: Env, ...args: Valeur[]) => Valeur;

/** « 2, 7 et 14 » */
export function enumerer(ns: Valeur[]): string {
  return ns.length <= 1 ? String(ns[0] ?? "") : ns.slice(0, -1).join(", ") + " et " + ns[ns.length - 1];
}

/** 3 mauvaises réponses distinctes, différentes de la bonne */
function leurres(rng: Rng | null | undefined, bonne: Valeur, candidats: Valeur[]): Valeur[] {
  const res: Valeur[] = [];
  for (const x of melanger(candidats, rng)) if (res.length < 3 && String(x) !== String(bonne) && !res.includes(x)) res.push(x);
  for (let d = 1; res.length < 3; d++) {
    const y = typeof bonne === "number" ? bonne + d : bonne + " ";
    if (!res.includes(y)) res.push(y);
  }
  return res;
}

export const FONCTIONS: Record<string, Fonction> = {
  // nombres
  premier: (_, n) => estPremier(n),
  carre: (_, n) => estCarre(n),
  cube: (_, n) => estCube(n),
  racine: (_, n) => Math.round(Math.sqrt(n)),
  racine_cubique: (_, n) => Math.round(Math.cbrt(n)),
  diviseurs: (_, n) => diviseurs(n),
  premier_facteur: (_, n) => (facteurs(n)[0] ?? [n])[0],
  decomposition: (_, n) => ecritureFacteurs(n),
  pgcd: (_, ...a) => (Array.isArray(a[0]) ? a[0] : a).reduce(pgcd),
  exposant: (_, e) => exposant(e),
  exposant_de: (_, n, b) => exposantDe(n, b),
  base_puissance: (_, ns) => basePuissance(ns),
  min: (_, ...a) => Math.min(...(Array.isArray(a[0]) ? a[0] : a)),
  max: (_, ...a) => Math.max(...(Array.isArray(a[0]) ? a[0] : a)),
  plancher: (_, x) => Math.floor(x),
  plafond: (_, x) => Math.ceil(x),
  // listes
  somme: (_, ns) => ns.reduce((s: number, x: number) => s + x, 0),
  taille: (_, l) => l.length,
  tous: (_, l) => l.every(Boolean),
  croissant: (_, ns) => ns.every((x: number, i: number) => i === 0 || x > ns[i - 1]),
  decroissant: (_, ns) => ns.length > 1 && ns[0] > ns[ns.length - 1] && ns.every((x: number, i: number) => i === 0 || x <= ns[i - 1]),
  alterne: (_, ns) => ns.length > 1 && ns.every((x: number, i: number) => i === 0 || x % 2 !== ns[i - 1] % 2),
  doublon: (_, ns) => new Set(ns).size < ns.length,
  debut: (_, l, n) => l.slice(0, n),
  joindre: (_, l, sep) => l.join(sep),
  // textes
  liste: (_, l) => enumerer(l),
  chiffres: (_, n) => String(n).split("").map(Number),
  fr: (_, x) => fr(x),
  s: (_, n) => (n > 1 ? "s" : ""),
  minuscules: (_, t) => String(t).toLowerCase(),
  // hasard (questions)
  entier: (env, a, b) => entier(env.rng, a, b),
  tirer: (env, l) => tirer(l, env.rng),
  melanger: (env, l) => melanger(l, env.rng),
  leurres: (env, bonne, l) => leurres(env.rng, bonne, l),
};

/* ── Analyse ── */

type Noeud =
  | { t: "val"; v: Valeur }
  | { t: "nom"; nom: string }
  | { t: "op"; op: string; a: Noeud; b: Noeud }
  | { t: "non" | "neg"; a: Noeud }
  | { t: "si"; c: Noeud; a: Noeud; b: Noeud }
  | { t: "liste"; l: Noeud[] }
  | { t: "pour"; e: Noeud; nom: string; l: Noeud; si: Noeud | null }
  | { t: "indice"; a: Noeud; i: Noeud }
  | { t: "membre"; a: Noeud; nom: string }
  | { t: "appel"; nom: string; args: Noeud[] };

const JETON = /\s*(?:(\d+(?:\.\d+)?)|'((?:[^'\\]|\\.)*)'|([\p{L}_][\p{L}\p{N}_]*)|(\.\.|<=|>=|!=|[-+*/%^=<>?:()[\],.]))/uy;
const MOTS = new Set(["et", "ou", "non", "dans", "pour", "si", "vrai", "faux"]);

class Analyseur {
  private jetons: { g: "n" | "t" | "m" | "o" | "fin"; v: string }[] = [];
  private i = 0;
  readonly source: string;
  constructor(source: string) {
    this.source = source;
    JETON.lastIndex = 0;
    let pos = 0;
    const fin = source.trimEnd().length;
    while (pos < fin) {
      JETON.lastIndex = pos;
      const m = JETON.exec(source);
      if (!m) throw new Error(`formule illisible « ${source} » (à partir de « ${source.slice(pos, pos + 12)} »)`);
      if (m[1] != null) this.jetons.push({ g: "n", v: m[1] });
      else if (m[2] != null) this.jetons.push({ g: "t", v: m[2].replace(/\\(.)/g, "$1") });
      else if (m[3] != null) this.jetons.push({ g: MOTS.has(m[3]) ? "o" : "m", v: m[3] });
      else this.jetons.push({ g: "o", v: m[4]! });
      pos = JETON.lastIndex;
    }
    this.jetons.push({ g: "fin", v: "" });
  }
  private get j() { return this.jetons[this.i]!; }
  private est(v: string) { return this.j.g === "o" && this.j.v === v; }
  private prend(v: string) { if (this.est(v)) { this.i++; return true; } return false; }
  private exige(v: string) { if (!this.prend(v)) throw new Error(`formule « ${this.source} » : « ${v} » attendu${this.j.v ? `, « ${this.j.v} » trouvé` : ""}`); }
  complet(): Noeud {
    const e = this.expr();
    if (this.j.g !== "fin") throw new Error(`formule « ${this.source} » : « ${this.j.v} » en trop`);
    return e;
  }
  private expr(): Noeud {
    const c = this.ou();
    if (!this.prend("?")) return c;
    const a = this.expr(); this.exige(":");
    return { t: "si", c, a, b: this.expr() };
  }
  private gauche(ops: string[], suivant: () => Noeud): Noeud {
    let a = suivant();
    for (;;) {
      const op = ops.find((o) => this.est(o));
      if (!op) return a;
      this.i++;
      a = { t: "op", op, a, b: suivant() };
    }
  }
  private ou(): Noeud { return this.gauche(["ou"], () => this.gauche(["et"], () => this.non())); }
  private non(): Noeud { return this.prend("non") ? { t: "non", a: this.non() } : this.comparaison(); }
  private comparaison(): Noeud {
    const a = this.intervalle();
    const op = ["=", "!=", "<=", ">=", "<", ">", "dans"].find((o) => this.est(o));
    if (!op) return a;
    this.i++;
    return { t: "op", op, a, b: this.intervalle() };
  }
  private intervalle(): Noeud {
    const a = this.somme();
    return this.prend("..") ? { t: "op", op: "..", a, b: this.somme() } : a;
  }
  private somme(): Noeud { return this.gauche(["+", "-"], () => this.gauche(["*", "/", "%"], () => this.signe())); }
  private signe(): Noeud { return this.prend("-") ? { t: "neg", a: this.signe() } : this.puissance(); }
  private puissance(): Noeud {
    const a = this.suite();
    return this.prend("^") ? { t: "op", op: "^", a, b: this.signe() } : a;
  }
  private suite(): Noeud {
    let a = this.atome();
    for (;;) {
      if (this.prend("[")) { a = { t: "indice", a, i: this.expr() }; this.exige("]"); }
      else if (this.prend(".")) {
        if (this.j.g !== "m") throw new Error(`formule « ${this.source} » : nom attendu après le point`);
        a = { t: "membre", a, nom: this.jetons[this.i++]!.v };
      } else return a;
    }
  }
  private atome(): Noeud {
    const j = this.j;
    if (j.g === "n") { this.i++; return { t: "val", v: Number(j.v) }; }
    if (j.g === "t") { this.i++; return { t: "val", v: j.v }; }
    if (j.g === "m") {
      this.i++;
      if (!this.prend("(")) return { t: "nom", nom: j.v };
      const args: Noeud[] = [];
      if (!this.prend(")")) { do args.push(this.expr()); while (this.prend(",")); this.exige(")"); }
      return { t: "appel", nom: j.v, args };
    }
    if (this.prend("vrai")) return { t: "val", v: true };
    if (this.prend("faux")) return { t: "val", v: false };
    if (this.prend("(")) { const e = this.expr(); this.exige(")"); return e; }
    if (this.prend("[")) {
      if (this.prend("]")) return { t: "liste", l: [] };
      const e = this.expr();
      if (this.prend("pour")) {
        if (this.j.g !== "m") throw new Error(`formule « ${this.source} » : nom attendu après « pour »`);
        const nom = this.jetons[this.i++]!.v;
        this.exige("dans");
        const l = this.expr();
        const si = this.prend("si") ? this.expr() : null;
        this.exige("]");
        return { t: "pour", e, nom, l, si };
      }
      const l = [e];
      while (this.prend(",")) l.push(this.expr());
      this.exige("]");
      return { t: "liste", l };
    }
    throw new Error(`formule « ${this.source} » : ${j.v ? `« ${j.v} » inattendu` : "formule incomplète"}`);
  }
}

/* ── Exécution : chaque nœud devient une petite fonction ── */

function compiler(n: Noeud): Calcul {
  switch (n.t) {
    case "val": { const v = n.v; return () => v; }
    case "nom": { const nom = n.nom; return (e) => e[nom]; }
    case "non": { const a = compiler(n.a); return (e) => !a(e); }
    case "neg": { const a = compiler(n.a); return (e) => -a(e); }
    case "si": { const c = compiler(n.c), a = compiler(n.a), b = compiler(n.b); return (e) => (c(e) ? a(e) : b(e)); }
    case "liste": { const l = n.l.map(compiler); return (e) => l.map((f) => f(e)); }
    case "pour": {
      const f = compiler(n.e), l = compiler(n.l), si = n.si ? compiler(n.si) : null, nom = n.nom;
      return (e) => {
        const dedans: Env = Object.create(e), res: Valeur[] = [];
        for (const x of l(e)) { dedans[nom] = x; if (!si || si(dedans)) res.push(f(dedans)); }
        return res;
      };
    }
    case "indice": { const a = compiler(n.a), i = compiler(n.i); return (e) => a(e)[i(e)]; }
    case "membre": { const a = compiler(n.a), nom = n.nom; return (e) => a(e)?.[nom]; }
    case "appel": {
      const args = n.args.map(compiler), nom = n.nom, f = FONCTIONS[nom];
      return (e) => {
        const g = f ?? (typeof e[nom] === "function" ? (_: Env, ...a: Valeur[]) => e[nom](...a) : null);
        if (!g) throw new Error(`fonction inconnue : ${nom}`);
        return g(e, ...args.map((x) => x(e)));
      };
    }
    case "op": {
      const a = compiler(n.a), b = compiler(n.b);
      switch (n.op) {
        case "et": return (e) => a(e) && b(e);
        case "ou": return (e) => a(e) || b(e);
        case "=": return (e) => a(e) === b(e);
        case "!=": return (e) => a(e) !== b(e);
        case "<": return (e) => a(e) < b(e);
        case "<=": return (e) => a(e) <= b(e);
        case ">": return (e) => a(e) > b(e);
        case ">=": return (e) => a(e) >= b(e);
        case "dans": return (e) => b(e).includes(a(e));
        case "+": return (e) => { const x = a(e), y = b(e); return Array.isArray(x) ? x.concat(y) : x + y; };
        case "-": return (e) => a(e) - b(e);
        case "*": return (e) => a(e) * b(e);
        case "/": return (e) => a(e) / b(e);
        case "%": return (e) => a(e) % b(e);
        case "^": return (e) => Math.pow(a(e), b(e));
        case "..": return (e) => { const x = a(e), y = b(e), l: number[] = []; for (let i = x; i <= y; i++) l.push(i); return l; };
      }
    }
  }
  throw new Error("formule : opération inconnue");
}

/** Noms utilisés par une formule et qui doivent être fournis par le jeu (pour la validation). */
function relever(n: Noeud, lies: string[], noms: Set<string>, appels: Set<string>): void {
  const va = (x: Noeud, l = lies) => relever(x, l, noms, appels);
  switch (n.t) {
    case "val": return;
    case "nom": if (!lies.includes(n.nom)) noms.add(n.nom); return;
    case "non": case "neg": return va(n.a);
    case "si": va(n.c); va(n.a); return va(n.b);
    case "liste": n.l.forEach((x) => va(x)); return;
    case "pour": { va(n.l); const l = [...lies, n.nom]; va(n.e, l); if (n.si) va(n.si, l); return; }
    case "indice": va(n.a); return va(n.i);
    case "membre": return va(n.a);
    case "appel": if (!FONCTIONS[n.nom]) appels.add(n.nom); n.args.forEach((x) => va(x)); return;
    case "op": va(n.a); return va(n.b);
  }
}

const memoire = new Map<string, Calcul>();
/** La fonction qui calcule une formule (analysée une seule fois). */
export function formule(source: string): Calcul {
  let f = memoire.get(source);
  if (!f) memoire.set(source, (f = compiler(new Analyseur(source).complet())));
  return f;
}
export function calculer(source: string, env: Env = {}): Valeur { return formule(source)(env); }

/** Découpe un texte à trous : morceaux de texte et formules. */
function morceaux(texte: string): (string | { f: string })[] {
  const res: (string | { f: string })[] = [];
  let i = 0;
  for (;;) {
    const o = texte.indexOf("{", i);
    if (o < 0) { res.push(texte.slice(i)); return res; }
    res.push(texte.slice(i, o));
    let q = false, j = o + 1;
    for (; j < texte.length; j++) {
      const c = texte[j];
      if (q && c === "\\") j++;
      else if (c === "'") q = !q;
      else if (c === "}" && !q) break;
    }
    if (j >= texte.length) throw new Error(`accolade non fermée dans « ${texte.slice(0, 60)} »`);
    res.push({ f: texte.slice(o + 1, j) });
    i = j + 1;
  }
}

function rempli(v: Valeur, texte: string): Valeur {
  if (v === undefined) throw new Error(`trou sans valeur dans « ${texte.slice(0, 80)} »`);
  return v;
}

const textes = new Map<string, (env: Env) => string>();
/** Remplit un texte à trous : « Table de {n} » → « Table de 6 ». */
export function remplir(texte: string, env: Env = {}): string {
  let f = textes.get(texte);
  if (!f) {
    const l = morceaux(texte).map((m) => (typeof m === "string" ? m : formule(m.f)));
    f = (e) => { let s = ""; for (const m of l) s += typeof m === "string" ? m : rempli(m(e), texte); return s; };
    textes.set(texte, f);
  }
  return f(env);
}

export type Usage = { noms: string[]; appels: string[] };
/** Ce qu'une formule attend du jeu ; lève une erreur si elle est mal écrite. */
export function usageFormule(source: string): Usage {
  const noms = new Set<string>(), appels = new Set<string>();
  relever(new Analyseur(source).complet(), [], noms, appels);
  return { noms: [...noms], appels: [...appels] };
}
export function usageTexte(texte: string): Usage {
  const noms = new Set<string>(), appels = new Set<string>();
  for (const m of morceaux(texte)) if (typeof m !== "string") { const u = usageFormule(m.f); u.noms.forEach((x) => noms.add(x)); u.appels.forEach((x) => appels.add(x)); }
  return { noms: [...noms], appels: [...appels] };
}
