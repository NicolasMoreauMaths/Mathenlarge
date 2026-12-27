// Vérification complète du contenu : forme (schémas), plan, calculs, solution, puis partie simulée.
// Aucun accès au disque ici : cette fonction sert au script de validation, aux tests et à la construction du jeu.
import { safeParse } from "zod";
import type { z } from "zod";
import { Achievements } from "../schemas/achievement.ts";
import type { Achievement } from "../schemas/achievement.ts";
import { Audio } from "../schemas/audio.ts";
import { Career } from "../schemas/career.ts";
import { Case } from "../schemas/case.ts";
import { Level } from "../schemas/common.ts";
import { Rules, Tools } from "../schemas/rules.ts";
import { onWall } from "../schemas/room.ts";
import { Settings } from "../schemas/save.ts";
import { Moods } from "../schemas/moods.ts";
import { Lights, Sprites } from "../schemas/sprites.ts";
import { Guide } from "../schemas/guide.ts";
import { Lessons } from "../schemas/lessons.ts";
import { Mystery } from "../schemas/mystery.ts";
import { Replay } from "../schemas/replay.ts";
import { Voices } from "../schemas/voices.ts";
import { Texts } from "../schemas/texts.ts";
import { isLike, isRight, parseAnswer } from "../engine/answer.ts";
import { newProgress } from "../engine/progress.ts";
import { office } from "../engine/career.ts";
import { applyDraw } from "./draws.ts";
import { cluesIn, evaluate, french, spokenNumbers } from "./expression.ts";
import { has, inside, reachable, touches, walkable } from "./grid.ts";
import type { Pos } from "./grid.ts";
import { figureProblems, mentions, sumProblems, valueProblem, visibleTexts } from "./views.ts";

export type Problem = { level: "error" | "warning"; file: string; where: string; message: string };
export type RawContent = { cases: { file: string; data: unknown }[]; replays: { file: string; data: unknown }[]; achievements: unknown; rules: unknown; settings: unknown; tools: unknown; audio: unknown; texts: unknown; guide: unknown; sprites: unknown; lights: unknown; moods: unknown; lessons: unknown; voices: unknown; mystery: unknown; career: unknown };
export type Content = { cases: Case[]; replays: Replay[]; achievements: Achievement[]; rules: Rules; settings: Settings; tools: Tools; audio: Audio; texts: Record<string, string>; guide: Guide; sprites: Sprites; lights: Lights; moods: Moods; lessons: Lessons; voices: Voices; mystery: Mystery; career: Career };
/** content : null s'il y a la moindre erreur */
export type Report = { ok: boolean; problems: Problem[]; cases: Case[]; achievements: Achievement[]; content: Content | null };
type Say = (where: string, message: string) => void;

function parse<T extends z.core.$ZodType>(schema: T, data: unknown, error: Say): z.output<T> | null {
  const r = safeParse(schema, data);
  if (r.success) return r.data;
  for (const i of r.error.issues) error(i.path.join(".") || "(fichier)", i.message);
  return null;
}

/** Les écritures acceptées d'un résultat dans une explication : 95 min → « 95 » ou « 1 h 35 » */
function writings(value: number, unit: string, decimals?: number): string[] {
  if (decimals === 0) return [french(Math.round(value))];
  const out = [0, 1, 2].map((d) => Number(value.toFixed(d))).filter((n, d) => Math.abs(n - value) <= 0.5 * 10 ** -d + 1e-9).map(french);
  if (Math.abs(value - Math.round(value)) > 1e-9) out.shift(); // pas d'arrondi à l'unité pour un nombre à virgule
  if (unit === "heure") return [`${Math.floor(value / 60)} h ${String(value % 60).padStart(2, "0")}`];
  if (unit === "min" && value >= 60) out.push(`${Math.floor(value / 60)} h ${String(value % 60).padStart(2, "0")}`);
  return out;
}

