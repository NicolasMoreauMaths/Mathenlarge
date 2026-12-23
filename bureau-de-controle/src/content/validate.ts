// Vérification complète du contenu : schémas + références croisées + stock de
// copies pour chaque jour. Fonction pure, sans accès disque.

import { z } from "zod";
import fr from "zod/v4/locales/fr.js";
import { LEVELS, VALID_COPY } from "../schemas/common.ts";
import { DirectivesFile } from "../schemas/directives.ts";
import type { Directive } from "../schemas/directives.ts";
import { BankEnvelope, Dossier } from "../schemas/dossiers.ts";
import type { BankMeta } from "../schemas/dossiers.ts";
import { FaultCodesFile } from "../schemas/fault-codes.ts";
import type { FaultCode } from "../schemas/fault-codes.ts";
import { activeCodes, freshCodes, isCompatible, isReachable, validCountRange } from "../engine/eligibility.ts";
import { AchievementsFile } from "../schemas/achievements.ts";
import type { Achievement } from "../schemas/achievements.ts";
import { StoryFile } from "../schemas/story.ts";
import type { Condition } from "../schemas/story.ts";
import { HouseholdFile } from "../schemas/household.ts";
import { Texts } from "../schemas/texts.ts";
import { VisitorsFile } from "../schemas/visitors.ts";
import { dayCoverage } from "./coverage.ts";
import { latexProblem, latexPieces } from "./latex.ts";
import type { Issue, RawContent, ValidationReport } from "./types.ts";

z.config(fr());

type Report = (where: string, message: string, level?: Issue["level"]) => void;

const pathText = (path: PropertyKey[]) =>
  path.map((k, i) => (typeof k === "number" ? `[${k}]` : (i ? "." : "") + String(k))).join("");

function parse<S extends z.ZodType>(schema: S, data: unknown, report: Report, prefix = ""): z.infer<S> | null {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  for (const i of r.error.issues) {
    report([prefix, pathText(i.path)].filter(Boolean).join(" → ") || "fichier", i.message);
  }
  return null;
}

function checkFaultCodes(data: unknown, report: Report): Record<string, FaultCode> | null {
  const file = parse(FaultCodesFile, data, report);
  if (!file) return null;
  const codes: Record<string, FaultCode> = {};
  for (const c of file.fault_codes) {
    if (codes[c.code]) report(c.code, "code défini deux fois");
    codes[c.code] = c;
  }
  if (!codes[VALID_COPY]) report(VALID_COPY, "code réservé absent du référentiel");
  return codes;
}

function checkDirectives(list: Directive[], codes: Record<string, FaultCode> | null, report: Report): void {
  list.forEach((d, i) => {
    const where = `jour ${d.day}`;
    if (d.day !== i + 1) report(where, `jours attendus dans l'ordre, sans trou ni doublon : ici, le jour ${i + 1}`);
    for (const code of d.active_fault_codes) {
      if (code === VALID_COPY) report(where, `${VALID_COPY} n'est pas une règle à vérifier : le retirer de active_fault_codes`);
      else if (codes && !codes[code]) report(where, `code inconnu « ${code} » (absent de fault-codes.json)`);
    }
    const dropped = (list[i - 1]?.active_fault_codes ?? []).filter((c) => !d.active_fault_codes.includes(c));
    if (dropped.length) report(where, `règles cumulatives : il manque ${dropped.join(", ")}, déjà actif la veille`);
  });
}

function checkBank(file: string, data: unknown, codes: Record<string, FaultCode> | null, report: Report): { meta: BankMeta; dossiers: Dossier[] } | null {
  const envelope = parse(BankEnvelope, data, report);
  if (!envelope) return null;
  const meta = envelope.bank;
  if (`${meta.id}.json` !== file) report("bank.id", `« ${meta.id} » ne correspond pas au nom du fichier (${file})`);

  const dossiers: Dossier[] = [];
  envelope.dossiers.forEach((raw, i) => {
    const id = (raw as { id?: unknown } | null)?.id;
    const where = typeof id === "string" && id ? id : `dossier n° ${i + 1}`;
    const d = parse(Dossier, raw, report, where);
    if (!d) return;
    dossiers.push(d);
    if (meta.theme && d.theme !== meta.theme) report(where, `thème « ${d.theme} », alors que la banque est « ${meta.theme} »`);
    if (meta.level && d.level !== meta.level) report(where, `niveau ${d.level}, alors que la banque est ${meta.level}`);
    for (const tex of latexPieces(d)) {
      const problem = latexProblem(tex);
      if (problem) report(where, `LaTeX illisible « ${tex} » : ${problem}`);
    }
    if (!codes) return;
    // le schéma garantit que fault_code figure dans directive_tags quand la copie est fautive
    for (const code of d.directive_tags) {
      if (!codes[code]) report(where, `code inconnu « ${code} » (absent de fault-codes.json)`);
      else if (!codes[code].levels.includes(d.level)) report(where, `le code ${code} n'est pas prévu en ${d.level} (voir levels dans fault-codes.json)`);
    }
  });
  return { meta, dossiers };
}

