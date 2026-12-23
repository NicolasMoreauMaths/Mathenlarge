/* Premier salaire — accueil, ville, déroulé des épisodes et bilan. */
'use strict';
const scene = $('#scene'), val = x => typeof x === 'function' ? x() : x, fait = id => !!(S.ep[id] && S.ep[id].fait);
const FINAL = { id: 'vf', mois: 'Juillet', titre: 'Le grand vrai ou faux', e: '🎓', c: '#6d55e8', cc: '#efebff' };
const TOUS = [...EPISODES, FINAL];
const prochain = () => TOUS.find(e => !fait(e.id));
const ouvert = e => fait(e.id) || prochain() === e;
const teinte = e => { document.body.classList.toggle('joue', !!e); document.documentElement.style.setProperty('--ep', e ? e.c : '#6d55e8'); document.documentElement.style.setProperty('--epc', e ? e.cc : '#efebff'); };
const fil = (n, k) => { $('#fil').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'fait' : i === k ? 'ici' : ''}"></i>`).join(''); };
const etoilesTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const entre = () => { boutonRetour(); if (tutoFerme) tutoFerme(); const v = $('.info-mot'); v && v._ferme(); scrollTo(0, 0); $('#modale').innerHTML = ''; const h = $('h1,h2', scene); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } };

/* ── Accueil ── */
const PROF = `<details class="prof"><summary>Pour les enseignants et les familles</summary>
  <h3>En bref</h3><ul><li>Classes de 4e et 3e. Sept épisodes de 12 à 20 minutes et un vrai ou faux final : le jeu se reprend là où l’élève s’est arrêté.</li><li>Aucun mot n’est supposé connu : Zip, le robot, explique chaque terme au moment où il sert, avec un exemple. Le lexique (📖) se remplit au fil du jeu, et chaque épisode se termine par « Le point mots ».</li><li>Maths travaillées : pourcentages (par 1 % et 10 %, tableau de proportionnalité), retrouver un prix hors taxes, lecture de graphique, calcul par tranches, budget.</li><li>Le bouton 🔊 lit les textes à voix haute, avec la voix de l’appareil. Prévoir des écouteurs en classe.</li><li>La progression reste dans ce navigateur. Aucune donnée n’est envoyée.</li><li>L’élève peut revenir en ville à tout moment : il reprend chaque épisode à l’étape où il l’a laissé.</li></ul>
  <h3>Ce qui est simplifié</h3><ul><li>Cotisations : un taux unique de 22 %, regroupé en trois lignes. En vrai, il y en a une dizaine, le net imposable est un peu différent du net payé, et l’employeur paie aussi des cotisations.</li><li>Chez le médecin, la petite participation qui reste à la charge du patient n’est pas comptée.</li><li>Impôt sur le revenu : barème 2026 arrondi à la centaine (vrais seuils : 11 600 €, 29 579 €, 84 577 €, puis 41 % et 45 %), pour une personne seule, sans enfant. La décote n’est appliquée qu’au personnage de l’élève.</li><li>Valclair est une ville modèle réduit qui paie tout, comme un petit pays. En France, l’école primaire dépend de la commune, le collège du département, la santé de la Sécurité sociale.</li><li>Salaires, factures et offres de crédit sont inventés, mais réalistes.</li></ul>
  <h3>Pour débattre en classe</h3><ul class="debat"><li>Faut-il le même taux de TVA pour tout le monde ?</li><li>Quel service ne fermerais-tu jamais ? Pourquoi ?</li><li>Quand est-ce une bonne idée d’emprunter ?</li><li>Pourquoi payer pour un service qu’on n’utilise pas ?</li></ul>
  <h3>Sources des chiffres</h3><ul><li><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/F1419">Barème de l’impôt sur le revenu</a> (service-public.gouv.fr)</li><li><a href="https://www.economie.gouv.fr/cedef/fiches-pratiques/taux-de-tva-en-vigueur-en-france">Taux de TVA</a> (economie.gouv.fr)</li><li><a href="https://www.moneyvox.fr/impot/actualites/102917/retraites-education-defense-ou-va-argent-que-je-donne-aux-impots">Où vont 1 000 € de dépenses publiques</a> (données du ministère de l’Économie, relayées par MoneyVox ; regroupements faits ici)</li><li><a href="https://www.insee.fr/fr/statistiques/8612572">Coût d’une année de collège</a> (Insee, 2024)</li><li><a href="https://www.insee.fr/fr/statistiques/9053525">Dette publique</a> (Insee, 2e trimestre 2026)</li></ul>
  <p>Images de la ville composées à partir des modèles 3D libres (CC0) de <a href="https://www.kenney.nl">Kenney</a>.</p></details>`;
