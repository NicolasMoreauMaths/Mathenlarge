// Ce que partagent les essais : un petit serveur, un navigateur, un compte des échecs
const { chromium } = require("playwright");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, join } = require("node:path");
const RACINE = join(__dirname, "..", ".."), TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const serveur = createServer(async (q, r) => { try { const f = decodeURIComponent(new URL(q.url, "http://x").pathname); const d = await readFile(join(RACINE, f)); r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(d); } catch { r.writeHead(404); r.end(); } });
let rates = 0;
const verifie = (nom, ok, detail = "") => { if (!ok) rates++; console.log(ok ? "  ok   " : "  RATÉ ", nom, ok ? "" : detail); };


/** Lance les essais en même temps, chacun dans sa page */
exports.lancer = async (page, preparer) => {
  await new Promise((ok) => serveur.listen(0, ok));
  const url = `http://localhost:${serveur.address().port}/${page}`;
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  await Promise.all(Object.entries(preparer(b, url)).map(async ([nom, f]) => { try { await f(); console.log("—", nom); } catch (x) { rates++; console.log("  RATÉ ", nom, x.message.slice(0, 300)); } }));
  await b.close(); serveur.close();
  console.log(rates ? `${rates} essai(s) raté(s)` : "Tout est bon."); process.exit(rates ? 1 : 0);
};
exports.verifie = verifie;
/** Ouvre une page neuve ; o : contexte, avant (script), force, route (le fichier d'effets n'arrive pas ; true, ou l'adresse de ce fichier) */
exports.ouvrir = async (b, url, o = {}) => {
  const c = await b.newContext({ viewport: { width: 900, height: 600 }, serviceWorkers: o.route ? "block" : "allow", ...o.contexte }), p = await c.newPage(), erreurs = [];
  p.on("pageerror", (e) => erreurs.push(e.message));
  if (o.force !== false) await p.addInitScript(() => { window.__effetsForces = true; });
  if (o.avant) await p.addInitScript(o.avant);
  if (o.route) await p.route(typeof o.route === "string" ? o.route : "**/effets-combos/effets.js*", (r) => r.abort());
  await p.goto(url, { waitUntil: "load" });
  return Object.assign(p, { erreurs, fin: () => c.close() });
};
exports.sansCarte = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { return /webgl/.test(t) ? null : g.call(this, t, ...r); }; };
