// JSXGraph (tracé des figures) contient bien plus que ce dont le jeu a besoin
// (3D, curseurs, tableur, export…). À la construction, on n'assemble que les
// modules utiles : la bibliothèque reste intacte dans node_modules.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "esbuild";

const LIB = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "node_modules", "jsxgraph", "src");
const MODULES = [
  "utils/env", "base/constants", "utils/type", "utils/xml", "utils/event", "utils/expect", "math/math", "math/numerics", "math/geometry",
  "renderer/abstract", "base/board", "options", "jsxgraph", "base/element", "base/coords", "base/coordselement", "base/point", "base/line",
  "base/circle", "base/polygon", "base/curve", "element/arc", "element/sector", "base/composition", "element/composition", "base/text",
  "base/ticks", "base/transformation", "utils/color", "utils/uuid", "utils/encoding", "renderer/svg",
];

export const jsxgraph: Plugin = {
  name: "jsxgraph-utile",
  setup(b) {
    b.onResolve({ filter: /^jsxgraph$/ }, () => ({ path: "jsxgraph", namespace: "jsxgraph" }));
    b.onLoad({ filter: /.*/, namespace: "jsxgraph" }, () => ({
      contents: `import JXG from "./jxg.js";\n${MODULES.map((m) => `import "./${m}.js";`).join("\n")}\nexport default JXG;`,
      loader: "js", resolveDir: LIB,
    }));
  },
};