function accueil() {
  teinte(); fil(0); document.title = 'Premier salaire — impôts, factures, banque : où va l’argent ?';
  scene.innerHTML = `<div class="accueil"><div><h1>Premier <span>salaire</span></h1><p class="sous">Tu as 20 ans, un appartement et ton premier travail à Valclair. Paie, factures, arnaques, crédit, impôts : tiens une année, remplis ta cagnotte pour le <b>permis de conduire</b>, puis dirige la ville !</p>${S.heros ? `<div class="reprise"><button class="btn or" type="button" id="b-cont">Continuer avec ${moi().nom} →</button><button class="btn clair" type="button" id="b-raz">Tout recommencer</button></div>` : ''}</div><div class="ville">${villeHTML()}</div>
    ${S.heros ? '' : `<section class="heros"><h2>Qui veux-tu être ?</h2><div class="trio">${Object.entries(HEROS).map(([k, h], i) => `<button type="button" class="perso-carte" data-k="${k}" style="--ep:${['#b9500f', '#1b7a55', '#5b43d6'][i]};--epc:${['#fff0e3', '#e4f7ee', '#efebff'][i]}">${img(`perso-${h.img}-idle`)}<span><b>${h.nom}</b><small>${h.metier}</small><span class="brut">${eur(h.brut)} brut par mois</span></span></button>`).join('')}</div></section>`}${PROF}</div>`;
  $$('.perso-carte', scene).forEach(b => b.onclick = () => { S.heros = b.dataset.k; sauver(); majCagnotte(); bip(660, 880); hub(); });
  if (S.heros) { $('#b-cont').onclick = hub; $('#b-raz').onclick = () => { const { boite, ferme } = fenetre('Tout recommencer ?', '<p>Tes étoiles et ta cagnotte seront effacées.</p><div class="pied"><button class="btn" type="button">Oui, recommencer</button></div>'); $('.pied button', boite).onclick = () => { S = vierge(); sauver(); majCagnotte(); badge(); ferme(); accueil(); }; }; }
  entre();
}

/* ── La ville ── */
const DECALE = { banque: [-4, -1], impots: [6, 2] };
function hub() {
  teinte(); fil(0); score = null; const p = prochain(), n = TOUS.filter(e => fait(e.id)).length, lieux = {};
  EPISODES.forEach(e => { const l = lieux[e.lieu]; if (!l || (fait(l.id) && !fait(e.id) && ouvert(e))) lieux[e.lieu] = e; });
  const phrase = !n ? 'Ta vie d’adulte commence !' : !p ? 'Tu as fait le tour de la question !' : `${p.mois} : ${p.titre.charAt(0).toLowerCase() + p.titre.slice(1)}`;
  scene.innerHTML = `<div class="hub"><div class="hub-tete">${img(`perso-${moi().img}-${n ? 'emote-yes' : 'idle'}`)}<div><h1>${phrase}</h1><p>${p ? 'Clique sur l’étiquette jaune pour continuer.' : 'Rejoue un épisode pour gagner des étoiles, ou relis ton bilan.'}</p></div></div>
    <div class="ville">${villeHTML()}${Object.values(lieux).map(e => { const L = LIEUX[e.lieu]; return `<button type="button" class="epingle${e === p ? ' suivant' : ''}${fait(e.id) ? ' fait' : ''}" data-id="${e.id}" style="left:${L.g + L.l / 2 + (DECALE[e.lieu] || [0, 0])[0]}%;top:${L.h + 2 + (DECALE[e.lieu] || [0, 0])[1]}%;--ep:${e.c}" ${ouvert(e) ? '' : 'disabled'} aria-label="${e.nomLieu} : ${e.titre}"><span class="m">${fait(e.id) ? '✓' : ouvert(e) ? e.e : '🔒'}</span>${e.nomLieu}</button>`; }).join('')}</div>
    <aside class="agenda"><h2>Ton année</h2><ol>${TOUS.map(e => `<li><button type="button" class="mois${e === p ? ' suivant' : ''}" data-id="${e.id}" ${ouvert(e) ? '' : 'disabled'}><span class="ic">${e.e}</span><span><small>${e.mois}</small><b>${e.titre}</b></span><span class="et-s" ${fait(e.id) ? `aria-label="${S.ep[e.id].et} étoiles sur 3"` : ''}>${fait(e.id) ? etoilesTxt(S.ep[e.id].et) : ''}</span></button></li>`).join('')}</ol>
      <div class="permis"><b>${S.cagnotte >= PERMIS ? '🚗 Ton permis est payé !' : 'Le permis de conduire'}</b><div class="jauge"><i style="width:${Math.min(100, S.cagnotte / PERMIS * 100)}%"></i></div><small>${eur(S.cagnotte)} sur ${eur(PERMIS)}</small></div>
      ${fait('vf') ? '<div class="pied"><button class="btn petit" type="button" id="b-bilan">Mon bilan</button></div>' : ''}<button type="button" class="lien-acc" id="b-acc">Accueil et infos pour les profs</button></aside></div>`;
  $$('[data-id]', scene).forEach(b => b.onclick = () => lancer(TOUS.find(e => e.id === b.dataset.id)));
  $('#b-acc').onclick = accueil; if (fait('vf')) $('#b-bilan').onclick = bilanFinal; entre();
  if (!S.vus.includes('ville')) setTimeout(() => $('.hub') && tuto(AIDE_VILLE, () => { S.vus.push('ville'); sauver(); }), calme() ? 0 : 400);
}

