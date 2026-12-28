import type { Robot } from "../moteur/regles.ts";
/** Couleurs du décor selon l'heure du quartier. Les machines restent vermillon et les robots gardent leur couleur : on les reconnaît partout. */
export interface Ciel { haut: string; bas: string; soleil: string; force: number; ambiance: string; sol: string; ambiant: number; dalle: string; joint: string; parvis: string; mur: string; detail: string; verre: string; accent: string; lueur: number; trait: string; angle: [number, number, number]; sombre?: boolean }
export const CIELS: Record<string, Ciel> = {
  matin: { haut: "#cfe0f6", bas: "#f6f1ea", soleil: "#fff1dc", force: 2.5, ambiance: "#ffffff", sol: "#aebddb", ambiant: 1.65, dalle: "#fbfaf7", joint: "#c3cbd9", parvis: "#e6eaf1", mur: "#ffffff", detail: "#d3dae6", verre: "#8fb4e6", accent: "#dfe6f0", lueur: 0, trait: "#1b2030", angle: [-5, 9, 4] },
  midi: { haut: "#bfe6dc", bas: "#f3f6e6", soleil: "#fff6d8", force: 2.6, ambiance: "#fbfff4", sol: "#a3cdbd", ambiant: 1.6, dalle: "#fbfcf6", joint: "#bcd3c4", parvis: "#dcecdf", mur: "#ffffff", detail: "#cfe0d6", verre: "#84c4ba", accent: "#58b98a", lueur: 0, trait: "#16302a", angle: [4, 10, 5] },
  brume: { haut: "#8ea2bd", bas: "#cfd8e2", soleil: "#e2ecff", force: 1.5, ambiance: "#dfe8f6", sol: "#7f91ad", ambiant: 1.9, dalle: "#e9eef4", joint: "#a3b0c3", parvis: "#bcc8d6", mur: "#e4eaf1", detail: "#a9b6c8", verre: "#ffd98a", accent: "#8fa0b8", lueur: .55, trait: "#1c2738", angle: [-4, 9, 6] },
  soir: { haut: "#ff9d78", bas: "#ffe3bf", soleil: "#ffb36b", force: 3, ambiance: "#fff0e6", sol: "#c88fa8", ambiant: 1.35, dalle: "#fff4e8", joint: "#e3b8a2", parvis: "#f7d3ba", mur: "#fff3e6", detail: "#eab9a0", verre: "#ffcf7a", accent: "#f7a27f", lueur: .35, trait: "#3a1c2c", angle: [-7, 5.5, 3] },
  nuit: { haut: "#0f1436", bas: "#39408c", soleil: "#a9b8ff", force: 1.7, ambiance: "#8f9cff", sol: "#252b66", ambiant: 1.5, dalle: "#6a74c4", joint: "#2b3170", parvis: "#2d3374", mur: "#4c559f", detail: "#353c80", verre: "#ffdc7c", accent: "#5a63b8", lueur: 1.1, trait: "#f3f4ff", angle: [5, 9, 5], sombre: true },
};
export const COULEURS: Record<Robot, string> = { vecto: "#185cff", miro: "#00a896", pivo: "#f5a300", compa: "#7e4cff", zoom: "#ff4fa0", rayo: "#4fae1c" };
export const VERMILLON = "#ff3b1f";
