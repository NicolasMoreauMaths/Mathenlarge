// Textes à trous des JSON : « {a|part|parts} de sirop » avec a = 2 → « 2 parts de sirop ».
// Une valeur peut elle-même contenir des trous : « {phrase} » avec phrase = « f({x}) = {y} ».

import { formatNumber } from "./quantity.ts";

const HOLE = /\{([a-z][a-z0-9_]*)(?:\|([^|{}]*)\|([^|{}]*))?\}/g;

export const holesOf = (template: string): string[] => [...template.matchAll(HOLE)].map((m) => m[1]!);

export function fill(template: string, params: Record<string, unknown>): string {
  const once = (text: string) => text.replace(HOLE, (_, name: string, one?: string, many?: string) => {
    const v = params[name];
    if (typeof v !== "number" && typeof v !== "string") throw new Error(`le texte « ${template} » demande « ${name} », absent des paramètres`);
    const shown = typeof v === "number" ? formatNumber(v) : v;
    return one === undefined ? shown : `${shown}\u00A0${typeof v === "number" && Math.abs(v) >= 2 ? many : one}`;
  });
  return once(once(template));
}
