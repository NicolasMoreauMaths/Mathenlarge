declare module "virtual:content" { const content: import("../content/types.ts").Content; export default content; }
declare module "virtual:art" { const art: Record<string, string>; export default art; }
declare module "virtual:decor" { const decor: Record<string, string>; export default decor; }
declare module "virtual:cast" { const cast: Record<string, Record<string, { src: string; box: [number, number, number, number]; outfits?: Record<string, string> }>>; export default cast; }
declare module "virtual:style" { const style: { id: import("../styles/index.ts").StyleId; ink: string }; export default style; }