/** Le résultat, écrit comme sur une preuve : le nombre exact, ou l'arrondi demandé */
const unitText = (value: number, unit: string, decimals = 2): string => (unit === "heure" ? writings(value, unit)[0]! : french(Number(value.toFixed(decimals))));

function checkMap(c: Case, error: Say): void {
  const rooms = new Map(c.rooms.map((r) => [r.id, r]));
  c.rooms.forEach((r, i) => {
    for (const o of c.rooms.slice(i + 1))
      if (r.x <= o.x + o.w && o.x <= r.x + r.w && r.y <= o.y + o.h && o.y <= r.y + r.h) error(r.id, `il faut au moins une case de mur entre cette pièce et « ${o.id} »`);
    if (r.x < 1 || r.y < 1) error(r.id, "laisser une case de mur au bord du plan (x et y à partir de 1)");
    for (const d of r.doors) {
      const other = rooms.get(d.to_room_id);
      if (!other) { error(d.id, `pièce « ${d.to_room_id} » introuvable`); continue; }
      if (d.to_room_id === r.id) error(d.id, "cette porte ramène dans la même pièce");
      const back = other.doors.filter((b) => b.to_room_id === r.id && b.x === d.x && b.y === d.y);
      if (back.length !== 1) error(d.id, `« ${other.id} » n'a pas de porte vers « ${r.id} » à la même position : on ne pourrait pas revenir`);
      const sides: Pos[][] = [[{ x: d.x - 1, y: d.y }, { x: d.x + 1, y: d.y }], [{ x: d.x, y: d.y - 1 }, { x: d.x, y: d.y + 1 }]];
      if (!sides.some(([a, b]) => (inside(a!, r) && inside(b!, other)) || (inside(b!, r) && inside(a!, other)))) error(d.id, `cette porte n'est pas dans le mur entre « ${r.id} » et « ${other.id} »`);
      for (const o of r.objects) if (o.solid && NEXT(d).some((p) => inside(p, o))) error(d.id, `« ${o.id} » bloque cette porte`);
    }
    for (const o of r.decor) if (!inside(o, r) || !inside({ x: o.x + o.w - 1, y: o.y + o.h - 1 }, r)) error(r.id, `le décor « ${o.kind} » (${o.x} ; ${o.y}) dépasse de la pièce`);
    const wall = r.objects.filter((o) => onWall(o.kind)), over = (a: Pos & { w: number }, b: Pos & { w: number }) => a.x < b.x + b.w && b.x < a.x + a.w;
    for (const o of wall) {
      if (o.y !== r.y) error(o.id, "un objet mural se place sur la première rangée de la pièce");
      if (r.doors.some((d) => d.y === r.y - 1 && over(o, { ...d, w: 1 }))) error(o.id, "cet objet mural cache une porte");
      for (const p of r.objects) if (p !== o && p.y === r.y && (p.solid || wall.indexOf(p) > wall.indexOf(o)) && over(o, p)) error(o.id, `cet objet mural est caché par « ${p.id} »`);
    }
    r.objects.forEach((o, j) => {
      if (!inside(o, r) || !inside({ x: o.x + o.w - 1, y: o.y + o.h - 1 }, r)) error(o.id, `cet objet dépasse de la pièce « ${r.id} »`);
      for (const p of r.objects.slice(j + 1)) if (o.solid && p.solid && o.x < p.x + p.w && p.x < o.x + o.w && o.y < p.y + p.h && p.y < o.y + o.h) error(o.id, `cet objet chevauche « ${p.id} »`);
    });
  });
}
const NEXT = (d: Pos): Pos[] => [{ x: d.x - 1, y: d.y }, { x: d.x + 1, y: d.y }, { x: d.x, y: d.y - 1 }, { x: d.x, y: d.y + 1 }];

