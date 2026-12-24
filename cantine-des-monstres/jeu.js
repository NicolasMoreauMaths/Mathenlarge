// ============================================
//   La cantine des monstres : l'affichage et le déroulement.
//   Les commandes, les calculs et les phrases du carnet sont dans commandes.js.
//   Déroulement d'une commande :
//   arrivée → les deux grandeurs → la cuisine → le service (→ on corrige) → la méthode → la phrase → le bilan
// ============================================
(() => {
  'use strict';
  const C = window.Commandes, $ = s => document.querySelector(s), NB = C.NB;
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const jeu = $('#jeu'), scene = $('#scene'), rangs = $('#rangs'), parts = $('#parts'), poste = $('#poste');
  const CLE = 'cantine-des-monstres-1';
  const PEUPLE = ['yeti', 'cactus', 'cyclops', 'ghost', 'greendemon', 'demon', 'alien', 'tree'];
  const GESTES = { attend: [0, 2.5], mange: [1, .67], non: [2, .55], danse: [3, .83], marche: [4, .54] };
  const TOTAL = C.SERVICES.reduce((s, x) => s + x.commandes.length, 0);

  // ───── Partie gardée sur l'appareil ─────
  let S = { service: 0, rang: 0, graine: 1 + Math.floor(Math.random() * 1e6), etoiles: [], mots: [], son: true };
  try { Object.assign(S, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
  let P = null;   // la commande en cours

  // ───── Sons ─────
  const Son = (() => {
    let ctx = null, sortie = null; const lus = {};
    const charger = n => lus[n] = lus[n] || fetch('sons/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => null);
    async function jouer(n, v = .6, boucle = false) {
      if (!ctx) return; const b = await charger(n); if (!b) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = boucle; g.gain.value = v; s.connect(g).connect(sortie); s.start();
    }
    const volume = () => { if (sortie) sortie.gain.value = S.son ? 1 : 0; };
    addEventListener('pointerdown', () => {
      if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ctx = new A(); sortie = ctx.createGain(); sortie.connect(ctx.destination); volume(); jouer('musique', .13, true);
    });
    document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
    return { jouer: (n, v) => jouer(n, v), hasard: (n, k, v) => jouer(n + (1 + Math.floor(Math.random() * k)), v), volume };
  })();
  function boutonSon() { $('#btnSon').setAttribute('aria-pressed', S.son); $('#btnSon').setAttribute('aria-label', S.son ? 'Couper le son' : 'Remettre le son'); Son.volume(); }
  $('#btnSon').onclick = () => { S.son = !S.son; boutonSon(); garder(); };

  // ───── Mots expliqués ─────
  const MOTS = {
    grandeur: ['Une grandeur', 'Une grandeur se mesure ou se compte : une masse, un prix, une durée… Ici, par exemple : le nombre de monstres.'],
    proportionnelles: ['Grandeurs proportionnelles', 'On passe de l\'une à l\'autre en multipliant toujours par le même nombre. Ici, chaque monstre mange la même quantité : deux fois plus de monstres, deux fois plus à manger.'],
    linearite: ['La linéarité', 'Si on multiplie (ou divise) l\'une des grandeurs par un nombre, l\'autre l\'est aussi par le même nombre. On peut aussi additionner (ou soustraire) les valeurs de deux situations connues.'],
    unite: ['Le passage à l\'unité', 'On cherche d\'abord la quantité pour 1 (1 monstre, 1 kg, 1 litre…). Ensuite, on la multiplie.'],
    coefficient: ['Le coefficient de proportionnalité', 'C\'est le nombre qui fait passer d\'une grandeur à l\'autre. On le calcule, puis on multiplie par lui.'],
    croix: ['Le produit en croix', 'On range les valeurs dans un tableau. On multiplie en diagonale, puis on divise par la valeur restante.'],
    masse: ['Une masse', 'Elle dit combien pèse quelque chose. On la mesure en grammes (g) ou en kilogrammes (kg).'],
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

  // ───── La salle ─────
  let gens = [];
  const large = () => matchMedia('(min-width:900px) and (min-height:480px)').matches;
  function mesurer() {
    const L = scene.clientWidth, H = scene.clientHeight, [il, ih, t] = large() ? [2000, 760, .838] : [1200, 930, .825], k = Math.max(L / il, H / ih);
    return { L, H, bord: H - (1 - t) * ih * k, k };
  }
  function geste(g, nom) { const [l, d] = GESTES[nom]; g.i.style.setProperty('--l', l); g.i.style.setProperty('--d', d + 's'); g.i.style.setProperty('--r', -(Math.random() * d).toFixed(2) + 's'); }
  function placer() {
    const { L, bord } = mesurer(), n = gens.length; if (!n) return;
    const parRang = large() ? 7 : 5, devant = n <= parRang ? n : Math.ceil(n / 2), haut = Math.max(bord - (large() ? 54 : 48), Math.min(bord * .86, 108));
    const t = Math.min(haut * (n > devant ? .74 : .92), (L - 16) / (devant + .1) * 1.12, large() ? 210 : 150);
    gens.forEach((g, i) => {
      const d = i < devant, m = d ? devant : n - devant, r = d ? i : i - devant, dec = n === 2 * devant ? (d ? -.25 : .25) : 0, pas = Math.min(t * .98, (L - 10) / (devant + (dec ? .5 : 0)));
      g.x = L / 2 + (r - (m - 1) / 2 + dec) * pas; g.y = bord + t * .07 - (d ? 0 : t * .46); g.t = d ? t : t * .92; g.devant = d;
      const s = g.el.style; s.setProperty('--t', g.t + 'px'); s.left = g.x + 'px'; s.top = g.y - g.t + 'px'; s.zIndex = d ? 2 : 1;
    });
    parts.querySelectorAll('.part').forEach(p => placerPart(p, gens[p.dataset.i]));
  }
  function placerPart(p, g) { if (!g) return; const { bord, k } = mesurer(), w = g.t * .5; p.style.width = w + 'px'; p.style.left = g.x + 'px'; p.style.top = (g.devant ? bord + (large() ? 26 : 30) * k : g.y - g.t * .16) + 'px'; p.style.zIndex = g.devant ? 2 : 1; }
  function vider() { rangs.innerHTML = parts.innerHTML = ''; scene.querySelectorAll('.cri,.brille').forEach(e => e.remove()); gens = []; }
  async function installer(n, nom = 'attend', decale = 0) {
    vider(); const h = C.alea(S.graine + S.service * 50 + S.rang * 9 + decale), ordre = C.melanger(PEUPLE, h);
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div'); el.className = 'monstre dehors'; el.innerHTML = '<div class="corps"><i class="sprite"></i></div>';
      const g = { el, i: el.querySelector('i') }; g.i.style.backgroundImage = `url(images/monstre-${ordre[i % 8]}.webp)`; rangs.append(el); gens.push(g);
    }
    placer(); const L = scene.clientWidth;
    gens.forEach(g => { g.el.style.setProperty('--dep', (g.x < L / 2 ? -1 : 1) * (L * .62) + 'px'); g.el.style.setProperty('--duree', (.8 + Math.random() * .7) + 's'); geste(g, 'marche'); });
    void rangs.offsetWidth; gens.forEach(g => g.el.classList.remove('dehors'));
    await attendre(1300); gens.forEach(g => geste(g, nom));
  }
  async function partir() { const L = scene.clientWidth; gens.forEach(g => { g.el.style.setProperty('--dep', (g.x < L / 2 ? -1 : 1) * (L * .65) + 'px'); g.el.classList.remove('gonfle', 'faim'); geste(g, 'marche'); g.el.classList.add('dehors'); }); parts.innerHTML = ''; await attendre(900); }
  function cri(g, t) { const e = document.createElement('div'); e.className = 'cri'; e.textContent = t; const m = 74; e.style.left = Math.max(m, Math.min(scene.clientWidth - m, g.x)) + 'px'; e.style.top = Math.max(70, g.y - g.t * .86) + 'px'; scene.append(e); setTimeout(() => e.remove(), 2600); }
  function briller() { const { L, bord } = mesurer(); for (let i = 0; i < 26; i++) { const e = document.createElement('i'); e.className = 'brille'; e.style.left = Math.random() * L + 'px'; e.style.top = bord - Math.random() * bord * .5 + 'px'; e.style.setProperty('--x', (Math.random() * 90 - 45) + 'px'); e.style.setProperty('--y', -40 - Math.random() * 90 + 'px'); e.style.animationDelay = Math.random() * .6 + 's'; scene.append(e); setTimeout(() => e.remove(), 2200); } }
  function enseigne(html) { const e = $('#enseigne'); e.hidden = !html; if (html) { e.innerHTML = html; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; } }
  window.ResizeObserver ? new ResizeObserver(placer).observe(scene) : addEventListener('resize', placer);

  // ───── Glisser ou toucher ─────
  // Un élément « prenable » se glisse sur une cible, ou se touche. saisir(el, { cibles, deposer, toucher })
  function saisir(el, { cibles, deposer, toucher }) {
    let vientDeGlisser = 0;
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      const x0 = e.clientX, y0 = e.clientY; let f = null, vu = null, r;
      const cible = (x, y) => { const s = cibles(); return document.elementsFromPoint(x, y).map(n => n.closest(s)).find(n => n && n !== el) || null; };
      const bouge = v => {
        if (v.pointerId !== e.pointerId) return;
        if (!f) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 7) return; r = el.getBoundingClientRect(); f = el.cloneNode(true); f.classList.add('fantome'); f.classList.remove('neuf', 'choisi'); f.style.width = r.width + 'px'; f.style.height = r.height + 'px'; document.body.append(f); el.style.opacity = .35; Son.jouer('prendre', .4); finDemo(); }
        f.style.left = r.left + v.clientX - x0 + 'px'; f.style.top = r.top + v.clientY - y0 + 'px';
        const c = cible(v.clientX, v.clientY); if (c !== vu) { if (vu) vu.classList.remove('cible'); if (c) c.classList.add('cible'); vu = c; }
      };
      const fin = v => {
        if (v.pointerId !== e.pointerId) return;
        removeEventListener('pointermove', bouge); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin);
        if (!f) return; vientDeGlisser = Date.now(); el.style.opacity = ''; f.remove(); if (vu) vu.classList.remove('cible');
        if (vu && v.type === 'pointerup') deposer(vu);
      };
      addEventListener('pointermove', bouge); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    });
    el.addEventListener('click', e => { if (Date.now() - vientDeGlisser < 250) return; toucher(); });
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
      const zone = poste.querySelector('.etiquettes'), trous = [...poste.querySelectorAll('.trou')]; let vise = null;
      // La case à remplir reste visible, même quand la bulle du chef change de taille
      const papier = poste.querySelector('.papier'), cadrer = () => { const bas = (papier.querySelector('.encours') || trous[trous.length - 1]).getBoundingClientRect().bottom - papier.getBoundingClientRect().bottom; if (bas > -8) papier.scrollTop += bas + 10; };
      const libre = () => vise && !vise.classList.contains('plein') ? vise : trous.find(t => !t.classList.contains('plein'));
      cadrer(); if (window.ResizeObserver) { const o = new ResizeObserver(() => papier.isConnected ? cadrer() : o.disconnect()); o.observe(papier); }
      trous.forEach(t => t.onclick = () => { if (t.classList.contains('plein')) return; trous.forEach(x => x.classList.remove('vise')); vise = t; t.classList.add('vise'); });
      etiquettes.forEach(e => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'etiquette'; b.textContent = e.t; zone.append(b);
        const poser = t => {
          if (!t || t.classList.contains('plein')) return; finDemo();
          const mauvaisTrou = t.dataset.g && t.dataset.g !== e.g;
          if (mauvaisTrou || !e.ok) { Son.jouer('refus', .4); b.classList.remove('secoue'); void b.offsetWidth; b.classList.add('secoue'); if (e.mot) apprendre(e.mot); dire(`<p>${mauvaisTrou ? (t.dataset.g === 'n' ? 'À cet endroit, on attend un nombre de monstres.' : 'À cet endroit, on attend ce qu\'il faut leur servir.') : e.p}</p>`, [], 3); return; }
          t.textContent = e.t; t.classList.add('plein'); t.classList.remove('vise'); vise = null; b.classList.add('usee'); b.disabled = true; Son.jouer('craie', .6);
          if (!libre()) { trous.forEach(x => x.disabled = true); setTimeout(fini, 650); }
        };
        saisir(b, { cibles: () => '.trou:not(.plein)', deposer: poser, toucher: () => poser(libre()) });
      });
      if (exemple) montrer(600, () => [[...zone.children].find((_, i) => etiquettes[i].ok), trous[0]]);
    });
  }

  // ───── Une commande ─────
  const matiere = () => C.MATIERES[P.cmd.matiere];
  const premiere = () => !S.service && !S.rang;
  function bandeau() {
    $('#ou').innerHTML = P ? `<span>Service ${S.service + 1} · </span>Table ${S.rang + 1} sur ${C.SERVICES[S.service].commandes.length}` : '';
    $('#etoiles').textContent = '★ ' + S.etoiles.reduce((a, b) => a + (b || 0), 0) + ' / ' + TOTAL * 3;
  }
  const texteCommande = () => {
    const c = P.cmd, m = matiere(), l = c.connus.map(n => `<b>${C.monstres(n)}</b>, il faut <b>${C.quantite(C.vrai(c, n), m)}</b>${m.de ? ' ' + m.de : ''}`);
    return `<div class="commande"><h2>Une table de ${C.monstres(c.table)}</h2><p>${l.length > 1 ? 'Recettes connues' : 'Recette connue'} : pour ${l.join(' ; pour ')}.</p></div>`;
  };

  const question = () => { const m = matiere(); return `À servir : <b>${C.monstres(P.cmd.table)}</b>. ${m.unite === 'donuts' ? 'Combien de donuts ?' : (m.mot === 'masse' ? 'Quelle masse ' : 'Quel volume ') + m.de + ' ?'}`; };

  async function commande() {
    const cmd = C.tirer(S.service, S.rang, S.graine);
    P = { cmd, plats: cmd.connus.map(n => C.connu(cmd, n)), choisi: null, cuve: null, erreurs: 0, essais: new Map(), indice: 0, servi: null, etape: 0, montre: false };
    jeu.dataset.etat = 'jeu'; bandeau(); carnet(); finDemo();
    poste.innerHTML = `<div class="papier">${texteCommande()}</div>`; $('#actions').innerHTML = '';
    if (S.rang === 0) {
      enseigne(`<small>Service ${S.service + 1}</small>${C.SERVICES[S.service].nom}`); Son.jouer('cloche', .7);
      dire(premiere() ? '<p>Bienvenue ! Moi, c\'est le <b>chef Carcasse</b>. Je connais mes recettes par cœur… mais jamais pour le bon nombre de monstres. Tu vas m\'aider.</p>'
        : '<p>Deuxième service ! Tu as deux nouveaux ustensiles : le saladier pour <b>assembler</b> deux plats, l\'assiette pour <b>retirer</b> une part.</p>');
      await attendre(400); await installer(cmd.table); await attendre(premiere() ? 2600 : 2200); enseigne('');
    } else { Son.jouer('cloche', .7); dire(`<p>Une nouvelle table arrive : <b>${C.monstres(cmd.table)}</b> !</p>`); await installer(cmd.table); }
    grandeurs();
  }

  async function grandeurs() {
    const m = matiere(); apprendre('grandeur', m.mot);
    dire(premiere() ? `<p>Avant de cuisiner : quelles sont les deux ${mot('grandeur', 'grandeurs')} ? Glisse les deux bonnes étiquettes dans la phrase, ou touche-les.</p>`
      : `<p>Quelles sont les deux ${mot('grandeur', 'grandeurs')} de cette commande ?</p>`);
    const h = C.alea(S.graine + S.rang * 13 + S.service * 57);
    await phraseATrous({ feuille: p => `${texteCommande()}<p class="phrase">${p}</p>`, phrase: ['Les deux grandeurs proportionnelles sont ', {}, ' et ', {}, '.'], etiquettes: C.etiquettesGrandeurs(P.cmd, h), exemple: premiere() });
    P.etape = 1; apprendre('proportionnelles'); Son.jouer('juste', .4); cuisine(); carnet();
    if (premiere()) {
      dire(`<p>Exact ! Elles sont ${mot('proportionnelles', 'proportionnelles')} : ici, chaque monstre mange la même quantité.</p><p>À toi de cuisiner : glisse la recette pour ${C.monstres(4)} dans la <b>grande marmite</b>. Elle double les plats !</p>`);
      montrer(500, () => [poste.querySelector('.plat'), poste.querySelector('.outil')]);
    } else if (S.service === 1 && !S.rang) dire('<p>Mets un plat dans le <b>saladier</b>, puis un deuxième : ils n\'en feront plus qu\'un. Et rassure-toi : dans ma cuisine, un plat utilisé ne disparaît jamais.</p>', aide());
    else dire(`<p>Prépare un plat pour <b>${C.monstres(P.cmd.table)}</b>. Tu peux réutiliser un même plat autant de fois que tu veux.</p>`, aide());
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
      b.setAttribute('aria-label', `${o.nom} : ${o.verbe}`); b.innerHTML = `<img src="images/outil-${imageOutil[o.op]}.webp" alt="" draggable="false"><span>${o.verbe}</span><em>${o.signe}</em>`;
      if (P.cuve && P.cuve.o === o) b.insertAdjacentHTML('beforeend', `<i class="dedans">${C.monstres(P.cuve.plat.n)}</i>`);
      b.onclick = () => {
        if (P.choisi) return dansOutil(P.choisi, b);
        if (P.cuve && P.cuve.o === o) { P.cuve = null; cuisine(); return dire('<p>C\'est vidé. Recommence quand tu veux.</p>', aide()); }
        dire(`<p>${o.op === 'x' ? `La grande marmite multiplie un plat par ${o.k}.` : o.op === '/' ? `La planche partage un plat en ${o.k} parts égales : tu en gardes une.` : o.op === '+' ? 'Le saladier réunit deux plats en un seul.' : 'L\'assiette retire le plus petit plat du plus grand.'} Touche d'abord un plat, puis cet ustensile.</p>`, aide());
      };
      zo.append(b);
    });
    const max = Math.max(...P.plats.map(p => p.n), c.table);
    P.plats.forEach(p => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'plat' + (p === neuf ? ' neuf' : '') + (p.faux ? ' faux' : '') + (p === P.choisi ? ' choisi' : '');
      b.style.setProperty('--e', (.66 + .42 * Math.sqrt(p.n / max)).toFixed(2)); b.setAttribute('aria-label', `Plat pour ${C.monstres(p.n)} : ${p.valeur === null ? 'à calculer' : C.quantite(p.valeur, m)}`);
      b.innerHTML = `<img src="images/plat-${c.matiere}.webp" alt="" draggable="false"><span class="ard">${C.monstres(p.n)}<b>${p.valeur === null ? '?' + NB + m.unite : C.quantite(p.valeur, m)}</b></span>`;
      const bloc = document.createElement('div'); bloc.className = 'bloc'; bloc.append(b);
      if (!p.connu && p.valeur !== null) { const s = document.createElement('button'); s.type = 'button'; s.className = 'crayon'; s.setAttribute('aria-label', `Changer la quantité pour ${C.monstres(p.n)}`); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="m4 20 1-5L16 4l4 4L9 19z"/></svg>'; s.onclick = () => ardoise(p); bloc.append(s); }
      saisir(b, { cibles: () => '[data-cible]', deposer: z => { if (p.valeur === null) return ardoise(p); z.dataset.cible === 'table' ? servir(p) : dansOutil(p, z); }, toucher: () => {
        finDemo(); if (p.valeur === null) return ardoise(p);
        P.choisi = P.choisi === p ? null : p; Son.jouer('prendre', .4);
        poste.querySelectorAll('.plat').forEach(x => x.classList.toggle('choisi', x === b && !!P.choisi)); poste.querySelectorAll('.outil').forEach(x => x.classList.toggle('pret', !!P.choisi));
      } });
      zp.append(bloc);
      if (p.faux) setTimeout(() => bloc.scrollIntoView({ block: 'end' }), 60);
    });
  }
  const REFUS = {
    moitie: (p, o) => `<p>Partager ${C.monstres(p.n)} en ${o.k} ? On ne va quand même pas découper un monstre ! Choisis un autre plat.</p>`,
    vide: () => '<p>Si tu retires tout, il ne reste rien à manger. Choisis deux plats différents.</p>',
    grand: () => '<p>Holà ! Un plat pour plus de 24 monstres, ça ne rentre pas dans ma cuisine.</p>',
    deja: (p, o, n) => `<p>Tu as déjà un plat pour ${C.monstres(n)}. Sers-toi de lui !</p>`
  };
  async function dansOutil(p, b) {
    if (P.occupe) return; finDemo(); const o = P.cmd.outils[b.dataset.i]; let l = [p]; P.choisi = null;
    if (o.op === '+' || o.op === '-') {
      if (!P.cuve || P.cuve.o !== o) { P.cuve = { o, plat: p }; Son.jouer(o.op === '+' ? 'saladier' : 'assiette', .5); cuisine(); return dire(o.op === '+' ? `<p>Le plat pour <b>${C.monstres(p.n)}</b> est dans le saladier. Ajoute un deuxième plat.</p>` : `<p>Le plat pour <b>${C.monstres(p.n)}</b> est sur l'assiette. Quel plat faut-il retirer ?</p>`, aide()); }
      l = [P.cuve.plat, p]; P.cuve = null;
    }
    const r = C.appliquer(o, l, P.plats);
    if (r.refus) { Son.jouer('refus', .4); cuisine(); return dire(REFUS[r.refus](p, o, r.n), aide(), 3); }
    P.occupe = true; b.classList.add('marche'); Son.jouer({ x: 'marmite', '/': 'couteau', '+': 'saladier', '-': 'assiette' }[o.op], .7); await attendre(700); P.occupe = false;
    P.plats.push(r); cuisine(r); Son.jouer('poser', .6); await attendre(450); ardoise(r);
  }

  // ───── L'ardoise ─────
  function ardoise(p) {
    if (poste.querySelector('.saisie')) return; finDemo(); P.choisi = null;
    const m = matiere(), [a, b] = p.parents, d = document.createElement('div'); let t = '';
    d.className = 'saisie'; d.innerHTML = `<p class="rappel">${[a, b].filter((x, i, l) => x && l.indexOf(x) === i).map(x => `${C.monstres(x.n)}${NB}: ${C.quantite(x.valeur, m)}`).join('<br>')}</p>
      <p class="cherche"><span>${C.monstres(p.n)}${NB}:</span><output></output><span>${m.unite}</span></p><div class="touches"></div>`;
    const sortie = d.querySelector('output'), z = d.querySelector('.touches'), montre = () => sortie.textContent = t;
    const taper = k => {
      if (k === 'ok') { const v = C.lire(t); if (v === null) { Son.jouer('refus', .3); sortie.classList.remove('secoue'); void sortie.offsetWidth; sortie.classList.add('secoue'); return; } return finir(v); }
      if (k === 'non') return fermer();
      if (k === 'eff') t = t.slice(0, -1); else if (k === ',') { if (t && !t.includes(',')) t += ','; } else if (t.replace(',', '').length < 6) t = t === '0' ? k : t + k;
      Son.jouer('tape', .4); montre();
    };
    [['7'], ['8'], ['9'], ['eff', '⌫', '', 'Effacer'], ['4'], ['5'], ['6'], [',', ',', '', 'virgule'], ['1'], ['2'], ['3'], ['ok', 'Écrire', 'ok'], ['non', 'Plus tard', 'non'], ['0', '0', 'zero']].forEach(([k, l, c, al]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = l || k; if (c) x.className = c; if (al) x.setAttribute('aria-label', al); x.onclick = () => taper(k); z.append(x); });
    const clavier = e => { if (e.ctrlKey || e.metaKey) return; const k = e.key; if (/^\d$/.test(k)) taper(k); else if (k === ',' || k === '.') taper(','); else if (k === 'Backspace') taper('eff'); else if (k === 'Enter') { e.preventDefault(); taper('ok'); } else if (k === 'Escape') taper('non'); };
    const fermer = () => { removeEventListener('keydown', clavier); d.remove(); if (p.valeur === null) dire('<p>Ce plat attend sa quantité : touche-le pour l\'écrire sur son ardoise.</p>', aide()); };
    const finir = v => {
      removeEventListener('keydown', clavier); d.remove(); Son.jouer('craie', .8); const avant = p.valeur; p.valeur = v; p.faux = false;
      // Une quantité changée : les plats faits avec elle sont à recalculer
      if (avant !== null && avant !== v) P.plats.forEach(x => { if (x !== p && C.chaine(x).includes(p)) x.valeur = null; });
      apresEcriture(p);
    };
    addEventListener('keydown', clavier); if (document.activeElement) document.activeElement.blur(); poste.scrollTop = 0; poste.append(d);
    if (!P.essais.get(p)) dire(premiere() ? `<p>Voilà ton plat pour ${C.monstres(p.n)}. Il y a <b>2 fois plus</b> de monstres : que devient la ${mot('masse', 'masse')} de ragoût ? Écris-la sur l'ardoise.</p>`
      : `<p>Ce plat est pour <b>${C.monstres(p.n)}</b>. ${m.unite === 'donuts' ? 'Combien de donuts' : (m.mot === 'masse' ? 'Quelle ' : 'Quel ') + mot(m.mot, m.mot) + ' ' + m.de} faut-il ?</p>`);
  }
  function apresEcriture(p) {
    const vide = P.plats.find(x => x.valeur === null), but = P.plats.find(x => x.n === P.cmd.table); cuisine(); carnet();
    if (vide) return dire(`<p>Tu as changé une quantité. Le plat pour <b>${C.monstres(vide.n)}</b> est à recalculer : touche-le.</p>`);
    if (but) {
      dire(`<p>Ton plat pour <b>${C.monstres(but.n)}</b> est prêt. ${premiere() && !P.erreurs ? 'Personne ne l\'a vérifié : ce sont les monstres qui vont juger !' : 'On sert ?'}</p>`, [['Servir la table', () => servir(but), 'vert']]);
      if (premiere() && !P.montre) { P.montre = true; montrer(700, () => [poste.querySelectorAll('.plat')[P.plats.indexOf(but)], scene]); }
    } else dire(`<p>C'est noté. Il te faut un plat pour <b>${C.monstres(P.cmd.table)}</b> : que peux-tu faire avec tes plats ?</p>`, aide());
  }

  // ───── Le service ─────
  async function servir(p) {
    if (P.occupe) return; finDemo(); P.choisi = null;
    if (p.n !== P.cmd.table) { Son.jouer('refus', .4); cuisine(); return dire(`<p>Ce plat est pour ${C.monstres(p.n)}, mais ils sont <b>${P.cmd.table}</b> à table.</p>`, aide(), 3); }
    const f = C.premiereErreur(P.cmd, p); if (f && f.valeur === null) return ardoise(f);
    P.occupe = true; $('#actions').innerHTML = ''; dire('<p>À table !</p>', [], 2); Son.jouer('cloche', .7); cuisine();
    parts.innerHTML = ''; gens.forEach((g, i) => { g.el.classList.remove('gonfle', 'faim'); const e = document.createElement('img'); e.className = 'part'; e.src = `images/part-${P.cmd.matiere}.webp`; e.alt = ''; e.dataset.i = i; e.style.animationDelay = i * 60 + 'ms'; parts.append(e); placerPart(e, g); });
    await attendre(700 + gens.length * 60); gens.forEach(g => geste(g, 'mange'));
    for (let i = 0; i < 4; i++) { Son.hasard('mange', 4, .5); await attendre(380); }
    parts.querySelectorAll('.part').forEach(e => { e.style.animation = 'none'; e.classList.add('vide'); }); await attendre(300);
    const vrai = C.vrai(P.cmd, p.n), bon = C.egal(p.valeur, vrai);
    if (bon && !f) return reussi(p);
    P.erreurs++; const essai = (P.essais.get(f) || 0) + 1; P.essais.set(f, essai); f.faux = true;
    let debut;
    if (bon) { gens.forEach(g => geste(g, 'attend')); debut = 'Le compte est bon à table, mais il y a une erreur en cuisine.'; }
    else if (p.valeur < vrai) {
      gens.forEach(g => { g.el.classList.add('faim'); geste(g, 'non'); }); Son.jouer('grogne1', .7); setTimeout(() => Son.jouer('grogne2', .6), 350); setTimeout(() => Son.jouer('grogne3', .6), 700);
      cri(gens[Math.floor(gens.length / 3)], 'J\'ai encore faim !'); debut = 'Ils grognent : <b>il n\'y en avait pas assez</b>.';
    } else {
      gens.forEach(g => { g.el.classList.add('gonfle'); geste(g, 'attend'); }); Son.jouer('gonfle', .6); setTimeout(() => Son.hasard('rot', 2, .7), 800);
      cri(gens[Math.floor(gens.length / 2)], 'Beuuurp…'); debut = 'Ils gonflent comme des ballons : <b>il y en avait trop</b> !';
    }
    await attendre(1300); P.occupe = false; cuisine();
    dire(`<p>${debut}</p><p>Goûte le plat pour <b>${C.monstres(f.n)}</b>. ${C.diagnostic(P.cmd, f, essai)}</p>`, [['Corriger ce plat', () => ardoise(f)]], 3);
  }

  async function reussi(p) {
    gens.forEach(g => geste(g, 'danse')); briller(); Son.jouer('juste', .7); for (let i = 0; i < 3; i++) setTimeout(() => Son.hasard('content', 3, .5), 200 + i * 350);
    P.servi = p; carnet(); dire('<p>Le compte est bon : ils dansent !</p>', [], 2); await attendre(1500);
    jeu.dataset.etat = 'redige'; await attendre(320); P.occupe = false;
    const m = matiere(), h = C.alea(S.graine + S.rang * 17 + S.service * 91), feuille = n => t => `<p class="rappel-q">${question()}</p>${copie(n, t)}`;
    // Étape 2 : l'élève regarde ses calculs et nomme lui-même la méthode
    dire(premiere() ? '<p>Voici ta copie. Il manque l\'étape 2.</p><p>Regarde tes calculs : tu as multiplié le nombre de monstres et la masse par le même nombre. Quelle méthode de ta leçon as-tu utilisée ?</p>'
      : S.service === 1 && !S.rang ? '<p>Cette fois, tu as assemblé deux plats. Regarde tes calculs : quelle méthode as-tu utilisée ?</p>'
      : '<p>Regarde tes calculs : quelle méthode as-tu utilisée ?</p>', [], 2);
    await phraseATrous({ feuille: feuille(2), phrase: ['On utilise ', { g: 'm' }, '.'], etiquettes: C.etiquettesMethode(P.cmd, p, h) });
    P.etape = 3; apprendre('linearite', 'unite', 'coefficient', 'croix');
    dire(`<p>Oui, c'est la ${mot('linearite', 'linéarité')}. Dernière étape : relis la question et tes calculs, puis complète la phrase réponse.</p>`, [], 2);
    await phraseATrous({ feuille: feuille(4), phrase: ['Donc, pour ', { g: 'n' }, ', il faut ', { g: 'q' }, `${m.de ? ' ' + m.de : ''}.`], etiquettes: C.etiquettesPhrase(P.cmd, p.valeur, h) });
    P.etape = 4; bilan();
  }

  // ───── Le carnet ─────
  // Pendant la cuisine, le carnet se remplit avec ce que l'élève a écrit sur ses ardoises
  const enCours = () => P.plats.some(p => !p.connu && p.valeur !== null) ? P.plats.filter(p => p.valeur !== null && p.parents.every(x => x.valeur !== null)).map(p => C.ligne(P.cmd, p)) : [];
  // copie(4, phrase) : l'étape 4 est en train d'être complétée, avec sa phrase à trous
  function copie(n, trou) {
    const e = P.etape, vide = '<span class="vide">…</span>', calculs = P.servi ? C.lignesCalcul(P.cmd, P.servi) : enCours();
    const texte = [e >= 1 && C.etape1(P.cmd), e >= 3 && `On utilise la ${mot('linearite', 'linéarité')}.`, calculs.length && calculs.join('<br>'), e >= 4 && C.etape4(P.cmd, P.servi.valeur)];
    return `<div class="copie">${texte.map((t, i) => `<div class="etape e${i + 1}${n === i + 1 ? ' encours' : ''}"><span class="et">ÉTAPE ${i + 1}</span>${n === i + 1 ? trou : t || vide}</div>`).join('')}</div>`;
  }
  function carnet() {
    $('#carnet').innerHTML = `<h2>Mon carnet</h2>${P ? `<h3>Table de ${C.monstres(P.cmd.table)}</h3>${copie()}` : '<p>Tes calculs s\'écriront ici, comme dans ton cahier.</p>'}
      ${S.mots.length ? `<h3>Les mots du chef</h3><dl>${S.mots.map(k => `<dt>${MOTS[k][0]}</dt><dd>${MOTS[k][1]}</dd>`).join('')}</dl>` : ''}<button type="button" class="btn fermer">Retour en cuisine</button>`;
    $('#carnet .fermer').onclick = () => $('#carnet').classList.remove('ouvert');
  }
  $('#btnCarnet').onclick = () => { carnet(); $('#carnet').classList.add('ouvert'); Son.jouer('page', .5); finDemo(); };

  function bilan() {
    const n = Math.max(1, 3 - P.erreurs), i = C.SERVICES.slice(0, S.service).reduce((s, x) => s + x.commandes.length, 0) + S.rang, s = C.SERVICES[S.service];
    S.etoiles[i] = Math.max(S.etoiles[i] || 0, n); const dernier = S.rang === s.commandes.length - 1, fin = dernier && S.service === C.SERVICES.length - 1;
    poste.innerHTML = `<div class="papier bilan"><div class="gagne" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(k => `<i class="${k <= n ? 'oui' : ''}" style="animation-delay:${k * .22}s">★</i>`).join('')}</div><p class="note">${C.etape4(P.cmd, P.servi.valeur)}</p>${copie()}</div>`;
    poste.scrollTop = 0; for (let k = 1; k <= n; k++) setTimeout(() => Son.jouer('etoile', .7), k * 220);
    const regle = !S.service && !S.rang ? `<p>Tu as doublé les monstres <b>et</b> la masse : c'est la ${mot('linearite', 'linéarité')}. Si on multiplie ou divise l'une, l'autre l'est aussi, par le même nombre.</p>`
      : S.service && !S.rang ? `<p>On peut aussi <b>additionner</b> deux situations connues : c'est encore la ${mot('linearite', 'linéarité')}.</p>`
        : S.service && S.rang === 1 ? `<p>Retirer marche aussi : on <b>soustrait</b> les monstres et ce qu'ils mangent.</p>`
          : `<p>${n === 3 ? 'Service parfait !' : 'Bien rattrapé !'} C'est ce que tu écris dans ton cahier, avec les quatre étapes.</p>`;
    // La partie reprendra à la table suivante
    if (dernier) { S.service++; S.rang = 0; } else S.rang++;
    if (fin) { S.service = C.SERVICES.length; } garder();
    $('#etoiles').textContent = '★ ' + S.etoiles.reduce((a, b) => a + (b || 0), 0) + ' / ' + TOTAL * 3; carnet();
    dire(regle, [[fin ? 'Fin des services' : dernier ? 'Service suivant' : 'Table suivante', async () => { $('#actions').innerHTML = ''; await partir(); fin ? cloture() : commande(); }]], 2);
  }

  // ───── Début et fin ─────
  function accueil() {
    P = null; jeu.dataset.etat = 'accueil'; carnet(); bandeau(); const repris = S.service || S.rang;
    if (S.service >= C.SERVICES.length) return cloture();
    enseigne('La cantine <br>des monstres'); installer(large() ? 7 : 5, 'danse', 3);
    poste.innerHTML = `<div class="papier accueil"><p class="commande">Ce soir, tu es en cuisine. Le chef connaît ses recettes pour <b>quelques monstres</b>… mais les tables n'ont jamais la bonne taille.</p><button type="button" class="btn vert" id="go">${repris ? 'Reprendre le service' : 'Ouvrir la cantine'}</button></div>`;
    $('#go').onclick = async () => { Son.jouer('tape', .5); $('#go').disabled = true; enseigne(''); await partir(); commande(); };
    dire(repris ? '<p>Te revoilà ! J\'ai gardé tes étoiles au frais.</p>' : '<p>Pas assez à manger ? Ils grognent. Trop ? Ils gonflent. Il faut servir <b>juste</b>.</p>');
  }
  function cloture() {
    P = null; jeu.dataset.etat = 'accueil'; bandeau(); carnet(); const t = S.etoiles.reduce((a, b) => a + (b || 0), 0);
    enseigne('La cuisine ferme'); installer(large() ? 7 : 5, 'danse', 8);
    poste.innerHTML = `<div class="papier accueil"><h2>${t} étoiles sur ${TOTAL * 3}</h2><p class="commande">Tu sais doubler, partager, assembler et retirer. Une nouvelle soirée, ce sont d'autres tables et d'autres nombres.</p><button type="button" class="btn vert" id="go">Nouvelle soirée</button></div>`;
    $('#go').onclick = async () => { $('#go').disabled = true; Object.assign(S, { service: 0, rang: 0, etoiles: [], graine: 1 + Math.floor(Math.random() * 1e6) }); garder(); enseigne(''); await partir(); commande(); };
    dire('<p>Quelle soirée ! D\'autres services se préparent en cuisine. En attendant, essaie de faire mieux !</p>', [], 2);
  }

  boutonSon(); accueil();
  window.__cantine = { etat: () => S, partie: () => P };   // pour les essais automatiques
})();
