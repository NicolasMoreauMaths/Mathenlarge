// Cordée · D.A. « Carnet d'alpiniste » : les grands effets des cordées, dessinés à l'encre et à l'aquarelle.
// Même contrat que effets-combos/src/cordee.js (window.EffetsCombos.cordee) : le jeu dit où et quand,
// ce fichier dit à quoi cela ressemble. Deux toiles 2D (derrière et devant les cartes), en mode « produit »
// pour que l'encre se pose sur le papier au lieu de briller.
//   lavis   : tache d'aquarelle qui s'étale, bord plus foncé
//   plume   : trait effilé tiré d'un coup de plume
//   goutte  : éclaboussure d'encre
//   flamme  : flamme dessinée au trait, remplie d'un lavis, qui monte en ondulant
//   crayon  : éclair tracé au crayon, qui se dessine de haut en bas
//   cercle  : cercle à main levée qui s'agrandit
//   fleche  : flèche courbe qui se trace (un compagnon multiplie le coef)
//   tampon  : coup de tampon rouge, pour les très grosses cordées
(() => {
  const PI = Math.PI, TAU = PI * 2;
  const C = { encre: "#1f2b45", brique: "#b4452e", ocre: "#c38a2c", sapin: "#2e5e4b", lavis: "#3f73a0", prune: "#7a3f82", gris: "#8a8578" };
  /** un style par niveau (paliers d'effets.json) : couleur du lavis, couleur du trait */
  const NIV = [
    { lavis: C.ocre, trait: C.brique },
    { lavis: C.ocre, trait: C.brique },
    { lavis: C.ocre, trait: C.brique },
    { lavis: C.brique, trait: C.encre },
    { lavis: C.brique, trait: C.encre },
    { lavis: C.ocre, trait: C.encre },
  ];
  const FLAMMES = [0, 0, 2.5, 3.5, 4.5, 5]; // par seconde
  const hasard = (a, b) => a + Math.random() * (b - a), parmi = (l) => l[(Math.random() * l.length) | 0];
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const sortie = (k) => 1 - (1 - k) ** 3;
  /** le bas de la barre du score : les grands effets restent en dessous */
  const plafond = () => { const b = document.querySelector(".jauge, #jauge, .barre-score"); return b ? b.getBoundingClientRect().bottom + 12 : 130; };

  /** un contour irrégulier, tiré une fois par tache */
  function contour(n, bosse) { const r = []; let v = 1; for (let i = 0; i < n; i++) { v = v * 0.55 + hasard(1 - bosse, 1 + bosse) * 0.45; r.push(v); } return r; }
  function tracerContour(x, cx, cy, R, forme, tour) {
    const n = forme.length;
    x.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = tour + (i / n) * TAU, r = R * forme[i % n], px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (!i) x.moveTo(px, py); else { const a0 = tour + ((i - 0.5) / n) * TAU, r0 = R * (forme[i % n] + forme[(i - 1) % n]) / 2 * 1.04; x.quadraticCurveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0, px, py); }
    }
    x.closePath();
  }

  /** le tampon, dessiné une fois sur une petite toile (encre usée) */
  let tamponImg = null;
  function tampon() {
    if (tamponImg) return tamponImg;
    const s = 256, c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = c.height = s;
    x.translate(s / 2, s / 2);
    x.strokeStyle = x.fillStyle = C.brique;
    x.lineWidth = 11; x.beginPath(); x.arc(0, 0, 112, 0, TAU); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 94, 0, TAU); x.stroke();
    x.setLineDash([3, 7]); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 80, 0, TAU); x.stroke(); x.setLineDash([]);
    // une étoile à cinq branches et trois petits sommets
    x.beginPath();
    for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? 24 : 58; x.lineTo(Math.cos(a) * r, Math.sin(a) * r - 6); }
    x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-62, 52); x.lineTo(-34, 22); x.lineTo(-18, 38); x.lineTo(2, 14); x.lineTo(30, 44); x.lineTo(44, 30); x.lineTo(64, 52); x.lineWidth = 5; x.lineJoin = "round"; x.stroke();
    // l'encre ne prend pas partout
    x.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 260; i++) { x.globalAlpha = hasard(0.3, 1); x.beginPath(); x.arc(hasard(-128, 128), hasard(-128, 128), hasard(0.6, 2.8), 0, TAU); x.fill(); }
    return (tamponImg = c);
  }

  class Toile {
    constructor(cadre) {
      this.c = document.createElement("canvas");
      Object.assign(this.c.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", mixBlendMode: "multiply", display: "none" });
      cadre.append(this.c);
      this.x = this.c.getContext("2d");
      this.vives = [];
    }
    /** finesse des toiles : 1,25 pixel par point au plus (les traits restent nets, le téléphone n'a pas à peindre 4 fois plus) ;
     *  1 si l'appareil peine */
    taille() {
      const p = Math.min(devicePixelRatio || 1, this.finesse || 1.25), w = Math.round(innerWidth * p), h = Math.round(innerHeight * p);
      if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
      this.w = innerWidth; this.h = innerHeight; this.p = p;
    }
    ajouter(g) { this.vives.push({ age: 0, attente: 0, vx: 0, vy: 0, poids: 0, alpha: 1, ...g }); }
    avancer(dt) {
      for (const g of this.vives) {
        if (g.attente > 0) { g.attente -= dt; continue; }
        g.age += dt / g.vie; g.vy += g.poids * dt; g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.frein) { g.vx *= 1 - g.frein * dt; g.vy *= 1 - g.frein * dt; }
      }
      this.vives = this.vives.filter((g) => g.age < 1);
    }
    /** rien à montrer : la toile disparaît, le navigateur n'a plus rien à composer */
    cacher() { if (this.c.style.display !== "none") { this.x.clearRect(0, 0, this.c.width, this.c.height); this.c.style.display = "none"; } }
    dessiner() {
      if (!this.vives.length) return this.cacher();
      this.c.style.display = "";
      const { x, p } = this;
      x.setTransform(p, 0, 0, p, 0, 0);
      x.clearRect(0, 0, this.w, this.h);
      for (const g of this.vives) if (g.attente <= 0) DESSINS[g.type](x, g);
      x.globalAlpha = 1;
    }
    vider() { this.vives = []; this.cacher(); }
    detruire() { this.vives = []; this.c.remove(); }
  }

  /** la tache d'aquarelle : trois voiles décalés, puis un bord plus foncé */
  function peindreLavis(g, echelle) {
    const demi = g.vers * 1.45 + 8, c = document.createElement("canvas"), x = c.getContext("2d"), n = Math.ceil(demi * 2 * echelle);
    c.width = c.height = n; c.demi = demi;
    x.scale(echelle, echelle);
    x.fillStyle = x.strokeStyle = g.teinte;
    for (let i = 0; i < 3; i++) { x.globalAlpha = 0.15; tracerContour(x, demi + i * 2.5, demi - i * 1.5, g.vers * (1 - i * 0.12), g.forme, g.tour + i * 0.7); x.fill(); }
    x.globalAlpha = 0.4; x.lineWidth = 1.6; tracerContour(x, demi, demi, g.vers, g.forme, g.tour); x.stroke();
    return c;
  }
  const fondu = (g, debut = 0.55) => g.alpha * (g.age < debut ? 1 : 1 - (g.age - debut) / (1 - debut));
  const DESSINS = {
    lavis(x, g) {
      // la tache est peinte une fois, à sa taille finale, sur une petite toile ; ensuite on ne fait que l'agrandir
      if (!g.img) g.img = peindreLavis(g, x.getTransform().a);
      const R = g.t + (g.vers - g.t) * sortie(Math.min(1, g.age * 1.6)), k = R / g.vers, d = g.img.demi * k;
      x.globalAlpha = fondu(g, 0.45);
      x.drawImage(g.img, g.x - d, g.y - d, d * 2, d * 2);
    },
    plume(x, g) {
      const k = Math.min(1, g.age / 0.28), L = g.L * sortie(k), d = g.d * (k < 1 ? 0 : sortie((g.age - 0.28) / 0.72)) * 0.5;
      const ca = Math.cos(g.a), sa = Math.sin(g.a), x0 = g.x + ca * (g.r0 + d), y0 = g.y + sa * (g.r0 + d), x1 = x0 + ca * L, y1 = y0 + sa * L;
      const nx = -sa * g.w, ny = ca * g.w, mx = (x0 + x1) / 2 + nx * g.courbe * 3, my = (y0 + y1) / 2 + ny * g.courbe * 3;
      x.globalAlpha = fondu(g, 0.5); x.fillStyle = g.teinte;
      x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx + nx, my + ny, x1, y1); x.quadraticCurveTo(mx - nx, my - ny, x0, y0); x.fill();
    },
    goutte(x, g) {
      x.globalAlpha = fondu(g, 0.6); x.fillStyle = g.teinte;
      x.beginPath(); x.arc(g.x, g.y, g.t * (1 - g.age * 0.4), 0, TAU); x.fill();
      if (g.satellite) { x.beginPath(); x.arc(g.x + g.satellite[0], g.y + g.satellite[1], g.t * 0.35, 0, TAU); x.fill(); }
    },
    flamme(x, g) {
      const h = g.t * (0.6 + 0.6 * sortie(Math.min(1, g.age * 2.2))) * (1 - g.age * 0.35), w = h * 0.42, s = Math.sin(g.age * 9 + g.phase) * w * 0.35;
      const X = g.x, Y = g.y;
      const forme = () => {
        x.beginPath(); x.moveTo(X, Y);
        x.bezierCurveTo(X - w * 1.1, Y - h * 0.15, X - w * 0.7, Y - h * 0.6, X + s * 0.6 - w * 0.15, Y - h * 0.72);
        x.quadraticCurveTo(X + s - w * 0.05, Y - h * 0.86, X + s * 1.6, Y - h);
        x.quadraticCurveTo(X + s + w * 0.35, Y - h * 0.7, X + w * 0.35, Y - h * 0.55);
        x.bezierCurveTo(X + w * 1.05, Y - h * 0.35, X + w * 0.9, Y - h * 0.05, X, Y);
        x.closePath();
      };
      const a = fondu(g, 0.4);
      x.globalAlpha = a * 0.3; x.fillStyle = g.lavis; forme(); x.fill();
      x.globalAlpha = a * 0.9; x.strokeStyle = g.trait; x.lineWidth = 1.8; x.lineJoin = "round"; forme(); x.stroke();
      // une langue intérieure
      x.globalAlpha = a * 0.6; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(X - w * 0.1, Y - h * 0.1); x.quadraticCurveTo(X - w * 0.45, Y - h * 0.4, X + s * 0.8, Y - h * 0.58); x.stroke();
    },
    crayon(x, g) {
      const k = Math.min(1, g.age / 0.22), n = Math.max(1, Math.ceil(g.pts.length * k)), a = fondu(g, 0.35);
      for (const [dx, dy, lw, c, al] of [[0, 0, 3.2, g.trait, 1], [2.5, 1.5, 1.2, g.lavis, 0.7]]) {
        x.globalAlpha = a * al; x.strokeStyle = c; x.lineWidth = lw; x.lineJoin = "round"; x.lineCap = "round";
        x.beginPath(); g.pts.slice(0, n).forEach(([px, py], i) => (i ? x.lineTo(px + dx, py + dy) : x.moveTo(px + dx, py + dy))); x.stroke();
      }
    },
    cercle(x, g) {
      const R = g.t + (g.vers - g.t) * sortie(g.age);
      x.globalAlpha = fondu(g, 0.2) * 0.8; x.strokeStyle = g.teinte; x.lineWidth = g.lw || 1.6;
      tracerContour(x, g.x, g.y, R, g.forme, g.tour); x.stroke();
    },
    fleche(x, g) {
      const k = Math.min(1, g.age / 0.3), a = fondu(g, 0.55), pt = (u) => { const v = 1 - u; return [v * v * g.x0 + 2 * v * u * g.cx + u * u * g.x1, v * v * g.y0 + 2 * v * u * g.cy + u * u * g.y1]; };
      x.globalAlpha = a; x.strokeStyle = g.teinte; x.lineWidth = 2.6; x.lineCap = "round"; x.lineJoin = "round";
      x.beginPath(); for (let i = 0; i <= 24; i++) { const [px, py] = pt((i / 24) * k); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
      if (k >= 1) { const [ax, ay] = pt(0.92), an = Math.atan2(g.y1 - ay, g.x1 - ax); x.beginPath(); x.moveTo(g.x1 - Math.cos(an - 0.5) * 14, g.y1 - Math.sin(an - 0.5) * 14); x.lineTo(g.x1, g.y1); x.lineTo(g.x1 - Math.cos(an + 0.5) * 14, g.y1 - Math.sin(an + 0.5) * 14); x.stroke(); }
    },
    tampon(x, g) {
      const im = tampon(), k = g.age, z = k < 0.1 ? 1.9 - 0.9 * (k / 0.1) : k < 0.16 ? 1 - 0.05 * Math.sin(((k - 0.1) / 0.06) * PI) : 1, t = g.t * z;
      x.globalAlpha = (k < 0.1 ? k / 0.1 : 1) * fondu(g, 0.65) * 0.9;
      x.save(); x.translate(g.x, g.y); x.rotate(g.tour); x.drawImage(im, -t / 2, -t / 2, t, t); x.restore();
    },
  };

  class Effets {
    constructor({ derriere, devant }) {
      this.f = new Toile(derriere); this.d = new Toile(devant);
      Object.assign(this, { niv: 0, cartes: [], feux: [], suite: [], du: 0, halo: 0, prochaine: 1, dernier: 0, fini: false, lentes: 0, moyenne: 16 });
    }
    get style() { return NIV[this.niv]; }
    plusTard(attente, f) { this.suite.push([attente, f]); }
    lieu(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.width, h: r.height }; }
    get rangee() {
      const L = this.cartes.filter((el) => el.isConnected).map((el) => this.lieu(el));
      if (!L.length) return { x: innerWidth / 2, y: innerHeight * 0.45, l: 200, h: 120 };
      const g = Math.min(...L.map((q) => q.x - q.l / 2)), dr = Math.max(...L.map((q) => q.x + q.l / 2));
      return { x: (g + dr) / 2, y: L[0].y, l: dr - g, h: L[0].h };
    }
    // ── petites briques ──
    lavis(s, x, y, t, vers, teinte, vie = 0.9, alpha = 1, attente = 0) { s.ajouter({ type: "lavis", x, y, t, vers, teinte, vie, alpha, attente, forme: contour(16, 0.32), tour: hasard(0, TAU) }); }
    plumes(s, x, y, n, teinte, r0, L, vie = 0.55, eventail = PI, axe = -PI / 2) {
      for (let i = 0; i < n; i++) { const a = eventail >= PI ? (i / n) * TAU + hasard(-0.2, 0.2) : axe + hasard(-eventail, eventail); s.ajouter({ type: "plume", x, y, a, r0: r0 * hasard(0.85, 1.15), L: L * hasard(0.55, 1.2), d: L * hasard(0.3, 0.8), w: hasard(1.6, 3.4), courbe: hasard(-0.4, 0.4), vie: vie * hasard(0.8, 1.2), teinte: Array.isArray(teinte) ? parmi(teinte) : teinte }); }
    }
    gouttes(s, x, y, n, teintes, v = 260) {
      for (let i = 0; i < n; i++) { const a = hasard(0, TAU), q = v * hasard(0.3, 1.1); s.ajouter({ type: "goutte", x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 80, poids: 520, frein: 1.6, t: hasard(1.4, 4.2), vie: hasard(0.5, 0.9), teinte: parmi(teintes), satellite: Math.random() < 0.35 ? [hasard(-7, 7), hasard(-7, 7)] : null }); }
    }
    cercle(s, x, y, t, vers, teinte, vie = 0.6, lw = 1.6, attente = 0) { s.ajouter({ type: "cercle", x, y, t, vers, teinte, vie, lw, attente, forme: contour(14, 0.08), tour: hasard(0, TAU) }); }

    // ── la cordée se forme ──
    encorder(cartes, double = false) {
      const st = double ? { lavis: C.prune, trait: C.prune } : this.style;
      this.cartes = [...cartes];
      this.cartes.forEach((el, i) => this.plusTard(i * 0.08, () => {
        const q = this.lieu(el);
        this.lavis(this.f, q.x, q.y, q.h * 0.35, q.h * 0.85, double ? C.prune : C.ocre, 0.9, 0.9);
        this.gouttes(this.d, q.x, q.y - q.h * 0.45, 4, [st.trait, C.encre], 200);
        this.plumes(this.d, q.x, q.y - q.h * 0.5, 3, st.trait, q.h * 0.08, q.h * 0.28, 0.45, 0.7);
      }));
    }
    // ── les gains ──
    gerbe({ eclat: e }, x, y, force) {
      const st = this.style, n = borne(Math.round(e.nombre * force * 0.45), 3, 26);
      this.gouttes(this.d, x, y, n, [st.trait, C.encre, st.lavis], e.vitesse * 0.6 * force);
      this.plumes(this.d, x, y, borne(Math.round(n * 0.5), 3, 12), [st.trait, C.encre], 10, 26 * Math.sqrt(force), 0.5);
      if (e.nombre >= 20) this.cercle(this.d, x, y, 10, 60 * force, st.trait, 0.5);
    }
    traine(x0, y0, x1, y1, couleurs, taille) {
      const n = borne(Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9), 1, 6), st = this.style;
      for (let i = 1; i <= n; i++) { const k = i / n; this.d.ajouter({ type: "goutte", x: x0 + (x1 - x0) * k + hasard(-1.5, 1.5), y: y0 + (y1 - y0) * k + hasard(-1.5, 1.5), t: borne(taille * 0.18, 1.2, 2.4), vie: 0.3, teinte: i % 3 ? C.encre : st.trait, alpha: 0.5 }); }
    }
    foudroyer(x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0, cx = (x0 + x1) / 2 - dy * 0.25, cy = (y0 + y1) / 2 + dx * 0.25 - 30;
      this.d.ajouter({ type: "fleche", x0, y0, x1, y1, cx, cy, teinte: C.brique, vie: 0.9 });
      this.plusTard(0.27, () => { this.plumes(this.d, x1, y1, 10, [C.brique, C.encre], 14, 34, 0.5); this.cercle(this.d, x1, y1, 8, 46, C.brique, 0.45, 2); });
    }
    fumer(el, n = 3) {
      const q = this.lieu(el);
      for (let i = 0; i < n; i++) this.f.ajouter({ type: "lavis", x: q.x + hasard(-0.4, 0.4) * q.l, y: q.y - q.h * hasard(0.1, 0.4), vx: hasard(-12, 12), vy: hasard(-70, -30), t: q.l * 0.25, vers: q.l * 0.75, teinte: C.gris, vie: hasard(0.9, 1.4), alpha: 0.7, attente: i * 0.08, forme: contour(14, 0.35), tour: hasard(0, TAU) });
    }
    // ── le calcul s'emballe ──
    niveau(n) {
      if (n === this.niv) return;
      const avant = this.niv;
      this.niv = n;
      if (n > avant) this.palier(n);
      else if (avant > 1) for (const el of this.cartes) if (el.isConnected) this.fumer(el, 1);
    }
    palier(n) {
      const st = NIV[n], q = this.rangee, R = Math.min(q.h * (1 + n * 0.2), 260);
      this.lavis(this.f, q.x, q.y, R * 0.3, Math.min(R * 0.75, q.l * 0.7), st.lavis, 0.9, 0.6);
      this.cercle(this.f, q.x, q.y, R * 0.4, Math.min(R * 1.1, q.l * 0.9), st.trait, 0.5, 1.6);
      for (const el of this.cartes) { const k = this.lieu(el); this.plumes(this.d, k.x, k.y - k.h * 0.5, 2 + n, [st.trait, C.encre], 6, k.h * (0.25 + n * 0.04), 0.5, 0.8); }
      if (n >= 2) for (let i = 0; i < 2 + n; i++) this.flamme(1, hasard(0, 0.25));
      if (n >= 3) this.eclair();
      if (n >= 4) for (let i = 0; i < 2; i++) this.plusTard(0.12 + i * 0.2, () => this.etoile());
    }
    flamme(k = 1, attente = 0, de = null, st = NIV[Math.max(2, this.niv)]) {
      const el = de || parmi(this.cartes);
      if (!el || !el.isConnected) return;
      const q = this.lieu(el), bord = !de && Math.random() < 0.45, t = (de ? Math.max(40, q.h * 1.3) : q.h * (0.5 + this.niv * 0.05)) * hasard(0.7, 1.1) * k, g = Math.random() < 0.5 ? -1 : 1;
      const x = q.x + (bord ? g * q.l * 0.55 : hasard(-0.45, 0.45) * q.l), y = de ? q.y - q.h / 2 + 4 : bord ? q.y + hasard(-0.1, 0.3) * q.h : q.y - q.h * hasard(0.3, 0.45);
      this.f.ajouter({ type: "flamme", x, y, vx: hasard(-8, 8), vy: -t * hasard(0.2, 0.45), t, phase: hasard(0, TAU), vie: hasard(0.6, 0.95), lavis: st.lavis, trait: st.trait, attente });
    }
    eclair() {
      const el = parmi(this.cartes);
      if (!el || !el.isConnected) return;
      const q = this.lieu(el), X = q.x + hasard(-0.35, 0.35) * q.l, bas = q.y - q.h * 0.35, haut = Math.max(plafond(), bas - hasard(130, 190)), pts = [];
      for (let i = 0, n = 9; i <= n; i++) pts.push([X + (i && i < n ? hasard(-16, 16) : 0), haut + ((bas - haut) * i) / n]);
      this.f.ajouter({ type: "crayon", pts, trait: C.encre, lavis: C.brique, vie: 0.7 });
      this.plusTard(0.16, () => { this.gouttes(this.d, X, bas, 8, [C.encre, C.brique], 220); this.lavis(this.f, X, bas, 10, q.h * 0.6, C.brique, 0.6, 0.7); });
    }
    etoile() {
      const st = NIV[Math.max(2, this.niv)], q = this.rangee, x = borne(q.x + hasard(-0.6, 0.6) * q.l, 60, innerWidth - 60), y = Math.max(plafond() + 50, q.y - q.h * hasard(0.9, 1.3)), r = borne(q.h * 0.55, 40, 90);
      this.lavis(this.f, x, y, r * 0.2, r * 0.9, st.lavis, 1, 0.8);
      this.plumes(this.f, x, y, 14, [st.trait, C.encre], r * 0.15, r * 0.9, 0.8);
      this.gouttes(this.d, x, y, 10, [st.trait, C.encre], r * 3);
    }
    // ── le total ──
    impact(x, y) {
      const { niv } = this, st = this.style, R = borne(Math.min(innerWidth, innerHeight) * 0.22, 80, 200) * (0.75 + niv * 0.12);
      this.lavis(this.f, x, y, R * 0.25, R * 0.8, st.lavis, 1, 0.65);
      this.cercle(this.d, x, y, R * 0.2, R * 1.1, st.trait, 0.5, 2);
      this.plumes(this.d, x, y, 12 + niv * 3, [st.trait, C.encre], R * 0.3, R * 0.6, 0.55);
      this.gouttes(this.d, x, y, 8 + niv * 3, [st.trait, C.encre], 280 + niv * 40);
      if (niv >= 2) for (let i = 0; i < 2 + niv; i++) this.flamme(1.1, hasard(0, 0.3));
      if (niv >= 3) { const q = this.rangee, t = borne(q.h * 0.95, 80, 140); this.plusTard(0.05, () => this.d.ajouter({ type: "tampon", x: Math.min(q.x + q.l / 2 + t * 0.15, innerWidth - t * 0.5), y: Math.max(plafond() + t * 0.5, q.y - q.h / 2 - t * 0.3), t, tour: hasard(0.15, 0.35), vie: 1.2 })); this.plusTard(0.35, () => this.eclair()); }
      if (niv >= 4) for (let i = 0; i < 2 + (niv - 4); i++) this.plusTard(0.25 + i * 0.2, () => this.etoile());
    }
    embraser(el, duree) { this.feux.push({ el, reste: duree, du: 0, st: NIV[5] }); }

    // ── à chaque image ──
    image(t) {
      if (this.fini) return false;
      const ms = t - this.dernier, dt = borne(ms / 1000, 0, 0.05), { f, d, niv } = this;
      this.dernier = t;
      f.taille(); d.taille();
      const pretes = [];
      this.suite = this.suite.filter((x) => (x[0] -= dt) > 0 || !pretes.push(x[1]));
      for (const faire of pretes) faire();
      if (niv) {
        this.du += dt * FLAMMES[niv]; while (this.du >= 1) { this.du--; this.flamme(); }
        if ((this.halo -= dt) < 0) { this.halo = 1.1; const q = this.rangee; this.lavis(f, q.x + hasard(-0.4, 0.4) * q.l, q.y + hasard(-0.2, 0.2) * q.h, q.h * 0.15, q.h * 0.45, this.style.lavis, 1, 0.22); }
        if (niv >= 3 && (this.prochaine -= dt) < 0) { this.prochaine = hasard(1.8, 3.2); this.eclair(); }
      }
      this.feux = this.feux.filter((x) => { x.du += dt * 16; while (x.du >= 1) { x.du--; this.flamme(0.8, 0, x.el, x.st); } return (x.reste -= dt) > 0; });
      f.avancer(dt); d.avancer(dt);
      f.dessiner(); d.dessiner();
      const actif = niv > 0 || this.suite.length > 0 || this.feux.length > 0 || f.vives.length + d.vives.length > 0;
      // un appareil qui n'arrive plus à suivre (une trentaine d'images de suite à moins de 20 par seconde) : le jeu reprend ses effets simples
      // un appareil qui peine (moins de 40 images par seconde en moyenne) : les toiles passent à 1 pixel par point
      if (actif && ms > 0 && ms < 1000) { this.moyenne = this.moyenne * 0.92 + ms * 0.08; if (this.moyenne > 25 && f.finesse !== 1) f.finesse = d.finesse = 1; }
      if (actif && ms > 0 && ms < 1000) { this.lentes = ms > 50 ? this.lentes + 1 : Math.max(0, this.lentes - 2); if (this.lentes > 30) { this.arreter(); return false; } }
      return actif;
    }
    vider() { this.niv = 0; this.cartes = []; this.feux = []; this.suite = []; this.f.vider(); this.d.vider(); }
    arreter() { if (this.fini) return; this.fini = true; this.vider(); this.f.detruire(); this.d.detruire(); }
  }

  /** null : appareil sans carte graphique digne de ce nom (le même critère que les effets du Cube) ; le jeu garde ses effets simples */
  window.EffetsCombos = {
    cordee: async (o) => {
      try {
        if (!o.force) {
          const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
          if (!gl) return null;
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
        return new Effets(o);
      } catch (e) { console.warn("Effets du carnet indisponibles :", e); return null; }
    },
  };
})();
