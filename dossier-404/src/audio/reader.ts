// La lecture à voix haute, avec les voix déjà installées sur l'appareil : aucun fichier son, aucun téléchargement.
// Les voix et la façon de dire les symboles sont dans src/data/voices.json.
import type { Voice, Voices } from "../schemas/voices.ts";

export type Synth = Pick<SpeechSynthesis, "getVoices" | "speak" | "cancel"> & Partial<Pick<EventTarget, "addEventListener">>;
export type ReaderOptions = { synth?: Synth | null; utter?: (text: string) => SpeechSynthesisUtterance };
type Part = { text: string; said: string; voice: Voice };

/** Le texte tel qu'il doit être prononcé : « 20 km/h » devient « 20 kilomètres à l'heure » */
export const spoken = (text: string, rules: Voices["spoken"]): string => rules.reduce((t, r) => t.replace(new RegExp(r.find, "gu"), r.say), text).trim();
/** Phrase par phrase : certains navigateurs se taisent au milieu d'un texte trop long */
export const sentences = (text: string): string[] => (text.match(/[^.!?…]+(?:[.!?…](?!\s|$)[^.!?…]*)*[.!?…]*/g) ?? []).map((s) => s.trim()).filter((s) => /[\p{L}\d]/u.test(s));

export class Reader {
  readonly #data: Voices;
  readonly #synth: Synth | null;
  readonly #utter: NonNullable<ReaderOptions["utter"]>;
  #queue: Part[] = [];
  /** Gardé ici : sinon certains navigateurs l'oublient et la fin n'est jamais annoncée */
  #now: { part: Part; u: SpeechSynthesisUtterance } | null = null;
  /** Le texte en cours de lecture, ou null */
  onchange: (text: string | null) => void = () => {};
  /** Une voix française vient d'arriver (certains navigateurs les chargent après la page) */
  onvoices: () => void = () => {};

  constructor(data: Voices, options: ReaderOptions = {}) {
    this.#data = data;
    this.#synth = options.synth !== undefined ? options.synth : typeof speechSynthesis === "undefined" ? null : speechSynthesis;
    this.#utter = options.utter ?? ((t) => new SpeechSynthesisUtterance(t));
    this.#synth?.addEventListener?.("voiceschanged", () => this.onvoices());
  }
  #french(): SpeechSynthesisVoice[] { return (this.#synth?.getVoices() ?? []).filter((v) => /^fr\b/i.test(v.lang.replace("_", "-"))); }
  get available(): boolean { return this.#french().length > 0; }
  get reading(): string | null { return this.#now?.part.text ?? null; }

  #natural(v: SpeechSynthesisVoice): boolean { return this.#data.natural.some((n) => v.name.includes(n)); }
  /** La voix de l'appareil qui convient le mieux : les plus naturelles d'abord, puis celles qui marchent sans connexion, puis le bon timbre */
  #pick(timbre: Voice["timbre"]): SpeechSynthesisVoice | undefined {
    const { names, lang } = this.#data, offline = typeof navigator !== "undefined" && navigator.onLine === false, rank = (v: SpeechSynthesisVoice) => { const i = names[timbre].findIndex((n) => v.name.includes(n)), other = names[timbre === "low" ? "high" : "low"].some((n) => v.name.includes(n)); return (this.#natural(v) ? 0 : 2000) + (v.localService ? 0 : offline ? 9000 : 1000) + (i >= 0 ? i : other ? 200 : 100) + (v.lang.replace("_", "-") === lang ? 0 : 50); };
    return this.#french().sort((a, b) => rank(a) - rank(b))[0];
  }
  /** Lit un texte ; « after » : à la suite de ce qui est déjà en train d'être lu */
  say(text: string, voice: Voice = this.#data.narrator, after = false): boolean {
    if (!this.available) return false;
    if (!after) this.stop();
    for (const said of sentences(spoken(text, this.#data.spoken))) this.#queue.push({ text, said, voice });
    if (!this.#now) this.#next();
    return true;
  }
  stop(): void {
    this.#queue = [];
    if (!this.#now) return;
    this.#now = null;
    try { this.#synth!.cancel(); } catch { /* la voix a disparu */ }
    this.onchange(null);
  }
  #next(): void {
    const part = this.#queue.shift(), before = this.reading;
    if (!part) { this.#now = null; if (before !== null) this.onchange(null); return; }
    const u = this.#utter(part.said), v = this.#pick(part.voice.timbre), now = { part, u };
    if (v) u.voice = v;
    u.lang = v?.lang.replace("_", "-") ?? this.#data.lang; u.pitch = v && this.#natural(v) ? 1 + (part.voice.pitch - 1) * this.#data.natural_pitch : part.voice.pitch; u.rate = part.voice.rate;
    u.onend = u.onerror = () => { if (this.#now === now) this.#next(); };
    this.#now = now;
    if (before !== part.text) this.onchange(part.text);
    try { this.#synth!.speak(u); } catch { this.stop(); }
  }
}
