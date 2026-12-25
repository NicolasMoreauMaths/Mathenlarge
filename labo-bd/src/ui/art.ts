// Les images et leurs mesures. Aucun dessin n'est fait ici : tout vient du dossier images/.
import { baseScene } from "../engine/challenges.ts";
import meta from "virtual:images";
import { castKey, slug, type TOOLS } from "../content/look.ts";

const PPM = 350, STAGE_PPM = 220;
export const image = (path: string): string => `images/${path}`;
export const place = (id: string): string => image(`lieux/${id}.webp`);
export const tool = (id: (typeof TOOLS)[number]): string => image(`outils/${id}.webp`);
export const ui = (id: string): string => image(`ui/${id}.webp`);
/** Personnage en mètres : taille, pieds et bouche mesurés depuis le coin haut gauche de l'image. */
export interface Figure { src: string; w: number; h: number; fx: number; fy: number; mx: number; my: number }
const figure = (m: number[] | undefined, src: string, ppm: number): Figure => { const [w, h, fx, fy, mx, my] = (m ?? [1, 1, 0, 1, 0, 0]).map((x) => x / ppm) as [number, number, number, number, number, number]; return { src, w, h, fx, fy, mx, my }; };
export function castFigure(who: string, costume: string, pose: string): Figure { const k = castKey(who, costume, pose); return figure(meta.cast[k], image(`persos/${k.replaceAll("/", "-")}.webp`), PPM); }
export function stageFigure(who: string, costume: string, pose: string): Figure { const k = castKey(who, costume, pose); return figure(meta.stage[k], image(`scene/${k.replaceAll("/", "-")}.webp`), STAGE_PPM); }
/** Un objet et son cadre, dans l'unité de la scène (pas). */
export interface Sprite { src: string; x: number; y: number; w: number; h: number }
const sprite = (m: number[] | undefined, src: string): Sprite => { const [x, y, w, h] = m ?? [0, 0, 0, 0]; return { src, x: x!, y: y!, w: w!, h: h! }; };
export const zoneSprite = (scene: string, zone: string, state: "on" | "off"): Sprite => sprite(meta.zones[`${baseScene(scene)}/${zone}/${state}`], image(`zones/${baseScene(scene)}-${zone}-${state}.webp`));
export const propSprite = (id: string, costume: string): Sprite => sprite(meta.props[`${id}/${slug(costume)}`], image(`zones/${id}-${slug(costume)}.webp`));
/** Indice : cadre en seizièmes de la largeur du décor. */
export const clueSprite = (scene: string, id: string): Sprite => sprite(meta.clues[`${scene}/${id}`], image(`indices/${scene}-${id}.webp`));
export const support = (kind: string): string => ui(`support-${slug(kind)}`);
export const logoRatio = meta.logo[0]! / meta.logo[1]!;

const asked = new Map<string, Promise<void>>();
/** Charge des images à l'avance ; n'attend jamais plus de `limit` ms, pour ne pas bloquer le jeu sur une connexion lente. */
export function preload(paths: readonly string[], limit = 4000): Promise<unknown> {
  const all = Promise.all([...new Set(paths)].map((p) => { let x = asked.get(p); if (!x) { const i = new Image(); i.src = p; x = i.decode().catch(() => {}); asked.set(p, x); } return x; }));
  return Promise.race([all, new Promise((r) => setTimeout(r, limit))]);
}
