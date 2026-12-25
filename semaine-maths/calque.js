/* ═══════════════════════════════════════════════════════════════
   Le calque « piraté » de la Semaine des maths 2027

   Il se pose par-dessus la page (#site) sans rien y changer. Étapes :
     arrivee  l'image saute, l'encre recouvre tout, l'ombre parle
     lampe    la souris (ou le doigt) éclaire ; les traces mènent à l'ampoule éteinte
     enigme   un miroir à régler pour envoyer la lumière sur l'ampoule
     jours    les trous de lumière déjà percés ; le site défile normalement
     fin      le calque se déchire et Margot revient

   Calque.creer({ site, dossier, margot, surEtape }) → { arrivee, lampe, enigme, jour, fin }
   Les trous sont placés par rapport à la page : ils suivent le défilement.
   Pas de flash : l'image se déforme mais sa luminosité ne clignote jamais (épilepsie).
   ═══════════════════════════════════════════════════════════════ */
window.Calque = { creer(options) {
  'use strict';
  const { site, dossier = '', margot = [], surEtape = () => {} } = options;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, tactile = matchMedia('(pointer: coarse)').matches;
  const NOIR = '7,4,16', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const hasard = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = t => t * t * (3 - 2 * t);
  const PAROLES = [
    ['J’ai volé la lumière.', true],
    ['Ton site était bien trop clair. Maintenant, il est à moi.'],
    ['Tes XP et ta progression ? Je n’y ai pas touché. Je ne suis pas un monstre.'],
    ['Essaie donc de me retrouver… dans le noir.']
  ];

  document.body.insertAdjacentHTML('beforeend', `
  <div id="calque" hidden>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="calqueDechire" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.0001 0.03" numOctaves="1" seed="1" result="b"/>
      <feDisplacementMap in="SourceGraphic" in2="b" scale="0" xChannelSelector="R" yChannelSelector="A" result="d"/>
      <feColorMatrix in="d" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/><feOffset in="r" dx="0" result="r2"/>
      <feColorMatrix in="d" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb"/><feBlend in="r2" in2="gb" mode="screen"/>
    </filter></svg>
    <canvas aria-hidden="true"></canvas>
    <p class="cq-jeu">Semaine des maths : ceci est un jeu</p>
    <div class="cq-ombre cachee" aria-hidden="true"><img class="corps" src="${dossier}images/ombre.webp" alt=""><img class="yeux" src="${dossier}images/yeux.webp" alt=""></div>
    <button type="button" class="cq-dit" hidden><p aria-live="polite"></p><span class="cq-suite">${tactile ? 'Touche l’écran pour continuer' : 'Clique pour continuer'}</span></button>
    <button type="button" class="cq-ampoule"><img src="${dossier}images/ampoule-eteinte.webp" alt="Ampoule éteinte"><img class="on" src="${dossier}images/ampoule.webp" alt=""><span>${tactile ? 'Touche-la' : 'Clique dessus'}</span></button>
    <div class="cq-mission" role="status"></div>
    <section class="cq-panneau" aria-label="Le miroir" hidden>
      <p>La lumière rebondit sur le miroir. Elle repart <b>de l’autre côté de l’axe bleu</b>, <b>avec le même angle</b>. Tourne l’axe pour rallumer l’ampoule.</p>
      <div class="cq-ligne">
        <div class="cq-angle"><button type="button" class="cq-pas" data-pas="-1" aria-label="Un degré de moins">−</button><input type="range" id="cqAxe" min="8" max="80" step="1" aria-label="Angle entre la lampe et l’axe du miroir, en degrés"><button type="button" class="cq-pas" data-pas="1" aria-label="Un degré de plus">+</button><output for="cqAxe"></output></div>
        <button type="button" class="cq-envoyer">Envoyer la lumière</button>
        <button type="button" class="cq-aide" aria-expanded="false">Un coup de pouce ?</button>
      </div>
      <p class="cq-indice" hidden>L’axe est juste au milieu, entre la lampe torche et l’ampoule.</p>
    </section>
  </div>`);
  const $ = s => boite.querySelector(s), boite = document.getElementById('calque');
  const toile = $('canvas'), g = toile.getContext('2d'), ombre = $('.cq-ombre'), yeux = $('.yeux'), dit = $('.cq-dit'), texte = $('.cq-dit p'), suite = $('.cq-suite');
  const mission = $('.cq-mission'), ampoule = $('.cq-ampoule'), panneau = $('.cq-panneau'), axe = $('#cqAxe'), envoyer = $('.cq-envoyer'), indice = $('.cq-indice');
  const image = n => Object.assign(new Image(), { src: `${dossier}images/${n}.webp` }), patte = image('patte'), lampeImg = image('lampe'), craie = image('place-vide');

  let W = 0, H = 0, etape = '', tour = 0, boucle = 0, avant = 0;
  let encre = null, trous = [], rayon = null, eclat = 0, traces = [], vide = null;
  const torche = { x: 0, y: 0, vx: 0, vy: 0, r: 150, force: 0, but: 0 }, om = { x: 0, y: 0, fuite: 0 };
  let G = null;   /* géométrie de l'énigme : S la lampe, M le miroir, T l'ampoule */
  const attendre = ms => { const t = tour; return new Promise((ok, non) => setTimeout(() => t === tour ? ok() : non('arrêt'), ms)); };
  const animer = (ms, f) => { const t = tour, d0 = performance.now(); return new Promise((ok, non) => { (function pas() { if (t !== tour) return non('arrêt'); const k = Math.min(1, (performance.now() - d0) / ms); f(k); k < 1 ? requestAnimationFrame(pas) : ok(); })(); }); };
  const lancer = p => p.catch(e => { if (e !== 'arrêt') throw e; });

  function mesurer() {
    W = innerWidth; H = innerHeight; const d = Math.min(1.5, devicePixelRatio || 1);
    toile.width = W * d; toile.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    torche.r = borne(Math.min(W, H) * .24, 92, 210); ombre.style.setProperty('--t', borne(Math.min(W, H) * .3, 130, 260) + 'px');
    const vu = margot.map(e => e.getBoundingClientRect()).find(r => r.width > 0);
    vide = vu ? { x: vu.left + vu.width / 2, y: vu.top + vu.height / 2 + (document.scrollingElement.scrollTop || 0), t: vu.width } : { x: W * .8, y: H * .2, t: 0 };
  }

  /* ── L'énigme : l'angle SMT change à chaque fois, l'axe doit le couper en deux ── */
  function tirer() { G = { A: 2 * Math.round(hasard(27, 48)), k: hasard(-9, 9), v: 0 }; do G.v = Math.round(hasard(12, 76)); while (Math.abs(G.v - G.A / 2) < 9); placer(); }
  function placer() {
    panneau.classList.add('mesure'); const bas = H - panneau.offsetHeight; panneau.classList.remove('mesure');
    const pc = W > 700, haut = pc ? 90 : 120, M = { x: W * .5, y: bas - (pc ? 46 : 38) };
    const vers = (deg, part) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), L = part * Math.min((M.y - haut) / s, (W / 2 - 44) / Math.max(.05, Math.abs(c)), 620); return { x: M.x + c * L, y: M.y - s * L, L }; };
    G.s = 90 - G.A / 2 + G.k; G.M = M; G.S = vers(G.s, .94); G.T = vers(G.s + G.A, .92);
    ampoule.style.transform = `translate(${G.T.x}px,${G.T.y}px)`; axe.value = G.v; $('output').textContent = G.v + '°';
    /* les traces : de la place vide de Margot jusqu'à l'ampoule, par un détour */
    const O = { x: borne(vide.x, 30, W - 30), y: borne(vide.y + vide.t * .55, 50, H - 60) }, C1 = { x: W * .78, y: H * .98 }, C2 = { x: W * .2, y: H * .9 }, T = { x: G.T.x, y: G.T.y + 84 };
    const pt = t => ['x', 'y'].reduce((r, k) => (r[k] = (1 - t) ** 3 * O[k] + 3 * (1 - t) ** 2 * t * C1[k] + 3 * (1 - t) * t * t * C2[k] + t ** 3 * T[k], r), {});
    traces = []; let der = pt(0), cote = 1;
    for (let t = .004; t <= 1; t += .004) { const p = pt(t), dx = p.x - der.x, dy = p.y - der.y, L = Math.hypot(dx, dy); if (L < (pc ? 54 : 40)) continue; traces.push({ x: p.x - dy / L * 13 * cote, y: p.y + dx / L * 13 * cote, a: Math.atan2(dy, dx) + Math.PI / 2 }); cote = -cote; der = p; }
  }
  function regler(v) { G.v = borne(Math.round(v), +axe.min, +axe.max); axe.value = G.v; $('output').textContent = G.v + '°'; }
  const dir = deg => ({ x: Math.cos(deg * RAD), y: -Math.sin(deg * RAD) });

  /* ── Dessin ── */
  function percer(x, y, r, f = 1, bord = .55) { if (r <= 0 || f <= 0) return; const d = g.createRadialGradient(x, y, r * bord * .4, x, y, r); d.addColorStop(0, `rgba(0,0,0,${f})`); d.addColorStop(bord, `rgba(0,0,0,${f * .93})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function lueur(x, y, r, c, f) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${c},${f})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function trait(pts, larg, style) { g.lineWidth = larg; g.strokeStyle = style; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); }
  function dessiner(t) {
    const dt = Math.min(50, t - avant) / 1000; avant = t; const sy = etape === 'jours' || etape === 'fin' ? scrollY : 0;
    torche.x += (torche.vx - torche.x) * (1 - Math.exp(-dt * 16)); torche.y += (torche.vy - torche.y) * (1 - Math.exp(-dt * 16)); torche.force += (torche.but - torche.force) * (1 - Math.exp(-dt * 6));
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    if (encre) { g.fillStyle = `rgb(${NOIR})`; for (const b of encre.taches) { const r = b.r * doux(borne((encre.k - b.d) / (1 - b.d), 0, 1)); if (r > 0) coulure(b, r); } }
    else { g.fillStyle = `rgba(${NOIR},.965)`; g.fillRect(0, 0, W, H); }

    g.globalCompositeOperation = 'destination-out';
    const tr = torche.r * (calme ? 1 : 1 + .012 * Math.sin(t / 130)); percer(torche.x, torche.y, tr, torche.force);
    for (const h of trous) { percer(h.x, h.y - sy, h.r, 1, .72); for (const e of h.eclats) percer(h.x + Math.cos(e.a) * h.r * e.d, h.y - sy + Math.sin(e.a) * h.r * e.d, h.r * e.t, .9, .7); }
    if (rayon) for (const [l, f] of [[58, .12], [40, .25], [24, .6]]) trait(rayon.pts, l, `rgba(0,0,0,${f * rayon.f})`);

    g.globalCompositeOperation = 'source-over';
    if (torche.force > .02) lueur(torche.x, torche.y, tr, '255,214,120', .13 * torche.force);
    if (rayon) for (const [l, f] of [[46, .1], [20, .3], [7, .85]]) trait(rayon.pts, l, `rgba(255,220,120,${f * rayon.f})`);
    if (etape === 'lampe') {
      if (vide.t) { const f = borne(1.25 - Math.hypot(vide.x - torche.x, vide.y - torche.y) / tr, 0, 1) * torche.force; g.globalAlpha = f; g.drawImage(craie, vide.x - vide.t / 2, vide.y - vide.t / 2, vide.t, vide.t); }
      const c = W > 700 ? 34 : 26;
      for (const p of traces) { const f = borne(1.3 - Math.hypot(p.x - torche.x, p.y - torche.y) / tr, 0, 1) * torche.force; if (f < .02) continue; g.save(); g.globalAlpha = f; g.translate(p.x, p.y); g.rotate(p.a); g.drawImage(patte, -c / 2, -c / 2, c, c * patte.naturalHeight / (patte.naturalWidth || 1)); g.restore(); }
      g.globalAlpha = 1;
    }
    if (etape === 'enigme') miroir();
    if (eclat > 0) { lueur(G.T.x, G.T.y, 330 * eclat, '255,212,94', .5 * eclat); }
    boucle = requestAnimationFrame(dessiner);
  }
  /* une tache d'encre : un cercle aux bords irréguliers, qui coule davantage en grandissant */
  function coulure(b, r) {
    const n = b.f.length, pt = i => { const q = r * b.f[(i + n) % n], a = i / n * TAU; return [b.x + Math.cos(a) * q, b.y + Math.sin(a) * q]; };
    g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = pt(i), [u, v] = pt(i + 1); i ? g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2) : g.moveTo((x + u) / 2, (y + v) / 2); } g.fill();
  }
  function tache(x, y, r, d, rugueux) {
    const n = rugueux > .1 ? 72 : 14, h = [2, 3, 5, 9, 14, 23].map(k => [k, hasard(0, TAU), hasard(.4, 1) / Math.sqrt(k)]);
    return { x, y, r, d, f: Array.from({ length: n }, (_, i) => 1 + rugueux * h.reduce((s, [k, p, f]) => s + f * Math.sin(k * i / n * TAU + p), 0)) };
  }
  function miroir() {
    const { S, M, T } = G, a = G.s, R = Math.min(W > 700 ? 150 : 104, S.L * .5, T.L * .5), n = dir(a + G.v), u = { x: -n.y, y: n.x };
    g.setLineDash([3, 9]); trait([S, M, T], 2, '#a797cf'); g.setLineDash([]);
    g.beginPath(); g.arc(M.x, M.y, R, -a * RAD, -(a + G.A) * RAD, true); g.lineWidth = 3; g.strokeStyle = '#ffd45e'; g.stroke();
    g.beginPath(); g.moveTo(M.x, M.y); g.arc(M.x, M.y, R * .56, -a * RAD, -(a + G.v) * RAD, true); g.closePath(); g.fillStyle = 'rgba(143,227,255,.24)'; g.fill();
    g.setLineDash([12, 8]); trait([M, { x: M.x + n.x * R * 1.55, y: M.y + n.y * R * 1.55 }], 3, '#8fe3ff'); g.setLineDash([]);
    const mot = (s, deg, d, c, t) => { const p = dir(deg); g.font = `400 ${t}px "Fredoka One", Nunito, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = `rgb(${NOIR})`; g.strokeText(s, M.x + p.x * d, M.y + p.y * d); g.fillStyle = c; g.fillText(s, M.x + p.x * d, M.y + p.y * d); };
    mot(G.A + '°', a + G.A * (Math.abs(G.v - G.A * .5) < G.A * .16 ? .8 : .5), R + 24, '#ffd45e', 25); mot(G.v + '°', a + G.v / 2, R * .56 + 18, '#8fe3ff', 20);
    /* le miroir vu du dessus : dos en bois doré, face brillante côté axe */
    const l = W > 700 ? 62 : 46, bord = (d, larg, c) => trait([{ x: M.x - u.x * l + n.x * d, y: M.y - u.y * l + n.y * d }, { x: M.x + u.x * l + n.x * d, y: M.y + u.y * l + n.y * d }], larg, c);
    bord(-7, 13, '#b8741f'); bord(-5, 8, '#f2a93b'); bord(1, 5, '#8fe3ff'); bord(2.5, 1.6, '#fff');
    /* la lampe torche, tournée vers le miroir (sur l'image, elle éclaire vers le haut à gauche) */
    const c = W > 700 ? 92 : 66; g.save(); g.translate(S.x, S.y); g.rotate(Math.atan2(M.y - S.y, M.x - S.x) + Math.PI * .75); g.drawImage(lampeImg, -c * .3, -c * .3, c, c * lampeImg.naturalHeight / (lampeImg.naturalWidth || 1)); g.restore();
  }

  /* ── L'ombre ── */
  function poserOmbre(x, y, e = 1) { om.x = x; om.y = y; ombre.style.transform = `translate(${x}px,${y}px) scale(${e})`; }
  function cacherAilleurs() {   /* loin de la lampe, et pas sur l'ampoule */
    for (let i = 0; i < 40; i++) { const x = hasard(90, W - 90), y = hasard(110, H - 110); if (Math.hypot(x - torche.vx, y - torche.vy) > torche.r * 2 && Math.hypot(x - G.T.x, y - G.T.y) > 170 && !(Math.abs(x - W / 2) < 240 && y < 150)) { poserOmbre(x, y); break; } }
    ombre.classList.remove('cachee');
  }
  async function fuir() { if (om.fuite) return; om.fuite = 1; try { ombre.classList.add('vue'); await attendre(420); ombre.classList.add('cachee'); ombre.classList.remove('vue'); await attendre(1300); cacherAilleurs(); } finally { om.fuite = 0; } }
  setInterval(() => { if (boite.hidden) return; yeux.classList.remove('cligne'); void yeux.offsetWidth; yeux.classList.add('cligne'); }, 3400);

  /* ── Les paroles, lettre par lettre ; un appui finit la phrase, le suivant passe ── */
  let appui = null; dit.addEventListener('click', () => appui && appui());
  async function parler(liste) {
    dit.hidden = false; dit.focus({ preventScroll: true });
    for (const [mots, fort] of liste) {
      const t = tour; let fini = false; texte.className = fort ? 'fort' : ''; suite.classList.remove('pret'); appui = () => { fini = true; };
      for (let i = 1; i <= mots.length && !fini && !calme; i++) { texte.innerHTML = `${mots.slice(0, i)}<i>${mots.slice(i)}</i>`; await attendre(/[.,?…]/.test(mots[i - 1]) ? 260 : 34); }
      texte.textContent = mots; suite.classList.add('pret'); await new Promise(ok => { appui = ok; }); if (t !== tour) throw 'arrêt';
    }
    dit.hidden = true; appui = null;
  }

  /* ── Étapes ── */
  function entrer(nom) {
    tour++; etape = nom; if (appui) { appui(); appui = null; }
    boite.hidden = false; boite.className = nom === 'lampe' ? 'lampe' : nom === 'jours' || nom === 'fin' ? 'libre' : '';
    dit.hidden = true; panneau.hidden = nom !== 'enigme'; mission.textContent = ''; rayon = null; eclat = 0; encre = null; om.fuite = 0; torche.but = 0; envoyer.disabled = false;
    ampoule.classList.remove('allumee', 'proche', 'fixe'); ampoule.style.setProperty('--vu', nom === 'enigme' ? 1 : 0); ampoule.hidden = nom !== 'lampe' && nom !== 'enigme'; ampoule.classList.toggle('fixe', nom === 'enigme');
    ombre.classList.remove('vue'); ombre.classList.add('cachee'); site.classList.remove('dechire'); indice.hidden = true; $('.cq-aide').setAttribute('aria-expanded', 'false');
    const libre = nom === 'jours' || nom === 'fin'; site.inert = !libre; site.classList.toggle('fige', !libre); document.documentElement.classList.toggle('calque-bloque', !libre);
    if (!libre) scrollTo(0, 0); mesurer(); margot.forEach(e => e.classList.toggle('calque-absente', nom !== 'fin'));
    if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(dessiner); } surEtape(nom);
  }

  const api = {
    arrivee: () => lancer((async () => {
      entrer('arrivee'); trous = []; tirer(); encre = { k: 0, taches: [] };
      margot.forEach(e => e.classList.remove('calque-absente'));
      const D = Math.hypot(W, H); encre.taches.push(tache(vide.x, vide.y, D * 1.9, 0, .2));
      for (let i = 0; i < 60; i++) { const a = hasard(0, TAU), d = hasard(.12, .95) * D; encre.taches.push(tache(vide.x + Math.cos(a) * d, vide.y + Math.sin(a) * d, hasard(.012, .07) * D, borne(.62 * Math.sqrt(d / D) - .1, 0, .7), .07)); }
      await attendre(500);
      if (!calme) {
        const f = document.getElementById('calqueDechire'), bruit = f.querySelector('feTurbulence'), dep = f.querySelector('feDisplacementMap'), dec = f.querySelector('feOffset');
        site.classList.add('dechire');
        for (const force of [14, 0, 30, 60, 0, 46, 90, 130]) { bruit.setAttribute('seed', Math.ceil(hasard(1, 99))); dep.setAttribute('scale', force); dec.setAttribute('dx', force / 9); await attendre(force ? 95 : 190); }
      }
      margot.forEach(e => e.classList.add('calque-absente'));
      await animer(calme ? 400 : 1500, k => { encre.k = k; }); site.classList.remove('dechire'); encre = { k: 1, taches: [tache(W / 2, H / 2, D * 2, 0, 0)] };
      await attendre(500); poserOmbre(W / 2, H * .36, 1.7); ombre.classList.remove('cachee'); await attendre(700);
      await parler(PAROLES); ombre.classList.add('cachee'); await attendre(350); api.lampe(true);
    })()),

    lampe: garder => {
      entrer('lampe'); if (!garder) trous = []; if (!G || !garder) tirer(); else placer();
      torche.x = torche.vx = W * .5; torche.y = torche.vy = H * .5; torche.but = 1;
      mission.textContent = tactile ? 'Fais glisser ton doigt pour éclairer, et suis les traces.' : 'Bouge ta lampe et suis les traces.';
      lancer(attendre(1200).then(cacherAilleurs));
    },

    enigme: garder => {
      entrer('enigme'); trous = []; if (!G || !garder) tirer(); else placer();
      mission.textContent = `Entre la lampe et l’ampoule, il y a ${G.A}°.`; axe.focus({ preventScroll: true });
    },

    /* n lumières rallumées (1 à 3) ; les trous se répartissent sur toute la page */
    jour: (n, quand, depuis) => lancer((async () => {
      const debut = depuis || []; entrer('jours'); trous = debut;
      mission.textContent = `${quand} : ${n} lumière${n > 1 ? 's' : ''} sur 4 rallumée${n > 1 ? 's' : ''}`;
      const large = Math.min(W, H), haut = document.documentElement.scrollHeight, places = [];
      for (let k = 0, y = H * .3; y < haut; k++, y += H * .42) places.push({ jour: [1, 2, 3][k % 3], x: W * [.36, .72, .3, .6, .82, .22, .52][k % 7], y, r: large * [.42, .46, .36][k % 3] });
      const neufs = places.filter(p => p.jour <= n && !(debut.length && p.y < H && Math.hypot(p.x - debut[0].x, p.y - debut[0].y) < large * .4)).map(p => trou(p.x, p.y, 0, p.r));
      trous = [...debut, ...neufs]; torche.but = tactile ? 0 : 1; torche.vx = torche.x = W / 2; torche.vy = torche.y = H / 2;
      await animer(calme ? 1 : 900, k => neufs.forEach(h => { h.r = h.but * doux(k); }));
    })()),

    fin: () => lancer((async () => {
      const gardes = trous; entrer('fin'); if (!gardes.length) gardes.push(trou(W * .4, H * .4, 0, 0)); trous = gardes; const r0 = trous.map(h => h.r), D = Math.hypot(W, H) * 1.5;
      scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' }); margot.forEach(e => e.classList.add('calque-absente'));
      poserOmbre(W / 2, H * .42, 1.5); ombre.classList.remove('cachee'); await attendre(700); ombre.classList.add('vue');
      await animer(calme ? 300 : 2600, k => { const d = k * k; trous.forEach((h, i) => { h.r = r0[i] + (D - r0[i]) * d; }); poserOmbre(W / 2 + (vide.x - W / 2) * d, H * .42 + (vide.y - H * .42) * d, 1.5 - .9 * d); });
      ombre.classList.add('cachee'); ombre.classList.remove('vue'); await attendre(250);
      margot.forEach(e => { e.classList.remove('calque-absente'); if (!calme && e.animate) e.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' }); });
      boite.hidden = true; cancelAnimationFrame(boucle); boucle = 0; trous = [];
    })())
  };
  const trou = (x, y, r, but) => ({ x, y, r, but, eclats: Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + hasard(-.3, .3), d: hasard(.62, .86), t: hasard(.22, .42) })) });

  /* ── Énigme : envoi du rayon ── */
  async function tir() {
    envoyer.disabled = true; const { S, M, T } = G, touche = Math.abs(2 * G.v - G.A) <= 2, d = dir(G.s + 2 * G.v), loin = touche ? T : { x: M.x + d.x * 3000, y: M.y + d.y * 3000 };
    const entre = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
    mission.textContent = ''; rayon = { f: 1, pts: [S, S] };
    await animer(calme ? 1 : 380, k => { rayon.pts = [S, entre(S, M, k)]; }); await animer(calme ? 1 : touche ? 380 : 700, k => { rayon.pts = [S, M, entre(M, loin, k)]; });
    if (!touche) {
      mission.textContent = 'Raté ! Regarde par où la lumière est repartie.'; await attendre(1900); await animer(500, k => { rayon.f = 1 - k; }); rayon = null; envoyer.disabled = false; return;
    }
    ampoule.classList.add('allumee'); const h = trou(T.x, T.y, 0, Math.min(W, H) * .5); trous = [h];
    await animer(calme ? 1 : 1100, k => { eclat = Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * (1 - .55 * k); h.r = h.but * doux(k); });
    panneau.hidden = true; await attendre(500);
    W > 700 ? poserOmbre(W * .8, H * .62) : poserOmbre(W * .5, H * .84); ombre.classList.remove('cachee');
    mission.textContent = '« Tiens… qui a rallumé ça ? »'; await attendre(2400); ombre.classList.add('cachee');
    await animer(400, k => { rayon.f = 1 - k; }); const garde = trous; api.jour(1, 'Mardi 9 mars', garde);
  }
  envoyer.addEventListener('click', () => lancer(tir()));
  axe.addEventListener('input', () => regler(+axe.value));
  panneau.addEventListener('click', e => { const p = e.target.dataset.pas; if (p) regler(G.v + +p); if (e.target.className === 'cq-aide') { indice.hidden = !indice.hidden; e.target.setAttribute('aria-expanded', !indice.hidden); placer(); } });
  ampoule.addEventListener('click', () => { if (etape === 'lampe') api.enigme(true); });
  ampoule.addEventListener('focus', () => { if (etape === 'lampe' && ampoule.matches(':focus-visible')) viser(G.T.x, G.T.y); });

  /* ── La souris et le doigt ── */
  function viser(x, y) {
    torche.vx = x; torche.vy = y; if (etape !== 'lampe') return;
    const d = Math.hypot(x - G.T.x, y - G.T.y); ampoule.style.setProperty('--vu', borne(1.5 - d / torche.r, 0, 1)); ampoule.classList.toggle('proche', d < torche.r * .75);
    if (!ombre.classList.contains('cachee') && Math.hypot(x - om.x, y - om.y) < torche.r * 1.05) lancer(fuir());
  }
  let tourne = false; const tourner = e => { const a = Math.atan2(G.M.y - e.clientY, e.clientX - G.M.x) / RAD; regler(a - G.s); };
  addEventListener('pointermove', e => { if (boite.hidden) return; if (etape === 'jours' && e.pointerType === 'touch') return; viser(e.clientX, e.clientY); if (tourne) tourner(e); }, { passive: true });
  boite.addEventListener('pointerdown', e => { if (e.target.closest('.cq-panneau')) return; viser(e.clientX, e.clientY); if (etape === 'enigme' && !rayon) { tourne = true; tourner(e); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { tourne = false; });
  let largeur = innerWidth; addEventListener('resize', () => { if (boite.hidden) return; const tel = tactile && innerWidth === largeur; largeur = innerWidth; if (tel && etape === 'jours') { return; } mesurer(); if (G && (etape === 'lampe' || etape === 'enigme')) { placer(); cacher(); } });
  function cacher() { if (etape === 'lampe') cacherAilleurs(); }
  return api;
} };
