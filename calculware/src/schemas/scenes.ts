import { z } from "zod";
import { Color, Id, MECHANICS, Text, byDevice } from "./common.ts";

/** Nom d'un dessin de src/assets/objets (sans « .svg »). */
const Art = Id;
export const MOTIONS = ["none", "bob", "sway", "drift", "spin", "unspin", "turn", "rise", "cross", "blink", "burst", "march", "beat"] as const;

/** Objet posé dans un décor : position et taille en % de la scène. */
export const Prop = z.strictObject({
  art: Art, x: z.number().min(-20).max(120), y: z.number().min(-20).max(120), size: z.number().positive().max(100),
  rot: z.number().min(-180).max(180).default(0), motion: z.enum(MOTIONS).default("none"),
});
export type Prop = z.infer<typeof Prop>;

export const PATTERNS = ["rays", "waves", "dots", "checks", "stripes", "steps", "wallpaper"] as const;
export const CharacterScene = z.strictObject({
  pattern: z.enum(PATTERNS),
  /** Objets du décor, derrière le jeu. */
  props: z.array(Prop).min(2),
  /** Objets portés par le personnage, placés sur son portrait. */
  companions: z.array(Prop),
  /** Dessins de sa cabane de foire. */
  booth: z.array(Art).length(3),
  /** Dessin de sa règle de la maison. */
  house_rule: Art,
});
export type CharacterScene = z.infer<typeof CharacterScene>;

/** Objet posé au sol d'un lieu : `y` est la hauteur au-dessus du sol, en vmin (négative : plus près de nous). */
const Standing = Prop.extend({ y: z.number().min(-20).max(60) });

export const PLACES = ["title", "entry", "fair", "alley", "training", "free", "capsules", "museum", "jukebox", "settings", "daily"] as const;
/** Le lieu dessiné derrière un menu. */
export const Place = z.strictObject({
  pattern: z.enum(PATTERNS), main: Color,
  /** Collines au loin, ton sur ton. */
  hills: Color.nullable(),
  ground: z.strictObject({ kind: z.enum(["grass", "path", "boards", "tiles"]), color: Color, height: z.number().min(5).max(40) }).nullable(),
  garland: z.enum(["flags", "bulbs", "lanterns", "none"]),
  /** Des visiteurs au premier plan. */
  crowd: z.boolean(),
  far: z.array(Standing), near: z.array(Standing), air: z.array(Prop),
});
export type Place = z.infer<typeof Place>;

