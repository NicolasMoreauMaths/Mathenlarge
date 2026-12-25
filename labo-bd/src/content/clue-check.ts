// L'enquête doit être juste : chaque indice s'ouvre, chaque information y est écrite, et le verrou s'en déduit.
import type { CipherSpec, Derivation, EscapeClue, FactValue, Scene } from "../schemas/index.ts";
import { findCycle } from "./loop-check.ts";
import { plainText, sameAnswer } from "./text.ts";
import type { Say } from "./types.ts";

const A = 65;
/** Code un texte comme le ferait le jeu. */
export function encode(plain: string, c: CipherSpec): string {
  const letters = plain.toUpperCase();
  switch (c.type) {
    case "mirror": return [...letters].reverse().join("");
    case "caesar": return letters.replace(/[A-Z]/g, (l) => String.fromCharCode(((l.charCodeAt(0) - A + c.shift) % 26) + A));
    case "letter_numbers": return letters.split(" ").map((w) => [...w].map((l) => l.charCodeAt(0) - A + 1 + c.shift).join("-")).join(" ");
  }
}

/** Tout ce qu'on peut lire sur un indice, une fois le geste d'enquête fait. */
export function readable(c: EscapeClue): string {
  const i = c.interaction;
  const more = i.type === "flip" ? i.back_text : i.type === "lamp" ? i.hidden_text : i.type === "assemble" ? i.pieces.join(" ") : i.type === "decode" ? i.plain : "";
  return `${c.text} ${more}`;
}

/** Refait le raisonnement de l'élève, à partir des informations trouvées. `undefined` : il manque quelque chose. */
export function derive(d: Derivation, facts: ReadonlyMap<string, FactValue>): string | number | undefined {
  const single = (id: string) => { const v = facts.get(id); return v === undefined || Array.isArray(v) ? undefined : v; };
  const list = (id: string) => { const v = facts.get(id); return v === undefined ? undefined : Array.isArray(v) ? v : [v]; };
  const numbers = (ids: readonly string[]) => { const v = ids.map((id) => list(id)); return v.some((x) => !x || x.some((n) => typeof n !== "number")) ? undefined : (v.flat() as number[]); };
  switch (d.op) {
    case "read": return single(d.fact);
    case "acrostic": return list(d.fact)?.map((l) => String(l).charAt(0)).join("");
    case "count": return list(d.fact)?.length;
    case "concat": { const v = d.facts.map(single); return v.includes(undefined) ? undefined : v.join(""); }
    case "product": return numbers(d.facts)?.reduce((a, b) => a * b, 1);
    case "sum": return numbers(d.facts)?.reduce((a, b) => a + b, 0);
    case "quotient": { const v = numbers(d.facts); return v && v[1] ? v[0]! / v[1] : undefined; }
    case "remainder": { const v = numbers(d.facts); return v && v[1] ? v[0]! % v[1] : undefined; }
    case "count_greater": { const v = numbers([d.fact]), t = single(d.than); return v && typeof t === "number" ? v.filter((n) => n > t).length : undefined; }
    case "count_equal": { const v = list(d.fact), t = single(d.to); return v && t !== undefined ? v.filter((x) => sameAnswer(x, t)).length : undefined; }
  }
}
export const factsUsed = (d: Derivation): string[] =>
  "facts" in d ? [...d.facts] : d.op === "count_greater" ? [d.fact, d.than] : d.op === "count_equal" ? [d.fact, d.to] : [d.fact];

