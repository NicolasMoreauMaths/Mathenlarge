// La vue 3D : elle affiche la partie que la page lui donne (maj), et renvoie les gestes de l'élève (jeu.*).
// Elle ne connaît aucune règle : ni coups possibles, ni échec, ni fin de partie ne sont calculés ici.
import { Group, MathUtils, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, Sprite, SpriteMaterial, Plane, PlaneGeometry, Quaternion, Raycaster, SRGBColorSpace, AgXToneMapping, NeutralToneMapping, Vector2, Vector3, WebGLRenderer, CanvasTexture, AdditiveBlending } from "three";
import { Decor, Fichiers, matieres, ombreContact, Y_TABLE } from "./scene.js";
import { Marques, imageEtoile } from "./marques.js";

const lin = t => t, doux = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, sorti = t => 1 - (1 - t) ** 3, entre = t => t * t;
const borne = MathUtils.clamp, x_ = i => i % 8 - 3.5, z_ = i => Math.floor(i / 8) - 3.5;
const HAUT = { K: 1.62, Q: 1.46, B: 1.22, N: 1.24, R: 1, P: .84 };
/** Rotation propre à chaque pièce : les cavaliers se montrent de profil, comme sur l'échiquier à plat ; la fente du fou regarde l'élève. */
const TOUR = { marbre: { B: 0 }, bois: { B: 0 } }, CAVALIER = { w: -1.9, b: -1.3 };
const NIVEAUX = [{ dpr: 1, ombre: 512, reflet: 0 }, { dpr: 1.6, ombre: 1024, reflet: 0 }, { dpr: 2, ombre: 2048, reflet: .5 }];

export class Vue3D {
  constructor({ conteneur, base = "", jeu, petit = false, calme = false, qualite = null }) {
    Object.assign(this, { conteneur, jeu, petit, calme });
    const c = this.toile = document.createElement("canvas"); c.tabIndex = 0; c.className = "e3d-toile"; c.setAttribute("role", "application");
    c.setAttribute("aria-label", "Échiquier en 3D. Flèches pour choisir une case, Entrée pour jouer.");
    this.r = new WebGLRenderer({ canvas: c, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false });
    this.r.outputColorSpace = SRGBColorSpace; this.r.toneMapping = NeutralToneMapping; void AgXToneMapping;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = PCFShadowMap;
    this.f = new Fichiers(base, petit ? "p" : "g"); this.d = new Decor(this.r); this.m = new Marques(this.d.marques);
    this.cam = new PerspectiveCamera(20, 1, 1, 160); this.vise = new Vector3(); this.az = 0; this.el = 1; this.zoom = 1; this.dist = 20; this.azJoueur = 0;
    this.ents = []; this.file = []; this.tweens = new Set(); this.vues = {}; this.images = 0; this.dansLeDecor = [];
    this.fixe = qualite !== null; this.niveau = qualite ?? (petit ? 1 : 2);
    this.rayon = new Raycaster(); this.pt = new Vector2(); this.sol = new Plane(new Vector3(0, 1, 0), 0);
    conteneur.appendChild(c); this.gestes(); this.clavier();
    this.obs = new ResizeObserver(() => this.taille()); this.obs.observe(conteneur);
    c.addEventListener("webglcontextlost", e => { e.preventDefault(); this.perdu = setTimeout(() => this.jeu.panne?.(), 4000); });
    c.addEventListener("webglcontextrestored", () => { clearTimeout(this.perdu); this.d.ambiance(this.soir); this.ombres(); this.demande(); });
  }

  // ── Chargement ──
  async charge(style, { soir, claire, sombre }, avance) {
    this.f.avance = avance; this.style = style; this.soir = soir; this.couleurs = [claire, sombre];
    const f = this.f, [geo, pieces, mat, table, bc, bs, mc, ms] = await Promise.all([f.modele("plateau"), f.modele(style), matieres(f, style), f.image("table", true), f.image("case-bois-claire"), f.image("case-bois-sombre"), f.image("case-marbre-claire"), f.image("case-marbre-sombre")]);
    for (const t of [bc, bs, mc, ms]) t.colorSpace = "";
    this.d.monte(geo, { table, boisClaire: bc, boisSombre: bs, marbreClaire: mc, marbreSombre: ms });
    this.jeux = { [style]: { pieces, mat } }; this.contact = ombreContact(); this.geoContact = new PlaneGeometry(1.12, 1.12).rotateX(-Math.PI / 2);
    await document.fonts?.load?.('800 40px "DM Sans"').catch(() => {});
    this.d.ambiance(soir); this.d.matiere(style, claire, sombre); this.d.oriente(false); this.regleNiveau();
    this.halo = this.anneau(); this.taille();
  }
  async change(style, avance) {
    if (!this.jeux[style]) { this.f.fait = this.f.total = 0; this.f.avance = avance; const [pieces, mat] = await Promise.all([this.f.modele(style), matieres(this.f, style)]); this.jeux[style] = { pieces, mat }; }
    this.passe(); this.style = style; this.d.matiere(style, ...this.couleurs);
    for (const e of this.ents) this.habille(e); await this.prepare(); this.ombres(); this.demande();
  }
  theme(soir) { this.soir = soir; this.d.ambiance(soir); this.demande(); }
  plateau(claire, sombre) { this.couleurs = [claire, sombre]; this.d.matiere(this.style, claire, sombre); this.demande(); }
  /** Prépare les programmes graphiques avant de montrer la vue : pas d'à-coup au premier coup joué. */
  async prepare() { try { await this.r.compileAsync(this.d.scene, this.cam); } catch { /* pas grave : ce sera fait à la première image */ } }