/** Habillage d'un micro-jeu, selon son geste. */
export const Skin = z.discriminatedUnion("mechanic_type", [
  z.strictObject({ mechanic_type: z.literal("cut_bar"), material: z.enum(["bread", "cake", "glass"]), tool: Art, left: Color, right: Color }),
  z.strictObject({ mechanic_type: z.literal("slider_match"), form: z.enum(["glass", "bowl", "thermometer", "scale"]), tool: Art, fill: Color,
    /** Objets dessinés dans la figure « chest », un par sorte. */
    figure_art: z.array(Art).length(3).optional() }),
  z.strictObject({ mechanic_type: z.literal("angle_dial"), form: z.enum(["protractor", "disc", "pie", "clock"]), tool: Art, fill: Color }),
  /** card null : on touche directement la figure (carte, bâtons). */
  z.strictObject({ mechanic_type: z.literal("click_target"), card: Art.nullable(), tint: Color }),
  z.strictObject({ mechanic_type: z.literal("drag_sort"), card: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("keypad_fast"), machine: Art, tint: Color }),
  /** left_art, right_art : ce qui attend de chaque côté. */
  z.strictObject({ mechanic_type: z.literal("swipe"), card: Art, left_art: Art, right_art: Art, tint: Color }),
  /** drum : ce sur quoi les objets rebondissent, au milieu. */
  z.strictObject({ mechanic_type: z.literal("catch"), item: Art, basket: Art, drum: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("whack"), creature: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("stop"), card: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("hop"), hopper: Art, goal: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("link"), left_art: Art, right_art: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("fill_up"), card: Art, vessel: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("tap_count"), machine: Art, burst: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("paint"), tool: Art, blank: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("place_point"), tool: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("pop_order"), burst: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("hold_fill"), machine: Art, fill: Color }),
  z.strictObject({ mechanic_type: z.literal("slice"), item: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("drive"), car: Art, road: Color, tint: Color }),
  /** ammo : ce qu'on lance ; target : ce qu'on vise ; ground : la couleur du sol.
   *  layout : posées sur des étagères, sur des rails qui vont et viennent, pendues à une corde, ou portées par un ballon. */
  z.strictObject({ mechanic_type: z.literal("sling"), layout: z.enum(["shelves", "rails", "ropes", "balloons"]), tool: Art, ammo: Art, target: Art, ground: Color, tint: Color }),
  /** ball : ce qui roule ; bumper : ce qui la fait rebondir. */
  z.strictObject({ mechanic_type: z.literal("roll"), ball: Art, bumper: Art, board: Color, tint: Color }),
  /** shape : caisse, objet plat, ou boule. base : ce qui porte la pile ; null : une palette. */
  z.strictObject({ mechanic_type: z.literal("stack"), shape: z.enum(["crate", "flat", "ball"]), base: Art.nullable(), block: Art, dust: Art, ground: Color, tint: Color }),
  /** can : ce qui est posé sur l'étagère ; moving : les étagères vont et viennent. */
  z.strictObject({ mechanic_type: z.literal("knock"), can: Art, ball: Art, moving: z.boolean(), ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("balance"), weight: Art, ground: Color, tint: Color }),
  /** hook : ce qui tient la charge ; bin : où on la lâche. */
  z.strictObject({ mechanic_type: z.literal("crane"), hook: Art, load: Art, bin: Art, ground: Color, tint: Color }),
  /** top : qui est assis en haut de la tour. */
  z.strictObject({ mechanic_type: z.literal("pull"), block: Art, top: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("rope"), item: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("catapult"), ammo: Art, bin: Art, ground: Color, tint: Color }),
  // Les gestes suivants : chacun a son décor. « tint » est toujours la couleur du fond.
  z.strictObject({ mechanic_type: z.literal("fish"), tool: Art, item: Art, water: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("cannon"), ammo: Art, item: Art, barrel: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("maze"), hero: Art, exit: Art, wall: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("scratch"), item: Art, foil: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("memory"), item: Art, back: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("shell"), cup: Art, upside: z.boolean(), ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("combo"), machine: Art, metal: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("abacus"), machine: Art, bead: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("stamp"), item: Art, belt: Color, ink: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("trace"), item: Art, thread: Color, sky: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("snake"), body: Color, item: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("flap"), bird: Art, pole: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("bump"), hero: Art, block: Color, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("kick"), ball: Art, keeper: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("dart"), dart: Art, slices: z.array(Color).length(3), tint: Color }),
  z.strictObject({ mechanic_type: z.literal("vacuum"), tool: Art, item: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("rails"), train: Art, station: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("crank"), item: Art, wheel: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("search"), item: Art, clutter: z.array(Art).length(2), dark: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("cross"), hero: Art, traffic: z.array(Art).length(2), door: Art, road: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("invaders"), ship: Art, item: Art, sky: Color, shot: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("orbit"), sun: Art, item: Art, sky: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("land"), pod: Art, pad: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("laser"), source: Art, item: Art, beam: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("chute"), item: Art, left_art: Art, right_art: Art, pipe: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("dig"), digger: Art, item: Art, soil: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("lasso"), item: Art, rope: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("swing"), hero: Art, pad: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("photo"), item: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("steps"), hero: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("shake"), tool: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("pour"), jug: Art, fill: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("pinch"), item: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("level"), bubble: Art, liquid: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("duo"), item: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("thumbs"), item: Art, left_art: Art, right_art: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("scroll"), item: Art, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("rescue"), victim: Art, perch: Art, net: Color, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("hammer"), mallet: Art, bell: Art, tower: Color, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("curling"), stone: Art, rolls: z.boolean(), lane: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("bridge"), hero: Art, cliff: Color, gulf: Color, wood: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("lap"), hero: Art, field: Color, road: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("pivot"), left: Art, right: Art, wood: Color, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("leveler"), fill: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("ride"), hero: Art, rail: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("lift"), hero: Art, wall: Color, cellar: Color, under: Color, cabin: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("share"), plate: Color, crust: Color, fill: Color, topping: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("frame"), item: Art, blank: Color, chosen: Color, line: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("mirror"), wall: Color, blank: Color, fill: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("zoom"), tool: Art, band: Color, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("glide"), columns: z.array(z.string().max(12)).length(7), whole: Color, part: Color, fraction: Color, strip: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("mix"), left_art: Art, right_art: Art, left: Color, right: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("beat"), drum: Art, stick: Art, belt: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("flash"), item: Art, fill: Color, dark: Color, wall: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("pilot"), hero: Art, trail: Color, map: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("unload"), box: Art, weight: Art, ground: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("tug"), puller: Art, left: Color, right: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("wheel"), prize: Art, win: Color, lose: Color, rim: Color, stand: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("bag"), win: Color, lose: Color, cloth: Color, string: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("cube"), sticker: Art, die: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("flip"), back: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("streak"), board: Color, first: Color, second: Color, chosen: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("bet"), chip: Art, win: Color, lose: Color, cloth: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("axle"), win: Color, lose: Color, stand: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("rain"), win: Color, lose: Color, wall: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("hoist"), flag: Art, mast: Color, sea: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("grow"), sail: Color, image: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("swivel"), hero: Art, ground: Color, trail: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("ray"), hero: Art, beam: Color, tint: Color }),
  z.strictObject({ mechanic_type: z.literal("tear"), item: Art, paper: Color, gone: Color, tint: Color }),
]);
export type Skin = z.infer<typeof Skin>;
export type SkinOf<M extends (typeof MECHANICS)[number]> = Extract<Skin, { mechanic_type: M }>;

