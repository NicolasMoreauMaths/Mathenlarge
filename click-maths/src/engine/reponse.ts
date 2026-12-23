// Lit ce que l'élève a tapé et le compare à la réponse attendue.
// Le résultat est « juste », « faux », ou une remarque : la valeur est bonne mais l'écriture est à reprendre,
// ou la saisie est illisible. Dans ce cas l'élève corrige sa réponse sans rien perdre.
import type { Reponses } from "../schemas/jeu.ts";
import { genre } from "./ecriture.ts";
import { estPremier, pgcd } from "./maths.ts";

/** Les remarques possibles : leurs textes sont dans textes.json, sous « remarque ». */
export const REMARQUES = ["illisible", "illisible_nombre", "pas_premiers", "a_ecrire_scientifique", "pas_scientifique", "reduis_parenthese", "factorise_plus", "pas_factorise", "pas_reduit", "pas_developpe",
  "denominateur_nul", "simplifie", "en_fraction", "en_entier", "en_decimal", "calcule_puissance", "autre_unite", "sans_unite"] as const;
export type Remarque = { remarque: (typeof REMARQUES)[number]; n?: number; unite?: string };
export type Jugement = boolean | Remarque;
const dire = (remarque: Remarque["remarque"], plus: Omit<Remarque, "remarque"> = {}): Remarque => ({ remarque, ...plus });

const EXPOSANTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function normaliser(s: string): string {
  return s.toLowerCase().replace(/\s/g, "").replace(/[−–—]/g, "-").replace(/[×·⋅]/g, "*").replace(/,/g, ".").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => EXPOSANTS.indexOf(c)).join(""));
}

type Affine = { cx: number; cst: number; reduit: boolean };
/** Expression du premier degré (3x+12, 12+3x, 3*x+12…), ou null si elle est illisible */
function lireAffine(s: string): Affine | null {
  const termes = s.match(/[+-]?[^+-]+/g);
  if (!termes || termes.join("") !== s) return null;
  let cx = 0, cst = 0, nx = 0, nc = 0, reduit = true;
  for (const t of termes) {
    const signe = t[0] === "-" ? -1 : 1, facteurs = t.replace(/^[+-]/, "").split("*");
    let k = 1, degre = 0;
    for (const f of facteurs) {
      const m = f.match(/^(\d*)x$/);
      if (/^\d+$/.test(f)) k *= +f;
      else if (m) { degre++; if (m[1]) k *= +m[1]; } else return null;
    }
    if (degre > 1) return null;
    if (facteurs.length > 2 || (facteurs.length === 2 && !facteurs.includes("x"))) reduit = false;
    if (degre) { cx += signe * k; nx++; } else { cst += signe * k; nc++; }
  }
  return { cx, cst, reduit: reduit && nx <= 1 && nc <= 1 };
}
/** Produit k(mx+n), avec ou sans signe ×, le facteur devant ou derrière la parenthèse */
function lireProduit(s: string): (Affine & { k: number }) | null {
  const devant = s.match(/^(-?\d+)\*?\((.+)\)$/), derriere = s.match(/^\((.+)\)\*?(\d+)$/);
  const k = devant ? +devant[1]! : derriere ? +derriere[2]! : null, dedans = devant ? devant[2]! : derriere?.[1];
  const l = k != null && dedans ? lireAffine(dedans) : null;
  return l ? { k: k!, cx: k! * l.cx, cst: k! * l.cst, reduit: l.reduit } : null;
}

