// Pictogrammes nommés dans les données → tracés de Phosphor (licence MIT).
export const CONTENT_ICONS: Record<string, string> = {
  flamme: "fire", fusee: "rocket-launch", epees: "sword",
  case: "film-strip", cle: "key", oeil: "eye", chrono: "timer", loupe: "magnifying-glass", eclair: "lightning", plume: "feather", diamant: "diamond", "cle-anglaise": "wrench", noeud: "gift",
  cape: "shield-star", medaille: "medal", album: "books", etoile: "star", couronne: "crown", fleche: "arrow-fat-up", pansement: "bandaids", equipe: "users-three",
  fleches: "arrows-out-cardinal", bulle: "chat-circle-text", boucle: "repeat", plus: "plus-circle", boite: "package", drapeau: "flag", piece: "puzzle-piece",
};
/** Pictogrammes de l'interface. */
export const UI_ICONS = [
  "speaker-high", "speaker-slash", "house", "play", "pause", "skip-forward", "skip-back", "stop", "arrow-left", "arrow-right", "arrow-counter-clockwise", "arrow-clockwise", "arrow-u-up-left",
  "x", "check", "lightbulb", "trash", "book-open", "trophy", "lock-key", "star", "magnifying-glass", "flashlight", "hand-pointing", "translate", "question", "arrows-clockwise", "eye", "notebook", "copy", "flag", "warning", "map-trifold",
  "users-three", "arrow-fat-up", "arrow-fat-down", "caret-up", "caret-down", "info", "backspace", "corners-out", "corners-in", "footprints", "list-numbers", "package", "wrench", "gear-six",
  "sword", "moon", "eraser", "prohibit", "puzzle-piece", "timer", "camera", "image", "t-shirt", "sparkle", "film-strip", "megaphone", "paint-brush", "download-simple", "plus", "floppy-disk", "person", "tree", "chat-circle-text", "lightning", "shuffle", "device-mobile",
] as const;
export type UiIcon = (typeof UI_ICONS)[number];