function checkSuspects(c: Case, error: Say): void {
  const rooms = new Map(c.rooms.map((r) => [r.id, r])), free = walkable(c);
  const place = (who: string, roomId: string, p: Pos) => {
    const r = rooms.get(roomId);
    if (!r) return error(who, `pièce « ${roomId} » introuvable`);
    if (!inside(p, r)) return error(who, `la position (${p.x} ; ${p.y}) n'est pas dans « ${roomId} »`);
    const o = r.objects.find((x) => x.solid && inside(p, x));
    if (o) error(who, `la position (${p.x} ; ${p.y}) est occupée par « ${o.id} »`);
  };
  place("player_start", c.player_start.room_id, c.player_start);
  for (const s of c.suspects) {
    place(s.id, s.start_room_id, s);
    if (c.suspects.some((o) => o !== s && o.x === s.x && o.y === s.y)) error(s.id, "deux suspects sont à la même place");
    if (s.movement_mode !== "patrol") continue;
    const ids = s.patrol_room_ids;
    if (new Set(ids).size !== ids.length) error(s.id, "une pièce est répétée dans la patrouille");
    if (!ids.includes(s.start_room_id)) error(s.id, "la pièce de départ ne fait pas partie de la patrouille");
    if (s.patrol_stops.map((p) => p.room_id).join() !== ids.join()) error(s.id, "« patrol_stops » doit suivre l'ordre de « patrol_room_ids »");
    ids.forEach((id, i) => { if (i && rooms.has(id) && !rooms.get(ids[i - 1]!)?.doors.some((d) => d.to_room_id === id)) error(s.id, `aucune porte entre « ${ids[i - 1]} » et « ${id} »`); });
    const cells = reachable(free, s);
    for (const p of s.patrol_stops) { place(s.id, p.room_id, p); if (!has(cells, p)) error(s.id, `l'arrêt (${p.x} ; ${p.y}) n'est pas accessible à pied`); }
  }
}