export function creerJuge({ unites }: Pick<Reponses, "unites">) {
  const simple = (s: string) => normaliser(s).replace(/[\^.]/g, "");
  const ecritures = new Map(unites.flatMap((u) => u.ecritures.map((e) => [simple(e), u] as const)));

  /** Unité attendue, lue dans l'énoncé : « (en cm²) », « (km/h) », « = ? min », « en heures » */
  function uniteDe(enonce: string) {
    const q = enonce.replace(/<[^>]+>/g, ""), entre = [...q.matchAll(/\((?:en )?([^()\s]+)\)/g)].map((m) => m[1]!), fin = q.match(/= \? (\S+)$/)?.[1];
    return unites.find((u) => entre.includes(u.symbole)) ?? unites.find((u) => u.symbole === fin) ?? unites.find((u) => u.nom !== u.symbole && q.includes(" en " + u.nom)) ?? null;
  }

  function nombre(u: string, attendu: string, enonce: string): Jugement {
    const v = +attendu, s0 = u.replace(/^x=/, "").replace(/=x$/, ""), s = s0.match(/^\(([+-]?\d+(?:\.\d+)?)\)$/)?.[1] ?? s0;
    if (/^[+-]?\d+(\.\d+)?$/.test(s)) return +s === v;
    let m = s.match(/^(-?\d+)\/(-?\d+)$/);
    if (m) {
      if (!+m[2]!) return dire("denominateur_nul");
      return Math.abs(+m[1]! / +m[2]! - v) > 1e-9 ? false : dire(Number.isInteger(v) ? "en_entier" : "en_decimal");
    }
    if (/^\d+\^\d+$/.test(s)) return dire("calcule_puissance");
    m = s.match(/^([+-]?\d+(?:\.\d+)?)([a-zéèµ°€%/^0-9.]{1,10})$/);
    if (!m) return dire("illisible_nombre");
    const attendue = uniteDe(enonce);
    if (attendue && ecritures.get(simple(m[2]!)) === attendue) return +m[1]! === v;
    return attendue ? dire("autre_unite", { unite: attendue.nom }) : dire("sans_unite");
  }

  return function juger(saisie: string, attendu: string, enonce: string): Jugement {
    const u0 = normaliser(saisie), u = u0.replace(/(\d)x(?=\d)/g, "$1*"); // « 2x3 » tapé au clavier : x entre deux chiffres vaut ×
    switch (genre(attendu)) {
      case "facto": {
        const n = +attendu.slice(6);
        let produit = 1, premiers = true;
        for (const p of u.split("*")) {
          const m = p.match(/^(\d+)(?:\^(\d+))?$/);
          if (!m || (m[2] != null && +m[2] > 30)) return dire("illisible");
          produit *= (+m[1]!) ** (m[2] == null ? 1 : +m[2]);
          if (!estPremier(+m[1]!)) premiers = false;
        }
        return produit !== n ? false : premiers || dire("pas_premiers", { n });
      }
      case "pow": {
        const [, b = "", e = ""] = attendu.split(":"), v = (+b) ** (+e), m = u.match(/^(\d+)\^(\d+)$/);
        if (/^\d+$/.test(u)) return +u === v;
        return m ? (+m[1]!) ** (+m[2]!) === v : dire("illisible");
      }
      case "sci": {
        const w = +attendu, egal = (v: number) => Math.abs(v - w) < 1e-6 * Math.max(1, Math.abs(w));
        if (/^-?\d+(\.\d+)?$/.test(u)) return egal(+u) ? dire("a_ecrire_scientifique") : false;
        const m = u.match(/^(-?\d+(?:\.\d+)?)e(-?\d+)$/) ?? u.match(/^(-?\d+(?:\.\d+)?)\*10\^?(-?\d+)$/);
        if (!m) return dire("illisible");
        if (!egal(+m[1]! * 10 ** +m[2]!)) return false;
        const a = Math.abs(+m[1]!);
        return (a >= 1 && a < 10) || dire("pas_scientifique");
      }
      case "fac": {
        const a = lireProduit(attendu)!, p = lireProduit(u0), l = lireAffine(u0);
        if (p) {
          if (p.cx !== a.cx || p.cst !== a.cst) return false;
          if (!p.reduit) return dire("reduis_parenthese");
          return Math.abs(p.k) === pgcd(a.cx, a.cst) || dire("factorise_plus");
        }
        return l ? (l.cx === a.cx && l.cst === a.cst ? dire("pas_factorise") : false) : dire("illisible");
      }
      case "lit": {
        const a = lireAffine(attendu)!, l = lireAffine(u0), p = lireProduit(u0);
        if (l) return l.cx !== a.cx || l.cst !== a.cst ? false : l.reduit || dire("pas_reduit");
        return p ? (p.cx === a.cx && p.cst === a.cst ? dire("pas_developpe") : false) : dire("illisible");
      }
      case "frac": {
        const [n = 0, d = 1] = attendu.split("/").map(Number), m = u.match(/^(-?\d+)\/(-?\d+)$/);
        if (m) {
          const p = +m[1]!, q = +m[2]!;
          if (!q) return dire("denominateur_nul");
          return p * d !== n * q ? false : (q > 0 && pgcd(p, q) === 1) || dire("simplifie");
        }
        return /^[+-]?\d+(\.\d+)?$/.test(u) ? (Math.abs(+u - n / d) < 1e-9 ? dire("en_fraction") : false) : dire("illisible");
      }
      default: return nombre(u, attendu, enonce);
    }
  };
}
export type Juge = ReturnType<typeof creerJuge>;