export const ScenesFile = z.strictObject({
  characters: z.record(Id, CharacterScene),
  places: z.record(z.enum(PLACES), Place),
  microgames: z.record(Id, Skin),
  /** Dessin de chaque stand du menu. */
  menu: z.strictObject({ story: Art, mixtape: Art, free: Art, training: Art, relay: Art, daily: Art, capsules: Art, museum: Art, jukebox: Art, settings: Art, stamps: Art }),
  /** Carnet de tampons : un dessin par jour, à tour de rôle ; une encre par niveau de tampon. */
  stamps: z.strictObject({ arts: z.array(Art).min(7), inks: z.record(Id, Color) }),
  modifiers: z.record(Id, Art),
  /** Dessin de chaque farce, et de chaque niveau de difficulté. */
  pranks: z.record(Id, Art),
  /** Qui apporte la question : un engin qui la remorque, un ballon qui la soulève. */
  carriers: z.strictObject({ plane: Art, balloon: Art }),
  /** Médaille de l'album → dessin. */
  medals: z.record(Id, Art),
  difficulties: z.record(Id, Art),
  /** La couronne que l'on gagne en battant un boss dans chaque difficulté. */
  crowns: z.record(Id, Art),
});
export type Scenes = z.infer<typeof ScenesFile>;

/** Textes de l'interface. Les trous « {n} » sont remplis par l'interface. */
export const TextsFile = z.strictObject({
  title: Text,
  tagline: Text,
  ui: z.record(z.string().regex(/^[a-z0-9_.]+$/), byDevice(Text)),
  tutorial: z.array(z.strictObject({ character_id: Id, mood: Text, art: z.array(Art).min(1), title: Text, text: byDevice(Text) })).min(3),
  /** Réponse écrite par le jeu quand la question a été allégée : « {list} » reçoit les bonnes étiquettes, « and » sépare les deux dernières. */
  answer_list: z.strictObject({ rest: z.string().includes("{list}"), and: z.string() }),
  /** Le mot de l'explosion : temps écoulé, ou réponse fausse. */
  booms: z.strictObject({ time_up: z.array(Text).min(1), wrong: z.array(Text).min(1) }),
  /** Fausses publicités de la farce du même nom. */
  ads: z.array(z.strictObject({ title: Text, text: Text, art: Art })).min(3),
  credits: z.array(z.strictObject({ what: Text, by: Text, license: Text, url: z.url() })).min(1),
});
export type Texts = z.infer<typeof TextsFile>;
export type Ad = Texts["ads"][number];