/* ── Un épisode ── */
function lancer(ep) {
  teinte(ep); if (ep.id === 'vf') return vraiFaux();
  const c = enCours(ep);
  score = { id: ep.id, pts: 0, max: 0 }; fil(ep.etapes.length, -1);
  scene.innerHTML = `<div class="ep"><section class="intro"><div><span class="date">${ep.mois}</span><h1>${ep.titre}</h1><p class="q">${val(ep.intro)}</p><div class="pied">${c ? `<button class="btn or" type="button" id="b-suite">${c.n < ep.etapes.length ? `Reprendre à l’étape ${c.n + 1}` : 'Terminer l’épisode'} →</button>` : ''}<button class="btn${c ? ' clair' : ''}" type="button" id="b-debut">${c ? 'Recommencer au début' : 'Commencer →'}</button></div></div>${img('salle-' + salle(ep))}</section></div>`;
  $('#b-debut').onclick = () => { score = { id: ep.id, pts: 0, max: 0 }; etape(ep, 0); }; if (c) $('#b-suite').onclick = () => { score = { id: ep.id, pts: c.pts, max: c.max }; etape(ep, c.n); }; entre();
}
const salle = ep => ({ travail: 'paie', appart: 'courrier' })[ep.lieu] || ep.lieu;
function etape(ep, n) {
  S.cours[ep.id] = { n, pts: score.pts, max: score.max }; sauver(); fil(ep.etapes.length, n);
  if (n >= ep.etapes.length) return finEpisode(ep);
  const e = ep.etapes[n]; if (e.ville) { jeuVille(scene, () => etape(ep, n + 1)); entre(); return expliquer(ep, n); }
  const [nom, im] = e.zip ? ['Zip', 'perso-robot'] : PERSOS[e.qui], aide = (AIDES[ep.id] || [])[n] || {};
  scene.innerHTML = `<div class="ep"><aside class="cote"><div class="lieu-nom"><span>${ep.mois}</span>${ep.nomLieu}</div>${img('salle-' + (e.salle || salle(ep))).replace('<img', '<img class="salle"')}<div class="parle">${img(im)}<div class="bulle"><span class="qui">${nom}</span>${val(e.dit)}</div></div></aside><section class="carte"><h2>${e.titre}</h2><p class="consigne">${val(e.consigne)}</p>${pastilles(aide)}</section></div>`;
  e.monte($('.carte', scene), () => etape(ep, n + 1)); entre(); const r = $('.revoir', scene); if (r) r.onclick = () => tuto(aide.b); expliquer(ep, n);
}
/* Pastilles « mots de cet écran » et bouton pour revoir les bulles de Zip */
function pastilles(a) { return a.mots ? `<div class="pastilles">${a.b.length ? `<button type="button" class="revoir">${img('perso-robot')}Revoir l’explication</button>` : ''}${a.mots.map(k => `<button type="button" class="past" data-mot="${k}">${LEX[k].ic} ${LEX[k].n}</button>`).join('')}</div>` : ''; }
function expliquer(ep, n) { const a = (AIDES[ep.id] || [])[n], cle = ep.id + n; if (!a || !a.b.length || S.vus.includes(cle)) return; const h = scene.firstElementChild; setTimeout(() => h.isConnected && tuto(a.b, () => { S.vus.push(cle); sauver(); }), calme() ? 0 : 250); }
function finEpisode(ep) {
  const r = score.max ? score.pts / score.max : 1, et = r >= .85 ? 3 : r >= .6 ? 2 : 1, x = S.ep[ep.id] = S.ep[ep.id] || {}; x.fait = true; x.et = Math.max(x.et || 0, et); delete S.cours[ep.id]; sauver(); bip(523, 659, 784, 1047);
  const p = prochain();
  scene.innerHTML = `<div class="fin"><div class="diplome"><div class="haut">${img(`perso-${moi().img}-emote-yes`)}<div><div class="etoiles" role="img" aria-label="${et} étoiles sur 3">${[1, 2, 3].map(i => `<span class="${i <= et ? 'on' : ''}">★</span>`).join('')}</div><h1>${ep.mois}, c’est fait !</h1><p>Tu ajoutes <b class="nb">${eur(score.pts)}</b> à ta cagnotte pour le permis${score.pts < (x.prime || 0) ? ' (ton meilleur essai est gardé)' : ''}.</p></div></div>
    <div class="retenir" style="margin-top:18px"><h3>À retenir</h3><ul>${ep.retenir.map(t => `<li>${t}</li>`).join('')}</ul></div><div class="mots-ep"><h3>Tes mots du mois</h3><div class="pastilles">${Object.keys(MOTS[ep.id]).filter(k => S.mots.includes(k)).map(k => `<button type="button" class="past" data-mot="${k}">${LEX[k].ic} ${LEX[k].n}</button>`).join('')}</div></div><div class="pied"><button class="btn or" type="button" id="b-hub">Retour en ville →</button>${et < 3 ? '<button class="btn clair" type="button" id="b-re">Rejouer pour 3 étoiles</button>' : ''}</div></div></div>`;
  $('#b-hub').onclick = hub; if ($('#b-re')) $('#b-re').onclick = () => lancer(ep); entre();
}

