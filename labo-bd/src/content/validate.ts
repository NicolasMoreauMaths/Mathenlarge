// Vérifie toutes les banques de contenu : la forme (Zod), puis le sens (références, énigmes, scripts, progression).
import type { z } from "zod";
import { AchievementBank, type AchievementCondition, Arc, AudioFile, Casting, GagBank, Guide, HERO_COSTUMES, knownAt, LEVELS, Opening, Palette, PARAM_TYPES, RANKS, RewardBank, Rules, SHAPES, StudioBank } from "../schemas/index.ts";
import { listOps, ownScripts } from "./ast-tools.ts";
import { checkAudio } from "./audio-check.ts";
import { checkPlay } from "./play-check.ts";
import { checkChallenges } from "./challenge-check.ts";
import { checkPanels, checkScene } from "./scene-check.ts";
import { checkSketches } from "./sketch-check.ts";
import { checkLadder } from "./ladder-check.ts";
import { checkMission } from "./mission-check.ts";
import { checkShow } from "./show-check.ts";
import { checkStudio } from "./studio-check.ts";
import { sketchScene, solvedScene } from "../engine/sketches.ts";
import { judge } from "../engine/judge.ts";
import type { Content, Issue, RawContent, Report, Say } from "./types.ts";

const MIN_CONTRAST = 7;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

