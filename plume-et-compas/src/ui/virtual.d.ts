declare module "virtual:content" {
  import type { RawContent } from "../content/types.ts";
  const data: { raw: RawContent; template: unknown };
  export default data;
}
declare module "virtual:assets" {
  const svgs: Record<string, string>;
  export default svgs;
}
