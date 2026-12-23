// Les questions du gardien : au refuge et à l'entraînement.
import type { Question } from "../schemas/savoir.ts";
import type { Contexte } from "./contexte.ts";
import { index } from "./contexte.ts";
import type { ModuleCordees } from "./cordees.ts";
import { formule } from "./formule.ts";
import type { Env } from "./formule.ts";
import { melanger, rngPour, tirer } from "./hasard.ts";
import type { Rng } from "./hasard.ts";
import type { Partie, QuestionPosee } from "./types.ts";

export function moduleQuestions({ contenu, gabarit }: Contexte, cordees: ModuleCordees) {
  const { programme, reglages } = contenu;
  const modeles = index(contenu.questions), CLASSES = index(programme.classes), ORDRE_CLASSES = programme.classes.map((c) => c.id);
  const NOTIONS = programme.notions.map((n) => ({ ...modeles[n.id]!, classe: n.classe }));
  const classeCordee = Object.fromEntries(programme.cordees.map((c) => [c.id, c.classe]));
  type Notion = (typeof NOTIONS)[number];

  /** Sans classe choisie, on considère tout le programme du collège */
  function rangClasse(c: string | null | undefined): number { const i = ORDRE_CLASSES.indexOf(c ?? ""); return i < 0 ? ORDRE_CLASSES.length - 1 : i; }
  /** Les notions au programme jusqu'à cette classe */
  function notionsDe(classe: string | null | undefined): Notion[] { return NOTIONS.filter((t) => !classe || rangClasse(t.classe) <= rangClasse(classe)); }
  function cordeesDe(classe: string | null | undefined): string[] {
    return cordees.VRAIES_CORDEES.filter((c) => !classe || rangClasse(classeCordee[c]) <= rangClasse(classe));
  }

  /** Les trois mauvaises réponses. L'erreur classique, si elle est indiquée, est toujours proposée (sauf si elle tombe juste). */
  function pieges(q: Question, env: Env): unknown[] {
    const l: unknown[] = formule(q.pieges)(env);
    if (q.piegeObligatoire) {
      const p = formule(q.piegeObligatoire)(env);
      if (p !== env.bonne && !l.includes(p)) l[0] = p;
    }
    return l;
  }
  /** Fabrique une question à partir de son modèle (src/data/questions/) */
  function poser(q: Question, rng?: Rng | null): QuestionPosee {
    const env: Env = { rng: rng ?? null };
    for (const v of q.tirage) env[v.nom] = formule(v.vaut)(env);
    env.bonne = formule(q.bonne)(env);
    env.pieges = pieges(q, env);
    const ecrire = (x: unknown) => (q.unite ? `${x} ${q.unite}` : String(x));
    const choix = melanger([env.bonne, ...env.pieges], rng).map(ecrire);
    return { theme: q.id, notion: q.notion, enonce: gabarit(q.enonce, env), choix, bonne: choix.indexOf(ecrire(env.bonne)), explication: gabarit(q.correction, env), reponse: null };
  }

  /** La question du refuge : les notions de l'année (ou du massif en cours) reviennent plus souvent. */
  function genererQuestion(run: Partie, rng?: Rng | null, imposee?: string | null): QuestionPosee {
    const g = rng ?? rngPour(run, "question" + run.etape), { massifs, etapes } = reglages.parcours;
    const massif = Math.min(massifs.length - 1, Math.floor(run.etape / etapes.length));
    if (imposee) return poser(modeles[imposee]!, g);
    const urne = notionsDe(run.classe).flatMap((t) => {
      if (!run.classe && t.massif > massif) return [];
      const duMoment = run.classe ? t.classe === run.classe || CLASSES[run.classe]!.revisions.includes(t.id) : t.massif === massif;
      return Array<Notion>(duMoment ? reglages.questions.poidsNotionDuMoment : 1).fill(t);
    });
    return poser(tirer(urne, g), g);
  }

  /** Une question d'entraînement. notion = null → au hasard dans le programme de la classe */
  function questionLibre(notion: string | null, rng: Rng, classe: string | null): QuestionPosee {
    const permises = notionsDe(classe);
    return poser((notion ? modeles[notion] : tirer(permises, rng)) ?? permises[0]!, rng);
  }

  /** Réponse du joueur au refuge (une seule tentative) */
  function repondreQuestion(run: Partie, i: number) {
    const q = run.refuge?.question;
    if (!q || q.reponse != null || i < 0 || i >= q.choix.length) return null;
    q.reponse = i;
    const juste = i === q.bonne, pieces = juste ? reglages.gains.question : 0;
    run.stats.questions++;
    if (juste) { run.stats.bonnes++; run.pieces += pieces; }
    return { juste, bonne: q.bonne, explication: q.explication, pieces };
  }

  return { CLASSES, ORDRE_CLASSES, NOTIONS, rangClasse, notionsDe, cordeesDe, genererQuestion, questionLibre, repondreQuestion };
}
export type ModuleQuestions = ReturnType<typeof moduleQuestions>;