/** Les rendez-vous fixes doivent désigner un visiteur connu et une place qui existe ce jour-là. */
function checkVisitors(file: VisitorsFile, days: Directive[], report: Report): void {
  for (const id of duplicates(file.visitors.map((v) => v.id))) report(id, "visiteur défini deux fois");
  const slots = file.scripted.map((s) => `jour ${s.day}, place ${s.position}`);
  for (const slot of duplicates(slots)) report(slot, "deux visiteurs prévus à la même place");
  file.scripted.forEach((s, i) => {
    if (!file.visitors.some((v) => v.id === s.visitor)) report(slots[i]!, `visiteur inconnu « ${s.visitor} »`);
    const day = days.find((d) => d.day === s.day);
    if (!day) report(slots[i]!, "ce jour n'existe pas");
    else if (s.position > day.dossier_count) report(slots[i]!, `il n'y a que ${day.dossier_count} copies ce jour-là`);
  });
  const most = Math.max(0, ...days.map((d) => d.dossier_count));
  if (file.visitors.length < most) report("visitors", `${file.visitors.length} visiteurs pour ${most} copies : certains passeront deux fois dans la journée`, "warning");
}

/** Dépenses, évènements et conséquences doivent désigner des situations, des personnes et des jours qui existent. */
function checkHousehold(file: HouseholdFile, days: Directive[], report: Report): void {
  const situations = new Set(file.situations.map((s) => s.id)), people = new Set(file.family.map((m) => m.id));
  for (const id of duplicates([...file.expenses, ...file.situations, ...file.family].map((x) => x.id))) report(id, "identifiant utilisé plusieurs fois");
  const known = (where: string, ids: string[]) => ids.forEach((id) => { if (!situations.has(id)) report(where, `situation inconnue « ${id} »`); });
  for (const s of file.situations) for (const m of s.members) if (!people.has(m)) report(s.id, `membre de la famille inconnu « ${m} »`);
  for (const e of file.expenses) {
    known(e.id, [...e.needs, ...e.unless, ...[e.paid, ...e.unpaid].flatMap((x) => (x ? [...x.starts, ...x.clears] : []))]);
    if (e.from_day > days.length) report(e.id, `le jour ${e.from_day} n'existe pas`);
    if (e.until_day && e.until_day < e.from_day) report(e.id, "until_day est avant from_day");
  }
  for (const e of file.events) {
    known(`soir ${e.day}`, [...e.starts, ...e.clears]);
    if (e.day > days.length) report(`soir ${e.day}`, "ce jour n'existe pas");
    if (e.speaker && !people.has(e.speaker)) report(`soir ${e.day}`, `membre de la famille inconnu « ${e.speaker} »`);
  }
  const cleared = new Set([...file.expenses.flatMap((e) => [e.paid, ...e.unpaid]), ...file.events].flatMap((x) => x?.clears ?? []));
  for (const s of file.situations) if (!cleared.has(s.id)) report(s.id, "rien ne met fin à cette situation : elle durerait jusqu'au dernier jour", "warning");
}

