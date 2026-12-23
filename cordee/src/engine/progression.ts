// Ce qui dure d'une partie à l'autre : étoiles, rangs, quêtes du jour, succès, paquets débloqués.
import type { Contexte } from "./contexte.ts";
import { index } from "./contexte.ts";
import type { ModuleCordees } from "./cordees.ts";
import type { ModuleEquipe } from "./equipe.ts";
import type { ModuleQuestions } from "./questions.ts";
import { formule } from "./formule.ts";
import { generateur, hacher, tirer } from "./hasard.ts";
import type { Evenement, Quete, ResumeSucces } from "./types.ts";

export type ResumePaquets = { etapes?: number; victoires?: number; rivaux?: number; compagnons?: number; combos?: Record<string, number> };

export function moduleProgression({ contenu, gabarit, globales }: Contexte, cordees: ModuleCordees, equipe: ModuleEquipe, questions: ModuleQuestions) {
  const { progression } = contenu, { rangs, quetes } = progression;
  const TYPES_QUETE = index(quetes.types);

  function paquetDebloque(id: string, p?: ResumePaquets | null): boolean {
    const d = equipe.PAQUETS[id]?.deblocage;
    if (!d) return true;
    return !!p && !!formule(d.si)({
      etapes: p.etapes || 0, victoires: p.victoires || 0, rivaux: p.rivaux || 0, compagnons: p.compagnons || 0, jouees: (c: string) => p.combos?.[c] || 0,
    });
  }

  /** Étoiles de maîtrise d'une notion : il faut de la réussite ET un peu de pratique */
  function etoilesNotion(vues: number, justes: number): number {
    return progression.etoiles.find((e) => vues >= e.reponses && justes / vues >= e.reussite)?.etoiles ?? 0;
  }

  /** L'altitude (« mètres gravis ») ne se perd jamais */
  function rangDe(altitude: number) {
    const xp = Math.max(0, Math.floor(altitude || 0));
    let i = 0;
    while (i + 1 < rangs.length && xp >= rangs[i + 1]!.xp) i++;
    const ici = rangs[i]!, suivant = rangs[i + 1] ?? null;
    return { index: i, nom: ici.nom, xp, suivant, part: suivant ? (xp - ici.xp) / (suivant.xp - ici.xp) : 1, reste: suivant ? suivant.xp - xp : 0 };
  }

  /* ── Quêtes : les mêmes pour tous les élèves d'une même classe ── */
  function quetesDuJour(jour: string, classe: string | null): Quete[] {
    const g = generateur(hacher("quetes:" + jour + ":" + (classe || "")));
    return quetes.tirages.map((t, i) => {
      let type = "cordee", param: string | null = null, cible: number;
      if ("cordee" in t) {
        param = tirer(questions.cordeesDe(classe).filter((c) => cordees.CORDEES[c]!.cibleQuete), g);
        cible = cordees.CORDEES[param]!.cibleQuete!;
      } else {
        // les cibles au choix sont tirées avant la quête (ordre à conserver : il fixe les quêtes de chaque jour)
        const cibles = t.parmi.map((q) => (q.cibles.length > 1 ? tirer(q.cibles, g) : q.cibles[0]!));
        const q = tirer(t.parmi, g);
        type = q.type; cible = cibles[t.parmi.indexOf(q)]!;
      }
      return { id: jour + "-" + i, type, param, cible, n: 0, fait: false };
    });
  }
  /** Fait avancer les quêtes après un évènement ; renvoie celles qui viennent d'être réussies */
  function avancerQuetes(liste: Quete[] | null | undefined, ev: Evenement): Quete[] {
    return (liste ?? []).filter((q) => {
      const d = TYPES_QUETE[q.type];
      if (q.fait || !d || d.quand !== ev.t) return false;
      const env = { ...globales, ...ev, param: q.param, cible: q.cible }, avant = q.n;
      if (d.si && !formule(d.si)(env)) return false;
      q.n = d.atteint ? Math.max(q.n, Math.min(q.cible, formule(d.atteint)(env))) : q.n + 1;
      if (q.n === avant || q.n < q.cible) return false;
      q.n = q.cible;
      return (q.fait = true);
    });
  }
  function texteQuete(q: Quete): string {
    const d = TYPES_QUETE[q.type];
    return d ? gabarit(d.texte, { cible: q.cible, nom_cordee: q.param ? cordees.CORDEES[q.param]?.nom : "" }) : "";
  }

  /* ── Succès ── */
  const SUCCES = progression.succes.map((s) => ({ ...s, desc: gabarit(s.desc) }));
  /** Identifiants des succès qui viennent d'être obtenus */
  function nouveauxSucces(profil: ResumeSucces, ev: Evenement, obtenus: Record<string, unknown>): string[] {
    return SUCCES.filter((s) => !obtenus[s.id] && (!s.quand || s.quand === ev.t) && !!formule(s.si)({ ...globales, ...ev, profil })).map((s) => s.id);
  }

  return { paquetDebloque, etoilesNotion, rangDe, quetesDuJour, avancerQuetes, texteQuete, SUCCES, nouveauxSucces };
}
