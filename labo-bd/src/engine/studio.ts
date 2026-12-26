// L'atelier libre : fabriquer une scène sans but ni note, puis en faire une planche. Rien ici ne parle au navigateur.
import type { Content } from "../content/types.ts";
import { Creation, HERO_COSTUMES, knownAt, type Photo, type PhotoActor, type PlayScene, type Scene, type StageActor } from "../schemas/index.ts";
import { problems } from "./blocks/edit.ts";
import type { Profile } from "./profile.ts";
import type { SceneView } from "./sandbox/events.ts";

/** Tous ceux qui peuvent entrer en scène. `hero` est le héros choisi ; les autres héros jouent aussi. */
export function troupe(c: Content, heroId: string): { sprite: string; name: string; costumes: string[]; person: boolean }[] {
  return [{ sprite: "hero", name: c.casting.heroes.find((h) => h.id === heroId)!.name, costumes: ["héros", ...HERO_COSTUMES.filter((k) => k !== "héros")], person: true },
    ...c.casting.heroes.filter((h) => h.id !== heroId).map((h) => ({ sprite: h.id, name: h.name, costumes: ["héros", ...HERO_COSTUMES.filter((k) => k !== "héros")], person: true })),
    ...c.casting.cast.map((m) => ({ sprite: m.id, name: m.name, costumes: m.id === "croquis" ? ["allumé", ...m.costumes.map((k) => k.id).filter((k) => k !== "allumé")] : m.costumes.map((k) => k.id), person: true })),
    ...c.studio.props.map((id) => { const p = c.rules.props.find((x) => x.id === id)!; return { sprite: id, name: p.name, costumes: [...p.costumes], person: false }; })];
}
export function newCreation(c: Content, p: Profile, heroId: string): Creation {
  const { start, places } = c.studio, all = troupe(c, heroId), used = new Set(p.creations.map((x) => x.id)); let n = 1; while (used.has(`planche-${n}`)) n++;
  const done = c.arcs.filter((a) => a.scenes.some((s) => p.scenes[s.id]?.done)).at(-1)?.level ?? "5e";
  return { id: `planche-${n}`, title: "", backdrop: start.backdrop, level: done, layout: 0, ast: structuredClone(start.script), photos: [], actors: ["hero", start.partner].map((sprite, i) => ({ sprite, ...places[i]!, costume: all.find((x) => x.sprite === sprite)!.costumes[0]! })) };
}
/** La création habillée comme une scène, pour le bac à sable et l'atelier de blocs. */
export function studioScene(c: Content, x: Creation, heroId: string): Scene {
  const s = c.studio, all = troupe(c, heroId), actors: StageActor[] = x.actors.map((a) => { const t = all.find((q) => q.sprite === a.sprite)!; return { id: a.sprite, name: a.sprite === "hero" ? "{hero}" : t.name, sprite: a.sprite, x: a.x, y: a.y, direction: a.direction, costume: a.costume, costumes: t.costumes, visible: true, editable: true }; });
  const scene: PlayScene = { id: x.id, stage: { backdrop: x.backdrop, view: s.view, actors, zones: [], variables: s.variables, lists: s.lists, messages: s.messages, reactions: [] }, available_blocks: s.blocks, starter_ast: { scripts: [] }, validation_rules: { time_limit: s.time_limit, cases: [{ id: "libre", label: "Libre", setup: {}, goals: [] }], structure: [] }, verdicts: {}, comic_panels: [] } as unknown as PlayScene;
  return { ...scene, title: x.title || s.untitled, par_block_count: 0, new_words: [], gags: [], sabotages: [] } as unknown as Scene;
}
/** Les blocs montrés : ceux de la classe choisie et des classes d'avant, plus ceux que le script utilise déjà. */
export function studioBlocks(c: Content, x: Creation): string[] { const used = JSON.stringify(x.ast); return c.studio.blocks.filter((op) => { const b = c.palette.blocks.find((q) => q.op === op); return b && (knownAt(b.level, x.level) || used.includes(`"op":"${op}"`)); }); }

