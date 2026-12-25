// Lecture et contrôle des données : le même code sert au jeu, au robot et aux tests.
import { Physics, Section, Zone } from "../schemas/world.ts";
import { Story } from "../schemas/story.ts";
import { AudioFile } from "../schemas/audio.ts";
import { z } from "zod";
import { Id } from "../schemas/common.ts";
import { needed } from "./world.ts";
import { Score } from "../schemas/audio.ts";

export type Raw = { physics: unknown; sections: unknown[]; zones: unknown; story: unknown; audio: unknown; music: unknown };
export const Music = z.record(Id, z.strictObject({ track: Id, score: Score, face: z.enum(["a", "b"]) }));
export type Content = { physics: Physics; sections: Section[]; zones: Zone[]; story: Story; audio: AudioFile; music: z.infer<typeof Music> };

export function readContent(raw: Raw): { content: Content | null; problems: string[] } {
  const problems: string[] = [];
  const read = <T,>(schema: z.ZodType<T>, v: unknown, where: string): T | null => { const r = schema.safeParse(v); if (r.success) return r.data; for (const i of r.error.issues) problems.push(`${where} ${i.path.join(".")} : ${i.message}`); return null; };
  const physics = read(Physics, raw.physics, "physics.json"), zones = read(z.array(Zone), raw.zones, "zones.json"), story = read(Story, raw.story, "histoire.json"), audio = read(AudioFile, raw.audio, "audio.json"), music = read(Music, raw.music, "musique.json");
  const sections = raw.sections.map((s, i) => read(Section, s, `section ${i + 1}`));
  if (!physics || !zones || !story || !audio || !music || sections.some((s) => !s)) return { content: null, problems };
  const list = sections as Section[], ids = new Set<string>(), scenes = new Set<string>(), uses = (name: string, set: Record<string, unknown>, what: string, where: string) => { if (!(name in set)) problems.push(`${where} : ${what} « ${name} » absent`); };
  const once = (id: string) => { if (ids.has(id)) problems.push(`identifiant « ${id} » en double`); ids.add(id); };
  let rope = 6;
  for (const s of list) {
    once(s.id);
    if (!zones.some((z) => z.id === s.zone)) problems.push(`${s.id} : zone « ${s.zone} » absente`);
    uses(s.zone, music, "musique", s.id);
    if (s.sol[0]![0] !== 0) problems.push(`${s.id} : le sol doit commencer à la colonne 0`);
    s.sol.forEach((q, i) => { if (i && q[0] <= s.sol[i - 1]![0]) problems.push(`${s.id} : paliers du sol dans le désordre (colonne ${q[0]})`); });
    if (s.sol[0]![2] || s.sol.at(-1)![2]) problems.push(`${s.id} : un morceau commence et finit sur un sol sûr`);
    const inside = (x: number, what: string) => { if (x < 0 || x >= s.largeur) problems.push(`${s.id} : ${what} hors du morceau (colonne ${x})`); };
    s.feux.forEach((x, i) => { inside(x, "feu"); once(`${s.id}-${i}`); });
    // Les scènes et les anneaux, dans l'ordre du chemin : la corde ne doit jamais promettre plus que ce que Milo porte.
    const along = [...s.scenes.map((q) => ({ x: q.x, scene: q.scene, ring: null })), ...s.anneaux.map((q) => ({ x: q.x, scene: null, ring: q }))].sort((a, b) => a.x - b.x);
    for (const q of along) {
      inside(q.x, q.scene ?? "anneau");
      if (q.scene) {
        uses(q.scene, story.scenes, "scène", s.id); if (scenes.has(q.scene)) problems.push(`scène « ${q.scene} » jouée deux fois`); scenes.add(q.scene);
        for (const e of story.scenes[q.scene] ?? []) if ("corde" in e) rope = e.corde; else if ("lettre" in e) uses(e.lettre, story.lettres, "lettre", q.scene); else if ("choix" in e) uses(e.choix, story.choix, "choix", q.scene);
      }
      const r = q.ring; if (!r) continue;
      once(r.id); uses(r.id, story.anneaux, "textes de l'anneau", s.id);
      if (r.corde !== rope) problems.push(`${r.id} : corde de ${r.corde} m, alors que Milo en a ${rope}`);
      const ground = (x: number) => s.sol.findLast((g) => g[0] <= x)![1];
      if (ground(r.trou[0] - 1) !== ground(r.x) || ground(r.trou[1]) !== ground(r.x)) problems.push(`${r.id} : les deux bords du trou doivent être à la hauteur de la pierre`);
      if (r.trou[0] !== r.x + 3) problems.push(`${r.id} : le trou commence trois colonnes après la pierre`);
      if (r.genre === "longueur") for (const [a, b] of r.mesures) { if (needed({ dx: a, dy: b }) > r.corde) problems.push(`${r.id} : ${a} et ${b} demandent plus de ${r.corde} m`); if (r.x + 1 + 2 * a >= r.trou[1]) problems.push(`${r.id} : anneau hors du trou`); }
      else for (const e of r.essais) { const ok = e.filter(([a, b]) => needed({ dx: a, dy: b }) <= r.corde).length; if (ok !== 1) problems.push(`${r.id} : ${ok} anneaux à portée dans ${JSON.stringify(e)}, il en faut exactement un`); }
    }
  }
  for (const k of Object.keys(story.scenes)) if (!scenes.has(k)) problems.push(`scène « ${k} » jamais jouée`);
  for (const [k, l] of Object.entries(story.lettres)) for (const p of l.carnet) uses(p, story.carnet, "page du carnet", k);
  for (const k of Object.keys(music)) if (!audio.tracks.some((t) => t.id === music[k]!.track)) problems.push(`musique « ${k} » : morceau absent`);
  return { content: problems.length ? null : { physics, sections: list, zones, story, audio, music }, problems };
}
