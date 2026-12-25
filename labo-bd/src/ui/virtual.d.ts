declare module "virtual:content" { const c: import("../content/types.ts").Content; export default c; }
declare module "virtual:icons" { const i: Record<string, string>; export default i; }
declare module "virtual:images" { const m: { cast: Record<string, number[]>; stage: Record<string, number[]>; zones: Record<string, number[]>; props: Record<string, number[]>; clues: Record<string, number[]>; logo: number[] }; export default m; }
interface Window { mlXpAteliers?: { crediter(jeu: string, succes: Record<string, number>): number } }