/** L'histoire doit désigner des personnes, des jours et des choix qui existent, et ne jamais bloquer le joueur. */
function checkStory(file: StoryFile, list: Achievement[], ctx: { days: Directive[]; visitors: VisitorsFile | null; codes: Record<string, FaultCode> | null }, report: Report, inList: Report): void {
  const { days, visitors, codes } = ctx;
  const people = new Set(["cheffe", ...file.people.map((p) => p.id), ...(visitors?.visitors.map((v) => v.id) ?? [])]);
  const flags = new Set([...(file.returning ? [file.returning] : []), ...file.encounters.flatMap((e) => e.choices.flatMap((c) => c.sets))]);
  const used = new Set<string>();
  const uses = (where: string, ids: string[], to = report) => ids.forEach((id) => { used.add(id); if (!flags.has(id)) to(where, `choix inconnu « ${id} » : aucune rencontre ne le pose (sets)`); });
  const check = (where: string, c: Condition, day?: number) => {
    uses(where, [...c.needs, ...c.unless]);
    if (day !== undefined && !days.some((d) => d.day === day)) report(where, `le jour ${day} n'existe pas`);
  };
  for (const id of duplicates([...file.encounters, ...file.endings].map((x) => x.id))) report(id, "identifiant utilisé plusieurs fois");
  for (const p of file.people) if (p.id === "cheffe" || visitors?.visitors.some((v) => v.id === p.id)) report(p.id, "cet identifiant est déjà pris (cheffe ou visitors.json)");
  for (const id of duplicates(file.people.map((p) => p.id))) report(id, "personne définie deux fois");
  for (const e of file.encounters) {
    check(e.id, e, e.day);
    if (visitors && !people.has(e.who)) report(e.id, `personne inconnue « ${e.who} »`);
    const count = days.find((d) => d.day === e.day)?.dossier_count ?? Infinity;
    if (e.before && e.before > count) report(e.id, `il n'y a que ${count} copies ce jour-là ; retirer before pour une rencontre après la dernière`);
    if (!e.choices.some((c) => !c.needs.length && !c.unless.length && c.money >= 0)) report(e.id, "au moins un choix doit être gratuit et sans condition, sinon le joueur peut rester bloqué");
    for (const c of e.choices) uses(e.id, [...c.needs, ...c.unless, ...c.clears]);
  }
  for (const m of file.mornings) check(`gazette du jour ${m.day}`, m, m.day);
  for (const l of file.letters) check(`courrier du jour ${l.day}`, l, l.day);
  for (const d of days) if (!file.mornings.some((m) => m.day === d.day)) report(`gazette du jour ${d.day}`, "aucune une pour ce jour", "warning");
  file.epilogue.forEach((x, i) => check(`épilogue n° ${i + 1}`, x));
  for (const x of file.endings) check(x.id, x);
  const { needs, unless, min_rate, project, min_goal, max_goal, serene } = file.endings.at(-1)!;
  if (needs.length || unless.length || [min_rate, project, min_goal, max_goal, serene].some((x) => x !== undefined)) report(file.endings.at(-1)!.id, "la dernière fin doit être sans condition");
  const total = days.reduce((n, d) => n + d.dossier_count, 0);
  if (file.project.target > total) report("project", `${file.project.target} pièces demandées pour ${total} copies en tout : impossible à atteindre`);

  for (const id of duplicates(list.map((a) => a.id))) inList(id, "succès défini deux fois");
  for (const a of list) {
    if ("flag" in a.when) uses(a.id, [a.when.flag], inList);
    else if ("ending" in a.when) { const { ending } = a.when; if (!file.endings.some((e) => e.id === ending)) inList(a.id, `fin inconnue « ${ending} »`); }
    else if (a.when.code && codes && !codes[a.when.code]) inList(a.id, `code inconnu « ${a.when.code} »`);
    else if (a.when.metric === "endings" && a.when.min > file.endings.length) inList(a.id, `il n'y a que ${file.endings.length} fins`);
  }
  for (const f of flags) if (!used.has(f)) report(f, "ce choix ne sert nulle part (ni condition, ni succès)", "warning");
}

function duplicates(items: string[]): string[] {
  return [...new Set(items.filter((x, i) => items.indexOf(x) !== i))];
}