function checkStatements(c: Case, tools: Tools | null, error: Say, warn: Say): void {
  const clues = new Map(c.clues.map((x) => [x.id, x])), items = new Set(c.items.map((x) => x.id)), used = new Set<string>(), notions = new Set<string>();
  const lookup = (id: string, key: string) => {
    const clue = clues.get(id), v = clue?.math_data[key];
    if (!clue) throw new Error(`preuve « ${id} » introuvable`);
    if (!v) throw new Error(`« ${id} » n'a pas de donnée « ${key} »`);
    return v.value;
  };
  for (const s of c.suspects.flatMap((x) => x.statements)) {
    const m = s.math_check;
    if (s.required_item_id && !items.has(s.required_item_id)) error(s.id, `objet « ${s.required_item_id} » introuvable`);
    if (s.contradicts_clue_id && !clues.has(s.contradicts_clue_id)) error(s.id, `preuve « ${s.contradicts_clue_id} » introuvable`);
    if (!c.notions.includes(m.notion)) error(s.id, `notion « ${m.notion} » absente de la liste « notions » de l'enquête`);
    notions.add(m.notion);
    try {
      const claim = evaluate(m.claim, lookup), actual = evaluate(m.actual, lookup), gap = m.tolerance ?? 1e-6;
      const holds = m.relation === "=" ? Math.abs(actual - claim) <= gap : m.relation === "<=" ? actual <= claim + gap : actual >= claim - gap;
      if (holds === s.is_contradictory) error(s.id, `calcul : ${french(actual)} ${m.relation} ${french(claim)} est ${holds ? "vrai" : "faux"}, alors que la déclaration est marquée ${s.is_contradictory ? "contradictoire" : "vraie"}`);
      const sources = cluesIn(m.actual);
      sources.forEach((id) => used.add(id));
      if (!sources.length) error(s.id, "le calcul ne s'appuie sur aucune preuve");
      if (s.contradicts_clue_id && !sources.includes(s.contradicts_clue_id)) error(s.id, `le calcul n'utilise pas la preuve « ${s.contradicts_clue_id} »`);
      for (const n of spokenNumbers(m.claim)) if (!mentions(s.text, n)) error(s.id, `le nombre « ${n} » du calcul n'est pas dans la déclaration`);
      const answers = writings(actual, m.unit, m.answer_decimals), d = m.answer_decimals;
      // Le joueur tape la valeur : elle doit tomber juste, ou un arrondi doit être demandé
      if (d == null && Math.abs(actual * 100 - Math.round(actual * 100)) > 1e-6) error(s.id, "la valeur exacte ne tombe pas juste : indiquer « answer_decimals »");
      if (s.is_contradictory && isRight(claim, actual, d)) error(s.id, "la valeur annoncée par le suspect serait acceptée comme bonne réponse");
      // Le calcul doit être indispensable : la réponse ne se lit ni dans une déclaration vraie, ni telle quelle sur une preuve
      const exact = unitText(actual, m.unit, d), single = /^[a-z0-9_]+\.[a-z0-9_]+$/.test(m.actual), spoken = m.unit === "heure" ? s.text : s.text.replace(/\d+ h \d+/g, "");
      if (!s.is_contradictory && mentions(spoken, exact)) error(s.id, "la réponse est écrite dans cette déclaration vraie : le suspect doit donner une borne (« plus de… »)");
      for (const id of sources) {
        const { math_data, inspect_view } = clues.get(id)!, read = Object.values(math_data);
        // Lire un tableau ou une courbe est un vrai travail ; une moyenne ou une médiane peut être dans la série
        if (single) { if (m.notion !== "Lecture de tableau" && !read.some((v) => v.graph && v.value === actual)) error(s.id, `la réponse se lit telle quelle sur « ${id} », sans aucun calcul`); }
        else if (!read.some((v) => Array.isArray(v.value)) && (read.some((v) => v.value === actual && v.unit === m.unit) || (m.unit && visibleTexts(inspect_view).some((t) => new RegExp(`(?<![\\d,−]|\\d )${exact} ?${m.unit}(?![\\p{L}²³/])`, "u").test(t))))) error(s.id, `la réponse est écrite sur « ${id} » : on peut éviter le calcul`);
      }
      if (tools) {
        const typed = m.unit === "heure" ? answers[0]! : `${french(d == null ? Number(actual.toFixed(2)) : Number(actual.toFixed(d)))} ${m.unit}`.trim(), read = parseAnswer(typed, m.unit, tools);
        if (!read.ok || !isRight(read.value, actual, d)) error(s.id, `la bonne réponse « ${typed} » serait refusée`);
      }
      if (!answers.some((a) => mentions(s.explanation, a))) error(s.id, `l'explication ne donne pas le résultat (${answers.join(" ou ")})`);
      for (const p of sumProblems(s.explanation)) error(s.id, `explication : ${p}`);
      const wrong = s.common_mistakes.map((x) => evaluate(x.value, lookup));
      s.common_mistakes.forEach((x, i) => {
        if (isRight(wrong[i]!, actual, d)) error(s.id, `l'erreur courante « ${x.value} » donne la bonne réponse`);
        if (wrong.slice(0, i).some((w) => isLike(w, wrong[i]!) || isLike(wrong[i]!, w))) error(s.id, `l'erreur courante « ${x.value} » est déjà prévue`);
        if (answers.some((a) => mentions(x.tip, a))) error(s.id, `le mot sur l'erreur « ${x.value} » donne la réponse`);
        if (/[×÷=√]/.test(x.tip)) error(s.id, `le mot sur l'erreur « ${x.value} » contient une formule`);
      });
      if (s.is_contradictory) s.graduated_hints.forEach((h, i) => { if (answers.some((a) => mentions(h, a))) error(s.id, `l'indice ${i + 1} donne la réponse`); });
    } catch (e) { error(s.id, (e as Error).message); }
    if (new Set(s.graduated_hints).size !== s.graduated_hints.length) error(s.id, "deux indices sont identiques");
  }
  for (const n of c.notions) if (!notions.has(n)) error("notions", `« ${n} » n'est vérifiée par aucune déclaration`);
  for (const id of clues.keys()) if (!used.has(id)) warn(id, "cette preuve ne sert à vérifier aucune déclaration");
}

