// Vérifie toutes les banques ensemble : la forme (schémas), puis le sens (géométrie, mathématiques, progression, succès).

import type { z } from "zod";
import { image, inverse, vectorValue } from "../maths/geometry.ts";
import { applyOp, holds, predicateLabel } from "../maths/predicates.ts";
import { ONE, type Frac, ratioLabel, ratioValue, same, times } from "../maths/ratio.ts";
import { degree, midiHz } from "../engine/audio/score.ts";
import { readKeys } from "../engine/replay.ts";
import { advance } from "../engine/stepPhysics.ts";
import type { State, World } from "../engine/types.ts";
import { buildVariant, plainRules, spawn } from "../engine/world.ts";
import { evalExpr, exprLabel, signChanges } from "../maths/sign.ts";
import { AchievementsFile } from "../schemas/achievements.ts";
import { AMBIENCES, AudioFile, CUES } from "../schemas/audio.ts";
import { Chapter, type Opening, type Palette, type Room } from "../schemas/chapters.ts";
import { type Collectible, CollectiblesFile } from "../schemas/collectibles.ts";
import { COLS, MECHANICS, type MechanicId, ROWS } from "../schemas/common.ts";
import { type Entity, type EntityOf, MECHANIC_OF } from "../schemas/entities.ts";
import type { Predicate } from "../schemas/maths.ts";
import { MechanicsFile } from "../schemas/mechanics.ts";
import { PhysicsFile } from "../schemas/physics.ts";
import { berryPrint, roomPrint } from "./fingerprint.ts";
import { applyVariant } from "./resolve.ts";
import type { Content, Issue, RawContent, Report, RobotReport } from "./types.ts";

const FACING: Record<Opening["side"], Opening["side"]> = { left: "right", right: "left", top: "bottom", bottom: "top" };
const of = <K extends Entity["kind"]>(room: Room, kind: K) => room.entities.filter((e): e is EntityOf<K> => e.kind === kind);
const cell = (room: Room, x: number, y: number) => room.map[Math.min(ROWS - 1, Math.max(0, Math.floor(y)))]![Math.min(COLS - 1, Math.max(0, Math.floor(x)))]!;
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x <= COLS && y <= ROWS;

/** Mécaniques dont la salle se sert vraiment, d'après ses objets. */
export function usedMechanics(room: Room): MechanicId[] {
  const set = new Set<MechanicId>();
  for (const e of room.entities) { const m = MECHANIC_OF[e.kind]; if (m) set.add(m); if (e.kind === "shard" && e.by === "image") set.add("mirror"); }
  return MECHANICS.filter((m) => set.has(m));
}

/** Toutes les valeurs que la charge peut prendre en touchant des cristaux, dans n'importe quel ordre, chacun une fois au plus. */
export function reachableCharges(start: number, orbs: EntityOf<"charge-orb">[]): Map<number, number> {
  const out = new Map<number, number>();
  const go = (n: number, mask: number) => { out.set(n, (out.get(n) ?? 0) + 1); orbs.forEach((o, i) => { if (!(mask & (1 << i))) go(applyOp(o.op, n), mask | (1 << i)); }); };
  go(start, 0);
  return out;
}

/** Produits possibles en prenant ou en sautant chaque porte. */
export function reachableRatios(gates: EntityOf<"ratio-gate">[]): Frac[] {
  return gates.reduce<Frac[]>((all, g) => all.flatMap((r) => [r, times(r, ratioValue(g.ratio))]), [ONE]);
}

const luminance = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i]!, 0);
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };

/** État final après avoir rejoué des touches depuis le départ. */
function climbAgain(w: World, keys: string): State | null {
  const inputs = readKeys(keys), s = spawn(w);
  for (const i of inputs ?? []) advance(w, s, i);
  return inputs && s;
}

