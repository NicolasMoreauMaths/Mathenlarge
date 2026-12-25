import { z } from "zod";
import { Id, PosInt, shortText } from "./common.ts";

export const LAYERS = ["lead", "pad", "bass", "pulse", "arp", "bells", "choir", "drums"] as const;
export const Layer = z.enum(LAYERS);
export type Layer = z.infer<typeof Layer>;
export const SCALES = { dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10], "major-pentatonic": [0, 2, 4, 7, 9] } as const;
export const AMBIENCES = ["valley-wind", "snow-wind", "cave-drips", "storm"] as const;

const Hz = z.number().min(20).max(16000), Gain = z.number().min(0).max(1), Sec = z.number().min(0).max(6);
const Wave = z.enum(["sine", "triangle", "sawtooth", "square"]), Filter = z.enum(["lowpass", "highpass", "bandpass"]);

/** Un son bref : une note qui glisse, ou un souffle filtré. « at » : retard en secondes. */
export const Sound = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("tone"), wave: Wave, from_hz: Hz, to_hz: Hz, gain: Gain, duration: Sec.positive(), at: Sec }),
  z.strictObject({ kind: z.literal("noise"), filter: Filter, from_hz: Hz, to_hz: Hz, gain: Gain, duration: Sec.positive(), at: Sec }),
]);
export type Sound = z.infer<typeof Sound>;

export const Instrument = z.strictObject({
  wave: Wave, gain: Gain, attack: Sec.positive(), decay: Sec, sustain: Gain, release: Sec.positive(),
  filter_hz: Hz, detune_cents: z.number().min(0).max(30),
  /** Écho en croches pointées : part du son renvoyée (0 : aucun). */
  echo: Gain.max(0.7),
});
export type Instrument = z.infer<typeof Instrument>;

/**
 * Une mesure : 16 pas, soit 4 temps de musique et 2 battements du compteur (la musique va deux fois plus vite que lui). Un degré de la gamme compté depuis l'accord
 * (0 fondamentale, 2 tierce, 4 quinte, 7 octave), « + » pour plusieurs notes, « - » pour tenir, « . » pour se taire.
 */
export const STEPS = 16, STEPS_PER_BEAT = 8;
const Bar = z.string().regex(/^(?:(?:-|\.|-?\d+(?:\+-?\d+)*)(?: |$)){16}$/, "une mesure fait 16 pas séparés par une espace");
/** Percussion : x frappé, o frappé doucement, . silence. */
const Hits = z.string().regex(/^[xo.]{16}$/, "16 pas : x, o ou .");
export const DRUMS = ["kick", "snare", "hat", "open", "rim"] as const;
export type Drum = (typeof DRUMS)[number];
const DrumBars = z.strictObject({ kick: z.array(Hits).min(1), snare: z.array(Hits).min(1), hat: z.array(Hits).min(1), open: z.array(Hits).min(1), rim: z.array(Hits).min(1) });

const Voice = z.strictObject({ instrument: Id, octave: z.number().int().min(-2).max(4), bars: z.array(Bar).min(1).max(16) });
export type Voice = z.infer<typeof Voice>;

export const Track = z.strictObject({
  id: Id,
  name: shortText(40),
  /** Un degré de la gamme par mesure : la suite d'accords. */
  progression: z.array(z.number().int().min(-7).max(7)).min(2).max(8),
  voices: z.partialRecord(Layer.exclude(["drums"]), Voice),
  drums: DrumBars,
  /** Face B : tout monte de quelques demi-tons, et la batterie change. */
  face_b: z.strictObject({ transpose: z.number().int().min(-6).max(6), drums: DrumBars }),
});
export type Track = z.infer<typeof Track>;

/** Ce que l'on règle pour un chapitre (dans son fichier) ou pour le menu (ici). */
export const Score = z.strictObject({
  /** Durée d'un battement en images (60 par seconde) : la musique et le compteur battent ensemble. */
  beat_frames: z.number().int().min(18).max(60),
  root_midi: z.number().int().min(33).max(60),
  scale: z.enum(Object.keys(SCALES) as [keyof typeof SCALES, ...(keyof typeof SCALES)[]]),
  /** Couches ajoutées à mesure que l'on monte dans la face. */
  layers: z.array(Layer).min(4),
  ambience: z.enum(AMBIENCES),
});
export type Score = z.infer<typeof Score>;

export const Ambience = z.strictObject({
  id: z.enum(AMBIENCES),
  /** Souffles continus ; la vague lente (lfo) fait bouger la hauteur et la force du vent. */
  winds: z.array(z.strictObject({ filter: Filter, hz: Hz, q: z.number().min(0.1).max(12), gain: Gain, lfo_hz: z.number().min(0.01).max(2), lfo_depth_hz: z.number().min(0).max(3000), lfo_gain: Gain })).min(1),
  /** Sons isolés, à intervalle irrégulier : gouttes, craquements. */
  grains: z.array(z.strictObject({ sfx: Id, every_min: z.number().min(0.3), every_max: z.number().max(60), rate_min: z.number().min(0.25), rate_max: z.number().max(4) })),
});
export type Ambience = z.infer<typeof Ambience>;

/** Tout ce qui peut sonner en jeu. Chaque moment a son bruitage, ou null s'il se tait exprès. */
export const CUES = [
  "jump", "wall-jump", "climb-jump", "grab", "tired", "land", "dash", "refill", "spring", "strip", "gate", "bubble-in", "bubble-out", "crumble", "door", "orb", "orb-negative", "shard", "berry", "berry-flown", "flip-up", "flip-down",
  "beat", "beat-warning", "death", "respawn", "room-cleared", "medal", "berry-kept", "face-cleared", "achievement", "exit",
  "menu-move", "menu-ok", "menu-back",
] as const;
export type Cue = (typeof CUES)[number];

export const AudioFile = z.strictObject({
  mix: z.strictObject({
    max_voices: PosInt.min(8).max(48), music_gain: Gain, ambience_gain: Gain, sfx_gain: Gain,
    /** Fondu quand on quitte la fenêtre. */
    blur_fade_ms: PosInt.max(2000),
    /** Avant le premier geste, la musique est étouffée ; elle s'ouvre quand le temps démarre. */
    waiting_hz: Hz, open_hz: Hz, open_ms: PosInt.max(2000),
    /** La musique se creuse à chaque grosse caisse, et baisse sous les sons importants. */
    pump_gain: Gain, pump_ms: PosInt.max(1000), duck_gain: Gain,
  }),
  instruments: z.record(Id, Instrument),
  drum_kit: z.strictObject({ kick: z.array(Sound).min(1), snare: z.array(Sound).min(1), hat: z.array(Sound).min(1), open: z.array(Sound).min(1), rim: z.array(Sound).min(1) }),
  tracks: z.array(Track).min(1),
  menu: Score,
  ambiences: z.array(Ambience),
  sfx: z.array(z.strictObject({
    id: Id,
    sounds: z.array(Sound).min(1).max(8),
    /** Délai avant de pouvoir rejouer ce son : dix bascules à la suite ne font pas un vacarme. */
    cooldown_ms: z.number().int().min(0).max(1000),
    /** Un son secondaire s'efface si trop de voix sonnent déjà. */
    minor: z.boolean(),
    /** La musique baisse pendant ce temps (0 : jamais). */
    duck_ms: z.number().int().min(0).max(4000),
  })),
  cues: z.strictObject(Object.fromEntries(CUES.map((c) => [c, Id.nullable()])) as Record<Cue, z.ZodNullable<typeof Id>>),
});
export type AudioFile = z.infer<typeof AudioFile>;
