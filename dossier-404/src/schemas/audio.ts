import { z } from "zod";

/** Les sons d'ambiance que les enquêtes et les pièces peuvent demander */
export const AmbienceSound = z.enum(["clock", "rain", "wind", "sea", "paper", "murmur", "fire", "hum"]);
export const MusicMood = z.enum(["velvet", "frost", "fog", "stage"]);
/** Les bruits que font les objets de décor quand on les touche */
export const PropSound = z.enum(["switch", "bell", "chime", "notes", "thud", "splash", "glass", "creak", "meow", "ring", "metal", "fabric", "strings", "drum", "tweet", "radio"]);
/** Les bruitages que le moteur et l'interface appellent par leur nom */
export const Cue = z.enum(["step", "door", "pickup", "inspect", "click", "stamp", "page", "thread", "contradiction", "verified", "error", "hint", "type", "achievement", "case_closed", ...PropSound.options]);
export const MusicScreen = z.enum(["title", "explore", "talk", "confront", "closing"]);
export const MusicLayer = z.enum(["bass", "keys", "brush", "melody", "drone"]);

const Gain = z.number().min(0).max(1), Hz = z.number().min(20).max(12000), Seconds = z.number().min(0).max(10), Midi = z.number().int().min(24).max(96);
const Wave = z.enum(["sine", "triangle", "square", "sawtooth"]), Filter = z.enum(["lowpass", "bandpass", "highpass"]);
const envelope = { at: Seconds.default(0), attack: Seconds.min(0.001), release: Seconds.min(0.01), gain: Gain };

/** Une couche d'un bruitage : une note ou un souffle, qui monte puis s'éteint */
export const SoundLayer = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("tone"), wave: Wave, freq: Hz, to_freq: Hz.optional(), lowpass: Hz.optional(), ...envelope }),
  z.strictObject({ type: z.literal("noise"), filter: Filter, freq: Hz, to_freq: Hz.optional(), q: z.number().min(0.1).max(20), ...envelope }),
]);
export type SoundLayer = z.infer<typeof SoundLayer>;

const Swell = { lfo_hz: z.number().min(0.01).max(10), lfo_depth: Gain.describe("0 : son constant ; 1 : le son s'efface complètement à chaque vague") };
const AmbiencePart = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("bed"), filter: Filter, freq: Hz, q: z.number().min(0.1).max(20), gain: Gain, ...Swell }),
  z.strictObject({ type: z.literal("drone"), wave: Wave, freqs: z.array(Hz).min(1).max(4), gain: Gain, ...Swell }),
  z.strictObject({ type: z.literal("events"), every: z.tuple([z.number().min(0.1), z.number().max(60)]).refine(([a, b]) => a <= b, "du plus petit au plus grand"), layers: z.array(SoundLayer).min(1) }),
]);
const Mood = z.strictObject({
  bpm: z.number().min(40).max(140),
  swing: z.number().min(0).max(0.5).describe("retard du contretemps, en part de temps"),
  bars: z.array(z.strictObject({ bass: z.array(Midi.nullable()).length(4), chord: z.array(Midi).min(2).max(5) })).min(2),
  melody: z.array(Midi).min(3).describe("notes tirées au hasard pour la mélodie"),
  melody_chance: Gain,
  drone: Midi,
});
const Instrument = z.strictObject({ wave: Wave, lowpass: Hz, attack: Seconds.min(0.001), release: Seconds.min(0.05), gain: Gain });

export const Audio = z.strictObject({
  limits: z.strictObject({
    max_voices: z.number().int().min(4).max(32),
    blur_level: Gain.describe("volume quand la fenêtre n'est plus au premier plan"),
    fade_seconds: Seconds.min(0.05),
    lookahead_seconds: Seconds.min(0.1),
  }),
  sfx: z.record(Cue, z.strictObject({
    cooldown_ms: z.number().min(0).describe("délai minimal entre deux fois le même son"),
    max_voices: z.number().int().min(1),
    priority: z.number().int().min(0).max(9).describe("quand trop de sons jouent, les plus petits cèdent la place"),
    pitch_spread: z.number().min(0).max(0.3).describe("variation de hauteur au hasard"),
    layers: z.array(SoundLayer).min(1),
  })),
  ambience: z.record(AmbienceSound, z.strictObject({ parts: z.array(AmbiencePart).min(1) })),
  music: z.strictObject({
    instruments: z.record(MusicLayer, Instrument),
    title_mood: MusicMood,
    moods: z.record(MusicMood, Mood),
    screens: z.record(MusicScreen, z.strictObject({ layers: z.record(MusicLayer, Gain), brightness: Hz.describe("fréquence du filtre : plus bas, plus feutré") })),
  }),
});
export type Audio = z.infer<typeof Audio>;
export type Cue = z.infer<typeof Cue>;
export type MusicScreen = z.infer<typeof MusicScreen>;
export type MusicMood = z.infer<typeof MusicMood>;
export type MusicLayer = z.infer<typeof MusicLayer>;
export type AmbienceSound = z.infer<typeof AmbienceSound>;
