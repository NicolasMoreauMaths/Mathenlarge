/* L'écran d'un joueur. Equipe.monter(boite, { place, base, surEtat }) affiche une partie à partir d'une place de salon.js.
   L'équipe est à l'étape la plus basse de ses joueurs : personne n'avance sans les autres.
   Étapes : 0 salon, 1 enveloppe, 2-3-4 les trois ampoules, 5 moment secret, 6 vérification, 7 fin. */
(function (racine) {
  'use strict';
  const M = racine.Monde, NOMS = ['Jaune', 'Bleu', 'Rose'], COULEURS = ['#ffd45e', '#8fe3ff', '#ff9ec7'], doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; };
  const bouton = (t, c, f) => { const b = el('button', c, t); b.type = 'button'; b.addEventListener('click', f); return b; };
  const liste = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
  const IMAGES = {}; function image(base, n) { const s = base + n; if (!IMAGES[s]) { const i = new Image(); i.pret = new Promise(o => { i.onload = i.onerror = o; }); i.src = s; IMAGES[s] = i; } return IMAGES[s]; }

  function monter(boite, options) {
    const { place, base = '' } = options, moi = place.i, img = n => image(base, n);
    const I = { sol: img('images/sol.webp'), lampe: img('../images/lampe.webp'), on: img('../images/ampoule.webp'), off: img('../images/ampoule-eteinte.webp'), goutte: img('images/goutte.webp') };
    let F = null, vue = '', manche = null, sc = null, liaison = 'ok', ferme = false, anim = null;
    const L = { cle: '', vise: null, deplace: null, traits: [], points: [], mode: 'agir', indice: false, vuTir: '', sel: 0, secret: null, curseur: [5, 4] };   /* ce qui reste sur cet écran */

    boite.className = 'eq'; boite.style.setProperty('--moi', COULEURS[moi]); boite.textContent = '';
    const tete = el('header', 'eq-tete'), qui = el('strong', 'eq-qui', NOMS[moi]), lum = el('span', 'eq-lum'), env = bouton('', 'eq-env', () => ouvrirMission()), reseau = el('span', 'eq-reseau'), corps = el('div', 'eq-corps'), voix = el('p', 'eq-voix');
    env.append(Object.assign(new Image(), { src: base + 'images/enveloppe.webp', alt: '' })); env.setAttribute('aria-label', 'Relire ma mission secrète'); env.title = 'Relire ma mission secrète'; voix.setAttribute('role', 'status'); reseau.setAttribute('role', 'status');
    for (let k = 0; k < 3; k++) lum.append(Object.assign(new Image(), { src: I.off.src, alt: '' })); tete.append(qui, lum, reseau, env); boite.append(tete, corps, voix);

    const places = () => [0, 1, 2].slice(0, F.nb), groupe = () => Math.min(...places().map(i => F['s' + i])), monEtape = () => F['s' + moi], autres = () => places().filter(i => i !== moi), nomDe = i => NOMS[i];
    const role = k => { const r = M.roles(F.nb, k); return { ...r, lampeMoi: r.lampe === moi, planMoi: r.plan === moi, miroirMoi: r.miroir === moi }; };
    const complice = () => M.complice(F.graine, F.nb), accepte = i => F['c' + i] === 1, missionDe = i => i === complice() ? 'Tu es complice du pirate. Joue normalement, sans mentir sur ce que tu vois. Plus tard, tu pourras fausser une trace en secret.' : M.missions(F.graine)[i];
    const fauxReel = mo => { const p = F.faux ? F.faux.split('.').map(Number) : null; return p ? { k: p[0], x: p[1], y: p[2] } : M.pirateAgit(F.graine) ? M.truquer(F.graine, mo, 0) : null; };
    const lireTir = k => { const p = F.tir ? F.tir.split('.').map(Number) : []; return p[0] === k ? { n: p[1], a: p[2], b: p[3], c: p[4] } : null; };
    const jures = r => autres().length && places().filter(i => i !== r.lampe), accords = r => jures(r).filter(i => F['o' + i] === F.tir), refus = r => jures(r).filter(i => F['o' + i] === 'non:' + F.tir), parti = r => !!F.tir && accords(r).length === jures(r).length;
    const avancer = (n, plus) => place.ecrire({ ['s' + moi]: n, ...plus });
    const dire = t => { voix.textContent = t; };

    /* ── Le dessin ── */
    const toile = el('canvas', 'eq-toile'), ctx = toile.getContext('2d'); toile.tabIndex = 0; let U = 40, MG = 30, MB = 28;
    const px = (x, y) => [MG + (x + M.BORD) * U, (M.NY + M.BORD - y) * U + 4], caseDe = e => { const r = toile.getBoundingClientRect(), x = Math.round((e.clientX - r.left - MG) / U - M.BORD), y = Math.round(M.NY + M.BORD - (e.clientY - r.top - 4) / U); return [Math.max(0, Math.min(M.NX, x)), Math.max(0, Math.min(M.NY, y))]; };
    function mesurer() {
      const w = toile.clientWidth; if (!w) return; const d = Math.min(2, devicePixelRatio || 1); MG = w < 420 ? 20 : 28; MB = w < 420 ? 22 : 28; U = (w - MG - 4) / (M.NX + 2 * M.BORD); const h = Math.round((M.NY + 2 * M.BORD) * U + MB + 4);
      toile.style.height = h + 'px'; toile.width = Math.round(w * d); toile.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); peindre();
    }
    new ResizeObserver(() => mesurer()).observe(toile);
    const trait = (pts, c, l, tirets) => { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.lineCap = 'round'; ctx.setLineDash(tirets || []); ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...px(...p))); ctx.stroke(); ctx.setLineDash([]); };
    const pose = (i, p, t, dy = 0) => { if (!i.naturalWidth) return; const [x, y] = px(...p), k = t * U / Math.max(i.naturalWidth, i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k; ctx.drawImage(i, x - w / 2, y - h / 2 + dy * U, w, h); };
    const etiquette = (t, p, fond, encre, dx = 0, dy = 0) => { const s = Math.max(12, U * .36); ctx.font = `800 ${s}px Nunito, sans-serif`; const [x, y] = px(...p), w = ctx.measureText(t).width + s * .8, h = s * 1.45, X = Math.max(MG + w / 2, Math.min(toile.clientWidth - 4 - w / 2, x + dx * U)), Y = y + dy * U; ctx.fillStyle = fond; ctx.beginPath(); ctx.roundRect(X - w / 2, Y - h / 2, w, h, h / 2); ctx.fill(); ctx.fillStyle = encre; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, X, Y + 1); };
    function lueur(p, r, c) { const [x, y] = px(...p), g = ctx.createRadialGradient(x, y, 0, x, y, r * U); g.addColorStop(0, c); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(x - r * U, y - r * U, 2 * r * U, 2 * r * U); }
    function dessinerMiroir(m) { const b = M.bouts(m); trait(b, '#1c0f38', U * .34); trait(b, '#c79a4a', U * .27); trait(b, '#bff1ff', U * .15); trait(b, '#ffffff', U * .04); }
    function rayon(a, b, k) { const p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; trait([a, p], 'rgba(255,196,80,.22)', U * .5); trait([a, p], 'rgba(255,214,110,.5)', U * .2); ctx.restore(); trait([a, p], '#fff6d8', Math.max(2, U * .07)); return p; }
    function peindre() {
      const w = toile.clientWidth, h = toile.clientHeight; if (!w || !sc) return; ctx.clearRect(0, 0, w, h);
      const [x0, y1] = px(-M.BORD, -M.BORD), [x1, y0] = px(M.NX + M.BORD, M.NY + M.BORD), clair = sc.clair || 0;
      ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, U * .25); ctx.clip();
      if (I.sol.naturalWidth) for (let k = 0; k < 2; k++) ctx.drawImage(I.sol, x0 + k * (y1 - y0), y0, y1 - y0, y1 - y0);
      ctx.fillStyle = `rgba(30,14,66,${.74 - .42 * clair})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.globalCompositeOperation = 'lighter'; if (sc.lampe) lueur(sc.lampe, 3.4, 'rgba(255,190,90,.34)'); if (clair) lueur(sc.ampoule || [5, 4], 9, `rgba(255,200,90,${.5 * clair})`); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(222,206,255,.27)'; const e = Math.max(1, U * .025);
      for (let x = 0; x <= M.NX; x++) { const [X] = px(x, 0); ctx.fillRect(X - e / 2, y0, e, y1 - y0); } for (let y = 0; y <= M.NY; y++) { const [, Y] = px(0, y); ctx.fillRect(x0, Y - e / 2, x1 - x0, e); }
      if (sc.miroir) dessinerMiroir(sc.miroir);
      if (sc.encre) { const [x, y] = px(...sc.encre), r = M.R_ENCRE * U; ctx.fillStyle = '#07030f'; ctx.beginPath(); for (let a = 0; a <= 72; a++) { const t = a / 72 * 2 * Math.PI, k = r * (1 + .1 * Math.sin(3 * t + 1) + .07 * Math.sin(5 * t)); ctx.lineTo(x + k * Math.cos(t), y + k * Math.sin(t)); } ctx.fill(); ctx.fillStyle = 'rgba(170,140,255,.35)'; ctx.beginPath(); ctx.ellipse(x - r * .3, y - r * .38, r * .28, r * .13, -.5, 0, 7); ctx.fill(); }
      for (const [a, b] of L.traits) trait([a, b], '#fff', Math.max(2, U * .06), [U * .2, U * .16]);
      for (const p of L.points) { const [x, y] = px(...p); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, U * .13, 0, 7); ctx.fill(); }
      if (sc.egal) { const { a, b, m } = sc.egal; trait([a, b], '#ffd45e', Math.max(2, U * .05), [U * .14, U * .14]); for (const q of [a, b]) { const c = [(q[0] + m[0]) / 2, (q[1] + m[1]) / 2], n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / n * .1, (b[1] - a[1]) / n * .1], v = [-(b[1] - a[1]) / n * .22, (b[0] - a[0]) / n * .22]; for (const s of [-1, 1]) trait([[c[0] + s * u[0] - v[0], c[1] + s * u[1] - v[1]], [c[0] + s * u[0] + v[0], c[1] + s * u[1] + v[1]]], '#ffd45e', Math.max(2, U * .06)); } }
      if (sc.rayons) for (const r of sc.rayons) { ctx.save(); if (r.cadre) { const [x, y] = px(...r.cadre); ctx.beginPath(); ctx.arc(x, y, 2.4 * U, 0, 7); ctx.clip(); } rayon(r.a, r.b, r.k); ctx.restore(); }
      if (sc.gouttes) sc.gouttes.forEach((p, k) => { pose(I.goutte, p, .72, -.06); etiquette(String(k + 1), p, '#fff', '#2a1a4e', .42, -.34); });
      if (sc.images) sc.images.forEach((p, k) => { if (sc.sel === k) { const [x, y] = px(...p); ctx.strokeStyle = '#ffd45e'; ctx.lineWidth = Math.max(2, U * .07); ctx.beginPath(); ctx.arc(x, y, U * .56, 0, 7); ctx.stroke(); } pose(I.goutte, p, .72, -.06); etiquette((k + 1) + '′', p, '#ffd45e', '#2a1a4e', .42, -.34); });
      if (sc.ampoule) { lueur(sc.ampoule, clair ? 1.6 : .95, clair ? 'rgba(255,225,130,.9)' : 'rgba(214,196,255,.75)'); pose(clair ? I.on : I.off, sc.ampoule, .92, -.06); }
      if (sc.lampe) { const v = sc.vers || [sc.lampe[0], sc.lampe[1] + 1], a = Math.atan2(-(v[1] - sc.lampe[1]), v[0] - sc.lampe[0]), [x, y] = px(...sc.lampe); ctx.save(); ctx.translate(x, y); ctx.rotate(a + 3 * Math.PI / 4); const t = 1.15 * U; if (I.lampe.naturalWidth) ctx.drawImage(I.lampe, -t / 2, -t / 2, t, t); ctx.restore(); }
      if (sc.cible) { const [x, y] = px(...sc.cible), r = U * .34; ctx.strokeStyle = '#1c0f38'; ctx.lineWidth = Math.max(5, U * .17); for (const c of [0, 1]) { if (c) { ctx.strokeStyle = '#ffd45e'; ctx.lineWidth = Math.max(2.5, U * .08); } ctx.beginPath(); ctx.arc(x, y, r, 0, 7); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(x + i * r * .6, y + j * r * .6); ctx.lineTo(x + i * r * 1.45, y + j * r * 1.45); } ctx.stroke(); } etiquette(M.nom(...sc.cible), sc.cible, '#ffd45e', '#2a1a4e', 0, sc.cible[1] > 7 ? .95 : -.95); }
      if (sc.curseur) { const [x, y] = px(...L.curseur); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x - U * .25, y - U * .25, U * .5, U * .5); }
      if (glisse && glisse.trait) trait([glisse.de, glisse.a], '#fff', Math.max(2, U * .06), [U * .2, U * .16]);
      ctx.restore();
      ctx.fillStyle = '#d9ccff'; ctx.font = `800 ${Math.max(12, Math.min(17, U * .38))}px Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let x = 0; x <= M.NX; x++) { const [X] = px(x, 0); ctx.fillText('ABCDEFGHIJK'[x], X, y1 + MB / 2 + 1); } for (let y = 0; y <= M.NY; y++) { const [, Y] = px(0, y); ctx.fillText(String(y + 1), MG / 2 - 1, Y); }
    }
    for (const i of Object.values(I)) i.pret.then(() => peindre()); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => peindre());

    /* ── Le doigt, la souris, le clavier ── */
    let glisse = null; const geste = { viser: null, bouger: null, crayon: true, quoi: null };
    const gomme = () => { L.traits = []; L.points = []; peindre(); };
    const poserPoint = p => { const k = L.points.findIndex(q => q[0] === p[0] && q[1] === p[1]); if (k >= 0) L.points.splice(k, 1); else L.points.push(p); };
    toile.addEventListener('pointerdown', e => {
      if (e.button) return; const p = caseDe(e); sc && (sc.curseur = false);
      if (L.mode === 'agir' && geste.viser) { glisse = { agir: true }; geste.viser(p); }
      else if (L.mode === 'agir' && geste.bouger) { const r = toile.getBoundingClientRect(), qui = sc.images.map((q, k) => { const [x, y] = px(...q); return [Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y), k]; }).sort((a, b) => a[0] - b[0])[0]; if (qui[0] > Math.max(26, U * .8)) return; geste.prendre(qui[1]); glisse = { agir: true, bouge: true }; }
      else if (geste.crayon) glisse = { trait: true, de: p, a: p }; else return;
      e.preventDefault(); toile.focus({ preventScroll: true }); toile.setPointerCapture(e.pointerId); peindre();
    });
    toile.addEventListener('pointermove', e => { if (!glisse) return; const p = caseDe(e); if (glisse.trait) glisse.a = p; else if (glisse.bouge) geste.bouger(p); else geste.viser(p); peindre(); });
    const lacher = e => { if (!glisse) return; const g = glisse; glisse = null; if (g.trait && e.type === 'pointerup') { if (g.de + '' === g.a + '') poserPoint(g.de); else L.traits.push([g.de, g.a]); } peindre(); };
    toile.addEventListener('pointerup', lacher); toile.addEventListener('pointercancel', lacher);
    toile.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (geste.bouger && L.mode === 'agir' && /^[1-4]$/.test(e.key)) { geste.prendre(+e.key - 1); peindre(); return; }
      const borne = p => [Math.max(0, Math.min(M.NX, p[0])), Math.max(0, Math.min(M.NY, p[1]))];
      if (d) { e.preventDefault(); if (L.mode === 'agir' && geste.viser) { const v = L.vise || sc.lampe; geste.viser(borne([v[0] + d[0], v[1] + d[1]])); dire('Tu vises ' + M.nom(...(L.vise || sc.lampe)) + '.'); } else if (L.mode === 'agir' && geste.bouger) { const q = sc.images[L.sel]; geste.bouger([q[0] + d[0], q[1] + d[1]]); dire('Goutte ' + (L.sel + 1) + ' prime en ' + M.nom(...sc.images[L.sel]) + '.'); } else if (geste.crayon) { L.curseur = borne([L.curseur[0] + d[0], L.curseur[1] + d[1]]); sc.curseur = true; dire(M.nom(...L.curseur)); } peindre(); }
      else if (e.key === ' ' && sc && sc.curseur) { e.preventDefault(); poserPoint(L.curseur.slice()); peindre(); }
    });

    /* ── Les vues ── */
    const bloc = (...x) => { corps.textContent = ''; corps.append(...x); };
    function ecran(titre, texte, icone) {   /* titre + consigne + toile + panneau */
      const h = el('div', 'eq-consigne'), t = el('div'), pan = el('div', 'eq-panneau'); if (icone) h.append(Object.assign(new Image(), { src: base + icone, alt: '' })); t.append(el('h2', '', titre), el('p', '', texte)); h.append(t);
      const o = el('div', 'eq-outils'), zone = el('div', 'eq-zone'); zone.append(toile, o); bloc(h, zone, pan); boite.classList.add('jeu'); requestAnimationFrame(mesurer); return { pan, outils: o, t };
    }
    function outils(o, noms) {   /* le crayon est pour soi : personne d'autre ne voit ses traits */
      const dessine = () => {
        o.textContent = '';
        if (noms) for (const [m, t] of [['agir', noms], ['crayon', 'Crayon']]) { const b = bouton(t, 'eq-mode', () => { L.mode = m; dessine(); }); b.setAttribute('aria-pressed', L.mode === m); o.append(b); }
        else o.append(el('span', 'eq-note', 'Tu peux dessiner sur le plan. Les autres ne le voient pas.'));
        const g = bouton('Gommer', 'eq-mode', gomme); o.append(g);
      }; dessine();
    }
    function attente(pan, texte) { const m = places().filter(i => F['s' + i] <= groupe()).map(nomDe); pan.append(el('p', 'eq-attend', texte || `On attend ${liste(m)}.`)); }
    function indice(pan, t) { const p = el('p', 'eq-indice', t), b = bouton(L.indice ? 'Cacher l’indice' : 'Un indice ?', 'eq-lien', () => { L.indice = !L.indice; p.hidden = !L.indice; b.textContent = L.indice ? 'Cacher l’indice' : 'Un indice ?'; }); p.hidden = !L.indice; pan.append(b, p); }

    function vueSalon() {
      const pleins = places().filter(i => F['p' + i]).length, c = el('div', 'eq-carte');
      c.append(el('p', 'eq-petit', 'Le code de votre équipe'), el('p', 'eq-code', place.code), el('p', '', pleins < F.nb ? 'Dis ce code à tes équipiers : ils le tapent sur leur ordinateur.' : 'Tout le monde est là. Asseyez-vous côte à côte, sans regarder l’écran des autres.'));
      const s = el('ul', 'eq-places'); for (const i of places()) { const li = el('li', F['p' + i] ? 'la' : '', nomDe(i) + (i === moi ? ' (toi)' : '')); li.style.setProperty('--c', COULEURS[i]); s.append(li); } c.append(s);
      if (monEtape() > 0) attente(c); else { const b = bouton('C’est bon pour moi', 'eq-oui', () => avancer(1)); b.disabled = pleins < F.nb; c.append(b); } bloc(c);
    }
    function vueEnveloppe() {
      const c = el('div', 'eq-carte'), im = Object.assign(new Image(), { src: base + 'images/enveloppe.webp', alt: '', className: 'eq-grande' }); c.append(im, el('h2', '', 'Une enveloppe rien que pour toi'));
      if (monEtape() > 1) { c.append(el('p', '', accepte(moi) ? 'Mission acceptée. Tu pourras la relire avec la petite enveloppe, en haut.' : 'Mission refusée. Personne ne le saura.')); attente(c); return bloc(c); }
      if (!L.ouverte) { c.append(el('p', '', 'Chacun reçoit une mission secrète. Vérifie que personne ne voit ton écran, puis ouvre.'), bouton('Ouvrir mon enveloppe', 'eq-oui', () => { L.ouverte = true; vueEnveloppe(); })); return bloc(c); }
      c.append(el('p', 'eq-secret', missionDe(moi)), el('p', 'eq-petit', 'N’en parle à personne avant la fin.')); const r = el('div', 'eq-rangee'); r.append(bouton('J’accepte', 'eq-oui', () => avancer(2, { ['c' + moi]: 1 })), bouton('Je refuse', 'eq-non', () => avancer(2, { ['c' + moi]: 2 }))); c.append(r); bloc(c);
    }
    function ouvrirMission() {
      if (boite.querySelector('.eq-voile')) return; const v = el('div', 'eq-voile'), c = el('div', 'eq-carte'), fin = () => { v.remove(); env.focus(); }; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Ma mission secrète');
      const t = el('p', 'eq-secret', '…'), b = bouton('Lire', 'eq-oui', () => { t.textContent = accepte(moi) ? missionDe(moi) : 'Tu as refusé ta mission. Joue normalement.'; b.remove(); }); c.append(el('p', '', 'Personne ne regarde ton écran ?'), t, b, bouton('Fermer', 'eq-non', fin)); v.append(c); boite.append(v); b.focus(); v.addEventListener('keydown', e => { if (e.key === 'Escape') fin(); });
    }

    const TITRES = { lampe: 'Tu tiens la lampe', plan: 'Tu as le plan', miroir: 'Tu vois le miroir' };
    const CONSIGNES = { lampe: 'Demande à tes équipiers où sont l’ampoule et le miroir, puis choisis le point à viser.', plan: 'Il n’y a que toi qui vois l’ampoule éteinte. Dis où elle est.', miroir: 'Il n’y a que toi qui vois le miroir. Explique où il passe.' };
    const INDICES = { lampe: 'Dans un miroir, on voit l’ampoule de l’autre côté, comme si elle était derrière. C’est ce point-là qu’il faut viser.', plan: 'Pour dire où est un point, donne la lettre puis le nombre. Le pirate a versé de l’encre entre la lampe et l’ampoule : tout droit, la lumière ne passe pas.', miroir: 'Une droite est connue dès qu’on a deux de ses points. Choisis-en deux qui tombent sur le quadrillage.' };
    function bilanTir(t, r) {   /* chacun ne raconte que ce que son écran montre */
      const x = []; if (r.lampeMoi) x.push('Le rayon est parti, mais l’ampoule reste éteinte. Demande aux autres ce qu’ils ont vu.');
      if (r.miroirMoi) x.push(t.leg2 ? 'Le rayon a touché ton miroir et il a rebondi. Raconte où.' : t.fin === 'encre1' ? 'Rien n’est arrivé jusqu’à ton miroir.' : 'Le rayon n’a jamais touché ton miroir.');
      if (r.planMoi) x.push(t.fin.startsWith('encre') ? 'L’encre a avalé la lumière.' : t.frole ? 'La lumière a frôlé l’ampoule sans la toucher. Raconte.' : t.fin === 'rate' ? 'La lumière est passée par là, à côté de l’ampoule. Raconte.' : 'Aucune lumière n’est arrivée près de l’ampoule.'); return x.join(' ');
    }
    function vueManche(k) {
      const r = role(k), titre = [r.lampeMoi && TITRES.lampe, r.planMoi && (r.lampeMoi ? 'le plan' : TITRES.plan), r.miroirMoi && TITRES.miroir].filter(Boolean).join(' et '), deux = r.lampeMoi && r.planMoi;
      const v = ecran(titre, deux ? 'Il n’y a que toi qui vois l’ampoule éteinte. Demande où passe le miroir, puis choisis le point à viser.' : CONSIGNES[r.lampeMoi ? 'lampe' : r.planMoi ? 'plan' : 'miroir'], r.lampeMoi ? '../images/lampe.webp' : r.planMoi ? 'images/plan.webp' : 'images/miroir.webp'), s = manche.s;
      const nue = () => ({ lampe: s.lampe, miroir: r.miroirMoi && s.miroir, ampoule: r.planMoi && s.ampoule, encre: r.planMoi && s.encre }); sc = nue(); toile.setAttribute('aria-label', 'Le plan de la pièce, colonnes A à K, lignes 1 à 9. ' + (r.lampeMoi ? 'Flèches du clavier pour viser.' : ''));
      Object.assign(geste, { viser: r.lampeMoi ? p => { if (p + '' === s.lampe + '' || (parti(r) && (L.vuTir !== F.tir || sc.clair))) return; L.vise = p; if (sc.rayons) sc = nue(); sc.cible = p; sc.vers = p; suite(); } : null, bouger: null, crayon: true }); L.mode = r.lampeMoi ? 'agir' : 'crayon'; outils(v.outils, r.lampeMoi ? 'Viser' : null);
      let signe = '';
      function suite() {   /* le panneau suit la partie sans refaire la toile */
        const t = lireTir(k), feu = t && parti(r), res = feu && M.tirer(s, t.a, t.b), pan = v.pan, sg = [F.tir, ...places().map(i => F['o' + i] + F['s' + i]), L.vise, L.vuTir, L.indice].join('|'); if (sg === signe) return; signe = sg; pan.textContent = '';
        if (feu && L.vuTir !== F.tir) { pan.append(el('p', 'eq-gros', 'Lumière !')); if (!anim) tirerAnim(res, t); return; }
        if (feu && res.fin === 'gagne') {
          eclairer(res, t); const juste = t.a === s.reflet[0] && t.b === s.reflet[1]; v.t.firstChild.textContent = 'L’ampoule est rallumée !'; v.t.lastChild.textContent = 'Voici ce que personne ne voyait en entier.'; v.outils.hidden = true;
          pan.append(el('p', '', juste ? `Le point ${M.nom(...s.reflet)} est le symétrique de l’ampoule par rapport au miroir : c’est là qu’on la voit dans la glace.` : `La lumière est passée, car ${M.nom(t.a, t.b)} est presque dans la bonne direction. Le symétrique exact de l’ampoule est ${M.nom(...s.reflet)}.`));
          if (monEtape() > k + 2) attente(pan); else pan.append(bouton(k < 2 ? 'Échanger les rôles' : 'Continuer', 'eq-oui', () => avancer(k + 3))); return;
        }
        if (feu) { montrer(res, t, 1); pan.append(el('p', 'eq-gros', bilanTir(res, r))); if (!r.lampeMoi) pan.append(el('p', '', `${nomDe(r.lampe)} va choisir un autre point.`)); }
        if (r.lampeMoi) {
          const neuf = L.vise && (!t || L.vise[0] !== t.a || L.vise[1] !== t.b || refus(r).length);
          if (t && !feu) { const non = refus(r); pan.append(el('p', 'eq-gros', non.length ? `${liste(non.map(nomDe))} n’est pas d’accord avec ${M.nom(t.a, t.b)}. Parlez-en.` : `${M.nom(t.a, t.b)} : on attend l’accord de ${liste(jures(r).filter(i => F['o' + i] !== F.tir).map(nomDe))}.`)); }
          else if (!feu && !L.vise) pan.append(el('p', '', 'Touche le plan pour viser. La lampe est faible : elle ne s’allume que si toute l’équipe est d’accord.'));
          if (neuf && !(feu && L.vise + '' === [t.a, t.b] + '')) pan.append(bouton(`Proposer ${M.nom(...L.vise)}`, 'eq-oui', () => place.ecrire({ tir: `${k}.${t ? t.n + 1 : 1}.${L.vise[0]}.${L.vise[1]}` })));
        }
        if (!r.lampeMoi) {
          if (t && !feu) {
            sc = { ...nue(), cible: [t.a, t.b], vers: [t.a, t.b] }; peindre(); const mien = F['o' + moi], oui = mien === F.tir;
            pan.append(el('p', 'eq-gros', oui ? `D’accord pour ${M.nom(t.a, t.b)}. On attend les autres.` : mien === 'non:' + F.tir ? `Tu as demandé d’attendre. Explique pourquoi à ${nomDe(r.lampe)}.` : `${nomDe(r.lampe)} veut viser ${M.nom(t.a, t.b)}. D’accord ?`));
            if (!oui) { const g = el('div', 'eq-rangee'); g.append(bouton('D’accord, on tire', 'eq-oui', () => place.ecrire({ ['o' + moi]: F.tir }))); if (mien !== 'non:' + F.tir) g.append(bouton('Attends', 'eq-non', () => place.ecrire({ ['o' + moi]: 'non:' + F.tir }))); pan.append(g); }
          } else if (!feu) pan.append(el('p', '', `${nomDe(r.lampe)} tient la lampe. Quand il y aura une proposition, elle s’affichera ici.`));
        }
        if (deux) indice(pan, INDICES.plan + ' ' + INDICES.lampe); else indice(pan, INDICES[r.lampeMoi ? 'lampe' : r.planMoi ? 'plan' : 'miroir']);
      }
      function montrer(res, t, k) {   /* la part du trajet que voit chaque rôle ; k de 0 à 1 */
        const [a, b] = res.leg1, l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = res.leg2 ? Math.hypot(res.leg2[1][0] - b[0], res.leg2[1][1] - b[1]) : 0, d = k * (l1 + l2), k1 = Math.min(1, d / l1), k2 = l2 ? Math.max(0, (d - l1) / l2) : 0, rs = [];
        if (r.lampeMoi) rs.push({ a, b, k: Math.min(k1, .45) }); if (r.miroirMoi && res.leg2) rs.push({ a, b, k: k1, cadre: b }, { a: b, b: res.leg2[1], k: k2, cadre: b }); if (r.planMoi) { if (res.leg2) rs.push({ a: b, b: res.leg2[1], k: k2 }); else if (res.fin === 'encre1') rs.push({ a, b, k: k1, cadre: b }); }
        sc = { ...nue(), rayons: rs, cible: L.vise && r.lampeMoi && k === 1 && L.vise + '' !== [t.a, t.b] + '' ? L.vise : [t.a, t.b], vers: [t.a, t.b] }; peindre();
      }
      function eclairer(res, t) { const a = s.ampoule, b = s.reflet; sc = { lampe: s.lampe, miroir: s.miroir, ampoule: a, encre: s.encre, clair: 1, vers: [t.a, t.b], rayons: [{ a: res.leg1[0], b: res.leg1[1], k: 1 }, { a: res.leg2[0], b: res.leg2[1], k: 1 }], egal: { a, b, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }, cible: b }; L.traits = []; L.points = []; peindre(); }
      function tirerAnim(res, t) {
        const fin = () => { anim = null; L.vuTir = F.tir; L.vise = null; signe = ''; suite(); lumieres(); };
        if (doux || document.hidden) return fin(); const t0 = performance.now(), D = 1700; anim = requestAnimationFrame(function pas(n) { const q = Math.min(1, (n - t0) / D); if (q < 1) { montrer(res, t, q); anim = requestAnimationFrame(pas); } else fin(); });
      }
      manche.suite = suite; suite();
    }

    function vueSecret() {
      const vrai = moi === complice() && accepte(moi), mo = M.morceau(F.graine, vrai ? 0 : 1 + moi), f0 = vrai ? null : M.truquer(F.graine, mo, 1 + moi);
      const v = ecran('Moment secret', vrai ? 'Voici la vraie trace. Déplace l’une des gouttes 1′ à 4′ pour la fausser, ou ne touche à rien.' : 'Pour t’échauffer : l’une des gouttes 1′ à 4′ n’est pas à la bonne place. Remets-la où il faut.', 'images/enveloppe.webp'), pan = v.pan;
      if (monEtape() > 5) { sc = null; corps.querySelector('.eq-zone').remove(); v.t.lastChild.textContent = 'C’est fait.'; attente(pan); return; }
      const depart = M.avecFaux(mo, f0); sc = { miroir: mo.miroir, gouttes: mo.gouttes, images: M.avecFaux(mo, L.secret || f0), sel: L.secret ? L.secret.k : -1 }; bougerGouttes(mo, depart, () => L.secret, x => { L.secret = x; }, () => peindre()); L.mode = 'agir'; outils(v.outils, 'Déplacer'); geste.crayon = true;
      pan.append(el('p', '', 'Tout le monde a quelque chose à faire en même temps : personne ne peut deviner qui fait quoi.'), bouton('J’ai fini', 'eq-oui', () => { const x = L.secret, q = x && mo.images[x.k], change = x && (x.x !== q[0] || x.y !== q[1]); avancer(6, vrai && change ? { faux: `${x.k}.${x.x}.${x.y}` } : {}); }));
    }
    /* Une seule goutte à la fois quitte sa place : en prendre une autre remet la première où elle était. */
    function bougerGouttes(mo, depart, lire, ecrire, apres) {
      const refaire = () => { const x = lire(); sc.images = depart.map((q, k) => x && x.k === k ? [x.x, x.y] : q); sc.sel = x ? x.k : -1; };
      Object.assign(geste, { viser: null, prendre: k => { L.sel = k; const x = lire(); if (!x || x.k !== k) { ecrire({ k, x: depart[k][0], y: depart[k][1] }); refaire(); apres(); } }, bouger: p => { const k = L.sel, autre = depart.some((q, j) => j !== k && q[0] === p[0] && q[1] === p[1]); if (!M.dedans(...p) || autre) return; ecrire({ k, x: p[0], y: p[1] }); refaire(); apres(); } });
    }

    function vueVerif() {
      const r = role(3), mo = M.morceau(F.graine, 0), f = fauxReel(mo), images = M.avecFaux(mo, f), deux = r.lampeMoi && r.planMoi;
      const v = ecran('Une trace à vérifier', deux ? 'Tu vois les gouttes 1 à 4 et leurs symétriques 1′ à 4′. Demande où passe le miroir. Tout est juste, ou l’une d’elles a été déplacée ?' : r.lampeMoi ? 'Tu vois les gouttes 1′ à 4′. Chacune devrait être le symétrique de 1 à 4. Tout est juste, ou l’une a été déplacée ?' : r.planMoi ? 'Tu vois les gouttes laissées par le pirate, 1 à 4. Aide l’équipe à vérifier leurs symétriques.' : 'Tu vois le miroir. Aide l’équipe à vérifier les symétriques.', 'images/loupe.webp');
      const nue = () => ({ miroir: r.miroirMoi && mo.miroir, gouttes: r.planMoi && mo.gouttes, images: r.lampeMoi && images }); sc = nue(); let signe = '';
      if (r.lampeMoi) bougerGouttes(mo, images, () => L.deplace, x => { L.deplace = x; }, () => { signe = ''; suite(); peindre(); }); else Object.assign(geste, { viser: null, bouger: null }); geste.crayon = true; L.mode = r.lampeMoi ? 'agir' : 'crayon'; outils(v.outils, r.lampeMoi ? 'Déplacer' : null);
      const phrase = t => t.a < 0 ? 'tout est juste' : `la goutte ${t.a + 1}′ devrait être en ${M.nom(t.b, t.c)}`;
      const juge = t => t.a < 0 ? (f ? 'faux' : 'gagne') : !f || f.k !== t.a ? 'bonne' : mo.images[t.a] + '' === [t.b, t.c] + '' ? 'gagne' : 'ailleurs';
      function suite() {
        const t = lireTir(3), feu = t && parti(r), pan = v.pan, sg = [F.tir, ...places().map(i => F['o' + i] + F['s' + i]), JSON.stringify(L.deplace), L.indice].join('|'); if (sg === signe) return; signe = sg; pan.textContent = '';
        if (feu && juge(t) === 'gagne') {
          sc = { miroir: mo.miroir, gouttes: mo.gouttes, images: mo.images, sel: f ? f.k : -1, clair: 1 }; L.traits = []; L.points = []; geste.bouger = null; L.mode = 'crayon'; v.outils.hidden = true; peindre(); v.t.firstChild.textContent = f ? 'Trace corrigée !' : 'Trace confirmée !'; v.t.lastChild.textContent = f ? `La goutte ${f.k + 1}′ avait été déplacée en ${M.nom(f.x, f.y)}. Vous l’avez démasquée.` : 'Personne n’y avait touché, et vous l’avez prouvé.';
          if (monEtape() > 6) attente(pan); else pan.append(bouton('Voir la fin', 'eq-oui', () => avancer(7))); return;
        }
        if (feu) pan.append(el('p', 'eq-gros', { faux: 'Non : une goutte n’est pas à sa place. Vérifiez-les une par une.', bonne: `La goutte ${t.a + 1}′ était bien placée. Cherchez encore.`, ailleurs: `C’est bien la goutte ${t.a + 1}′ qui a été déplacée, mais sa vraie place n’est pas ${M.nom(t.b, t.c)}.` }[juge(t)]));
        if (r.lampeMoi) {
          if (t && !feu) { const non = refus(r); pan.append(el('p', 'eq-gros', non.length ? `${liste(non.map(nomDe))} n’est pas d’accord. Parlez-en.` : `Votre réponse : ${phrase(t)}. On attend l’accord de ${liste(jures(r).filter(i => F['o' + i] !== F.tir).map(nomDe))}.`)); }
          const n = t ? t.n + 1 : 1, d = L.deplace, bouge = d && (d.x !== images[d.k][0] || d.y !== images[d.k][1]), g = el('div', 'eq-rangee');
          g.append(bouge ? bouton(`Proposer ${d.k + 1}′ en ${M.nom(d.x, d.y)}`, 'eq-oui', () => place.ecrire({ tir: `3.${n}.${d.k}.${d.x}.${d.y}` })) : bouton('Proposer « Tout est juste »', 'eq-oui', () => place.ecrire({ tir: `3.${n}.-1.0.0` }))); if (bouge) g.append(bouton('Remettre', 'eq-non', () => { L.deplace = null; sc.images = images; sc.sel = -1; signe = ''; suite(); peindre(); })); pan.append(g);
        } else if (t && !feu) {
          const mien = F['o' + moi], oui = mien === F.tir; if (t.a >= 0) { sc = { ...nue(), cible: [t.b, t.c] }; } else sc = nue(); peindre();
          pan.append(el('p', 'eq-gros', oui ? 'D’accord. On attend les autres.' : mien === 'non:' + F.tir ? `Tu as demandé d’attendre. Explique pourquoi à ${nomDe(r.lampe)}.` : `${nomDe(r.lampe)} propose : ${phrase(t)}. D’accord ?`));
          if (!oui) { const g = el('div', 'eq-rangee'); g.append(bouton('D’accord', 'eq-oui', () => place.ecrire({ ['o' + moi]: F.tir }))); if (mien !== 'non:' + F.tir) g.append(bouton('Attends', 'eq-non', () => place.ecrire({ ['o' + moi]: 'non:' + F.tir }))); pan.append(g); }
        } else if (!r.lampeMoi) { if (!feu) pan.append(el('p', '', 'Prenez les gouttes une par une, à voix haute.')); sc = nue(); peindre(); }
        indice(pan, 'Deux points symétriques sont à la même distance du miroir, et le chemin de l’un à l’autre lui est perpendiculaire.');
      }
      manche = { suite }; suite();
    }

    function vueFin() {
      const mo = M.morceau(F.graine, 0), f = fauxReel(mo), c = el('div', 'eq-carte'), im = el('div', 'eq-lanternes'); for (let k = 0; k < 3; k++) im.append(Object.assign(new Image(), { src: I.on.src, alt: '' })); boite.classList.add('clair');
      c.append(im, el('h2', '', 'Vos trois ampoules brillent'), el('p', '', f ? 'La trace était truquée. Par un camarade, ou par le pirate lui-même ? Il n’y a que le complice qui le sait. Chacun peut dévoiler sa mission, ou garder son secret.' : 'La trace était juste. Un complice a peut-être hésité… Chacun peut dévoiler sa mission, ou garder son secret.'));
      const l = el('ul', 'eq-aveux'); for (const i of places()) { const li = el('li'), n = el('strong', '', nomDe(i)); li.style.setProperty('--c', COULEURS[i]); const comp = i === complice(); li.append(n, el('span', '', !F['d' + i] ? 'Garde son secret.' : F['c' + i] === 2 ? 'Avait refusé sa mission.' : comp ? (F.faux ? 'Complice du pirate : la goutte déplacée, c’était ici !' : 'Complice du pirate, mais n’a touché à rien.') : M.missions(F.graine)[i].replace(/^Fais /, 'Devait faire ').replace(/^Glisse/, 'Devait glisser'))); l.append(li); } c.append(l);
      if (!F['d' + moi]) c.append(bouton('Dévoiler ma mission', 'eq-oui', () => place.ecrire({ ['d' + moi]: 1 }))); if (options.surFin) c.append(bouton('Nouvelle partie', 'eq-non', options.surFin)); bloc(c);
    }

    function lumieres() { const g = groupe(), t = F.tir.split('.')[0]; let n = Math.max(0, Math.min(3, g - 2)); if (g >= 2 && g < 5 && manche && manche.s) { const r = role(g - 2), x = lireTir(g - 2); if (x && parti(r) && L.vuTir === F.tir && M.tirer(manche.s, x.a, x.b).fin === 'gagne') n++; } [...lum.children].forEach((i, k) => { i.src = k < n ? I.on.src : I.off.src; }); lum.title = `${n} ampoule${n > 1 ? 's' : ''} sur 3`; }
    function rendre() {
      if (ferme || !F) return; if (F['p' + moi] && F['p' + moi] !== place.jeton) { arreter(); bloc((() => { const c = el('div', 'eq-carte'); c.append(el('h2', '', 'Ta place a été reprise'), el('p', '', 'Un autre ordinateur joue maintenant à cette place.')); if (options.surFin) c.append(bouton('Retour', 'eq-oui', options.surFin)); return c; })()); return; }
      const g = groupe(), neuf = g + (g === 1 || g === 5 ? ':' + monEtape() : '');
      env.hidden = g < 1 || monEtape() < 2 || g > 6; lum.hidden = g < 2;
      if (g === 0 || g === 7) { boite.classList.remove('jeu'); if (g === 7 || g === 0) { sc = null; } vue = neuf; g ? vueFin() : vueSalon(); }
      else if (neuf !== vue) {
        vue = neuf; if (anim) cancelAnimationFrame(anim); anim = null; const v = boite.querySelector('.eq-voile'); if (v) v.remove(); boite.classList.remove('jeu', 'clair'); Object.assign(L, { vise: null, deplace: null, traits: [], points: [], indice: false, sel: 0 }); manche = null; sc = null;
        if (g === 1) vueEnveloppe(); else if (g < 5) { manche = { s: M.manche(F.graine, g - 2) }; const t = lireTir(g - 2); if (t && parti(role(g - 2)) && !L.enJeu) L.vuTir = F.tir; vueManche(g - 2); } else if (g === 5) vueSecret(); else vueVerif(); L.enJeu = true;
      } else if (manche && manche.suite) manche.suite(); else if (g === 1 || g === 5) { const p = corps.querySelector('.eq-attend'); if (p) p.textContent = `On attend ${liste(places().filter(i => F['s' + i] <= g).map(nomDe))}.`; }
      lumieres(); if (options.surEtat) options.surEtat({ ...F }, g);
    }
    const stop = place.ecouter(f => { F = f; rendre(); }, e => { liaison = e; boite.dataset.liaison = e; reseau.textContent = e === 'coupure' ? 'Connexion perdue, on réessaie…' : e === 'refus' ? 'La base refuse' : ''; });
    function arreter() { ferme = true; if (anim) cancelAnimationFrame(anim); stop && stop(); }
    if (ferme && stop) stop(); return { arreter, etat: () => ({ F, L, vue, sc, liaison }) };
  }
  racine.Equipe = { monter, NOMS, COULEURS };
})(this);
