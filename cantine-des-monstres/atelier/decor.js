// Décors et pièces d'interface. Évalué dans la page préparée par rendu.js.
(() => {
  const T = THREE;
  let g = 7; const al = (a = 1, b = 0) => { g = (g * 16807) % 2147483647; return b + (g / 2147483647) * (a - b); };
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o });
  const boite = (l, h, p, r, c, o) => { const m = new T.Mesh(new RoundedBoxGeometry(l, h, p, 3, r), typeof c === 'number' ? mat(c, o) : c); m.castShadow = m.receiveShadow = true; return m; };
  const teinte = (hex, d) => new T.Color(hex).offsetHSL(al(.015, -.015), al(.05, -.05), al(d, -d));
  const ombres = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); return o; };

  function flamme(x, y, z, sc, portee = 12, f = 19) {
    const L = new T.PointLight(0xffa24a, f, portee, 1.6); L.position.set(x, y + .35, z + .5); L.castShadow = true;
    L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.004; L.shadow.radius = 6; sc.add(L);
    const a = new T.Mesh(new T.ConeGeometry(.13, .5, 12), new T.MeshBasicMaterial({ color: 0xffb347, toneMapped: false })); a.position.set(x, y + .3, z); sc.add(a);
    const b = new T.Mesh(new T.SphereGeometry(.15, 14, 12), new T.MeshBasicMaterial({ color: 0xffe3a0, toneMapped: false })); b.position.set(x, y + .1, z); b.scale.y = .9; sc.add(b);
    const m = new T.Mesh(new T.CylinderGeometry(.17, .1, .3, 10), mat(0x3b2a4a, { metalness: .4 })); m.position.set(x, y - .12, z); sc.add(m);
    const s = new T.Mesh(new T.BoxGeometry(.1, .1, .5), mat(0x3b2a4a)); s.position.set(x, y - .2, z - .2); sc.add(s);
  }
  async function salle(large) {
    g = 7; const sc = new T.Scene(); sc.fog = new T.Fog(0x1d1230, 12, 30);
    sc.add(new T.HemisphereLight(0x7b68d8, 0x33203a, 1.15));
    // mur de pierres
    for (let r = 0; r < 12; r++) for (let c = -16; c < 16; c++) {
      const l = 1.25, x = c * l + (r % 2) * l / 2, y = r * .56 + .28;
      if (Math.abs(x) < 1.55 && y < 3.0) continue;
      const m = boite(l - .05 - al(.05), .51 - al(.03), .5, .07, new T.MeshStandardMaterial({ color: teinte(0x5d5282, .045), roughness: .95 }));
      m.position.set(x, y, -3 + al(.06)); sc.add(m);
    }
    const fond = new T.Mesh(new T.PlaneGeometry(60, 20), mat(0x2a1d3c)); fond.position.z = -3.12; sc.add(fond);
    // plancher
    for (let i = -18; i < 18; i++) { const m = boite(.96, .1, 9, .03, new T.MeshStandardMaterial({ color: teinte(0x573a35, .03), roughness: .9 })); m.position.set(i, -.05, 1); sc.add(m); }
    // porte
    const porte = ombres(await mur('gate-door-window')); porte.scale.setScalar(.82); porte.position.set(0, 0, -2.75);
    porte.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); } }); sc.add(porte);
    // poutres
    for (const x of [-9, -5.6, 5.6, 9]) { const p = boite(.4, 7, .4, .05, 0x3e2620); p.position.set(x, 3.4, -2.5); sc.add(p); }
    const pt = boite(24, .42, .5, .05, 0x412822); pt.position.set(0, 4.45, -2.45); sc.add(pt);
    // torches
    for (const x of large ? [-2.6, 2.6, -7.3, 7.3] : [-2.35, 2.35]) flamme(x, 2.75, -2.35, sc);
    // étagères
    const pose = async (n, x, y, z, k, ry = 0) => { const o = ombres(await plat(n)); o.scale.setScalar(k); o.position.set(x, y, z); o.rotation.y = ry; sc.add(o); return o; };
    for (const s of [-1, 1]) {
      const e = boite(large ? 2.4 : 1.7, .12, .75, .03, 0x5e3a28); const ex = s * (large ? 4.3 : 3.45); e.position.set(ex, 3.05, -2.4); sc.add(e);
      const L = s < 0 ? ['pumpkin', 'bottle-oil', 'cheese'] : ['barrel', 'honey', 'pumpkin-basic'];
      for (let i = 0; i < L.length; i++) await pose(L[i], ex + (i - 1) * .62 - .05, 3.11, -2.35, [.95, 1.1, .8][i] * (L[i] === 'barrel' ? .75 : 1), al(1, -1));
    }
    if (large) { for (const [n, x, k] of [['barrel', -8.4, 1.7], ['barrel', 8.3, 1.7], ['pumpkin', 7.1, 2], ['pumpkin-basic', -7.1, 1.9]]) await pose(n, x, 0, -1.9, k, al(1, -1)); }
    // guirlande
    const cols = [0xffb347, 0xb67bff, 0x7ee081, 0xff7a59];
    for (let i = 0; i < (large ? 34 : 17); i++) {
      const n = large ? 34 : 17, u = i / (n - 1), x = (u - .5) * (large ? 19 : 8.6), seg = (u * (large ? 6 : 3)) % 1, y = 4.12 - Math.sin(seg * Math.PI) * .42;
      const b = new T.Mesh(new T.SphereGeometry(.075, 12, 10), new T.MeshBasicMaterial({ color: cols[i % 4], toneMapped: false })); b.position.set(x, y, -1.95); sc.add(b);
    }
    // gradin du 2e rang
    const gr = boite(large ? 13 : 8, .5, .9, .05, 0x5a3826); gr.position.set(0, .25, -1.5); sc.add(gr);
    const l1 = new T.DirectionalLight(0xffd9a0, .55); l1.position.set(-3, 6, 8); l1.castShadow = true; l1.shadow.mapSize.set(2048, 2048);
    Object.assign(l1.shadow.camera, { left: -11, right: 11, top: 8, bottom: -3 }); l1.shadow.radius = 5; l1.shadow.bias = -.002; sc.add(l1);
    return sc;
  }
  function camera(l, h, large) {
    const c = new T.PerspectiveCamera(30, l / h, .1, 60);
    c.position.set(0, 2.55, large ? 8.2 : 9.6); c.lookAt(0, large ? 2.42 : 2.62, 0); return c;
  }
  window.fondSalle = async (l, h, large) => { const s = await salle(large), r = moteur(l, h); r.setClearColor(0x1d1230, 1); r.render(s, camera(l, h, large)); return r.domElement.toDataURL('image/png'); };
  window.tableSalle = async (l, h, large) => {
    g = 11; const s = new T.Scene(); lumieres(s, { force: .6 });
    const L = large ? 14 : 7.2;
    for (let i = 0; i < 4; i++) { const p = boite(L, .16, .415, .045, new T.MeshStandardMaterial({ color: teinte(0x8a5236, .025), roughness: .75 })); p.position.set(0, 1.0, .92 + i * .425); s.add(p); }
    const n = boite(L * .985, .02, .62, .01, 0x5b3a8f); n.position.set(0, 1.09, 1.55); s.add(n);
    for (const z of [1.27, 1.83]) { const f = boite(L * .985, .024, .05, .01, 0xe9a93c); f.position.set(0, 1.092, z); s.add(f); }
    for (let i = 0, N = large ? 9 : 5; i < N; i++) { const b = boite(L / N - .03, .46, .1, .035, new T.MeshStandardMaterial({ color: teinte(0x6b3e2b, .03), roughness: .85 })); b.position.set((i + .5 - N / 2) * L / N, .68, 2.3); s.add(b); }
    for (const x of [-1, 1]) { const q = boite(.3, 1, .3, .04, 0x6b3b20); q.position.set(x * (L / 2 - .6), .4, 1.9); s.add(q); }
    const r = moteur(l, h); r.render(s, camera(l, h, large)); return r.domElement.toDataURL('image/png');
  };
  window.planTravail = async (l, h) => {
    g = 23; const s = new T.Scene(); s.add(new T.HemisphereLight(0xffe9d2, 0x5a3322, 1.7));
    const d = new T.DirectionalLight(0xffe2b8, 1.9); d.position.set(-5, 7, 4); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
    Object.assign(d.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); d.shadow.radius = 4; d.shadow.bias = -.002; s.add(d);
    const w = await tex.loadAsync('/dl/ardoise/wood-background-02.jpg'); w.colorSpace = T.SRGBColorSpace; w.wrapS = w.wrapT = T.RepeatWrapping;
    const V = 10, H = V * h / l;
    let y = -H / 2 - .5; while (y < H / 2 + .5) {
      const e = 1.0, geo = new RoundedBoxGeometry(V + 2, .3, e - .03, 3, .05), t = w.clone(); t.repeat.set(1.1, .16); t.offset.set(al(1), al(1)); t.needsUpdate = true;
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, color: teinte(0x8d6a58, .025), roughness: .75 })); m.position.set(0, al(.02), y + e / 2); m.receiveShadow = m.castShadow = true; s.add(m); y += e;
    }
    const c = new T.OrthographicCamera(-V / 2, V / 2, H / 2, -H / 2, .1, 40); c.position.set(0, 10, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0);
    const r = moteur(l, h); r.render(s, c); return r.domElement.toDataURL('image/png');
  };
  // Panneaux de bois et boutons, découpés ensuite en « border-image »
  window.panneau = async (l, h, { couleur, bois = false, clous = false, rayon = .16, ep = .26 }) => {
    const s = new T.Scene(); s.add(new T.HemisphereLight(0xffffff, 0x9a7b8c, 1.9));
    const d = new T.DirectionalLight(0xfff0d8, 2.4); d.position.set(-2, 5, 5); s.add(d);
    const k = 200, L = l / k, H = h / k; let m;
    if (bois) { const t = await tex.loadAsync('/dl/ardoise/wood-background-02.jpg'); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.9, .5); m = new T.MeshStandardMaterial({ map: t, color: couleur, roughness: .7 }); }
    else m = new T.MeshStandardMaterial({ color: couleur, roughness: .38 });
    const b = new T.Mesh(new RoundedBoxGeometry(L - .06, H - .1, ep, 6, Math.min(rayon, ep / 2)), m); b.position.y = .03; s.add(b);
    const o = new T.Mesh(new RoundedBoxGeometry(L - .06, H - .1, ep, 6, Math.min(rayon, ep / 2)), mat(new T.Color(couleur).multiplyScalar(.42).getHex())); o.position.set(0, -.03, -.1); s.add(o);
    if (clous) for (const x of [-1, 1]) for (const y of [-1, 1]) { const c = new T.Mesh(new T.SphereGeometry(.045, 14, 12), mat(0xffd27a, { metalness: .5, roughness: .35 })); c.position.set(x * (L / 2 - .15), y * (H / 2 - .16) + .03, ep / 2); c.scale.z = .5; s.add(c); }
    const c = new T.OrthographicCamera(-L / 2, L / 2, H / 2, -H / 2, .1, 20); c.position.z = 6;
    const r = moteur(l, h); r.render(s, c); return r.domElement.toDataURL('image/png');
  };
  // Objets : liste [modèle, x, y, z, échelle, rx, ry, rz]
  window.objet = async (pieces, { l = 360, h = 300, cam = [0, 2.1, 3.1], vise = [0, .28, 0], fov = 24, sol = true } = {}) => {
    const s = new T.Scene(); const d = lumieres(s, { force: .85 }); d.castShadow = true; d.position.set(-2.5, 6, 3); d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); d.shadow.radius = 5;
    for (const [n, x, y, z, k, rx = 0, ry = 0, rz = 0] of pieces) {
      if (n === '@jus') { const j = new T.Mesh(new T.CylinderGeometry(k, k, .02, 24), mat(0xb5174f, { roughness: .25 })); j.position.set(x, y, z); s.add(j); continue; } const o = ombres(await plat(n)); o.scale.setScalar(k); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); s.add(o); }
    if (sol) { const p = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({ opacity: .38 })); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; s.add(p); }
    const c = new T.PerspectiveCamera(fov, l / h, .1, 30); c.position.set(...cam); c.lookAt(...vise);
    const r = moteur(l, h); r.render(s, c); return r.domElement.toDataURL('image/png');
  };
  window.decorPret = true;
})();