function checkEvidence(c: Case, error: Say): void {
  const objects = c.rooms.flatMap((r) => r.objects.map((o) => ({ ...o, room: r.id })));
  for (const [kind, list] of [["clue_id", c.clues], ["item_id", c.items]] as const) {
    for (const o of objects) if (o[kind] && !list.some((x) => x.id === o[kind])) error(o.id, `« ${o[kind]} » introuvable`);
    for (const x of list) {
      const at = objects.filter((o) => o[kind] === x.id);
      if (at.length !== 1) error(x.id, at.length ? "se trouve dans plusieurs meubles" : "ne se trouve dans aucun meuble");
      else if (at[0]!.room !== x.room_id) error(x.id, `est rangé dans « ${at[0]!.room} », pas dans « ${x.room_id} »`);
      for (const [k, v] of Object.entries(x.math_data ?? {})) { const p = valueProblem(v, x.inspect_view); if (p) error(`${x.id}.${k}`, p); }
      for (const p of figureProblems(x.inspect_view)) error(x.id, p);
    }
  }
  for (const i of c.items) if (!objects.some((o) => o.required_item_id === i.id) && !c.suspects.some((s) => s.statements.some((t) => t.required_item_id === i.id))) error(i.id, "cet objet ne sert à rien");
}

function checkSolution(c: Case, error: Say): void {
  const { culprit_id, method_clue_id, key_contradiction_statement_id, other_method_clue_ids = [], other_statement_ids = [], final_explanation } = c.solution, where = "solution";
  const culprit = c.suspects.find((s) => s.id === culprit_id);
  const methods = [method_clue_id, ...other_method_clue_ids], keys = [key_contradiction_statement_id, ...other_statement_ids];
  for (const id of methods) if (!c.clues.some((x) => x.id === id)) error(where, `preuve « ${id} » introuvable`);
  if (new Set([...methods, ...keys]).size < methods.length + keys.length) error(where, "une réponse acceptée est écrite deux fois");
  if (!culprit) return error(where, `suspect « ${culprit_id} » introuvable`);
  for (const id of keys) {
    const key = culprit.statements.find((s) => s.id === id);
    if (!key) error(where, `« ${id} » n'est pas une déclaration de « ${culprit_id} »`);
    else if (!key.is_contradictory) error(where, `la déclaration clé « ${id} » n'est pas contradictoire`);
  }
  if (!final_explanation.includes(culprit.name)) error(where, "l'explication finale ne nomme pas le coupable");
}

/** Joue l'enquête : ramasse tout ce qui est accessible, ouvre ce qui peut l'être, et regarde s'il reste quelque chose d'inatteignable. */
function checkPlayable(c: Case, error: Say): void {
  const cells = reachable(walkable(c), c.player_start), bag = new Set<string>();
  const loot = c.rooms.flatMap((r) => r.objects);
  for (let size = -1; size !== bag.size;) {
    size = bag.size;
    for (const o of loot) if (touches(cells, o) && (!o.required_item_id || bag.has(o.required_item_id))) for (const id of [o.clue_id, o.item_id]) if (id) bag.add(id);
  }
  for (const o of loot) if (!touches(cells, o)) error(o.id, "cet objet n'est pas accessible à pied");
  for (const x of [...c.clues, ...c.items]) if (!bag.has(x.id)) error(x.id, "le joueur ne peut jamais l'obtenir");
  for (const s of c.suspects) if (!touches(cells, { x: s.x, y: s.y, w: 1, h: 1 })) error(s.id, "on ne peut pas s'approcher de ce suspect");
  for (const r of c.rooms) for (const o of r.objects) if (o.required_item_id && !c.items.some((i) => i.id === o.required_item_id)) error(o.id, `objet « ${o.required_item_id} » introuvable`);
}

