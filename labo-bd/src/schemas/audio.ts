import { z } from "zod";
import { Id, PosInt, shortText } from "./common.ts";

export const WAVES = ["sine", "triangle", "square", "sawtooth"] as const;
const Wave = z.enum(WAVES), Gain = z.number().gt(0).max(1), Hz = z.number().min(30).max(12000);

/** Un pas par mot : une note (« C#4 ») ou un accord (« C4+E4+G4 »), « - » pour tenir, « . » pour un silence. */
export const Pattern = z.string().regex(/^(?:(?:[A-G]#?[1-7](?:\+[A-G]#?[1-7])*|-|\.)(?: |$))+$/, "motif attendu : notes « C4 », accords « C4+E4 », « - » (tenue) ou « . » (silence), séparés par une espace");
/** Un caractère par pas : « x » frappe, « . » silence. */
const Hits = z.string().regex(/^[x.]+$/);
export const Timbre = z.strictObject({
  wave: Wave, gain: Gain,
  attack: z.number().min(0.001).max(0.5), decay: z.number().min(0.01).max(2), sustain: z.number().min(0).max(1), release: z.number().min(0.01).max(2),
  filter_hz: Hz, detune_cents: z.number().min(0).max(50),
});
export type Timbre = z.infer<typeof Timbre>;
const Voice = z.strictObject({ timbre: Timbre, notes: Pattern });

/** « lead » mène la danse, « extra » lui répond ; « chords » et « bass » respirent à chaque coup de grosse caisse. */
export const ROLES = ["lead", "extra", "chords", "bass"] as const;
export const DRUMS = ["kick", "snare", "clap", "hat", "open"] as const;
/** Trois façons de jouer le même air : on enquête, on construit, la scène se joue. */
export const MOODS = ["investigation", "workshop", "run"] as const;
export type Mood = (typeof MOODS)[number];

export const Theme = z.strictObject({
  id: Id, title: shortText(40),
  bpm: z.number().min(120).max(220), steps_per_beat: z.literal(4),
  /** Part de pas dont un pas sur deux arrive en retard : 0 = droit, 0.3 = chaloupé. */
  swing: z.number().min(0).max(0.4),
  voices: z.strictObject({ lead: Voice, extra: Voice, chords: Voice, bass: Voice }),
  drums: z.strictObject({ kick: Hits, snare: Hits, clap: Hits, hat: Hits, open: Hits, gain: Gain }),
});
export type Theme = z.infer<typeof Theme>;
export const Jingle = z.strictObject({ id: Id, title: shortText(40), bpm: z.number().min(80).max(300), steps_per_beat: z.literal(4), timbre: Timbre, lead: Pattern, harmony: Pattern.nullable() });
export type Jingle = z.infer<typeof Jingle>;

/** Une couche de son : une note qui glisse, ou un souffle filtré. */
export const Layer = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("tone"), wave: Wave, from_hz: Hz, to_hz: Hz, at: z.number().min(0), duration: z.number().gt(0).max(1.5), gain: Gain }),
  z.strictObject({ kind: z.literal("noise"), filter: z.enum(["lowpass", "bandpass", "highpass"]), filter_hz: Hz, at: z.number().min(0), duration: z.number().gt(0).max(1.5), gain: Gain }),
]);
export type Layer = z.infer<typeof Layer>;
const Layers = z.array(Layer).min(1);
export const Sfx = z.strictObject({
  id: Id,
  /** Délai minimal entre deux déclenchements (anti-saturation). */
  cooldown_ms: z.number().int().min(20).max(4000),
  /** Pour les gros sons : la musique s'efface pendant ce temps, puis revient. */
  hush_ms: z.number().int().min(50).max(1500).nullable(),
  layers: Layers,
});
export type Sfx = z.infer<typeof Sfx>;

