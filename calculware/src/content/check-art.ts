// Vérifie que chaque dessin cité par les données existe, ainsi que chaque humeur des personnages.
// Lit seulement des listes de noms : utilisable par la construction et par les tests.

import type { Content } from "./types.ts";

/** Humeurs que l'interface demande aux personnages. */
export const MOODS = ["calme", "joie", "rate", "defi", "triomphe", "malice"] as const;
export type Mood = (typeof MOODS)[number];

export function missingArt(c: Content, drawings: string[], cast: Record<string, string[]>): string[] {
  const have = new Set(drawings), out: string[] = [];
  const need = (art: string, where: string) => { if (!have.has(art)) out.push(`${where} : dessin « ${art} » absent`); };
  for (const x of c.collectibles) need(x.visual_preset.drawing, x.id);
  for (const [id, s] of Object.entries(c.scenes.characters)) for (const a of [...s.props, ...s.companions].map((p) => p.art).concat(s.booth, s.house_rule)) need(a, id);
  for (const [id, p] of Object.entries(c.scenes.places)) for (const { art } of [...p.far, ...p.near, ...p.air]) need(art, `lieu ${id}`);
  for (const [id, s] of Object.entries(c.scenes.microgames)) for (const v of ["tool", "card", "machine", "figure_art", "left_art", "right_art", "item", "basket", "creature", "hopper", "goal", "vessel", "burst", "car"].flatMap((k) => (s as Record<string, unknown>)[k])) { if (typeof v === "string") need(v, id); }
  for (const [id, a] of [...Object.entries(c.scenes.menu), ...Object.entries(c.scenes.modifiers), ...Object.entries(c.scenes.pranks), ...Object.entries(c.scenes.difficulties), ...Object.entries(c.scenes.medals), ...Object.entries(c.scenes.carriers), ...Object.entries(c.scenes.crowns)]) need(a, id);
  for (const a of c.avatars) if (a.picture.type === "drawing") need(a.picture.art, `avatar ${a.id}`);
  for (const a of c.scenes.stamps.arts) need(a, "tampons");
  for (const a of c.texts.ads) need(a.art, "fausses publicités");
  for (const t of c.texts.tutorial) {
    for (const a of t.art) need(a, "tutoriel");
    if (!(MOODS as readonly string[]).includes(t.mood)) out.push(`tutoriel : humeur inconnue « ${t.mood} »`);
  }
  for (const ch of c.characters) for (const layer of ["corps", "tete", ...MOODS.map((m) => `visage-${m}`)]) if (!cast[ch.id]?.includes(layer)) out.push(`${ch.id} : image « ${layer} » absente`);
  return out;
}