function checkIds(c: Case, error: Say): void {
  const all = [...c.rooms, ...c.suspects, ...c.clues, ...c.items, ...c.rooms.flatMap((r) => [...r.doors, ...r.objects]), ...c.suspects.flatMap((s) => s.statements)].map((x) => x.id);
  for (const id of new Set(all.filter((x, i) => all.indexOf(x) !== i))) error(id, "identifiant en double dans l'enquête");
}

function checkImages(c: Case, { objects, textures, figures }: Sprites, error: Say): void {
  for (const r of c.rooms) {
    for (const t of [r.look.floor, r.look.wall, ...(r.look.edge ? [r.look.edge] : [])]) if (!(t in textures)) error(r.id, `texture « ${t} » absente de sprites.json`);
    for (const o of [...r.objects, ...r.decor]) if (!objects[o.kind]?.[`${o.w}x${o.h}`]) error("id" in o ? String(o.id) : r.id, `pas d'image « ${o.kind} » de taille ${o.w}x${o.h} dans sprites.json${objects[o.kind] ? ` (tailles : ${Object.keys(objects[o.kind]!).join(", ")})` : ""}`);
  }
  for (const s of c.suspects) if (!figures.includes(s.figure)) error(s.id, `personnage « ${s.figure} » absent de sprites.json`);
}

/** Le mystère : une page par enquête, sauf la dernière, derrière un objet de décor accessible sans rien */
function checkMystery(m: Mystery, cases: Case[], error: Say): void {
  const last = cases.find((c) => c.id === m.final_case_id);
  if (!last) error("final_case_id", `enquête « ${m.final_case_id} » introuvable`); else if (last.format !== "final") error("final_case_id", "cette enquête n'est pas « final »");
  for (const c of cases) { const n = m.pages.filter((p) => p.case_id === c.id).length; if (n !== (c.format === "final" ? 0 : 1)) error(c.id, c.format === "final" ? "la dernière enquête ne cache pas de page" : `il faut une page dans cette enquête, et une seule (${n})`); }
  for (const p of m.pages) {
    const c = cases.find((x) => x.id === p.case_id), o = c?.rooms.flatMap((r) => r.objects).find((x) => x.id === p.object_id);
    if (!c) error(p.case_id, "enquête introuvable"); else if (!o) error(p.case_id, `objet « ${p.object_id} » introuvable`);
    else if (o.clue_id || o.item_id || o.required_item_id) error(p.case_id, `« ${o.id} » sert déjà à l'enquête : la page doit être ailleurs`);
  }
  if (m.needed > m.pages.length) error("needed", `demande ${m.needed} pages, il n'y en a que ${m.pages.length}`);
}

