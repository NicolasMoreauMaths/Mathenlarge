export type Role = "fond" | "texte" | "trait" | "ombre" | "autre";
export const THEMES: Record<string, { nom: string; ink: string; map: (hex: string, role?: Role) => string; css?: (prop: string, value: string, role: Role) => string }>;
export const isInk: (hex: string) => boolean;
