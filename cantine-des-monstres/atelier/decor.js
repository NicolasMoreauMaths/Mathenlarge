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
  // cave : la réserve du chef, avec ses tonneaux et ses cagettes
  async function salle(large, cave) {
    g = 7; const sc = new T.Scene(); sc.fog = new T.Fog(0x1d1230, 12, 30);
    sc.add(new T.HemisphereLight(cave ? 0x66b4b0 : 0x7b68d8, 0x33203a, 1.15));
    // mur de pierres
    for (let r = 0; r < 12; r++) for (let c = -16; c < 16; c++) {
      const l = 1.25, x = c * l + (r % 2) * l / 2, y = r * .56 + .28;
      if (Math.abs(x) < 1.55 && y < 3.0) continue;
      const m = boite(l - .05 - al(.05), .51 - al(.03), .5, .07, new T.MeshStandardMaterial({ color: teinte(cave ? 0x4a7272 : 0x5d5282, .045), roughness: .95 }));
      m.position.set(x, y, -3 + al(.06)); sc.add(m);
    }
    const fond = new T.Mesh(new T.PlaneGeometry(60, 20), mat(0x2a1d3c)); fond.position.z = -3.12; sc.add(fond);
    // plancher
    for (let i = -18; i < 18; i++) { const m = boite(.96, .1, 9, .03, new T.MeshStandardMaterial({ color: teinte(0x573a35, .03), roughness: .9 })); m.position.set(i, -.05, 1); sc.add(m); }
    // porte
    const porte = ombres(await mur(cave ? 'gate-door' : 'gate-door-window')); porte.scale.setScalar(.82); porte.position.set(0, 0, -2.75);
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
      const L = cave ? (s < 0 ? ['cheese', 'honey', 'bottle-oil'] : ['honey', 'loaf-round', 'cheese']) : s < 0 ? ['pumpkin', 'bottle-oil', 'cheese'] : ['barrel', 'honey', 'pumpkin-basic'];
      for (let i = 0; i < L.length; i++) await pose(L[i], ex + (i - 1) * .62 - .05, 3.11, -2.35, [.95, 1.1, .8][i] * (L[i] === 'barrel' ? .75 : 1), al(1, -1));
    }
    if (cave) {
      const X = large ? 4.3 : 2.75, T1 = large ? 2.5 : 2.1;
      for (const s of [-1, 1]) { await pose('barrel', s * X, 0, -1.95, T1, al(1, -1)); await pose('barrel', s * (X + T1 * .52), 0, -2.05, T1, al(1, -1)); if (large) await pose('barrel', s * (X + T1 * 1.04), 0, -1.9, T1, al(1, -1)); }
      if (large) for (const [d, x] of [['citrouilles', -8.6], ['carottes', 8.6]]) { const o = ombres(await lot(d)); o.scale.setScalar(1.35); o.position.set(x, 0, -1.6); o.rotation.y = x < 0 ? .4 : -.4; sc.add(o); }
    }
    else if (large) { for (const [n, x, k] of [['barrel', -8.4, 1.7], ['barrel', 8.3, 1.7], ['pumpkin', 7.1, 2], ['pumpkin-basic', -7.1, 1.9]]) await pose(n, x, 0, -1.9, k, al(1, -1)); }
    // guirlande
    const cols = [0xffb347, 0xb67bff, 0x7ee081, 0xff7a59];
    for (let i = 0; !cave && i < (large ? 34 : 17); i++) {
      const n = large ? 34 : 17, u = i / (n - 1), x = (u - .5) * (large ? 19 : 8.6), seg = (u * (large ? 6 : 3)) % 1, y = 4.12 - Math.sin(seg * Math.PI) * .42;
      const b = new T.Mesh(new T.SphereGeometry(.075, 12, 10), new T.MeshBasicMaterial({ color: cols[i % 4], toneMapped: false })); b.position.set(x, y, -1.95); sc.add(b);
    }
    // gradin du 2e rang
    const gr = boite(large ? 13 : 8, .5, .9, .05, 0x5a3826); gr.position.set(0, .25, -1.5); sc.add(gr);
    const l1 = new T.DirectionalLight(0xffd9a0, .55); l1.position.set(-3, 6, 8); l1.castShadow = true; l1.shadow.mapSize.set(2048, 2048);
    Object.assign(l1.shadow.camera, { left: -11, right: 11, top: 8, bottom: -3 }); l1.shadow.radius = 5; l1.shadow.bias = -.002; sc.add(l1);
    return sc;
  }
  // Le marché de nuit : place pavée, maisons, étals (Fantasy Town Kit et Food Kit)
  const ville = n => charger('/dl/ville/Models/GLB format/' + n + '.glb');
  async function marche(large) {
    g = 31; const sc = new T.Scene(); sc.fog = new T.Fog(0x1a1840, 13, 34);
    sc.add(new T.HemisphereLight(0x8f8ce8, 0x3a2a40, 1.5));
    const pose = async (o, x, y, z, k, ry = 0, rz = 0) => { o = ombres(await o); o.scale.setScalar(k); o.position.set(x, y, z); o.rotation.set(0, ry, rz); sc.add(o); return o; };
    // ciel, lune, étoiles
    const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x2 = c.getContext('2d'), gr = x2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#141238'); gr.addColorStop(.55, '#3a2a72'); gr.addColorStop(1, '#a35a7c'); x2.fillStyle = gr; x2.fillRect(0, 0, 8, 256);
    const ct = new T.CanvasTexture(c); ct.colorSpace = T.SRGBColorSpace; const ciel = new T.Mesh(new T.PlaneGeometry(60, 15), new T.MeshBasicMaterial({ map: ct, fog: false, toneMapped: false })); ciel.position.set(0, 5.5, -14); sc.add(ciel);
    const lune = new T.Mesh(new T.SphereGeometry(.85, 32, 24), new T.MeshBasicMaterial({ color: 0xfff0c8, fog: false, toneMapped: false })); lune.position.set(large ? 4.6 : 2.6, large ? 6.3 : 6.9, -13.5); sc.add(lune);
    for (let i = 0; i < 90; i++) { const e = new T.Mesh(new T.CircleGeometry(al(.035, .012), 6), new T.MeshBasicMaterial({ color: 0xfff6dd, fog: false, toneMapped: false })); e.position.set(al(14, -14), al(10, 5), -13.8); sc.add(e); }
    // pavés
    for (let i = -17; i < 17; i++) for (let j = 0; j < 14; j++) { const m = boite(.78 - al(.05), .1, .52 - al(.04), .04, new T.MeshStandardMaterial({ color: teinte(0x5a4f7c, .04), roughness: .95 })); m.position.set(i * .8 + (j % 2) * .4, -.05 + al(.02), 2.5 - j * .55); sc.add(m); }
    // maisons : largeur en modules, étages, toit
    const maison = async (x, z, n, k, bas, haut, toit) => {
      for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * k;
        await pose(ville(bas[i % bas.length]), X, 0, z, k, -Math.PI / 2); await pose(ville(haut[i % haut.length]), X, k, z, k, -Math.PI / 2);
        await pose(ville(toit), X, 2 * k, z - k * .5, k, -Math.PI / 2);
      }
      const F = new T.Mesh(new T.PlaneGeometry(n * k * .98, k * 1.9), new T.MeshBasicMaterial({ color: 0xffb75a, toneMapped: false })); F.position.set(x, k * .95, z - .75 * k); sc.add(F);
    };
    const B = ['wall-wood-window-shutters', 'wall-wood-door', 'wall-wood-window-small'], H = ['wall-window-shutters', 'wall-wood-window-glass', 'wall-window-round'];
    for (const [x, z, n, k] of large ? [[-8.6, -5.6, 3, 1.7], [-3.1, -6.6, 3, 1.55], [2.6, -6.2, 3, 1.6], [8.4, -5.6, 3, 1.75]] : [[-3.6, -5.8, 3, 1.6], [2.4, -6.4, 3, 1.6]]) await maison(x, z, n, k, B, H, 'roof-high');
    // étal du marchand : son auvent se voit derrière lui
    await pose(ville('stall-red'), 0, 0, -1.7, large ? 3.6 : 3.5, Math.PI / 2);
    // étals voisins, garnis
    const garnir = async (x, z, k, l) => { for (let i = 0; i < l.length * 3; i++) { const n = l[i % l.length]; await pose(plat(n), x + ((i % 5) - 2) * .27 * k / 2.4, k * .405, z + (i > 4 ? .22 : -.12), (n === 'cabbage' ? .8 : .75), al(3, -3)); } };
    for (const [n, x, z, l] of large ? [['stall-green', -4.6, -2.3, ['cabbage', 'beet', 'corn']], ['stall-green', 4.7, -2.3, ['pumpkin-basic', 'mushroom', 'onion']], ['stall-red', -8.2, -2.8, ['orange', 'apple', 'lemon']], ['stall-red', 8.4, -2.8, ['eggplant', 'cabbage', 'tomato']]] : [['stall-green', -3.9, -2.5, ['cabbage', 'beet', 'corn']], ['stall-green', 3.9, -2.5, ['pumpkin-basic', 'mushroom', 'onion']]]) { await pose(ville(n), x, 0, z, 2.5, Math.PI / 2); await garnir(x, z, 2.5, l); }
    // lanternes
    for (const x of large ? [-2.75, 2.75, -6.5, 6.5] : [-2.35, 2.35]) {
      await pose(ville('lantern'), x, 0, -1.7, 2.6, 0);
      const L = new T.PointLight(0xffa84f, 16, 9, 1.6); L.position.set(x, 2.55, -1.1); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.004; L.shadow.radius = 6; sc.add(L);
    }
    // guirlande
    const cols = [0xffb347, 0xb67bff, 0x7ee081, 0xff7a59], n = large ? 40 : 19;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), x = (u - .5) * (large ? 20 : 9), seg = (u * (large ? 7 : 3)) % 1, b = new T.Mesh(new T.SphereGeometry(.08, 12, 10), new T.MeshBasicMaterial({ color: cols[i % 4], toneMapped: false })); b.position.set(x, 4.5 - Math.sin(seg * Math.PI) * .5, -1.6); sc.add(b); }
    const fil = []; for (let i = 0; i <= 160; i++) { const u = i / 160, seg = (u * (large ? 7 : 3)) % 1; fil.push(new T.Vector3((u - .5) * (large ? 20 : 9), 4.57 - Math.sin(seg * Math.PI) * .5, -1.62)); }
    sc.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(fil), 320, .014, 5), mat(0x20163a)));
    const l1 = new T.DirectionalLight(0xc9c2ff, .8); l1.position.set(4, 7, 7); l1.castShadow = true; l1.shadow.mapSize.set(2048, 2048);
    Object.assign(l1.shadow.camera, { left: -12, right: 12, top: 9, bottom: -4 }); l1.shadow.radius = 5; l1.shadow.bias = -.002; sc.add(l1);
    return sc;
  }
  // La route de la livraison : campagne la nuit, une maison à droite (Fantasy Town Kit)
  async function campagne(large) {
    g = 53; const sc = new T.Scene(); sc.fog = new T.Fog(0x1c1a48, 14, 40); sc.add(new T.HemisphereLight(0x9a94f0, 0x3a3a40, 1.7));
    const pose = async (n, x, y, z, k, ry = 0) => { const o = ombres(await ville(n)); o.scale.setScalar(k); o.position.set(x, y, z); o.rotation.y = ry; sc.add(o); return o; };
    const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x2 = c.getContext('2d'), gr = x2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#14123c'); gr.addColorStop(.5, '#3d2f7e'); gr.addColorStop(.85, '#b0628a'); gr.addColorStop(1, '#e08a72'); x2.fillStyle = gr; x2.fillRect(0, 0, 8, 256);
    const ct = new T.CanvasTexture(c); ct.colorSpace = T.SRGBColorSpace; const ciel = new T.Mesh(new T.PlaneGeometry(80, 17), new T.MeshBasicMaterial({ map: ct, fog: false, toneMapped: false })); ciel.position.set(0, 6, -20); sc.add(ciel);
    const lune = new T.Mesh(new T.SphereGeometry(1.15, 32, 24), new T.MeshBasicMaterial({ color: 0xfff0c8, fog: false, toneMapped: false })); lune.position.set(large ? -5.2 : -1.9, large ? 6.2 : 7, -19); sc.add(lune);
    for (let i = 0; i < 120; i++) { const e = new T.Mesh(new T.CircleGeometry(al(.045, .015), 6), new T.MeshBasicMaterial({ color: 0xfff6dd, fog: false, toneMapped: false })); e.position.set(al(19, -19), al(13, 6), -19.5); sc.add(e); }
    // collines, herbe
    for (const [x, z, r, e, col] of [[-9, -15, 8, .42, 0x2f3568], [2, -16, 9, .36, 0x363a70], [12, -14, 8, .45, 0x2d3363], [-4, -11, 6, .3, 0x34506a], [7, -11, 6.5, .27, 0x3a586c]]) { const m = new T.Mesh(new T.SphereGeometry(r, 48, 32), mat(col)); m.scale.y = e; m.position.set(x, -.6, z); sc.add(m); }
    const h = new T.Mesh(new T.PlaneGeometry(60, 20, 30, 10), mat(0x4a7a58)); h.rotation.x = -Math.PI / 2; h.position.set(0, -.06, -7); h.receiveShadow = true; sc.add(h);
    // route pavée, bordures
    for (let i = -20; i < 20; i++) for (let j = 0; j < 6; j++) { const m = boite(.72 - al(.06), .12, .4 - al(.04), .05, new T.MeshStandardMaterial({ color: teinte(0x8a7a94, .05), roughness: .95 })); m.position.set(i * .74 + (j % 2) * .37, -.03 + al(.025), 1.15 - j * .42); sc.add(m); }
    for (let i = -20; i < 20; i++) for (const z of [1.52, -1.4]) { const m = boite(.6 - al(.1), .2 + al(.05), .24, .07, new T.MeshStandardMaterial({ color: teinte(0x6b6288, .05), roughness: .95 })); m.position.set(i * .74, 0, z); sc.add(m); }
    // arbres, clôture, rochers
    const A = ['tree-high', 'tree-high-round', 'tree', 'tree-crooked', 'tree-high-crooked'];
    for (let i = 0; i < (large ? 34 : 22); i++) { const x = al(large ? 13 : 7.5, large ? -13 : -7.5), z = al(-4.6, -10); if (x > (large ? 2.2 : .3) && x < (large ? 7.4 : 5) && z > -8) continue; await pose(A[i % 5], x, -.05, z, al(2.6, 1.7), al(6)); }
    for (let i = -14; i < 14; i++) { const x = i * 1.25; if (x > (large ? 2.8 : 1) && x < (large ? 6.4 : 4.2)) continue; await pose('fence', x, -.05, -2.1, 1.25, Math.PI / 2); }
    for (const [x, z] of large ? [[-7, -3], [-1.4, -3.2], [9, -3]] : [[-3.4, -3.1], [-.6, -3]]) await pose('rock-small', x, -.05, z, .7, al(6));
    // la maison du client
    const X = large ? 4.7 : 2.15, k = large ? 1.35 : 1.2, z = -3;
    for (const [i, b, e] of [[-1, 'wall-wood-window-shutters', 'wall-window-shutters'], [0, 'wall-wood-door', 'wall-window-round'], [1, 'wall-wood-window-shutters', 'wall-window-shutters']]) { await pose(b, X + i * k, 0, z, k, -Math.PI / 2); await pose(e, X + i * k, k * .98, z, k, -Math.PI / 2); await pose('roof-high', X + i * k, 1.98 * k, z - k * .5, k, -Math.PI / 2); }
    const F = new T.Mesh(new T.PlaneGeometry(3 * k * .9, k * 1.9), new T.MeshBasicMaterial({ color: 0xffb75a, toneMapped: false })); F.position.set(X + (large ? .12 : .04) * k, k * .95, z - .62 * k); sc.add(F);
    for (const x of large ? [-8, -3.1, 2, 7.4] : [-2.7, .35]) { await pose('lantern', x, 0, -1.75, 2.3); const L = new T.PointLight(0xffa84f, 17, 9, 1.6); L.position.set(x, 2.25, -1.1); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.004; L.shadow.radius = 6; sc.add(L); }
    const l1 = new T.DirectionalLight(0xd4ccff, 1.1); l1.position.set(-5, 7, 7); l1.castShadow = true; l1.shadow.mapSize.set(2048, 2048); Object.assign(l1.shadow.camera, { left: -13, right: 13, top: 10, bottom: -5 }); l1.shadow.radius = 5; l1.shadow.bias = -.002; sc.add(l1);
    return sc;
  }
  function vueRoute(l, h, large) { const c = new T.PerspectiveCamera(30, l / h, .1, 70); c.position.set(0, 2.9, large ? 8.6 : 10.6); c.lookAt(0, large ? 1.75 : 2.05, 0); return c; }
  window.fondRoute = async (l, h, large) => { const s = await campagne(large), r = moteur(l, h); r.setClearColor(0x1c1a48, 1); r.render(s, vueRoute(l, h, large)); return r.domElement.toDataURL('image/png'); };
  // Le bord du chemin, devant la charrette
  window.bordRoute = async (l, h, large) => {
    g = 17; const s = new T.Scene(); lumieres(s, { force: .55 }); const N = large ? 26 : 13;
    const h0 = new T.Mesh(new T.PlaneGeometry(40, 3), mat(0x35604a)); h0.rotation.x = -Math.PI / 2; h0.position.set(0, .02, 3.35); s.add(h0);
    for (let i = 0; i < N; i++) { const x = (i + .5 - N / 2) * (large ? .62 : .5), n = i % 4 === 1 ? 'rock-small' : 'hedge', o = ombres(await ville(n)); o.scale.setScalar(n === 'hedge' ? al(.8, .6) : al(.4, .22)); o.position.set(x + al(.1, -.1), .02, 2.05 + al(.2)); o.rotation.y = n === 'hedge' ? Math.PI / 2 + al(.2, -.2) : al(6); s.add(o); }
    const r = moteur(l, h); r.render(s, vueRoute(l, h, large)); return r.domElement.toDataURL('image/png');
  };
  // Un morceau de route : pavés entre deux bordures, posé à plat
  function route(L = 1.5) {
    const o = new T.Group(), n = Math.round(L / .25), f = boite(L, .1, .78, .03, 0x4b4266); f.position.y = .05; o.add(f);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const m = boite(L / n - .025, .07, .17, .025, new T.MeshStandardMaterial({ color: teinte(0xa797b4, .05), roughness: .9 })); m.position.set((i + .5 - n / 2) * L / n, .11, (j - 1) * .19); o.add(m); }
    for (const z of [-.34, .34]) for (let i = 0; i < n / 2; i++) { const m = boite(2 * L / n - .03, .12, .09, .025, new T.MeshStandardMaterial({ color: teinte(0x7fa06a, .04), roughness: .9 })); m.position.set((i * 2 + 1 - n / 2) * L / n, .13, z); o.add(m); }
    return o;
  }
  // Rubans vus de dessus, qui se répètent sans raccord : la route, et le trait sur la carte
  window.ruban = async (l, h, carte) => {
    g = 41; const s = new T.Scene(); s.add(new T.HemisphereLight(0xffffff, 0x6a5a80, 1.7)); const d = new T.DirectionalLight(0xffe6c4, 2.2); d.position.set(0, 6, 4); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3 }); s.add(d);
    const V = l / h, N = 6, p = V / N;
    if (carte) {
      const t = await tex.loadAsync('/dl/papier/Pergament1.png'); t.colorSpace = T.SRGBColorSpace; t.repeat.set(.5, .16); t.offset.set(.25, .42); const m = new T.Mesh(new T.PlaneGeometry(V + 1, 1.2), new T.MeshStandardMaterial({ map: t, color: 0xf3dcb0 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; s.add(m);
      for (let i = 0; i < N; i++) { const b = boite(p * .62, .08, .15, .04, 0xc2263a); b.position.set((i + .5 - N / 2) * p, .05, 0); s.add(b); }
    } else {
      const cols = Array.from({ length: N * 3 }, () => teinte(0xa797b4, .06)), f = boite(V + 2, .1, 1.2, .01, 0x4b4266); f.position.y = -.05; s.add(f);
      for (let i = -1; i <= N; i++) { for (let j = 0; j < 3; j++) { const m = boite(p - .05, .12, .2, .04, new T.MeshStandardMaterial({ color: cols[((i + N) % N) * 3 + j], roughness: .9 })); m.position.set((i + .5 - N / 2 + (j % 2) * .5) * p, .03, (j - 1) * .225); s.add(m); }
        for (const z of [-.42, .42]) { const m = boite(p - .05, .2, .14, .05, new T.MeshStandardMaterial({ color: cols[((i + N) % N) * 3].clone().lerp(new T.Color(0x6f9a5c), .8), roughness: .9 })); m.position.set((i + .5 - N / 2) * p, .06, z); s.add(m); } }
    }
    const c = new T.OrthographicCamera(-V / 2, V / 2, .5, -.5, .1, 40); c.position.set(0, 10, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0); const r = moteur(l, h); r.render(s, c); return r.domElement.toDataURL('image/png');
  };
  function camera(l, h, large) {
    const c = new T.PerspectiveCamera(30, l / h, .1, 60);
    c.position.set(0, 2.55, large ? 8.2 : 9.6); c.lookAt(0, large ? 2.42 : 2.62, 0); return c;
  }
  window.fondSalle = async (l, h, large) => { const s = await salle(large), r = moteur(l, h); r.setClearColor(0x1d1230, 1); r.render(s, camera(l, h, large)); return r.domElement.toDataURL('image/png'); };
  window.fondReserve = async (l, h, large) => { const s = await salle(large, true), r = moteur(l, h); r.setClearColor(0x12242a, 1); r.render(s, camera(l, h, large)); return r.domElement.toDataURL('image/png'); };
  window.fondMarche = async (l, h, large) => { const s = await marche(large), r = moteur(l, h); r.setClearColor(0x1a1840, 1); r.render(s, camera(l, h, large)); return r.domElement.toDataURL('image/png'); };
  window.tableSalle = async (l, h, large, marche, tapis) => {
    g = 11; const s = new T.Scene(); lumieres(s, { force: .6 });
    const L = large ? 14 : 7.2;
    for (let i = 0; i < 4; i++) { const p = boite(L, .16, .415, .045, new T.MeshStandardMaterial({ color: teinte(0x8a5236, .025), roughness: .75 })); p.position.set(0, 1.0, .92 + i * .425); s.add(p); }
    const n = boite(L * .985, .02, .62, .01, tapis || (marche ? 0xa8324a : 0x5b3a8f)); n.position.set(0, 1.09, 1.55); s.add(n);
    for (const z of [1.27, 1.83]) { const f = boite(L * .985, .024, .05, .01, 0xe9a93c); f.position.set(0, 1.092, z); s.add(f); }
    for (let i = 0, N = large ? 9 : 5; i < N; i++) { const b = boite(L / N - .03, .46, .1, .035, new T.MeshStandardMaterial({ color: teinte(0x6b3e2b, .03), roughness: .85 })); b.position.set((i + .5 - N / 2) * L / N, .68, 2.3); s.add(b); }
    for (const x of [-1, 1]) { const q = boite(.3, 1, .3, .04, 0x6b3b20); q.position.set(x * (L / 2 - .6), .4, 1.9); s.add(q); }
    if (marche) for (const [i, d] of ['citrouilles', 'carottes'].entries()) { const o = ombres(await lot(d)); o.scale.setScalar(large ? .95 : .62); o.position.set((i ? 1 : -1) * (large ? 3.6 : 1.95), 1.09, 1.35); o.rotation.y = i ? -.3 : .3; s.add(o); }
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
  // Objets du marché, montés avec des planches et les légumes du Food Kit
  const BOIS = 0xb9804f;
  function cagette(L = 1.5, P = 1, H = .46) {
    const o = new T.Group(), pl = (l, h, p, x, y, z) => { const m = boite(l, h, p, .02, new T.MeshStandardMaterial({ color: teinte(BOIS, .035), roughness: .85 })); m.position.set(x, y, z); o.add(m); };
    for (let i = 0; i < 4; i++) pl(L, .05, P / 4 - .03, 0, .03, (i - 1.5) * P / 4);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { pl(L, H / 2 - .05, .05, 0, .13 + i * H / 2, s * P / 2); pl(.05, H / 2 - .05, P, s * L / 2, .13 + i * H / 2, 0); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) pl(.1, H + .06, .1, a * (L / 2 - .03), H / 2 + .02, b * (P / 2 - .03));
    return o;
  }
  const RANGE = {   // [modèle, x, y, z, échelle, rx, ry, rz]
    citrouilles: [['pumpkin-basic', -.42, .1, -.16, 1.25], ['pumpkin-basic', .4, .1, -.18, 1.2, 0, 1], ['pumpkin', 0, .16, .18, 1.25, 0, .5], ['pumpkin-basic', 0, .44, -.2, 1, 0, 2]],
    carottes: Array.from({ length: 11 }, (_, i) => ['carrot', -.52 + (i % 6) * .21, .36 + (i > 5 ? .12 : 0), i > 5 ? .42 : .3, 1.35, -1.2, 0, (i % 3 - 1) * .16]),
    champignons: Array.from({ length: 10 }, (_, i) => ['mushroom', -.46 + (i % 4) * .31 + (i > 7 ? .2 : 0), .16 + (i > 7 ? .22 : 0), (Math.floor(i / 4) % 2 ? .22 : -.2) * (i > 7 ? .2 : 1), 2.1, .15, i, .1]),
  };
  async function lot(nom) { const o = cagette(); for (const [n, x, y, z, k, rx = 0, ry = 0, rz = 0] of RANGE[nom]) { const p = await plat(n); p.scale.setScalar(k); p.position.set(x, y, z); p.rotation.set(rx, ry, rz); o.add(p); } return o; }
  function balance() {
    const o = new T.Group(), or = (g, x, y, z, rx = 0, ry = 0, rz = 0, c = 0xd9a441) => { const m = new T.Mesh(g, mat(c, { metalness: .35, roughness: .4 })); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); o.add(m); };
    or(new T.CylinderGeometry(.34, .4, .1, 32), 0, .05, 0, 0, 0, 0, 0x6b3b20); or(new T.CylinderGeometry(.045, .065, 1.05, 16), 0, .6, 0); or(new T.CylinderGeometry(.035, .035, 1.5, 12), 0, 1.08, 0, 0, 0, Math.PI / 2); or(new T.SphereGeometry(.085, 20, 16), 0, 1.13, 0);
    for (const s of [-1, 1]) { or(new T.CylinderGeometry(.36, .22, .09, 32), s * .72, .5, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5, p = new T.Vector3(s * .72, 1.06, 0), q = new T.Vector3(s * .72 + Math.cos(a) * .32, .53, Math.sin(a) * .32); o.add(new T.Mesh(new T.TubeGeometry(new T.LineCurve3(p, q), 2, .011, 6), mat(0x8a6a30))); } }
    return o;
  }
  function panier() {
    const o = new T.Group(); for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.TorusGeometry(.5 + i * .028, .05, 10, 40), mat(i % 2 ? 0xc08a52 : 0xa9713e)); m.rotation.x = Math.PI / 2; m.position.y = .06 + i * .083; o.add(m); }
    const f = new T.Mesh(new T.CylinderGeometry(.5, .48, .05, 32), mat(0x8a5a32)); f.position.y = .05; o.add(f); const a = new T.Mesh(new T.TorusGeometry(.62, .045, 10, 40, Math.PI), mat(0x9a6636)); a.position.y = .52; a.scale.y = 1.05; o.add(a); return o;
  }
  function piece(e = 1) { const o = new T.Group(), m = mat(0xf0b536, { metalness: .45, roughness: .32 }), c = new T.Mesh(new T.CylinderGeometry(.2 * e, .2 * e, .055 * e, 32), m); o.add(c); const b = new T.Mesh(new T.TorusGeometry(.17 * e, .016 * e, 8, 32), mat(0xffd77a, { metalness: .5, roughness: .3 })); b.rotation.x = Math.PI / 2; b.position.y = .028 * e; o.add(b); return o; }
  // Un tampon encreur posé sur son papier : manche en bois tourné, semelle de couleur, marque ronde
  function tampon(c) {
    const o = new T.Group(), f = boite(1.35, .03, 1, .01, 0xf1dcb4); f.position.set(.12, .02, .05); f.rotation.y = .12; o.add(f);
    const a = new T.Mesh(new T.TorusGeometry(.27, .03, 10, 48), mat(c, { roughness: .6 })); a.rotation.x = Math.PI / 2; a.position.set(.42, .045, .2); a.scale.z = .2; o.add(a);
    const signe = c === 0x2f9e5b ? [[-.1, .04, .2, .8], [.05, -.02, .36, -.85]] : [[0, 0, .36, .785], [0, 0, .36, -.785]];
    for (const [x, z, l, r] of signe) { const m = boite(l, .02, .06, .008, c); m.position.set(.42 + x, .05, .2 + z); m.rotation.y = -r; o.add(m); }
    const t = new T.Group(), bois = mat(0xa8683a, { roughness: .5 }), P = [[0, 0], [.17, 0], [.2, .05], [.13, .12], [.085, .24], [.1, .36], [.18, .46], [.215, .58], [.18, .7], [.09, .77], [0, .785]].map(([x, y]) => new T.Vector2(x, y));
    const s = boite(.62, .15, .5, .05, c, { roughness: .45 }); s.position.y = .1; t.add(s); const b = boite(.56, .1, .44, .04, 0x7a4a2a); b.position.y = .21; t.add(b);
    const m = new T.Mesh(new T.LatheGeometry(P, 40), bois); m.position.y = .25; t.add(m); t.position.set(-.3, .03, -.08); t.rotation.y = .25; o.add(t); return o;
  }
  const MONTES = { '@oui': () => tampon(0x2f9e5b), '@non': () => tampon(0xc8352f), '@cagette': cagette, '@balance': balance, '@panier': panier, '@piece': piece, '@charrette': () => ville('cart'), '@route': () => route(), '@bout': () => route(.62), '@haute': () => ville('cart-high'), '@citrouilles': () => lot('citrouilles'), '@carottes': () => lot('carottes'), '@champignons': () => lot('champignons') };

  // Objets : liste [modèle, x, y, z, échelle, rx, ry, rz]
  window.objet = async (pieces, { l = 360, h = 300, cam = [0, 2.1, 3.1], vise = [0, .28, 0], fov = 24, sol = true } = {}) => {
    const s = new T.Scene(); const d = lumieres(s, { force: .85 }); d.castShadow = true; d.position.set(-2.5, 6, 3); d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); d.shadow.radius = 5;
    for (const [n, x, y, z, k, rx = 0, ry = 0, rz = 0] of pieces) {
      if (n === '@jus') { const j = new T.Mesh(new T.CylinderGeometry(k, k, .02, 24), mat(0xb5174f, { roughness: .25 })); j.position.set(x, y, z); s.add(j); continue; } const o = ombres(await (MONTES[n] ? MONTES[n]() : plat(n))); o.scale.setScalar(k); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); s.add(o); }
    if (sol) { const p = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShadowMaterial({ opacity: .38 })); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; s.add(p); }
    const c = new T.PerspectiveCamera(fov, l / h, .1, 30); c.position.set(...cam); c.lookAt(...vise);
    const r = moteur(l, h); r.render(s, c); return r.domElement.toDataURL('image/png');
  };
  window.decorPret = true;
})();
