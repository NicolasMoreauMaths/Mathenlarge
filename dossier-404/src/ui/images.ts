// Les images du jeu, chargées seulement quand une enquête en a besoin.
import type { Plan } from "../schemas/case.ts";
import { content } from "./app.ts";

const known = new Map<string, HTMLImageElement>();
const url = (name: string) => `images/${name}.webp`;
function load(name: string): Promise<unknown> {
  const old = known.get(name), img = old ?? new Image();
  if (!old) { known.set(name, img); img.src = url(name); }
  return img.decode().catch(() => known.delete(name)); // une image absente n'empêche pas de jouer : elle sera redemandée plus tard
}
/** null tant que l'image n'est pas prête */
export const image = (name: string): HTMLImageElement | null => { const i = known.get(name); return i?.complete && i.naturalWidth ? i : null; };
export const objectImage = (o: { kind: string; w: number; h: number }) => `objets/${o.kind}-${o.w}x${o.h}`;
export const figureImage = (figure = content.sprites.player) => `personnages/${figure}`;
/** Un souvenir du bureau, recadré au plus près */
export const souvenirUrl = (o: { kind: string; w: number; h: number }) => url(`vignettes/${o.kind}-${o.w}x${o.h}`);
export const textureUrl = (name: string) => url(`textures/${name}`);
export const portraitUrl = (figure: string, mood: "calm" | "uneasy" | "caught") => url(`personnages/${figure}-${mood}`);

/** Tout ce que montre un plan ; onstep donne la part déjà chargée */
export async function loadPlan(c: Plan, onstep: (share: number) => void): Promise<void> {
  const { water, sill, door, window: pane, sconce } = content.sprites.fixtures;
  const names = new Set([`textures/${water}`, `textures/${sill}`, ...[door, pane, sconce].map((kind) => objectImage({ kind, w: 1, h: 1 })), ...c.rooms.flatMap((r) => [`textures/${r.look.floor}`, `textures/${r.look.wall}`, `textures/${r.look.edge ?? water}`, ...[...r.objects, ...r.decor].map(objectImage)]), figureImage(), ...c.suspects.map((s) => figureImage(s.figure))]);
  for (const s of c.suspects) void load(`personnages/${s.figure}-calm`);
  let done = 0;
  await Promise.all([...names].map((n) => load(n).then(() => onstep(++done / names.size))));
}
export const spot = (o: { kind: string; w: number; h: number }) => content.sprites.objects[o.kind]?.[`${o.w}x${o.h}`];