/** La carrière : des grades dans l'ordre, que l'on peut atteindre, et un bureau où chaque souvenir a sa place */
function checkCareer(k: Career, cases: Case[], sprites: Sprites | null, error: Say): void {
  const total = cases.reduce((n, c) => n + k.points[c.format], 0), { room, souvenirs, styles, player_start, style_object_id } = k.office;
  if (k.ranks[0]!.points !== 0) error("ranks", "le premier grade doit demander 0 point");
  k.ranks.forEach((r, i) => { if (i && r.points <= k.ranks[i - 1]!.points) error(r.name, "les grades doivent demander de plus en plus de points"); if (r.points > total) error(r.name, `demande ${r.points} points, on ne peut en gagner que ${total}`); });
  if (styles[0]!.points !== 0) error("office.styles", "la première allure doit être ouverte dès le début");
  for (const s of styles) if (!k.ranks.some((r) => r.points === s.points)) error(s.id, "cette allure doit s'ouvrir en même temps qu'un grade");
  if (!room.objects.some((o) => o.id === style_object_id)) error("office.style_object_id", `meuble « ${style_object_id} » introuvable`);
  for (const c of cases) { const n = souvenirs.filter((s) => s.case_id === c.id).length; if (n !== 1) error(c.id, `il faut un souvenir pour cette enquête, et un seul (${n})`); }
  for (const s of souvenirs) if (!cases.some((c) => c.id === s.case_id)) error(s.case_id, "enquête introuvable");
  // Le bureau plein, puis vide, se vérifie comme une pièce d'enquête
  const won = newProgress(); for (const c of cases) won.cases[c.id] = { results: [{ rank: "C", errors: 9, paid_hints: 9 }], rooms: false, clues: false, contradictions: false };
  for (const p of [won, newProgress()]) for (const style of styles) {
    const { plan } = office(k, { ...p, office_style: style.id }, cases), c = { ...plan, clues: [], items: [] } as unknown as Case, cells = reachable(walkable(plan), player_start);
    checkMap(c, error); if (sprites) checkImages(c, sprites, error);
    for (const o of plan.rooms[0]!.objects) if (!touches(cells, o)) error(o.id, "cet objet n'est pas accessible à pied");
  }
}

/** Vérifie une enquête entière ; sert aussi pour chacun de ses tirages */
function checkCase(c: Case, tools: Tools | null, sprites: Sprites | null, error: Say, warn: Say): void {
  checkIds(c, error); checkMap(c, error); checkSuspects(c, error); checkEvidence(c, error); checkStatements(c, tools, error, warn); checkSolution(c, error); checkPlayable(c, error); if (sprites) checkImages(c, sprites, error);
}

