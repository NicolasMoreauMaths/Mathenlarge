// Les styles du jeu, au choix de l'élève (Réglages › Style du jeu). Le premier est celui de départ.
// Un style change les couleurs, les dessins, les polices et les finitions ; jamais une question ni une règle.
// Ajouter un style : voir LISEZMOI.md › Les styles.

export const STYLES = ["cahier", "original", "serigraphie", "papier", "neon", "pixel"] as const;
export type StyleId = (typeof STYLES)[number];
/** L'encre des personnages, le fond et le texte de la page en attendant que le style soit chargé. */
export const LOOKS: Record<StyleId, { ink: string; page: string; text: string }> = {
  cahier: { ink: "#23388F", page: "#FFFFFF", text: "#23388F" },
  original: { ink: "#14101C", page: "#FFC93C", text: "#14101C" },
  serigraphie: { ink: "#1E2C7A", page: "#F7F1E3", text: "#1E2C7A" },
  papier: { ink: "#35264A", page: "#F2B84B", text: "#35264A" },
  neon: { ink: "#120A2A", page: "#0D0824", text: "#F1ECFF" },
  pixel: { ink: "#181425", page: "#F0962E", text: "#181425" },
};