export function validateContent(raw: RawContent): Report {
  const issues: Issue[] = [];
  let checks = 0;
  const add = (level: Issue["level"], file: string, where: string, message: string) => { issues.push({ level, file, where, message }); };
  /** Une vérification : si elle échoue, le message part au rapport. */
  const check = (ok: boolean, file: string, where: string, message: string, level: Issue["level"] = "error") => { checks++; if (!ok) add(level, file, where, message); return ok; };
  const parse = <S extends z.ZodType>(schema: S, data: unknown, file: string): z.infer<S> | null => {
    const r = schema.safeParse(data);
    checks++;
    if (r.success) return r.data;
    for (const i of r.error.issues) add("error", file, i.path.join(".") || "fichier", i.message);
    return null;
  };

  // ── 1. Forme ──
  const physicsFile = parse(PhysicsFile, raw.physics, "physics-presets.json"), berriesFile = parse(CollectiblesFile, raw.collectibles, "collectibles.json");
  const successFile = parse(AchievementsFile, raw.achievements, "achievements.json"), mechanicsFile = parse(MechanicsFile, raw.mechanics, "mechanics.json"), audio = parse(AudioFile, raw.audio, "audio.json");
  const parsed = raw.chapters.map((c) => ({ file: c.file, data: parse(Chapter, c.data, c.file) }));
  const robot = (raw.robot as RobotReport | null) ?? null;
  if (!physicsFile || !berriesFile || !successFile || !mechanicsFile || !audio || parsed.some((c) => !c.data)) return { ok: false, issues, content: null, robot, checks };
  const chapters = parsed as { file: string; data: Chapter }[], { physics } = physicsFile;
  const berries = berriesFile.collectibles, achievements = successFile.achievements;
  const content: Content = { physics: physicsFile, chapters: chapters.map((c) => c.data).sort((a, b) => a.order - b.order), collectibles: berries, achievements, mechanics: mechanicsFile.mechanics, audio };

  const unique = (file: string, what: string, list: string[]) => { const seen = new Set<string>(); for (const v of list) { check(!seen.has(v), file, v, `${what} en double`); seen.add(v); } };

  // ── 2. Physique ──
  const PF = "physics-presets.json";
  const fastest = Math.max(physics.dash.speed, physics.launch_strip.max_speed, physics.spring.high, physics.vector_bubble.travel_speed, physics.gravity.fast_fall, physics.dash.jump_out_speed);
  check(fastest / physics.fps <= physics.hitbox.w, PF, "vitesses", `jusqu'à ${(fastest / physics.fps).toFixed(1)} px par image : le grimpeur pourrait passer à travers un pic`);
  check(physics.hitbox.w <= 8 && physics.hitbox.h <= 16 - physics.spikes.depth, PF, "hitbox", "le grimpeur ne passe pas dans un couloir de deux tuiles bordé de pics");
  check(physics.death.freeze_frames + physics.death.respawn_frames <= 30, PF, "death", "la réapparition doit prendre moins d'une demi-seconde");
  check(physics.dash.end_speed <= physics.dash.speed && physics.wall.slide_speed < physics.gravity.max_fall && physics.gravity.max_fall < physics.gravity.fast_fall, PF, "vitesses", "ordre des vitesses incohérent");
  check(physicsFile.profiles.filter((p) => p.is_default).length === 1, PF, "profiles", "il faut exactement un profil par défaut");
  unique(PF, "identifiant", [...physicsFile.profiles, ...physicsFile.assist].map((p) => p.id));
  for (const a of physicsFile.assist) if (a.type === "game-speed") check(a.choices.includes(100), PF, a.id, "la vitesse normale (100 %) manque");
  const def = physicsFile.profiles.find((p) => p.is_default);
  if (def) check(def.coyote_frames === physics.jump.coyote_frames && def.jump_buffer_frames === physics.jump.buffer_frames && def.dash_buffer_frames === physics.dash.buffer_frames, PF, def.id, "le profil par défaut contredit la physique de référence");

  // ── 3. Chapitres ──
  const rooms = new Map<string, { room: Room; chapter: Chapter; face: "a" | "b"; file: string }>();
  unique("chapters", "identifiant de chapitre", chapters.map((c) => c.data.id));
  const allRooms = chapters.flatMap((c) => c.data.faces.flatMap((f) => f.rooms));
  unique("chapters", "identifiant de salle", allRooms.map((r) => r.id));
  unique("chapters", "nom de salle", allRooms.map((r) => r.name));
  content.chapters.forEach((c, i) => {
    const file = chapters.find((x) => x.data === c)!.file;
    check(c.order === i + 1, file, c.id, `ordre ${c.order} : on attend ${i + 1}`);
    check(c.altitude.from < c.altitude.to, file, c.id, "l'altitude doit monter");
    const before = content.chapters[i - 1];
    if (before) check(before.altitude.to === c.altitude.from, file, c.id, `commence à ${c.altitude.from} m alors que le chapitre précédent finit à ${before.altitude.to} m`);
    check(c.faces[0]!.id === "a" && c.faces[1]!.id === "b", file, c.id, "il faut une face a puis une face b");
    const used = new Set(c.faces.flatMap((f) => f.rooms.flatMap(usedMechanics)));
    check(used.size === c.mechanics.length && c.mechanics.every((m) => used.has(m)), file, c.id, `mécaniques annoncées (${c.mechanics.join(", ")}) différentes de celles des salles (${[...used].join(", ")})`);
    for (const f of c.faces) for (const room of f.rooms) rooms.set(room.id, { room, chapter: c, face: f.id, file });
    for (const [name, p] of Object.entries({ from: c.theme.from, to: c.theme.to }) as [string, Palette][]) checkPalette(p, file, `${c.id}, palette « ${name} »`);
  });

  function checkPalette(p: Palette, file: string, where: string): void {
    for (const sky of [p.sky_top, p.sky_bottom] as const) {
      check(contrast(p.player, sky) >= 3, file, where, `le grimpeur se détache mal du ciel ${sky} (${contrast(p.player, sky).toFixed(1)})`);
      check(contrast(p.rock_edge, sky) >= 1.8, file, where, `le bord des plateformes se détache mal du ciel ${sky} (${contrast(p.rock_edge, sky).toFixed(1)})`);
    }
    check(contrast(p.player, p.rock) >= 7 && contrast(p.danger, p.rock) >= 4.5 && contrast(p.maths, p.rock) >= 7, file, where, "grimpeur, danger ou objets mathématiques trop proches de la roche");
    check(contrast(p.rock_edge, p.rock) >= 4.5, file, where, "bord et roche trop proches");
  }

  // Déblocage : une seule face ouverte au départ, toutes les autres atteignables, sans cercle.
  const faces = content.chapters.flatMap((c) => c.faces.map((f) => ({ key: `${c.id}/${f.id}`, c, f })));
  check(faces.filter((x) => x.f.unlock.type === "start").length === 1, "chapters", "déblocage", "il faut exactement une face ouverte au départ");
  const open = new Set(faces.filter((x) => x.f.unlock.type === "start").map((x) => x.key));
  for (let grew = true; grew; ) {
    grew = false;
    for (const { key, f } of faces) { const u = f.unlock; if (!open.has(key) && u.type !== "start" && open.has(`${u.chapter}/${u.face}`)) { open.add(key); grew = true; } }
  }
  for (const { key, f } of faces) {
    check(open.has(key), "chapters", key, "face impossible à débloquer");
    const u = f.unlock;
    if (u.type === "face-and-collectibles") {
      const there = berries.filter((b) => { const r = rooms.get(b.room); return r?.chapter.id === u.chapter && open.has(key) && `${r.chapter.id}/${r.face}` !== key; }).length;
      check(there >= u.collectibles, "chapters", key, `demande ${u.collectibles} trouvailles, il n'y en a que ${there} avant`);
    }
  }

  // ── 4. Salles ──
  for (const { c, f } of faces) f.rooms.forEach((room, i) => {
    const next = f.rooms[i + 1];
    // La caméra glisse d'une ouverture à l'autre, même quand elles ne sont pas à la même hauteur : il faut seulement qu'elles se fassent face.
    if (next) check(FACING[room.exit.side] === next.entry.side && room.exit.to - room.exit.from === next.entry.to - next.entry.from, rooms.get(room.id)!.file, room.id, `sa sortie (${room.exit.side} ${room.exit.from}–${room.exit.to}) ne fait pas face à l'entrée de ${next.id} (${next.entry.side} ${next.entry.from}–${next.entry.to})`);
    if (next) check(next.difficulty >= room.difficulty - 2, rooms.get(room.id)!.file, next.id, `difficulté ${next.difficulty} juste après ${room.difficulty} : la courbe retombe`, "warning");
    checkRoom(room, c, rooms.get(room.id)!.file);
  });

  function checkRoom(room: Room, chapter: Chapter, file: string): void {
    const bad = (ok: boolean, message: string, level: Issue["level"] = "error") => check(ok, file, room.id, message, level);
    // Bords : rien n'est ouvert, sauf l'entrée et la sortie ; en bas, des pics sont permis.
    const isOpen = (o: Opening, side: Opening["side"], k: number) => o.side === side && k >= o.from && k < o.to;
    for (const [name, o] of [["entrée", room.entry], ["sortie", room.exit]] as const) {
      const size = o.side === "left" || o.side === "right" ? ROWS : COLS;
      bad(o.from < o.to && o.to <= size, `${name} hors du bord`);
      bad(o.to - o.from >= 2, `${name} trop étroite`);
      for (let k = o.from; k < Math.min(o.to, size); k++) bad((o.side === "left" ? room.map[k]![0] : o.side === "right" ? room.map[k]![COLS - 1] : o.side === "top" ? room.map[0]![k] : room.map[ROWS - 1]![k]) === ".", `${name} bouchée en ${k}`);
    }
    for (let k = 0; k < ROWS; k++) for (const [side, x] of [["left", 0], ["right", COLS - 1]] as const) if (!isOpen(room.entry, side, k) && !isOpen(room.exit, side, k)) bad(room.map[k]![x] === "#", `bord ${side} ouvert en ligne ${k}`);
    for (let k = 0; k < COLS; k++) {
      if (!isOpen(room.entry, "top", k) && !isOpen(room.exit, "top", k)) bad(room.map[0]![k] === "#", `plafond ouvert en colonne ${k}`);
      if (!isOpen(room.entry, "bottom", k) && !isOpen(room.exit, "bottom", k)) bad("#^".includes(room.map[ROWS - 1]![k]!), `fond ouvert en colonne ${k}`);
    }
    // Départ
    const starts = room.map.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === "S" ? [{ x, y }] : [])));
    if (bad(starts.length === 1, `${starts.length} départs : il en faut un`)) {
      const s = starts[0]!;
      bad("#=".includes(cell(room, s.x, s.y + 1)), "le départ ne repose sur rien");
      bad(cell(room, s.x, s.y - 1) === ".", "le départ manque de place au-dessus");
      const o = room.entry, dist = o.side === "left" ? s.x : o.side === "right" ? COLS - 1 - s.x : o.side === "top" ? s.y : ROWS - 1 - s.y, along = o.side === "left" || o.side === "right" ? s.y : s.x;
      bad(dist <= 6 && along >= o.from - 1 && along <= o.to, "le départ est loin de l'entrée");
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]] as const) bad(!"^v<>".includes(cell(room, s.x + dx, s.y + dy)), "des pics touchent le départ");
      // Il existe un passage dans la roche (sans tenir compte de la physique : ça, c'est le robot).
      const seen = new Set([s.y * COLS + s.x]), todo = [s];
      while (todo.length) { const p = todo.pop()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const x = p.x + dx, y = p.y + dy, k = y * COLS + x; if (x < 0 || y < 0 || x >= COLS || y >= ROWS || seen.has(k) || room.map[y]![x] === "#") continue; seen.add(k); todo.push({ x, y }); } }
      const e = room.exit, gate = e.side === "left" ? e.from * COLS : e.side === "right" ? e.from * COLS + COLS - 1 : e.side === "top" ? e.from : (ROWS - 1) * COLS + e.from;
      bad(seen.has(gate), "la roche ferme le passage vers la sortie");
    }

    // Annonces
    const used = usedMechanics(room);
    bad(used.length === room.mechanics.length && used.every((m) => room.mechanics.includes(m)), `mécaniques annoncées (${room.mechanics.join(", ") || "aucune"}) différentes de celles des objets (${used.join(", ") || "aucune"})`);
    bad(room.techniques.includes("dash") === room.dashes > 0, "le geste « dash » et le nombre de dashs se contredisent");
    bad(!room.techniques.includes("spring") || of(room, "spring").length > 0, "geste « spring » annoncé sans ressort");
    bad(!room.techniques.includes("refill") || of(room, "refill").length > 0 || of(room, "charge-orb").some((o) => o.refills), "geste « refill » annoncé sans rien qui rende le dash");
    bad(used.length === 0 || room.notions.length > 0, "aucune notion annoncée");
    const ids = room.entities.map((e) => e.id);
    bad(new Set(ids).size === ids.length, "deux objets portent le même identifiant");

    // Tirages
    const vids = room.variants.map((v) => v.id);
    bad(new Set(vids).size === vids.length, "deux tirages portent le même identifiant");
    bad(Object.keys(room.variants[0]!.set).length === 0, "le premier tirage doit être la salle telle qu'elle est écrite");
    bad(used.length === 0 || room.variants.length >= 2, "il faut au moins deux tirages : sinon on apprend la réponse par cœur");
    const looks = new Set<string>();
    for (const v of room.variants) {
      const where = `${room.id}, tirage ${v.id}`, no = (ok: boolean, message: string, level: Issue["level"] = "error") => check(ok, file, where, message, level);
      let fits = true;
      for (const [id, change] of Object.entries(v.set)) {
        const e = room.entities.find((x) => x.id === id);
        if (!no(!!e, `modifie « ${id} », qui n'existe pas`)) { fits = false; continue; }
        for (const k of Object.keys(change)) if (!no(k in e! && k !== "id" && k !== "kind", `« ${id} » n'a pas de champ « ${k} »`)) fits = false;
      }
      if (!fits) continue;
      let live: Room;
      try { live = applyVariant(room, v); } catch (err) { no(false, `objet invalide une fois le tirage appliqué : ${(err as Error).message.slice(0, 160)}`); continue; }
      const { variants: _v, ...look } = live, print = JSON.stringify(look);
      no(!looks.has(print), "identique à un autre tirage");
      looks.add(print);
      checkMaths(live, no);
    }

    // Médailles
    const m = room.medals;
    bad(m.sigma < m.or && m.or < m.argent, "les médailles doivent être de plus en plus rapides");

    // Mesures du robot
    const r = robot?.rooms[room.id];
    if (!bad(!!r, "jamais franchie par le robot : lancer « npm run robot »")) return;
    if (!bad(r!.print === roomPrint(room, physics), "la salle a changé depuis le passage du robot : relancer « npm run robot »")) return;
    for (const v of r!.variants) check(v.frames !== null, file, `${room.id}, tirage ${v.id}`, "le robot n'a pas trouvé de passage");
    // Ses touches, rejouées ici sur le moteur du jeu : la preuve que la salle se franchit, avec chaque tirage.
    for (const v of room.variants) {
      const m = r!.variants.find((x) => x.id === v.id), s = m && climbAgain(buildVariant(room, v, plainRules(content.physics)), m.keys ?? "");
      check(!!s?.out && s.t === m!.frames && s.used === m!.dashes, file, `${room.id}, tirage ${v.id}`, "les touches du robot ne franchissent plus la salle : relancer « npm run robot »");
    }
    const slow = Math.max(...r!.variants.map((v) => v.frames ?? 0)) / physics.fps;
    bad(m.sigma >= slow * 1.1, `médaille Σ en ${m.sigma} s, alors que le robot met ${slow.toFixed(2)} s sur son tirage le plus lent`);
    if (used.length) {
      bad(r!.replays.ok < r!.replays.total, "les mêmes touches passent avec tous les tirages : les nombres ne changent rien");
      bad(r!.replays.ok <= r!.replays.total / 2, `les mêmes touches passent souvent d'un tirage à l'autre (${r!.replays.ok} fois sur ${r!.replays.total})`, "warning");
    }
  }

  function checkMaths(room: Room, bad: (ok: boolean, message: string, level?: Issue["level"]) => void): void {
    const f = room.frame, u = f?.unit ?? 1;
    const toMath = (x: number, y: number) => ({ x: (x - f!.col) / u, y: (f!.row - y) / u }), toTile = (p: { x: number; y: number }) => ({ x: f!.col + p.x * u, y: f!.row - p.y * u });

    // Géométrie des objets
    for (const e of room.entities) {
      const w = "w" in e ? e.w : e.kind === "spring" ? 1 : 0, h = "h" in e ? e.h : e.kind === "spring" || e.kind === "launch-strip" ? 1 : 0;
      bad(inside(e.x, e.y) && inside(e.x + w, e.y + h), `« ${e.id} » sort de la salle`);
      if (w === 0) bad(cell(room, e.x, e.y) !== "#" || (e.kind === "shard" && e.by === "image"), `« ${e.id} » est dans la roche`);
      else {
        let free = false;
        for (let y = Math.floor(e.y); y < e.y + h; y++) for (let x = Math.floor(e.x); x < e.x + w; x++) if (cell(room, x, y) !== "#") free = true;
        bad(free, `« ${e.id} » est entièrement dans la roche`);
      }
      if (e.kind === "spring" && e.dir === "up") bad("#=".includes(cell(room, e.x, e.y + 1)) || of(room, "launch-strip").some((s) => s.y === e.y + 1 && e.x >= s.x && e.x < s.x + s.w), `le ressort « ${e.id} » n'est posé sur rien`);
      if (e.kind === "ratio-gate") bad(of(room, "launch-strip").some((s) => e.x >= s.x && e.x + e.w <= s.x + s.w && e.y + e.h === s.y), `la porte « ${e.id} » n'est pas posée sur une piste`);
    }

    // Compteur
    const timed = [...of(room, "pulse-block"), ...of(room, "pulse-beam")];
    bad((timed.length > 0) === (room.pulse !== null), "compteur sans objet réglé dessus, ou l'inverse");
    if (room.pulse) {
      const { cycle, start } = room.pulse;
      bad(start <= cycle, `le compteur part de ${start} mais ne va que jusqu'à ${cycle}`);
      const beats = Array.from({ length: cycle }, (_, i) => i + 1);
      for (const e of timed) {
        if (e.when.type === "remainder") bad(e.when.remainder < e.when.by, `« ${e.id} » : le reste ${e.when.remainder} doit être plus petit que ${e.when.by}`);
        const on = beats.filter((n) => holds(e.when, n)).length;
        bad(on > 0, `« ${e.id} » (${predicateLabel(e.when)}) n'est jamais vrai entre 1 et ${cycle}`);
        bad(on < cycle, `« ${e.id} » (${predicateLabel(e.when)}) est toujours vrai : le compteur ne sert à rien`);
      }
    }

    // Champs de signe
    for (const e of of(room, "sign-field")) {
      if (!f) { bad(false, `« ${e.id} » demande un repère`); continue; }
      bad(f.show === e.variable || f.show === "both", `« ${e.id} » dépend de ${e.variable}, mais la salle ne montre pas cette graduation`);
      const a = toMath(e.x, e.y + e.h), b = toMath(e.x + e.w, e.y), lo = e.variable === "x" ? a.x : a.y, hi = e.variable === "x" ? b.x : b.y, roots = signChanges(e.expr), label = exprLabel(e.expr, e.variable);
      const seen = roots.filter((r) => r > lo && r < hi);
      bad(!roots.length || seen.length > 0, `${label} ne change de signe qu'en ${roots.join(" et ")}, hors du champ [${lo} ; ${hi}]`);
      // Contrôle indépendant : on relève les signes tous les huitièmes d'unité.
      let flips = 0, last = 0;
      for (let t = lo + 1 / 16; t < hi; t += 1 / 8) { const s = Math.sign(evalExpr(e.expr, t)); if (s && last && s !== last) flips++; if (s) last = s; }
      bad(flips === seen.length, `${label} : ${seen.length} changement(s) de signe annoncé(s), ${flips} relevé(s)`);
    }

    // Bulles
    const bubbles = of(room, "vector-bubble");
    let home = 0;
    for (const e of bubbles) {
      if (!f) { bad(false, `« ${e.id} » demande un repère`); continue; }
      bad(f.show === "both", `« ${e.id} » : il faut un quadrillage pour lire un vecteur`);
      const v = vectorValue(e.vector, room.points ?? {}, room.vectors ?? {});
      if (!v) { bad(false, `« ${e.id} » cite un point ou un vecteur absent de la salle`); continue; }
      bad(v.a !== 0 || v.b !== 0, `« ${e.id} » a un vecteur nul`);
      const x = e.x + v.a * u, y = e.y - v.b * u;
      if (x > 0 && y > 0 && x < COLS && y < ROWS) home++;
    }
    // Un piège peut finir dans un mur ; mais la plupart des bulles doivent mener quelque part.
    bad(home >= bubbles.length / 2, `${bubbles.length - home} bulles sur ${bubbles.length} emmènent hors de la salle`);
    for (const [name, p] of Object.entries(room.points ?? {})) if (f) { const t = toTile(p); bad(inside(t.x, t.y) && cell(room, t.x, t.y) !== "#", `le point ${name} n'est pas visible`); }

    // Reflet
    const shards = of(room, "shard"), hidden = of(room, "hidden-platform"), echoes = of(room, "echo-hazard");
    if (shards.some((s) => s.by === "image") || hidden.length || echoes.length) {
      if (!room.mirror || !f) bad(false, "reflet sans transformation ou sans repère");
      else {
        const back = inverse(room.mirror);
        for (const s of shards) if (s.by === "image") {
          const p = toTile(image(back, toMath(s.x, s.y)));
          bad(p.x > 0 && p.y > 0 && p.x < COLS && p.y < ROWS && [-0.5, 0.5].some((d) => cell(room, p.x, p.y + d) !== "#"), `« ${s.id} » : pour que l'image y passe, il faudrait être dans la roche ou hors de la salle, en (${p.x} ; ${p.y})`);
        }
        for (const h of hidden) {
          const p = [toTile(image(room.mirror, toMath(h.x, h.y))), toTile(image(room.mirror, toMath(h.x + h.w, h.y + h.h)))] as const;
          bad(p.every((q) => inside(q.x, q.y)), `l'image de la plateforme « ${h.id} » sort de l'écran : on ne peut pas la deviner`);
        }
      }
    } else bad(room.mirror === null, "transformation annoncée, mais rien ne s'en sert");

    // Élan
    const gates = of(room, "ratio-gate"), marks = of(room, "ratio-mark"), strips = of(room, "launch-strip");
    if (gates.length) {
      bad(marks.length > 0 || of(room, "charge-orb").length > 0, "des portes d'élan, mais aucun repère d'arrivée");
      // Une piste = un problème : on multiplie seulement les portes posées dessus.
      const lanes = strips.map((s) => ({ s, options: reachableRatios(gates.filter((g) => g.y + g.h === s.y && g.x >= s.x && g.x < s.x + s.w)) }));
      for (const m of marks) {
        const target = ratioValue(m.ratio), good = lanes.reduce((n, l) => n + l.options.filter((o) => same(o, target)).length, 0), all = lanes.reduce((n, l) => n + l.options.length, 0);
        bad(good > 0, `aucun choix de portes ne donne ${ratioLabel(m.ratio)}`);
        bad(good <= all / 2, `${good} choix de portes sur ${all} donnent ${ratioLabel(m.ratio)} : trop facile au hasard`);
      }
      const top = Math.max(...lanes.flatMap((l) => l.options.map((o) => o.num / o.den)));
      bad(top * physics.launch_strip.speed <= physics.launch_strip.max_speed, `l'élan ×${top.toFixed(2)} dépasse la vitesse maximale : le vol ne serait plus proportionnel`);
    }

    // « ×2 » ne peut pas vouloir dire « multiple de 2 » et « multiplie par 2 » dans la même salle.
    if (of(room, "charge-orb").length || gates.length) {
      const shown = [...timed.map((e) => ({ id: e.id, when: e.when })), ...of(room, "door").flatMap((d) => (d.opens.type === "charge" ? [{ id: d.id, when: d.opens.when }] : [])), ...berries.flatMap((b) => (b.room === room.id && b.condition ? [{ id: b.id, when: b.condition.when }] : []))];
      for (const s of shown) bad(s.when.type !== "multiple", `« ${s.id} » s'affiche ${predicateLabel(s.when)}, comme une multiplication : écrire la condition avec un reste nul`);
    }

    // Charge
    const orbs = of(room, "charge-orb"), locks = of(room, "door").flatMap((d) => (d.opens.type === "charge" ? [{ id: d.id, when: d.opens.when }] : []));
    if (orbs.length || locks.length) {
      if (room.charge_start === null) { bad(false, "cristaux ou porte à nombre sans nombre de départ"); return; }
      bad(locks.length > 0, "des cristaux, mais aucune porte ne lit le nombre");
      const values = reachableCharges(room.charge_start, orbs), total = [...values.values()].reduce((a, b) => a + b, 0);
      for (const l of locks) {
        const good = [...values].filter(([n]) => holds(l.when, n)).reduce((a, [, k]) => a + k, 0);
        bad(!holds(l.when, room.charge_start), `la porte « ${l.id} » est déjà ouverte au départ`);
        bad(good > 0, `aucun ordre de cristaux n'ouvre la porte « ${l.id} » (${predicateLabel(l.when)})`);
        bad(good <= total / 2, `la porte « ${l.id} » s'ouvre dans ${Math.round((100 * good) / total)} % des cas : trop facile au hasard`);
      }
      bad([...values.keys()].every((n) => Math.abs(n) <= 9999), "un nombre porté dépasse quatre chiffres : illisible en plein vol", "warning");
    } else bad(room.charge_start === null, "nombre de départ annoncé, mais rien ne s'en sert");
    if (of(room, "door").some((d) => d.opens.type === "shards")) bad(shards.length > 0, "porte à éclats sans éclat");
  }

  // ── 5. Collectibles ──
  const CF = "collectibles.json";
  unique(CF, "identifiant", berries.map((b) => b.id));
  unique(CF, "nom", berries.map((b) => b.name));
  unique(CF, "nombre remarquable", berries.map((b) => b.treasure.number));
  unique(CF, "salle", berries.map((b) => b.room));
  for (const b of berries) checkBerry(b);

  function checkBerry(b: Collectible): void {
    const bad = (ok: boolean, message: string, level: Issue["level"] = "error") => check(ok, CF, b.id, message, level), at = rooms.get(b.room);
    if (!bad(!!at, `la salle « ${b.room} » n'existe pas`)) return;
    const { room, chapter } = at!;
    if (!bad(b.x > 0 && b.y > 0 && b.x < COLS && b.y < ROWS, "hors de la salle")) return;
    bad(cell(room, b.x, b.y) === ".", "posé dans la roche ou dans des pics");
    bad((b.kind === "cristal") === (b.condition !== null), "un cristal a une condition, une fraise n'en a pas");
    if (b.kind === "fraise-ailee") bad(room.dashes > 0, "fraise ailée dans une salle sans dash : elle ne s'envolerait jamais");
    for (const v of room.variants) {
      const live = applyVariant(room, v), when: Predicate | undefined = b.condition?.when;
      if (b.condition?.on === "count") {
        if (!bad(live.pulse !== null, "condition sur le battement dans une salle sans compteur")) break;
        const on = Array.from({ length: live.pulse!.cycle }, (_, i) => i + 1).filter((n) => holds(when!, n)).length;
        bad(on > 0 && on < live.pulse!.cycle, `tirage ${v.id} : ${predicateLabel(when!)} n'est jamais vrai, ou l'est toujours`);
      }
      if (b.condition?.on === "charge") {
        if (!bad(live.charge_start !== null, "condition sur le nombre porté dans une salle qui n'en donne pas")) break;
        bad([...reachableCharges(live.charge_start!, of(live, "charge-orb")).keys()].some((n) => holds(when!, n)), `tirage ${v.id} : aucun cristal ne donne un nombre qui convient`);
      }
    }
    const r = robot?.collectibles[b.id];
    if (!bad(!!r, "jamais cueilli par le robot : lancer « npm run robot »")) return;
    if (!bad(r!.print === berryPrint(b, roomPrint(room, physics)), "a changé depuis le passage du robot : relancer « npm run robot »")) return;
    const missed = r!.variants.filter((v) => v.frames === null).map((v) => v.id);
    bad(missed.length < r!.variants.length, "le robot ne l'a rapporté avec aucun tirage");
    for (const m of r!.variants) if (m.frames !== null) {
      const v = room.variants.find((x) => x.id === m.id), s = v && climbAgain(buildVariant(room, v, plainRules(content.physics), b), m.keys ?? "");
      bad(!!s?.out && s.berry === "held" && s.t === m.frames, `tirage ${m.id} : les touches du robot ne la rapportent plus, relancer « npm run robot »`);
    }
    if (missed.length < r!.variants.length) bad(!missed.length, `le robot ne l'a pas rapporté avec le(s) tirage(s) ${missed.join(", ")}`, "warning");
  }

  // ── 6. Carnet ──
  unique("mechanics.json", "mécanique", mechanicsFile.mechanics.map((m) => m.id));
  for (const m of MECHANICS) check(mechanicsFile.mechanics.some((x) => x.id === m), "mechanics.json", m, "aucune page dans le carnet");

  // ── 7. Succès : chacun doit être possible avec ce contenu ──
  const AF = "achievements.json";
  unique(AF, "identifiant", achievements.map((a) => a.id));
  unique(AF, "nom", achievements.map((a) => a.name));
  unique(AF, "condition", achievements.map((a) => JSON.stringify(a.condition)));
  const face = (chapter: string, id: string) => content.chapters.find((c) => c.id === chapter)?.faces.find((f) => f.id === id);
  for (const a of achievements) {
    const c = a.condition, bad = (ok: boolean, message: string) => check(ok, AF, a.id, message);
    if ("chapter" in c) {
      const f = face(c.chapter, c.face);
      if (!bad(!!f, `la face ${c.chapter}/${c.face} n'existe pas`)) continue;
      const sums = f!.rooms.map((r) => robot?.rooms[r.id]?.variants ?? []);
      if (c.type === "face-under-time") { const need = sums.reduce((s, v) => s + Math.max(0, ...v.map((x) => x.frames ?? 0)), 0) / physics.fps; bad(c.seconds >= need * 1.2, `${c.seconds} s demandées, le robot met déjà ${need.toFixed(0)} s`); }
      if (c.type === "face-under-dashes") { const need = sums.reduce((s, v) => s + Math.max(0, ...v.map((x) => x.dashes)), 0); bad(c.max_dashes >= need, `${c.max_dashes} dashs permis, le robot en utilise ${need}`); bad(f!.rooms.some((r) => r.dashes > 0), "aucune salle de cette face ne donne de dash"); }
      bad(c.type === "face-cleared" || !a.allowed_with_assist, "un exploit chronométré ou compté ne doit pas s'obtenir avec les aides");
    }
    switch (c.type) {
      case "rooms-cleared": bad(c.count <= rooms.size, `il n'y a que ${rooms.size} salles`); break;
      case "faces-cleared": bad(c.count <= content.chapters.length, `il n'y a que ${content.chapters.length} faces ${c.face}`); break;
      case "room-without-dash": {
        const r = rooms.get(c.room)?.room;
        if (bad(!!r, `la salle « ${c.room} » n'existe pas`)) { bad(r!.dashes > 0, "cette salle ne donne pas de dash : le succès serait automatique"); bad(robot?.rooms[r!.id]?.no_dash === true, "le robot n'a pas franchi cette salle sans dash avec tous ses tirages"); }
        break;
      }
      case "medals": bad(c.count <= rooms.size, `il n'y a que ${rooms.size} salles`); bad(!a.allowed_with_assist, "les médailles se gagnent sans aide"); break;
      case "collectibles": { const n = berries.filter((b) => c.kind === "any" || b.kind === c.kind).length; bad(c.count <= n, `il n'y en a que ${n}`); break; }
      case "collectible": bad(berries.some((b) => b.id === c.id), `« ${c.id} » n'existe pas`); break;
      case "mechanic-streak": { const n = [...rooms.values()].filter((r) => r.room.mechanics.includes(c.mechanic)).length; bad(c.count <= n, `il n'y a que ${n} salles avec cette mécanique`); break; }
      case "all-variants": { const n = [...rooms.values()].filter((r) => r.room.variants.length > 1).length; bad(c.rooms <= n, `il n'y a que ${n} salles à plusieurs tirages`); break; }
    }
  }

  // ── 8. Son ──
  const SF = "audio.json", sfx = new Set(audio.sfx.map((s) => s.id));
  unique(SF, "bruitage", audio.sfx.map((s) => s.id));
  unique(SF, "morceau", audio.tracks.map((t) => t.id));
  for (const c of CUES) { const id = audio.cues[c]; check(id === null || sfx.has(id), SF, c, `bruitage « ${id} » absent`); }
  for (const a of AMBIENCES) check(audio.ambiences.filter((x) => x.id === a).length === 1, SF, a, "il faut une ambiance, et une seule");
  for (const a of audio.ambiences) for (const g of a.grains) check(sfx.has(g.sfx) && g.every_min <= g.every_max && g.rate_min <= g.rate_max, SF, a.id, `son isolé « ${g.sfx} » absent ou intervalle à l'envers`);
  const used = new Set([...Object.values(audio.cues), ...audio.ambiences.flatMap((a) => a.grains.map((g) => g.sfx))]);
  for (const id of sfx) check(used.has(id), SF, id, "bruitage jamais joué", "warning");
  for (const [id, score] of [["menu", audio.menu] as const, ...content.chapters.map((c) => [c.id, c.audio] as const)]) {
    const t = audio.tracks.find((x) => x.id === id);
    if (!check(!!t, SF, id, "aucun morceau pour ce chapitre")) continue;
    check(new Set(score.layers).size === score.layers.length, SF, id, "couche citée deux fois");
    check(score.layers.includes("bass") && score.layers.includes("drums"), SF, id, "sans basse ni batterie, la musique endort");
    for (const l of score.layers) {
      if (l === "drums") continue;
      const v = t!.voices[l];
      if (!check(!!v, SF, `${id}/${l}`, "couche annoncée, mais aucune note écrite") || !check(!!audio.instruments[v!.instrument], SF, `${id}/${l}`, `instrument « ${v!.instrument} » absent`)) continue;
      const notes = v!.bars.flatMap((b) => b.split(" ").filter((x) => x !== "." && x !== "-").flatMap((x) => x.split("+").map(Number)));
      check(notes.length > 0 && !v!.bars.some((b) => b.startsWith("-")), SF, `${id}/${l}`, "mesure vide, ou qui commence par une tenue");
      const hz = t!.progression.flatMap((p) => notes.flatMap((n) => [0, t!.face_b.transpose].map((s) => midiHz(score.root_midi + s + 12 * v!.octave + degree(score.scale, p + n)))));
      check(Math.min(...hz) >= 40 && Math.max(...hz) <= 5000, SF, `${id}/${l}`, `notes de ${Math.min(...hz).toFixed(0)} à ${Math.max(...hz).toFixed(0)} Hz : inaudible ou strident`);
    }
  }

  return { ok: !issues.some((i) => i.level === "error"), issues, content, robot, checks };
}
