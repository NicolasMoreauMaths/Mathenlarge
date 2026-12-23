// Vérification complète du contenu : schémas + références croisées + cohérence
// des banques d'exercices. Fonction pure (sans accès disque) : elle sert à la
// fois au script validate-banks et à l'import de banque dans le jeu.

import { z } from "zod";
import { checkAnswer, normalizeChoice, parseNumeric } from "../engine/math/check.ts";
import { parseRelation, tryParse, variablesOf } from "../engine/math/expr.ts";
import { hasBalancedMath, splitMathText } from "../engine/math/text.ts";
import { CardsFile } from "../schemas/cards.ts";
import type { CardDef } from "../schemas/cards.ts";
import { LEVELS, TIERS } from "../schemas/common.ts";
import type { CombatEffect, RunEffect } from "../schemas/effects.ts";
import { EnemiesFile } from "../schemas/enemies.ts";
import { EventsFile } from "../schemas/events.ts";
import { BankFile, EXPRESSION_FORMS, NUMERIC_FORMS } from "../schemas/math-bank.ts";
import type { Exercise } from "../schemas/math-bank.ts";
import { RelicsFile } from "../schemas/relics.ts";
import { Rules } from "../schemas/rules.ts";
import { StatusesFile } from "../schemas/statuses.ts";
import { Texts } from "../schemas/texts.ts";
import type { Content, Coverage, Issue, RawContent, ValidationReport } from "./types.ts";

z.config(z.locales.fr());

const SUSPICIOUS = /\b(NaN|undefined|null|Infinity)\b|\[object Object\]/;

/** Décrit l'endroit d'une erreur de schéma en citant l'identifiant de l'objet concerné. */
function describePath(data: unknown, path: PropertyKey[]): string {
  let cur: unknown = data;
  let lastId = "";
  const shown: string[] = [];
  for (const key of path) {
    if (cur && typeof cur === "object") {
      cur = (cur as Record<PropertyKey, unknown>)[key];
      if (cur && typeof cur === "object" && typeof (cur as { id?: unknown }).id === "string") {
        lastId = (cur as { id: string }).id;
      }
    }
    shown.push(typeof key === "number" ? `[${key}]` : (shown.length ? "." : "") + String(key));
  }
  return shown.join("") + (lastId ? ` (${lastId})` : "");
}

function parseFile<S extends z.ZodType>(schema: S, data: unknown, file: string, issues: Issue[]): z.infer<S> | null {
  const r = schema.safeParse(data);
  if (r.success) return r.data;
  for (const i of r.error.issues) {
    issues.push({ level: "error", file, where: describePath(data, i.path), message: i.message });
  }
  return null;
}

function findDuplicates<T>(items: T[], key: (t: T) => string): string[] {
  const seen = new Set<string>(), dup = new Set<string>();
  for (const it of items) {
    const k = key(it);
    if (seen.has(k)) dup.add(k);
    seen.add(k);
  }
  return [...dup];
}

function index<T extends { id: string }>(items: T[]): Record<string, T> {
  return Object.fromEntries(items.map((it) => [it.id, it]));
}

const CARD_TARGETS = new Set(["self", "enemy", "all_enemies", "random_enemy"]);
const ENEMY_TARGETS = new Set(["self", "player", "allies"]);
const TRIGGER_TARGETS = new Set(["self", "enemy", "all_enemies", "random_enemy", "player", "allies", "attacker"]);

