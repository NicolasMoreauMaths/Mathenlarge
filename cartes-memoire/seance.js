/* Écrans : l'étagère des paquets, un paquet, la séance, l'écriture d'une carte. */
(function () {
  'use strict';
  const I = CarteIcones, P = Paquets, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const ecran = $('#ecran'), tete = $('#tete');
  const NIVEAUX = [['6eme', '6e'], ['5eme', '5e'], ['4eme', '4e'], ['3eme', '3e'], ['2nde', '2de'], ['1erestc', '1re'], ['1erespe', '1re spé']];
  const TAILLE = 12;                        // cartes par séance : 3 à 4 minutes
  const s = (n, mot, pl) => n + ' ' + (n > 1 ? pl || mot + 's' : mot);
  const plante = i => `cartes-memoire/images/plante-${String(i).padStart(2, '0')}.webp`;
  const melange = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[t[i], t[j]] = [t[j], t[i]]; } return t; };
  let margot = null; try { margot = window.Margot && Margot.anime($('#tete img'), { regard: true }); } catch (e) { }
  let niveau = P.niveau(), choix = null, touches = null;

  function pose(html, petit) {
    touches = null; tete.hidden = !!petit; document.body.classList.toggle('en-seance', petit === 'seance'); document.body.classList.toggle('sous-ecran', !!petit || !!choix); document.body.classList.toggle('choisi', !!niveau);
    $('#feuilles').innerHTML = ''; ecran.innerHTML = html; if (petit) scrollTo(0, 0);
    if (P.estMuet()) ecran.insertAdjacentHTML('afterbegin', '<p class="alerte">Ce navigateur ne garde rien en mémoire : tes cartes marcheront, mais ta progression sera perdue en fermant la page.</p>');
  }
  const minutes = n => Math.max(1, Math.round(n * .3)) + ' min';

  /* ---------- l'étagère ---------- */
  function etatTexte(c) {
    if (!c.total) return ['', 'Vide'];
    if (c.dues) return ['due', s(c.dues, 'carte') + ' à revoir'];
    if (!c.vues) return ['neuf', s(c.total, 'nouvelle carte', 'nouvelles cartes')];
    if (c.sues === c.total) return ['su', c.ancrees === c.total ? 'Su pour longtemps' : 'Tout est su'];
    return ['', `${c.sues} sur ${c.total} ${c.sues > 1 ? 'sues' : 'sue'}`];
  }
  function tuile(p, i) {
    const c = P.compte(p), [cl, t] = etatTexte(c), pct = c.total ? Math.round(100 * c.sues / c.total) : 0;
    return `<button class="paquet" data-i="${i}" ${choix ? `aria-pressed="${choix.has(p.nom)}"` : ''}>
      <span class="planche" style="--p:${pct}%"><img class="gris" src="${plante(p.plante)}" alt="" loading="lazy"><img class="vif" src="${plante(p.plante)}" alt="" loading="lazy">${choix ? `<i class="coche">${I.ok}</i>` : ''}</span>
      <span class="nom">${P.ech(p.nom)}</span><span class="etat ${cl}">${t}</span></button>`;
  }
  async function etagere() {
    const onglets = `<div class="niveaux" role="group" aria-label="Ta classe">${NIVEAUX.map(([k, n]) => `<button data-n="${k}" aria-pressed="${k === niveau}">${n}</button>`).join('')}</div>`;
    if (!niveau) {
      pose(`<section class="carte"><h2>Tu es en quelle classe ?</h2>${onglets}</section>`); brancheNiveaux(); return;
    }
    try { await P.charge(niveau); } catch (e) {
      pose(`${onglets}<section class="carte"><p>Les cartes n'ont pas pu être chargées. Vérifie ta connexion, puis réessaie.</p><p><button class="btn" id="re">Réessayer</button></p></section>`);
      brancheNiveaux(); $('#re').onclick = etagere; return;
    }
    const L = P.liste(niveau), dues = L.flatMap(p => p.cartes).filter(c => P.due(c.id)).length;
    let haut;
    if (choix) haut = `<section class="jour"><div class="texte"><h2>Choisis tes chapitres</h2><p>Touche tous les paquets à mélanger, puis révise-les ou imprime-les d'un coup.</p></div></section>`;
    else if (dues) haut = `<section class="jour"><img class="dos" src="cartes-memoire/images/morris-snakeshead.webp" alt=""><div class="texte"><h2>${s(dues, 'carte')} à revoir aujourd'hui</h2><p>Tous chapitres mélangés. Compte ${minutes(Math.min(dues, TAILLE))} environ.</p><button class="btn" id="go">${I.cartes}Réviser</button></div></section>`;
    else if (L.some(p => p.cartes.some(c => P.etat(c.id)))) haut = `<section class="jour"><img class="dos" src="cartes-memoire/images/morris-snakeshead.webp" alt=""><div class="texte"><h2>Rien à revoir aujourd'hui</h2><p>Tes cartes reviendront toutes seules. Si tu veux avancer, ouvre un nouveau paquet.</p></div></section>`;
    else if (niveau === '5eme') haut = `<section class="jour"><div class="texte"><h2>En 5e, tu écris tes propres cartes</h2><p>Il n'y a pas encore de paquets tout prêts pour la 5e. Écris une question et sa réponse : tu pourras les réviser ici et les imprimer.</p></div></section>`;
    else haut = `<section class="jour"><div class="texte"><h2>Choisis un paquet pour commencer</h2><p>Un paquet par chapitre, 2 ou 3 minutes chacun. La planche se colorie quand tu sais les cartes.</p></div></section>`;
    pose(`${onglets}${haut}
      <div class="outils">${choix ? `<button class="btn doux" id="tous">Tout choisir</button><button class="btn doux" id="fini">Annuler</button>` :
        `<button class="btn doux" id="ecrire">${I.ecrire}Écrire une carte</button>${niveau === '5eme' ? '' : `<button class="btn doux" id="mix">${I.melange}<span>Mélanger<span class="lg"> des chapitres</span></span></button>`}`}</div>
      <div class="etagere">${L.map(tuile).join('')}</div>
      ${choix ? `<div class="barre"><span id="nb"></span><button class="btn" id="rev">Réviser</button><button class="btn doux" id="imp">Imprimer</button></div>` : ''}`);
    brancheNiveaux();
    if ($('#go')) $('#go').onclick = () => seance(L.flatMap(p => p.cartes.map(c => ({ ...c, chap: p.nom }))).filter(c => P.due(c.id)), etagere);
    if ($('#ecrire')) $('#ecrire').onclick = () => ecrire();
    if ($('#mix')) $('#mix').onclick = () => { choix = new Set(); etagere(); };
    if (choix) {
      const maj = () => { const c = L.filter(p => choix.has(p.nom)), n = c.reduce((a, p) => a + p.cartes.length, 0); $('#nb').textContent = c.length ? s(c.length, 'paquet') + ', ' + s(n, 'carte') : 'Aucun paquet choisi'; $('#rev').disabled = $('#imp').disabled = !n; $$('.paquet').forEach(b => b.setAttribute('aria-pressed', choix.has(L[b.dataset.i].nom))); $('#tous').textContent = c.length === L.length ? 'Tout retirer' : 'Tout choisir'; };
      const prises = () => L.filter(p => choix.has(p.nom)).flatMap(p => p.cartes.map(c => ({ ...c, chap: p.nom })));
      $('#fini').onclick = () => { choix = null; etagere(); };
      $('#tous').onclick = () => { const tout = choix.size === L.length; choix = new Set(tout ? [] : L.map(p => p.nom)); maj(); };
      $('#rev').onclick = () => { const c = prises(); choix = null; seance(c, etagere); };
      $('#imp').onclick = () => { const c = prises(); imprimer(c, etagere); };
      $$('.paquet').forEach(b => b.onclick = () => { const n = L[b.dataset.i].nom; choix.has(n) ? choix.delete(n) : choix.add(n); maj(); }); maj();
    } else $$('.paquet').forEach(b => b.onclick = () => paquet(L[b.dataset.i].nom));
    try { window.MelReviser && MelReviser.maj && MelReviser.maj(); } catch (e) { }
  }
  function brancheNiveaux() { $$('[data-n]').forEach(b => b.onclick = () => { niveau = P.niveau(b.dataset.n); choix = null; etagere(); }); }

  /* ---------- un paquet ---------- */
  function paquet(nom) {
    const p = P.liste(niveau).find(x => x.nom === nom); if (!p) return etagere();
    const c = P.compte(p), cartes = p.cartes.map(k => ({ ...k, chap: p.nom })), [, t] = etatTexte(c), pct = c.total ? Math.round(100 * c.sues / c.total) : 0;
    const nomEtat = id => { const e = P.etat(id); return !e ? 'Nouvelle' : P.due(id) ? 'À revoir' : e[0] === 0 ? 'À revoir demain' : 'Sue'; };
    pose(`<p><button class="btn doux" id="ret">${I.retour}Tous les paquets</button></p>
      <section class="carte ouvert"><span class="planche grande" style="--p:${pct}%"><img class="gris" src="${plante(p.plante)}" alt=""><img class="vif" src="${plante(p.plante)}" alt=""></span>
      <div><h2>${P.ech(p.nom)}</h2><p class="resume">${c.total ? s(c.total, 'carte') + (c.vues ? '. ' + (c.dues || c.sues === c.total ? t : `${c.sues} ${c.sues > 1 ? 'sues' : 'sue'}, ${c.nouvelles} ${c.nouvelles > 1 ? 'nouvelles' : 'nouvelle'}`) + '.' : ', environ ' + minutes(c.total) + '.') : 'Aucune carte pour le moment.'}</p>
      </div><div class="actions">${c.total ? `<button class="btn" id="go">${I.cartes}${c.dues || c.nouvelles ? 'Réviser' : 'Réviser quand même'}</button><button class="btn doux" id="imp">${I.imprimer}Imprimer</button>` : ''}<button class="btn doux" id="aj">${I.plus}Ajouter ma carte</button></div></section>
      ${c.total ? `<h2 class="sous">Toutes les cartes du paquet</h2><div class="table">${cartes.map(k => `<details class="ligne"><summary><div class="face-q">${P.recto(k)}</div><small>${nomEtat(k.id)}</small></summary><div class="face-r">${P.verso(k)}</div>${k.perso ? `<p class="mien"><button class="btn doux" data-mod="${k.id}">${I.ecrire}Modifier</button><button class="btn doux" data-sup="${k.id}">${I.supprimer}Supprimer</button></p>` : ''}</details>`).join('')}</div>` : ''}`, 'paquet');
    $('#ret').onclick = etagere; if ($('#go')) $('#go').onclick = () => seance(cartes, () => paquet(nom)); if ($('#imp')) $('#imp').onclick = () => imprimer(cartes, () => paquet(nom));
    $('#aj').onclick = () => ecrire(null, nom);
    $$('[data-mod]').forEach(b => b.onclick = () => ecrire(P.memoire().perso.find(x => x.id === b.dataset.mod), nom));
    $$('[data-sup]').forEach(b => b.onclick = () => { if (b.dataset.sur) { P.efface(b.dataset.sup); paquet(nom); } else { b.dataset.sur = 1; b.innerHTML = I.supprimer + 'Oui, supprimer'; } });
  }

  /* ---------- la séance ---------- */
  function ajuste(face) {
    const c = $('.corps', face); if (!c) return; let t = 1.5, k = 1.2;
    const met = () => { c.style.fontSize = t + 'rem'; c.style.setProperty('--k', k); };
    met(); while ((c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1 || $$('.code', c).some(x => x.scrollWidth > x.clientWidth) || $$('.katex', c).some(x => x.getBoundingClientRect().width / (x.closest('[data-e]') || { dataset: { e: 1 } }).dataset.e > c.clientWidth)) && t > .8) { t -= .06; k = Math.max(.55, k - .055); met(); }
  }
  window.CarteAjuste = ajuste;

  function seance(toutes, fin) {
    // d'abord les cartes à revoir, puis les nouvelles, puis le reste si on insiste
    const d = melange(toutes.filter(c => P.due(c.id))), nv = toutes.filter(c => !P.etat(c.id)), r = melange(toutes.filter(c => P.etat(c.id) && !P.due(c.id)));
    const chapitres = new Set(toutes.map(c => c.chap)); if (chapitres.size > 1) melange(nv);
    const utile = d.concat(nv), file = (utile.length ? utile : r).slice(0, TAILLE), total = file.length;
    let faites = 0, retournee = false, bloque = false, histo = [], dit = new Map();
    pose(`<div class="haut-seance"><button class="btn doux" id="quit">${I.retour}Arrêter</button><div class="avance" role="progressbar" aria-valuemin="0" aria-valuemax="${total}"><i></i></div><button class="btn doux rond" id="undo" aria-label="Revenir à la carte précédente" title="Carte précédente" disabled>${I.annuler}</button></div>
      <div class="tapis"><div class="pile" id="pile"></div></div>
      <div class="reponses" id="rep"></div><p class="aide" id="aide"></p>`, 'seance');
    const pile = $('#pile'), rep = $('#rep'), aide = $('#aide'); let el, tour;
    $('#quit').onclick = fin; $('#undo').onclick = annule;

    function montre(depuis) {
      if (!file.length) return bilan();
      const c = file[0]; retournee = false; bloque = false;
      pile.dataset.reste = Math.min(3, file.length);
      pile.innerHTML = `<div class="tenue"><div class="tourne"><article class="face avant"><img class="frise" src="${plante(c.plante)}" alt=""><h3>${P.ech(c.chap || c.chapitre)}</h3><div class="corps">${P.recto(c)}</div></article>
        <article class="face arriere" aria-hidden="true"><h3>Réponse</h3><div class="corps">${P.verso(c)}</div></article></div><b class="tampon oui">Je savais</b><b class="tampon non">À revoir</b></div>`;
      el = $('.tenue', pile); tour = $('.tourne', pile); $$('.face', pile).forEach(ajuste);
      if (depuis) { el.classList.add('entre'); el.addEventListener('animationend', () => el.classList.remove('entre'), { once: true }); }
      const av = $('.avance'); av.setAttribute('aria-valuenow', faites); $('i', av).style.width = 100 * faites / total + '%'; $('#undo').disabled = !histo.length;
      boutons(); gestes();
    }
    function boutons() {
      rep.innerHTML = retournee ? `<button class="btn rep-non" id="non">${I.annuler}À revoir</button><button class="btn rep-oui" id="oui">${I.ok}Je savais</button>` : `<button class="btn" id="tourner">${I.tourner}Voir la réponse</button>`;
      aide.innerHTML = retournee ? 'Glisse la carte à droite si tu savais, à gauche sinon.<span class="clav"> Au clavier : flèches ← et →.</span>' : 'Réponds d\'abord de tête, puis touche la carte.<span class="clav"> Au clavier : barre d\'espace.</span>';
      if (retournee) { $('#non').onclick = () => juge(false); $('#oui').onclick = () => juge(true); } else $('#tourner').onclick = retourne;
    }
    function retourne() { if (bloque) return; retournee = !retournee; tour.classList.toggle('vu', retournee); $('.arriere', tour).setAttribute('aria-hidden', !retournee); $('.avant', tour).setAttribute('aria-hidden', retournee); boutons(); }
    function juge(savais) {
      if (bloque || !retournee) return; bloque = true;
      const c = file[0], avant = P.etat(c.id);
      histo.push({ file: file.slice(), faites, id: c.id, etat: avant && avant.slice(), dit: new Map(dit) });
      P.repond(c.id, savais); if (!dit.has(c.id)) dit.set(c.id, savais);
      file.shift(); if (savais) faites++; else file.splice(Math.min(4, file.length), 0, c);
      el.classList.add(savais ? 'part-d' : 'part-g'); el.style.transform = '';
      setTimeout(() => { if (pile.isConnected) montre(true); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 260);
    }
    function annule() { const h = histo.pop(); if (!h || bloque) return; file.splice(0, file.length, ...h.file); faites = h.faites; dit = h.dit; P.remet(h.id, h.etat); montre(true); }
    function gestes() {
      let x0, y0, dx = 0, actif = false, id;
      el.onpointerdown = e => { if (bloque || e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; actif = true; id = e.pointerId; };
      el.onpointermove = e => {
        if (!actif || e.pointerId !== id) return; dx = e.clientX - x0;
        if (Math.abs(dx) < 8) return; if (!el.classList.contains('tire')) { el.classList.add('tire'); try { el.setPointerCapture(id); } catch (x) { } }
        const k = retournee ? 1 : .18; el.style.transform = `translateX(${dx * k}px) rotate(${dx * k * .04}deg)`;
        el.style.setProperty('--oui', retournee ? Math.min(1, Math.max(0, dx / 90)) : 0); el.style.setProperty('--non', retournee ? Math.min(1, Math.max(0, -dx / 90)) : 0);
      };
      const lache = e => {
        if (!actif) return; actif = false; el.classList.remove('tire'); el.style.setProperty('--oui', 0); el.style.setProperty('--non', 0);
        if (e.type === 'pointerup' && retournee && Math.abs(dx) > 80) return juge(dx > 0);
        el.style.transform = ''; if (e.type === 'pointerup' && Math.abs(dx) < 8 && Math.abs(e.clientY - y0) < 8) retourne();
      };
      el.onpointerup = lache; el.onpointercancel = lache;
    }
    touches = e => {
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown') { if (e.key === ' ' || !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) retourne(); } }
      else if (e.key === 'ArrowRight') juge(true); else if (e.key === 'ArrowLeft') juge(false); else if (e.key === 'Escape') fin();
    };
    function bilan() {
      const ok = [...dit.values()].filter(Boolean).length, n = dit.size, frais = P.liste(niveau).flatMap(p => p.cartes), encore = toutes.filter(c => P.due(c.id) || !P.etat(c.id));
      const dem = MelCartesRappel.jour(1), nd = frais.filter(c => { const e = P.etat(c.id); return e && e[1] === dem; }).length;
      pose(`<section class="carte bilan"><img class="dos" src="cartes-memoire/images/morris-snakeshead.webp" alt=""><div><h2>${ok === n ? 'Tu savais tout !' : 'Séance terminée'}</h2>
        <p>${ok === n ? s(n, 'carte') + ' sans une erreur.' : `${ok} sur ${n} du premier coup. Tu as revu les autres jusqu'à les savoir.`}</p>
        <p>${nd ? `Reviens demain : ${s(nd, 'carte')} à revoir. C'est ce qui fait tenir le cours en mémoire.` : 'Tes cartes reviendront au bon moment.'}</p>
        <div class="actions">${encore.length ? `<button class="btn" id="enc">Encore ${s(Math.min(TAILLE, encore.length), 'carte')}</button>` : ''}<button class="btn ${encore.length ? 'doux' : ''}" id="ret">Tous les paquets</button></div></div></section>`);
      if ($('#enc')) $('#enc').onclick = () => seance(encore, fin); $('#ret').onclick = etagere;
      try { margot && margot.humeur && margot.humeur('contente', 2500); } catch (e) { }
    }
    montre();
  }
  addEventListener('keydown', e => { if (touches && !e.ctrlKey && !e.metaKey && !e.altKey) touches(e); });
  let att; addEventListener('resize', () => { clearTimeout(att); att = setTimeout(() => $$('.pile .face').forEach(ajuste), 150); });

  /* ---------- écrire une carte ---------- */
  function ecrire(carte, nom) {
    const chap = P.liste(niveau).filter(p => p.theme !== 'perso').map(p => p.nom), cc = carte ? carte.chapitre : nom, sort = () => nom ? paquet(nom) : etagere();
    pose(`<p><button class="btn doux" id="ret">${I.retour}Retour</button></p><section class="carte"><h2>${carte ? 'Modifier ma carte' : 'Écrire une carte'}</h2>
      <form id="f"><div class="deux"><label class="papier">La question<textarea id="q" maxlength="240" rows="4" placeholder="Que vaut la somme des angles d'un triangle ?" required>${carte ? P.ech(carte.q) : ''}</textarea></label>
      <label class="papier creme">La réponse<textarea id="r" maxlength="320" rows="4" placeholder="180°" required>${carte ? P.ech(carte.r) : ''}</textarea></label></div>
      <div class="signes" role="group" aria-label="Signes mathématiques">${['²', '³', '×', '÷', '√(', '3/4', 'π', '°', '≤', '≥', '≠'].map(x => `<button type="button" data-s="${x}">${x === '3/4' ? '<sup>3</sup>⁄<sub>4</sub>' : x === '√(' ? '√' : x}</button>`).join('')}</div>
      <div class="apercu" id="ap" hidden></div>
      ${chap.length ? `<label class="rang">Ranger dans <select id="ch"><option value="">Mes cartes à moi</option>${chap.map(c => `<option ${c === cc ? 'selected' : ''}>${P.ech(c)}</option>`).join('')}</select></label>` : ''}
      <div class="actions"><button class="btn">${I.ok}Garder cette carte</button></div><p id="msg" role="status"></p></form></section>`, 'ecrire');
    const q = $('#q'), r = $('#r'), ap = $('#ap'); let der = q; $('#ret').onclick = sort;
    const maj = () => { const c = { q: q.value, r: r.value, x: '', perso: true }; ap.hidden = !/[\/√^$]/.test(q.value + r.value); ap.innerHTML = '<b>Aperçu</b>' + P.recto(c) + P.verso(c); };
    [q, r].forEach(t => { t.onfocus = () => { der = t; }; t.oninput = maj; }); maj();
    $$('[data-s]').forEach(b => b.onclick = () => { const v = b.dataset.s; der.focus(); der.setRangeText(v, der.selectionStart, der.selectionEnd, 'end'); if (v === '3/4') { der.selectionStart = der.selectionEnd - 3; } maj(); });
    $('#f').onsubmit = e => {
      e.preventDefault(); if (!q.value.trim() || !r.value.trim()) { $('#msg').textContent = 'Il faut une question et une réponse.'; return; }
      const o = { id: carte && carte.id, niveau, chapitre: $('#ch') ? $('#ch').value : '', q: q.value.trim(), r: r.value.trim() };
      if (!P.ecris(o)) { $('#msg').textContent = 'La carte n\'a pas pu être gardée sur cet appareil.'; return; }
      if (carte) return sort();
      q.value = r.value = ''; maj(); $('#msg').textContent = 'Carte rangée. Tu peux en écrire une autre.'; q.focus();
    };
    q.focus({ preventScroll: true });
  }

  /* ---------- imprimer ---------- */
  function imprimer(cartes, fin) {
    let mode = 'long', deco = true;
    pose(`<p><button class="btn doux" id="ret">${I.retour}Retour</button></p><section class="carte"><h2>Imprimer ${s(cartes.length, 'carte')}</h2>
      <fieldset class="modes"><legend>Comment ton imprimante tourne-t-elle la feuille ?</legend>
      ${[['long', I.livre, 'Recto verso, bord long', 'La feuille tourne comme une page de livre. C\'est le réglage habituel.'], ['court', I.calendrier, 'Recto verso, bord court', 'La feuille se soulève vers le haut, comme un calendrier mural.'], ['plier', I.ciseaux, 'Sans recto verso', 'Question et réponse sont côte à côte. Tu découpes, puis tu plies.']].map(([k, ic, t, d]) => `<label><input type="radio" name="m" value="${k}" ${k === mode ? 'checked' : ''}>${ic}<b>${t}</b><span>${d}</span></label>`).join('')}</fieldset>
      <p id="consigne"></p><label class="case"><input type="checkbox" id="deco" checked> Imprimer les petites plantes</label>
      <div class="actions"><button class="btn" id="go">${I.imprimer}Imprimer</button></div></section><div class="apercus" id="apc"></div>`, 'imprimer');
    const maj = () => {
      const f = CarteImpression(cartes, mode, deco, plante), nb = f.pages.length, feuilles = mode === 'plier' ? nb : nb / 2;
      $('#consigne').innerHTML = `<b>${s(feuilles, 'feuille')} A4.</b> ` + (mode === 'plier' ? 'Dans la fenêtre d\'impression, garde l\'échelle à 100 %. Découpe sur les pointillés, puis plie au milieu, texte à l\'extérieur.' : `Dans la fenêtre d'impression, choisis « recto verso », puis « retourner sur le bord ${mode} », et garde l'échelle à 100 %. ${feuilles > 1 ? 'Essaie d\'abord avec les pages 1 et 2 pour vérifier que chaque réponse tombe derrière sa question.' : ''}`);
      $('#apc').innerHTML = '<h2 class="sous">Aperçu</h2>'; const z = document.createElement('div'); z.className = 'vignettes'; $('#apc').append(z);
      f.pages.slice(0, 2).forEach((pg, i) => { const v = document.createElement('div'); v.className = 'vignette'; v.append(pg.cloneNode(true)); const l = document.createElement('small'); l.textContent = mode === 'plier' ? 'Page ' + (i + 1) : i ? 'Verso' : 'Recto'; const g = document.createElement('div'); g.append(v, l); z.append(g); });
    };
    $('#ret').onclick = fin; $$('[name=m]').forEach(b => b.onchange = () => { mode = b.value; maj(); }); $('#deco').onchange = e => { deco = e.target.checked; maj(); };
    $('#go').onclick = async () => { await Promise.all($$('#feuilles img').map(i => i.decode().catch(() => { }))); print(); };
    document.fonts.ready.then(maj);
  }

  if (niveau && !NIVEAUX.some(n => n[0] === niveau)) niveau = null;
  etagere();
})();
