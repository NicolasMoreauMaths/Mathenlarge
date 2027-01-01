// Essai des grands effets de la Cordée (cordee/effets-carnet.js) dans un vrai navigateur : npm run essai dans cordee/
// (Playwright doit être installé sur la machine). Les outils sont ceux des essais d'effets-combos.
const { lancer, ouvrir, sansCarte, verifie } = require("../../effets-combos/tests/outils.cjs");
const FICHIER = "**/cordee/effets-carnet.js*";

lancer("jeu_cordee.html", (b, url) => {
  /** Ouvre le jeu et va jusqu'à la première étape */
  const entrer = async (o) => {
    const p = await ouvrir(b, url, o);
    await p.click("#btnNouvelle");
    for (let i = 0; i < 40; i++) {
      if (await p.evaluate(() => { const r = __cordee.run(); return !!(r && r.manche && r.phase === "jeu" && document.getElementById("modale").hidden); })) return p;
      await p.evaluate(() => { const v = document.querySelector(".versus"), m = document.getElementById("modale"); if (v) return v.click(); if (m.hidden) return; const l = [...m.querySelectorAll("button.btn:not(.fantome):not(.second):not([disabled])")].filter((x) => x.offsetParent); (l[l.length - 1] || m.querySelector("button")).click(); });
      await p.waitForTimeout(200);
    }
    throw new Error("première étape jamais atteinte");
  };
  const pretes = (p) => p.waitForFunction(() => document.querySelectorAll(".grands-effets canvas").length === 2 && window.EffetsCombos, null, { timeout: 15000 }).then(() => p.waitForTimeout(600));
  /** Joue la meilleure cordée ; part : ce qu'elle rapporte, en part de l'objectif */
  const jouer = async (p, objectif) => {
    if (await p.evaluate(() => !__cordee.sel().length)) await p.evaluate(() => { __cordee.run().manche.indices = 3; __cordee.rafraichir(); document.getElementById("btnIndice").click(); });
    await p.evaluate((o) => { __cordee.run().manche.objectif = o; window.__niveaux = []; const t = document.getElementById("table"); window.__vigie?.disconnect(); window.__vigie = new MutationObserver(() => window.__niveaux.push(+t.dataset.niveau)); window.__vigie.observe(t, { attributes: true, attributeFilter: ["data-niveau"] }); document.getElementById("btnJouer").click(); }, objectif);
  };
  const libre = (p) => p.waitForFunction(() => !__cordee.occupe(), null, { timeout: 25000 });
  const visibles = (p) => p.evaluate(() => [...document.querySelectorAll(".grands-effets canvas")].map((c) => c.style.display !== "none"));
  const calme = (p) => p.waitForFunction(() => [...document.querySelectorAll(".grands-effets canvas")].every((c) => c.style.display === "none"), null, { timeout: 12000 }).then(() => true, () => false);

  return {
    async "une cordée moyenne, puis une autre"() {
      const p = await entrer(); await pretes(p);
      verifie("rien ne tourne avant la première cordée", !(await visibles(p)).some(Boolean));
      await jouer(p, 1e6); await p.waitForFunction(() => document.querySelector("#calcTotal.vu"), null, { timeout: 15000 });
      verifie("petite cordée : aucun palier", (await p.evaluate(() => Math.max(0, ...window.__niveaux))) === 0); verifie("les deux toiles se montrent", (await visibles(p)).every(Boolean));
      await libre(p); verifie("les toiles se cachent ensuite", await calme(p));
      const score = await p.evaluate(() => __cordee.run().manche.score); verifie("les points sont comptés", score > 0, score);
      await p.setViewportSize({ width: 700, height: 560 }); await jouer(p, 900); await p.waitForFunction(() => document.querySelector("#calcTotal.vu"), null, { timeout: 15000 });
      verifie("la toile suit la fenêtre", await p.evaluate(() => [...document.querySelectorAll(".grands-effets canvas")].every((c) => c.clientWidth === innerWidth && c.clientHeight === innerHeight)));
      verifie("aucune erreur", !p.erreurs.length, p.erreurs.join(" | ")); await p.fin();
    },
    async "une cordée qui gagne l'étape d'un coup"() {
      const p = await entrer(); await pretes(p); await jouer(p, 20);
      await p.waitForFunction(() => document.body.classList.contains("en-montee"), null, { timeout: 25000 });
      const n = await p.evaluate(() => window.__niveaux); verifie("niveau 5 atteint, puis tout s'éteint", Math.max(...n) === 5 && n.at(-1) === 0, n.join());
      verifie("les niveaux ne font que monter", n.slice(0, -1).every((x, i) => !i || x >= n[i - 1]), n.join());
      await p.waitForTimeout(300); verifie("plus de flammes devant la montagne", !(await visibles(p)).some(Boolean));
      verifie("aucune erreur", !p.erreurs.length, p.erreurs.join(" | ")); await p.fin();
    },
    async "appareil qui rame en plein calcul"() {
      const p = await entrer(); await pretes(p); await jouer(p, 5000);
      await p.waitForFunction(() => document.querySelector(".jouees .allumee"), null, { timeout: 15000 });
      // chaque image prend 70 ms de calcul en plus : l'appareil n'arrive plus à suivre
      await p.evaluate(() => { const occuper = () => { const fin = performance.now() + 70; while (performance.now() < fin); window.__lent = requestAnimationFrame(occuper); }; occuper(); });
      await p.waitForFunction(() => !document.querySelector(".grands-effets canvas"), null, { timeout: 30000, polling: 500 }).catch(() => {});
      await p.evaluate(() => cancelAnimationFrame(window.__lent));
      await libre(p); verifie("les toiles s'en vont, la cordée se termine", await p.evaluate(() => __cordee.run().manche.score > 0 && !document.querySelector(".grands-effets canvas")));
      await jouer(p, 5000); await libre(p); verifie("la suivante aussi, avec les effets simples", !p.erreurs.length, p.erreurs.join(" | ")); await p.fin();
    },
    async "appareils qui ne peuvent pas"() {
      await Promise.all([
        ["sans carte graphique", { force: false, avant: sansCarte }], ["fichier d'effets introuvable", { route: FICHIER }], ["moins d'animations demandées", { contexte: { reducedMotion: "reduce" } }],
      ].map(async ([nom, o]) => {
        const p = await entrer(o); await p.waitForTimeout(800); await jouer(p, 5000); await libre(p);
        verifie(nom + " : le jeu se joue avec les effets simples", await p.evaluate(() => __cordee.run().manche.score > 0 && !document.querySelector(".grands-effets canvas")) && !p.erreurs.length, p.erreurs.join(" | ")); await p.fin();
      }));
    },
  };
});