  // ── Pièces ──
  habille(e) {
    const { pieces, mat } = this.jeux[this.style], [c, t] = e.code; e.g.clear(); e.corps = new Group();
    const pose = (geo, m) => { const o = new Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.userData.e = e; e.corps.add(o); };
    pose(pieces[t], mat[c + t]); if (pieces[t + "_tete"]) pose(pieces[t + "_tete"], mat[`${c}${t}_tete`]);
    e.corps.rotation.y = this.tourne(e); e.g.add(e.corps);
    e.contact = new Mesh(this.geoContact, this.contact); e.contact.renderOrder = 12; e.contact.scale.setScalar(t === "P" ? .86 : 1); e.g.add(e.contact);
  }
  tourne(e) { const [c, t] = e.code, a = this.azJoueur; return a + (t === "N" ? CAVALIER[(c === "w") === (a === 0) ? "w" : "b"] : TOUR[this.style][t] ?? 0); }
  cree(code) { const e = { code, g: new Group(), ou: null }; this.habille(e); this.d.pieces.add(e.g); this.ents.push(e); return e; }
  enleve(e) { this.d.pieces.remove(e.g); this.ents.splice(this.ents.indexOf(e), 1); }
  /** Où se range une pièce : sur sa case, ou à côté du plateau si elle est prise. */
  place(ou) {
    if (ou.case !== undefined) return { x: x_(ou.case), y: 0, z: z_(ou.case), k: 1 };
    const s = (ou.camp === "w") === (this.azJoueur === 0) ? 1 : -1, a = this.azJoueur === 0 ? 1 : -1; let u, v, k;   // s = 1 : prises de l'élève
    if (this.cotes) { k = .82; u = s * (5.42 + (ou.n >> 3) * .74); v = s * (3.55 - (ou.n & 7) * .76); }
    else { k = .6; u = s * (-3.92 + ou.n * .56); v = s > 0 ? 5.22 : -5.72; }
    return { x: a * u, y: Y_TABLE, z: a * v, k };
  }
  pose(e, ou = e.ou) { e.ou = ou; const p = this.place(ou); e.g.position.set(p.x, p.y, p.z); e.g.scale.setScalar(p.k); e.g.rotation.set(0, 0, 0); e.corps.position.set(0, 0, 0); e.corps.rotation.set(0, this.tourne(e), 0); e.contact.visible = true; e.contact.position.y = .006; }

