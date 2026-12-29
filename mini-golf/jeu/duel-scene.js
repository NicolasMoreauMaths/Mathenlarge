// La scène du duel : deux golfeurs, deux balles, le tremplin au-dessus de l'eau, la visée libre.
import * as T3 from '../lib/three.module.min.js'; import { GLTFLoader } from '../lib/GLTFLoader.js'; import { Scene } from './scene.js'; import { Golfeur } from './golfeur.js'; import { calme } from './effets.js'; import { BUTTE } from './duel-regles.js';
const V = (x, y, h = 0) => new T3.Vector3(x, h, -y), R = .17, SOMMET = .36;
export class SceneDuel extends Scene {
  async charger(suivi) { const [g] = await Promise.all([new GLTFLoader().loadAsync('modeles/duel.glb'), super.charger(suivi)]); for (const s of g.scenes) { this.M[s.name] = s; s.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.metalness = 0; } }); } await this.habit('k'); }
  monter(T) {
    this.focus = null; this.triangle = []; this.zoneFlou = null; this.installer(T); const A = this.attente, e = Math.sign(A[0] - T.depart[0]) || 1;
    // la butte du trou : le damier continue dessus
    const TV = T.trou, haut = d => d < BUTTE ? SOMMET * .5 * (1 + Math.cos(Math.PI * Math.max(0, d - .3) / (BUTTE - .3))) : 0; let sol = null; this.G.traverse(o => { if (o.isMesh && o.material.map && !sol && Math.abs(o.position.y - .02) < 1e-6) sol = o; });
    this.G.children.filter(o => Math.hypot(o.position.x - TV[0], o.position.z + TV[1]) < 1e-3).forEach(o => { o.position.y += SOMMET; }); const gb = new T3.RingGeometry(.26, BUTTE, 72, 14); gb.rotateX(-Math.PI / 2); { const q = gb.attributes.position, uv = gb.attributes.uv, [x0, y0, x1, y1] = this.B; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setY(i, haut(Math.hypot(x, z)) + .004); uv.setXY(i, (x + TV[0] - x0) / (x1 - x0), (-z + TV[1] - y0) / (y1 - y0)); } gb.computeVertexNormals(); }
    const mb = new T3.Mesh(gb, sol.material); mb.position.copy(V(...TV, .02)); mb.castShadow = mb.receiveShadow = true; this.G.add(mb); this.pente = p => haut(Math.hypot(p[0] - TV[0], p[1] - TV[1]));
    // le tremplin, posé au bord de l'eau dans l'axe du tir direct
    const o = this.modele('duel-tremplin'), b = new T3.Box3().setFromObject(o), d = b.getSize(new T3.Vector3()), c = b.getCenter(new T3.Vector3()), g = new T3.Group(); o.children.forEach(m => m.position.sub(new T3.Vector3(c.x, b.min.y, c.z))); o.scale.set(T.tremplin.l / d.x, .55 / d.y, 1.15 / d.z); g.add(o); o.rotation.y = -Math.PI / 2; g.rotation.y = 0; g.position.copy(V(T.tremplin.p[0] - .5, T.tremplin.p[1], .03)); this.G.add(g); this.rampe = g;
    const eau = T.eau[0]; for (const [x, y, n, k] of [[eau[0] + .3, eau[1] + .25, 'rock_smallC', 1.5], [eau[2] - .35, eau[3] - .3, 'rock_smallA', 1.6], [eau[0] + .4, eau[3] - .3, 'plant_bush', .9], [eau[2] - .5, eau[1] + .3, 'lily_large', 1.7]]) { const q = this.modele(n, k); q.position.copy(V(x, y, .02)); q.rotation.y = x * 3; this.G.add(q); }
    const r = new Golfeur(this.perso, this.modele('golf-club-blue')); r.habiller(this.tenues.k, this.A.nuit); this.G.add(r.o); this.joueurs = [this.golfeur, r]; this.places = [A, [A[0] + e * .2 - .1, A[1] - 1.35]]; r.attendre(this.places[1], T.depart, true); this.balles[0].visible = true; this.pos = [[...T.depart], [...T.depart]];
    const X = T.tremplin; this.vivant.push(() => { for (const b of Object.values(this.balles)) { const x = b.position.x - X.p[0] + 1.08, sur = !this.vol && x > 0 && x < 1.08 && Math.abs(-b.position.z - X.p[1]) < X.l / 2; b.userData.i.position.y = sur ? .55 * x / 1.08 : this.pente([b.position.x, -b.position.z]); } });
    this.vivant.push((t, dt) => { const a = this.joueurs[1 - this.tour]; if (a && a !== this.golfeur) { a.oeil = this.balles[this.tour]?.position; a.image(dt * this.tempo * (this.vite || 1), this.vite || 1); } }); this.tour = 0;
  }
  /** Au tour du joueur j : sa balle, son golfeur */
  passer(j) { const g = this.joueurs[this.tour]; if (this.tour !== j) { g.attendre(this.places[this.tour], this.T.trou); } this.tour = this.j = j; this.golfeur = this.joueurs[j]; this.attente = this.places[j]; this.balles[j].visible = true; this.balles[j].scale.setScalar(1); }
  poserBalle(j, p) { const b = this.balles[j]; b.visible = true; b.position.copy(V(...p, .02 + R)); b.scale.setScalar(1); this.j = j; }
  montrerBalles(q) { for (const j of [0, 1]) this.balles[j].visible = q[j]; }
  /** On reprend la balle pour la poser sur un croisement */
  async reposer(j, p) { const b = this.balles[j], a = b.position.clone(), z = V(...p, .02 + R), d = a.distanceTo(z); if (d > .02) await this.anime(.32 + d * .12, k => { b.position.lerpVectors(a, z, k); b.position.y = z.y + Math.sin(k * Math.PI) * .4; }); b.position.copy(z); }
  /** La balle redescend la butte, puis roule jusqu'au croisement */
  async redescendre(j, p) { const b = this.balles[j], a = b.position.clone(), z = V(...p, .02 + R), d = a.distanceTo(z), ax = new T3.Vector3().subVectors(z, a).normalize().cross(new T3.Vector3(0, -1, 0)); let av = 0; await this.anime(.5 + d * .28, k => { b.position.lerpVectors(a, z, k); b.userData.i.rotateOnWorldAxis(ax, (k - av) * d / R); av = k; }, k => k * k * (3 - 2 * k)); }
  /** La ligne de visée : des points le long du chemin, qui s'effacent. Elle ne dit rien de la longueur. */
  ligne(pts, couleur = 0xfff0b0) {
    if (this.vise) { this.G.remove(this.vise); this.vise.geometry.dispose(); this.vise.material.dispose(); this.vise = null; } if (!pts) return; const P = []; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = P.reste || .42; s < L; s += .42) P.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]); }
    if (!P.length) return; const I = this.vise = new T3.InstancedMesh(new T3.CircleGeometry(.085, 16), new T3.MeshBasicMaterial({ color: couleur, toneMapped: false, depthWrite: false, depthTest: false, transparent: true }), P.length), M = new T3.Matrix4(), q = new T3.Quaternion().setFromEuler(new T3.Euler(-Math.PI / 2, 0, 0)); I.renderOrder = 4; I.userData.moi = true; P.forEach((p, i) => { M.compose(V(...p, .07 + this.pente(p)), q, new T3.Vector3(1, 1, 1).multiplyScalar(1 - .45 * i / P.length)); I.setMatrixAt(i, M); }); this.G.add(I);
  }
  effacerTriangle() { (this.triangle || []).forEach(o => { this.G.remove(o); }); this.triangle = []; if (this.focus) { this.focus = null; this.cadrer(); } }
  /** L'indice : l'angle droit entre la balle et le trou (ou son image de l'autre côté du mur bleu) */
  montrerTriangle(p, g, replie) {
    this.effacerTriangle(); const c = [g[0], p[1]], t = (a, b, k, w) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < .1) return; const m = this.trait(a, b, k, w, 1, .08); m.material.depthTest = false; m.renderOrder = 3; this.triangle.push(m); }; t(p, c, 0xffc531, .13); t(c, g, 0xffc531, .13); t(p, g, 0xffffff, .1);
    const s = Math.sign(p[0] - c[0]) * .4, u = Math.sign(g[1] - c[1]) * .4; if (s && u) { t([c[0] + s, c[1]], [c[0] + s, c[1] + u], 0xffffff, .06); t([c[0] + s, c[1] + u], [c[0], c[1] + u], 0xffffff, .06); }
    if (replie) { const o = this.modele('golf-flag-blue', 1.5); o.position.copy(V(...g, 0)); this.G.add(o); this.triangle.push(o); for (let x = Math.min(p[0], g[0]) - 1; x <= Math.max(p[0], g[0]) + 1; x++) this.triangle.push(this.trait([x, this.B[3] + .55], [x, g[1] + 1], 0x8a6a3a, .04, .6, -.02)); for (let y = this.B[3] + 1; y <= g[1] + 1; y++) this.triangle.push(this.trait([Math.min(p[0], g[0]) - 1, y], [Math.max(p[0], g[0]) + 1, y], 0x8a6a3a, .04, .6, -.02)); this.focus = [this.B[0] - .6, this.B[1] - .6, this.B[2] + .6, g[1] + 1.2]; this.cadrer(); }
  }
  /** Fait vivre un coup : ce qui roule passe par la scène du parcours, les vols au-dessus de l'eau se font ici. */
  async lancer(S, force, evt) {
    let lot = [], reste = force; const b = this.balles[this.j], jouer = async fin => { if (!lot.length) return; const R2 = { pas: lot, fin: fin ? S.fin : 'suite', p: S.p, bord: fin ? S.bord : 0 }, l = lot.reduce((s, q) => s + (q.type === 'roule' ? Math.hypot(q.a[0] - q.de[0], q.a[1] - q.de[1]) : 0), 0), r = await this.jouer(R2, reste, evt); reste = Math.max(.05, reste - l); lot = []; return r; };
    for (const s of S.pas) { if (s.type !== 'saut') { lot.push(s); continue; } if (await jouer(false) === 'barre') return 'barre';
      const v = 2.31 * Math.sqrt(Math.max(reste, .5)), haut = Math.min(1.7, .35 + s.l * .17), a = V(...s.de, .57 + R), z = V(...s.a, .02 + R); evt?.('tunnel', .6); this.fx.jaillir('nuage', s.de, { n: 5, h: .4, t: [.3, .6], v: 1, haut: .7, vie: .5, op: .6 });
      this.vol = true; await this.anime(Math.max(.45, s.l / Math.max(v, 3.4)), k => { b.position.lerpVectors(a, z, k); b.position.y = a.y + (z.y - a.y) * k + 4 * haut * k * (1 - k); b.userData.i.rotation.z -= .2; this.fx.roule([b.position.x, -b.position.z], 5, false, b.position.y); }, k => k); this.vol = false; reste = Math.max(.05, reste - s.l); if (!s.court) { evt?.('pose', .9); this.fx.jaillir('nuage', s.a, { n: 5, c: 0xe3c98d, t: [.3, .6], v: 1, haut: .5, vie: .5, op: .6 }); if (!calme) this.choc = .3; } }
    return jouer(true);
  }
  /** Le point du gazon sous le doigt, butte comprise */
  pointVu(x, y) { const r = this.pointSol(x, y); if (!r) return r; const c = this.cam.position, o = [c.x, -c.z]; let p = r; for (let i = 0; i < 6; i++) { const k = this.pente(p) / c.y; p = [r[0] + (o[0] - r[0]) * k, r[1] + (o[1] - r[1]) * k]; } return p; }
  ou(j) { const p = this.balles[j].position; return [p.x, -p.z]; }
}