/* ── Le grand vrai ou faux ── */
function vraiFaux() {
  const Q = melange(VRAIFAUX); let i = 0; const rates = []; score = { id: 'vf', pts: 0, max: 0 };
  const q = () => {
    fil(Q.length, i); const [aff, ok, pq] = Q[i];
    scene.innerHTML = `<div class="fin"><div class="carte vf"><b>Affirmation ${i + 1} sur ${Q.length}</b><h2 class="aff">${aff}</h2><div class="duo"><button class="btn" type="button" data-v="1" style="--ep:#13804f">Vrai</button><button class="btn" type="button" data-v="0" style="--ep:#c93340">Faux</button></div></div></div>`;
    const z = $('.vf', scene);
    $$('.duo button', z).forEach(b => b.onclick = () => { const j = (b.dataset.v === '1') === ok; $$('.duo button', z).forEach(x => x.disabled = true); if (!j) rates.push(aff); retour(z, j ? 'ok' : 'ko', j ? `Oui, c’est ${ok ? 'vrai' : 'faux'} !` : `Non, c’est ${ok ? 'vrai' : 'faux'}.`, pq); gagner(j ? 10 : 0, 10, b); boutonSuite(z, () => { i++; i < Q.length ? q() : fini(); }, i < Q.length - 1 ? 'Suivante' : 'Voir mon bilan'); }); entre();
  };
  const fini = () => { const r = score.pts / score.max, x = S.ep.vf; x.fait = true; x.et = Math.max(x.et || 0, r >= .9 ? 3 : r >= .6 ? 2 : 1); x.note = Math.max(x.note || 0, score.pts / 10); sauver(); bilanFinal(); };
  q();
}
function bilanFinal() {
  teinte(); fil(0); const h = moi(), f = fiche(h), ok = S.cagnotte >= PERMIS, auj = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  scene.innerHTML = `<div class="fin"><div class="diplome"><div class="haut">${img(`perso-${h.img}-emote-yes`)}<div><h1>${ok ? 'Tu as payé ton permis !' : 'Une année d’adulte, réussie !'}</h1><p>${ok ? `Avec ${eur(S.cagnotte)} de côté, ${h.nom} peut s’inscrire à l’auto-école.` : `Ta cagnotte : ${eur(S.cagnotte)} sur ${eur(PERMIS)}. Rejoue les épisodes où il te manque des étoiles !`}</p><p>Vrai ou faux : <b>${S.ep.vf.note} sur ${VRAIFAUX.length}</b> · Salaire brut : <b class="nb">${eur(h.brut)}</b> · Versé sur le compte : <b class="nb">${eur(f.verse)}</b></p></div></div>
    <table>${EPISODES.map(e => `<tr><td><b>${e.e} ${e.titre}</b><br><span class="et-s">${etoilesTxt((S.ep[e.id] || {}).et || 0)}</span></td><td>${e.retenir[0]}</td></tr>`).join('')}</table><p style="margin-top:12px"><small>Premier salaire, mathenlarge.fr, le ${auj}</small></p></div>
    <div class="carte sans-print"><h2>À toi d’en parler</h2><ul class="debat"><li>Demande à un adulte de te montrer une vraie facture : où est la TVA ?</li><li>Quel service de Valclair ne fermerais-tu jamais ? Pourquoi ?</li><li>Quand est-ce une bonne idée d’emprunter ?</li></ul><div class="pied"><button class="btn or" type="button" id="b-hub">Retour en ville</button><button class="btn clair" type="button" id="b-imp">Imprimer mon bilan</button></div></div></div>`;
  $('#b-hub').onclick = hub; $('#b-imp').onclick = () => print(); entre();
}

$('#b-retour').onclick = $('#b-ville').onclick = () => S.heros ? hub() : accueil();
majCagnotte(); badge(); accueil();