export function checkClues(scene: Scene, say: Say): void {
  const { escape_clues: clues, unlock } = scene, byId = new Map(clues.map((c) => [c.id, c]));
  if (byId.size !== clues.length) say("escape_clues", "identifiant d'indice en double");
  const facts = new Map<string, FactValue>(), owner = new Map<string, string>();

  for (const c of clues) {
    const at = `escape_clues › ${c.id}`, { x, y, w, h } = c.hotspot, text = plainText(readable(c));
    if (x < 0 || y < 0 || x + w > 100 || y + h > 100) say(at, "la zone à toucher sort de la case");
    if (w < 10 || h < 12) say(at, "zone à toucher trop petite pour un doigt");
    for (const o of clues) if (o !== c && c.id < o.id && x < o.hotspot.x + o.hotspot.w && o.hotspot.x < x + w && y < o.hotspot.y + o.hotspot.h && o.hotspot.y < y + h) say(at, `la zone à toucher chevauche « ${o.id} »`);
    for (const r of c.requires ?? []) if (!byId.has(r)) say(at, `indice requis inconnu : « ${r} »`);
    if (c.decoy ? c.reveals.length > 0 : c.reveals.length === 0) say(at, c.decoy ? "une fausse piste n'apprend rien (decoy)" : "cet indice n'apprend rien : ajouter une information, ou decoy: true");
    if (c.interaction.type === "decode") {
      const expected = encode(c.interaction.plain, c.interaction.cipher);
      if (expected !== c.interaction.coded) say(at, `code faux : « ${c.interaction.plain} » se code « ${expected} », pas « ${c.interaction.coded} »`);
      if (text.replace(plainText(c.interaction.plain), "") === text || plainText(c.text).includes(plainText(c.interaction.plain))) say(at, "le texte de l'indice donne la solution avant le décodage");
    }
    for (const f of c.reveals) {
      if (facts.has(f.id)) say(at, `information « ${f.id} » donnée deux fois`);
      facts.set(f.id, f.value);
      owner.set(f.id, c.id);
      if (!text.includes(plainText(f.evidence))) say(at, `« ${f.evidence} » n'est pas écrit sur l'indice`);
      const words = ` ${plainText(f.evidence)} `;
      for (const v of Array.isArray(f.value) ? f.value : [f.value]) if (!words.includes(` ${plainText(v)} `)) say(at, `la valeur « ${v} » ne se lit pas dans « ${f.evidence} »`);
    }
  }
  const loop = findCycle(new Map(clues.map((c) => [c.id, c.requires ?? []])));
  if (loop !== undefined) say(`escape_clues › ${loop}`, "indices qui s'attendent l'un l'autre : aucun ne peut s'ouvrir");

  const used = factsUsed(unlock.derivation), needed = new Set([...used, ...unlock.also_needed]);
  for (const id of needed) if (!facts.has(id)) say("unlock", `information « ${id} » introuvable dans les indices`);
  for (const id of unlock.also_needed) if (used.includes(id)) say("unlock", `« ${id} » sert déjà au verrou : inutile dans also_needed`);
  for (const [id, clue] of owner) if (!needed.has(id)) say(`escape_clues › ${clue}`, `information « ${id} » jamais utilisée`);

  const found = derive(unlock.derivation, facts);
  if (found === undefined) say("unlock", "la réponse ne peut pas se déduire des indices");
  else if (!sameAnswer(found, unlock.answer)) say("unlock", `les indices mènent à « ${found} », mais la réponse attendue est « ${unlock.answer} »`);

  if (unlock.lock === "number" && typeof unlock.answer !== "number") say("unlock", "un verrou à nombre attend un nombre");
  if ((unlock.lock === "choice") !== (unlock.choices !== undefined)) say("unlock", "`choices` va avec un verrou à choix, et seulement avec lui");
  if (unlock.choices && unlock.choices.filter((c) => sameAnswer(c, unlock.answer)).length !== 1) say("unlock", "la réponse doit figurer une fois, et une seule, parmi les choix");

  // La réponse ne doit pas être donnée ailleurs que dans les indices. (Un choix se lit déjà dans la question.)
  const spoils = (text: string) => unlock.lock !== "choice" && ` ${plainText(text)} `.includes(` ${plainText(unlock.answer)} `);
  if (spoils(unlock.prompt)) say("unlock › prompt", "la question contient la réponse");
  if (spoils(unlock.wrong)) say("unlock › wrong", "le message d'erreur contient la réponse");
  for (const h of scene.graduated_hints) if (spoils(h.text)) say(`graduated_hints › ${h.tier}`, "ce rappel contient la réponse du verrou");
  for (const p of scene.comic_panels) for (const b of p.bubbles) if (spoils(b.text)) say(`comic_panels › ${p.id}`, "cette bulle donne la réponse du verrou avant l'enquête");
}
