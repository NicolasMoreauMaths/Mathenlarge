// Vérification complète du contenu : schémas + références croisées + cohérence
// des banques d'exercices. Fonction pure (sans accès disque) : elle sert à la
// fois au script validate-banks et à l'import de banque dans le jeu.

import { z } from "zod";
import { checkAnswer, normalizeChoice, parseNumeric } from "../engine/math/check.ts";
import { makeExercise } from "../engine/models.ts";
import type { Model } from "../engine/models.ts";
import { parseRelation, tryParse, variablesOf } from "../engine/math/expr.ts";
import { hasBalancedMath, splitMathText } from "../engine/math/text.ts";
import { CardsFile } from "../schemas/cards.ts";
import { DecksFile } from "../schemas/decks.ts";
import type { CardDef } from "../schemas/cards.ts";
import { LEVELS, TIERS } from "../schemas/common.ts";
import type { CombatEffect, RunEffect } from "../schemas/effects.ts";
import { EnemiesFile } from "../schemas/enemies.ts";
import { EventsFile } from "../schemas/events.ts";
import { BankFile, Exercise, EXPRESSION_FORMS, NUMERIC_FORMS } from "../schemas/math-bank.ts";
import { pickable } from "../schemas/figure.ts";
import type { Figure } from "../schemas/figure.ts";
import { RelicsFile } from "../schemas/relics.ts";
import { Rules } from "../schemas/rules.ts";
import { StatusesFile } from "../schemas/statuses.ts";
import { Texts } from "../schemas/texts.ts";
import { AudioFile, CUES, SCENES } from "../schemas/audio.ts";
import { Interface, SETTING_KINDS } from "../schemas/interface.ts";
import { AchievementsFile, Daily, MODIFIER_KINDS } from "../schemas/progress.ts";
import { Guide } from "../schemas/guide.ts";
import { SuppliesFile } from "../schemas/supplies.ts";
import { Rereads } from "../schemas/rereads.ts";
import type { Condition } from "../schemas/progress.ts";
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

/** La réponse attendue est-elle une position que l'élève peut vraiment choisir (graduation, nœud du quadrillage…) ? */
function reachableOnFigure(f: Figure, answer: string): boolean {
  const v = answer.split(";").map((x) => parseNumeric(x)?.value);
  if (f.ask === "pick") return true;
  if (v.some((x) => x === undefined)) return false;
  const on = (x: number, from: number, to: number, step: number) => x >= from - 1e-9 && x <= to + 1e-9 && Math.abs((x - from) / step - Math.round((x - from) / step)) < 1e-6;
  const [a, b] = v as [number, number | undefined];
  if (f.kind === "axis") return on(a, f.from, f.to, f.step);
  if (f.kind === "plane") return on(a, f.x[0], f.x[1], f.xstep ?? 1) && (f.ask === "glide" || (b !== undefined && on(b, f.y[0], f.y[1], f.ystep ?? 1)));
  if (f.kind === "angle") return on(a, 0, 180, 5);
  if (f.kind === "bars") return on(a, 0, f.max, f.step) && f.bar !== undefined && f.bar < f.values.length;
  if (f.kind === "parts") return on(a, 0, f.count, 1);
  return true;
}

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

  if (ex.type === "figure") {
    const f = ex.figure;
    if (!f?.ask) err("type figure : il faut une figure avec « ask » (ce que l'élève fait sur le dessin)");
    else if (f.ask === "pick" && !pickable(f).includes(String(ex.answer))) err(`figure : « ${ex.answer} » ne peut pas être touché (éléments : ${pickable(f).join(", ")})`);
    else if (!reachableOnFigure(f, String(ex.answer))) err(`figure : la réponse « ${ex.answer} » ne peut pas être atteinte sur le dessin`);
  } else if (ex.figure?.ask) err("figure avec « ask » : le type doit être figure");

  if ((ex.type === "code") !== !!ex.clues) err("« clues » va avec le type code (et seulement lui)");
  if (ex.type === "code" && !/^\d{2,4}$/.test(String(ex.answer))) err(`code : la réponse « ${ex.answer} » doit avoir de 2 à 4 chiffres`);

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
    ...(ex.clues ?? []).map((c, i): [string, string] => [`clues[${i}]`, c.text]),
    ...(ex.table ?? []).flat().map((s): [string, string] => ["table", s]),
    ...(ex.solution_table ?? []).flat().map((s): [string, string] => ["solution_table", s]),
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