export function validateContent(raw: RawContent): ValidationReport {
  const issues: Issue[] = [];
  const reporter = (file: string): Report => (where, message, level = "error") => issues.push({ level, file, where, message });
  const inCodes = reporter("fault-codes.json"), inDays = reporter("directives.json"), inBanks = reporter("dossiers/");

  const codes = checkFaultCodes(raw.faultCodes, inCodes);
  const plan = parse(DirectivesFile, raw.directives, inDays);
  if (plan) checkDirectives(plan.directives, codes, inDays);

  const texts = parse(Texts, raw.texts, reporter("texts.json"));

  const visitors = parse(VisitorsFile, raw.visitors, reporter("visitors.json"));
  if (visitors && plan) checkVisitors(visitors, plan.directives, reporter("visitors.json"));

  const household = parse(HouseholdFile, raw.household, reporter("household.json"));
  if (household && plan) checkHousehold(household, plan.directives, reporter("household.json"));

  const story = parse(StoryFile, raw.story, reporter("story.json"));
  const trophies = parse(AchievementsFile, raw.achievements, reporter("achievements.json"));
  if (story && plan) checkStory(story, trophies?.achievements ?? [], { days: plan.directives, visitors, codes }, reporter("story.json"), reporter("achievements.json"));

  if (!raw.banks.length) inBanks("dossiers", "aucune banque de dossiers");
  const banks = raw.banks.flatMap(({ file, data }) => checkBank(file, data, codes, reporter(`dossiers/${file}`)) ?? []);
  const dossiers = banks.flatMap((b) => b.dossiers);
  for (const id of duplicates(dossiers.map((d) => d.id))) inBanks(id, "identifiant de dossier utilisé plusieurs fois");
  for (const id of duplicates(banks.map((b) => b.meta.id))) inBanks(id, "identifiant de banque utilisé plusieurs fois");
  for (const alias of duplicates(dossiers.map((d) => d.student_alias))) inBanks(alias, "même alias sur plusieurs copies", "warning");

  // Le stock n'est compté que sur un contenu sain : sinon une seule faute de
  // frappe ferait croire qu'il manque des copies.
  const sound = !issues.some((i) => i.level === "error");
  const coverage = plan && sound ? plan.directives.map((d) => dayCoverage(d, plan.mix, dossiers)) : [];
  if (plan && sound) {
    for (const c of coverage) {
      const [min, max] = validCountRange(c.dossier_count, plan.mix);
      for (const level of LEVELS) {
        const { valid, invalid, enough } = c.byLevel[level];
        if (!enough) inDays(`jour ${c.day}`, `pas assez de copies pour un élève de ${level} : il en faut ${c.dossier_count}, dont ${min} à ${max} valides ; `
          + `il y en a ${valid} valide(s) et ${invalid} invalide(s) pour ces règles`);
      }
    }
    if (codes) for (const d of plan.directives) {
      const fresh = freshCodes(plan, d);
      for (const level of LEVELS) for (const code of activeCodes({ faultCodes: codes }, d, level)) {
        const tested = dossiers.some((x) => x.fault_code === code && isReachable(x.level, level));
        if (fresh.includes(code) && !tested) inDays(`jour ${d.day}`, `la règle ${code} est annoncée en ${level}, mais aucune copie ne contient cette erreur`, "warning");
      }
    }
    // règles cumulatives : ce qui ne sort pas le dernier jour ne sort jamais
    const last = plan.directives.at(-1)!;
    for (const d of dossiers) if (!isCompatible(d, last)) inBanks(d.id, "cette copie ne peut sortir aucun jour (règles jamais actives)", "warning");
  }

  const ok = !issues.some((i) => i.level === "error");
  const active = new Set(plan?.directives.flatMap((d) => d.active_fault_codes));
  const byCode: Record<string, number> = {};
  for (const d of dossiers) if (!d.is_valid) byCode[d.fault_code] = (byCode[d.fault_code] ?? 0) + 1;
  const valid = dossiers.filter((d) => d.is_valid).length;
  return {
    ok,
    issues,
    content: ok && codes && plan && texts && visitors && household && story && trophies
      ? { faultCodes: codes, mix: plan.mix, minBalance: plan.min_balance, directives: plan.directives, banks: banks.map((b) => b.meta), dossiers, texts, visitors, household, story, achievements: trophies.achievements }
      : null,
    stats: {
      faultCodes: Object.keys(codes ?? {}).length,
      days: plan?.directives.length ?? 0,
      banks: banks.length,
      dossiers: dossiers.length,
      valid,
      invalid: dossiers.length - valid,
      byCode,
      idleCodes: Object.keys(codes ?? {}).filter((c) => c !== VALID_COPY && !active.has(c)),
      coverage,
    },
  };
}
