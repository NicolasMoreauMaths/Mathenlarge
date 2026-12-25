// Fabriqué avec la planche images/icones.webp : la place de chaque icône.

export const COLUMNS = 8, ROWS = 7;
export const ICONS = ["bill", "board", "bridge", "cake", "check", "clock", "coin", "doctor", "film", "gear", "gears", "guide", "heating", "help", "home", "lock", "meal", "medicine", "menu", "mute", "papers", "purse", "radio", "rent", "repair", "rules", "s-bridge", "s-crown", "s-drawer", "s-eye", "s-flag", "s-flame", "s-flames", "s-glue", "s-hundred", "s-leaf", "s-lock", "s-magnifier", "s-map", "s-mask", "s-person", "s-potato", "s-potion", "s-purse", "s-secret", "s-shelf", "s-sign", "s-stamp", "s-star", "s-ticket", "sound", "ticket", "trophy"] as const;
export type IconName = (typeof ICONS)[number];