/** Vérifie les modèles de questions en les faisant tourner : chaque exercice fabriqué subit les mêmes contrôles qu'un exercice de banque. */
export function checkModels(models: Model[], themes: string[], runs: number): Issue[] {
  const issues: Issue[] = [];
  const file = "modèles";
  for (const id of findDuplicates(models, (m) => m.id)) issues.push({ level: "error", file, where: `modèle ${id}`, message: "identifiant en double" });
  for (const m of models) {
    if (!themes.includes(m.theme)) issues.push({ level: "error", file, where: `modèle ${m.id}`, message: `thème inconnu « ${m.theme} »` });
    for (let seed = 0; seed < runs; seed++) {
      try {
        const ex = parseFile(Exercise, makeExercise(m, seed), file, issues);
        if (ex) checkExercise(ex, file, issues);
      } catch (e) {
        issues.push({ level: "error", file, where: `modèle ${m.id}`, message: (e as Error).message });
        break;
      }
    }
  }
  return issues;
}

/** `models` : les modèles de questions (du code typé, pas du JSON) à joindre au contenu. */
export function validateContent(raw: RawContent, models: Model[] = []): ValidationReport {
  const issues: Issue[] = [];
  const err = (file: string, where: string, message: string) => issues.push({ level: "error", file, where, message });
  const warn = (file: string, where: string, message: string) => issues.push({ level: "warning", file, where, message });

  const rules = parseFile(Rules, raw.rules, "rules.json", issues);
  const decksFile = parseFile(DecksFile, raw.decks, "decks.json", issues);
  const cardsFile = parseFile(CardsFile, raw.cards, "cards.json", issues);
  const relicsFile = parseFile(RelicsFile, raw.relics, "relics.json", issues);
  const statusesFile = parseFile(StatusesFile, raw.statuses, "statuses.json", issues);
  const enemiesFile = parseFile(EnemiesFile, raw.enemies, "enemies.json", issues);
  const eventsFile = parseFile(EventsFile, raw.events, "events.json", issues);
  const texts = parseFile(Texts, raw.texts, "texts.json", issues);
  const ui = parseFile(Interface, raw.interface, "interface.json", issues);
  const audio = parseFile(AudioFile, raw.audio, "audio.json", issues);
  const achievementsFile = parseFile(AchievementsFile, raw.achievements, "achievements.json", issues);
  const daily = parseFile(Daily, raw.daily, "daily.json", issues);
  const guide = parseFile(Guide, raw.guide, "guide.json", issues);
  const suppliesFile = parseFile(SuppliesFile, raw.supplies, "supplies.json", issues);
  const rereads = parseFile(Rereads, raw.rereads, "rereads.json", issues);
  const achievements = achievementsFile?.achievements ?? [];
  const banks = raw.banks.map((b) => ({ file: `math-bank/${b.file}`, data: parseFile(BankFile, b.data, `math-bank/${b.file}`, issues) }));

  const decks = decksFile?.decks ?? [];
  const cards = cardsFile?.cards ?? [];
  const relics = relicsFile?.relics ?? [];
  const statuses = statusesFile?.statuses ?? [];
  const enemies = enemiesFile?.enemies ?? [];
  const encounters = enemiesFile?.encounters ?? [];
  const events = eventsFile?.events ?? [];
  const supplies = suppliesFile?.supplies ?? [];

  // ── identifiants uniques ──
  for (const [file, list] of [
    ["decks.json", decks], ["cards.json", cards], ["relics.json", relics], ["statuses.json", statuses],
    ["enemies.json", enemies], ["enemies.json (encounters)", encounters], ["events.json", events], ["supplies.json", supplies],
  ] as const) {
    for (const d of findDuplicates(list as { id: string }[], (x) => x.id)) err(file, d, "identifiant en double");
  }

  const cardIds = new Set(cards.map((c) => c.id));
  const relicIds = new Set(relics.map((r) => r.id));
  const statusIds = new Set(statuses.map((s) => s.id));
  const enemyIds = new Set(enemies.map((e) => e.id));
  const deckIds = new Set(decks.map((d) => d.id));
  const themeIds = new Set(rules?.themes.map((t) => t.id) ?? []);

  // ── effets : références et cibles ──
  const checkCombatEffects = (effects: CombatEffect[] | undefined, allowed: Set<string>, file: string, where: string) => {
    for (const e of effects ?? []) {
      if (e.type === "status" && statusesFile && !statusIds.has(e.status)) err(file, where, `état inconnu « ${e.status} »`);
      if (e.type === "add_card" && cardsFile && !cardIds.has(e.card)) err(file, where, `carte inconnue « ${e.card} »`);
      if (e.type === "replay" || e.type === "take_back") err(file, where, `« ${e.type} » n'est possible que dans un état, sur le déclencheur « ${e.type === "replay" ? "answer_correct" : "answer_wrong"} »`);
      if ("bonus" in e && e.bonus) {
        if (allowed !== CARD_TARGETS) err(file, where, "« bonus » n'est possible que sur une carte");
        if (e.bonus.status && statusesFile && !statusIds.has(e.bonus.status)) err(file, where, `bonus : état inconnu « ${e.bonus.status} »`);
        if (e.bonus.on === "target" && e.target !== "enemy") err(file, where, "bonus compté sur l'ennemi visé : l'effet doit viser « enemy »");
      }
      const target = "target" in e ? e.target : undefined;
      if (target && !allowed.has(target)) err(file, where, `cible « ${target} » impossible ici (${[...allowed].join(", ")})`);
    }
  };
  for (const s of supplies) checkCombatEffects(s.effects, CARD_TARGETS, "supplies.json", `objet ${s.id}`);
  const checkRunEffects = (effects: RunEffect[] | undefined, file: string, where: string) => {
    for (const e of effects ?? []) {
      if (e.type === "gain_card" && e.card && cardsFile && !cardIds.has(e.card)) err(file, where, `carte inconnue « ${e.card} »`);
      if (e.type === "gain_relic" && e.relic && relicsFile && !relicIds.has(e.relic)) err(file, where, `relique inconnue « ${e.relic} »`);
      if (e.type === "gain_supply" && e.supply && suppliesFile && !supplies.some((s) => s.id === e.supply)) err(file, where, `objet à usage unique inconnu « ${e.supply} »`);
    }
  };

  // ── succès ──
  for (const d of findDuplicates(achievements, (a) => a.id)) err("achievements.json", `succès ${d}`, "identifiant en double");
  /** statistiques d'une partie qui peuvent redescendre : à ne juger qu'une fois la partie terminée */
  const unsettled = new Set(["accuracy", "hp", "hp_percent", "gold", "deck_size"]);
  for (const a of achievements) {
    const where = `succès ${a.id}`;
    const walk = (c: Condition): void => {
      if ("all" in c) { c.all.forEach(walk); return; }
      if ("any" in c) { c.any.forEach(walk); return; }
      if (c.theme && rules && !rules.themes.some((t) => t.id === c.theme)) err("achievements.json", where, `thème inconnu « ${c.theme} »`);
      if (c.deck && decksFile && !deckIds.has(c.deck)) err("achievements.json", where, `deck inconnu « ${c.deck} »`);
      if (c.min !== undefined && c.max !== undefined && c.min > c.max) err("achievements.json", where, `condition impossible : min ${c.min} > max ${c.max}`);
      if (a.when === "anytime" && (c.max !== undefined || (c.scope === "run" && unsettled.has(c.stat)))) {
        err("achievements.json", where, `« ${c.stat} » ne se juge qu'en fin de partie : mettre when = run_end`);
      }
    };
    walk(a.condition);
  }

  // ── défi du jour ──
  if (rereads) {
    for (const d of findDuplicates(rereads.levels, (l) => l.id)) err("rereads.json", `relecture ${d}`, "identifiant en double");
    for (const { id, rule } of [...rereads.levels, ...rereads.gentle.rules.map((rule) => ({ id: "coup de pouce", rule }))]) {
      if (rule.type === "start") checkRunEffects(rule.effects, "rereads.json", `relecture ${id}`);
      if (rule.type === "enemy_status" && !statuses.some((s) => s.id === rule.status)) err("rereads.json", `relecture ${id}`, `état inconnu « ${rule.status} »`);
    }
  }
  if (guide) {
    const { fight } = guide;
    const foe = enemies.find((e) => e.id === fight.enemy);
    if (!foe) err("guide.json", "fight.enemy", `ennemi inconnu : « ${fight.enemy} »`);
    else if (!foe.moves[fight.move]) err("guide.json", "fight.move", `« ${foe.name} » n'a pas de coup « ${fight.move} »`);
    for (const id of [...fight.hand, ...fight.draw]) if (!cards.some((c) => c.id === id)) err("guide.json", "fight", `carte inconnue : « ${id} »`);
    fight.steps.forEach((s, i) => {
      if (s.at?.startsWith("card:") && !fight.hand.includes(s.at.slice(5))) err("guide.json", `étape ${i + 1}`, `la carte « ${s.at.slice(5)} » n'est pas dans la main de départ`);
    });
  }
  if (daily) {
    for (const d of findDuplicates(daily.modifiers, (m) => m.id)) err("daily.json", `modificateur ${d}`, "identifiant en double");
    for (const m of daily.modifiers) checkRunEffects(m.effects, "daily.json", `modificateur ${m.id}`);
    for (const kind of MODIFIER_KINDS) {
      const n = daily.modifiers.filter((m) => m.kind === kind).length;
      if (n < daily.draw[kind]) err("daily.json", "draw", `${daily.draw[kind]} « ${kind} » tiré(s) chaque jour, mais seulement ${n} défini(s)`);
      else if (daily.draw[kind] > 0 && n < daily.draw[kind] + 2) warn("daily.json", "draw", `peu de variété : ${n} modificateur(s) « ${kind} »`);
    }
    for (const d of findDuplicates(daily.scoring, (l) => l.stat)) err("daily.json", "scoring", `statistique comptée deux fois : ${d}`);
    for (const d of findDuplicates(daily.milestones, (m) => m.achievement)) err("daily.json", "milestones", `succès cité deux fois : ${d}`);
    if (achievementsFile) for (const m of daily.milestones) if (!achievementsFile.achievements.some((a) => a.id === m.achievement)) err("daily.json", "milestones", `succès inconnu : « ${m.achievement} »`);
  }

  // ── sons ──
  if (audio) {
    const sourceIds = new Set(audio.sources.map((x) => x.id));
    const soundIds = new Set(audio.sounds.map((x) => x.id));
    const musicIds = new Set(audio.music.map((x) => x.id));
    for (const d of findDuplicates(audio.sources, (x) => x.id)) err("audio.json", `source ${d}`, "identifiant en double");
    for (const d of findDuplicates(audio.sounds, (x) => x.id)) err("audio.json", `bruitage ${d}`, "identifiant en double");
    for (const d of findDuplicates(audio.music, (x) => x.id)) err("audio.json", `musique ${d}`, "identifiant en double");
    for (const x of audio.sounds) {
      for (const s of [x.source].flat()) if (!sourceIds.has(s)) err("audio.json", `bruitage ${x.id}`, `source inconnue « ${s} » : chaque fichier doit citer son auteur et sa licence`);
      if (x.pitch && x.pitch[0] > x.pitch[1]) err("audio.json", `bruitage ${x.id}`, "pitch : attendu [min, max]");
    }
    for (const x of audio.music) if (!sourceIds.has(x.source)) err("audio.json", `musique ${x.id}`, `source inconnue « ${x.source} » : chaque fichier doit citer son auteur et sa licence`);
    const usedSources = new Set([...audio.sounds, ...audio.music].flatMap((x) => x.source));
    for (const x of audio.sources) if (!usedSources.has(x.id)) warn("audio.json", `source ${x.id}`, "source citée par aucun son");
    const usedSounds = new Set<string>();
    for (const cue of CUES) {
      const id = audio.cues[cue];
      if (id === null) continue;
      usedSounds.add(id);
      if (!soundIds.has(id)) err("audio.json", `cues.${cue}`, `bruitage inconnu « ${id} »`);
    }
    for (const [kind, sets, known] of [["decks", audio.decks, decksFile?.decks], ["enemies", audio.enemies, enemiesFile?.enemies], ["items", audio.items, relicsFile && suppliesFile ? [...relicsFile.relics, ...suppliesFile.supplies] : undefined]] as const) for (const [who, set] of Object.entries(sets)) {
      if (known && !known.some((k) => k.id === who)) err("audio.json", `${kind}.${who}`, "identifiant inconnu");
      for (const [cue, id] of Object.entries(set)) { usedSounds.add(id); if (!soundIds.has(id)) err("audio.json", `${kind}.${who}.${cue}`, `bruitage inconnu « ${id} »`); }
    }
    for (const x of audio.sounds) if (!usedSounds.has(x.id)) warn("audio.json", `bruitage ${x.id}`, "bruitage utilisé par aucun moment du jeu");
    const usedMusic = new Set<string>();
    for (const [i, r] of audio.scenes.entries()) {
      if (r.music !== null) { usedMusic.add(r.music); if (!musicIds.has(r.music)) err("audio.json", `scenes[${i}]`, `musique inconnue « ${r.music} »`); }
      if (r.act !== undefined && rules && !rules.acts.some((a) => a.id === r.act)) err("audio.json", `scenes[${i}]`, `chapitre inconnu : ${r.act}`);
    }
    for (const scene of SCENES) if (!audio.scenes.some((r) => r.scene === scene && r.act === undefined)) err("audio.json", "scenes", `aucune règle générale (sans « act ») pour l'ambiance « ${scene} »`);
    for (const x of audio.music) if (!usedMusic.has(x.id)) warn("audio.json", `musique ${x.id}`, "musique utilisée par aucune ambiance");
  }

  // ── paramètres ──
  if (ui) {
    const items = ui.settings.groups.flatMap((g) => g.items);
    for (const d of findDuplicates(items, (x) => x.id)) err("interface.json", `réglage ${d}`, "réglage défini deux fois");
    for (const [id, kind] of Object.entries(SETTING_KINDS)) {
      const it = items.find((x) => x.id === id);
      if (!it) err("interface.json", "settings.groups", `réglage manquant : « ${id} »`);
      else if (it.type !== kind) err("interface.json", `réglage ${id}`, `type attendu : ${kind}`);
    }
  }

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
    if (c.rarity === "legendary" && !c.deck) err("cards.json", where, "une carte légendaire appartient à un deck (deck)");
    if (c.deck && decksFile && !deckIds.has(c.deck)) err("cards.json", where, `deck inconnu « ${c.deck} »`);
    const playable = !c.keywords?.includes("unplayable");
    if (playable && c.effects.length === 0) err("cards.json", where, "carte jouable sans aucun effet");
    if (c.upgrade && Object.keys(c.upgrade).length === 0) err("cards.json", where, "upgrade vide : l'amélioration ne change rien");
    if (c.combo?.length && !quizTypes.has(c.type)) warn("cards.json", where, `combo défini mais le type « ${c.type} » ne déclenche pas de question`);
    for (const v of [c.keywords, c.upgrade?.keywords]) if (v && v.includes("all_energy") !== c.effects.some((e) => e.type === "spend_energy")) err("cards.json", where, "le mot-clé all_energy va avec l'effet spend_energy (et seulement lui)");
    const home = decks.find((d) => d.id === c.deck);
    if (c.style && !home?.styles.some((s) => s.id === c.style)) err("cards.json", where, `façon de jouer « ${c.style} » : absente des styles du deck « ${c.deck ?? "aucun"} »`);
    if (home?.styles.length && !c.style) err("cards.json", where, "carte réservée à un deck : indiquer sa façon de jouer (style)");
    if (rules) {
      // une carte « spéciale », donnée par une autre, peut ne rien demander
      if (quizTypes.has(c.type) && playable && c.rarity !== "special" && c.tags.length === 0) err("cards.json", where, `type « ${c.type} » : il faut au moins une étiquette pédagogique (tags) pour tirer une question`);
    }
  }

  // ── decks ──
  for (const d of decks) {
    const where = `deck ${d.id}`;
    const legends = cards.filter((c) => c.deck === d.id && c.rarity === "legendary");
    if (legends.length > 1) err("cards.json", where, `une seule carte légendaire par deck (trouvé : ${legends.map((c) => c.id).join(", ")})`);
    for (const x of d.starting_deck) {
      const card = cards.find((c) => c.id === x.card);
      if (cardsFile && !card) err("decks.json", where, `carte inconnue « ${x.card} »`);
      if (card?.deck && card.deck !== d.id) err("decks.json", where, `la carte « ${x.card} » est réservée au deck « ${card.deck} »`);
    }
    for (const r of d.starting_relics) if (relicsFile && !relicIds.has(r)) err("decks.json", where, `relique inconnue « ${r} »`);
    // un deck est un style de jeu : ses cartes interrogent sur tous les thèmes
    const own = cards.filter((c) => c.deck === d.id);
    for (const s of d.styles) if (own.filter((c) => c.style === s.id).length < 4) warn("decks.json", where, `façon de jouer « ${s.name} » : moins de 4 cartes, on ne pourra pas la jouer`);
    if (own.length && rules) for (const t of rules.themes) {
      if (!own.some((c) => quizTypes.has(c.type) && c.tags.includes(t.id))) warn("decks.json", where, `aucune carte de ce deck n'interroge sur « ${t.id} » : un deck ne doit pas permettre d'éviter un thème`);
    }
  }

  // ── états, reliques ──
  for (const s of statuses) {
    for (const t of s.triggers ?? []) checkCombatEffects(t.effects.filter((e) => !(e.type === "replay" && t.on === "answer_correct") && !(e.type === "take_back" && t.on === "answer_wrong")), TRIGGER_TARGETS, "statuses.json", `état ${s.id}`);
    if (s.freeze) {
      const held = statuses.find((x) => x.id === s.freeze);
      if (!held) err("statuses.json", `état ${s.id}`, `freeze : état inconnu « ${s.freeze} »`);
      else if (!held.decay || !held.description_frozen) err("statuses.json", `état ${s.id}`, `freeze : « ${s.freeze} » doit s'user (decay) et dire ce qui change quand il ne s'use plus (description_frozen)`);
    }
    const spent = cards.some((c) => c.effects.some((e) => e.type === "spend_status" && e.status === s.id));
    if (!spent && !s.free_hint && !s.keep_block && !s.freeze && !s.modifiers?.length && !s.triggers?.length) warn("statuses.json", `état ${s.id}`, "état sans modificateur ni déclencheur : il ne fait rien");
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
    for (const m of [...(e.pattern.opening ?? []), ...refs, ...(e.signature ? [e.signature] : [])]) {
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
      if (c.code && models.length) for (const level of ["5e", "4e", "3e"]) if (!models.some((m) => m.lock === c.code && m.level === level)) err("events.json", where, `énigme à code « ${c.code} » introuvable en ${level}`);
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
    for (const d of findDuplicates(rules.themes, (t) => t.id)) err("rules.json", "themes", `thème en double « ${d} »`);
    for (const id of rules.quiz.backlash.statuses) if (statusesFile && !statusIds.has(id)) err("rules.json", "quiz.backlash.statuses", `état inconnu « ${id} »`);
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
  const complete = rules && decksFile && cardsFile && relicsFile && statusesFile && enemiesFile && eventsFile && texts && ui && audio && achievementsFile && daily && guide && rereads && suppliesFile;
  const content: Content | null = ok && complete
    ? {
        rules, decks, cards: index(cards), relics: index(relics), statuses: index(statuses), enemies: index(enemies),
        encounters, events: index(events), texts, ui, audio, achievements, daily, guide, rereads, supplies: index(supplies),
        banks: banks.flatMap((b) => (b.data ? [b.data.bank] : [])),
        exercises, models,
      }
    : null;

  return {
    ok,
    issues,
    content,
    stats: {
      decks: decks.length, cards: cards.length, relics: relics.length, statuses: statuses.length, enemies: enemies.length,
      encounters: encounters.length, events: events.length,
      achievements: achievements.length, sounds: (audio?.sounds.length ?? 0) + (audio?.music.length ?? 0),
      banks: banks.filter((b) => b.data).length, exercises: exercises.length, models: models.length, coverage,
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
