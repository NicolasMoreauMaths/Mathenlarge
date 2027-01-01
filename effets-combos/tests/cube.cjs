// Essai des effets du Cube dans un vrai navigateur : npm run essai (Playwright doit être installé sur la machine)
const { lancer, ouvrir: neuve, sansCarte, verifie } = require("./outils.cjs");

lancer("jeu_cube.html", (b, url) => {
  const ouvrir = async (o = {}) => {
    const p = await neuve(b, url, o);
    if (o.attend !== null) await p.waitForFunction((e) => __cube.Plus.etat === e, o.attend ?? "pret", { timeout: 15000 });
    await p.click(".carte >> nth=" + (o.mode || 0));
    return p;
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
      // 90 px : la rangée dépasse nettement le seuil du quart de tour, même sans élan (pendant les effets, la machine d'essai
      // peut mettre plus de 70 ms à relâcher la souris, et le jeu compte alors l'élan comme nul)
      await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 90, y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(600);
      verifie("on peut toujours glisser sur le cube", (await p.evaluate(() => __cube.hist().length)) === n0 + 1);
      // nos calculs seuls, à la médiane : l'envoi des images dépend de la carte graphique, simulée ici par le processeur
      const cout = await p.evaluate(() => {
        const a = __cube.Plus.api, s = a.s, vrai = s.rendu.render, copier = a.copierCube, temps = [], t0 = performance.now();
        s.rendu.render = a.copierCube = () => {};
        for (let i = 0; i < 121; i++) { const t = performance.now(); a.image(t0 + i * 16.7, false); temps.push(performance.now() - t); }
        s.rendu.render = vrai; a.copierCube = copier; a.dernier = performance.now();
        return { ms: temps.sort((x, y) => x - y)[60], particules: s.vives.length };
      });
      console.log("       calculs par image au niveau maximal :", cout.ms.toFixed(2), "ms,", cout.particules, "particules"); verifie("calculs par image sous 2 ms, avec des particules", cout.ms < 2 && cout.particules > 50);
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
        ["sans carte graphique", { force: false, avant: sansCarte, attend: "non" }],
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
  return essais;
});