export function addActor(c: Content, x: Creation, sprite: string, heroId: string): Creation {
  const t = troupe(c, heroId).find((q) => q.sprite === sprite); if (!t || x.actors.length >= c.studio.max_actors || x.actors.some((a) => a.sprite === sprite)) return x;
  const free = c.studio.places.find((p) => !x.actors.some((a) => Math.hypot(a.x - p.x, a.y - p.y) < 50)) ?? c.studio.places[0]!;
  return { ...x, actors: [...x.actors, { sprite, ...free, costume: t.costumes[0]! }] };
}
/** Fait sortir quelqu'un, avec ses scripts. Il reste toujours une personne en scène. */
export function removeActor(x: Creation, sprite: string): Creation {
  if (x.actors.length < 2 || !x.actors.some((a) => a.sprite === sprite)) return x;
  const cut = (v: unknown): unknown => (Array.isArray(v) ? v.map(cut) : v && typeof v === "object" ? ((v as { op?: string }).op === "touching" && JSON.stringify(v).includes(`"${sprite}"`) ? null : Object.fromEntries(Object.entries(v).map(([k, y]) => [k, cut(y)]))) : v);
  return { ...x, actors: x.actors.filter((a) => a.sprite !== sprite), ast: { scripts: cut(x.ast.scripts.filter((s) => s.actor !== sprite)) as Creation["ast"]["scripts"] } };
}
export const setActor = (x: Creation, sprite: string, o: Partial<Creation["actors"][number]>): Creation => ({ ...x, actors: x.actors.map((a) => (a.sprite === sprite ? { ...a, ...o } : a)) });

// ── Photos ─────────────────────────────────────────────────────────────────────
/** L'attitude d'une photo, d'après ce que le personnage fait dans la scène. `has` dit quelles attitudes sont dessinées. */
export function photoPose(moving: boolean, talking: boolean, has: (pose: string) => boolean): string { return moving && has("court") ? "court" : talking && has("parle") ? "parle" : "neutre"; }
export function takePhoto(c: Content, x: Creation, actors: PhotoActor[]): Creation { return x.photos.length >= c.studio.max_photos ? x : { ...x, photos: [...x.photos, { backdrop: x.backdrop, actors, framing: "large", caption: "", word: null }] }; }
export const setPhoto = (x: Creation, i: number, o: Partial<Photo>): Creation => ({ ...x, photos: x.photos.map((p, k) => (k === i ? { ...p, ...o } : p)) });
export const setPhotoActor = (x: Creation, i: number, k: number, o: Partial<PhotoActor>): Creation => setPhoto(x, i, { actors: x.photos[i]!.actors.map((a, q) => (q === k ? { ...a, ...o } : a)) });
export const dropPhoto = (x: Creation, i: number): Creation => ({ ...x, photos: x.photos.filter((_, k) => k !== i) });
export function movePhoto(x: Creation, i: number, to: number): Creation { if (to < 0 || to >= x.photos.length) return x; const list = [...x.photos], [p] = list.splice(i, 1); list.splice(to, 0, p!); return { ...x, photos: list }; }
export type Seen = SceneView;

// ── Dans la partie ─────────────────────────────────────────────────────────────
export const saveCreation = (p: Profile, x: Creation): Profile => ({ ...p, creations: p.creations.some((q) => q.id === x.id) ? p.creations.map((q) => (q.id === x.id ? x : q)) : [...p.creations, x] });
export const dropCreation = (p: Profile, id: string): Profile => ({ ...p, creations: p.creations.filter((x) => x.id !== id) });
/** Relit les créations. Celle dont un morceau a disparu du jeu garde ses photos ; un script devenu impossible repart à blanc. */
export function readCreations(c: Content, data: unknown, heroId: string): Creation[] {
  if (!Array.isArray(data)) return []; const known = new Map(troupe(c, heroId).map((t) => [t.sprite, t])), place = (id: string) => c.rules.backdrops.some((b) => b.id === id);
  return data.slice(0, c.studio.max_creations).flatMap((d) => {
    const r = Creation.safeParse(d); if (!r.success) return []; const x = r.data;
    const actors = x.actors.filter((a) => known.has(a.sprite)).map((a) => (known.get(a.sprite)!.costumes.includes(a.costume) ? a : { ...a, costume: known.get(a.sprite)!.costumes[0]! }));
    const back = { ...x, backdrop: place(x.backdrop) ? x.backdrop : c.studio.start.backdrop, actors: actors.length ? actors : newCreation(c, { creations: [], scenes: {} } as unknown as Profile, heroId).actors, photos: x.photos.filter((p) => place(p.backdrop)) };
    return [problems({ scene: studioScene(c, back, heroId), palette: c.palette }, back.ast).length ? { ...back, ast: { scripts: [] } } : back];
  });
}
