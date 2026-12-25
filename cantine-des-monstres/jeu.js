// ============================================
//   La cantine des monstres : l'affichage et le déroulement.
//   Les commandes, les calculs et les phrases du carnet sont dans commandes.js (services 1 à 4) et pieges.js (service 5).
//   Déroulement d'une commande :
//   arrivée → les deux grandeurs → la cuisine → le service (→ on corrige) → la méthode → la phrase → le bilan
//   Service 5 : arrivée → les deux grandeurs → les trois quotients → le tampon (→ on corrige) → la conclusion → la réponse → le bilan
// ============================================
(() => {
  'use strict';
  const C = window.Commandes, X = C.pieges, $ = s => document.querySelector(s), NB = C.NB;
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const jeu = $('#jeu'), scene = $('#scene'), rangs = $('#rangs'), parts = $('#parts'), poste = $('#poste');
  const CLE = 'cantine-des-monstres-1';
  const PEUPLE = ['yeti', 'cactus', 'cyclops', 'ghost', 'greendemon', 'demon', 'alien', 'tree'];
  const GESTES = { attend: [0, 2.5], mange: [1, .67], non: [2, .55], danse: [3, .83], marche: [4, .54] };
  const TOTAL = C.SERVICES.reduce((s, x) => s + x.commandes.length, 0);

  // ───── Partie gardée sur l'appareil ─────
  let S = { service: 0, rang: 0, graine: 1 + Math.floor(Math.random() * 1e6), etoiles: [], mots: [], son: true, bulle: false };
  try { Object.assign(S, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
  let P = null;   // la commande en cours

  // ───── Sons ─────
  const Son = (() => {
    let ctx = null, sortie = null; const lus = {};
    const charger = n => lus[n] = lus[n] || fetch('sons/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => null);
    async function jouer(n, v = .6) {
      if (!ctx) return; const b = await charger(n); if (!b) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(sortie); s.start();
    }
    // Une seule musique à la fois : elle change avec le lieu
    let voulue = 'musique', boucle = null;
    async function musique(n) { voulue = n; if (!ctx || (boucle && boucle.n === n)) return; const b = await charger(n); if (!b || voulue !== n || (boucle && boucle.n === n)) return; if (boucle) boucle.s.stop(); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = .13; s.connect(g).connect(sortie); s.start(); boucle = { n, s }; }
    const volume = () => { if (sortie) sortie.gain.value = S.son ? 1 : 0; };
    const eveiller = () => {
      if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ctx = new A(); sortie = ctx.createGain(); sortie.connect(ctx.destination); volume(); musique(voulue);
    };
    addEventListener('pointerdown', eveiller);
    window.mlSonAuLancement?.(eveiller);   // ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
    document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
    return { jouer: (n, v) => jouer(n, v), musique, hasard: (n, k, v) => jouer(n + (1 + Math.floor(Math.random() * k)), v), volume };
  })();
  function boutonSon() { $('#btnSon').setAttribute('aria-pressed', S.son); $('#btnSon').setAttribute('aria-label', S.son ? 'Couper le son' : 'Remettre le son'); Son.volume(); }
  $('#btnSon').onclick = () => { S.son = !S.son; boutonSon(); garder(); };

  // ───── Mots expliqués ─────
  const MOTS = {
    grandeur: ['Une grandeur', 'Une grandeur se mesure ou se compte : une masse, un prix, une durée… Par exemple : le nombre de monstres, ou la masse de citrouilles.'],
    proportionnelles: ['Grandeurs proportionnelles', 'On passe de l\'une à l\'autre en multipliant toujours par le même nombre. À table, chaque monstre mange la même quantité : deux fois plus de monstres, deux fois plus à manger. Au marché, chaque kilo coûte le même prix : deux fois plus lourd, deux fois plus cher. Sur la route, la charrette garde la même allure : deux fois plus longtemps, deux fois plus loin.'],
    linearite: ['La linéarité', 'Si on multiplie (ou divise) l\'une des grandeurs par un nombre, l\'autre l\'est aussi par le même nombre. On peut aussi additionner (ou soustraire) les valeurs de deux situations connues.'],
    unite: ['Le passage à l\'unité', 'On cherche d\'abord la quantité pour 1 (1 monstre, 1 kg, 1 litre…). Ensuite, on la multiplie. On peut aussi choisir une unité plus pratique, comme 100 g ou 10 min.'],
    coefficient: ['Le coefficient de proportionnalité', 'C\'est le nombre qui fait passer d\'une grandeur à l\'autre. On le calcule avec un quotient, puis on multiplie par lui.'],
    quotient: ['Un quotient', 'C\'est le résultat d\'une division. Le quotient de 6 par 2, c\'est 6 ÷ 2 = 3. On peut aussi l\'écrire avec une barre de fraction.'],
    egaux: ['Vérifier avec les quotients', 'On calcule tous les quotients, toujours dans le même ordre. S\'ils sont tous égaux, les deux grandeurs sont proportionnelles. S\'il y en a un seul de différent, elles ne le sont pas.'],
    croix: ['Le produit en croix', 'On range les valeurs dans un tableau. On multiplie en diagonale, puis on divise par la valeur restante.'],
    masse: ['Une masse', 'Elle dit combien pèse quelque chose. On la mesure en grammes (g) ou en kilogrammes (kg).'],
    prix: ['Un prix', 'Il dit combien il faut payer, en euros (€). Dans 1 €, il y a 100 centimes : 4,50 € se lit « 4 euros et 50 centimes ».'],
    duree: ['Une durée', 'Elle dit combien de temps passe entre le début et la fin. On la mesure en minutes (min) ou en heures (h). Dans 1 h, il y a 60 min.'],
    distance: ['Une distance', 'Elle dit combien de chemin il y a entre deux endroits. Sur une route, on la mesure en kilomètres (km).'],
    echelle: ['Distance réelle et distance sur la carte', 'Une carte est un dessin réduit du monde. La distance sur la carte se mesure à la règle, en centimètres. La distance réelle est celle que l\'on parcourt vraiment.'],
    allure: ['Rouler à la même allure', 'C\'est ne jamais accélérer ni ralentir. Alors, en deux fois plus de temps, on va deux fois plus loin.'],
    volume: ['Un volume', 'Il dit quelle place prend un liquide. On le mesure en litres (L) ou en centilitres (cL). Dans 1 L, il y a 100 cL.']
  };
  const mot = (cle, texte) => `<button type="button" class="mot" data-mot="${cle}">${texte}</button>`;
  function apprendre(...cles) { cles.forEach(c => { if (MOTS[c] && !S.mots.includes(c)) S.mots.push(c); }); garder(); carnet(); }
  document.addEventListener('click', e => {
    const b = e.target.closest('.mot'), z = $('#motBulle');
    if (b) { const m = MOTS[b.dataset.mot]; z.innerHTML = `<b>${m[0]}</b><p>${m[1]}</p>`; z.hidden = false; Son.jouer('page', .4); apprendre(b.dataset.mot); }
    else z.hidden = true;
  });

  // ───── Le chef Carcasse ─────
  let tete = 0;
  function dire(html, boutons = [], humeur = 1) {
    $('#dit').innerHTML = html.replace(/ (?=[:?!»;])/g, NB).replace(/« /g, '«' + NB); const a = $('#actions'); a.innerHTML = '';
    boutons.forEach(([t, f, c = '']) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn petit ' + c; b.textContent = t; b.onclick = () => { Son.jouer('tape', .5); f(); }; a.append(b); });
    const bulle = $('.bulle'); bulle.classList.remove('neuve'); void bulle.offsetWidth; bulle.classList.add('neuve');
    const c = $('#chef'); c.style.setProperty('--l', humeur); c.style.setProperty('--d', '.6s'); clearTimeout(tete);
    tete = setTimeout(() => { c.style.setProperty('--l', 0); c.style.setProperty('--d', '2.5s'); }, 1500);
  }

  // Un dialogue ne passe jamais tout seul : le triangle apparaît, et on touche la bulle pour continuer
  let suivre = null;
  const lu = () => new Promise(r => { const b = $('#suite'); b.hidden = false; b.classList.toggle('conseil', !S.bulle); $('.bulle').classList.add('attend'); poste.inert = true; b.focus({ preventScroll: true }); suivre = r; });
  $('.bulle').onclick = e => {
    if (!suivre || e.target.closest('.mot') || !$('#motBulle').hidden) return;   // un mot expliqué se lit d'abord
    const r = suivre; suivre = null; $('#suite').hidden = true; $('.bulle').classList.remove('attend'); poste.inert = false; S.bulle = true; garder(); Son.jouer('page', .4); r();
  };

  // ───── La salle ─────
  let gens = [];
  const large = () => matchMedia('(min-width:900px) and (min-height:480px)').matches;
  function mesurer() {
    const L = scene.clientWidth, H = scene.clientHeight, [il, ih, t] = large() ? [2000, 760, .838] : [1200, 930, .825], k = Math.max(L / il, H / ih);
    return { L, H, bord: H - (1 - t) * ih * k, k };
  }
  function geste(g, nom) { const [l, d] = GESTES[nom]; g.i.style.setProperty('--l', l); g.i.style.setProperty('--d', d + 's'); g.i.style.setProperty('--r', -(Math.random() * d).toFixed(2) + 's'); }
  function placer() {
    if (route()) return placerRoute();
    const { L, bord } = mesurer(), n = gens.length; if (!n) return;
    const parRang = large() ? 7 : 5, devant = n <= parRang ? n : Math.ceil(n / 2), haut = Math.max(bord - (large() ? 54 : 48), Math.min(bord * .86, 108));
    const t = gens[0].part ? Math.min(bord - 44, 270, L / 3.2 * 1.2) : n === 1 ? Math.min(haut * 1.04, 270) : Math.min(haut * (n > devant ? .74 : .92), (L - 16) / (devant + .1) * 1.12, large() ? 210 : 150);
    gens.forEach((g, i) => {
      const d = i < devant, m = d ? devant : n - devant, r = d ? i : i - devant, dec = n === 2 * devant ? (d ? -.25 : .25) : 0, pas = Math.min(gens[0].part ? Math.max(t * .98, 84) : t * .98, (L - 10) / (devant + (dec ? .5 : 0)));
      g.x = L / 2 + (r - (m - 1) / 2 + dec) * pas; g.t = (d ? t : t * .92) * (g.part || 1); g.y = bord + g.t * .07 - (d ? 0 : t * .46); g.devant = d;
      if (g.age) { g.age.style.left = g.x + 'px'; g.age.style.top = bord + 5 + 'px'; }
      const s = g.el.style; s.setProperty('--t', g.t + 'px'); s.left = (g.el.classList.contains('geant') ? L / 2 : g.x) + 'px'; s.top = g.y - g.t + 'px'; s.zIndex = d ? 2 : 1;
    });
    parts.querySelectorAll('.part').forEach(p => placerPart(p, gens[p.dataset.i]));
  }
  function placerPart(p, g) { if (!g) return; const { bord, k } = mesurer(), w = g.t * .5; p.style.width = w + 'px'; p.style.left = g.x + 'px'; p.style.top = (g.devant ? bord + (large() ? 26 : 30) * k : g.y - g.t * .16) + 'px'; p.style.zIndex = g.devant ? 2 : 1; }
  function vider() { R = null; rangs.innerHTML = parts.innerHTML = ''; scene.querySelectorAll('.cri,.brille').forEach(e => e.remove()); gens = []; }
  // La route : la charrette et son livreur, le client près de sa maison. Les positions sont en parts de la largeur
  let R = null; const DEPART = .17, ARRIVEE = .5, CLIENT = .73;
  function placerRoute() {
    if (!R) return; const { L, H, bord, k } = mesurer(), pc = large(), l = Math.min(pc ? 190 : 128, L * .32), sol = H - (pc ? .115 : .13) * (pc ? 760 : 930) * k, t = Math.min(l * .92, bord * .8);
    Object.assign(R.el.style, { width: l + 'px', left: R.x * L + 'px', top: sol + 'px' }); R.el.style.setProperty('--t', l * .66 + 'px');
    const g = R.client; g.x = R.c * L; g.y = sol - l * .1; g.t = t; g.el.style.setProperty('--t', t + 'px'); g.el.style.left = g.x + 'px'; g.el.style.top = g.y - t + 'px';
  }
  async function installerRoute() {
    vider(); const o = C.melanger(PEUPLE, C.alea(S.graine + S.service * 50 + S.rang * 9)), el = document.createElement('div'), c = document.createElement('div');
    el.className = 'charrette dehors'; el.innerHTML = `<i class="sprite" style="background-image:url(images/monstre-${o[0]}.webp)"></i><img src="images/charrette.webp" alt=""><b class="compteur" hidden></b>`;
    c.className = 'monstre dehors'; c.innerHTML = `<div class="corps"><i class="sprite" style="background-image:url(images/monstre-${o[1]}.webp)"></i></div>`; c.style.setProperty('--dep', scene.clientWidth * .4 + 'px'); rangs.append(c, el);
    R = { el, x: DEPART, c: CLIENT, livreur: { i: el.querySelector('i') }, client: { el: c, i: c.querySelector('i') } }; gens = [R.client]; placerRoute();
    geste(R.livreur, 'attend'); geste(R.client, 'marche'); void rangs.offsetWidth; [el, c].forEach(e => e.classList.remove('dehors')); el.classList.add('roule'); Son.jouer('roule', .5);
    await attendre(1400); el.classList.remove('roule'); geste(R.client, 'attend');
  }
  // La charrette roule exactement ce que l'élève a annoncé. part : annonce ÷ bonne réponse
  async function rouler(p, part) {
    const { L } = mesurer(), m = matiere(), t = 2300, b = R.el.querySelector('.compteur'), rdv = P.cmd.matiere === 'parcours', loin = part < 1 ? Math.max(.24, DEPART + (ARRIVEE - DEPART) * part * .8) : .93, juste = Math.abs(part - 1) < 1e-6;
    // On cherche la distance : c'est le client qui attend là où l'élève l'a dit. Sinon, c'est la charrette qui s'arrête là où il l'a dit
    if (rdv && !juste) { R.client.el.style.transition = 'left .8s'; geste(R.client, 'marche'); R.c = part < 1 ? .3 : .92; placerRoute(); await attendre(850); geste(R.client, 'attend'); }
    R.el.style.transition = `left ${t}ms cubic-bezier(.45,.05,.5,1)`; R.el.classList.add('roule'); R.x = juste || rdv ? ARRIVEE : loin; if (rdv && part < 1) R.x = .66; b.classList.toggle('bord', R.x > .8); placerRoute(); Son.jouer('roule', .6);
    const fin = rdv ? p.n : p.valeur, ecrit = v => rdv ? C.compte(P.cmd, v) : C.quantite(v, m), d = C.decimales(fin), t0 = performance.now(); b.hidden = false;
    await new Promise(r => { const f = () => { const u = Math.min(1, (performance.now() - t0) / t); b.textContent = ecrit(Number((fin * u).toFixed(d))); u < 1 && b.isConnected ? requestAnimationFrame(f) : r(); }; f(); });
    R.el.classList.remove('roule'); R.el.style.transition = ''; await attendre(300);
  }
  // tailles : le même monstre plusieurs fois, à différents âges
  async function installer(n, nom = 'attend', decale = 0, tailles) {
    vider(); const h = C.alea(S.graine + S.service * 50 + S.rang * 9 + decale), ordre = piege() ? PEUPLE.map((_, i) => PEUPLE[(S.graine + S.rang * 3 + i) % PEUPLE.length]) : C.melanger(PEUPLE, h);
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div'); el.className = 'monstre dehors'; el.innerHTML = '<div class="corps"><i class="sprite"></i></div>';
      const g = { el, i: el.querySelector('i') }; g.i.style.backgroundImage = `url(images/monstre-${ordre[tailles ? 0 : i % 8]}.webp)`;
      if (tailles) { g.part = tailles[i][1]; g.age = document.createElement('b'); g.age.className = 'age'; g.age.textContent = tailles[i][0]; parts.append(g.age); } rangs.append(el); gens.push(g);
    }
    placer(); const L = scene.clientWidth;
    gens.forEach(g => { g.el.style.setProperty('--dep', (g.x < L / 2 ? -1 : 1) * (L * .62) + 'px'); g.el.style.setProperty('--duree', (.8 + Math.random() * .7) + 's'); geste(g, 'marche'); });
    void rangs.offsetWidth; gens.forEach(g => g.el.classList.remove('dehors'));
    await attendre(1300); gens.forEach(g => geste(g, nom));
  }
  async function partir() { if (R) { R.el.style.transition = ''; R.el.classList.add('roule', 'parti-loin'); Son.jouer('roule', .4); }
    const L = scene.clientWidth; gens.forEach(g => { g.el.style.setProperty('--dep', (g.x < L / 2 ? -1 : 1) * (L * .65) + 'px'); g.el.classList.remove('gonfle', 'faim'); geste(g, 'marche'); g.el.classList.add('dehors'); }); parts.innerHTML = ''; await attendre(900); }
  function cri(g, t) { const e = document.createElement('div'); e.className = 'cri'; e.textContent = t; const m = 74; e.style.left = Math.max(m, Math.min(scene.clientWidth - m, g.x)) + 'px'; e.style.top = Math.max(86, g.y - g.t * .86) + 'px'; scene.append(e); setTimeout(() => e.remove(), 2600); }
  function briller() { const { L, bord } = mesurer(); for (let i = 0; i < 26; i++) { const e = document.createElement('i'); e.className = 'brille'; e.style.left = Math.random() * L + 'px'; e.style.top = bord - Math.random() * bord * .5 + 'px'; e.style.setProperty('--x', (Math.random() * 90 - 45) + 'px'); e.style.setProperty('--y', -40 - Math.random() * 90 + 'px'); e.style.animationDelay = Math.random() * .6 + 's'; scene.append(e); setTimeout(() => e.remove(), 2200); } }
  function enseigne(html) { const e = $('#enseigne'); e.hidden = !html; if (html) { e.innerHTML = html; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; } }
  window.ResizeObserver ? new ResizeObserver(placer).observe(scene) : addEventListener('resize', placer);

  // ───── Glisser ou toucher ─────
  // Un élément « prenable » se glisse sur une cible, ou se touche. saisir(el, { cibles, portee, zone, deposer, toucher })
  // Pas besoin de viser juste : la cible libre la plus proche attire la pièce, à moins de `portee` pixels.
  // Hors de `zone` (la feuille), il faut s'en être vraiment approché : un petit mouvement sur place ne remplit rien.
  // deposer(cible) répond false si la pièce doit revenir à sa place.
  const DOUX = matchMedia('(prefers-reduced-motion:reduce)');
  function fantome(el, r = el.getBoundingClientRect()) {
    const f = el.cloneNode(true); f.classList.add('fantome'); f.classList.remove('neuf', 'choisi', 'secoue'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    Object.assign(f.style, { width: r.width + 'px', height: r.height + 'px', left: r.left + 'px', top: r.top + 'px' }); document.body.append(f); return f;
  }
  // La pièce finit son trajet toute seule : dans la case, dans l'ustensile, ou retour à sa place
  function voler(f, vers, avale) {
    const a = f.getBoundingClientRect(), x = vers.left + vers.width / 2 - a.left - a.width / 2, y = vers.top + vers.height / 2 - a.top - a.height / 2;
    f.classList.remove('leve'); if (DOUX.matches) { f.remove(); return Promise.resolve(); }
    const v = f.animate([{ translate: '0 0' }, { translate: `${x}px ${y}px`, ...(avale && { scale: .35, opacity: .2 }) }], { duration: Math.min(300, 130 + Math.hypot(x, y) * .6), easing: 'cubic-bezier(.3,.8,.4,1)', fill: 'forwards' });
    return v.finished.catch(() => {}).then(() => f.remove());
  }
  function saisir(el, { cibles, portee, zone, avale, deposer, toucher }) {
    let vientDeGlisser = 0;
    el.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      const x0 = e.clientX, y0 = e.clientY, haut = e.pointerType === 'mouse' ? 0 : 30; let f = null, vu = null, r, l = [];
      const cible = (x, y) => {
        const loin = (c, x, y) => Math.hypot(Math.max(c.left - x, 0, x - c.right), Math.max(c.top - y, 0, y - c.bottom));
        let mieux = null, d = portee; const xd = r.left + r.width / 2, yd = r.top + r.height / 2; if (Math.hypot(x - xd, y + haut - yd) < 26) return null;
        const dessus = zone && !loin(zone.getBoundingClientRect(), x, y + haut);
        l.forEach(n => { const c = n.getBoundingClientRect(), k = loin(c, x, y); if (k < d && (dessus || loin(c, x, y + haut) <= .7 * loin(c, xd, yd))) { d = k; mieux = n; } });
        return mieux;
      };
      const bouge = v => {
        if (v.pointerId !== e.pointerId) return;
        if (!f) {
          if (Math.hypot(v.clientX - x0, v.clientY - y0) < 6) return;
          r = el.getBoundingClientRect(); f = fantome(el, r); f.classList.add('leve'); el.classList.add('parti'); l = cibles(); l.forEach(n => n.classList.add('possible')); Son.jouer('prendre', .4); finDemo();
        }
        // Au doigt, la pièce passe au-dessus : la main ne la cache pas
        const x = r.left + v.clientX - x0, y = r.top + v.clientY - y0 - haut; f.style.left = x + 'px'; f.style.top = y + 'px';
        const c = cible(x + r.width / 2, y + r.height / 2); if (c !== vu) { if (vu) vu.classList.remove('cible'); if (c) c.classList.add('cible'); vu = c; }
      };
      const fin = v => {
        if (v.pointerId !== e.pointerId) return;
        removeEventListener('pointermove', bouge); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin);
        if (!f) return; vientDeGlisser = Date.now(); l.forEach(n => n.classList.remove('possible', 'cible'));
        const ici = vu && v.type === 'pointerup' && vu.getBoundingClientRect(), garde = ici && deposer(vu) !== false;
        voler(f, garde ? ici : r, garde && avale).then(() => el.classList.remove('parti'));
      };
      addEventListener('pointermove', bouge); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    });
    el.addEventListener('click', () => { if (Date.now() - vientDeGlisser < 250) return; toucher(); });
  }
  let demoPrevue = 0;
  function montrer(ms, qui) { finDemo(); demoPrevue = setTimeout(() => demo(...qui()), ms); }
  function demo(el, vers) {
    if (!el || !vers) return; const a = el.getBoundingClientRect(), b = vers.getBoundingClientRect(), f = el.cloneNode(true);
    f.className = el.className + ' fantome demo'; f.removeAttribute('id'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; Object.assign(f.style, { width: a.width + 'px', height: a.height + 'px', left: a.left + 'px', top: a.top + 'px' });
    f.style.setProperty('--x', b.left + b.width / 2 - a.left - a.width / 2 + 'px'); f.style.setProperty('--y', b.top + b.height / 2 - a.top - a.height / 2 + 'px'); document.body.append(f);
  }
  const finDemo = () => { clearTimeout(demoPrevue); document.querySelectorAll('.demo').forEach(e => e.remove()); };

  // ───── Phrase à trous : étapes 1, 2 et 4 ─────
  // feuille(phrase) : le contenu du papier, avec la phrase à compléter à sa place
  function phraseATrous({ feuille, phrase, etiquettes, exemple }) {
    return new Promise(fini => {
      const trou = phrase.map(m => typeof m === 'string' ? m : `<button type="button" class="trou" data-g="${m.g || ''}" aria-label="à compléter">?</button>`).join('');
      poste.innerHTML = `<div class="deux"><div class="papier">${feuille(trou)}</div><div class="etiquettes"></div></div>`; poste.scrollTop = 0;
      const zone = poste.querySelector('.etiquettes'), trous = [...poste.querySelectorAll('.trou')], choix = []; let vise = null;
      // La case à remplir reste visible, même quand la bulle du chef change de taille
      const papier = poste.querySelector('.papier'), cadrer = () => { const bas = (papier.querySelector('.encours') || trous[trous.length - 1]).getBoundingClientRect().bottom - papier.getBoundingClientRect().bottom; if (bas > -8) papier.scrollTop += bas + 10; };
      const libre = () => vise && !vise.classList.contains('plein') ? vise : trous.find(t => !t.classList.contains('plein'));
      // Une case vide a exactement la taille d'une étiquette : la pièce et son emplacement
      const deux = poste.firstChild, taille = () => {
        const l = [...zone.children], s = getComputedStyle(papier), dedans = papier.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        deux.classList.add('mesure'); deux.style.setProperty('--lw', 'max-content'); const w = Math.ceil(Math.min(Math.max(innerWidth < 900 ? 84 : 130, ...l.map(b => b.getBoundingClientRect().width)), (dedans - 36) / 2, 230));
        deux.style.setProperty('--lw', w + 'px'); const h = Math.ceil(Math.max(...l.map(b => b.getBoundingClientRect().height)));
        deux.style.setProperty('--lh', h + 'px'); deux.style.setProperty('--col', zone.clientWidth >= 4 * w + 24 ? 4 : 2); deux.classList.remove('mesure'); cadrer();
      };
      const tourne = () => papier.isConnected ? taille() : removeEventListener('resize', tourne); addEventListener('resize', tourne);
      if (window.ResizeObserver) { const o = new ResizeObserver(() => papier.isConnected ? cadrer() : o.disconnect()); o.observe(papier); }
      trous.forEach(t => t.onclick = () => { if (t.classList.contains('plein')) return; trous.forEach(x => x.classList.remove('vise')); vise = t; t.classList.add('vise'); });
      etiquettes.forEach(e => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'etiquette'; b.textContent = e.t; zone.append(b);
        const poser = t => {
          if (!t || t.classList.contains('plein')) return false; finDemo();
          const mauvaisTrou = t.dataset.g && t.dataset.g !== e.g;
          if (mauvaisTrou || !e.ok) { Son.jouer('refus', .4); b.classList.remove('secoue'); void b.offsetWidth; b.classList.add('secoue'); if (e.mot) apprendre(e.mot); dire(`<p>${mauvaisTrou ? e.ailleurs || (t.dataset.g === 'n' ? `À cet endroit, on attend ${C.premiere(P.cmd).attendu}.` : marche() ? 'À cet endroit, on attend un prix.' : 'À cet endroit, on attend ce qu\'il faut leur servir.') : e.p}</p>`, [], 3); return false; }
          choix.push(e); t.textContent = e.t; t.classList.add('plein', 'arrive'); setTimeout(() => t.classList.remove('arrive'), DOUX.matches ? 0 : 230); t.classList.remove('vise'); vise = null; b.classList.add('usee'); b.disabled = true; Son.jouer('craie', .6);
          if (!libre()) { trous.forEach(x => x.disabled = true); setTimeout(() => fini(choix), 650); }
        };
        saisir(b, { cibles: () => trous.filter(t => !t.classList.contains('plein')), portee: 240, zone: papier, deposer: poser, toucher: () => { const t = libre(), de = b.getBoundingClientRect(); if (t && poser(t) !== false) voler(fantome(b, de), t.getBoundingClientRect()); } });
      });
      taille(); document.fonts.ready.then(tourne);
      if (exemple) montrer(600, () => [[...zone.children].find((_, i) => etiquettes[i].ok), trous[0]]);
    });
  }

  // ───── Les deux lieux : mêmes gestes, autres mots ─────
  const LIEUX = {
    cantine: { rang: 'Table', musique: 'musique', images: '', plat: 'Plat',
      outils: { x: k => `La grande marmite multiplie un plat par ${k}.`, '/': k => `La planche partage un plat en ${k} parts égales : tu en gardes une.`, '+': () => 'Le saladier réunit deux plats en un seul.', '-': () => 'L\'assiette retire le plus petit plat du plus grand.' },
      dans: { '+': 'est dans le saladier. Ajoute un deuxième plat.', '-': 'est sur l\'assiette. Quel plat faut-il retirer ?' },
      vide: 'Si tu retires tout, il ne reste rien à manger. Choisis deux plats différents.', grand: 'Holà ! Un plat pour plus de 24 monstres, ça ne rentre pas dans ma cuisine.',
      servir: 'Servir la table', annonce: 'À table !', part: m => 'part-' + m, juste: 'Le compte est bon : ils dansent !', cache: 'Le compte est bon à table, mais il y a une erreur en cuisine.',
      peu: 'Ils grognent : <b>il n\'y en avait pas assez</b>.', criPeu: 'J\'ai encore faim !', trop: 'Ils gonflent comme des ballons : <b>il y en avait trop</b> !', criTrop: 'Beuuurp…', gouter: 'Goûte le', corriger: 'Corriger ce plat', suivante: 'Table suivante' },
    marche: { rang: 'Étal', musique: 'musique-marche', images: 'marche-', plat: 'Lot',
      outils: { x: () => 'La charrette charge plusieurs fois le même lot.', '/': () => 'La balance partage un lot en parts égales : tu en gardes une.', '+': () => 'Le panier réunit deux lots en un seul.', '-': () => 'La cagette retire le plus petit lot du plus grand.' },
      dans: { '+': 'est dans le panier. Ajoute un deuxième lot.', '-': 'est dans la cagette. Quel lot faut-il retirer ?' },
      vide: 'Si tu retires tout, il ne reste rien à acheter. Choisis deux lots différents.', grand: 'Holà ! Un lot aussi lourd, ça ne rentre pas dans la charrette.',
      servir: 'Payer le marchand', annonce: 'Il compte tes pièces… et mord dedans pour vérifier !', part: () => 'part-pieces', juste: 'Le compte est bon : marché conclu !', cache: 'Le prix est bon, mais il y a une erreur dans tes calculs.',
      peu: 'Il grogne : <b>tu n\'as pas payé assez</b>.', criPeu: 'Il manque des sous !', trop: 'Il gonfle de joie : <b>tu as payé trop cher</b> !', criTrop: 'Merci pour le cadeau !', gouter: 'Regarde le', corriger: 'Corriger ce prix', suivante: 'Étal suivant' }
  };
  LIEUX.route = { rang: 'Livraison', musique: 'musique-route', images: 'route-',
    outils: { x: () => 'Le rouleau étale un trajet : il devient plusieurs fois plus long.', '/': () => 'La roulette coupe un trajet en parts égales : tu en gardes une.', '+': () => 'Le miel colle deux trajets bout à bout.', '-': () => 'La spatule décolle le plus petit trajet du plus grand.' },
    dans: { '+': 'est prêt à coller. Ajoute un deuxième morceau.', '-': 'est sur la spatule. Quel morceau faut-il décoller ?' },
    vide: 'Si tu décolles tout, il ne reste plus de route ! Choisis deux morceaux différents.', grand: 'Holà ! Un morceau aussi long, ça ne tient pas sur ma table.',
    servir: 'Envoyer la charrette', annonce: 'En route !', juste: 'Livraison réussie, et la soupe est encore chaude !', cache: 'La charrette est bien arrivée, mais il y a une erreur dans tes calculs.', gouter: 'Regarde le', suivante: 'Livraison suivante' };
  LIEUX.reserve = { rang: 'Client', musique: 'musique-reserve', suivante: 'Commande suivante' };
  const piege = () => !!P && !!P.cmd.piege;
  const route = () => !!P && C.lieu(P.cmd) === 'route', nom = () => C.premiere(P.cmd).nom;
  const lieu = () => LIEUX[P ? C.lieu(P.cmd) : 'cantine'], marche = () => lieu() === LIEUX.marche;
  const table = () => C.compte(P.cmd, P.cmd.table);

  // ───── Une commande ─────
  const matiere = () => C.MATIERES[P.cmd.matiere];
  const premiere = () => !S.service && !S.rang;
  function bandeau() {
    $('#ou').innerHTML = P ? `<span>Service ${S.service + 1} · </span>${lieu().rang} ${S.rang + 1} sur ${C.SERVICES[S.service].commandes.length}` : '';
    $('#etoiles').textContent = '★ ' + S.etoiles.reduce((a, b) => a + (b || 0), 0) + ' / ' + TOTAL * 3;
  }
  const texteCommande = () => {
    const c = P.cmd, m = matiere();
    if (piege()) return `<div class="commande"><h2>${X.titre(c)}</h2><p>${X.recit(c)}</p></div>`;
    if (route()) return `<div class="commande"><h2>${m.titre(table())}</h2><p>${m.connu(C.compte(c, c.connus[0]), C.quantite(C.vrai(c, c.connus[0]), m))}</p></div>`;
    if (marche()) return `<div class="commande"><h2>Il nous faut ${table()} ${m.de}</h2><p>Le marchand affiche : <b>${C.compte(c, c.connus[0])}</b> coûtent <b>${C.quantite(C.vrai(c, c.connus[0]), m)}</b>.</p></div>`;
    const l = c.connus.map(n => `<b>${C.compte(c, n)}</b>, il faut <b>${C.quantite(C.vrai(c, n), m)}</b>${m.de ? ' ' + m.de : ''}`);
    return `<div class="commande"><h2>Une table de ${table()}</h2><p>${l.length > 1 ? 'Recettes connues' : 'Recette connue'} : pour ${l.join(' ; pour ')}.</p></div>`;
  };
  const question = () => { const m = matiere(); return piege() ? X.question(P.cmd) : route() ? m.question(table()) : marche() ? `À acheter : <b>${table()}</b> ${m.de}. Quel prix ?` : `À servir : <b>${table()}</b>. ${m.unite === 'donuts' ? 'Combien de donuts ?' : (m.mot === 'masse' ? 'Quelle masse ' : 'Quel volume ') + m.de + ' ?'}`; };
  // Le décor suit la commande
  function decor() { const l = P ? C.lieu(P.cmd) : 'cantine'; jeu.dataset.lieu = l; Son.musique(LIEUX[l].musique); }
  // Au marché, un seul marchand derrière son étal
  const arriver = () => piege() ? arriverReserve() : route() ? installerRoute() : installer(marche() ? 1 : P.cmd.table);

  async function commande() {
    const cmd = C.tirer(S.service, S.rang, S.graine); if (cmd.piege) return commandePiegee(cmd);
    P = { cmd, plats: cmd.connus.map(n => C.connu(cmd, n)), choisi: null, cuve: null, erreurs: 0, essais: new Map(), indice: 0, servi: null, etape: 0, montre: false };
    jeu.dataset.etat = 'jeu'; decor(); bandeau(); carnet(); finDemo();
    poste.innerHTML = `<div class="papier">${texteCommande()}</div>`; $('#actions').innerHTML = '';
    if (S.rang === 0) {
      enseigne(`<small>Service ${S.service + 1}</small>${C.SERVICES[S.service].nom}`); Son.jouer('cloche', .7);
      dire(premiere() ? '<p>Bienvenue ! Moi, c\'est le <b>chef Carcasse</b>. Je connais mes recettes par cœur… mais jamais pour le bon nombre de monstres. Tu vas m\'aider.</p>'
        : marche() ? '<p>Mon garde-manger est vide. On file au <b>marché de nuit</b> ! Ici, plus de recettes : les marchands affichent un prix… jamais pour la quantité qu\'il nous faut.</p>'
        : route() ? '<p>Des monstres ont faim, mais ils habitent loin ! Ma <b>charrette enchantée</b> va leur porter la soupe. Attention : elle roule exactement ce que tu lui dis, ni plus, ni moins.</p>'
        : '<p>Deuxième service ! Tu as deux nouveaux ustensiles : le saladier pour <b>assembler</b> deux plats, l\'assiette pour <b>retirer</b> une part.</p>');
      await attendre(400); await arriver(); await lireEnseigne();
    } else { Son.jouer('cloche', .7); dire(route() ? `<p>${['', 'Livraison suivante ! Lis bien la question : elle a changé de sens.', 'Le prochain client habite loin. Heureusement, j\'ai une <b>carte</b> !', 'Même carte, mais la question est dans l\'autre sens. Lis-la bien.'][S.rang]}</p>` : marche() ? `<p>Étal suivant ! Il nous faut <b>${table()}</b> ${matiere().de}.</p>` : `<p>Une nouvelle table arrive : <b>${table()}</b> !</p>`); await arriver(); await lu(); }
    grandeurs();
  }

  // Le panneau du service se range après un moment, ou dès que l'élève passe à la suite
  async function lireEnseigne() { const t = setTimeout(() => enseigne(''), 2600); await lu(); clearTimeout(t); enseigne(''); }

  async function grandeurs() {
    const m = matiere(), A = C.premiere(P.cmd); apprendre('grandeur', m.mot, A.sorte);
    dire(premiere() ? `<p>Avant de cuisiner : quelles sont les deux ${mot('grandeur', 'grandeurs')} ? Glisse les deux bonnes étiquettes dans la phrase, ou touche-les.</p>`
      : route() ? `<p>${S.rang % 2 ? 'Les mêmes grandeurs, dans l\'autre sens.' : 'Encore de nouvelles grandeurs !'} Lis le papier : quelles sont les deux ${mot('grandeur', 'grandeurs')} ?</p>`
      : marche() && !S.rang ? `<p>Les grandeurs ont changé ! Lis ce qu'affiche le marchand : quelles sont les deux ${mot('grandeur', 'grandeurs')} ?</p>` : `<p>Quelles sont les deux ${mot('grandeur', 'grandeurs')} de cette ${marche() ? 'affiche' : 'commande'} ?</p>`);
    const h = C.alea(S.graine + S.rang * 13 + S.service * 57);
    await phraseATrous({ feuille: p => `${texteCommande()}<p class="phrase">${p}</p>`, phrase: ['Les deux grandeurs proportionnelles sont ', {}, ' et ', {}, '.'], etiquettes: C.etiquettesGrandeurs(P.cmd, h), exemple: premiere() });
    P.etape = 1; apprendre('proportionnelles'); Son.jouer('juste', .4); cuisine(); carnet();
    if (premiere()) {
      dire(`<p>Exact ! Elles sont ${mot('proportionnelles', 'proportionnelles')} : ici, chaque monstre mange la même quantité.</p><p>À toi de cuisiner : glisse la recette pour ${C.compte(P.cmd, 4)} dans la <b>grande marmite</b>. Elle double les plats !</p>`);
      montrer(500, () => [poste.querySelector('.plat'), poste.querySelector('.outil')]);
    } else if (S.service === 1 && !S.rang) dire('<p>Mets un plat dans le <b>saladier</b>, puis un deuxième : ils n\'en feront plus qu\'un. Et rassure-toi : dans ma cuisine, un plat utilisé ne disparaît jamais.</p>', aide());
    else if (marche() && !S.rang) { dire(`<p>Chaque kilo coûte le même prix : c'est ${mot('proportionnelles', 'proportionnel')}. Il te faut un lot de <b>${table()}</b>.</p><p>La <b>balance</b> partage un lot, la <b>charrette</b> le multiplie. Et cette fois, <b>c'est toi qui choisis le nombre</b> !</p>`, aide()); montrer(900, () => [poste.querySelector('.plat'), poste.querySelector('.outil')]); }
    else if (marche() && S.rang === 1) dire(`<p>Le panier et la cagette sont là aussi : <b>+</b> et <b>−</b>. Prépare un lot de <b>${table()}</b>, par le chemin que tu préfères.</p>`, aide());
    else if (route()) {
      if (S.rang < 2) apprendre('allure'); const but = C.objet(P.cmd, P.cmd.table, true);
      dire([`<p>Elle roule toujours à la ${mot('allure', 'même allure')}, c'est donc ${mot('proportionnelles', 'proportionnel')}. Un trajet, c'est comme une pâte : la <b>roulette</b> le coupe, le <b>rouleau</b> l'étale, le <b>miel</b> colle, la <b>spatule</b> décolle.</p><p>Prépare un ${but}.</p>`,
        `<p>Dans 1 h, il y a <b>60 min</b> : je l'ai écrit sur l'ardoise.</p><p>Cette fois, tu connais la distance et tu cherches la ${mot('duree', 'durée')}. Prépare un ${but}.</p>`,
        `<p>Sur une carte, tout est réduit de la même façon : c'est ${mot('proportionnelles', 'proportionnel')}. Prépare un ${but}.</p>`,
        `<p>Tu connais la distance réelle : je dois savoir où planter le drapeau sur ma carte. Prépare un ${but}.</p>`][S.rang], aide()); if (!S.rang) montrer(1200, () => [poste.querySelector('.plat'), poste.querySelector('.outil')]);
    }
    else dire(`<p>Prépare un ${C.objet(P.cmd, P.cmd.table, true)}. ${marche() ? 'Choisis ton chemin : il y en a plusieurs.' : 'Tu peux réutiliser un même plat autant de fois que tu veux.'}</p>`, aide());
  }
  const aide = () => P.indice < 2 ? [[P.indice ? 'Encore un indice' : 'Un indice', () => { P.indice++; dire(`<p><b>${P.indice === 1 ? 'Piste' : 'Coup de pouce'} :</b> ${P.indice === 1 ? P.cmd.piste : P.cmd.coup}</p>`, aide()); }, 'violet']] : [];

  // ───── La cuisine ─────
  const imageOutil = { x: 'fois', '/': 'divise', '+': 'assemble', '-': 'retire' };
  function cuisine(neuf) {
    const c = P.cmd, m = matiere();
    poste.innerHTML = `<div class="cuisine"><div class="papier a-servir"><p>${question()}</p></div>
      <div class="outils ${c.outils.length === 1 ? 'seul' : ''}" style="--n:${c.outils.length}"></div><div class="plats"></div></div>`;
    const zo = poste.querySelector('.outils'), zp = poste.querySelector('.plats');
    c.outils.forEach((o, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'outil'; b.dataset.i = i; b.dataset.cible = 'outil';
      b.setAttribute('aria-label', `${lieu() !== LIEUX.cantine ? '' : o.nom + ' : '}${o.verbe}`); b.innerHTML = `<img src="images/outil-${lieu().images}${imageOutil[o.op]}.webp" alt="" draggable="false"><span>${P.cuve && P.cuve.o === o ? `<i class="dedans">${lieu() !== LIEUX.cantine ? C.compte(c, P.cuve.plat.n) : P.cuve.plat.n} ${o.signe} ?</i>` : o.verbe}</span><em>${o.signe}</em>`;
      b.onclick = () => {
        if (P.choisi) return dansOutil(P.choisi, b);
        if (P.cuve && P.cuve.o === o) { P.cuve = null; cuisine(); return dire('<p>C\'est vidé. Recommence quand tu veux.</p>', aide()); }
dire(`<p>${lieu().outils[o.op](o.k)} Touche d'abord un ${nom()}, puis cet ustensile.</p>`, aide());
      };
      zo.append(b);
    });
    const max = Math.max(...P.plats.map(p => p.n), c.table);
    P.plats.forEach(p => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'plat' + (p === neuf ? ' neuf' : '') + (p.faux ? ' faux' : '') + (p === P.choisi ? ' choisi' : '');
      b.style.setProperty('--e', (.66 + .42 * Math.sqrt(p.n / max)).toFixed(2)); b.setAttribute('aria-label', `${C.objet(c, p.n)} : ${p.valeur === null ? 'à calculer' : C.quantite(p.valeur, m)}`);
      // Sur la route, la longueur du ruban est vraiment proportionnelle
      b.innerHTML = `${m.image ? `<i class="ruban ${m.image}" style="width:${Math.max(9, 100 * p.n / max).toFixed(1)}%"></i>` : `<img src="images/plat-${c.matiere}.webp" alt="" draggable="false">`}<span class="ard">${C.compte(c, p.n)}<b>${p.valeur === null ? '?' + NB + m.unite : C.quantite(p.valeur, m)}</b></span>`;
      const bloc = document.createElement('div'); bloc.className = 'bloc'; bloc.append(b);
      if (!p.connu && p.valeur !== null) { const s = document.createElement('button'); s.type = 'button'; s.className = 'crayon'; s.setAttribute('aria-label', `Changer ${m.a ? m.quoi : 'la quantité'} pour ${C.compte(c, p.n)}`); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="m4 20 1-5L16 4l4 4L9 19z"/></svg>'; s.onclick = () => ardoise(p); bloc.append(s); }
      saisir(b, { cibles: () => [...poste.querySelectorAll('.outil'), document.querySelector('#scene')], portee: 26, avale: true, deposer: z => { if (p.valeur === null) { ardoise(p); return false; } z.dataset.cible === 'table' ? servir(p) : dansOutil(p, z); return true; }, toucher: () => {
        finDemo(); if (p.valeur === null) return ardoise(p);
        P.choisi = P.choisi === p ? null : p; Son.jouer('prendre', .4);
        poste.querySelectorAll('.plat').forEach(x => x.classList.toggle('choisi', x === b && !!P.choisi)); poste.querySelectorAll('.outil').forEach(x => x.classList.toggle('pret', !!P.choisi));
      } });
      zp.append(bloc);
      if (p.faux) setTimeout(() => bloc.scrollIntoView({ block: 'end' }), 60);
    });
  }
  const REFUS = {
    moitie: (p, o) => `<p>Partager ${C.compte(P.cmd, p.n)} en ${o.k} ? On ne va quand même pas découper un monstre ! Choisis un autre plat.</p>`,
    juste: (p, o) => `<p>${C.compte(P.cmd, p.n)} partagés en ${o.k}, ça ne tombe pas juste : ${route() ? 'ma roulette' : 'ma balance'} n'y arrive pas. Essaie un autre nombre.</p>`,
    centimes: (p, o, n) => route() ? `<p>Un ${C.objet(P.cmd, n)} ? Sa ${matiere().mot} ne tomberait pas juste. Essaie un autre partage.</p>` : `<p>Un lot de ${C.compte(P.cmd, n)} ? Son prix ne tomberait pas juste, même avec des centimes. Essaie un autre partage.</p>`,
    vide: () => `<p>${lieu().vide}</p>`, grand: () => `<p>${lieu().grand}</p>`,
    deja: (p, o, n) => `<p>Tu as déjà un ${C.objet(P.cmd, n)}. Sers-toi de lui !</p>`
  };
  // Au marché, l'élève choisit par combien il partage ou multiplie
  function choisirNombre(p, o) {
    return new Promise(fini => {
      const d = document.createElement('div'), f = v => { d.remove(); fini(v); }; d.className = 'saisie choix';
      d.innerHTML = `<p class="rappel">${o.op === 'x' ? (route() ? 'Multiplier par combien' : 'Charger combien de fois') : 'Partager en combien'} le ${C.objet(P.cmd, p.n)} ?</p><div class="nombres"></div>`;
      const z = d.querySelector('.nombres');
      for (let k = 2; k <= 10; k++) { const x = document.createElement('button'); x.type = 'button'; x.textContent = o.signe + NB + k; x.onclick = () => { Son.jouer('craie', .5); f(C.outil(o.op + k)); }; z.append(x); }
      const x = document.createElement('button'); x.type = 'button'; x.className = 'non'; x.textContent = 'Annuler'; x.onclick = () => f(null); z.append(x);
      poste.scrollTop = 0; poste.append(d);
    });
  }
  async function dansOutil(p, b) {
    if (P.occupe) return; finDemo(); let o = P.cmd.outils[b.dataset.i], l = [p]; P.choisi = null;
    if (o.op === '+' || o.op === '-') {
      if (!P.cuve || P.cuve.o !== o) { P.cuve = { o, plat: p }; Son.jouer(o.op === '+' ? 'saladier' : 'assiette', .5); cuisine(); return dire(`<p>Le ${C.objet(P.cmd, p.n, true)} ${lieu().dans[o.op]}</p>`, aide()); }
      l = [P.cuve.plat, p]; P.cuve = null;
    }
    if (o.libre && (o.op === 'x' || o.op === '/')) { if (poste.querySelector('.saisie')) return; Son.jouer('page', .4); o = await choisirNombre(p, o); if (!o) return cuisine(); }
    const r = C.appliquer(o, l, P.plats, P.cmd);
    if (r.refus) { Son.jouer('refus', .4); cuisine(); return dire(REFUS[r.refus](p, o, r.n), aide(), 3); }
    P.occupe = true; b.classList.add('marche'); Son.jouer({ x: 'marmite', '/': 'couteau', '+': 'saladier', '-': 'assiette' }[o.op], .7); await attendre(700); P.occupe = false;
    P.plats.push(r); cuisine(r); Son.jouer('poser', .6); await attendre(450); ardoise(r);
  }

  // ───── L'ardoise ─────
  // Le pavé de touches. rappel, devant, unite : ce qui est écrit autour du nombre ; fini(v) : le nombre écrit, ou null pour « Plus tard »
  function pave({ rappel, devant, unite = '', fini }) {
    const d = document.createElement('div'); let t = '';
    d.className = 'saisie'; d.innerHTML = `<p class="rappel">${rappel}</p>
      <p class="cherche"><span>${devant}</span><output></output><span>${unite}</span></p><div class="touches"></div>`;
    const sortie = d.querySelector('output'), z = d.querySelector('.touches'), montre = () => sortie.textContent = t;
    const taper = k => {
      if (k === 'ok') { const v = C.lire(t); if (v === null) { Son.jouer('refus', .3); sortie.classList.remove('secoue'); void sortie.offsetWidth; sortie.classList.add('secoue'); return; } return ranger(v); }
      if (k === 'non') return ranger(null);
      if (k === 'eff') t = t.slice(0, -1); else if (k === ',') { if (t && !t.includes(',')) t += ','; } else if (t.replace(',', '').length < 6) t = t === '0' ? k : t + k;
      Son.jouer('tape', .4); montre();
    };
    [['7'], ['8'], ['9'], ['eff', '⌫', '', 'Effacer'], ['4'], ['5'], ['6'], [',', ',', '', 'virgule'], ['1'], ['2'], ['3'], ['ok', 'Écrire', 'ok'], ['non', 'Plus tard', 'non'], ['0', '0', 'zero']].forEach(([k, l, c, al]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = l || k; if (c) x.className = c; if (al) x.setAttribute('aria-label', al); x.onclick = () => taper(k); z.append(x); });
    const clavier = e => { if (e.ctrlKey || e.metaKey) return; const k = e.key; if (/^\d$/.test(k)) taper(k); else if (k === ',' || k === '.') taper(','); else if (k === 'Backspace') taper('eff'); else if (k === 'Enter') { e.preventDefault(); taper('ok'); } else if (k === 'Escape') taper('non'); };
    const ranger = v => { removeEventListener('keydown', clavier); d.remove(); fini(v); };
    addEventListener('keydown', clavier); if (document.activeElement) document.activeElement.blur(); poste.scrollTop = 0; poste.append(d);
  }
  function ardoise(p) {
    if (poste.querySelector('.saisie')) return; finDemo(); P.choisi = null; const m = matiere(), [a, b] = p.parents;
    const fermer = () => { if (p.valeur === null) dire(`<p>Ce ${nom()} attend ${sien()} : touche-le pour l'écrire sur son ardoise.</p>`, aide()); };
    const finir = v => {
      Son.jouer('craie', .8); const avant = p.valeur; p.valeur = v; p.faux = p.refaire = false;
      // Une quantité changée : les plats faits avec elle sont à recalculer
      if (avant !== null && avant !== v) P.plats.forEach(x => { if (x !== p && C.chaine(x).includes(p) && x.valeur !== null) { x.valeur = null; x.refaire = true; } });
      apresEcriture(p);
    };
    pave({ rappel: [a, b].filter((x, i, l) => x && l.indexOf(x) === i).map(x => `${C.compte(P.cmd, x.n)}${NB}: ${C.quantite(x.valeur, m)}`).join('<br>'), devant: `${C.compte(P.cmd, p.n)}${NB}:`, unite: m.unite, fini: v => v === null ? fermer() : finir(v) });
    if (!P.essais.get(p)) dire(premiere() ? `<p>Voilà ton plat pour ${C.compte(P.cmd, p.n)}. Il y a <b>2 fois plus</b> de monstres : que devient la ${mot('masse', 'masse')} de ragoût ? Écris-la sur l'ardoise.</p>`
      : route() ? `<p>Voilà un ${C.objet(P.cmd, p.n, true)}. Que devient ${P.cmd.matiere === 'duree' ? 'la ' + mot('duree', 'durée') : m.quoi.replace('distance', mot(S.rang > 1 ? 'echelle' : 'distance', 'distance'))} ?</p>`
      : marche() ? `<p>Voilà un ${C.objet(P.cmd, p.n, true)}. Quel est son ${mot('prix', 'prix')} ?</p>`
      : `<p>Ce plat est pour <b>${C.compte(P.cmd, p.n)}</b>. ${m.unite === 'donuts' ? 'Combien de donuts' : (m.mot === 'masse' ? 'Quelle ' : 'Quel ') + mot(m.mot, m.mot) + ' ' + m.de} faut-il ?</p>`);
  }
  const sien = () => marche() ? 'son prix' : route() ? 'sa ' + matiere().mot : 'sa quantité';
  function apresEcriture(p) {
    // Un plat inutile, laissé sans quantité, ne bloque pas la suite
    const but = P.plats.find(x => x.n === P.cmd.table), vide = P.plats.find(x => x.refaire && (!but || C.chaine(but).includes(x))); cuisine(); carnet();
    if (vide) return dire(`<p>Tu as changé ${marche() ? 'un prix' : route() ? 'une ' + matiere().mot : 'une quantité'}. Le ${C.objet(P.cmd, vide.n, true)} est à recalculer : touche-le.</p>`);
    if (but && but.valeur === null) return dire(`<p>Ton ${C.objet(P.cmd, but.n, true)} attend encore ${sien()} : touche-le.</p>`);
    if (but) {
      dire(`<p>Ton ${C.objet(P.cmd, but.n, true)} est prêt. ${premiere() && !P.erreurs ? 'Personne ne l\'a vérifié : ce sont les monstres qui vont juger !' : route() ? `${{ parcours: 'Le client ira l\'attendre à', duree: 'La charrette roulera', reelle: 'La charrette parcourra', carte: 'Je planterai le drapeau de la maison à' }[P.cmd.matiere]} <b>${C.quantite(but.valeur, matiere())}</b>${P.cmd.matiere === 'carte' ? ' sur la carte' : ''}. On part ?` : marche() ? (S.rang || P.erreurs ? 'On paie ?' : 'Personne n\'a vérifié le prix : c\'est le marchand qui va compter !') : 'On sert ?'}</p>`, [[lieu().servir, () => servir(but), 'vert']]);
      if (premiere() && !P.montre) { P.montre = true; montrer(700, () => [poste.querySelectorAll('.plat')[P.plats.indexOf(but)], scene]); }
    } else dire(`<p>C'est noté. Il te faut un ${C.objet(P.cmd, P.cmd.table, true)} : que peux-tu faire avec tes ${nom()}s ?</p>`, aide());
  }

  // ───── Le service ─────
  async function servir(p) {
    if (P.occupe) return; finDemo(); P.choisi = null;
    if (p.n !== P.cmd.table) { Son.jouer('refus', .4); cuisine(); return dire(marche() || route() ? `<p>C'est un ${C.objet(P.cmd, p.n)}, mais il nous faut <b>${table()}</b>.</p>` : `<p>Ce plat est pour ${C.compte(P.cmd, p.n)}, mais ils sont <b>${P.cmd.table}</b> à table.</p>`, aide(), 3); }
    const f = C.premiereErreur(P.cmd, p); if (f && f.valeur === null) return ardoise(f);
    P.occupe = true; $('#actions').innerHTML = ''; dire(`<p>${lieu().annonce}</p>`, [], 2); Son.jouer(marche() ? 'pieces' : 'cloche', .8); cuisine();
    if (route()) return livrer(p, f);
    parts.innerHTML = ''; gens.forEach((g, i) => { g.el.classList.remove('gonfle', 'faim'); const e = document.createElement('img'); e.className = 'part'; e.src = `images/${lieu().part(P.cmd.matiere)}.webp`; e.alt = ''; e.dataset.i = i; e.style.animationDelay = i * 60 + 'ms'; parts.append(e); placerPart(e, g); });
    await attendre(700 + gens.length * 60); gens.forEach(g => geste(g, 'mange'));
    for (let i = 0; i < 4; i++) { Son.hasard('mange', 4, .5); await attendre(380); }
    parts.querySelectorAll('.part').forEach(e => { e.style.animation = 'none'; e.classList.add('vide'); }); await attendre(300);
    const vrai = C.vrai(P.cmd, p.n), bon = C.egal(p.valeur, vrai);
    if (bon && !f) return reussi(p);
    P.erreurs++; const essai = (P.essais.get(f) || 0) + 1; P.essais.set(f, essai); f.faux = true;
    let debut;
    if (bon) { gens.forEach(g => geste(g, 'attend')); debut = lieu().cache; }
    else if (p.valeur < vrai) {
      gens.forEach(g => { g.el.classList.add('faim'); geste(g, 'non'); }); Son.jouer('grogne1', .7); setTimeout(() => Son.jouer('grogne2', .6), 350); setTimeout(() => Son.jouer('grogne3', .6), 700);
      cri(gens[Math.floor(gens.length / 3)], lieu().criPeu); debut = lieu().peu;
    } else {
      gens.forEach(g => { g.el.classList.add('gonfle'); geste(g, 'attend'); }); Son.jouer('gonfle', .6); setTimeout(() => marche() ? Son.jouer('monnaie', .8) : Son.hasard('rot', 2, .7), 800);
      cri(gens[Math.floor(gens.length / 2)], lieu().criTrop); debut = lieu().trop;
    }
    await attendre(1300); P.occupe = false; cuisine();
    dire(`<p>${debut}</p><p>${lieu().gouter} ${C.objet(P.cmd, f.n, true)}. ${C.diagnostic(P.cmd, f, essai)}</p>`, [[lieu().corriger, () => ardoise(f)]], 3);
  }

  // La livraison : on voit la charrette s'arrêter trop tôt, au bon endroit, ou trop loin
  async function livrer(p, f) {
    const part = p.valeur / C.vrai(P.cmd, p.n), bon = C.egal(part, 1), rdv = P.cmd.matiere === 'parcours', m = matiere(), g = R.client;
    R.x = DEPART; R.c = CLIENT; R.el.querySelector('.compteur').hidden = true; g.el.classList.remove('faim'); placerRoute(); await attendre(700); await rouler(p, bon ? 1 : part);
    if (bon) { geste(g, 'mange'); for (let i = 0; i < 2; i++) { Son.hasard('mange', 4, .5); await attendre(380); } }
    if (bon && !f) return reussi(p);
    P.erreurs++; const essai = (P.essais.get(f) || 0) + 1; P.essais.set(f, essai); f.faux = true; let debut = lieu().cache;
    if (bon) geste(g, 'attend');
    else {
      g.el.classList.add('faim'); geste(g, 'non'); Son.jouer('grogne1', .7); setTimeout(() => Son.jouer('grogne2', .6), 350); const petite = part < 1;
      cri(R.x > .8 ? { ...g, x: g.x - g.t * .55 } : g, rdv === petite ? 'Hé ! Reviens !' : 'Et ma soupe ?');
      debut = (rdv ? (petite ? 'Le client est venu trop près : la charrette l\'a dépassé' : 'Le client est allé trop loin : la charrette s\'est arrêtée avant lui') : petite ? 'La charrette s\'arrête avant la maison' : 'La charrette a dépassé la maison') + `. <b>Ta ${m.mot} est trop ${petite ? 'petite' : 'grande'}</b>.`;
    }
    await attendre(1400); P.occupe = false; cuisine();
    dire(`<p>${debut}</p><p>${lieu().gouter} ${C.objet(P.cmd, f.n, true)}. ${C.diagnostic(P.cmd, f, essai)}</p>`, [[`Corriger cette ${m.mot}`, () => ardoise(f)]], 3);
  }

  async function reussi(p) {
    if (R) geste(R.livreur, 'danse');
    gens.forEach(g => geste(g, 'danse')); briller(); Son.jouer('juste', .7); for (let i = 0; i < 3; i++) setTimeout(() => Son.hasard('content', 3, .5), 200 + i * 350);
    P.servi = p; P.methode = C.methode(p); carnet(); if (marche()) Son.jouer('monnaie', .7); dire(`<p>${lieu().juste}</p>`, [], 2); await attendre(700); await lu();
    jeu.dataset.etat = 'redige'; await attendre(320); P.occupe = false;
    const h = C.alea(S.graine + S.rang * 17 + S.service * 91), feuille = n => t => `<p class="rappel-q">${question()}</p>${copie(n, t)}`;
    // Étape 2 : l'élève regarde ses calculs et nomme lui-même la méthode
    dire(premiere() ? '<p>Voici ta copie. Il manque l\'étape 2.</p><p>Regarde tes calculs : tu as multiplié le nombre de monstres et la masse par le même nombre. Quelle méthode de ta leçon as-tu utilisée ?</p>'
      : S.service === 1 && !S.rang ? '<p>Cette fois, tu as assemblé deux plats. Regarde tes calculs : quelle méthode as-tu utilisée ?</p>'
      : marche() && !S.rang ? '<p>Attention, la méthode a peut-être changé ! Regarde <b>tes</b> calculs, pas ceux d\'avant : laquelle as-tu utilisée ?</p>'
      : '<p>Regarde tes calculs : quelle méthode as-tu utilisée ?</p>', [], 2);
    const [choix] = await phraseATrous({ feuille: feuille(2), phrase: ['On utilise ', { g: 'm' }, '.'], etiquettes: C.etiquettesMethode(P.cmd, p, h) });
    const deux = C.methodes(p).length > 1; P.methode = choix.cle;
    P.etape = 3; apprendre('linearite', 'unite', 'coefficient', 'croix');
    // « 100 g, puis × » : la linéarité et le passage à l'unité sont justes tous les deux
    dire(`<p>Oui, c'est ${laMethode()}.${deux ? ` ${P.methode === 'unite' ? `Ton unité, c'est <b>${C.compte(P.cmd, p.parents[0].n)}</b>. « La linéarité » était juste aussi.` : `« Le passage à l'unité » était juste aussi, avec <b>${C.compte(P.cmd, p.parents[0].n)}</b> pour unité.`}</p><p>` : ''} Dernière étape : relis la question et tes calculs, puis complète la phrase réponse.</p>`, [], 2);
    await phraseATrous({ feuille: feuille(4), phrase: (([a, b, c]) => [a, { g: 'n' }, b, { g: 'q' }, c])(C.phrase4(P.cmd)), etiquettes: C.etiquettesPhrase(P.cmd, p.valeur, h) });
    P.etape = 4; bilan();
  }

  // ───── Service 5 : les commandes piégées ─────
  // P.quotients : ce que l'élève a écrit ; P.etape : 1 les grandeurs, 2 l'ordre des quotients, 3 la conclusion, 4 le calcul, 5 la méthode, 6 la réponse
  const frac = (a, b) => `<span class="frac"><i>${a}</i><i>${b}</i></span>`, ecritX = n => X.type(P.cmd).x.ecrit(n);
  const barre = i => { const [x, y] = P.cmd.s[i]; return frac(X.brutY(P.cmd, y), x); };
  async function arriverReserve() {
    if (P.cmd.piege !== 'taille') return installer(1);
    const m = P.cmd.s[2][1]; return installer(3, 'attend', 0, P.cmd.s.map(([x, y]) => [ecritX(x), y / m]));
  }
  async function commandePiegee(cmd) {
    P = { cmd, quotients: [null, null, null], plats: [], erreurs: 0, essais: new Map(), etape: 0, servi: null, choisi: null };
    delete jeu.dataset.effet; jeu.dataset.etat = 'jeu'; decor(); bandeau(); carnet(); finDemo(); poste.innerHTML = `<div class="papier">${texteCommande()}</div>`; $('#actions').innerHTML = ''; Son.jouer('cloche', .7);
    if (!S.rang) {
      enseigne(`<small>Service ${S.service + 1}</small>${C.SERVICES[S.service].nom}`);
      dire(`<p>Dernier service, dans ma <b>réserve</b>. Les clients passent commande… mais attention : parfois, les grandeurs ne sont <b>pas ${mot('proportionnelles', 'proportionnelles')}</b> !</p><p>À toi de repérer les pièges.</p>`);
      await attendre(400); await arriver(); await lireEnseigne();
    } else { dire(`<p>${['', 'Commande suivante. Piège, ou pas ? On ne le sait pas encore…', 'Encore un client. Méfie-toi…', 'La dernière commande de la soirée !'][S.rang]}</p>`); await arriver(); await lu(); }
    apprendre(...X.type(cmd).mots); const h = C.alea(S.graine + S.rang * 13 + 285), papier = p => `${texteCommande()}<p class="phrase">${p}</p>`;
    dire(S.rang ? `<p>Quelles sont les deux ${mot('grandeur', 'grandeurs')} de cette commande ?</p>` : `<p>C'est le même monstre, à trois âges. Quelles sont les deux ${mot('grandeur', 'grandeurs')} ?</p>`);
    await phraseATrous({ feuille: papier, phrase: ['Les deux grandeurs sont ', {}, ' et ', {}, '.'], etiquettes: X.etiquettesGrandeurs(cmd, h) });
    P.etape = 1; Son.jouer('juste', .4); carnet(); apprendre('quotient', 'egaux');
    if (!S.rang) {
      dire(`<p>S'il grandissait toujours à la même vitesse, les trois ${mot('quotient', 'quotients')} seraient égaux. On va vérifier !</p><p>On divise quoi par quoi ?</p>`);
      await phraseATrous({ feuille: papier, phrase: ['On calcule les quotients ', { g: 'y' }, ' ÷ ', { g: 'x' }, '.'], etiquettes: X.etiquettesOrdre(cmd, h) });
    }
    P.etape = 2; carnet(); comptoir();
    dire(S.rang ? `<p>On calcule les quotients <b>${X.nomQuotient(cmd)}</b>. Touche une ardoise pour écrire le sien.</p>` : '<p>On garde le <b>même ordre</b> pour les trois. Touche la première ardoise, et écris son quotient.</p>', aidePiege());
  }
  const aidePiege = () => P.indice ? [] : [['Un indice', () => { P.indice = 1; const [x, y] = P.cmd.s[0]; dire(`<p><b>Coup de pouce :</b> pour ${ecritX(x)}, pose la division de ${X.brutY(P.cmd, y)} par ${x}. Fais pareil pour les deux autres, puis compare les trois résultats.</p>`); }, 'violet']];

  // Les trois situations et les deux tampons
  function comptoir() {
    const c = P.cmd, plein = !P.quotients.includes(null), max = c.s[2][1];
    poste.innerHTML = `<div class="cuisine comptoir"><div class="papier a-servir" data-cible="papier"><p>${question()}</p></div><div class="tampons"></div><div class="plats"></div></div>`;
    const zt = poste.querySelector('.tampons'), zp = poste.querySelector('.plats'), papier = poste.querySelector('.a-servir');
    for (const oui of [true, false]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'outil tampon' + (plein ? ' pret' : ''); b.dataset.oui = oui ? 1 : 0;
      b.innerHTML = `<img src="images/tampon-${oui ? 'oui' : 'non'}.webp" alt="" draggable="false"><span>${oui ? 'Proportionnelles' : 'Pas proportionnelles'}</span>`;
      saisir(b, { cibles: () => [papier], portee: 60, avale: true, deposer: () => tamponner(oui), toucher: () => tamponner(oui) }); zt.append(b);
    }
    c.s.forEach(([x, y], i) => {
      const b = document.createElement('button'), q = P.quotients[i], t = X.type(c); b.type = 'button'; b.className = 'plat sit' + (P.fauxQ === i ? ' faux' : ''); b.setAttribute('aria-label', `${ecritX(x)}, ${X.ecritY(c, y)} : ${q === null ? 'quotient à calculer' : 'quotient ' + C.nombre(q)}`);
      // Le monstre a vraiment la taille mesurée
      b.innerHTML = `${t.image ? `<img src="images/${t.image}.webp" alt="" draggable="false">` : `<span class="toise"><i class="sprite" style="--t:calc(var(--toise,62px)*${(y / max).toFixed(2)});background-image:${gens[0] ? gens[0].i.style.backgroundImage.replace(/"/g, '') : ''}"></i></span>`}<span class="ard">${ecritX(x)}<b>${X.ecritY(c, y)}</b><em>${barre(i)} = ${q === null ? '?' : C.nombre(q)}</em></span>`;
      b.onclick = () => ecrireQuotient(i); zp.append(b);
    });
  }
  function ecrireQuotient(i) {
    if (P.occupe || poste.querySelector('.saisie')) return; finDemo(); const c = P.cmd, [x, y] = c.s[i];
    pave({ rappel: `${ecritX(x)}${NB}: ${X.ecritY(c, y)}`, devant: `${barre(i)} =`, fini: v => {
      if (v === null) return dire('<p>Il me faut les trois quotients avant de choisir un tampon.</p>', aidePiege());
      Son.jouer('craie', .8); P.quotients[i] = v; P.fauxQ = null; comptoir(); carnet(); const suite = P.quotients.indexOf(null);
      if (suite >= 0) { dire('<p>C\'est noté. Au suivant, toujours dans le même ordre !</p>'); return setTimeout(() => P && P.cmd === c && P.quotients[suite] === null && ecrireQuotient(suite), 550); }
      dire(S.rang ? `<p>Tes trois ${mot('egaux', 'quotients')} sont écrits. Quel <b>tampon</b> mérite cette commande ?</p>` : `<p>Compare tes trois quotients. S'ils sont ${mot('egaux', 'tous égaux')}, les grandeurs sont proportionnelles.</p><p>Quel <b>tampon</b> mérite cette commande ? Pose-le sur le papier.</p>`);
      if (!S.rang && !P.montre) { P.montre = true; montrer(900, () => [poste.querySelector('.tampon'), poste.querySelector('.a-servir')]); }
    } });
  }
  // Le tampon : la réserve réagit à ce que l'élève a décidé. Renvoie false si le tampon revient à sa place
  function tamponner(oui) {
    if (P.occupe) return false; finDemo(); const manque = P.quotients.indexOf(null);
    if (manque >= 0) { Son.jouer('refus', .4); dire('<p>Pas si vite ! Un tampon, ça se mérite : calcule d\'abord les trois quotients.</p>', aidePiege(), 3); return false; }
    P.occupe = true; $('#actions').innerHTML = ''; jugement(oui); return true;
  }
  async function jugement(oui) {
    const c = P.cmd, g = gens[gens.length - 1], bon = oui === c.prop, f = P.quotients.findIndex((q, i) => !C.egal(q, X.quotient(c.s[i])));
    await attendre(180); const m = document.createElement('b'); m.className = 'marque ' + (oui ? 'oui' : 'non'); m.textContent = oui ? 'Proportionnelles' : 'Pas proportionnelles'; poste.querySelector('.a-servir').append(m); Son.jouer('tampon', .9); dire('<p>Tampon posé ! Voyons ce que ça donne…</p>', [], 2); await attendre(1000);
    let debut; jeu.dataset.effet = ''; placer();
    if (bon) { geste(g, 'danse'); cri(g, oui ? 'Miam, merci !' : 'Bien vu !'); Son.hasard('content', 3, .5); debut = 'Bon tampon, mais il y a une erreur dans tes quotients.'; await attendre(1300); }
    else if (oui) {
      const r = X.rate(c); debut = r.texte;
      if (c.piege === 'taille') { gens.slice(0, -1).forEach(x => x.el.classList.add('dehors')); g.el.classList.add('geant'); g.el.style.left = scene.clientWidth / 2 + 'px'; Son.jouer('gonfle', .8); await attendre(1500); }
      else { if (c.piege === 'cuisson') g.el.classList.add('suie'); g.el.classList.add('faim'); Son.jouer('grogne1', .7); setTimeout(() => Son.jouer('grogne2', .6), 350); }
      geste(g, 'non'); cri(c.piege === 'taille' ? { x: scene.clientWidth / 2, y: 100, t: 10 } : g, r.cri); await attendre(1700);
    } else { g.el.classList.add('faim'); geste(g, 'non'); Son.jouer('grogne1', .7); cri(g, 'Pourquoi tu refuses ?'); debut = 'Tu as renvoyé ce client le ventre vide, et il ne comprend pas pourquoi.'; await attendre(1700); }
    delete jeu.dataset.effet; if (bon && f < 0) return redigerPiege();
    P.erreurs++; P.occupe = false; P.fauxQ = f < 0 ? null : f; comptoir();
    const calme = () => { gens.forEach(x => { x.el.classList.remove('faim', 'suie', 'geant', 'dehors'); geste(x, 'attend'); }); placer(); };
    if (f >= 0) { const e = (P.essais.get(f) || 0) + 1; P.essais.set(f, e); return dire(`<p>${debut}</p><p>Regarde le quotient pour <b>${ecritX(c.s[f][0])}</b>. ${X.diagnosticQuotient(c, f, P.quotients[f], e)}</p>`, [['Corriger ce quotient', () => { calme(); ecrireQuotient(f); }]], 3); }
    dire(`<p>${debut}</p><p>Tes calculs sont justes. Relis-les : <b>${P.quotients.map(C.nombre).join(NB + '; ')}</b>. Sont-ils <b>tous</b> égaux ?</p>`, [['Choisir un tampon', () => { calme(); dire('<p>Compare encore les trois quotients, puis pose le bon tampon sur le papier.</p>'); }]], 3);
  }
  async function redigerPiege() {
    const c = P.cmd, h = C.alea(S.graine + S.rang * 17 + 455), feuille = n => t => `<p class="rappel-q">${n === 5 && !c.prop ? X.recit(c) + ' ' : ''}${question()}</p>${copie(n, t)}`, poser = (n, phrase, etiquettes) => phraseATrous({ feuille: feuille(n), phrase, etiquettes });
    briller(); Son.jouer('juste', .7); dire(`<p>${c.prop ? 'Exact : aucun piège dans cette commande.' : 'Bien vu : c\'était une commande piégée !'}</p>`, [], 2); await attendre(700); await lu();
    jeu.dataset.etat = 'redige'; await attendre(320); P.occupe = false;
    dire('<p>Maintenant, il faut le <b>justifier</b>. Regarde tes quotients, puis complète la conclusion.</p>', [], 2);
    await poser(2, X.phraseConclusion(c), X.etiquettesConclusion(c, h)); P.etape = 3; carnet();
    if (c.prop) {
      const k = C.nombre(X.coefficient(c)); apprendre('coefficient');
      dire(`<p>C'est proportionnel, donc on peut calculer ! Tes trois quotients valent <b>${k}</b> : sers-toi de ce nombre. Quelle multiplication faut-il faire ?</p>`, [], 2);
      await poser(4, [`${ecritX(c.q)}${NB}: `, {}, ' × ', {}], X.etiquettesCalcul(c, h)); await dernierCalcul(c);
      P.etape = 4; carnet(); dire(`<p>Le client est servi ! Regarde ton calcul : tu as multiplié par <b>${k}</b>. Quelle méthode as-tu utilisée ?</p>`, [], 2);
      const [e] = await poser(3, ['On utilise ', { g: 'm' }, '.'], X.etiquettesMethode(c, h)); P.methode = e.cle; P.etape = 5; apprendre('unite'); carnet();
      dire(`<p>Oui, c'est ${laMethode()}. ${e.cle === 'unite' ? `Pour <b>${e.un}</b>, tu as trouvé ${X.ecritY(c, X.coefficient(c))}. « Le coefficient » était juste aussi.` : `« Le passage à l'unité » était juste aussi : ${X.ecritY(c, X.coefficient(c))}, c'est pour <b>${e.un}</b>.`}</p><p>Dernière étape : la phrase réponse.</p>`, [], 2);
    } else dire(`<p>Pas ${mot('proportionnelles', 'proportionnelles')} : ici, multiplier par un quotient ne marche pas. Relis la commande, en haut : que peut-on répondre au client ?</p>`, [], 2);
    await poser(5, X.trousReponse(c), X.etiquettesReponse(c, h)); P.etape = 6; P.servi = true; if (!c.prop) geste(gens[gens.length - 1], 'danse'); bilan();
  }
  // Le résultat de la multiplication, vérifié par le client
  function dernierCalcul(c) {
    let essai = 0; const g = gens[0], juste = X.naif(c), t = X.type(c);
    return new Promise(fini => {
      const demander = () => pave({ rappel: `${ecritX(c.q)}${NB}: ?`, devant: `${c.q} × ${C.nombre(X.coefficient(c))} =`, unite: X.ecritY(c, 2).split(NB)[1], fini: v => {
        if (v === null) return dire('<p>Le client attend sa réponse.</p>', [['Écrire le résultat', demander]]);
        Son.jouer('craie', .8); g.el.classList.remove('faim');
        if (C.egal(v, juste)) { geste(g, 'danse'); cri(g, 'Le compte est bon !'); Son.hasard('content', 3, .5); return setTimeout(fini, 1200); }
        P.erreurs++; essai++; g.el.classList.add('faim'); geste(g, 'non'); Son.jouer('grogne1', .6); cri(g, 'Tu es sûr ?'); dire(`<p>${maj(t.sujet)} n'est pas bon${t.accord.endsWith('le') ? 'ne' : ''}. ${X.diagnosticCalcul(c, v, essai)}</p>`, [['Corriger', demander]], 3);
      } });
      dire('<p>Pose ta multiplication, puis écris le résultat.</p>'); demander();
    });
  }
  const maj = t => t[0].toUpperCase() + t.slice(1);
  // La copie du service 5 : l'étape 1, la vérification par les quotients, puis la suite quand c'est proportionnel
  function copiePiege(n, trou) {
    const e = P.etape, c = P.cmd, vide = '<span class="vide">…</span>', ecrits = c.s.map((_, i) => P.quotients[i] === null ? '' : `<span class="q">${barre(i)} = ${C.nombre(P.quotients[i])}</span>`).join('');
    // Sur ordinateur, la feuille ne montre que les blocs « e3 » : ceux qui servent à compléter l'étape en cours (le carnet montre tout)
    const bloc = (k, titre, texte, cle = 'p' + k) => `<div class="etape ${cle}${n === k ? ' encours' : ''}"><span class="et">${titre}</span>${n === k ? trou : texte || vide}</div>`;
    const quotients = `<div class="etape ${n === 5 ? 'pq' : 'e3'}"><span class="et">SONT-ELLES PROPORTIONNELLES ?</span>${e >= 2 ? `On calcule les quotients ${X.nomQuotient(c)}${NB}:<br>${ecrits || vide}` : vide}</div>`;
    let l = bloc(1, 'ÉTAPE 1', e >= 1 && X.etape1(c)) + quotients; if (e >= 3 || n === 2) l += bloc(2, 'CONCLUSION', e >= 3 && X.conclusion(c), n === 5 && !c.prop ? 'e3' : 'p2');
    if (e < 3) return `<div class="copie piege">${l}</div>`;
    if (c.prop) { if (n === 3 || e >= 5) l += bloc(3, 'ÉTAPE 2', `On utilise ${laMethode()}.`); if (n === 4 || e >= 4) l += bloc(4, 'ÉTAPE 3', X.lignesCalcul(c, X.naif(c), e >= 5 && P.methode).join('<br>'), 'e3'); }
    if (n === 5 || e >= 6) l += bloc(5, c.prop ? 'ÉTAPE 4' : 'RÉPONSE', X.phraseReponse(c));
    return `<div class="copie piege">${l}</div>`;
  }

  // ───── Le carnet ─────
  // Pendant la cuisine, le carnet se remplit avec ce que l'élève a écrit sur ses ardoises
  const enCours = () => P.plats.some(p => !p.connu && p.valeur !== null) ? P.plats.filter(p => p.valeur !== null && p.parents.every(x => x.valeur !== null)).map(p => C.ligne(P.cmd, p)) : [];
  // copie(4, phrase) : l'étape 4 est en train d'être complétée, avec sa phrase à trous
  const laMethode = () => P.methode === 'unite' ? `le ${mot('unite', 'passage à l\'unité')}` : P.methode === 'coefficient' ? `le ${mot('coefficient', 'coefficient de proportionnalité')}` : `la ${mot('linearite', 'linéarité')}`;
  function copie(n, trou) {
    if (piege()) return copiePiege(n, trou);
    const e = P.etape, vide = '<span class="vide">…</span>', calculs = P.servi ? C.lignesCalcul(P.cmd, P.servi, e >= 3 && P.methode) : enCours();
    const texte = [e >= 1 && C.etape1(P.cmd), e >= 3 && `On utilise ${laMethode()}.`, calculs.length && calculs.join('<br>'), e >= 4 && C.etape4(P.cmd, P.servi.valeur)];
    return `<div class="copie">${texte.map((t, i) => `<div class="etape e${i + 1}${n === i + 1 ? ' encours' : ''}"><span class="et">ÉTAPE ${i + 1}</span>${n === i + 1 ? trou : t || vide}</div>`).join('')}</div>`;
  }
  function carnet() {
    $('#carnet').innerHTML = `<h2>Mon carnet</h2>${P ? `<h3>${piege() ? X.titre(P.cmd) : route() ? matiere().titre(table()) : `${marche() ? 'Acheter' : 'Table de'} ${table()}${marche() ? ' ' + matiere().de : ''}`}</h3>${copie()}` : '<p>Tes calculs s\'écriront ici, comme dans ton cahier.</p>'}
      ${S.mots.length ? `<h3>Les mots du chef</h3><dl>${S.mots.map(k => `<dt>${MOTS[k][0]}</dt><dd>${MOTS[k][1]}</dd>`).join('')}</dl>` : ''}<button type="button" class="btn fermer">Retour en cuisine</button>`;
    $('#carnet .fermer').onclick = () => $('#carnet').classList.remove('ouvert');
  }
  $('#btnCarnet').onclick = () => { carnet(); $('#carnet').classList.add('ouvert'); Son.jouer('page', .5); finDemo(); };

  function bilan() {
    const n = Math.max(1, 3 - P.erreurs), i = C.SERVICES.slice(0, S.service).reduce((s, x) => s + x.commandes.length, 0) + S.rang, s = C.SERVICES[S.service];
    S.etoiles[i] = Math.max(S.etoiles[i] || 0, n); const dernier = S.rang === s.commandes.length - 1, fin = dernier && S.service === C.SERVICES.length - 1;
    poste.innerHTML = `<div class="papier bilan"><div class="gagne" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(k => `<i class="${k <= n ? 'oui' : ''}" style="animation-delay:${k * .22}s">★</i>`).join('')}</div><p class="note">${piege() ? X.phraseReponse(P.cmd) : C.etape4(P.cmd, P.servi.valeur)}</p>${copie()}</div>`;
    poste.scrollTop = 0; for (let k = 1; k <= n; k++) setTimeout(() => Son.jouer('etoile', .7), k * 220);
    const regle = piege() ? `<p>${X.morale(P.cmd)}</p>${fin ? '<p>C\'était la dernière commande. Tu ne te laisses plus piéger !</p>' : ''}`
      : !S.service && !S.rang ? `<p>Tu as doublé les monstres <b>et</b> la masse : c'est la ${mot('linearite', 'linéarité')}. Si on multiplie ou divise l'une, l'autre l'est aussi, par le même nombre.</p>`
      : route() ? `<p>${['Pas besoin de formule : il suffit de partager et de multiplier les deux grandeurs par le même nombre.', 'Que l\'on cherche la distance ou la durée, la méthode est la même. Ce qui compte, c\'est de savoir laquelle on connaît.', 'Une carte, c\'est de la proportionnalité : chaque centimètre représente toujours la même distance réelle.', 'De la carte à la réalité, ou de la réalité à la carte : tu sais faire les deux !'][S.rang]}</p>`
      : marche() ? `<p>${!S.rang && P.methode === 'unite' ? `Une fois le prix de <b>1 kg</b> trouvé, tu peux acheter n'importe quelle masse : c'est toute la force du ${mot('unite', 'passage à l\'unité')}.`
        : P.methode === 'unite' ? `Tu es passé par <b>${C.compte(P.cmd, P.servi.parents[0].n)}</b>. Avec la ${mot('linearite', 'linéarité')}, on trouve exactement le même prix : essaie, la prochaine fois !`
          : S.rang === 3 && C.methodes(P.servi).length > 1 ? 'Le prix de 1 g n\'aurait pas été pratique. Tu as choisi un lot qui rend les calculs faciles : c\'est ça, bien choisir sa méthode.' : `Tu as trouvé un lien entre les lots. Avec le ${mot('unite', 'passage à l\'unité')}, on trouve exactement le même prix.`}</p>`
      : S.service && !S.rang ? `<p>On peut aussi <b>additionner</b> deux situations connues : c'est encore la ${mot('linearite', 'linéarité')}.</p>`
        : S.service && S.rang === 1 ? `<p>Retirer marche aussi : on <b>soustrait</b> les monstres et ce qu'ils mangent.</p>`
          : `<p>${n === 3 ? 'Service parfait !' : 'Bien rattrapé !'} C'est ce que tu écris dans ton cahier, avec les quatre étapes.</p>`;
    // La partie reprendra à la table suivante
    if (dernier) { S.service++; S.rang = 0; } else S.rang++;
    if (fin) { S.service = C.SERVICES.length; } garder();
    $('#etoiles').textContent = '★ ' + S.etoiles.reduce((a, b) => a + (b || 0), 0) + ' / ' + TOTAL * 3; carnet();
    dire(regle, [[fin ? 'Fin des services' : dernier ? 'Service suivant' : lieu().suivante, async () => { $('#actions').innerHTML = ''; await partir(); fin ? cloture() : commande(); }]], 2);
  }

  // ───── Début et fin ─────
  function accueil() {
    P = null; jeu.dataset.etat = 'accueil'; decor(); carnet(); bandeau(); const repris = S.service || S.rang;
    if (S.service >= C.SERVICES.length) return cloture();
    enseigne('La cantine <br>des monstres'); installer(large() ? 7 : 5, 'danse', 3);
    poste.innerHTML = `<div class="papier accueil"><p class="commande">Ce soir, tu es en cuisine. Le chef connaît ses recettes pour <b>quelques monstres</b>… mais les tables n'ont jamais la bonne taille.</p><button type="button" class="btn vert" id="go">${repris ? 'Reprendre le service' : 'Ouvrir la cantine'}</button></div>`;
    $('#go').onclick = async () => { Son.jouer('tape', .5); $('#go').disabled = true; enseigne(''); await partir(); commande(); };
    dire(repris ? '<p>Te revoilà ! J\'ai gardé tes étoiles au frais.</p>' : '<p>Pas assez à manger ? Ils grognent. Trop ? Ils gonflent. Il faut servir <b>juste</b>.</p>');
  }
  function cloture() {
    P = null; jeu.dataset.etat = 'accueil'; decor(); bandeau(); carnet(); const t = S.etoiles.reduce((a, b) => a + (b || 0), 0);
    enseigne('La cuisine ferme'); installer(large() ? 7 : 5, 'danse', 8);
    poste.innerHTML = `<div class="papier accueil"><h2>${t} étoiles sur ${TOTAL * 3}</h2><p class="commande">Tu sais nourrir une table, faire le marché, livrer à la bonne adresse, choisir ta méthode et repérer une commande piégée. Une nouvelle soirée, ce sont d'autres tables et d'autres nombres.</p><button type="button" class="btn vert" id="go">Nouvelle soirée</button></div>`;
    $('#go').onclick = async () => { $('#go').disabled = true; Object.assign(S, { service: 0, rang: 0, etoiles: [], graine: 1 + Math.floor(Math.random() * 1e6) }); garder(); enseigne(''); await partir(); commande(); };
    dire('<p>Cinq services dans la même soirée… Je t\'engage ! Reviens quand tu veux : les tables et les pièges changent à chaque fois.</p>', [], 2);
  }

  // La maison ramène au chapitre d'où vient l'élève (l'accueil du site le note) : 4e par défaut, 3e sinon
  try { if (sessionStorage.getItem('mathenlarge_chap_courant') === '3eme:Proportionnalité') $('#retour').href = $('#retour').href.replace('4eme', '3eme'); } catch { /* réglages du navigateur */ }
  boutonSon(); accueil();
  window.__cantine = { etat: () => S, partie: () => P };   // pour les essais automatiques
})();
