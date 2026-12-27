// Qui passe au guichet, et que dit-il ? Aucun affichage ici, et le moteur ne
// connaît pas ce fichier : enlever les visiteurs ne changerait pas le jeu.

import { isHalf } from "../engine/verdict.ts";
import { nextInt, rngFromSeed, shuffle } from "../engine/rng.ts";
import type { StampResult } from "../schemas/save.ts";
import type { Visitor, VisitorsFile } from "../schemas/visitors.ts";

export type Mood = "neutral" | "happy" | "sad" | "shocked";
export type Guest = { visitor: Visitor; arrive: string; approved: string; rejected: string; wronged: string; missed: string; /** la réplique d'arrivée est imposée par l'histoire */ fixed: boolean };

/**
 * Les visiteurs d'une journée, dans l'ordre. `before` = nombre de copies des
 * jours précédents : la ronde des visiteurs continue d'un jour à l'autre.
 * `run` change les répliques quand on rejoue ; `busy` : visiteurs pris ailleurs ce jour-là.
 */
export function castDay(file: VisitorsFile, o: { seed: string; day: number; count: number; before: number; run: number; busy?: string[] }): Guest[] {
  const deck = shuffle(rngFromSeed(o.seed, "visiteurs"), [...file.visitors]);
  const today = file.scripted.filter((s) => s.day === o.day);
  const free = deck.filter((v) => !today.some((s) => s.visitor === v.id) && !o.busy?.includes(v.id));
  const r = rngFromSeed(o.seed, `repliques:${o.day}:${o.run}`);
  const pick = (lines: string[]) => lines[nextInt(r, 0, lines.length - 1)]!;
  let next = o.before;
  return Array.from({ length: o.count }, (_, i) => {
    const slot = today.find((s) => s.position === i + 1);
    const visitor = slot ? file.visitors.find((v) => v.id === slot.visitor)! : free[next++ % free.length]!;
    return {
      visitor, arrive: slot?.arrive ?? pick(visitor.arrive), approved: pick(visitor.approved), rejected: pick(visitor.rejected),
      wronged: pick(file.wronged), missed: pick(file.missed), fixed: !!slot,
    };
  });
}

/** Réaction au tampon. En mode strict, elle ne dépend que du tampon : sinon elle donnerait la correction. */
export function reaction(g: Guest, r: Pick<StampResult, "stamp" | "correct" | "fault_code">, strict: boolean): { text: string; mood: Mood } {
  const fair = strict || r.correct || isHalf(r);
  if (r.stamp === "approve") return { text: fair ? g.approved : g.missed, mood: fair ? "happy" : "shocked" };
  return { text: fair ? g.rejected : g.wronged, mood: fair ? "sad" : "shocked" };
}
