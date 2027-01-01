// Passe le jeu d'un style à l'autre au moment de la construction : feuilles de style, couleurs citées dans le code
// des gestes, couleurs des données. Les fichiers du jeu, eux, restent écrits dans le style d'origine.

import type { Content } from "../content/types.ts";
import { THEMES, isInk } from "./couleurs.mjs";
import type { Role } from "./couleurs.mjs";
import type { StyleId } from "./index.ts";

const long = (h: string) => (h.length < 6 ? [...h].map((c) => c + c).join("") : h).toUpperCase();
const painter = (id: StyleId) => (h: string, role: Role) => { const x = long(h); return THEMES[id]!.map("#" + x.slice(0, 6), role) + x.slice(6); };
/** Ce que peint une propriété CSS. */
const roleOf = (p: string): Role => (/^(background|--tint|--paper|--sky|--floor)/.test(p) ? "fond" : /shadow|filter/.test(p) ? "ombre" : /^(border|outline|stroke)/.test(p) ? "trait" : /^(color|fill|-webkit-text)/.test(p) ? "texte" : "autre");

/** Certaines polices paraissent plus petites que celles du jeu d'origine, à taille égale : on les agrandit un peu. */
const LARGER: Partial<Record<StyleId, string>> = { cahier: "105%", pixel: "113%" };

export function styleSheet(id: StyleId, css: string): string {
  if (id === "original") return css;
  const map = painter(id);
  return css.replace(/@font-face\s*\{(?=[^}]*__TEXTE__)/, (m) => (LARGER[id] ? `${m} size-adjust: ${LARGER[id]};` : m)).replace(/(^|[{;\s])(--?[\w-]+|[a-z][\w-]*)(\s*:\s*)([^;{}]+)(?=[;}])/g, (_all, pre: string, prop: string, sep: string, value: string) => {
    const role = roleOf(prop);
    let v = value.replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi, (m: string, h: string) => { const x = long(h); return x.startsWith("000000") || (x.length === 8 && role !== "texte") ? m : map(h, role); });
    if (id === "papier" && role === "ombre") v = v.replace(/(-?[\d.]+(?:px|em)?|var\(--drop\)) (-?[\d.]+(?:px|em)?|var\(--drop\)) 0 (var\(--ink\)|#35264A)/g, "$1 $2 9px #35264A66");
    if (id === "papier" && role === "trait") v = v.replace(/var\(--ink\)|#35264A\b/g, "var(--edge)");
    if (id === "neon") {
      if (role === "fond") v = v.replace(/var\(--ink\)/g, "#090616").replace(/var\(--(main|accent|gold|go|good|bad|win)\)/g, "color-mix(in oklab, var(--$1) 38%, #0D0824)").replace(/#fff(?=[ ,)])/gi, "#0D0824");
      if (role === "ombre") v = v.replace(/var\(--ink\)/g, "#05030F");
      if (role === "trait") v = v.replace(/var\(--ink\)/g, "var(--edge)");
      if (prop === "stroke" && /^#fff/i.test(v)) v = "#0D0824";
      if (prop === "color") v = v.replace(/^var\(--main\)/, "color-mix(in oklab, var(--main), #fff 55%)");
    }
    return pre + prop + sep + v;
  });
}

/** Les couleurs citées dans le code de l'interface. */
export function code(id: StyleId, path: string, text: string): string {
  if (id === "original") return text;
  const map = painter(id), keep = id === "neon" && /screens|cast|app\.ts/.test(path);
  let t = text.replace(/((?:fill|stroke|background|color)[=:]\s*\\?["'`]?|["'`])#([0-9a-f]{8}|[0-9a-f]{6}|fff|000)(?=["'`\\;)])/gi, (m: string, pre: string, h: string) => {
    if (keep && !/^f{3,}/i.test(h) && !isInk("#" + long(h).slice(0, 6))) return m;
    return pre + map(h, /^stroke/.test(pre) ? "trait" : /^color/.test(pre) ? "texte" : "autre");
  });
  if (id === "papier" && path.endsWith("draw.ts")) t = t.replace('stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`', 'stroke-width="${w * 0.6}" stroke-linecap="round" stroke-linejoin="round"`');
  // Le halo blanc des nombres devient un halo de nuit.
  if (id === "neon") t = t.replace(/stroke="#fff[^"]*"(?=[^`]{0,60}paint-order)/gi, 'stroke="#0D0824"').replace(/(paint-order="stroke"[^`]{0,40})stroke="#fff[^"]*"/gi, '$1stroke="#0D0824"').replace(/stroke="\$\{INK\}"(?=[^`]{0,40}paint-order)/g, 'stroke="#0D0824"');
  return t;
}

/** La partie du contenu qui porte des couleurs : personnages, décors, avatars. */
export type Painted = Pick<Content, "characters" | "scenes" | "avatars">;
export function paint(id: StyleId, content: Content): Painted {
  const { characters, scenes, avatars } = content;
  if (id === "original") return { characters, scenes, avatars };
  const map = painter(id);
  /** unique : deux couleurs différentes restent différentes, même dans une petite palette. */
  const pass = <T>(value: T, unique: boolean): T => {
    const used = new Map<string, string>();
    return JSON.parse(JSON.stringify(value).replace(/"#([0-9A-Fa-f]{6})"/g, (_m, h: string) => {
      let x = map(h, "autre");
      while (unique && used.has(x) && used.get(x) !== h) x = x.slice(0, 5) + ((parseInt(x.slice(5), 16) + (x > "#808080" ? -3 : 3) + 256) % 256).toString(16).padStart(2, "0").toUpperCase();
      used.set(x, h);
      return `"${x}"`;
    })) as T;
  };
  return { characters: id === "neon" ? characters : pass(characters, true), scenes: pass(scenes, false), avatars: id === "neon" ? avatars : pass(avatars, true) };
}
