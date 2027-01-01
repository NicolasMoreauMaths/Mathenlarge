// Construit le vrai jeu Press'Maths dans une autre direction artistique. Le jeu de calculware/ n'est jamais modifié :
// tout se passe sur une copie. Questions, règles et textes sont ceux du jeu, à l'identique.
//   node construire.mjs <theme|tous> <dossier de sortie>     (npm ci dans calculware/, puis npm i --no-save roughjs)
//   Python : pip install numpy scipy pillow fonttools brotli
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { THEMES, isInk, lch } from "./themes.mjs";

const run = promisify(execFile), ICI = dirname(fileURLToPath(import.meta.url));
const JEU = resolve(process.env.JEU ?? join(ICI, "..", "..", "calculware")), [, , which = "tous", dest = join(tmpdir(), "press-maths-da")] = process.argv;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(join(d, f.name)) : [join(d, f.name)]));
const long = (h) => (h.length < 6 ? [...h].map((c) => c + c).join("") : h).toUpperCase();

async function make(id) {
  const T = THEMES[id], dir = join(tmpdir(), "pmda-" + id), css = id === "original" ? "" : readFileSync(join(ICI, "styles", id + ".css"), "utf8");
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  cpSync(join(JEU, "src"), join(dir, "src"), { recursive: true }); cpSync(join(JEU, "package.json"), join(dir, "package.json")); symlinkSync(join(JEU, "node_modules"), join(dir, "node_modules"));
  const src = join(dir, "src"), map = (h, role) => { const x = long(h), a = x.slice(6); return T.map("#" + x.slice(0, 6), role) + a; };

  if (id !== "original") {
  // 1. Les feuilles de style : chaque couleur selon ce qu'elle peint.
  const roleOf = (p) => (/^(background|--tint|--paper|--sky|--floor)/.test(p) ? "fond" : /shadow|filter/.test(p) ? "ombre" : /^(border|outline|stroke)/.test(p) ? "trait" : /^(color|fill|-webkit-text)/.test(p) ? "texte" : "autre");
  for (const f of readdirSync(join(src, "ui")).filter((x) => x.endsWith(".css") && x !== "main.css")) {
    const p = join(src, "ui", f);
    writeFileSync(p, readFileSync(p, "utf8").replace(/(^|[{;\s])(--?[\w-]+|[a-z][\w-]*)(\s*:\s*)([^;{}]+)(?=[;}])/g, (all, pre, prop, sep, value) => {
      const role = roleOf(prop);
      let v = value.replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi, (m, h) => { const x = long(h); if (x === "00000000" || x.startsWith("000000") || (x.length === 8 && role !== "texte")) return m; return map(h, role); });
      v = T.css?.(prop, v, role) ?? v;
      if (id === "papier" && role === "ombre") v = v.replace(/(-?[\d.]+(?:px|em)?|var\(--drop\)) (-?[\d.]+(?:px|em)?|var\(--drop\)) 0 (var\(--ink\)|#35264A)/g, "$1 $2 9px #35264A66");
      if (id === "papier" && role === "trait") v = v.replace(/var\(--ink\)|#35264A\b/g, "var(--edge)");
      if (id === "neon") {
        if (role === "fond") v = v.replace(/var\(--ink\)/g, "#090616").replace(/var\(--(main|accent|gold|go|good|bad|win)\)/g, "color-mix(in oklab, var(--$1) 38%, #0D0824)").replace(/#fff(?=[ ,)])/gi, "#0D0824");
        if (role === "ombre") v = v.replace(/var\(--ink\)/g, "#05030F");
        if (role === "trait") v = v.replace(/var\(--ink\)/g, "var(--edge)");
        if (prop === "stroke" && /^#fff/i.test(v)) v = "#0D0824";
        if (prop === "color") v = v.replace(/^var\(--main\)/, "color-mix(in oklab, var(--main), #fff 55%)");
      }
      return pre + prop + sep + v;
    }));
  }
  writeFileSync(join(src, "ui", "main.css"), readFileSync(join(src, "ui", "main.css"), "utf8") + `\n@import "./da.css";\n`);
  const tile = join(ICI, "matieres", "grain.webp");
  writeFileSync(join(src, "ui", "da.css"), css.replace(/__GRAIN__/g, `data:image/webp;base64,${readFileSync(tile).toString("base64")}`));

  // 2. Les couleurs citées dans le code des gestes, puis dans les données (décors, habillages).
  for (const f of walk(join(src, "ui")).filter((x) => x.endsWith(".ts"))) {
    const keep = id === "neon" && /screens|cast|app\.ts/.test(f);
    let t = readFileSync(f, "utf8").replace(/((?:fill|stroke|background|color)[=:]\s*\\?["'`]?|["'`])#([0-9a-f]{8}|[0-9a-f]{6}|fff|000)(?=["'`\\;)])/gi, (m, pre, h) => { const role = /^stroke/.test(pre) ? "trait" : /^color/.test(pre) ? "texte" : "autre"; if (keep && !/^f{3,}/i.test(h) && !isInk("#" + long(h).slice(0, 6))) return m; return pre + map(h, role); });
    if (id === "papier" && f.endsWith("draw.ts")) t = t.replace('stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`', 'stroke-width="${w * 0.6}" stroke-linecap="round" stroke-linejoin="round"`');
    writeFileSync(f, t);
  }
  // Le halo blanc des nombres devient un halo de nuit.
  if (id === "neon") for (const f of walk(join(src, "ui")).filter((x) => x.endsWith(".ts"))) writeFileSync(f, readFileSync(f, "utf8").replace(/stroke="#fff[^"]*"(?=[^`]{0,60}paint-order)/gi, 'stroke="#0D0824"').replace(/(paint-order="stroke"[^`]{0,40})stroke="#fff[^"]*"/gi, '$1stroke="#0D0824"').replace(/stroke="\$\{INK\}"(?=[^`]{0,40}paint-order)/g, 'stroke="#0D0824"'));
  const pal = (f) => { const used = new Map(), one = (h) => { let x = map(h, "autre"); while (used.has(x) && used.get(x) !== h) x = x.slice(0, 5) + ((parseInt(x.slice(5), 16) + (x > "#808080" ? -3 : 3) + 256) % 256).toString(16).padStart(2, "0").toUpperCase(); used.set(x, h); return x; }; // deux personnages ne partagent jamais une couleur
    const p = join(src, "data", f); writeFileSync(p, readFileSync(p, "utf8").replace(/"#([0-9A-Fa-f]{6})"/g, (m, h) => `"${f === "scenes.json" ? map(h, "autre") : one(h)}"`)); };
  pal("scenes.json"); if (id !== "neon") { pal("characters.json"); pal("avatars.json"); }

  // 3. Les dessins, les personnages, les polices.
  const env = { ...process.env, ROUGH: join(JEU, "node_modules", "roughjs") }, art = join(dir, "art.json"), fonts = join(src, "assets", "polices");
  const U = "U+20-7E,U+A0-17F,U+2B0-2FF,U+2010-2027,U+2030-203A,U+2070-209F,U+20AC,U+2190-2199,U+2200-22FF,U+25A0-25FF,U+2713-2718";
  const font = (k) => run("pyftsubset", [join(ICI, "polices", `${id}-${k}.ttf`), `--unicodes=${id === "papier" && k === "titre" ? U.replace("U+A0-17F", "U+A0-D6,U+D8-17F") : U}`, "--flavor=woff2", "--layout-features=*", `--output-file=${join(fonts, k + ".woff2")}`]);
  await Promise.all([run("node", [join(ICI, "dessins.cjs"), join(src, "assets", "objets"), art, id], { env }), run("python3", [join(ICI, "personnages.py"), join(src, "assets"), id]), font("titre"), font("texte")]);
  for (const [k, v] of Object.entries(JSON.parse(readFileSync(art, "utf8")))) writeFileSync(join(src, "assets", "objets", k + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">${v}</svg>`);

  }
  // 4. La page : sans script du site ni installation, avec la trame d'impression.
  const page = join(src, "ui", "index.html");
  writeFileSync(page, readFileSync(page, "utf8").replace(/<script src="\.\.[^>]*><\/script>\s*/g, "").replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\s*/g, "")
    .replace("<body>", `<body class="da-${id}">\n<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="pm-trame" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="1.5" cy="1.5" r=".85" fill="#1E2C7A"/></pattern></defs></svg>`));
  const main = join(src, "ui", "main.ts");
  writeFileSync(main, readFileSync(main, "utf8").replace(/^if \("serviceWorker".*$/m, "") + `\nimport { play } from "./screens/play.ts";\nObject.assign(window, { __pm: { app, play } }); // pour les captures\n`);
  const title = join(src, "ui", "screens", "title.ts");
  writeFileSync(title, readFileSync(title, "utf8").replace('href: "../index.html"', 'href: "#", onclick: (e: Event) => { e.preventDefault(); parent.postMessage("pm-da:retour", "*"); }').replace('t("title.site"))', '"Les autres DA")').replace('t("title.site_label")', '"Revenir aux autres directions artistiques"'));
  const { renderGame } = await import(pathToFileURL(join(src, "scripts", "build.ts")).href), { html } = await renderGame();
  mkdirSync(dest, { recursive: true }); writeFileSync(join(dest, id + ".html"), html);
  console.log(`✓ ${id}.html (${(html.length / 1e6).toFixed(1)} Mo)`);
}
await Promise.all((which === "tous" ? Object.keys(THEMES) : which.split(",")).map(make));