export function validateContent(raw: RawContent): Report {
  const issues: Issue[] = [];
  const sayer = (file: string, prefix = ""): Say => (where, message, level = "error") => { issues.push({ level, file, where: prefix + where, message }); };

  function parse<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> | undefined {
    const r = schema.safeParse(data);
    if (r.success) return r.data;
    for (const i of r.error.issues) sayer(file)(i.path.join(".") || "(racine)", i.message);
    return undefined;
  }
  const palette = parse(Palette, raw.palette, "block-palette.json"), casting = parse(Casting, raw.casting, "heroes.json");
  const bank = parse(AchievementBank, raw.achievements, "achievements.json"), rules = parse(Rules, raw.rules, "rules.json"), audio = parse(AudioFile, raw.audio, "audio.json"), guide = parse(Guide, raw.guide, "guide.json"), gags = parse(GagBank, raw.gags, "gags.json"), opening = parse(Opening, raw.opening, "opening.json"), rewards = parse(RewardBank, raw.rewards, "rewards.json"), studio = parse(StudioBank, raw.studio, "studio.json");
  const arcs = raw.arcs.map((a) => ({ file: a.file, arc: parse(Arc, a.data, a.file) }));
  if (!palette || !casting || !bank || !rules || !audio || !guide || !gags || !opening || !rewards || !studio || arcs.some((a) => !a.arc)) return { ok: false, issues };
  const content: Content = { palette, casting, achievements: bank.achievements, rules, audio, guide, gags: gags.gags, opening, rewards, studio, arcs: arcs.map((a) => a.arc!).sort((a, b) => a.order - b.order) };

  const unique = (ids: readonly string[], what: string, say: Say) => { for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) say(what, `identifiant en double : « ${id} »`); };
  checkPalette(palette, sayer("block-palette.json"));
  checkCasting();
  checkRules();
  for (const { file, arc } of arcs) checkArc(arc!, file);
  checkProgression();
  checkAchievements();
  checkRewards();
  checkStudio(content, sayer("studio.json"));
  unique(guide.tips.map((t) => t.id), "tips", sayer("guide.json"));
  for (const t of guide.tips) if (!casting.cast.some((m) => m.id === t.who)) sayer("guide.json")(`tips › ${t.id}`, `personnage inconnu : « ${t.who} »`);
  checkShow(content, sayer);
  checkAudio(audio, content, sayer("audio.json"));
  for (const [file, data] of [["heroes.json", raw.casting], ["achievements.json", raw.achievements], ["block-palette.json", raw.palette], ["rules.json", raw.rules], ["audio.json", raw.audio], ["guide.json", raw.guide], ["gags.json", raw.gags], ["opening.json", raw.opening], ["rewards.json", raw.rewards], ["studio.json", raw.studio], ...raw.arcs.map((a) => [a.file, a.data] as const)] as const) checkTexts(data, sayer(file));
  // Jouer les scènes n'a de sens que si tout ce qu'elles citent existe.
  if (!issues.some((i) => i.level === "error")) for (const { file, arc } of arcs) for (const s of arc!.scenes) { checkPlay(s, content, sayer(file, `${s.id} › `)); for (const k of s.sketches) { const x = sketchScene(s, k); checkPlay(x, content, sayer(file, `${x.id} › `), solvedScene(s, k), ["ranger", "calculer", "repérer", "aiguiller"].includes(k.game.type));
    // Un niveau en étapes : chacune se réussit, et la réponse d'une étape ne suffit jamais pour la suivante.
    const answers = [...(k.warmups ?? []).map((w) => w.solution_ast), k.solution_ast]; k.warmups?.forEach((_, i) => { const w = sketchScene(s, k, i), say = sayer(file, `${x.id} › étape ${i + 1} › `); checkPlay(w, content, say); if (judge(sketchScene(s, k, i + 1), answers[i]!, content.rules).outcome === "success") say("solution_ast", "cette réponse réussit déjà l'étape suivante"); }); } }
  return { ok: !issues.some((i) => i.level === "error"), issues, content };

  function checkPalette(p: Palette, say: Say): void {
    unique(p.blocks.map((b) => b.op), "blocks", say);
    unique(p.families.map((f) => f.id), "families", say);
    unique(p.shapes.map((s) => s.id), "shapes", say);
    for (const s of SHAPES) if (!p.shapes.some((x) => x.id === s)) say("shapes", `forme manquante : « ${s} »`);
    for (const f of p.families) {
      const c = contrast(f.color, f.text);
      if (c < MIN_CONTRAST) say(`families › ${f.id}`, `contraste du texte insuffisant : ${c.toFixed(1)} (${MIN_CONTRAST} au moins)`);
      if (!p.blocks.some((b) => b.family === f.id)) say(`families › ${f.id}`, "famille sans bloc");
    }
    for (const b of p.blocks) {
      const at = `blocks › ${b.op}`, inLabel = [...b.label.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!), names = b.params.map((x) => x.name);
      if (!p.families.some((f) => f.id === b.family)) say(at, `famille inconnue : « ${b.family} »`);
      // La condition d'un bloc à deux creux et celle d'une boucle sont dans le texte, comme toutes les autres cases.
      if (inLabel.slice().sort().join() !== names.slice().sort().join()) say(at, `le texte montre {${inLabel.join("}, {")}} mais les cases sont ${names.join(", ") || "absentes"}`);
      if ((b.shape === "reporter" || b.shape === "boolean") !== (b.returns !== undefined)) say(at, "`returns` va avec un bloc rond ou pointu, et seulement avec lui");
      if (b.shape === "boolean" && b.returns !== "boolean") say(at, "un bloc pointu rend vrai ou faux");
      for (const x of b.params) {
        if (!PARAM_TYPES.includes(x.type)) say(at, `type de case inconnu : ${x.type}`);
        if (x.options && x.default !== undefined && !x.options.some((o) => o.value === x.default)) say(at, `la valeur de départ de « ${x.name} » n'est pas dans son menu`);
      }
    }
  }

  function checkCasting(): void {
    const say = sayer("heroes.json");
    unique([...casting!.heroes, ...casting!.cast].map((x) => x.id), "heroes et cast", say);
    if ([...casting!.heroes, ...casting!.cast].some((x) => x.id === "hero")) say("heroes", "« hero » est réservé au héros choisi");
    for (const h of casting!.heroes) if (h.costumes.map((k) => k.id).join() !== HERO_COSTUMES.join()) say(`heroes › ${h.id}`, `costumes attendus, dans cet ordre : ${HERO_COSTUMES.join(", ")}`);
  }

  function checkRules(): void {
    const say = sayer("rules.json"), t = rules!.ranking.thresholds;
    if (t.map((x) => x.rank).join() !== RANKS.join()) say("ranking", "les rangs doivent être donnés dans l'ordre S, A, B, C");
    if (t.some((x, i) => i > 0 && x.min >= t[i - 1]!.min) || t.at(-1)!.min !== 0) say("ranking", "les seuils doivent descendre jusqu'à 0");
    const { speeds, defaults } = rules!.settings;
    if (!speeds.some((x) => x.value === defaults.speed)) say("settings", "la vitesse de départ n'est pas dans la liste des vitesses");
    if (t[0]!.min > rules!.ranking.start) say("ranking", "le rang S est hors d'atteinte");
    for (const l of LEVELS) if (!rules!.numbers.some((n) => n.level === l)) say("numbers", `classe manquante : ${l}`);
    unique(rules!.backdrops.map((b) => b.id), "backdrops", say);
    unique(rules!.props.map((b) => b.id), "props", say);
    const used = new Set(content.arcs.flatMap((a) => [...a.finale_panels.map((p) => p.backdrop), ...a.scenes.flatMap((s) => [s.search_backdrop, s.stage.backdrop, ...s.comic_panels.map((p) => p.backdrop), ...s.sketches.map((k) => k.stage.backdrop)])]));
    for (const b of rules!.backdrops) if (!used.has(b.id)) say(`backdrops › ${b.id}`, "décor jamais utilisé", "warning");
  }

  function checkArc(arc: Arc, file: string): void {
    const say = sayer(file);
    if (file !== `arcs/${arc.id}.json`) say("id", `le fichier devrait s'appeler ${arc.id}.json`);
    if (LEVELS[arc.order - 1] !== arc.level) say("order", `l'arc ${arc.order} devrait être celui de ${LEVELS[arc.order - 1] ?? "?"}`);
    if (!casting!.cast.some((m) => m.id === arc.adversary)) say("adversary", `personnage inconnu : « ${arc.adversary} »`);
    for (const k of ["enquête", "création", "sabotage"] as const) if (!arc.scenes.some((s) => s.kind === k)) say("scenes", `il manque une scène de type « ${k} »`);
    const n = arc.noir; if (n) {
      const man = casting!.cast.find((m) => m.id === n.prowler.who), known = (id: string) => id === "hero" || casting!.cast.some((m) => m.id === id) || rules!.props.some((p) => p.id === id);
      if (!man?.costumes.some((k) => k.id === n.prowler.costume)) say("noir › prowler", "personnage ou costume inconnu"); if (!arc.scenes.some((s) => s.id === n.crosses[0]) || n.crosses.some((id) => !arc.scenes.some((s) => s.id === id))) say("noir › crosses", "scène inconnue dans cet arc");
      for (const id of n.spared) if (!known(id)) say("noir › spared", `personnage inconnu : « ${id} »`); if (n.erased.length !== arc.scenes.length) say("noir › erased", "il faut un nombre par scène"); if (n.erased.some((x, i) => i > 0 && x < n.erased[i - 1]!)) say("noir › erased", "la gomme avance : les nombres ne diminuent pas");
      if (n.visits.warning < 6) say("noir › visits", "laisse au moins 6 secondes pour le chasser");
    }
    checkPanels(arc.finale_panels, "finale_panels", content, say);
    for (const s of arc.scenes) {
      if (s.arc_id !== arc.id || s.level !== arc.level) say(s.id, "arc_id ou level ne correspond pas à l'arc");
      checkScene(s, content, sayer(file, `${s.id} › `));
      checkChallenges(s, content, sayer(file, `${s.id} › `));
      checkMission(s, sayer(file, `${s.id} › `));
    }
    checkSketches(arc, content, sayer(file));
    checkLadder(arc, content, sayer(file));
  }

  function checkProgression(): void {
    const say = sayer("arcs/");
    for (const l of LEVELS) if (content.arcs.filter((a) => a.level === l).length !== 1) say(l, "il faut un arc, et un seul, par classe");
    unique(content.arcs.map((a) => a.id), "arcs", say);
    unique(content.arcs.flatMap((a) => a.scenes.map((s) => s.id)), "scènes", say);
    unique(content.arcs.flatMap((a) => a.scenes.flatMap((s) => [...s.new_words, ...(s.hors_serie?.new_words ?? [])].map((w) => w.word.toLowerCase()))), "new_words", say);
    // Chaque famille sert vraiment, et chaque bloc est proposé au moins une fois.
    const played = new Set(content.arcs.flatMap((a) => a.scenes.flatMap((s) => [s.solution_ast, ...s.challenges.map((x) => x.solution_ast)].flatMap((x) => listOps(ownScripts(x))).map((o) => o.op))));
    const offered = new Set(content.arcs.flatMap((a) => a.scenes.flatMap((s) => [...s.available_blocks, ...(s.hors_serie?.available_blocks ?? []), ...s.challenges.flatMap((x) => x.lend ?? [])])));
    for (const f of palette!.families) if (!palette!.blocks.some((b) => b.family === f.id && played.has(b.op))) say(f.name, "aucune solution n'utilise cette famille de blocs");
    // Un arc doit s'appuyer sur les blocs de sa classe, pas seulement sur ceux d'avant.
    for (const a of content.arcs) if (!a.scenes.some((s) => listOps(ownScripts(s.solution_ast)).some((o) => palette!.blocks.find((b) => b.op === o.op)?.level === a.level))) say(a.level, "aucun bloc nouveau dans les solutions de cet arc");
    const idle = palette!.blocks.filter((b) => !offered.has(b.op) && knownAt(b.level, "3e")).map((b) => b.op);
    if (idle.length) say("palette", `blocs proposés dans aucune scène : ${idle.join(", ")}`, "warning");
  }

  function checkAchievements(): void {
    const say = sayer("achievements.json"), list = bank!.achievements;
    unique(list.map((a) => a.id), "achievements", say);
    unique(list.map((a) => a.name), "noms", say);
    checkGoals(list, "achievements", say);
  }

  function checkRewards(): void {
    const say = sayer("rewards.json"), r = content.rewards;
    for (const k of ["outfits", "trails", "shouts"] as const) { unique(r[k].map((x) => x.id), k, say); unique(r[k].map((x) => x.name), k, say); checkGoals(r[k], k, say); }
  }
  /** Un but plus grand que ce que le jeu contient ne serait jamais atteint. */
  function checkGoals(list: readonly { id: string; condition: AchievementCondition }[], where: string, say: Say): void {
    const scenes = content.arcs.flatMap((a) => a.scenes);
    const max: Partial<Record<AchievementCondition["type"], number>> = {
      scenes_done: scenes.length, locks_first_try: scenes.length, fast_investigation: scenes.length, first_try: scenes.length, par_scripts: scenes.length, scene_ranks: scenes.length, rank_improved: scenes.length,
      decoys_found: scenes.flatMap((s) => s.escape_clues).filter((c) => c.decoy).length,
      sabotages_repaired: scenes.filter((s) => s.kind === "sabotage").length,
      blocked_ways: scenes.filter((s) => s.stage.zones.some((z) => z.hazard) || s.stage.reactions.some((r) => r.do.some((e) => e.type === "block"))).length,
      heroes_played: casting!.heroes.length, challenges_done: scenes.flatMap((s) => s.challenges).length,
    };
    for (const a of list) {
      const m = max[a.condition.type];
      if ("count" in a.condition && m !== undefined && a.condition.count > m) say(`${where} › ${a.id}`, `impossible à obtenir : ${a.condition.count} demandés, ${m} au plus`);
    }
  }

  /** Typographie française et marqueurs : relit tous les textes, où qu'ils soient. */
  function checkTexts(node: unknown, say: Say, path = ""): void {
    if (typeof node === "string") {
      if (/[^\s«?!.…(]\s?[?!]/.test(node) && /[\p{L}\d»)][?!;]/u.test(node)) say(path, `espace manquante avant la ponctuation : « ${node} »`, "warning");
      if ((node.match(/«/g)?.length ?? 0) !== (node.match(/»/g)?.length ?? 0)) say(path, `guillemets mal fermés : « ${node} »`, "warning");
      if (/ {2}|’/.test(node)) say(path, `double espace ou apostrophe courbe : « ${node} »`, "warning");
      if (!path.startsWith("blocks") && !(path.startsWith("challenges.") && /\{n\}/.test(node)) && !((path === "sketches.step" || path === "sketches.erased.count") && !/\{(?![in]\})/.test(node)) && /\{(?!hero\})/.test(node)) say(path, `marqueur inconnu : « ${node} »`);
    } else if (Array.isArray(node)) node.forEach((x, i) => checkTexts(x, say, `${path}[${i}]`));
    else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) checkTexts(v, say, path ? `${path}.${k}` : k);
  }
}
