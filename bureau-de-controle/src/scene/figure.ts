// Dessine un personnage en SVG à partir de sa description (visitors.json).
// Un seul dessin en pied ; le guichet n'en montre que le buste. Les couleurs
// sont contrôlées par le schéma, rien d'autre du JSON n'entre dans le SVG.

import type { Look } from "../schemas/visitors.ts";

const INK = "#1f2421";
const LINE = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const shape = (d: string, fill: string, extra = LINE) => `<path d="${d}" fill="${fill}" ${extra}/>`;
const stroke = (d: string, color = INK, width = 3.5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number, fill: string, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const dots = (list: [number, number, number][], fill: string) => list.map(([x, y, r]) => dot(x, y, r, fill, LINE)).join("") + list.map(([x, y, r]) => dot(x, y, r - 1.5, fill)).join("");

const HEAD: Record<Look["head"], string> = {
  human: "M62 80 Q62 42 100 42 Q138 42 138 80 L137 98 Q132 130 100 132 Q68 130 63 98Z",
  robot: "M62 50 H138 Q144 50 144 56 V122 Q144 128 138 128 H62 Q56 128 56 122 V56 Q56 50 62 50Z",
  cat: "M60 78 L58 34 L82 52 Q100 47 118 52 L142 34 L140 78 Q150 126 100 128 Q50 126 60 78Z",
  alien: "M50 74 Q50 28 100 28 Q150 28 150 74 Q148 112 100 134 Q52 112 50 74Z",
};
const FRINGE = "M61 86 Q54 38 100 36 Q146 38 139 86 Q134 64 120 60 Q98 68 80 58 Q66 66 61 86Z";

/** Cheveux : [derrière la tête, devant la tête]. */
const HAIR: Record<Look["hair"], (c: string) => [string, string]> = {
  none: () => ["", ""],
  short: (c) => ["", shape(FRINGE, c)],
  spiky: (c) => ["", shape("M61 84 L56 52 L70 54 L70 32 L86 42 L98 22 L110 40 L128 28 L130 50 L145 50 L139 84 L128 62 L112 68 L100 58 L86 68 L74 62Z", c)],
  curly: (c) => [dots([[60, 82, 13], [140, 82, 13]], c), dots([[62, 62, 14], [78, 46, 15], [100, 40, 16], [122, 46, 15], [138, 62, 14]], c)],
  afro: (c) => [dot(100, 66, 57, c, LINE), shape("M62 80 Q62 46 100 46 Q138 46 138 80 Q124 58 100 58 Q76 58 62 80Z", c, "")],
  bob: (c) => [shape("M50 118 Q44 34 100 32 Q156 34 150 118 Q142 126 130 120 L70 120 Q58 126 50 118Z", c), shape(FRINGE, c)],
  long: (c) => [shape("M48 168 Q42 34 100 32 Q158 34 152 168 Q126 178 100 170 Q74 178 48 168Z", c), shape(FRINGE, c)],
  bun: (c) => [dot(100, 28, 19, c, LINE), shape(FRINGE, c)],
  braids: (c) => [dots([[55, 98, 11], [51, 116, 11], [50, 134, 10], [51, 151, 9], [145, 98, 11], [149, 116, 11], [150, 134, 10], [149, 151, 9]], c), shape(FRINGE, c)],
};

const HAT: Record<Look["hat"], (c: string) => string> = {
  none: () => "",
  pirate: (c) => shape("M40 60 Q44 16 100 12 Q156 16 160 60 Q100 38 40 60Z", c) + dot(100, 30, 7.5, "#f4edd8") + stroke("M88 42 L112 34 M88 34 L112 42", "#f4edd8", 3),
  witch: (c) => shape("M70 54 Q88 14 116 -22 Q118 -4 112 4 Q126 24 132 54Z", c) + shape("M36 58 Q100 34 164 58 Q100 74 36 58Z", c) + stroke("M72 48 Q100 40 130 48", "#c58b1a", 6),
  chef: (c) => dots([[76, 20, 17], [124, 20, 17], [100, 10, 20]], c) + shape("M66 58 L68 24 Q100 34 132 24 L134 58 Q100 48 66 58Z", c),
  detective: (c) => shape("M66 54 Q64 14 86 14 Q100 22 114 14 Q136 14 134 54Z", c) + shape("M42 58 Q100 38 158 58 Q100 72 42 58Z", c) + stroke("M67 46 Q100 36 133 46", INK, 6),
  knight: (c) => shape("M100 20 Q120 -14 146 0 Q132 6 128 26Z", "#a63d32") + shape("M58 108 V72 Q58 26 100 24 Q142 26 142 72 V108 L130 112 V74 Q100 64 70 74 V112Z", c) + stroke("M100 26 V66"),
  astronaut: (c) => `<circle cx="100" cy="84" r="60" fill="#cfe3e6" fill-opacity=".1" stroke="${c}" stroke-width="8"/><circle cx="100" cy="84" r="64" fill="none" ${LINE}/>` + stroke("M60 60 Q68 44 84 38", "#ffffff", 5),
  headphones: (c) => stroke("M54 84 Q50 14 100 12 Q150 14 146 84", INK, 11) + stroke("M54 84 Q50 14 100 12 Q150 14 146 84", c, 5) + `<rect x="44" y="76" width="18" height="34" rx="7" fill="${c}" ${LINE}/><rect x="138" y="76" width="18" height="34" rx="7" fill="${c}" ${LINE}/>`,
  cap: (c) => shape("M60 60 Q60 20 100 20 Q140 20 140 60 Q100 48 60 60Z", c) + shape("M96 54 Q142 44 168 62 Q136 70 104 62Z", c),
  helmet: (c) => shape("M56 62 Q56 14 100 14 Q144 14 144 62Z", c) + stroke("M88 17 V58 M112 17 V58", INK, 3) + shape("M44 60 Q100 46 156 60 Q158 70 150 70 Q100 58 50 70 Q42 70 44 60Z", c),
  officer: (c) => shape("M52 26 Q100 -2 148 26 L138 56 Q100 44 62 56Z", c) + shape("M62 54 Q100 42 138 54 L142 66 Q100 78 58 66Z", INK) + shape("M100 16 L104 26 L115 26 L106 33 L110 43 L100 37 L90 43 L94 33 L85 26 L96 26Z", "#e3c76a", `stroke="${INK}" stroke-width="2"`),
  leaves: (c) => shape("M96 54 Q36 40 30 -8 Q86 0 98 52Z", c) + shape("M104 54 Q164 40 170 -8 Q114 0 102 52Z", c) + shape("M100 56 Q72 8 100 -30 Q128 8 100 56Z", c) + stroke("M100 50 V-6 M92 44 Q62 26 46 8 M108 44 Q138 26 154 8", INK, 2) + shape("M58 58 H142 L138 72 H62Z", "#b3653a"),
};

/** Le masque de la Confrérie ; le chat, lui, le porte relevé sur la tête. */
const MASK = dot(100, 90, 45, "#f4edd8", LINE) + dot(83, 88, 9, INK) + dot(117, 88, 9, INK) + dot(85, 86, 3, "#ffffff") + dot(119, 86, 3, "#ffffff")
  + stroke("M84 62 q8 -7 16 0 t16 0 M84 72 q8 -7 16 0 t16 0", "#a63d32", 4) + stroke("M82 112 Q100 124 118 112", INK, 3.5);

const EXTRA: Record<Look["extras"][number], (look: Look) => string> = {
  glasses: () => dot(83, 90, 13, "#ffffff", `fill-opacity=".25" ${LINE}`) + dot(117, 90, 13, "#ffffff", `fill-opacity=".25" ${LINE}`) + stroke("M96 89 H104 M70 87 L63 84 M130 87 L137 84"),
  freckles: () => ([[74, 104], [80, 108], [73, 111], [126, 104], [120, 108], [127, 111]] as const).map(([x, y]) => dot(x, y, 1.8, "#8a5a35")).join(""),
  patch: () => stroke("M62 70 L138 96", INK, 3) + shape("M104 78 H130 Q132 102 117 104 Q104 100 104 78Z", INK),
  beard: (l) => shape("M64 98 Q70 142 100 144 Q130 142 136 98 Q124 112 100 108 Q76 112 64 98Z", l.hair_color),
  moustache: (l) => shape("M100 106 Q86 98 74 112 Q88 118 100 110 Q112 118 126 112 Q114 98 100 106Z", l.hair_color),
  scarf: (l) => shape("M66 132 Q100 150 134 132 L138 148 Q100 170 62 148Z", l.head === "cat" ? "#a63d32" : l.accent) + shape("M112 152 L132 146 L138 190 L116 194Z", l.head === "cat" ? "#a63d32" : l.accent),
  fangs: () => shape("M91 113 L94 121 L97 114Z M103 114 L106 121 L109 113Z", "#ffffff", `stroke="${INK}" stroke-width="1.5"`),
  wrinkles: () => stroke("M70 100 Q73 104 71 108 M130 100 Q127 104 129 108 M88 70 Q100 67 112 70", INK, 1.6),
  earrings: (l) => dot(62, 106, 4.5, l.accent, `stroke="${INK}" stroke-width="2"`) + dot(138, 106, 4.5, l.accent, `stroke="${INK}" stroke-width="2"`),
  mask: (l) => (l.head === "cat" ? `<g transform="translate(62 -26) rotate(12) scale(.62)">${MASK}</g>` : MASK),
  // lunettes, gros nez et moustache en balai
  disguise: () => dot(82, 88, 14, "#ffffff", `fill-opacity=".3" ${LINE}`) + dot(118, 88, 14, "#ffffff", `fill-opacity=".3" ${LINE}`) + stroke("M96 86 H104 M68 85 L62 82 M132 85 L138 82", INK, 5)
    + shape("M70 118 Q72 102 100 104 Q128 102 130 118 L122 114 L116 121 L108 115 L100 122 L92 115 L84 121 L78 114Z", "#5a3a20") + shape("M94 88 Q84 106 92 110 Q100 114 108 110 Q116 106 106 88 Q100 84 94 88Z", "#e79a86"),
};

const TORSO = "M34 296 L36 196 Q38 160 76 152 Q100 160 124 152 Q162 160 164 196 L166 296Z";

function clothes(l: Look): string {
  const base = shape(TORSO, l.top_color);
  const arms = stroke("M60 206 L58 294 M140 206 L142 294", INK, 3);
  const detail: Record<Look["top"], string> = {
    plain: "",
    stripes: [178, 204, 230, 256, 282].map((y) => stroke(`M${y < 190 ? 48 : 40} ${y} H${y < 190 ? 152 : 160}`, l.accent, 9)).join("") + shape(TORSO, "none"),
    shirt: shape("M78 150 L100 178 L122 150 L132 160 L108 190 L100 180 L92 190 L68 160Z", l.accent) + stroke("M100 184 V294", INK, 2.5),
    hoodie: shape("M66 156 Q100 196 134 156 Q128 144 100 150 Q72 144 66 156Z", l.top_color) + stroke("M88 178 V204 M112 178 V204", l.accent, 4) + shape("M72 236 H128 L136 270 H64Z", l.top_color),
    coat: shape("M76 152 L100 296 L124 152 Q100 162 76 152Z", l.accent) + shape("M74 152 L62 178 L78 186 L74 196 L100 262 L126 196 L122 186 L138 178 L126 152 L100 222Z", l.top_color) + stroke("M100 262 V296", INK, 3),
    jersey: stroke("M42 178 Q50 190 60 206 M158 178 Q150 190 140 206", l.accent, 8) + `<text x="100" y="246" text-anchor="middle" font-family="Courier Prime, monospace" font-weight="700" font-size="58" fill="${l.accent}">1</text>` + shape(TORSO, "none"),
    apron: shape("M74 176 H126 L132 296 H68Z", l.accent === "#f4edd8" ? "#ffffff" : "#f4f1e6") + stroke("M74 176 L80 153 M126 176 L120 153", INK, 4) + shape("M80 160 Q100 178 120 160 L112 178 L100 172 L88 178Z", l.accent),
  };
  return base + detail[l.top] + arms;
}

/** Yeux et bouches ; la feuille de style montre l'humeur du moment. */
function face(l: Look): string {
  const eye = (x: number) => l.head === "alien" ? `<ellipse cx="${x}" cy="84" rx="13" ry="18" transform="rotate(${x < 100 ? -18 : 18} ${x} 84)" fill="${INK}"/>${dot(x + 4, 77, 4, "#ffffff")}`
    : l.head === "robot" ? `<rect x="${x - 10}" y="78" width="20" height="20" rx="3" fill="#24302f" ${LINE}/><rect x="${x - 4}" y="84" width="8" height="8" fill="#f3e36b"/>`
      : `<ellipse cx="${x}" cy="90" rx="${l.head === "cat" ? 6 : 5}" ry="${l.head === "cat" ? 9 : 6.8}" fill="${INK}"/>${dot(x + 1.6, 87, 1.9, "#ffffff")}`;
  const y = l.head === "alien" ? 112 : 114;
  const mouth = (mood: string, d: string, fill = "none") => `<g class="m ${mood}">${shape(d, fill)}</g>`;
  const brows = l.head === "human" ? `<g class="brows">${stroke("M75 76 Q83 72 91 76 M109 76 Q117 72 125 76", INK, 3.2)}</g>` : "";
  const nose = l.head === "human" ? stroke("M100 92 Q105 100 98 102", INK, 2.4)
    : l.head === "cat" ? shape("M94 101 H106 L100 108Z", "#8a4b3c") + stroke("M66 104 L42 100 M66 110 L42 112 M134 104 L158 100 M134 110 L158 112", INK, 2) : "";
  return `<g class="eyes">${eye(83)}${eye(117)}</g>${brows}${nose}`
    + mouth("neutral", `M90 ${y} H110`) + mouth("happy", `M84 ${y - 3} Q100 ${y + 15} 116 ${y - 3}Z`, "#ffffff")
    + mouth("sad", `M87 ${y + 5} Q100 ${y - 7} 113 ${y + 5}`) + mouth("shocked", `M93 ${y + 1} a7 7.5 0 1 0 14 0 a7 7.5 0 1 0 -14 0Z`, "#5a2420");
}

/** `view` : le buste pour le guichet, le personnage en pied pour la file. */
export function figureSvg(l: Look, view: "bust" | "full"): string {
  const [back, front] = HAIR[l.hair](l.hair_color);
  const neck = l.head === "cat" ? "" : shape("M86 122 H114 V160 Q100 168 86 160Z", l.skin);
  const antennas = l.head === "robot" ? stroke("M100 50 V26") + dot(100, 20, 7, l.accent, LINE) + `<rect x="46" y="78" width="10" height="24" fill="${l.accent}" ${LINE}/><rect x="144" y="78" width="10" height="24" fill="${l.accent}" ${LINE}/>`
    : l.head === "alien" ? stroke("M76 36 Q68 14 56 8 M124 36 Q132 14 144 8") + dot(55, 7, 7, l.accent, LINE) + dot(145, 7, 7, l.accent, LINE) : "";
  const ears = l.head === "human" && !["bob", "long"].includes(l.hair) ? dot(62, 92, 8, l.skin, LINE) + dot(138, 92, 8, l.skin, LINE) : "";
  const legs = `<g class="legs">${shape("M62 292 H96 L94 392 H66Z", "#39413f")}${shape("M104 292 H138 L134 392 H106Z", "#39413f")}${shape("M56 392 H96 V406 H50 Q50 396 56 392Z", INK)}${shape("M104 392 H144 Q150 396 150 406 H104Z", INK)}</g>`;
  const belly = l.head === "cat" ? shape("M72 170 Q100 158 128 170 L132 296 H68Z", l.accent, "") : "";
  // l'ombre d'un côté donne du volume sans dégradé
  const shade = `<path d="M118 44 Q138 50 138 80 L137 98 Q132 130 100 132 Q126 116 126 84 Q126 60 118 44Z" fill="#000" opacity=".1"/>`;
  const extras = (list: Look["extras"]) => l.extras.filter((e) => list.includes(e)).map((e) => EXTRA[e](l)).join("");
  return `<svg viewBox="${view === "bust" ? "6 -28 188 238" : "0 -30 200 440"}" aria-hidden="true" focusable="false">`
    + (view === "full" ? legs : "") + `<g transform="translate(0 10)">${back}</g>` + (l.top === "coat" || l.top === "shirt" ? neck + clothes(l) + neck : clothes(l) + neck) + belly
    + `<g class="head" transform="translate(0 10)">${antennas}${ears}${shape(HEAD[l.head], l.skin)}${l.head === "human" ? shade : ""}${extras(["beard", "freckles", "wrinkles"])}${face(l)}${front}${extras(["moustache", "fangs", "patch", "glasses", "earrings", "disguise", "mask"])}${HAT[l.hat](l.hat_color)}</g>`
    + extras(["scarf"]) + "</svg>";
}