  // ── Mise à jour depuis la partie ──
  /** etat = { id, n, b, wc, bc, dernier, sel, dests, echec, indice, noirs, sansAnim } — une copie de la partie de la page. */
  maj(etat) {
    this.recent = etat; const p = this.file.at(-1)?.etat ?? this.vu;
    const change = !p || p.id !== etat.id || p.n !== etat.n || p.noirs !== etat.noirs || p.b.some((x, i) => x !== etat.b[i]);
    if (change) { this.file.push({ etat, poses: [] }); if (this.file.length > 3 || document.hidden) this.passe(); else this.suite(); }
    else { if (this.tenue && !this.traine && !this.jeu.promo?.()) { const e = this.tenue; this.tenue = null; this.retour(e); }
      if (this.file.length) this.file.at(-1).etat = etat; else this.vu = etat; }
    this.dessineMarques();
  }
  /** Appelle f au moment où la pièce touche le plateau (bruit du coup), ou tout de suite s'il n'y a rien en cours. */
  aLaPose(f) { const d = this.enCours && !this.file.length ? this.enCours : this.file.at(-1); if (d && !d.pose) d.poses.push(f); else f(); }
  occupe() { return !!this.enCours || this.file.length > 0; }
  suite() {
    if (this.enCours || !this.file.length) return;
    const p = this.enCours = this.file.shift();
    const fini = () => { this.touche(p); this.vu = p.etat ?? this.vu; this.enCours = null; this.dessineMarques(); this.file.length ? this.suite() : this.jeu.calme?.(); };
    if (p.scene) { p.scene(fini); return; }
    this.joue(p, fini);
  }
  touche(p) { if (p.pose) return; p.pose = true; p.poses.forEach(f => f()); }
  joue(p, fini) {
    const { etat } = p, v = this.vu, suit = v && v.id === etat.id && etat.n === v.n + 1 && etat.dernier, L = [];
    const cibles = []; etat.b.forEach((c, i) => { if (c) cibles.push({ code: c, ou: { case: i } }); });
    etat.wc.forEach((c, n) => cibles.push({ code: c, ou: { camp: "w", n } })); etat.bc.forEach((c, n) => cibles.push({ code: c, ou: { camp: "b", n } }));
    const memes = (a, b) => a && a.case === b.case && a.camp === b.camp && a.n === b.n, reste = new Set(this.ents), prend = (e, c) => { reste.delete(e); cibles.splice(cibles.indexOf(c), 1); L.push([e, c]); };
    let promu = null, acteur = null, prise = null;
    if (suit) {                                                       // le coup joué : qui bouge, qui est pris
      const { from, to, promo } = etat.dernier; acteur = this.ents.find(e => e.ou.case === from);
      const nb = etat.wc.length + etat.bc.length > v.wc.length + v.bc.length ? (etat.wc.length > v.wc.length ? { camp: "w", n: etat.wc.length - 1 } : { camp: "b", n: etat.bc.length - 1 }) : null;
      if (nb) { const c = cibles.find(x => memes(x.ou, nb)); prise = this.ents.find(e => e !== acteur && e.code === c.code && (e.ou.case === to || e.ou.case === Math.floor(from / 8) * 8 + to % 8)); if (prise) prend(prise, c); }
      const c = cibles.find(x => x.ou.case === to); if (acteur && c) { if (promo) promu = c.code; prend(acteur, c); }
    }
    for (const e of [...reste]) { const c = cibles.find(x => x.code === e.code && memes(x.ou, e.ou)); if (c) prend(e, c); }
    for (const c of [...cibles]) { let m = null, dm = 1e9; const pc = this.place(c.ou); for (const e of reste) if (e.code === c.code) { const d = Math.hypot(e.g.position.x - pc.x, e.g.position.z - pc.z); if (d < dm) { dm = d; m = e; } } if (m) prend(m, c); }
    const neuves = cibles.slice(), partantes = [...reste];

    const tourne = !v || v.noirs !== etat.noirs, premiere = !v; let suivent = null;
    if (tourne) { this.azJoueur = etat.noirs ? Math.PI : 0; this.d.oriente(etat.noirs); const a = this.azJoueur; if (premiere || this.calme || p.vite || v.id !== etat.id) { this.az = a; this.recentre(true); } else { this.tourneVers(a); suivent = L.filter(([e, c]) => memes(c.ou, e.ou) && !e.couche).map(([e]) => [e, e.g.position.clone(), e.corps.rotation.y]); } if (!suivent) this.ents.forEach(e => { if (!L.some(([x, c]) => x === e && !memes(c.ou, e.ou))) this.pose(e); }); }
    const vite = p.vite || this.calme || premiere || document.hidden;
    if (vite) {
      partantes.forEach(e => this.enleve(e)); L.forEach(([e, c]) => { if (e.code !== c.code) { e.code = c.code; this.habille(e); } this.pose(e, c.ou); }); neuves.forEach(c => this.pose(this.cree(c.code), c.ou));
      this.tenue = null; this.ombres(); this.demande(); if (premiere) { this.touche(p); this.vu = etat; this.enCours = null; if (this.file.length) this.suite(); else this.jeu.calme?.(); return; } fini(); return;
    }
    let n = 1; const bout = () => { if (--n === 0) fini(); }, dure = f => { n++; f(bout); };
    if (suit && acteur) {
      partantes.forEach(e => this.enleve(e)); neuves.forEach(c => this.pose(this.cree(c.code), c.ou));
      const c = L.find(x => x[0] === acteur)[1], tenue = this.tenue === acteur && etat.sansAnim; this.tenue = null;
      const roque = L.find(([e, d]) => e !== acteur && e !== prise && !memes(e.ou, d.ou));
      const dep = acteur.g.position.clone(), arr = this.place(c.ou), dl = Math.hypot(arr.x - dep.x, arr.z - dep.z), saute = acteur.code[1] === "N" && !tenue;
      const T = tenue ? 130 : saute ? 480 : 250 + Math.min(260, dl * 46), h = saute ? 1.75 : .2;
      if (prise) { const cp = L.find(x => x[0] === prise)[1]; dure(ok => this.range(prise, cp.ou, tenue ? 0 : T * .42, ok)); }
      dure(ok => {
        acteur.ou = c.ou;
        this.anime(T, (t, brut) => {
          const u = tenue ? sorti(t) : doux(t); acteur.g.position.x = dep.x + (arr.x - dep.x) * u; acteur.g.position.z = dep.z + (arr.z - dep.z) * u;
          acteur.g.position.y = tenue ? dep.y * (1 - entre(brut)) : saute ? dep.y * (1 - brut) + 4 * h * brut * (1 - brut) : Math.max(dep.y * (1 - brut), h * Math.min(1, brut * 7, (1 - brut) * 6)); this.contactSous(acteur);
        }, () => { this.pose(acteur, c.ou); this.touche(p); this.marqueCoup(etat); if (promu) dure(k => this.promotion(acteur, promu, k)); if (etat.echec >= 0) dure(k => this.echec(etat.echec, k)); ok(); }, lin);
      });
      if (roque) dure(ok => { const [e, d] = roque, a = e.g.position.clone(), b = this.place(d.ou); this.anime(520, (t, r) => { e.g.position.set(a.x + (b.x - a.x) * doux(t), 4 * 1.95 * r * (1 - r), a.z); this.contactSous(e); }, () => { this.pose(e, d.ou); this.jeu.bruit?.(); ok(); }, lin, T * .6); });
    } else {                                                          // annulation, partie reprise, nouvelle partie : chacun retourne à sa place
      this.tenue = null; const nouvelle = !v || v.id !== etat.id && etat.n === 0;
      partantes.forEach(e => this.enleve(e)); neuves.forEach(c => this.pose(this.cree(c.code), c.ou));
      for (const [e, c] of L) {
        if (memes(e.ou, c.ou) && !e.couche) { if (e.g.position.y !== 0 || nouvelle) this.pose(e, c.ou); continue; }
        const a = e.g.position.clone(), ka = e.g.scale.x, q0 = e.corps.quaternion.clone(), q1 = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), this.tourne(e)), b = this.place(c.ou); e.couche = false; e.ou = c.ou; e.corps.position.set(0, 0, 0);
        dure(ok => this.anime(nouvelle ? 520 : 380, t => { const u = doux(t); e.g.position.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + Math.sin(Math.PI * t) * (nouvelle ? 1.1 : .5), a.z + (b.z - a.z) * u); e.g.scale.setScalar(ka + (b.k - ka) * u); e.corps.quaternion.slerpQuaternions(q0, q1, u); this.contactSous(e); }, () => { this.pose(e, c.ou); ok(); }, lin, nouvelle ? Math.random() * 180 : 0));
      }
    }
    if (suivent) dure(ok => this.anime(850, t => { const u = doux(t); for (const [e, a, y] of suivent) { const b = this.place(e.ou); e.g.position.set(a.x + (b.x - a.x) * u, b.y, a.z + (b.z - a.z) * u); e.corps.rotation.set(0, y + Math.PI * u, 0); } }, () => { suivent.forEach(([e]) => this.pose(e)); ok(); }, lin));
    bout();
  }
  contactSous(e) { const bord = Math.abs(e.g.position.x) < 4.7 && Math.abs(e.g.position.z) < 4.7, y = e.g.position.y - (bord ? 0 : Y_TABLE); e.contact.visible = y < .5; e.contact.position.y = (-y + .006) / e.g.scale.x; }
  /** La pièce prise est soulevée puis rangée à côté du plateau. */
  range(e, ou, attente, ok) {
    const a = e.g.position.clone(), b = this.place(ou); e.ou = ou;
    this.anime(560, (t, r) => { const u = doux(borne((r - .12) / .88, 0, 1)); e.g.position.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + Math.sin(Math.PI * Math.min(1, r * 1.02)) * 2.1, a.z + (b.z - a.z) * u); e.g.scale.setScalar(1 + (b.k - 1) * u); e.corps.rotation.x = Math.sin(Math.PI * r) * .3; this.contactSous(e); }, () => { this.pose(e, ou); ok(); }, lin, attente);
  }
  promotion(e, code, ok) {
    const { x, z } = e.g.position; this.montreHalo(x, z, "#ffd36a", 900);
    this.anime(260, t => { e.g.scale.set(1 - .5 * t, 1 - .97 * t, 1 - .5 * t); }, () => {
      e.code = code; this.habille(e); this.pose(e);
      this.anime(420, t => { const u = sorti(t); e.g.scale.set(.6 + .4 * u, .04 + .96 * u, .6 + .4 * u); e.corps.rotation.y = this.tourne(e) + (1 - u) * 2.6; }, () => { this.pose(e); ok(); }, lin);
    }, entre);
  }
  echec(i, ok) { this.montreHalo(x_(i), z_(i), "#ff4a30", 620); const e = this.ents.find(q => q.ou.case === i); this.anime(420, t => { if (e) e.corps.rotation.z = Math.sin(t * Math.PI * 5) * .07 * (1 - t); }, () => { if (e) this.pose(e); ok(); }, lin); }
  /** Échec et mat : la caméra se rapproche et le roi se couche. */
  mat(i) {
    const p = { poses: [], etat: null, fin: true };
    p.scene = fini => {
      const e = this.ents.find(q => q.ou.case === i); if (!e) return fini();
      // il tombe du côté où il y a de la place (il couvre presque deux cases) : à droite, à gauche, vers l'élève, puis vers le fond
      const s = this.azJoueur ? -1 : 1, pris = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8 && this.ents.some(q => q.ou.case === r * 8 + f), bas = .36, tomb = Math.PI / 2 - .13;
      const [dx, dz] = [[s, 0], [-s, 0], [0, s], [0, -s]].map(([x, z], k) => [x, z, (pris(i % 8 + x, (i >> 3) + z) ? 6 : 0) + (pris(i % 8 + 2 * x, (i >> 3) + 2 * z) ? 2 : 0) + k * .5]).sort((a, b) => a[2] - b[2])[0];
      const axe = new Vector3(dz, 0, -dx), droit = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), this.tourne(e));
      const couche = u => { const a = tomb * u, c = bas * (1 - Math.cos(a)); e.corps.quaternion.setFromAxisAngle(axe, a).multiply(droit); e.corps.position.set(dx * c, bas * Math.sin(a), dz * c); e.contact.visible = u < .3; };
      e.couche = true;
      if (this.calme || p.vite || document.hidden) { couche(1); this.ombres(); this.demande(); return fini(); }
      const v0 = this.vise.clone(), z0 = this.zoom, el0 = this.el, v1 = new Vector3(x_(i) * .75, .2, z_(i) * .75);
      this.montreHalo(x_(i), z_(i), "#ff4a30", 900);
      this.anime(800, t => { const u = doux(t); this.vise.lerpVectors(v0, v1, u); this.zoom = z0 + (1.75 - z0) * u; this.el = el0 + (Math.min(el0, .8) - el0) * u; }, () => {}, lin);
      this.anime(1000, t => { const u = t < .62 ? (t / .62) ** 2.6 : 1 - Math.abs(Math.sin((t - .62) / .38 * Math.PI * 2)) * .07 * (1 - (t - .62) / .38); couche(u); }, () => {
        couche(1); this.jeu.bruit?.(); this.anime(650, () => {}, () => { const z1 = this.zoom, e1 = this.el, w = this.vise.clone(); fini(); this.anime(700, t => { const u = doux(t); this.zoom = z1 + (1 - z1) * u; this.vise.copy(w).multiplyScalar(1 - u); this.el = e1 + (this.elDefaut - e1) * u; }, () => {}, lin); }, lin);
      }, lin, 420);
    };
    this.file.push(p); this.suite();
  }
  anneau() {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 60, 128, 128, 126);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.7, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const m = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); m.visible = false; m.renderOrder = 20; this.d.marques.add(m); return m;
  }
  montreHalo(x, z, coul, d) { const h = this.halo; h.material.color.set(coul); h.position.set(x, .03, z); h.visible = true; this.anime(d, t => { h.scale.setScalar(.8 + sorti(t) * 1.7); h.material.opacity = (1 - t) * .95; }, () => { h.visible = false; }, lin); }

  /** Un toucher passe tout ce qui bouge : la partie en est aussitôt au dernier coup. */
  passe() {
    for (let tour = 0; tour < 40 && (this.tweens.size || this.enCours || this.file.length); tour++) {
      this.file.forEach(p => { p.vite = true; }); for (const t of [...this.tweens]) { this.tweens.delete(t); t.pas(t.courbe(1), 1); t.fin(); }
      if (!this.enCours) this.suite();
    }
    this.ombres(); this.demande();
  }
  marqueCoup(etat) { this.coupVu = etat; this.dessineMarques(); }
  dessineMarques() {
    const e = this.recent, v = this.enCours?.pose && this.enCours.etat ? this.enCours.etat : this.vu ?? e, L = []; if (!e) return;
    if (v?.dernier) L.push(["dernier", v.dernier.from], ["dernier", v.dernier.to]);
    if (e.indice && !this.enCours) for (const i of [e.indice.from, e.indice.to]) if (i !== undefined) L.push(["indice", i]);
    for (const i of v?.echecs ?? [v?.echec]) if (i >= 0) L.push(["echec", i]);
    if (e.sel !== null) L.push(["choisie", e.sel]);
    for (const i of e.dests) L.push([e.b[i] || i === e.passant ? "prise" : "coup", i]);
    if (this.vuCase !== undefined && this.vuCase >= 0) L.push(["vise", this.vuCase]);
    if (this.curseur !== undefined && this.clavierVu) L.push(["curseur", this.curseur]);
    for (const i of v?.etoiles ?? []) L.push(["etoile", i]);
    this.m.montre(L); this.montreEtoiles(v?.etoiles ?? [], v?.id);
    // la pièce choisie se soulève un peu
    for (const q of this.ents) if (q !== this.tenue && !this.enCours) { const but = q.ou.case !== undefined && q.ou.case === e.sel ? .16 : 0; if (q.ou.case !== undefined && !q.couche && Math.abs(q.g.position.y - but) > .001) { const y0 = q.g.position.y; if (this.calme) { q.g.position.y = but; this.contactSous(q); this.ombres(); } else if (q.but !== but) { q.but = but; this.anime(110, t => { if (q !== this.tenue && q.ou.case !== undefined) { q.g.position.y = y0 + (but - y0) * t; this.contactSous(q); } }, () => { q.but = undefined; }, sorti, 0, true); } } }
    this.demande();
  }

  /** Étoiles à ramasser (école) : une étoile flotte sur sa case, et s'envole quand la pièce s'y pose. */
  montreEtoiles(cases, id) {
    const E = this.etoiles ??= new Map(), meme = this.etoilesDe === id; this.etoilesDe = id;
    for (const [i, s] of [...E]) if (!cases.includes(i) || !meme) {
      E.delete(i); const enleve = () => { this.d.marques.remove(s); s.material.dispose(); };
      if (!meme || this.calme) { enleve(); continue; }
      this.montreHalo(x_(i), z_(i), "#ffd36a", 700); this.anime(420, t => { s.position.y = .5 + sorti(t) * 1.5; s.scale.setScalar(.66 + t * .5); s.material.opacity = 1 - t * t; }, enleve, lin);
    }
    for (const i of cases) if (!E.has(i)) { this.texEtoile ??= imageEtoile(); const s = new Sprite(new SpriteMaterial({ map: this.texEtoile, transparent: true, depthWrite: false, toneMapped: false })); s.position.set(x_(i), .5, z_(i)); s.scale.setScalar(.66); s.renderOrder = 15; this.d.marques.add(s); E.set(i, s); }
  }
  /** Mauvaise réponse ou bonne réponse : un éclat sur la case, sans rien bloquer. */
  eclat(i, bon) { this.montreHalo(x_(i), z_(i), bon ? "#ffd36a" : "#ff4a30", 700); }

  // ── Images : rien n'est redessiné tant que rien ne bouge ──
  anime(duree, pas, fin, courbe = lin, attente = 0) { this.tweens.add({ t0: null, duree, pas, fin, courbe, attente }); this.demande(); }
  demande() { if (!this.prevu && this.actif) this.prevu = requestAnimationFrame(t => this.image(t)); }
  ombres() { this.d.cle.shadow.needsUpdate = true; }
  image(t) {
    this.prevu = 0; if (!this.actif) return;
    const bouge = this.tweens.size > 0;
    if (bouge) {
      for (const w of [...this.tweens]) {
        if (w.t0 === null) w.t0 = t + w.attente; if (t < w.t0) continue;
        const r = Math.min(1, (t - w.t0) / w.duree); w.pas(w.courbe(r), r); if (r >= 1) { this.tweens.delete(w); w.fin(); }
      }
      this.ombres();
    }
    this.glisse(); this.rends(); this.mesure(t, bouge || this.elan);
    if (this.tweens.size || this.elan) this.demande();
  }
  rends() {
    this.cadre(); this.images++;
    if (this.d.miroir) this.d.dessineMiroir(this.cam, this.ents.filter(e => e.ou.case === undefined && e.g.position.y < 0).map(e => e.g).concat(this.ents.map(e => e.contact)));
    this.r.render(this.d.scene, this.cam);
  }
  /** Si l'appareil peine pendant une animation, la qualité baisse d'un cran (reflets, puis ombres et finesse). */
  mesure(t, bouge) {
    const d = t - (this.tAvant ?? t); this.tAvant = t; if (!bouge || this.fixe || d <= 0 || d > 400) { this.mes = []; return; }
    (this.mes ??= []).push(d); if (this.mes.length < 24) return;
    const m = this.mes.slice(6).sort((a, b) => a - b)[9]; this.mes = []; if (m > 30 && this.niveau > 0) { this.niveau--; this.regleNiveau(); this.taille(); this.jeu.niveau?.(this.niveau); }
  }
  regleNiveau() { const n = NIVEAUX[this.niveau], s = this.d.cle.shadow; if (s.mapSize.x !== n.ombre) { s.mapSize.set(n.ombre, n.ombre); s.map?.dispose(); s.map = null; } this.ombres(); }
  montre(oui) { this.actif = oui; if (oui) { this.taille(); this.ombres(); this.demande(); } else { this.passe(); cancelAnimationFrame(this.prevu); this.prevu = 0; } }

  // ── Caméra ──
  taille() {
    const r = this.conteneur.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return;
    this.L = Math.round(r.width); this.H = Math.round(r.height); const n = NIVEAUX[this.niveau], dpr = Math.min(devicePixelRatio || 1, n.dpr);
    this.r.setPixelRatio(dpr); this.r.setSize(this.L, this.H, false);
    this.d.reglerMiroir(n.reflet ? Math.round(this.L * dpr * n.reflet) : 0, Math.round(this.H * dpr * n.reflet));
    this.calibre(); this.ombres(); this.demande();
  }
  /** Trouve la distance où plateau et pièces prises tiennent dans la zone libre (sans les panneaux), et la meilleure place des prises. */
  calibre() {
    const c = this.conteneur.getBoundingClientRect(), z = this.jeu.zone?.() ?? c; this.zone = { x: z.left - c.left, y: z.top - c.top, l: z.width, h: z.height };
    const portrait = this.zone.l < this.zone.h * 1.02; const el = this.jeu.pente?.() ?? 1.05;   // assez haut pour que la croix du roi laisse voir le milieu de la case derrière lui
    if (this.elDefaut === undefined || Math.abs(this.el - this.elDefaut) < .001) this.el = el; this.elDefaut = el;
    const F = this.foyer = 2.7 * Math.max(this.zone.l, this.zone.h);
    const essai = cotes => {
      const P = []; for (const x of [-4.75, 4.75]) for (const zz of [-4.75, 4.75]) P.push([x, -.2, zz]); for (const x of [-3.9, 3.9]) P.push([x, 1.6, -3.5], [x, .9, 3.5]);
      if (cotes) for (const s of [-1, 1]) for (const zz of [-3.6, 3.6]) P.push([s * 6.45, Y_TABLE, zz], [s * 6.3, Y_TABLE + 1, zz]);
      else for (const s of [-1, 1]) for (const x of [-4.1, 4.1]) P.push([x, Y_TABLE, s > 0 ? 5.42 : -5.7], [x, Y_TABLE + .8, s > 0 ? 5.2 : -5.7]);
      let a = 8, b = 120, B; for (let k = 0; k < 30; k++) { const d = (a + b) / 2; B = this.boite(P, d, F, el); if (B.x1 - B.x0 > this.zone.l - 8 || B.y1 - B.y0 > this.zone.h - 8) a = d; else b = d; } return { d: b, B: this.boite(P, b, F, el), cotes };
    };
    const A = essai(true), D = essai(false), m = A.d < D.d * (portrait ? 1 : 1.1) ? A : D; this.dist = m.d; this.decal = [(m.B.x0 + m.B.x1) / 2, (m.B.y0 + m.B.y1) / 2];
    if (this.cotes !== m.cotes) { this.cotes = m.cotes; this.ents.forEach(e => { if (e.ou.camp && !this.enCours) this.pose(e); }); }
    this.caseEcran = F / this.dist; this.jeu.camera?.();
  }
  boite(P, d, F, el) { const s = Math.sin(el), c = Math.cos(el), B = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }; for (const [x, y, z] of P) { const p = d - (z * c + y * s), X = F * x / p, Y = F * (z * s - y * c) / p; B.x0 = Math.min(B.x0, X); B.x1 = Math.max(B.x1, X); B.y0 = Math.min(B.y0, Y); B.y1 = Math.max(B.y1, Y); } return B; }
  cadre() {
    const c = this.cam, d = this.dist / this.zoom; c.fov = 2 * Math.atan(this.H / 2 / this.foyer) * 180 / Math.PI; c.aspect = this.L / this.H; c.near = Math.max(1, d - 14); c.far = d + 90;
    const cx = this.zone.x + this.zone.l / 2 - this.decal[0], cy = this.zone.y + this.zone.h / 2 - this.decal[1];
    c.setViewOffset(this.L, this.H, this.L / 2 - cx, this.H / 2 - cy, this.L, this.H);
    c.position.set(this.vise.x + d * Math.cos(this.el) * Math.sin(this.az), this.vise.y + d * Math.sin(this.el), this.vise.z + d * Math.cos(this.el) * Math.cos(this.az)); c.lookAt(this.vise); c.updateMatrixWorld();
  }
  estRecentree() { let a = (this.az - this.azJoueur) % (2 * Math.PI); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return Math.abs(a) < .02 && Math.abs(this.el - this.elDefaut) < .02 && Math.abs(this.zoom - 1) < .02 && this.vise.length() < .03; }
  recentre(vite) {
    this.vaz = this.vel = 0; const a0 = this.az, e0 = this.el, z0 = this.zoom, v0 = this.vise.clone(); let da = (this.azJoueur - a0) % (2 * Math.PI); if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    const va = u => { this.az = a0 + da * u; this.el = e0 + ((this.elDefaut ?? 1) - e0) * u; this.zoom = z0 + (1 - z0) * u; this.vise.copy(v0).multiplyScalar(1 - u); };
    if (vite || this.calme) { va(1); this.az = this.azJoueur; this.demande(); this.jeu.camera?.(); } else this.anime(420, va, () => { this.az = this.azJoueur; this.jeu.camera?.(); }, doux);
  }
  tourneVers(a) { const a0 = this.az, d = MathUtils.euclideanModulo(a - a0, 2 * Math.PI); this.anime(850, t => { this.az = a0 + d * t; }, () => { this.az = a; }, doux); }
  glisse() { this.elan = Math.abs(this.vaz ?? 0) + Math.abs(this.vel ?? 0) > .0004; if (!this.elan || this.rot?.appuye) return; this.az -= this.vaz; this.el = borne(this.el + this.vel, .42, 1.5); this.vaz *= .88; this.vel *= .88; }
  zoome(k, x, y) {
    const a = this.auSol(x, y, 0); this.zoom = borne(this.zoom * k, 1, 2.6); this.cadre(); const b = this.auSol(x, y, 0);
    if (a && b) { this.vise.x = borne(this.vise.x + a.x - b.x, -4, 4); this.vise.z = borne(this.vise.z + a.z - b.z, -4, 4); }
    this.vise.multiplyScalar(borne((this.zoom - 1) * 4, 0, 1)); this.demande(); this.jeu.camera?.();
  }

  // ── Toucher ──
  vers(x, y) { const r = this.toile.getBoundingClientRect(); this.pt.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); this.rayon.setFromCamera(this.pt, this.cam); }
  auSol(x, y, h = 0) { this.vers(x, y); this.sol.constant = -h; const v = new Vector3(); return this.rayon.ray.intersectPlane(this.sol, v) ? v : null; }
  caseSol(x, y) { const v = this.auSol(x, y); if (!v || Math.abs(v.x) > 4 || Math.abs(v.z) > 4) return -1; return Math.floor(v.z + 4) * 8 + Math.floor(v.x + 4); }
  /** Quelle case l'élève a-t-il voulu toucher ? La pièce vue sous le doigt d'abord, la case sinon, puis la pièce jouable la plus proche. */
  quelle(x, y, doigt) {
    const S = this.caseSol(x, y), e = this.recent; if (!e) return S; this.vers(x, y);
    const sur = this.ents.filter(q => q.ou.case !== undefined && q.g.visible), h = this.rayon.intersectObjects(sur.map(q => q.corps), true)[0], P = h ? h.object.userData.e.ou.case : -1;
    if (e.sel !== null) {                                            // une pièce est choisie : on cherche surtout où elle va
      if (P >= 0 && e.dests.includes(P)) return P;
      if (S >= 0 && e.dests.includes(S)) { if (P < 0 || P === e.sel) return S; const c = this.ecran(x_(S), 0, z_(S)); if (Math.hypot(c.x - x, c.y - y) < this.caseEcran * this.zoom * .36) return S; }
      if (P >= 0) return P;
      if (doigt && !(S >= 0 && this.jeu.peut(S))) { let m = -1, dm = 15; for (const i of e.dests) { const c = this.ecran(x_(i), 0, z_(i)), d = Math.hypot(c.x - x, c.y - y) - this.caseEcran * this.zoom * .42; if (d < dm) { dm = d; m = i; } } if (m >= 0) return m; }
      return S;
    }
    if (P >= 0 && this.jeu.peut(P)) return P; if (S >= 0 && this.jeu.peut(S)) return S;
    if (doigt) { let m = -1, dm = 13; for (const q of sur) if (this.jeu.peut(q.ou.case)) for (const k of [.1, .5, .85]) { const c = this.ecran(x_(q.ou.case), HAUT[q.code[1]] * k, z_(q.ou.case)), d = Math.hypot(c.x - x, c.y - y) - this.caseEcran * this.zoom * .2; if (d < dm) { dm = d; m = q.ou.case; } } if (m >= 0) return m; }
    return P >= 0 ? P : S;
  }
  ecran(x, y, z) { const v = new Vector3(x, y, z).project(this.cam), r = this.toile.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }
  gestes() {
    const c = this.toile, D = new Map(); let g = null, pince = null, bloque = false;
    const seuil = e => e.pointerType === "mouse" ? 6 : 11;
    const lache = () => { this.traine = false; if (g?.piece !== undefined) { const f = g; g = null; this.tenue = null; this.vuCase = undefined; this.retour(f.ent); this.jeu.lache(-1); } g = null; if (this.rot) this.rot = null; };
    c.addEventListener("pointerdown", e => {
      if (e.isPrimary && D.size) { D.clear(); pince = null; bloque = false; lache(); }        // premier doigt posé : un ancien doigt jamais relâché ne compte plus
      D.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { c.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ } this.clavierVu = false;
      if (D.size === 2) { lache(); const [a, b] = [...D.values()]; pince = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; bloque = true; return; }
      if (D.size > 2 || bloque) return;
      const enScene = this.enCours?.fin; this.passe(); this.vaz = this.vel = 0; if (enScene) { bloque = true; return; }
      const i = e.button === 0 || e.pointerType !== "mouse" ? this.quelle(e.clientX, e.clientY, e.pointerType !== "mouse") : -1;
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, i, bouge: false, droit: e.button > 0 };
      if (!g.droit && i >= 0 && this.jeu.peut(i) && !(this.recent.sel !== null && this.recent.dests.includes(i))) { g.piece = i; g.ent = this.ents.find(q => q.ou.case === i); this.jeu.prend(i); }
      else this.rot = { appuye: true };
      c.focus({ preventScroll: true });
    });
    c.addEventListener("pointermove", e => {
      const p = D.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; }
      if (pince && D.size >= 2) {
        const [a, b] = [...D.values()], d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
        this.zoome(d / pince.d, x, y); this.az -= (x - pince.x) * .006; this.el = borne(this.el + (y - pince.y) * .005, .42, 1.5); pince = { d, x, y }; this.jeu.camera?.(); this.demande(); return;
      }
      if (!g || e.pointerId !== g.id) { if (!D.size && e.pointerType === "mouse") this.survole(e.clientX, e.clientY); return; }
      if (!g.bouge && Math.hypot(e.clientX - g.x, e.clientY - g.y) < seuil(e)) return;
      if (g.piece !== undefined) {
        g.bouge = this.traine = true; if (!g.ent) return; this.tenue = g.ent; const v = this.auSol(e.clientX, e.clientY, 0); if (!v) return;
        g.ent.g.position.set(borne(v.x, -5.5, 5.5), .34, borne(v.z, -5.5, 5.5)); this.contactSous(g.ent); g.ent.contact.visible = true; const s = this.caseSol(e.clientX, e.clientY); if (s !== this.vuCase) { this.vuCase = s; this.dessineMarques(); }
        c.style.cursor = "grabbing"; this.ombres(); this.demande();
      } else {
        if (!g.bouge) { g.bouge = true; g.px = e.clientX; g.py = e.clientY; if (!g.droit && g.i >= 0) this.jeu.refuse?.(g.i); }
        const dx = e.clientX - g.px, dy = e.clientY - g.py; g.px = e.clientX; g.py = e.clientY; this.vaz = dx * .0062; this.vel = dy * .005; this.az -= this.vaz; this.el = borne(this.el + this.vel, .42, 1.5); g.t = e.timeStamp; c.style.cursor = "move"; this.jeu.camera?.(); this.demande();
      }
    });
    const fin = e => {
      const annule = e.type === "pointercancel"; D.delete(e.pointerId); if (D.size < 2) pince = null; if (bloque) { if (!D.size) bloque = false; g = null; this.rot = null; return; }
      if (!g || g.id !== e.pointerId) return; const f = g; g = null; this.traine = false; this.rot = null; c.style.cursor = "";
      if (f.piece !== undefined) {
        this.vuCase = undefined;
        if (!f.bouge) { this.jeu.lache(annule ? -1 : f.piece); return; }
        const s = annule ? -1 : this.caseSol(e.clientX, e.clientY), ok = s >= 0 && this.recent.dests.includes(s); if (ok) f.ent.g.position.set(x_(s), .3, z_(s)); else { this.tenue = null; this.retour(f.ent); }
        this.jeu.lache(s === f.piece ? f.piece : s); this.dessineMarques(); return;
      }
      if (f.bouge) { if (e.timeStamp - (f.t ?? 0) > 60 || this.calme) this.vaz = this.vel = 0; this.demande(); this.jeu.camera?.(); return; }          // on a tourné la vue : jamais un coup
      if (!annule && !f.droit) this.jeu.touche(f.i);
    };
    c.addEventListener("pointerup", fin); c.addEventListener("pointercancel", fin); c.addEventListener("contextmenu", e => e.preventDefault());
    c.addEventListener("wheel", e => { e.preventDefault(); this.zoome(Math.exp(-e.deltaY * (e.deltaMode ? .04 : .0014)), e.clientX, e.clientY); }, { passive: false });
    c.addEventListener("dblclick", e => e.preventDefault());
  }
  retour(e) { if (!e || e.ou.case === undefined) return; const a = e.g.position.clone(), b = this.place(e.ou); if (this.calme) { this.pose(e); this.ombres(); this.demande(); return; } this.anime(170, t => { e.g.position.set(a.x + (b.x - a.x) * t, a.y * (1 - t), a.z + (b.z - a.z) * t); this.contactSous(e); }, () => this.pose(e), sorti); }
  survole(x, y) { const i = this.quelle(x, y, false), e = this.recent, s = i >= 0 && this.jeu.peut(i) ? "grab" : e && e.sel !== null && e.dests.includes(i) ? "pointer" : ""; if (this.toile.style.cursor !== s) this.toile.style.cursor = s; }
  clavier() {
    this.toile.addEventListener("keydown", e => {
      const s = this.azJoueur ? -1 : 1, F = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
      if (F) { e.preventDefault(); this.passe(); if (!this.clavierVu) this.curseur ??= this.recent?.sel ?? (s > 0 ? 52 : 11); else { const f = this.curseur % 8 + F[0], r = (this.curseur >> 3) + F[1]; if (f >= 0 && f < 8 && r >= 0 && r < 8) this.curseur = r * 8 + f; } this.clavierVu = true; this.jeu.dit?.(this.curseur); this.dessineMarques(); }
      else if ((e.key === "Enter" || e.key === " ") && this.clavierVu) { e.preventDefault(); this.passe(); this.jeu.touche(this.curseur); }
      else if (e.key === "Escape" && this.recent?.sel != null) { e.preventDefault(); this.jeu.lache(-1); }
      else if (e.key === "+" || e.key === "=" || e.key === "-") { e.preventDefault(); const r = this.toile.getBoundingClientRect(); this.zoome(e.key === "-" ? .85 : 1.18, r.left + this.zone.x + this.zone.l / 2, r.top + this.zone.y + this.zone.h / 2); }
      else if (e.key === "0" || e.key === "Home") { e.preventDefault(); this.recentre(); }
    });
    this.toile.addEventListener("blur", () => { this.clavierVu = false; this.dessineMarques(); });
  }
}
window.Echecs3D = { Vue3D };