/** Un fond sonore de décor : des couches continues qui ondulent, et de petits bruits à intervalles irréguliers. */
const Sway = { gain: Gain, sway_hz: z.number().min(0.02).max(12), sway_depth: z.number().min(0).max(1) };
export const Bed = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("noise"), filter: z.enum(["lowpass", "bandpass", "highpass"]), filter_hz: Hz, ...Sway }),
  z.strictObject({ kind: z.literal("tone"), wave: Wave, hz: Hz, ...Sway }),
]);
export const Ambience = z.strictObject({
  id: Id, title: shortText(40), beds: z.array(Bed).min(1).max(3),
  details: z.array(z.strictObject({ /** Attente entre deux, en secondes : au moins, au plus. */ every: z.tuple([z.number().min(1), z.number().max(60)]), layers: Layers })).max(3),
});
export type Ambience = z.infer<typeof Ambience>;

/** Tous les moments du jeu qui ont un son. */
export const CUES = [
  "ui_click", "panel_in", "page_turn", "alarm", "clue_open", "clue_flip", "lamp_sweep", "dial_tick", "gesture_ok", "gesture_wrong", "lock_wrong", "lock_open", "hint_open",
  "rub", "static", "safe_near", "safe_drop", "thump", "gear", "flow", "plug", "weight", "drawer", "flap", "note_0", "note_1", "note_2", "note_3", "note_4",
  "block_pick", "block_snap", "block_bad", "block_trash", "run_start", "block_tick",
  "say", "think", "costume", "message", "ask", "step", "box_change", "touch", "door_open", "door_close", "zap", "machine", "splash",
  "blocked", "logic_gap", "scene_win", "stamp", "rank_s", "achievement", "arc_start", "arc_fanfare", "drum_kick", "drum_snare", "drum_hat",
] as const;
export type Cue = (typeof CUES)[number];
export const Cue = z.enum(CUES);
/** Ce qui, pendant l'exécution, déclenche un son. Une zone cherche d'abord « door_off », puis « zone_off ». */
export const EVENT_SOUNDS = ["block", "say", "thought", "costume", "message", "ask", "step", "jump", "variable", "list", "touch", "onomatopoeia", "blocked", "door_on", "door_off", "laser_on", "laser_off", "zone_on", "zone_off"] as const;
export type EventSound = (typeof EVENT_SOUNDS)[number];

export const AudioFile = z.strictObject({
  mix: z.strictObject({
    max_voices: PosInt, theme_gain: Gain, jingle_gain: Gain, sfx_gain: Gain, ambience_gain: Gain,
    /** Volume de la musique sous un jingle, puis sous un gros bruitage. */
    duck_gain: z.number().min(0).max(1), hush_gain: z.number().min(0).max(1),
    /** Volume des accords et de la basse sur chaque coup de grosse caisse, et temps pour remonter. */
    pump_gain: z.number().min(0).max(1), pump_ms: PosInt,
    blur_fade_ms: PosInt, ambience_fade_ms: PosInt,
  }),
  /** Morceau de chaque écran hors des arcs, puis de chaque arc. */
  screens: z.strictObject({ title: Id, summary: Id }),
  arcs: z.record(Id, Id),
  moods: z.strictObject(Object.fromEntries(MOODS.map((m) => [m, z.strictObject({ voices: z.array(z.enum(ROLES)).min(1), drums: z.array(z.enum(DRUMS)).min(1), pace: z.number().min(0.8).max(1.3) })])) as Record<Mood, z.ZodObject<{ voices: z.ZodArray<z.ZodEnum<{ [K in (typeof ROLES)[number]]: K }>>; drums: z.ZodArray<z.ZodEnum<{ [K in (typeof DRUMS)[number]]: K }>>; pace: z.ZodNumber }>>),
  drum_kit: z.strictObject({ kick: Layers, snare: Layers, clap: Layers, hat: Layers, open: Layers }),
  cues: z.record(z.enum(CUES), z.strictObject({ kind: z.enum(["jingle", "sfx"]), id: Id })),
  events: z.partialRecord(z.enum(EVENT_SOUNDS), z.enum(CUES)),
  /** Des mots qui ont leur propre bruit quand un personnage les dit, avec ou sans « ! ». */
  words: z.record(z.string().regex(/^[A-ZÀ-Ü]+$/), z.enum(CUES)),
  /** Fond sonore de chaque décor. */
  backdrops: z.record(Id, Id),
  themes: z.array(Theme).min(1), jingles: z.array(Jingle).min(1), sfx: z.array(Sfx).min(1), ambiences: z.array(Ambience).min(1),
});
export type AudioFile = z.infer<typeof AudioFile>;