/** Vérifie un exercice (au-delà du schéma) : cohérence de la réponse, écritures mathématiques lisibles… */
export function checkExercise(ex: Exercise, file: string, issues: Issue[]): void {
  const where = `exercice ${ex.id}`;
  const err = (message: string) => issues.push({ level: "error", file, where, message });
  const warn = (message: string) => issues.push({ level: "warning", file, where, message });

  if (ex.type === "qcm") {
    if (!ex.choices) { err("QCM sans propositions (choices)"); return; }
    const norm = ex.choices.map(normalizeChoice);
    if (new Set(norm).size !== norm.length) err("QCM : deux propositions identiques");
    if (typeof ex.answer !== "string" || !norm.includes(normalizeChoice(ex.answer))) {
      err(`QCM : la réponse « ${ex.answer} » ne figure pas parmi les propositions`);
    }
    if (ex.tolerance !== undefined) err("tolerance n'a de sens que pour le type numeric");
    if (ex.answer_form && ex.answer_form !== "any") err("answer_form n'a pas de sens pour un QCM");
  } else {
    if (ex.choices) err(`choices n'a de sens que pour un QCM (type actuel : ${ex.type})`);
  }

  if (ex.type === "numeric") {
    const v = parseNumeric(ex.answer, ex.unit);
    if (!v) err(`réponse numérique illisible : « ${ex.answer} » (attendu : 12 ; -3,5 ; 7/4)`);
    for (const a of ex.accept ?? []) if (!parseNumeric(a, ex.unit)) err(`réponse acceptée illisible : « ${a} »`);
    if (ex.answer_form && !(NUMERIC_FORMS as readonly string[]).includes(ex.answer_form)) {
      err(`answer_form « ${ex.answer_form} » ne convient pas au type numeric`);
    }
    if (v && ex.tolerance !== undefined && Math.abs(v.value) > 0 && ex.tolerance >= Math.abs(v.value)) {
      warn(`tolérance (${ex.tolerance}) aussi grande que la réponse (${v.value})`);
    }
  }

  if (ex.type === "expression") {
    const node = tryParse(String(ex.answer));
    if (!node) err(`réponse littérale illisible : « ${ex.answer} »`);
    else if (variablesOf(node).size === 0) warn("type expression sans lettre : le type numeric conviendrait mieux");
    for (const a of ex.accept ?? []) if (!tryParse(String(a))) err(`réponse acceptée illisible : « ${a} »`);
    if (ex.tolerance !== undefined) err("tolerance n'a de sens que pour le type numeric");
    if (ex.answer_form && !(EXPRESSION_FORMS as readonly string[]).includes(ex.answer_form)) {
      err(`answer_form « ${ex.answer_form} » ne convient pas au type expression`);
    }
  }

  // La réponse officielle doit être acceptée par le correcteur du jeu.
  if (ex.type !== "qcm") {
    const self = checkAnswer(ex, String(ex.answer).replace(".", ","));
    if (self.status !== "correct") {
      err(`la réponse officielle « ${ex.answer} » serait refusée par le jeu (${self.status}${self.detail ? " : " + self.detail : ""})`);
    }
  }

  // Écritures mathématiques entre $…$
  const texts: [string, string][] = [
    ["prompt", ex.prompt], ["hint", ex.hint],
    ...ex.solution_steps.map((s, i): [string, string] => [`solution_steps[${i}]`, s]),
    ...(ex.choices ?? []).map((s, i): [string, string] => [`choices[${i}]`, s]),
  ];
  for (const [field, text] of texts) {
    if (SUSPICIOUS.test(text)) err(`${field} contient une valeur suspecte (« ${SUSPICIOUS.exec(text)![0]} »)`);
    if (!hasBalancedMath(text)) { err(`${field} : un $ n'est pas refermé`); continue; }
    for (const seg of splitMathText(text)) {
      if (seg.kind !== "math") continue;
      try { parseRelation(seg.value); } catch (e) {
        warn(`${field} : écriture « ${seg.value} » non reconnue (${(e as Error).message}) — elle sera affichée telle quelle`);
      }
    }
  }
}

