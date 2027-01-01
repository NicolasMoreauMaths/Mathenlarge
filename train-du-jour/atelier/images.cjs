// Photos des trains du dépôt et affiche de l'atelier, prises dans le jeu lui-même.
// Serveur à la racine du site sur le port 8765 ; node images.cjs <dossier du jeu> <affiche.webp>
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [, , D, A] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 640, height: 740 } });
  p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:8765/train-du-jour/?classe=6e&jour='+(process.argv[4]||'2027-01-01')); await p.waitForFunction('window.__train', null, { timeout: 30000 });
  const L = await p.evaluate(async () => {
    const { TRAINS } = await import('/train-du-jour/scene.js'), { T, P } = __train.sc._, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(360, 240); r.toneMapping = T.NeutralToneMapping; const R = [];
    for (const t of TRAINS) {
      const s = new T.Scene(), g = new T.Group(); s.add(g, new T.HemisphereLight(0xfff7ea, 0x8a7a66, 1.9)); const d = new T.DirectionalLight(0xffe9c4, 2.6); d.position.set(4, 7, 6); s.add(d); let z = 0;
      t.v.slice(0, 2).forEach(n => { const o = P[n].clone(true), q = new T.Box3().setFromObject(o); o.position.z = z - q.max.z; z -= q.max.z - q.min.z + .1; g.add(o); }); g.rotation.y = .75;
      const bb = new T.Box3().setFromObject(g, true), c = bb.getCenter(new T.Vector3()), cam = new T.OrthographicCamera(-3, 3, 2, -2, -50, 100); cam.position.copy(c).add(new T.Vector3(0, .42, 1)); cam.lookAt(c); cam.updateMatrixWorld();
      const pts = []; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const w of [bb.min.z, bb.max.z]) pts.push(new T.Vector3(x, y, w).applyMatrix4(cam.matrixWorldInverse)); const h = Math.max(...pts.map(v => Math.abs(v.x)), ...pts.map(v => Math.abs(v.y) * 1.5)) * 1.04; cam.left = -h; cam.right = h; cam.top = h / 1.5; cam.bottom = -h / 1.5; cam.updateProjectionMatrix(); r.render(s, cam); R.push(r.domElement.toDataURL('image/webp', .88));
    } return R;
  });
  L.forEach((u, i) => fs.writeFileSync(`${D}/images/train-${i}.webp`, Buffer.from(u.split(',')[1], 'base64')));
  await p.evaluate(() => { const { sc, E, change } = __train, { cam, T, train } = sc._; change(E().solution); document.querySelectorAll('#haut,#plaque,#bas,#calque').forEach(e => { e.style.display = 'none'; }); });
  await p.waitForTimeout(900); const u = await p.evaluate(async () => { const { sc, C } = __train, { cam, train, T, rendu } = sc._; sc.rouler(C(), { gare: async () => true }); await new Promise(r => { const t0 = performance.now(); (function v() { const w = train.children[0]; if (w.position.x > +(window.__x || -1.2) || performance.now() - t0 > 9000) r(); else requestAnimationFrame(v); })(); }); const w = new T.Vector3(); train.children[0].getWorldPosition(w); cam.fov = 30; cam.position.set(w.x + 1.35, 1.55, w.z + 2.3); cam.lookAt(w.x + .02, .62, w.z - .2); const q = new T.Vector3(); sc._.monde.children[0].children.concat(sc._.monde.children[1].children).forEach(o => { if (!o.isGroup) return; o.getWorldPosition(q); if (q.z > w.z + .3 && q.z < w.z + 2.4 && Math.abs(q.x - w.x - .5) < 1.6 && o.scale.x > .4) o.visible = false; }); cam.updateProjectionMatrix(); return sc.photo(); });
  fs.writeFileSync(A, Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