export function validateContent(raw: RawContent): Report {
  const problems: Problem[] = [];
  const say = (level: Problem["level"], file: string): Say => (where, message) => { problems.push({ level, file, where, message }); };
  const cases: Case[] = [];
  const rules = parse(Rules, raw.rules, say("error", "rules.json")), settings = parse(Settings, raw.settings, say("error", "settings.json"));
  const tools = parse(Tools, raw.tools, say("error", "tools.json")), audio = parse(Audio, raw.audio, say("error", "audio.json")), texts = parse(Texts, raw.texts, say("error", "texts.json")), guide = parse(Guide, raw.guide, say("error", "guide.json"));
  guide?.forEach((g, i) => { if (guide.findIndex((x) => x.id === g.id) !== i) say("error", "guide.json")(g.id, "identifiant en double"); if (g.after === g.until) say("error", "guide.json")(g.id, "cette bulle ne se montrerait jamais"); });
  const sprites = parse(Sprites, raw.sprites, say("error", "sprites.json")), lights = parse(Lights, raw.lights, say("error", "lights.json")), moods = parse(Moods, raw.moods, say("error", "moods.json"));
  if (moods && !moods.cozy) say("error", "moods.json")("cozy", "ambiance absente : le bureau du joueur s'en sert");
  if (sprites) {
    const { fixtures: f, objects, textures } = sprites, error = say("error", "sprites.json");
    for (const t of [f.water, f.sill]) if (!(t in textures)) error("fixtures", `texture « ${t} » introuvable`);
    for (const o of [f.door, f.window, f.sconce]) if (!objects[o]?.["1x1"]) error("fixtures", `pas d'image « ${o} » de taille 1x1`);
    if (!sprites.figures.includes(sprites.player)) error("player", `personnage « ${sprites.player} » introuvable`);
    for (const k of Object.keys(lights ?? {})) if (!objects[k]) say("error", "lights.json")(k, "objet absent de sprites.json");
  }
  for (const { file, data } of raw.cases) {
    const error = say("error", file), warn = say("warning", file), c = parse(Case, data, error);
    if (!c) continue;
    cases.push(c);
    if (`${c.id}.json` !== file.split("/").at(-1)) error("id", `« ${c.id} » ne correspond pas au nom du fichier`);
    if (!c.id.endsWith(c.level_label)) error("id", "le niveau du nom de fichier n'est pas celui de l'enquête");
    if (moods && !moods[c.ambience.mood]) error("ambience.mood", `ambiance « ${c.ambience.mood} » absente de moods.json (au choix : ${Object.keys(moods).join(", ")})`);
    checkCase(c, tools, sprites, error, warn);
  }
  const replays: Replay[] = [];
  for (const { file, data } of raw.replays) {
    const error = say("error", file), r = parse(Replay, data, error), c = cases.find((x) => x.id === r?.case_id);
    if (!r) continue;
    replays.push(r);
    if (`${r.case_id}.json` !== file.split("/").at(-1)) error("case_id", `« ${r.case_id} » ne correspond pas au nom du fichier`);
    if (!c) { if (cases.length === raw.cases.length) error("case_id", `enquête « ${r.case_id} » introuvable`); continue; }
    r.draws.forEach((changes, i) => {
      const here = (level: Problem["level"]): Say => (where, message) => say(level, file)(`tirage ${i + 1}, ${where}`, message);
      const drawn = parse(Case, applyDraw(c, changes, here("error")), here("error"));
      if (drawn) checkCase(drawn, tools, sprites, here("error"), here("warning"));
    });
  }
  if (cases.length === raw.cases.length) for (const l of Level.options) if (!cases.some((c) => c.level_label === l)) say("error", "cases/")("(dossier)", `aucune enquête de ${l}`);

  const lessons = parse(Lessons, raw.lessons, say("error", "lessons.json")), voices = parse(Voices, raw.voices, say("error", "voices.json"));
  if (lessons && cases.length === raw.cases.length) {
    const key = (l: string, n: string) => `${l} — ${n}`, taught = lessons.notions.map((x) => key(x.level, x.notion)), used = new Set(cases.flatMap((c) => c.notions.map((n) => key(c.level_label, n)))), wrong = say("error", "lessons.json");
    taught.forEach((k, i) => { if (taught.indexOf(k) !== i) wrong(k, "notion en double"); if (!used.has(k)) wrong(k, "aucune enquête ne parle de cette notion"); });
    for (const k of used) if (!taught.includes(k)) wrong(k, "notion absente : indiquer sa leçon");
  }
  const mystery = parse(Mystery, raw.mystery, say("error", "mystery.json")), career = parse(Career, raw.career, say("error", "career.json"));
  if (cases.length === raw.cases.length) { if (mystery) checkMystery(mystery, cases, say("error", "mystery.json")); if (career) checkCareer(career, cases, sprites, say("error", "career.json")); }
  const error = say("error", "achievements.json"), achievements = parse(Achievements, raw.achievements, error) ?? [];
  achievements.forEach((a, i) => {
    if (achievements.findIndex((b) => b.id === a.id) !== i) error(a.id, "identifiant en double");
    const k = a.condition, level = k.type === "cases_closed" ? k.level : undefined;
    if (k.type === "counter") return;
    const pages = k.type === "pages_found", max = pages ? mystery?.pages.length ?? 0 : cases.filter((c) => (!level || c.level_label === level) && (!k.format || c.format === k.format)).length;
    if (k.count > max) error(a.id, `demande ${k.count} ${pages ? "page(s)" : "enquête(s)"}, il n'y en a que ${max}`);
  });
  const ok = !problems.some((p) => p.level === "error");
  return { ok, problems, cases, achievements, content: ok && rules && settings && tools && audio && texts && guide && sprites && lights && moods && lessons && voices && mystery && career ? { cases, replays, achievements, rules, settings, tools, audio, texts, guide, sprites, lights, moods, lessons, voices, mystery, career } : null };
}
