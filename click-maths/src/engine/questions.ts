// Fabrique les questions et leurs corrections à partir des modèles de src/data/questions/ et de src/data/methodes.json.
import type { Contenu } from "../content/types.ts";
import type { Etape, Methode, Question } from "../schemas/savoir.ts";
import { ecrireFleches } from "./fleches.ts";
import { formule, remplir } from "./formule.ts";
import type { Env } from "./formule.ts";
import { tirerSelonPoids } from "./hasard.ts";
import type { Rng } from "./hasard.ts";

export const NIVEAUX = ["facile", "moyen", "difficile"] as const;

export type QuestionPosee = { type: string; enonce: string; reponse: string; indice: string; methode: string[] };
const ESSAIS = 2000;
/** Un type de question ne revient pas avant ce nombre d'autres questions du même thème */
const ECART = 2;

export function creerQuestions(contenu: Pick<Contenu, "questions" | "methodes" | "listes">) {
  const themes = new Map(contenu.questions.map((t) => [t.id, t.questions]));
  const methodes = new Map(contenu.methodes.map((m) => [m.id, m]));

  function calculer(calculs: Record<string, string> | undefined, env: Env): Env {
    for (const [nom, f] of Object.entries(calculs ?? {})) env[nom] = formule(f)(env);
    return env;
  }
  function lignes(etapes: Etape[], env: Env): string[] {
    return etapes.flatMap((e) => {
      if (typeof e === "string") return [remplir(e, env)];
      if ("cas" in e) return lignes(e.cas.find((c) => c.si == null || formule(c.si)(env))?.etapes ?? [], env);
      if (e.si != null && !formule(e.si)(env)) return [];
      if ("texte" in e) return [remplir(e.texte, env)];
      if ("fleches" in e) return [ecrireFleches(e.fleches.eq.map((x) => remplir(x, env)), e.fleches.ops.map((x) => remplir(x, env)))];
      return appliquer(methodes.get(e.methode), e.methode, e.avec, env);
    });
  }
  /** Une méthode ne connaît que ses paramètres : elle marche donc partout de la même façon. */
  function appliquer(m: Methode | undefined, id: string, avec: Record<string, string> | undefined, env: Env): string[] {
    if (!m) throw new Error(`méthode « ${id} » introuvable`);
    const dedans: Env = {};
    for (const p of m.parametres) dedans[p] = avec?.[p] != null ? formule(avec[p])(env) : env[p];
    return lignes(m.etapes, calculer(m.calculs, dedans));
  }

  function questionsDe(theme: string, niveau: number): Question[] {
    const nom = NIVEAUX[niveau]!;
    return (themes.get(theme) ?? []).filter((q) => !q.niveaux || q.niveaux.includes(nom));
  }
  function poser(q: Question, niveau: number, rng?: Rng | null): QuestionPosee {
    for (let i = 0; i < ESSAIS; i++) {
      const env = calculer(q.tirage, { ...contenu.listes, rng: rng ?? null, niveau });
      if (q.seulementSi != null && !formule(q.seulementSi)(env)) continue;
      return { type: q.variante == null ? q.id : q.id + ":" + formule(q.variante)(env), enonce: remplir(q.enonce, env), reponse: String(formule(q.reponse)(env)), indice: q.indice ? remplir(q.indice, env) : "", methode: lignes(q.methode, env) };
    }
    throw new Error(`« ${q.id} » : la condition « ${q.seulementSi} » n'est jamais vraie`);
  }

  /** Une question du thème qu'on n'a pas encore vue ; en rattrapage, du même type que celle qui vient d'être ratée.
      « recents » : les derniers types posés sur ce thème, le plus récent à la fin. On évite les deux derniers types différents, pour varier. */
  function choisir(theme: string, niveau: number, vues: readonly string[], rattrapage?: { type: string; enonce: string } | null, rng?: Rng | null, recents: readonly string[] = []): QuestionPosee {
    const modeles = questionsDe(theme, niveau), memes = modeles.filter((q) => q.id === rattrapage?.type.split(":")[0]);
    const evites = [...new Set([...recents].reverse())].slice(0, Math.min(ECART, modeles.length - 1)), varies = modeles.filter((q) => !evites.includes(q.id));
    const chercher = (l: Question[], bonne: (q: QuestionPosee) => boolean) => {
      for (let i = 0; l.length && i < 60; i++) { const q = poser(tirerSelonPoids(l, rng), niveau, rng); if (bonne(q)) return q; }
      return null;
    };
    const neuve = (x: QuestionPosee) => !vues.includes(x.enonce), meme = (x: QuestionPosee) => x.type === rattrapage?.type;
    return chercher(memes, (x) => meme(x) && neuve(x)) ?? chercher(memes, (x) => meme(x) && x.enonce !== rattrapage?.enonce) ?? chercher(memes, neuve) ?? chercher(varies, neuve) ?? chercher(modeles, neuve) ?? poser(tirerSelonPoids(varies.length ? varies : modeles, rng), niveau, rng);
  }
  return { questionsDe, poser, choisir };
}
export type ModuleQuestions = ReturnType<typeof creerQuestions>;
