declare module "virtual:content" { const raw: import("../content/types.ts").RawContent; export default raw; }
declare module "virtual:art" { const art: Record<string, string>; export default art; }
declare module "virtual:decor" { const decor: Record<string, string>; export default decor; }
declare module "virtual:cast" { const cast: Record<string, Record<string, { src: string; box: [number, number, number, number] }>>; export default cast; }
