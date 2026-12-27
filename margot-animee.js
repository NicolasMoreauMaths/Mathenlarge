/* ═══════════════════════════════════════════════════════════════
   MARGOT ANIMÉE
   On ne redessine pas Margot : son image (margot.webp) est posée sur
   une grille souple (WebGL) que l'on déforme : yeux, sourcils, oreilles,
   bouche, tête. deco/margot/expressions.webp ne contient que ce qui
   manque à l'image : l'intérieur des yeux fermés et la bouche ouverte.

   Utilisation :
     var m = Margot.anime(img, { regard: true });
     m.humeur('contente');            // reste jusqu'à la prochaine humeur
     m.humeur('encourage', 3000);     // puis revient au calme
   Humeurs : calme, contente, pensive, encourage, surprise.

   Sans WebGL, l'image d'origine reste en place. Si l'élève a coupé les
   animations, Margot change d'expression mais ne bouge pas.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.Margot) return;
  var ici = (document.currentScript && document.currentScript.src) || location.href;
  var SRC = new URL('margot.webp', ici).href, SRC2 = new URL('deco/margot/expressions.webp', ici).href;
  var T = 640, MARGE = 40;                 // taille de l'image, marge autour quand elle peut déborder
  var ANIM_KEY = 'mathenlarge_anim';
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function bouge() {
    if (mq.matches) return false;
    if (window.mlSceneAnim) return !!window.mlSceneAnim();
    try { return localStorage.getItem(ANIM_KEY) !== 'off'; } catch (e) { return true; }
  }

  /* ---- Réglages d'une pose ----
     g/d = gauche/droite sur l'image. oeil : 1 ouvert, 0 fermé ; arc : yeux fermés en ∩ (1) ou en ∪ (-1)
     rx, ry : regard ; lacet, tangage, roulis : tête ; sg, sd : hauteur des sourcils ; ig, id : leur inclinaison
     og, od : oreilles (degrés vers l'extérieur) ; sourire ; coin : bouche de travers ; bouche : 0 fermée, 1 ouverte ; saut */
  var NOMS = ['oeilg', 'oeild', 'arc', 'rx', 'ry', 'lacet', 'tangage', 'roulis', 'sg', 'sd', 'ig', 'id', 'og', 'od', 'sourire', 'coin', 'bouche', 'saut'];
  var CALME = { oeilg: 1, oeild: 1, arc: -1, rx: 0, ry: 0, lacet: 0, tangage: 0, roulis: 0, sg: 0, sd: 0, ig: 0, id: 0, og: 0, od: 0, sourire: 0, coin: 0, bouche: 0, saut: 0 };
  var HUMEURS = {
    calme: {},
    contente: { oeilg: 0, oeild: 0, arc: 1, sg: -9, sd: -9, og: -3, od: -3, sourire: 1, bouche: 1, tangage: -.35 },
    pensive: { rx: .9, ry: -1, lacet: .35, tangage: -.45, roulis: 5, sg: 3, sd: -11, ig: 5, id: -4, og: 9, od: -2, sourire: -.75, coin: .8 },
    encourage: { oeild: 0, arc: 1, roulis: -5, sg: -8, sd: 1, og: -2, od: 5, sourire: .8, bouche: .55, lacet: -.2 },
    surprise: { sg: -14, sd: -14, og: -5, od: -5, oeilg: 1.1, oeild: 1.1, bouche: .7, sourire: -.6, tangage: -.3 }
  };
  function pose(nom) { var p = {}, h = HUMEURS[nom] || {}; NOMS.forEach(function (k) { p[k] = k in h ? h[k] : CALME[k]; }); return p; }

  /* ---- Dessin (un seul contexte WebGL pour toute la page) ---- */
  var VS = [
    'attribute vec2 p; varying vec2 v; uniform float u[18]; uniform vec4 cadre;',
    'float bosse(float a,float b,float c,float d,float x){return smoothstep(a,b,x)*(1.-smoothstep(c,d,x));}',
    'vec2 tourne(vec2 q,vec2 c,float a){q-=c;float s=sin(a),k=cos(a);return c+vec2(k*q.x-s*q.y,s*q.x+k*q.y);}',
    // un œil : q est donné comme si c'était toujours l'œil gauche (miroir pour le droit)
    'float oeil(vec2 q,float o,float arc){',
    '  float w=bosse(172.,188.,266.,280.,q.x)*bosse(268.,284.,348.,362.,q.y);',
    '  float f=1.-clamp(o,0.,1.); float x=(q.x-230.)/36.;',
    '  float courbe=arc>0.?arc*(15.*x*x-15.):-arc*(5.-7.*x*x);',
    '  return w*((324.-q.y)*(1.-mix(.2,1.,clamp(o,0.,1.2)))+f*(courbe+arc*-2.));}',
    'vec2 sourcil(vec2 q,float h,float i){',
    '  float w=bosse(188.,204.,252.,268.,q.x)*bosse(228.,243.,268.,281.,q.y);',
    '  return vec2(0.,w*(h+i*(q.x-228.)/22.));}',
    'void main(){',
    '  v=p; vec2 q=p,d=vec2(0.); vec2 m=vec2(640.-p.x,p.y);',
    // yeux et regard
    '  float wg=bosse(170.,192.,262.,284.,p.x)*bosse(266.,284.,346.,364.,p.y), wd=bosse(170.,192.,262.,284.,m.x)*bosse(266.,284.,346.,364.,m.y);',
    '  d.y+=oeil(p,u[0],u[2])+oeil(m,u[1],u[2]);',
    '  d+=(wg*clamp(u[0],0.,1.)+wd*clamp(u[1],0.,1.))*vec2(u[3]*5.5,u[4]*5.);',
    // sourcils
    '  d+=sourcil(p,u[8],u[10])+sourcil(m,u[9],u[11]);',
    // bouche : coins, puis ouverture (la mâchoire descend un peu)
    '  float bx=abs(p.x-319.); float wb=bosse(383.,396.,440.,462.,p.y)*(1.-smoothstep(95.,125.,bx));',
    '  float cote=(p.x-319.)/80.;',
    '  d.y+=wb*(-9.*u[14]*smoothstep(18.,85.,bx)+(u[14]>0.?0.:-1.)*u[14]*-5.*(1.-smoothstep(0.,60.,bx)));',
    '  d.y+=wb*u[15]*-6.*cote; d.x+=wb*(cote*4.*u[14]+u[15]*4.);',
    '  float wo=1.-smoothstep(20.,190.,bx);',
    '  float o=clamp(u[16],0.,1.);',
    '  d.y+=wo*o*6.*bosse(434.,462.,482.,575.,p.y);',
    // oreilles : rotation progressive depuis la base
    '  q+=d;',
    '  vec2 ag=normalize(vec2(-88.,-172.)); float tg=dot(p-vec2(192.,205.),ag), td=dot(m-vec2(192.,205.),ag);',
    '  float eg=smoothstep(8.,95.,tg)*(1.-smoothstep(222.,262.,p.x)), ed=smoothstep(8.,95.,td)*(1.-smoothstep(222.,262.,m.x));',
    '  q=mix(q,tourne(q,vec2(178.,196.),-radians(u[12])),eg);',
    '  q=mix(q,tourne(q,vec2(462.,196.),radians(u[13])),ed);',
    // volume de la tête : le museau bouge plus que les joues, les oreilles vont un peu à l'inverse
    '  float tete=1.-smoothstep(455.,560.,p.y);',
    '  float r=length((p-vec2(320.,345.))*vec2(1./250.,1./215.));',
    '  float z=(1.-smoothstep(0.,1.05,r))*1.1+.9*exp(-dot(p-vec2(320.,385.),p-vec2(320.,385.))/5200.);',
    '  q+=tete*vec2(u[5]*15.,u[6]*13.)*z-tete*(eg+ed)*vec2(u[5]*5.,u[6]*5.);',
    // inclinaison de la tête, puis saut (écrasé / étiré) pour tout le corps
    '  q=mix(q,tourne(q,vec2(320.,500.),radians(u[7])),1.-smoothstep(440.,600.,p.y));',
    '  float e=u[17]; q.x=320.+(q.x-320.)*(1.-e*.06); q.y=617.+(q.y-617.)*(1.+e*.07);',
    '  gl_Position=vec4((q.x-cadre.x)/cadre.z*2.-1.,1.-(q.y-cadre.y)/cadre.w*2.,0.,1.);',
    '}'].join('\n');
  var FS = [
    'precision mediump float; varying vec2 v; uniform sampler2D img,alt; uniform vec3 k;',
    'void main(){ vec4 a=texture2D(img,v/640.);',
    // k = (œil gauche fermé, œil droit fermé, bouche ouverte)
    '  if(v.y<380.){ vec4 b=texture2D(alt,v/640.); gl_FragColor=mix(a,b,(v.x<320.?k.x:k.y)*step(.98,b.a)); }',
    // la bouche se déplie vers le bas à partir des lèvres
    '  else { float o=max(k.z,.001),y=v.y>437.?437.+(v.y-437.)/o:v.y; vec4 b=texture2D(alt,vec2(v.x,min(y,468.))/640.)*smoothstep(0.,.12,k.z);',
    '    gl_FragColor=a*(1.-b.a)+b; } }'].join('\n');

  var gl = null, toile = null, prog, U = {}, nb = 0, images = null, textures = {}, mort = false;
  function charge(src) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ko; i.src = src; }); }
  function lignes(a, b, fin) { // grille plus serrée sur le visage
    var L = [], x = -2; while (x < T + 2) { L.push(x); x += x >= a && x < b ? fin : 13; } L.push(T + 2); return L;
  }
  function prepareGL() {
    toile = document.createElement('canvas'); toile.width = toile.height = 64;
    var o = { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: false };
    gl = toile.getContext('webgl', o); if (!gl) return false;
    toile.addEventListener('webglcontextlost', function (e) { e.preventDefault(); mort = true; liste.slice().forEach(function (m) { m.arrete(); }); });
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('lien');
    gl.useProgram(prog);
    ['u', 'cadre', 'img', 'alt', 'k'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    var X = lignes(164, 476, 5), Y = lignes(225, 475, 4), P = [], I = [], w = X.length;
    Y.forEach(function (y) { X.forEach(function (x) { P.push(x, y); }); });
    for (var j = 0; j < Y.length - 1; j++) for (var i = 0; i < w - 1; i++) { var a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); nb = I.length;
    var l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.uniform1i(U.img, 0); gl.uniform1i(U.alt, 1);
    return true;
  }
  /* L'image est réduite à la bonne taille avant l'envoi : les petits avatars restent nets */
  function texture(px) {
    var t = px > 420 ? 640 : px > 210 ? 420 : px > 100 ? 200 : 100;
    if (textures[t]) return textures[t];
    return textures[t] = images.map(function (im) {
      var c = document.createElement('canvas'); c.width = c.height = t; var x = c.getContext('2d');
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, t, t);
      var g = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (r) { gl.texParameteri(gl.TEXTURE_2D, r[0], r[1]); });
      return g;
    });
  }
  var tab = new Float32Array(18);
  function peins(p, px, marge) {
    if (toile.width < px) { toile.width = toile.height = px; }
    var t = texture(px * T / (T + 2 * marge));
    gl.viewport(0, toile.height - px, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t[1]);
    for (var i = 0; i < 18; i++) tab[i] = p[NOMS[i]];
    gl.uniform1fv(U.u, tab); gl.uniform4f(U.cadre, -marge, -marge, T + 2 * marge, T + 2 * marge);
    var f = function (o) { return Math.max(0, Math.min(1, (.42 - o) / .16)); };
    gl.uniform3f(U.k, f(p.oeilg), f(p.oeild), p.bouche);
    gl.drawElements(gl.TRIANGLES, nb, gl.UNSIGNED_SHORT, 0);
  }
  var pret = null;
  function prepare() {
    return pret || (pret = Promise.all([charge(SRC), charge(SRC2)]).then(function (r) {
      images = r; if (!prepareGL()) throw new Error('WebGL absent'); texture(640);
    }));
  }

  /* ---- Vie ---- */
  // Petit hasard à part : on ne touche pas à Math.random (rendu reproductible par sauvegarde.js)
  var graine = (Date.now() ^ 0x5bd1e995) >>> 0;
  function hasard(a, b) { graine = (graine * 1664525 + 1013904223) >>> 0; return a + (b - a) * graine / 4294967296; }
  var liste = [], boucleOn = false, avant = 0, cout = 0, souris = null;
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') { souris = { x: e.clientX, y: e.clientY, t: performance.now() }; } }, { passive: true });
  addEventListener('pointerdown', function (e) { souris = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });

  function Vivante(img, o) {
    this.img = img; this.o = o || {}; this.marge = this.o.deborde ? MARGE : 0;
    this.p = pose('calme'); this.v = {}; NOMS.forEach(function (k) { this.v[k] = 0; }, this);
    this.nom = 'calme'; this.fin = 0; this.t0 = performance.now(); this.vue = true; this.sale = true;
    this.cligne = this.t0 + hasard(1200, 3000); this.tic = this.t0 + hasard(2500, 6000); this.errance = { x: 0, y: 0, t: 0 };
  }
  Vivante.prototype.installe = function () {
    var i = this.img, c = this.c = document.createElement('canvas');
    c.className = i.className; if (i.alt) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', i.alt); } else c.setAttribute('aria-hidden', 'true');
    if (this.o.deborde) c.classList.add('margot-deborde');
    this.x = c.getContext('2d'); this.taille(i.getBoundingClientRect().width || +i.getAttribute('width') || 64);
    if (!i.parentNode) return;
    // le flottement (animation CSS) reprend là où en était l'image : pas de sursaut au remplacement
    var flotte = i.getAnimations ? i.getAnimations()[0] : null, ou = flotte && flotte.currentTime;
    i.parentNode.replaceChild(c, i); c.__margot = this;
    try { if (ou) c.getAnimations()[0].currentTime = ou; } catch (e) {}
    var moi = this;
    if (window.IntersectionObserver) { this.io = new IntersectionObserver(function (e) { moi.vue = e[e.length - 1].isIntersecting; if (moi.vue) { moi.sale = true; reveille(); } }); this.io.observe(c); }
    if (window.ResizeObserver) { this.ro = new ResizeObserver(function () { var w = c.offsetWidth; if (w) moi.taille(w); }); this.ro.observe(c); }
    this.image(); liste.push(this); reveille();
  };
  Vivante.prototype.taille = function (w) {
    var px = Math.max(24, Math.min(720, Math.round(w * Math.min(2, window.devicePixelRatio || 1))));
    if (this.c.width !== px || this.c.height !== px) { this.c.width = this.c.height = px; this.sale = true; if (this.x && images) this.image(); reveille(); }
  };
  Vivante.prototype.image = function () {
    if (mort) return; var px = this.c.width; peins(this.p, px, this.marge);
    this.x.clearRect(0, 0, px, px); this.x.drawImage(toile, 0, 0, px, px, 0, 0, px, px); this.sale = false;
  };
  Vivante.prototype.humeur = function (nom, ms) {
    if (!HUMEURS[nom]) nom = 'calme';
    var t = performance.now(); if (nom !== this.nom) { this.t0 = t; if (nom === 'contente') this.v.saut += 5; }
    this.nom = nom; this.fin = ms ? t + ms : 0; this.sale = true; reveille();
    if (ms && !bouge()) { var moi = this; setTimeout(function () { if (moi.fin && performance.now() >= moi.fin - 20) moi.humeur('calme'); }, ms); }
    return this;
  };
  Vivante.prototype.arrete = function () { // remet l'image d'origine
    var i = liste.indexOf(this); if (i >= 0) liste.splice(i, 1);
    if (this.io) this.io.disconnect(); if (this.ro) this.ro.disconnect();
    if (this.c && this.c.parentNode) this.c.parentNode.replaceChild(this.img, this.c);
  };
  Vivante.prototype.cible = function (t) {
    if (this.fin && t > this.fin) { this.nom = 'calme'; this.fin = 0; this.t0 = t; }
    var c = pose(this.nom), s = (t - this.t0) / 1000, libre = this.nom === 'calme' || this.nom === 'encourage';
    // respiration
    c.saut += Math.sin(t / 950) * .12; c.roulis += Math.sin(t / 2300) * .9;
    if (libre) {
      // regard : la souris si elle vient de bouger, sinon Margot regarde un peu autour d'elle
      if (this.o.regard && souris && t - souris.t < 3500) {
        var r = this.c.getBoundingClientRect(), dx = souris.x - r.left - r.width / 2, dy = souris.y - r.top - r.height * .52, n = Math.sqrt(dx * dx + dy * dy) || 1, f = Math.min(1, n / 220);
        c.rx = dx / n * f; c.ry = dy / n * f;
      } else {
        if (t > this.errance.t) { var ail = hasard(0, 1) < .55; this.errance = { x: ail ? hasard(-.8, .8) : 0, y: ail ? hasard(-.5, .4) : 0, t: t + hasard(1300, 3800) }; }
        c.rx = this.errance.x; c.ry = this.errance.y;
      }
      c.lacet += c.rx * .75; c.tangage += c.ry * .6; c.roulis += c.rx * 1.6;
    }
    if (this.nom === 'contente') { c.roulis += Math.sin(s * 7) * 3.2 * Math.exp(-s * .5); c.saut += Math.sin(s * 14) * .55 * Math.exp(-s * 1.4); }
    if (this.nom === 'pensive') { c.rx += Math.sin(s * .9) * .35; c.lacet += Math.sin(s * .9) * .12; c.od += Math.sin(s * 1.7) * 3; }
    if (this.nom === 'encourage') { c.tangage += Math.max(0, Math.sin(s * 6)) * .7 * Math.exp(-s * .8); if (s > 1.3) { c.oeild = 1; c.sd = -6; } }
    // clignement (parfois double) et petit mouvement d'oreille
    if (t > this.cligne) { if (t > this.cligne + 130) this.cligne = t + (hasard(0, 1) < .18 ? 160 : hasard(2200, 5600)); else if (this.nom !== 'contente') { this.ferme = true; } }
    if (t > this.tic) { if (!this.oreille) this.oreille = hasard(0, 1) < .5 ? 'og' : 'od'; c[this.oreille] += Math.sin((t - this.tic) / 38) * 7; if (t > this.tic + 360) { this.tic = t + hasard(3500, 9000); this.oreille = null; } }
    return c;
  };
  var RAIDEUR = { oeilg: 0, oeild: 0, arc: 0, og: 420, od: 420, saut: 260, rx: 190, ry: 190, lacet: 70, tangage: 90, roulis: 70, bouche: 240 };
  Vivante.prototype.avance = function (t, dt) {
    this.ferme = false; var c = this.cible(t), p = this.p, v = this.v, n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
    if (this.ferme) { c.oeilg = c.oeild = 0; }
    NOMS.forEach(function (k) {
      if (k === 'arc') { if (c.arc > 0 || (p.oeilg > .9 && p.oeild > .9)) p.arc += (c.arc - p.arc) * Math.min(1, dt * 30); return; }
      if (k === 'oeilg' || k === 'oeild') { p[k] += (c[k] - p[k]) * (1 - Math.exp(-dt * (c[k] < p[k] ? 34 : 20))); return; }
      var r = RAIDEUR[k] || 130, a = 2 * Math.sqrt(r) * (k === 'saut' || k === 'og' || k === 'od' ? .42 : .8);
      for (var i = 0; i < n; i++) { v[k] += ((c[k] - p[k]) * r - v[k] * a) * h; p[k] += v[k] * h; }
    });
    p.saut = Math.max(-1.6, Math.min(1.6, p.saut)); p.bouche = Math.max(0, Math.min(1, p.bouche));
  };

  function reveille() { if (!boucleOn && liste.length && !document.hidden) { boucleOn = true; avant = 0; requestAnimationFrame(boucle); } }
  function boucle(t) {
    if (document.hidden || mort) { boucleOn = false; return; }
    var actif = false, b = bouge();
    // 30 images/s environ ; 15 si dessiner Margot prend du temps (ordinateur sans carte graphique active)
    if (avant && t - avant < (cout > 6 ? 62 : 30)) { requestAnimationFrame(boucle); return; }
    var dt = avant ? Math.min(.08, (t - avant) / 1000) : .016; avant = t;
    for (var i = liste.length - 1; i >= 0; i--) {
      var m = liste[i];
      if (!m.c.isConnected) { if (m.io) m.io.disconnect(); if (m.ro) m.ro.disconnect(); liste.splice(i, 1); continue; }
      if (!m.vue) continue;
      if (b) { m.avance(t, dt); var d = performance.now(); m.image(); cout += (Math.min(40, performance.now() - d) - cout) * .1; actif = true; }
      else if (m.sale || !m.fixe) { m.p = pose(m.nom); NOMS.forEach(function (k) { m.v[k] = 0; }); m.image(); }
      m.fixe = !b;
    }
    if (actif) requestAnimationFrame(boucle); else boucleOn = false;
  }
  document.addEventListener('visibilitychange', reveille);
  if (mq.addEventListener) mq.addEventListener('change', reveille);

  /* ---- Portes d'entrée ---- */
  window.Margot = {
    anime: function (img, o) {
      var m = new Vivante(img, o);
      m.pret = prepare().then(function () { if (!mort) m.installe(); }).catch(function () {}); // en cas d'échec, l'image reste
      return m;
    },
    reveille: reveille,
    humeurs: HUMEURS
  };
})();