export function validateContent(raw: RawContent): ValidationReport {
  const issues: Issue[] = [];
  const err = (file: string, where: string, message: string) => issues.push({ level: "error", file, where, message });
  const warn = (file: string, where: string, message: string) => issues.push({ level: "warning", file, where, message });

  const rules = parseFile(Rules, raw.rules, "rules.json", issues);
  const cardsFile = parseFile(CardsFile, raw.cards, "cards.json", issues);
  const relicsFile = parseFile(RelicsFile, raw.relics, "relics.json", issues);
  const statusesFile = parseFile(StatusesFile, raw.statuses, "statuses.json", issues);
  const enemiesFile = parseFile(EnemiesFile, raw.enemies, "enemies.json", issues);
  const eventsFile = parseFile(EventsFile, raw.events, "events.json", issues);
  const texts = parseFile(Texts, raw.texts, "texts.json", issues);
  const banks = raw.banks.map((b) => ({ file: `math-bank/${b.file}`, data: parseFile(BankFile, b.data, `math-bank/${b.file}`, issues) }));

  const cards = cardsFile?.cards ?? [];
  const relics = relicsFile?.relics ?? [];
  const statuses = statusesFile?.statuses ?? [];
  const enemies = enemiesFile?.enemies ?? [];
  const encounters = enemiesFile?.encounters ?? [];
  const events = eventsFile?.events ?? [];

  // ── identifiants uniques ──
  for (const [file, list] of [
    ["cards.json", cards], ["relics.json", relics], ["statuses.json", statuses],
    ["enemies.json", enemies], ["enemies.json (encounters)", encounters], ["events.json", events],
  ] as const) {
    for (const d of findDuplicates(list as { id: string }[], (x) => x.id)) err(file, d, "identifiant en double");
  }

  const cardIds = new Set(cards.map((c) => c.id));
  const relicIds = new Set(relics.map((r) => r.id));
  const statusIds = new Set(statuses.map((s) => s.id));
  const enemyIds = new Set(enemies.map((e) => e.id));
  const themeIds = new Set(rules?.themes.map((t) => t.id) ?? []);

  // ── effets : références et cibles ──
  const checkCombatEffects = (effects: CombatEffect[] | undefined, allowed: Set<string>, file: string, where: string) => {
    for (const e of effects ?? []) {
      if (e.type === "status" && statusesFile && !statusIds.has(e.status)) err(file, where, `état inconnu « ${e.status} »`);
      if (e.type === "add_card" && cardsFile && !cardIds.has(e.card)) err(file, where, `carte inconnue « ${e.card} »`);
      const target = "target" in e ? e.target : undefined;
      if (target && !allowed.has(target)) err(file, where, `cible « ${target} » impossible ici (${[...allowed].join(", ")})`);
    }
  };
  const checkRunEffects = (effects: RunEffect[] | undefined, file: string, where: string) => {
    for (const e of effects ?? []) {
      if (e.type === "gain_card" && e.card && cardsFile && !cardIds.has(e.card)) err(file, where, `carte inconnue « ${e.card} »`);
      if (e.type === "gain_relic" && e.relic && relicsFile && !relicIds.has(e.relic)) err(file, where, `relique inconnue « ${e.relic} »`);
    }
  };

  // ── cartes ──
  const quizTypes = new Set<string>(rules?.quiz.card_types ?? []);
  for (const c of cards) {
    const where = `carte ${c.id}`;
    const variants: [string, Pick<CardDef, "effects" | "combo">][] = [["", c]];
    if (c.upgrade) variants.push([" (améliorée)", { effects: c.upgrade.effects ?? c.effects, combo: c.upgrade.combo ?? c.combo }]);
    for (const [suffix, v] of variants) {
      const all = [...v.effects, ...(v.combo ?? [])];
      checkCombatEffects(all, CARD_TARGETS, "cards.json", where + suffix);
      const hitsEnemy = all.some((e) => "target" in e && e.target === "enemy");
      if (hitsEnemy && c.target !== "enemy") err("cards.json", where + suffix, "un effet vise « enemy » : la carte doit avoir target = enemy");
      if (!hitsEnemy && c.target === "enemy") err("cards.json", where + suffix, "target = enemy mais aucun effet ne vise l'ennemi choisi");
      if (c.type === "attack" && !v.effects.some((e) => e.type === "damage")) err("cards.json", where + suffix, "une carte Attaque doit infliger des dégâts");
    }
    const playable = !c.keywords?.includes("unplayable");
    if (playable && c.effects.length === 0) err("cards.json", where, "carte jouable sans aucun effet");
    if (c.upgrade && Object.keys(c.upgrade).length === 0) err("cards.json", where, "upgrade vide : l'amélioration ne change rien");
    if (c.combo?.length && !quizTypes.has(c.type)) warn("cards.json", where, `combo défini mais le type « ${c.type} » ne déclenche pas de question`);
    if (rules) {
      if (quizTypes.has(c.type) && playable && c.tags.length === 0) err("cards.json", where, `type « ${c.type} » : il faut au moins une étiquette pédagogique (tags) pour tirer une question`);
    }
  }

  // ── états, reliques ──
  for (const s of statuses) {
    for (const t of s.triggers ?? []) checkCombatEffects(t.effects, TRIGGER_TARGETS, "statuses.json", `état ${s.id}`);
    if (!s.modifiers?.length && !s.triggers?.length) warn("statuses.json", `état ${s.id}`, "état sans modificateur ni déclencheur : il ne fait rien");
  }
  for (const r of relics) {
    for (const t of r.triggers ?? []) checkCombatEffects(t.effects, TRIGGER_TARGETS, "relics.json", `relique ${r.id}`);
    checkRunEffects(r.on_pickup, "relics.json", `relique ${r.id}`);
  }

  // ── ennemis et rencontres ──
  for (const e of enemies) {
    const where = `ennemi ${e.id}`;
    const moveIds = new Set(Object.keys(e.moves));
    const used = new Set<string>();
    const refs = e.pattern.type === "cycle" ? e.pattern.sequence : e.pattern.moves.map((m) => m.move);
    for (const m of [...(e.pattern.opening ?? []), ...refs]) {
      used.add(m);
      if (!moveIds.has(m)) err("enemies.json", where, `le schéma d'intentions cite une action inconnue « ${m} »`);
    }
    for (const m of moveIds) if (!used.has(m)) warn("enemies.json", where, `action « ${m} » jamais utilisée`);
    for (const [id, m] of Object.entries(e.moves)) checkCombatEffects(m.effects, ENEMY_TARGETS, "enemies.json", `${where}, action ${id}`);
    for (const s of e.start_statuses ?? []) if (statusesFile && !statusIds.has(s.status)) err("enemies.json", where, `état inconnu « ${s.status} »`);
    if (rules) for (const t of [...e.affinities.weak, ...e.affinities.resist]) {
      if (!themeIds.has(t)) err("enemies.json", where, `affinité : thème inconnu « ${t} »`);
    }
    for (const t of e.affinities.weak) if (e.affinities.resist.includes(t)) err("enemies.json", where, `« ${t} » est à la fois une faiblesse et une résistance`);
  }
  for (const enc of encounters) {
    for (const id of enc.enemies) {
      if (!enemyIds.has(id)) err("enemies.json", `rencontre ${enc.id}`, `ennemi inconnu « ${id} »`);
    }
    const tiers = enc.enemies.map((id) => enemies.find((e) => e.id === id)?.tier);
    if (enc.tier !== "normal" && !tiers.includes(enc.tier)) warn("enemies.json", `rencontre ${enc.id}`, `rencontre « ${enc.tier} » sans ennemi de ce rang`);
  }

  // ── événements ──
  for (const ev of events) {
    ev.choices.forEach((c, i) => {
      const where = `événement ${ev.id}, choix ${i + 1}`;
      for (const o of c.outcomes) checkRunEffects(o.effects, "events.json", where);
      if (c.quiz && c.quiz.theme !== "any" && rules && !themeIds.has(c.quiz.theme)) err("events.json", where, `thème inconnu « ${c.quiz.theme} »`);
    });
    if (!ev.choices.some((c) => !c.requires)) warn("events.json", `événement ${ev.id}`, "tous les choix ont une condition : le joueur pourrait rester bloqué (un choix libre est ajouté d'office)");
  }

  // ── banques d'exercices ──
  const exercises: Exercise[] = [];
  const seenIds = new Map<string, string>();
  const bankIds = new Map<string, string>();
  const coverage: Coverage = {};
  for (const { file, data } of banks) {
    if (!data) continue;
    if (bankIds.has(data.bank.id)) err(file, `banque ${data.bank.id}`, `identifiant de banque déjà utilisé par ${bankIds.get(data.bank.id)}`);
    bankIds.set(data.bank.id, file);
    if (data.exercises.length === 0) warn(file, `banque ${data.bank.id}`, "banque vide");
    const prompts = new Map<string, string>();
    for (const ex of data.exercises) {
      if (seenIds.has(ex.id)) err(file, `exercice ${ex.id}`, `identifiant déjà utilisé dans ${seenIds.get(ex.id)}`);
      seenIds.set(ex.id, file);
      if (rules && !themeIds.has(ex.theme)) err(file, `exercice ${ex.id}`, `thème inconnu « ${ex.theme} » (thèmes : ${[...themeIds].join(", ")})`);
      if (data.bank.theme && ex.theme !== data.bank.theme) warn(file, `exercice ${ex.id}`, `thème « ${ex.theme} » différent de celui de la banque (« ${data.bank.theme} »)`);
      if (data.bank.level && ex.level !== data.bank.level) warn(file, `exercice ${ex.id}`, `niveau « ${ex.level} » différent de celui de la banque (« ${data.bank.level} »)`);
      const p = normalizeChoice(ex.prompt);
      if (prompts.has(p)) warn(file, `exercice ${ex.id}`, `même énoncé que ${prompts.get(p)}`);
      prompts.set(p, ex.id);
      checkExercise(ex, file, issues);
      exercises.push(ex);
      const row = ((coverage[ex.theme] ??= {})[ex.level] ??= [0, 0, 0, 0, 0]);
      row[ex.difficulty - 1]!++;
    }
  }

  // ── règles : références et couverture ──
  if (rules) {
    for (const d of rules.player.starting_deck) if (cardsFile && !cardIds.has(d.card)) err("rules.json", "player.starting_deck", `carte inconnue « ${d.card} »`);
    for (const r of rules.player.starting_relics) if (relicsFile && !relicIds.has(r)) err("rules.json", "player.starting_relics", `relique inconnue « ${r} »`);
    for (const d of findDuplicates(rules.themes, (t) => t.id)) err("rules.json", "themes", `thème en double « ${d} »`);
    const streaks = rules.quiz.precision.map((p) => p.streak);
    if (streaks[0] !== 1) err("rules.json", "quiz.precision", "le premier palier doit commencer à streak = 1");
    if (streaks.some((s, i) => i > 0 && s <= streaks[i - 1]!)) err("rules.json", "quiz.precision", "les paliers doivent être en ordre croissant de streak");
    rules.acts.forEach((a, i) => { if (a.id !== i + 1) err("rules.json", "acts", `les actes doivent être numérotés 1, 2, 3… (trouvé ${a.id} en position ${i + 1})`); });

    for (const act of rules.acts) {
      const diff = rules.quiz.difficulty.find((d) => d.act === act.id);
      if (!diff) err("rules.json", "quiz.difficulty", `aucune difficulté définie pour l'acte ${act.id}`);
      if (enemiesFile) {
        for (const tier of TIERS) {
          if (tier === "elite" && rules.map.rooms.elite === 0) continue;
          if (!encounters.some((e) => e.act === act.id && e.tier === tier)) err("enemies.json", `acte ${act.id}`, `aucune rencontre de rang « ${tier} »`);
        }
      }
      if (eventsFile && rules.map.rooms.event > 0 && !events.some((e) => e.acts.includes(act.id))) err("events.json", `acte ${act.id}`, "aucun événement disponible");
    }

    // étiquettes des cartes → il faut des exercices à chaque niveau
    const tagUsers = new Map<string, string[]>();
    for (const c of cards) if (quizTypes.has(c.type)) for (const t of c.tags) tagUsers.set(t, [...(tagUsers.get(t) ?? []), c.id]);
    for (const c of cards) for (const t of c.tags) {
      if (!themeIds.has(t) && !exercises.some((e) => e.tags.includes(t))) err("cards.json", `carte ${c.id}`, `étiquette « ${t} » : ni un thème de rules.json, ni une étiquette d'exercice`);
    }
    const levels = rules.levels.map((l) => l.id);
    for (const [tag, users] of tagUsers) {
      for (const level of levels) {
        const n = exercises.filter((e) => e.level === level && (e.theme === tag || e.tags.includes(tag))).length;
        const where = `étiquette « ${tag} », niveau ${level}`;
        if (n === 0) err("math-bank", where, `aucun exercice, alors que des cartes en ont besoin (${users.slice(0, 3).join(", ")}${users.length > 3 ? "…" : ""})`);
        else if (n < rules.validation.min_per_tag_level) warn("math-bank", where, `seulement ${n} exercice(s) (minimum conseillé : ${rules.validation.min_per_tag_level}) — risque de répétitions`);
      }
    }
    for (const level of LEVELS) if (!levels.includes(level) && exercises.some((e) => e.level === level)) warn("rules.json", "levels", `des exercices existent pour ${level}, mais ce niveau n'est pas proposé`);

    // couverture par difficulté
    for (const [theme, byLevel] of Object.entries(coverage)) {
      for (const [level, row] of Object.entries(byLevel)) {
        row.forEach((n, i) => {
          if (n < rules.validation.min_per_difficulty) warn("math-bank", `${theme} ${level}`, `difficulté ${i + 1} : ${n} exercice(s) (minimum conseillé : ${rules.validation.min_per_difficulty})`);
        });
      }
    }

    // récompenses : assez de cartes à proposer
    const rewardable = cards.filter((c) => ["common", "uncommon", "rare"].includes(c.rarity));
    if (cardsFile && rewardable.length < rules.rewards.card_choices) warn("cards.json", "récompenses", `seulement ${rewardable.length} carte(s) commune/peu commune/rare pour ${rules.rewards.card_choices} choix proposés`);
  }

  const ok = !issues.some((i) => i.level === "error");
  const complete = rules && cardsFile && relicsFile && statusesFile && enemiesFile && eventsFile && texts;
  const content: Content | null = ok && complete
    ? {
        rules, cards: index(cards), relics: index(relics), statuses: index(statuses), enemies: index(enemies),
        encounters, events: index(events), texts,
        banks: banks.flatMap((b) => (b.data ? [b.data.bank] : [])),
        exercises,
      }
    : null;

  return {
    ok,
    issues,
    content,
    stats: {
      cards: cards.length, relics: relics.length, statuses: statuses.length, enemies: enemies.length,
      encounters: encounters.length, events: events.length,
      banks: banks.filter((b) => b.data).length, exercises: exercises.length, coverage,
    },
  };
}

/** Vérifie une banque seule (import dans le jeu, script d'import). `known` = identifiants déjà pris ailleurs. */
export function validateBank(data: unknown, file: string, opts: { themes?: string[]; known?: Set<string> } = {}): { bank: BankFile | null; issues: Issue[] } {
  const issues: Issue[] = [];
  const bank = parseFile(BankFile, data, file, issues);
  if (!bank) return { bank: null, issues };
  const seen = new Set<string>();
  for (const ex of bank.exercises) {
    if (seen.has(ex.id)) issues.push({ level: "error", file, where: `exercice ${ex.id}`, message: "identifiant en double dans la banque" });
    else if (opts.known?.has(ex.id)) issues.push({ level: "error", file, where: `exercice ${ex.id}`, message: "identifiant déjà utilisé par une autre banque" });
    seen.add(ex.id);
    if (opts.themes && !opts.themes.includes(ex.theme)) issues.push({ level: "error", file, where: `exercice ${ex.id}`, message: `thème inconnu « ${ex.theme} » (thèmes : ${opts.themes.join(", ")})` });
    checkExercise(ex, file, issues);
  }
  return { bank: issues.some((i) => i.level === "error") ? null : bank, issues };
}
