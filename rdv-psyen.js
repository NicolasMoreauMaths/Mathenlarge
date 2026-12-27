/* ══════════════════════════════════════════════════════════════════════
   PRENDRE RENDEZ-VOUS AVEC LA PSY-EN : la fenêtre de l'élève (apres-la-3e.html).
   S'ouvre avec tout élément [data-rdv], ou en arrivant sur la page avec #rdv. Demande rdv-psyen-commun.js et rdv-psyen.css.

   Simples requêtes HTTPS sans connexion, comme compte-eleve.js. Rien n'est enregistré sur l'appareil.
   En ligne, sous le code de l'élève et sans nom (règles : mission-cv-firestore.rules) :
     rdvDemandes/{code} : sujets, texte, disponibilités. Seul le professeur peut le lire, même l'élève ne le relit pas.
     rdvSuivi/{code}    : où en est la demande (reçue, date et lieu fixés, d'autres créneaux demandés, faite).
   ══════════════════════════════════════════════════════════════════════ */
'use strict';
(() => {
  const R = window.RDV_PSYEN, TEST = /[?&]emulateur=1\b/.test(location.search), RACINE = `projects/${TEST ? 'demo-mission-cv' : 'mission-cv'}/databases/(default)/documents`;
  const BASE = `${TEST ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1`, CLE_API = 'AIzaSyAJmjPrSDwXJ4ySZnWym6cAw1RCOXHPwww';
  /* Le mail au professeur : même service et même modèle que les devoirs maison (dm-eleve.js). null : aucun mail. */
  const MAIL = { script: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js', cle: '1YKIi4or8eaRiVBZb', service: 'service_ze2yuu9', modele: 'template_3talbpa' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normaliser = c => { const m = String(c || '').toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '').match(/^([A-Z]+?)(\d{4})([A-Z]{2})$/); return m ? `${m[1]}-${m[2]}-${m[3]}` : ''; };
  const $ = s => boite.querySelector(s), $$ = s => [...boite.querySelectorAll(s)];
  let boite = null, avant = null, F = null, sens = 0;
  const neuf = () => ({ vue: 'code', code: '', suivi: null, sujets: [], texte: '', L: new Set(), sem: 0, seuls: false, occupe: false });

  /* ── En ligne ── */
  const erreur = type => Object.assign(new Error(type), { type });
  async function demander(adresse, o = {}) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000); let r, j = null;
    try { r = await fetch(`${BASE}/${adresse}${adresse.includes('?') ? '&' : '?'}key=${CLE_API}`, { cache: 'no-store', ...o, signal: stop.signal }); j = await r.json().catch(() => null); } catch (e) { throw erreur('reseau'); } finally { clearTimeout(t); }
    if (r.ok && j) return j; /* une page de filtre du collège n'est pas une réponse de la base */
    throw erreur(!j || !j.error ? 'reseau' : r.status === 404 ? 'inconnu' : r.status === 403 ? 'refus' : 'reseau');
  }
  async function lireSuivi(c) {
    let d; try { d = await demander(`${RACINE}/rdvSuivi/${c}`); } catch (e) { if (e.type === 'inconnu') return null; throw e; }
    const f = d.fields || {}, t = x => (x || {}).stringValue || '', q = x => x && x.timestampValue ? new Date(x.timestampValue) : null;
    return { etat: t(f.etat), le: q(f.le), quand: q(f.quand), lieu: t(f.lieu), mot: t(f.mot) };
  }
  const nom = c => `${RACINE}/${c}/${F.code}`, LE = { updateTransforms: [{ fieldPath: 'le', setToServerValue: 'REQUEST_TIME' }] };
  const ecrire = writes => demander(`${RACINE}:commit`, { method: 'POST', body: JSON.stringify({ writes }) });
  const recue = () => ({ update: { name: nom('rdvSuivi'), fields: { etat: { stringValue: 'recue' } } }, ...LE });
  function envoyer() {
    const cr = { stringValue: [...F.L].sort().join(' ') };
    /* Changer seulement ses créneaux : la demande déjà écrite ne bouge pas */
    if (F.seuls) return ecrire([{ update: { name: nom('rdvDemandes'), fields: { creneaux: cr } }, updateMask: { fieldPaths: ['creneaux'] }, currentDocument: { exists: true }, ...LE }, recue()]);
    return ecrire([{ update: { name: nom('rdvDemandes'), fields: { sujets: { arrayValue: { values: F.sujets.map(s => ({ stringValue: s })) } }, texte: { stringValue: F.texte }, creneaux: cr } }, ...LE }, recue()]);
  }
  const annuler = () => ecrire([{ delete: nom('rdvDemandes') }, { delete: nom('rdvSuivi') }]);
  /* Le mail dit seulement qu'une demande attend : ni le texte, ni le code. S'il ne part pas, la demande est quand même arrivée. */
  async function prevenir(quoi) {
    if (!MAIL || !(/(^|\.)mathenlarge\.fr$/.test(location.hostname) || window.__essaiNotif)) return;
    try {
      if (!window.emailjs) await new Promise((ok, non) => { const s = document.createElement('script'); s.src = MAIL.script; s.onload = ok; s.onerror = non; document.head.appendChild(s); });
      await window.emailjs.send(MAIL.service, MAIL.modele, { dm_titre: 'Rendez-vous Psy-EN', nom: quoi, prenom: '', classe: 'orientation', date_envoi: new Date().toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }), reponses_texte: 'Un élève demande un rendez-vous avec la Psy-EN. Ouvrez le lien pour lire sa demande et la traiter dans votre espace.', lien_correction: new URL('espace-prof.html?vue=rdv', location.href).href, donnees_json: '-' }, { publicKey: MAIL.cle });
    } catch (e) { console.warn('Mail d’avis non parti', e); }
  }
  const DIT = { reseau: 'Pas de réponse d’Internet. Vérifie ta connexion, puis réessaie.', refus: 'Les demandes de rendez-vous ne sont pas encore ouvertes sur le site. En attendant, parle directement à ton professeur.' };

  /* ── Écrans ── */
  const ETAPES = ['Ton code', 'Ta demande', 'Tes créneaux', 'Relire et envoyer'], RANG = { code: 0, demande: 1, creneaux: 2, relire: 3 };
  const AIDE = '<p class="rdv-aide">Tu vas mal, ou quelqu’un te fait du mal&nbsp;? N’attends pas le rendez-vous. Parles-en à un adulte du collège, ou appelle le <a href="tel:3018">3018</a> (harcèlement, problèmes en ligne) ou le <a href="tel:119">119</a> (danger à la maison ou ailleurs). C’est gratuit et confidentiel.</p>';
  const pied = (retour, suite) => `<p class="rdv-dit" role="alert"></p><div class="rdv-pied">${retour ? `<button type="button" class="btn fantome" data-r="${retour[0]}">${retour[1]}</button>` : '<span></span>'}${suite ? `<button type="button" class="btn or" data-r="${suite[0]}">${suite[1]}</button>` : ''}</div>`;
  const VUES = {
    code: () => `<p>La <b>Psy-EN</b> est la psychologue de l’Éducation nationale qui vient au collège. Elle t’aide à réfléchir à ton orientation. Ce n’est pas réservé à ceux qui ont des problèmes, et c’est gratuit.</p>
      <p>Ici, tu demandes un rendez-vous, ou tu regardes où en est ta demande.</p>
      <label class="rdv-champ" for="rdv-code">Écris ton code personnel</label><input id="rdv-code" class="rdv-code" placeholder="LOUTRE-1234-AB" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" value="${esc(F.code)}">
      <p class="rdv-petit">C’est le code donné par ton professeur, le même que pour les devoirs maison et la Pause Maths. Tu ne l’as plus&nbsp;? Demande-le-lui.</p>${pied(null, ['ouvrir', 'Continuer →'])}`,
    demande: () => `<fieldset class="rdv-sujets"><legend class="rdv-champ">De quoi veux-tu parler&nbsp;? <small>Coche une ou plusieurs cases.</small></legend>${R.SUJETS.map(([k, t]) => `<label><input type="checkbox" value="${k}" ${F.sujets.includes(k) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <label class="rdv-champ" for="rdv-texte">Tu veux préciser&nbsp;? <small>Quelques phrases suffisent. Tu peux laisser vide.</small></label><textarea id="rdv-texte" maxlength="${R.TEXTE}" placeholder="Exemple : j’hésite entre une 2nde générale et un bac pro.">${esc(F.texte)}</textarea>
      <p class="rdv-petit"><span id="rdv-reste"></span></p>
      <div class="rdv-qui"><b>Qui va lire&nbsp;?</b> Ton professeur, qui transmet ta demande à la Psy-EN. Personne d’autre. N’écris pas ton nom, ton code suffit. Si c’est personnel, ne raconte rien ici : tu en parleras pendant le rendez-vous.</div>${AIDE}${pied(['v:code', '← Retour'], ['v:creneaux', 'Choisir mes créneaux →'])}`,
    creneaux: () => { const S = R.prochaines(); return `<p>Regarde ton emploi du temps, puis touche <b>tous les moments où tu peux venir</b> : heure de permanence, pause de midi, avant ou après tes cours. Plus tu en donnes, plus c’est facile de te trouver un rendez-vous. Il en faut <b>au moins ${R.MIN}</b>.</p>
      <div class="rdv-onglets" role="group" aria-label="Semaine affichée">${S.map((s, i) => `<button type="button" data-r="s:${i}" aria-pressed="${i === F.sem}">Semaine du ${jourMois(s[0].d)}</button>`).join('')}</div>
      <div class="rdv-compte"><b id="rdv-n" aria-live="polite"></b><button type="button" class="rdv-lien" data-r="copier"></button><button type="button" class="rdv-lien" data-r="vider">Tout effacer</button></div>
      <div class="rdv-semaines">${S.map((s, i) => `<div class="rdv-sem ${i === F.sem ? '' : 'autre'}"><h3>Semaine du ${jourMois(s[0].d)}</h3><div class="rdv-grille">${grille(s)}</div></div>`).join('')}</div>
      ${pied(F.seuls ? ['v:suivi', '← Retour'] : ['v:demande', '← Retour'], ['v:relire', 'Relire →'])}`; },
    relire: () => `<p>Relis, puis envoie. Rien n’est encore parti.</p><dl class="rdv-relire">${F.seuls ? '' : `<dt>Tu veux parler de</dt><dd>${F.sujets.map(k => esc(R.sujet(k))).join('<br>')}</dd>${F.texte ? `<dt>Tu précises</dt><dd class="rdv-mot">${esc(F.texte)}</dd>` : ''}`}<dt>Tu peux venir</dt><dd>${R.enClair([...F.L]).join('<br>')}</dd></dl>${F.seuls ? '<p class="rdv-petit">Le reste de ta demande ne change pas.</p>' : ''}
      ${pied(['v:creneaux', '← Corriger'], ['envoyer', 'Envoyer ma demande'])}`,
    parti: () => `<div class="rdv-parti"><i aria-hidden="true">✓</i><h3>Ta demande est partie&nbsp;!</h3><p>Ton professeur va la lire et te trouver un rendez-vous parmi tes créneaux.</p><p><b>Pour voir la réponse, reviens ici dans quelques jours</b> : clique sur « Prendre rendez-vous avec la Psy-EN » et écris ton code.</p></div>${pied(['v:suivi', 'Voir ma demande'], ['fermer', 'Terminer'])}`,
    suivi: () => {
      const s = F.suivi, q = s.quand && R.quandDit(s.quand), passe = s.etat === 'fixe' && s.quand && +s.quand + 36e5 < Date.now(), mot = s.mot ? `<div class="rdv-prof"><b>Le mot de ton professeur</b>${esc(s.mot)}</div>` : '', vieux = s.le && Date.now() - s.le > 15 * 864e5;
      const changer = `<div class="rdv-choix"><button type="button" class="btn" data-r="seuls">${s.etat === 'autres' ? 'Proposer d’autres créneaux' : 'Changer mes créneaux'}</button><button type="button" class="btn fantome" data-r="refaire">Refaire toute ma demande</button><button type="button" class="btn fantome rdv-non" data-r="annuler">Annuler ma demande</button></div>`;
      if (s.etat === 'fixe' && !passe) return `<div class="rdv-billet"><small>Ton rendez-vous avec la Psy-EN</small><b>${q.jour}</b><strong>à ${q.heure}</strong><span>${s.lieu ? 'Lieu : ' + esc(s.lieu) : 'Demande le lieu à ton professeur.'}</span></div>${mot}<p><b>Note-le dans ton agenda.</b> Tu ne peux plus venir&nbsp;? Préviens ton professeur le plus tôt possible.</p>${pied(null, ['fermer', 'Fermer'])}`;
      if (s.etat === 'fixe' || s.etat === 'fait') return `<div class="rdv-etat fait"><b>${passe ? `Ton rendez-vous était le ${q.jour} à ${q.heure}.` : 'Ton rendez-vous a eu lieu.'}</b><p>Tu as encore des questions&nbsp;? Tu peux demander un autre rendez-vous.</p></div>${pied(['fermer', 'Fermer'], ['refaire', 'Nouvelle demande →'])}`;
      if (s.etat === 'autres') return `<div class="rdv-etat autres"><b>Il faut d’autres créneaux</b><p>Aucun de tes moments ne convient. Ta demande est toujours là : propose d’autres moments.</p></div>${mot}${changer}${pied(['fermer', 'Fermer'])}`;
      return `<div class="rdv-etat"><b>Ta demande est bien arrivée</b><p>Envoyée le ${s.le ? R.quandDit(s.le).jour : ''}. Ton professeur ne l’a pas encore traitée. Reviens voir dans quelques jours.</p>${vieux ? '<p>Elle date un peu : change tes créneaux s’ils sont passés, et parles-en à ton professeur.</p>' : ''}</div>${changer}${pied(['fermer', 'Fermer'])}`;
    },
    annulee: () => `<div class="rdv-etat fait"><b>Ta demande est annulée</b><p>Elle est effacée. Tu peux en refaire une quand tu veux.</p></div>${pied(['fermer', 'Fermer'], ['refaire', 'Nouvelle demande →'])}`
  };
  const jourMois = d => R.jourDit(d).split(' ').slice(1).join(' ');
  const court = n => n.slice(0, 3) + '.';
  function grille(s) {
    return `<span></span>${s.map(j => `<b class="${j.ferme ? 'ferme' : ''}"><span class="long">${j.nom}</span><span class="court">${court(j.nom)}</span> ${j.d.getDate()}</b>`).join('')}` + R.HEURES.map((h, i) => `<i>${h} h</i>${s.map(j => {
      if (j.ferme) return i ? '' : `<span class="rdv-ferme" style="grid-row:span ${R.HEURES.length}">${j.ferme}</span>`;
      if (!j.heures.includes(h)) return h === 12 ? `<span class="rdv-ferme" style="grid-row:span ${R.HEURES.length - j.heures.length}">pas cours</span>` : '';
      const c = R.creneau(j.cle, h); return `<button type="button" data-h="${c}" aria-pressed="${F.L.has(c)}" aria-label="${R.jourDit(j.d)}, de ${h} h à ${h + 1} h"></button>`; }).join('')}`).join('');
  }
  function compter() {
    const n = F.L.size, z = $('#rdv-n'); if (!z) return; z.textContent = n < R.MIN ? `${n} choisi${n > 1 ? 's' : ''}, encore ${R.MIN - n}` : `${n} moments choisis`; z.className = n < R.MIN ? '' : 'bon';
    const S = R.prochaines(), b = $('[data-r=copier]'), large = innerWidth >= 1000, k = large ? 0 : F.sem; $('[data-r=vider]').hidden = !n;
    b.hidden = S.length < 2 || !S[k].some(j => j.heures.some(h => F.L.has(R.creneau(j.cle, h)))); b.textContent = large ? 'Copier la 1re semaine sur la 2e' : 'Copier sur l’autre semaine';
  }
  const dit = t => { const d = $('.rdv-dit'); if (d) { d.textContent = t || ''; if (t) d.scrollIntoView({ block: 'nearest' }); } };
  function peindre() {
    const k = RANG[F.vue]; boite.dataset.vue = F.vue;
    boite.querySelector('.rdv-corps').innerHTML = (k !== undefined && !F.seuls ? `<ol class="rdv-etapes" aria-label="Étape ${k + 1} sur 4">${ETAPES.map((t, i) => `<li class="${i === k ? 'la' : i < k ? 'fait' : ''}"><i>${i < k ? '✓' : i + 1}</i><span>${t}</span></li>`).join('')}</ol>` : '') + VUES[F.vue]();
    boite.querySelector('.rdv-boite').scrollTop = 0; compter(); reste();
    const c = F.vue === 'code' && matchMedia('(hover:hover)').matches ? $('#rdv-code') : $('.rdv-tete h2'); if (c) c.focus();
  }
  const reste = () => { const r = $('#rdv-reste'), t = $('#rdv-texte'); if (r) r.textContent = t.value.length > R.TEXTE - 150 ? `Encore ${R.TEXTE - t.value.length} caractères.` : ''; };
  const garder = () => { const t = $('#rdv-texte'); if (t) { F.texte = t.value.replace(/[<>]/g, ' ').trim(); F.sujets = $$('.rdv-sujets input:checked').map(x => x.value); } };
  function voir(v) {
    if (F.vue === 'demande') { garder(); if (v === 'creneaux') { if (!F.sujets.length) return dit('Coche au moins un sujet pour continuer.'); if (F.sujets.length === 1 && F.sujets[0] === 'autre' && !F.texte) return dit('Tu as coché « Autre chose » : écris en une phrase de quoi il s’agit. Si c’est personnel, écris seulement « C’est personnel ».'); } }
    if (F.vue === 'creneaux' && v === 'relire' && F.L.size < R.MIN) return dit(`Il faut au moins ${R.MIN} moments. Il t’en manque ${R.MIN - F.L.size}. Pense aux heures de permanence et à la pause de midi.`);
    F.vue = v; peindre();
  }
  /* Une action en ligne : un seul clic à la fois, et l'erreur s'affiche au-dessus des boutons */
  async function enLigne(b, f) {
    if (F.occupe) return; const la = F, t = b.textContent; F.occupe = true; b.disabled = true; b.textContent = 'Un instant…'; dit('');
    try { await f(la); } catch (e) { if (F !== la || !boite) return; console.warn(e); dit(e.dit || DIT[e.type] || DIT.reseau); if (b.isConnected) { b.disabled = false; b.textContent = t; } } finally { la.occupe = false; }
  }
  /* La base a refusé : la demande a changé d'état depuis (rendez-vous fixé, demande effacée) ? On montre l'état réel. */
  async function relireEtat(la, e) { if (e.type !== 'refus' && e.type !== 'inconnu') throw e; const s = await lireSuivi(la.code); if (F !== la) return; const change = !s !== !la.suivi || s && (s.etat !== la.suivi.etat || +s.le !== +la.suivi.le); if (!change) throw e; la.suivi = s; la.seuls = false; la.vue = s ? 'suivi' : 'annulee'; peindre(); dit(s ? 'Ta demande vient de changer. Voici où elle en est.' : ''); }
  const FAIRE = {
    fermer: () => fermer(),
    ouvrir: b => { const c = normaliser($('#rdv-code').value); if (!c) return dit('Ce code n’a pas la bonne forme. Il ressemble à LOUTRE-1234-AB : un animal, quatre chiffres, deux lettres.'); enLigne(b, async la => {
      try { await demander(`${RACINE}/eleves/${c}?mask.fieldPaths=cree`); } catch (e) { throw e.type === 'inconnu' ? Object.assign(e, { dit: 'Ce code n’existe pas. Vérifie chaque lettre et chaque chiffre.' }) : e; }
      const s = await lireSuivi(c); if (F !== la || !boite) return; if (la.code !== c) { la.sujets = []; la.texte = ''; la.L.clear(); } la.code = c; la.suivi = s; la.vue = s ? 'suivi' : 'demande'; peindre(); }); },
    seuls: () => { F.seuls = true; F.L.clear(); F.sem = 0; voir('creneaux'); },
    refaire: () => { F.seuls = false; F.L.clear(); F.sem = 0; voir('demande'); },
    annuler: b => { if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Appuie encore pour l’effacer'; setTimeout(() => { if (b.isConnected && !F.occupe) { delete b.dataset.sur; b.textContent = 'Annuler ma demande'; } }, 5000); return; } enLigne(b, async la => { try { await annuler(); } catch (e) { return relireEtat(la, e); } if (F !== la) return; Object.assign(la, { suivi: null, vue: 'annulee', sujets: [], texte: '' }); la.L.clear(); peindre(); }); },
    copier: () => { const S = R.prochaines(), k = innerWidth >= 1000 ? 0 : F.sem; S[1 - k].forEach((j, i) => { const m = S[k][i]; if (m.ferme) return; j.heures.forEach(h => { const c = R.creneau(j.cle, h); if (F.L.has(R.creneau(m.cle, h))) F.L.add(c); else F.L.delete(c); }); }); if (innerWidth < 1000) F.sem = 1 - k; peindre(); },
    vider: () => { F.L.clear(); peindre(); },
    envoyer: b => enLigne(b, async la => {
      const nouveau = !la.suivi || la.suivi.etat !== 'recue'; try { await envoyer(); } catch (e) { return relireEtat(la, e); }
      prevenir(la.seuls ? 'Nouveaux créneaux' : nouveau ? 'Nouvelle demande' : 'Demande modifiée'); if (F !== la) return; la.suivi = { etat: 'recue', le: new Date(), quand: null, lieu: '', mot: '' }; la.seuls = false; la.vue = 'parti'; peindre(); })
  };

  /* ── La fenêtre ── */
  function ouvrir() {
    if (boite) return; avant = document.activeElement; F = neuf(); try { F.code = normaliser(JSON.parse(sessionStorage.getItem('mel_code_eleve') || '""')); } catch (e) {}
    boite = document.createElement('div'); boite.className = 'voile rdv'; boite.innerHTML = '<div class="rdv-boite" role="dialog" aria-modal="true" aria-labelledby="rdv-titre"><div class="rdv-tete"><h2 id="rdv-titre" tabindex="-1">Rendez-vous avec la Psy-EN</h2><button type="button" class="rdv-x" data-r="fermer" aria-label="Fermer">✕</button></div><div class="rdv-corps"></div></div>';
    document.body.append(boite); document.documentElement.style.overflow = 'hidden'; peindre();
    boite.onpointerdown = ev => { sens = ev.target === boite; };
    boite.onclick = ev => {
      if (ev.target === boite) { if (sens && !F.L.size && !(garder(), F.texte)) fermer(); return; } /* un clic à côté ne fait pas perdre une demande commencée */
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.h) { const c = b.dataset.h; if (F.L.has(c)) F.L.delete(c); else F.L.add(c); b.setAttribute('aria-pressed', F.L.has(c)); compter(); dit(''); return; }
      const r = b.dataset.r || ''; if (F.occupe && r !== 'fermer') return; if (r.startsWith('v:')) voir(r.slice(2)); else if (r.startsWith('s:')) { F.sem = +r.slice(2); $$('.rdv-sem').forEach((x, i) => x.classList.toggle('autre', i !== F.sem)); $$('.rdv-onglets button').forEach((x, i) => x.setAttribute('aria-pressed', i === F.sem)); compter(); } else if (FAIRE[r]) FAIRE[r](b);
    };
    boite.oninput = () => { reste(); dit(''); };
    /* sur le document : le bouton désactivé pendant un envoi perd le focus */
    document.addEventListener('keydown', touche);
  }
  function touche(ev) {
      if (ev.key === 'Escape') { ev.stopPropagation(); fermer(); } else if (ev.key === 'Enter' && ev.target.id === 'rdv-code') { ev.preventDefault(); $('[data-r=ouvrir]').click(); }
      else if (ev.key === 'Tab') { const L = $$('button,input,textarea,a[href]').filter(x => !x.disabled && x.offsetParent), a = L[0], z = L[L.length - 1]; if (ev.shiftKey && (document.activeElement === a || !L.includes(document.activeElement))) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } }
  }
  function fermer() { if (!boite) return; document.removeEventListener('keydown', touche); boite.remove(); boite = null; F = null; document.documentElement.style.overflow = ''; if (location.hash === '#rdv') history.replaceState(history.state, '', location.pathname + location.search); if (avant && avant.isConnected) avant.focus(); }
  addEventListener('resize', () => boite && compter());
  document.addEventListener('click', e => { if (e.target.closest('[data-rdv]')) ouvrir(); });
  const ancre = () => location.hash === '#rdv' && ouvrir(); addEventListener('hashchange', ancre); ancre();
})();
