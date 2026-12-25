// Essai des effets dans un vrai navigateur : node tests/essai.cjs (Playwright doit être installé sur la machine)
const { chromium } = require("playwright");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, join } = require("node:path");
const RACINE = join(__dirname, "..", ".."), TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const serveur = createServer(async (q, r) => { try { const f = decodeURIComponent(new URL(q.url, "http://x").pathname); const d = await readFile(join(RACINE, f)); r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(d); } catch { r.writeHead(404); r.end(); } });
let rates = 0;
const verifie = (nom, ok, detail = "") => { if (!ok) rates++; console.log(ok ? "  ok   " : "  RATÉ ", nom, ok ? "" : detail); };

(async () => {
  await new Promise((ok) => serveur.listen(0, ok));
  const url = `http://localhost:${serveur.address().port}/jeu_cube.html`;
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ouvrir = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: 900, height: 600 }, ...o.contexte }), p = await c.newPage(), erreurs = [];
    p.on("pageerror", (e) => erreurs.push(e.message));
    if (o.force !== false) await p.addInitScript(() => { window.__effetsForces = true; });
    if (o.avant) await p.addInitScript(o.avant);
    if (o.route) await p.route("**/cube-effets/effets.js*", (r) => r.abort());
    await p.goto(url, { waitUntil: "load" });
    if (o.attend !== null) await p.waitForFunction((e) => __cube.Plus.etat === e, o.attend ?? "pret", { timeout: 15000 });
    await p.click(".carte >> nth=" + (o.mode || 0));
    return Object.assign(p, { erreurs, fin: () => c.close() });
  };
  const combo = (p, n) => p.evaluate((n) => { const P = __cube.Panache; P.combo = n - 1; P.fen = 0; P.bon(5, "R", {}); }, n);
  const etat = (p) => p.evaluate(() => ({ opacite: __cube.vue.cv.style.opacity, toiles: document.querySelectorAll(".toile-effets").length, niv: __cube.Plus.api && __cube.Plus.api.niv, etat: __cube.Plus.etat, pops: __cube.vue.pops.length }));

  const essais = {
    async "combo, gestes et retour au calme"() {
      const p = await ouvrir(); let e;
      for (const [n, niv] of [[7, 0], [8, 1], [16, 2], [24, 3], [50, 4], [100, 5]]) { await combo(p, n); e = await etat(p); verifie(`combo ${n} : niveau ${niv}`, e.niv === niv, JSON.stringify(e)); }
      await p.waitForTimeout(250);
      e = await etat(p); verifie("le cube est recopié pendant les effets", e.opacite === "0", JSON.stringify(e));
      const r = await p.locator("#cv").boundingBox(), n0 = await p.evaluate(() => __cube.hist().length);
      const x = r.x + r.width / 2 - 40, y = r.y + r.height / 2 + 20;
      await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 60, y, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(600);
      verifie("on peut toujours glisser sur le cube", (await p.evaluate(() => __cube.hist().length)) === n0 + 1);
      const cout = await p.evaluate(() => { const a = __cube.Plus.api, s = a.s, vrai = s.rendu.render; s.rendu.render = () => {}; const t0 = performance.now(); for (let i = 0; i < 120; i++) a.image(performance.now() + i * 16.7, false); const ms = (performance.now() - t0) / 120; s.rendu.render = vrai.bind(s.rendu); a.dernier = performance.now(); return { ms: +ms.toFixed(2), particules: s.vives.length }; });
      console.log("       calculs par image au niveau maximal :", cout.ms, "ms,", cout.particules, "particules"); verifie("calculs par image sous 4 ms", cout.ms < 4);
      await p.setViewportSize({ width: 700, height: 500 }); await combo(p, 101); await p.waitForTimeout(300);
      verifie("la toile suit la taille de la fenêtre", await p.evaluate(() => { const a = __cube.Plus.api; return a.s.w === document.getElementById("toile").clientWidth && a.copie.source.pixelWidth === __cube.vue.cv.width; }));
      await p.evaluate(() => __cube.Panache.casse(true)); await p.waitForFunction(() => __cube.vue.cv.style.opacity === "" && !__cube.Plus.api.s.vives.length, null, { timeout: 15000 }).catch(() => {});
      e = await etat(p); verifie("après le combo, le jeu reprend la main", e.opacite === "" && e.niv === 0, JSON.stringify(e));
      verifie("aucune erreur", !p.erreurs.length, p.erreurs.join(" | ")); await p.fin();
    },
    async "effets calmes, puis à fond"() {
      const p = await ouvrir(); await combo(p, 24); await p.waitForTimeout(200); await p.click("#btFx"); await p.waitForTimeout(150);
      let e = await etat(p); verifie("calmes : plus aucune toile, cube visible", e.toiles === 0 && e.opacite === "" && e.niv === null, JSON.stringify(e));
      await combo(p, 24); e = await etat(p); verifie("calmes : le mot s'affiche avec l'ancien dessin", e.pops > 0, JSON.stringify(e));
      await p.click("#btFx"); await p.waitForFunction(() => __cube.Plus.etat === "pret", null, { timeout: 10000 }); await combo(p, 24); await p.waitForTimeout(250);
      e = await etat(p); verifie("à fond : les effets reviennent", e.niv === 3 && e.opacite === "0" && e.toiles >= 1, JSON.stringify(e));
      verifie("aucune erreur", !p.erreurs.length, p.erreurs.join(" | ")); await p.fin();
    },
    async "appareils qui ne peuvent pas"() {
      const cas = [
        ["sans carte graphique", { force: false, avant: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { return /webgl/.test(t) ? null : g.call(this, t, ...r); }; }, attend: "non" }],
        ["fichier d'effets introuvable", { route: true, attend: "" }], ["moins d'animations demandées par l'appareil", { contexte: { reducedMotion: "reduce" }, attend: "" }],
      ];
      for (const [nom, o] of cas) { const p = await ouvrir(o); await p.waitForTimeout(900); await combo(p, 24); const e = await etat(p); verifie(nom + " : effets simples", e.pops > 0 && e.toiles === 0 && e.opacite === "" && !p.erreurs.length, JSON.stringify(e) + p.erreurs); await p.fin(); }
      const p = await ouvrir(); await combo(p, 24); await p.waitForTimeout(200);
      await p.evaluate(() => { __cube.Plus.api.s.toile.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext(); }); await p.waitForTimeout(500); await combo(p, 24);
      const e = await etat(p); verifie("carte graphique perdue en cours de jeu : effets simples", e.etat === "non" && e.toiles === 0 && e.opacite === "" && e.pops > 0 && !p.erreurs.length, JSON.stringify(e) + p.erreurs); await p.fin();
    },
    async "mode rythme : jouer, rater, quitter, rejouer"() {
      const p = await ouvrir({ mode: 2 }), jeu = () => p.waitForFunction(() => __cube.Rythme.etat === "joue", null, { timeout: 12000 });
      await p.click("#btJouer"); await jeu();
      await p.evaluate(() => { const R = __cube.Rythme; R.serie = 23; const n = R.notes[R.prochain]; R.t0 -= (n.t - R.temps()) * 1000; R.frappe(n.voie, n.t); }); await p.waitForTimeout(500);
      let e = await etat(p); verifie("une flèche réussie : combo 24 et piste en feu", e.niv === 3 && e.toiles === 2, JSON.stringify(e));
      await p.evaluate(() => { const R = __cube.Rythme; R.t0 -= (R.notes[R.prochain].t - R.temps() + 0.3) * 1000; }); await p.waitForTimeout(400);
      e = await etat(p); verifie("une flèche ratée : le combo retombe", e.niv === 0, JSON.stringify(e));
      await p.evaluate(() => __cube.Rythme.quitter()); await p.waitForTimeout(300); await p.click("#btJouer"); await jeu();
      e = await etat(p); verifie("on rejoue sans empiler les toiles", e.toiles === 2, JSON.stringify(e)); verifie("aucune erreur", !p.erreurs.length, p.erreurs.join(" | ")); await p.fin();
    },
  };
  await Promise.all(Object.entries(essais).map(async ([nom, f]) => { try { await f(); console.log("—", nom); } catch (x) { rates++; console.log("  RATÉ ", nom, x.message.slice(0, 300)); } }));
  await b.close(); serveur.close();
  console.log(rates ? `${rates} essai(s) raté(s)` : "Tout est bon."); process.exit(rates ? 1 : 0);
})();
