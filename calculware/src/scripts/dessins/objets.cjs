// Redessine les objets (SVG d'OpenMoji) dans la matière d'un style. Lancé par dessiner.ts.
//   node objets.cjs <dossier des SVG> <sortie.json> <theme>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const [, , dir, out, theme] = process.argv;
  const src = Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith(".svg")).map((f) => [f.slice(0, -4), fs.readFileSync(path.join(dir, f), "utf8")]));
  const b = await chromium.launch(), p = await b.newPage();
  p.on("pageerror", (e) => console.log("ERREUR", e.message));
  const code = fs.readFileSync(path.join(__dirname, "..", "..", "styles", "couleurs.mjs"), "utf8").replace(/^export /gm, "");
  await p.setContent(`<div id="x"></div><script>${code};Object.assign(window,{THEMES,lch,fromLch,mix,isInk,rgb})</script>`);
  if (theme === "cahier") await p.addScriptTag({ path: path.join(process.env.ROUGH, "bundled", "rough.js") });
  const res = await p.evaluate(async ({ src, theme }) => {
    const T = THEMES[theme], NS = "http://www.w3.org/2000/svg", host = document.getElementById("x");
    const hexOf = (c) => { const m = c?.match(/^rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(",").map(Number); return v[3] === 0 ? null : "#" + v.slice(0, 3).map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase(); };
    const raster = async (inner, size) => { const i = new Image(); i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="${NS}" viewBox="0 0 72 72" width="${size}" height="${size}">${inner}</svg>`); await i.decode(); const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, size, size).data; };
    const SHADE = { "#F1B31C": "#FCEA2B", "#D22F27": "#EA5A47", "#61B2E4": "#92D3F5", "#5C9E31": "#B1CC33", "#9B9B9A": "#D0CFCE", "#8967AA": "#B399C8", "#6A462F": "#A57939", "#E67A94": "#FFA7C0", "#E27022": "#F4AA41", "#1E50A0": "#61B2E4" };
    const toPath = (e) => { const v = (a) => +(e.getAttribute(a) || 0), t = e.tagName;
      if (t === "path") return e.getAttribute("d");
      if (t === "circle" || t === "ellipse") { const rx = v(t === "circle" ? "r" : "rx"), ry = v(t === "circle" ? "r" : "ry"), x = v("cx"), y = v("cy"); return `M${x - rx} ${y}A${rx} ${ry} 0 1 0 ${x + rx} ${y}A${rx} ${ry} 0 1 0 ${x - rx} ${y}Z`; }
      if (t === "rect") return `M${v("x")} ${v("y")}h${v("width")}v${v("height")}h${-v("width")}Z`;
      if (t === "polygon" || t === "polyline") return "M" + e.getAttribute("points").trim().split(/[\s,]+/).reduce((a, n, i) => a + (i && i % 2 === 0 ? "L" : i ? " " : "") + n, "") + (t === "polygon" ? "Z" : "");
      return null; };
    const gen = theme === "cahier" ? rough.generator() : null, res = {};
    for (const [name, text] of Object.entries(src)) {
      host.innerHTML = text; const svg = host.querySelector("svg"); svg.setAttribute("width", 288); svg.setAttribute("height", 288);
      if (theme === "pixel") {
        const N = 36, K = 6, d = await raster(svg.innerHTML, N * K), paths = {};
        for (let y = 0; y < N; y++) { let run = null; const flush = (x) => { if (run) (paths[run.c] ??= []).push(`M${run.x * 2} ${y * 2}h${(x - run.x) * 2}v2h${-(x - run.x) * 2}z`); run = null; };
          for (let x = 0; x < N; x++) { const n = {}; let solid = 0;
            for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const k = ((y * K + j) * N * K + x * K + i) * 4; if (d[k + 3] < 128) continue; solid++; const h = "#" + [d[k], d[k + 1], d[k + 2]].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase(), c = T.map(h); n[c] = (n[c] || 0) + (isInk(h) ? 1.5 : 1); }
            const c = solid >= K * K * 0.42 ? Object.entries(n).sort((a, b) => b[1] - a[1])[0][0] : null;
            if (!c || run?.c !== c) { flush(x); if (c) run = { c, x }; } }
          flush(N); }
        res[name] = `<g shape-rendering="crispEdges">${Object.entries(paths).map(([c, p]) => `<path fill="${c}" d="${p.join("")}"/>`).join("")}</g>`; continue;
      }
      const els = [...svg.querySelectorAll("path,circle,ellipse,rect,polygon,polyline,line")].map((e) => { const s = getComputedStyle(e); return { e, fill: hexOf(s.fill), stroke: s.stroke === "none" ? null : hexOf(s.stroke), w: parseFloat(s.strokeWidth) }; });
      // Les aplats seuls, pour savoir quelle couleur chaque trait borde.
      const keep = svg.cloneNode(true); [...keep.querySelectorAll("path,circle,ellipse,rect,polygon,polyline,line")].forEach((k, i) => { const o = els[i]; if (o.stroke && isInk(o.stroke)) k.setAttribute("stroke", "none"); if (!o.fill || isInk(o.fill)) k.setAttribute("fill", "none"); });
      const flat = await raster(keep.innerHTML, 288);
      const near = (e) => { const n = {}; let len = 0; try { len = e.getTotalLength(); } catch {} const m = svg.getScreenCTM().inverse().multiply(e.getScreenCTM());
        for (let i = 0; i <= 28; i++) { const q = e.getPointAtLength((len * i) / 28).matrixTransform(m); for (const [dx, dy] of [[0, 0], [1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]]) { const x = Math.round((q.x + dx) * 4), y = Math.round((q.y + dy) * 4); if (x < 0 || y < 0 || x > 287 || y > 287) continue; const k = (y * 288 + x) * 4; if (flat[k + 3] < 250) continue; const h = "#" + [0, 1, 2].map((j) => flat[k + j].toString(16).padStart(2, "0")).join("").toUpperCase(); n[h] = (n[h] || 0) + 1; } }
        return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null; };
      const set = (e, a) => { for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); };
      const shape = (o) => `<g${o.e.getAttribute("transform") ? ` transform="${o.e.getAttribute("transform")}"` : ""}>`;
      const plan = els.map((o) => ({ ...o, c: (o.stroke && isInk(o.stroke)) || (o.fill && isInk(o.fill)) ? near(o.e) : null }));
      const bright = (h) => { if (!h) return "#F1ECFF"; const [L, C, H] = lch(h); return C < 0.04 ? "#E6E0FF" : fromLch(Math.max(0.78, Math.min(0.9, L)), Math.max(C, 0.17), H); };
      let under = "";
      for (const o of plan) { const { e, fill, stroke, w, c } = o, inkS = stroke && isInk(stroke), inkF = fill && isInk(fill);
        if (theme === "papier") {
          if (fill) e.setAttribute("fill", T.map(fill));
          if (inkS) { const m = c && T.map(c), [L, C, H] = m ? lch(m) : []; set(e, { stroke: m ? fromLch(L * 0.77, C * 1.02, H) : T.ink, "stroke-width": w * (m ? 0.62 : 0.85) }); } else if (stroke) e.setAttribute("stroke", T.map(stroke));
        } else if (theme === "neon") {
          if (fill) e.setAttribute("fill", inkF ? bright(c) : T.map(fill, "autre"));
          if (inkS) { const g = e.cloneNode(); set(e, { stroke: bright(c), "stroke-width": w * 0.95 }); set(g, { stroke: bright(c), "stroke-width": w * 3.2, "stroke-opacity": 0.2, fill: "none" }); e.before(g); } else if (stroke) e.setAttribute("stroke", T.map(stroke, "trait"));
        } else if (theme === "serigraphie") {
          const shift = (x) => { const t = x.getAttribute("transform"); x.setAttribute("transform", "translate(1.5 1.1)" + (t ? " " + t : "")); };
          if (inkS) set(e, { stroke: T.ink, "stroke-width": w * 1.05 }); else if (stroke) e.setAttribute("stroke", T.map(stroke));
          if (fill && inkF) e.setAttribute("fill", T.ink);
          else if (fill) { const base = SHADE[fill], f = T.map(base ?? fill); e.setAttribute("fill", f);
            const t = base ? e.cloneNode() : null; if (t) { set(t, { fill: "url(#pm-trame)", stroke: "none" }); e.after(t); shift(t); }
            if (!inkS) shift(e); else { const a = e.cloneNode(); a.setAttribute("stroke", "none"); shift(a); e.before(a); e.setAttribute("fill", "none"); } }
        } else if (theme === "cahier") {
          const d = toPath(e); let html = "";
          if (fill && !inkF && d) { const f = T.map(fill), white = lch(f)[0] > 0.9 && lch(f)[1] < 0.03;
            html += `<path d="${d}" fill="${white ? "#FFFFFF" : mix(f, "#FFFFFF", 0.52)}"/>`;
            if (!white) { const seed = (name.length * 7 + html.length) % 97 + 1, box = e.getBBox(), q = gen.path(d, { fill: f, stroke: "none", fillStyle: "hachure", hachureAngle: -38 + (seed % 3) * 9, hachureGap: 2.5, fillWeight: 1.25, roughness: 0.75, seed, simplification: 0.4 });
              if (box.width * box.height > 14) html += `<path d="${gen.toPaths(q).filter((x) => x.stroke === f || x.fill !== "none").map((x) => x.d).join("").replace(/-?\d+\.\d+/g, (x) => String(+(+x).toFixed(1)))}" fill="none" stroke="${f}" stroke-width="1.25" stroke-linecap="round"/>`; } }
          else if (inkF && d) html += `<path d="${d}" fill="${T.ink}"/>`;
          if (stroke) { const cc = inkS ? T.ink : T.map(stroke), dd = d ?? `M${e.getAttribute("x1")} ${e.getAttribute("y1")}L${e.getAttribute("x2")} ${e.getAttribute("y2")}`; const a = `fill="none" stroke="${cc}" stroke-linecap="round" stroke-linejoin="round"`; html += `<path d="${dd}" ${a} stroke-width="${w * 0.72}"/>` + (inkS ? `<path d="${dd}" ${a} stroke-width="${w * 0.36}" stroke-opacity=".65" transform="translate(.7 -.55)"/>` : ""); }
          if (d || stroke) { const g = document.createElementNS(NS, "g"); const t = e.getAttribute("transform"); if (t) g.setAttribute("transform", t); g.innerHTML = html; e.replaceWith(g); }
        } }
      if (theme === "papier") { // le bord blanc du découpage, et l'ombre portée
        const rim = svg.cloneNode(true); rim.querySelectorAll("path,circle,ellipse,rect,polygon,polyline,line").forEach((k) => { const none = k.getAttribute("fill") === "none" || (!k.getAttribute("fill") && getComputedStyle(k).fill === "none"), w = parseFloat(k.getAttribute("stroke-width")) || 0; for (const a of ["fill", "stroke", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-width"]) k.removeAttribute(a); if (none) set(k, { fill: "none", "stroke-width": w + 4.4 }); });
        const inner = rim.innerHTML.replace(/ (?:fill|stroke)="(?!none)[^"]*"/g, ""); under = `<g opacity=".2" transform="translate(.9 2.6)" fill="#35264A" stroke="#35264A" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g><g fill="#FFFBF1" stroke="#FFFBF1" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`; }
      res[name] = (under + svg.innerHTML).replace(/ xmlns="[^"]*"/g, "").replace(/ stroke-miterlimit="10"/g, "");
    }
    return res;
  }, { src, theme });
  fs.writeFileSync(out, JSON.stringify(res)); console.log(theme, Object.keys(res).length, "dessins,", Math.round(fs.statSync(out).size / 1024), "Ko"); await b.close();
})();
