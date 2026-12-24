import { z } from "zod";
import { Id, PosInt, shortText } from "./common.ts";

export const WAVES = ["sine", "triangle", "square", "sawtooth"] as const;
const Wave = z.enum(WAVES);
const Gain = z.number().gt(0).max(1);

/** Un pas par mot : une note (« C#4 »), « - » pour tenir la note, « . » pour un silence. */
export const Pattern = z.string().regex(/^(?:(?:[A-G]#?[1-7]|-|\.)(?: |$))+$/, "motif attendu : notes « C4 », « - » (tenue) ou « . » (silence), séparées par une espace");
/** Un caractère par pas : « x » frappe, « . » silence. */
const Hits = z.string().regex(/^[x.]+$/);

export const Timbre = z.strictObject({
  wave: Wave, gain: Gain,
  attack: z.number().min(0.001).max(0.5), decay: z.number().min(0.01).max(2),
  sustain: z.number().min(0).max(1), release: z.number().min(0.01).max(2),
  filter_hz: z.number().min(100).max(16000), detune_cents: z.number().min(0).max(50),
});

export const Theme = z.strictObject({
  id: Id,
  title: shortText(40),
  /** null : thème de menu ou de mode, sans personnage. */
  character_id: Id.nullable(),
  bpm: z.number().min(80).max(180),
  steps_per_beat: z.union([z.literal(2), z.literal(4)]),
  lead_timbre: Timbre, bass_timbre: Timbre,
  lead: Pattern, bass: Pattern,
  drums: z.strictObject({ kick: Hits, snare: Hits, hat: Hits, gain: Gain }),
});

export const Jingle = z.strictObject({
  id: Id, title: shortText(40), bpm: z.number().min(80).max(260), steps_per_beat: z.union([z.literal(2), z.literal(4)]),
  timbre: Timbre, lead: Pattern, harmony: Pattern.nullable(),
});

/** Une couche de son : une note qui glisse, ou un souffle filtré. */
export const Layer = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("tone"), wave: Wave, from_hz: z.number().min(30).max(8000), to_hz: z.number().min(30).max(8000), at: z.number().min(0), duration: z.number().gt(0).max(1.5), gain: Gain }),
  z.strictObject({ kind: z.literal("noise"), filter: z.enum(["lowpass", "bandpass", "highpass"]), filter_hz: z.number().min(60).max(12000), at: z.number().min(0), duration: z.number().gt(0).max(1.5), gain: Gain }),
]);
export type Layer = z.infer<typeof Layer>;
const Layers = z.array(Layer).min(1);

export const Sfx = z.strictObject({
  id: Id,
  /** Délai minimal entre deux déclenchements (anti-saturation). */
  cooldown_ms: z.number().int().min(20).max(2000),
  layers: Layers,
});

/** Tous les moments du jeu qui ont un son. */
export const CUES = [
  "round_intro", "round_win", "round_fail", "speed_up", "boss_intro", "boss_win", "game_over", "record",
  "boss_hit", "ui_click", "slider_move", "piece_drop", "cut", "key_press", "last_seconds", "curtain",
  "capsule_spring", "capsule_open", "capsule_rare", "duplicate", "achievement",
] as const;

export const AudioFile = z.strictObject({
  mix: z.strictObject({ max_voices: PosInt, theme_gain: Gain, jingle_gain: Gain, sfx_gain: Gain, duck_gain: z.number().min(0).max(1), blur_fade_ms: PosInt }),
  screens: z.strictObject({ title: Id, museum: Id, mixtape: Id, relay: Id, daily: Id }),
  drum_kit: z.strictObject({ kick: Layers, snare: Layers, hat: Layers }),
  cues: z.record(z.enum(CUES), z.strictObject({ kind: z.enum(["jingle", "sfx"]), id: Id })),
  themes: z.array(Theme).min(1),
  jingles: z.array(Jingle).min(5),
  sfx: z.array(Sfx).min(5),
});
export type Timbre = z.infer<typeof Timbre>;
export type Theme = z.infer<typeof Theme>;
export type Jingle = z.infer<typeof Jingle>;
export type Sfx = z.infer<typeof Sfx>;
export type Cue = (typeof CUES)[number];
export type AudioFile = z.infer<typeof AudioFile>;
