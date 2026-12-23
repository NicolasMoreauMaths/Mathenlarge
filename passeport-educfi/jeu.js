/* Objectif passeport — accueil, passeport à visas, déroulé des modules, contrôle blanc et correction. */
'use strict';
const scene = $('#scene'), val = x => typeof x === 'function' ? x() : x, fait = id => !!(S.ep[id] && S.ep[id].fait);
const VISAS = () => EPISODES.filter(e => fait(e.id)).length, prochain = () => EPISODES.find(e => !fait(e.id)), pret = () => VISAS() === EPISODES.length;
const jour = () => new Date().toLocaleDateString('fr-FR'), moitie = n => n / 2;
const teinte = e => { document.body.classList.toggle('joue', !!e); document.documentElement.style.setProperty('--ep', e ? e.c : '#2c3f8f'); document.documentElement.style.setProperty('--epc', e ? e.cc : '#e6ebff'); };
const fil = (n, k) => { $('#fil').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'fait' : i === k ? 'ici' : ''}"></i>`).join(''); };
const etoilesTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const entre = () => { boutonRetour(); if (tutoFerme) tutoFerme(); const v = $('.info-mot'); v && v._ferme(); scrollTo(0, 0); $('#modale').innerHTML = ''; const h = $('h1,h2', scene); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); } };
function majCagnotte() { $('#cagnotte').style.display = S.heros ? '' : 'none'; $('#cagnotte').hidden = !S.heros; $('#cag-n').textContent = `${VISAS()} / ${EPISODES.length}`; }
const signature = () => /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(S.sig || '') ? `<img class="sig" src="${S.sig}" alt="Ta signature">` : '';

/* Dernière étape de chaque module : quatre mots à retrouver */
EPISODES.forEach(ep => ep.etapes.push({ qui: 'zip', titre: 'Le point mots', dit: 'Avant le tampon, une dernière vérification. Tu te souviens de ces mots ?', consigne: 'Glisse chaque mot à côté de sa définition.', mots: null, b: [],
  monte(z, suite) {
    const M = melange(POINT_MOTS[ep.id]), t = {}; z.insertAdjacentHTML('beforeend', `<div class="point">${M.map(k => `<div class="pm-l"><span class="trou" data-cible="${k}">?</span><span>${ty(LEX[k].c)}</span></div>`).join('')}</div>`);
    M.forEach(k => { t[k] = { rep: LEX[k].n, aide: v => { const x = M.find(m => LEX[m].n === v); return `« ${v} », c’est autre chose : ${LEX[x].d.charAt(0).toLowerCase() + LEX[x].d.slice(1)}`; } }; });
    etiquettes(z, { trous: t, cartes: M.map(k => LEX[k].n), fini: () => { retour(z, 'ok', 'Tu connais tes mots !', 'Ils sont dans ton lexique. Relis-les avant le contrôle blanc.'); boutonSuite(z, suite, 'Aller chercher mon visa'); } });
  } }));

/* ── Accueil ── */
const PROF = `<details class="prof"><summary>Pour les enseignants et les familles</summary>
  <h3>En bref</h3><ul><li>Un entraînement au passeport EDUCFI, passé en classe de 4e. Six modules, comme dans la mallette officielle : budget, compte bancaire, épargne, crédit, moyens de paiement, arnaques. Compter environ 15 minutes par module, à faire dans l’ordre de votre choix.</li><li>Chaque module réussi donne un visa. S’il y a eu trop d’erreurs, l’élève doit répondre juste à trois questions, sinon le module est à refaire.</li><li>Contre les réponses au hasard : après deux erreurs de suite, les réponses se bloquent dix secondes, avec l’indice affiché. Dans les tris, une carte mal rangée ne se rejoue pas tout de suite.</li><li>Les six visas ouvrent le contrôle blanc : 20 questions, ou une version courte de 10.</li><li>Le bouton 🔊 lit les textes à voix haute, avec la voix de l’appareil. Prévoir des écouteurs en classe. Le vrai test existe aussi en version audio, dans la mallette officielle.</li><li>Sans code, tout reste dans ce navigateur : rien n’est envoyé.</li><li>Avec le code donné par le professeur, l’élève retrouve son passeport sur un autre ordinateur. Sa progression et ses réponses sont alors gardées en ligne (Firebase, de Google) sous ce code, <b>sans son nom</b>. Le prénom et la signature restent sur l’ordinateur.</li><li>L’élève peut revenir à son passeport à tout moment : il reprend chaque module à l’étape où il l’a laissé.</li></ul>
  <h3>Comment le contrôle blanc est noté</h3><ul><li>Le vrai test est un questionnaire à cases à cocher, à faire sur papier ou en ligne (Quizinière), sans rien rédiger.</li><li>Le contrôle blanc est <b>plus exigeant que le vrai</b> : pour avoir le point, il faut cocher toutes les bonnes réponses et aucune fausse. Au vrai test, une seule bonne réponse suffit, et on pourrait réussir au hasard. Dans les deux cas, il faut au moins la moitié des points.</li><li>Après un échec, la révision des erreurs est obligatoire avant de recommencer.</li><li>Les questions portent sur les mêmes 20 compétences que le test, dans le même ordre, mais <b>elles ont été écrites pour ce site</b> : le vrai questionnaire n’est pas dévoilé. Elles changent d’un essai à l’autre.</li><li>Après le contrôle, « Réviser mes erreurs » repose d’autres questions sur les sujets ratés, avec une correction immédiate.</li><li>Ce jeu ne remplace pas le passage officiel et ne délivre pas le diplôme.</li></ul>
  <h3>Le test officiel</h3><ul><li>Après les six visas et un contrôle blanc réussi, l’élève peut passer le questionnaire officiel (20 ou 10 questions, textes et barème de la mallette). Il s’ouvre avec un code du jour.</li><li>En dessous de la moitié des points : révision obligatoire des sujets ratés, puis rattrapage.</li><li>Avec un code d’élève, la copie est enregistrée sous ce code : le professeur la voit aussitôt. Sans code, la copie réussie part par le service d’envoi EmailJS : nom, prénom, classe, réponses, durée. Dans les deux cas, elle arrive au professeur de mathématiques qui tient ce site. Ce test est donc réservé à ses classes ; tout le reste est ouvert à tous.</li></ul>
  <h3>Ce qui est simplifié</h3><ul><li>Budgets, économies d’énergie, taux et frais sont inventés, mais réalistes. Le billet de Valclair n’existe pas.</li><li>Intérêts calculés sur une année entière ; crédits remboursés en une fois ou avec une mensualité donnée.</li><li>« https » et le cadenas : au test, ils sont la marque d’un site sécurisé. Le jeu ajoute qu’ils ne suffisent pas, car les sites d’arnaque en ont souvent un aussi.</li></ul>
  <h3>Sources</h3><ul><li>Mallette pédagogique EDUCFI (Banque de France et Éducation nationale), questionnaires et diaporama.</li><li><a href="https://eduscol.education.gouv.fr/4686/education-economique-budgetaire-et-financiere-educfi">Éduscol : l’éducation économique, budgétaire et financière</a>. Note de service du 9 février 2026, Bulletin officiel n° 10 du 5 mars 2026.</li><li><a href="https://www.mesquestionsdargent.fr">Mes questions d’argent</a>, le site d’éducation financière de la Banque de France.</li></ul>
  <p>Pour aller plus loin dans le même univers : <a href="premier-salaire.html">Premier salaire</a>. Images composées à partir des modèles 3D libres (CC0) de <a href="https://www.kenney.nl">Kenney</a>.</p></details>`;
const CODE_ICI = () => !!COMPTE.code();
function accueil() {
  teinte(); fil(0); let k = S.heros;
  scene.innerHTML = `<div class="accueil"><div><h1>Objectif <span>passeport</span></h1><p class="sous">En 4e, tu vas passer le <b>passeport EDUCFI</b> : un test pour montrer que tu sais te débrouiller avec l’argent. Gagne six visas à Valclair, puis passe le test !</p>${S.heros ? `${CODE_ICI() && !propre(S.nom).trim() ? '<div class="identite"><label for="nom2">Te revoilà ! Ton prénom <small>(il reste sur cet ordinateur)</small></label><input id="nom2" type="text" maxlength="22" autocomplete="off" placeholder="Alex"></div>' : ''}<div class="reprise"><button class="btn or" type="button" id="b-cont">Ouvrir mon passeport →</button><button class="btn clair" type="button" id="b-raz">Tout recommencer</button></div>` : ''}</div><div class="une">${img('salle-controle', 'Le poste de contrôle de Valclair')}${img('objet-livret').replace('<img', '<img class="flotte"')}</div>
    ${CODE_ICI() ? '' : `<section class="heros avec-code"><div><h2>🔑 J’ai un code</h2><p>Avec ton code, tu retrouves ton passeport sur n’importe quel ordinateur.</p></div>${CODE.formulaire()}</section>`}
    ${S.heros ? '' : `<section class="heros"><h2>${CODE_ICI() ? 'Crée ton passeport' : 'Pas de code ? Crée ton passeport ici'}</h2><div class="photos" role="group" aria-label="Ta photo">${Object.entries(HEROS).map(([c, h], i) => `<button type="button" data-k="${c}" aria-pressed="false" aria-label="Photo ${i + 1}">${img(h.img)}</button>`).join('')}</div><div class="identite"><label for="nom">Ton prénom <small>(il reste sur cet appareil)</small></label><input id="nom" type="text" maxlength="22" autocomplete="off" placeholder="Alex"><button class="btn or" type="button" id="b-go" disabled>Recevoir mon passeport →</button></div></section>`}${PROF}</div>`;
  $$('.photos button', scene).forEach(b => b.onclick = () => { k = b.dataset.k; $$('.photos button', scene).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#b-go').disabled = false; bip(660); });
  if ($('#b-go')) { const go = () => { if (!k) return; S.heros = k; S.nom = propre($('#nom').value).trim(); sauver(); majCagnotte(); bip(660, 880); hub(); }; $('#b-go').onclick = go; $('#nom').onkeydown = e => { if (e.key === 'Enter') go(); }; }
  CODE.brancher(scene);
  if (S.heros) { const va = () => { const n = $('#nom2'); if (n && n.value.trim()) { S.nom = propre(n.value).trim(); sauver(); } hub(); }; $('#b-cont').onclick = va; if ($('#nom2')) $('#nom2').onkeydown = e => { if (e.key === 'Enter') va(); }; $('#b-raz').onclick = () => { const { boite, ferme } = fenetre('Tout recommencer ?', `<p>Tes visas, ton lexique et tes notes seront effacés.${COMPTE.code() ? (off() && off().es.length ? ' Ton test officiel, lui, est gardé : ton professeur l’a déjà.' : '') : off() && off().es.length && !(off().env || []).length ? ' <b>Ton test officiel n’est pas encore envoyé : il serait perdu.</b>' : ''}</p><div class="pied"><button class="btn" type="button">Oui, recommencer</button></div>`); $('.pied button', boite).onclick = () => { const o = COMPTE.code() && off() && off().es.length ? S.off : null, r = o && !reussi() ? o.att : []; S = vierge(); if (o) { S.off = o; S.rev = r; } sauver(); majCagnotte(); badge(); ferme(); accueil(); }; }; }
  entre();
}

/* ── Le passeport ouvert et les lieux ── */
const mrz = () => { const n = nomSur().normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase(); return `P&lt;VALCLAIR&lt;&lt;${n}`.padEnd(60, '§').replace(/§/g, '&lt;'); };
const passeportHTML = () => `<div class="passeport"><div class="page idt"><span class="pp-t">Passeport d’entraînement</span><div class="idt-c"><div class="photo">${img(moi().img)}</div><dl><dt>Prénom</dt><dd>${nomSur()}</dd><dt>Ville</dt><dd>Valclair</dd><dt>Contrôle blanc</dt><dd>${S.note ? `${S.note.p} / ${S.note.n}` : 'pas encore passé'}</dd></dl></div><div class="sig-p">${signature() || `<small>Signature : ${fait('paiement') && COMPTE.code() ? 'restée sur l’autre ordinateur' : 'au module 5'}</small>`}${S.note && S.note.ok ? `<div class="pret-t">${encre({ nom: 'Validé', c: '#c4265a', forme: 'ovale' }, S.note.d, ['Validé !'])}</div>` : ''}</div><div class="mrz" aria-hidden="true">${mrz()}</div></div>
  <div class="page vis"><span class="pp-t">Visas</span><div class="cases">${EPISODES.map(e => `<div class="case${fait(e.id) ? ' ok' : ''}">${fait(e.id) ? `<div style="transform:rotate(${S.ep[e.id].rot || 0}deg)">${encre(e, S.ep[e.id].d)}</div>` : `<span>${e.n}</span><small>${e.nom}</small>`}</div>`).join('')}</div></div></div>`;
const AIDE_HUB = [{ t: 'Bienvenue à Valclair !', x: 'Je suis Zip. Je vais t’aider à préparer le passeport EDUCFI. « EDUCFI » veut dire « éducation financière » : savoir se débrouiller avec l’argent.' }, { c: '.passeport', t: 'Ton passeport', x: 'Il a six cases vides. Chaque module réussi te donne un visa. C’est toi qui poses le tampon !' }, { c: '.lieux', t: 'Six endroits à visiter', x: 'Commence par le jaune, ou choisis celui que tu veux. Tu peux revenir ici à tout moment : ta partie est gardée.' }, { c: '.lieu-c.final', t: 'Le contrôle blanc', x: 'Avec six visas, la barrière se lève : tu passes un test qui ressemble au vrai.' }, { c: '#b-lex', t: 'Ton lexique', x: 'Tous les mots que je t’explique se rangent ici. Relis-les quand tu veux.' }];
function hub() {
  teinte(); fil(0); score = null; const p = prochain(), n = VISAS();
  scene.innerHTML = `<div class="hub2"><div class="hub-t"><h1>${!n ? 'Ton passeport est prêt. Il ne manque que les visas !' : p ? `${n} visa${n > 1 ? 's' : ''} sur ${EPISODES.length}. Prochain arrêt : ${p.lieu.charAt(0).toLowerCase() + p.lieu.slice(1)}` : reussi() ? 'Test officiel réussi. Bravo !' : S.note && S.note.ok ? 'Contrôle réussi. À toi le vrai test !' : 'Six visas ! Le contrôle blanc est ouvert'}</h1></div>${passeportHTML()}
    <div class="lieux">${EPISODES.map(e => `<button type="button" class="lieu-c${e === p ? ' suivant' : ''}${fait(e.id) ? ' fait' : ''}" data-id="${e.id}" style="--ep:${e.c};--epc:${e.cc}">${img('salle-' + e.salle)}<span class="nm"><small>${e.n}. ${e.nom}</small><b>${e.titre}</b></span><span class="et-s" ${fait(e.id) ? `aria-label="${S.ep[e.id].et} étoiles sur 3"` : ''}>${fait(e.id) ? etoilesTxt(S.ep[e.id].et) : enCours(e) ? '▶ à reprendre' : ''}</span></button>`).join('')}
      <button type="button" class="lieu-c final${pret() && !testOuvert() ? ' suivant' : ''}" id="b-final" style="--ep:#2c3f8f;--epc:#e6ebff" ${pret() ? '' : 'disabled'}>${img('salle-controle')}<span class="nm"><small>${pret() ? (aReviser() ? 'Révise d’abord tes erreurs' : 'La barrière est ouverte') : `🔒 Il te faut encore ${EPISODES.length - n} visa${EPISODES.length - n > 1 ? 's' : ''}`}</small><b>Le contrôle blanc</b></span></button>${carteTest()}</div>
    <div class="pied">${aRevoir().length ? `<button class="btn or petit" type="button" id="b-rev">Réviser mes erreurs (${aRevoir().length})</button>` : ''}${S.note ? '<button class="btn petit" type="button" id="b-bilan">Mon passeport à imprimer</button>' : ''}<button type="button" class="lien-acc" id="b-acc">Accueil et infos pour les profs</button></div></div>`;
  $$('[data-id]', scene).forEach(b => b.onclick = () => lancer(EPISODES.find(e => e.id === b.dataset.id)));
  $('#b-final').onclick = controle; $('#b-test').onclick = testOfficiel; $('#b-acc').onclick = accueil; if ($('#b-bilan')) $('#b-bilan').onclick = bilan; if ($('#b-rev')) $('#b-rev').onclick = () => revision(); entre();
  if (!S.vus.includes('hub')) setTimeout(() => $('.hub2') && tuto(AIDE_HUB, () => { S.vus.push('hub'); sauver(); }), calme() ? 0 : 400);
}

/* ── Un module ── */
function lancer(ep) {
  teinte(ep); const c = enCours(ep);
  score = { id: ep.id, pts: 0, max: 0 }; fil(ep.etapes.length, -1);
  scene.innerHTML = `<div class="ep"><section class="intro"><div><span class="date">${ep.mois}</span><h1>${ep.titre}</h1><p class="q">${val(ep.intro)}</p><div class="pied">${c ? `<button class="btn or" type="button" id="b-suite">${c.n < ep.etapes.length ? `Reprendre à l’étape ${c.n + 1}` : 'Aller chercher mon visa'} →</button>` : ''}<button class="btn${c ? ' clair' : ''}" type="button" id="b-debut">${c ? 'Recommencer au début' : 'Commencer →'}</button></div></div>${img('salle-' + ep.salle)}</section></div>`;
  $('#b-debut').onclick = () => { score = { id: ep.id, pts: 0, max: 0 }; etape(ep, 0); }; if (c) $('#b-suite').onclick = () => { score = { id: ep.id, pts: c.pts, max: c.max }; etape(ep, c.n); }; entre();
}
function etape(ep, n) {
  bien();
  S.cours[ep.id] = { n, pts: score.pts, max: score.max }; sauver(); fil(ep.etapes.length, n);
  if (n >= ep.etapes.length) return guichet(ep);
  const e = ep.etapes[n], [nom, im] = PERSOS[e.qui], cle = ep.id + n;
  scene.innerHTML = `<div class="ep${e.large ? ' large' : ''}"><aside class="cote"><div class="lieu-nom"><span>${ep.mois}</span></div>${e.large ? '' : img('salle-' + ep.salle).replace('<img', '<img class="salle"')}<div class="parle">${img(im)}<div class="bulle"><span class="qui">${nom}</span>${val(e.dit)}</div></div></aside><section class="carte"><h2>${e.titre}</h2><p class="consigne">${val(e.consigne)}</p>${e.mots ? `<div class="pastilles">${e.b.length ? `<button type="button" class="revoir">${img('perso-robot')}Revoir l’explication</button>` : ''}${e.mots.map(k => `<button type="button" class="past" data-mot="${k}">${LEX[k].ic} ${LEX[k].n}</button>`).join('')}</div>` : ''}</section></div>`;
  e.monte($('.carte', scene), () => etape(ep, n + 1)); entre(); const r = $('.revoir', scene); if (r) r.onclick = () => tuto(e.b);
  if (e.b.length && !S.vus.includes(cle)) setTimeout(h => h.isConnected && tuto(e.b, () => { S.vus.push(cle); sauver(); }), calme() ? 0 : 250, scene.firstElementChild);
}
/* Au guichet : assez de réussites, on tamponne ; sinon, trois questions de contrôle, à réussir toutes les trois */
function guichet(ep) {
  const r = score.max ? score.pts / score.max : 1; if (r >= .6 || fait(ep.id)) return finModule(ep, r);
  /* Trois sujets différents si le module en a assez, sinon d'autres questions sur les mêmes */
  const L = melange(QUIZ.filter(q => q.m === ep.id)).map(q => melange(q.v)), Q = [...L.map(v => v[0]), ...melange(L.flatMap(v => v.slice(1)))].slice(0, 3); let i = 0;
  const q = () => {
    scene.innerHTML = `<div class="fin"><div class="parle guich">${img('perso-male-c')}<div class="bulle"><span class="qui">Brigadier Petit</span>${['Il y a eu beaucoup d’erreurs ! Avant de tamponner, je te pose trois questions. Il me faut trois bonnes réponses, sinon tu refais le module.', 'Et la deuxième ?', 'C’est la dernière !'][i]}</div></div><section class="carte"><h2>Question de contrôle ${i + 1} sur 3</h2></section></div>`; const z = $('.carte', scene);
    question(z, Q[i]); z.insertAdjacentHTML('beforeend', '<div class="pied"><button class="btn" type="button">Valider</button></div>');
    $('.pied .btn', z).onclick = () => { const pris = coche(z); if (!pris.length) return retour(z, 'info', 'Rien n’est coché', 'Choisis une réponse avant de valider.'); const j = exact(Q[i], pris); colore(z, Q[i], pris); if (!j) { delete S.cours[ep.id]; sauver(); } /* raté : le module repart du début, même si on recharge la page */ retour(z, j ? 'ok' : 'ko', j ? 'C’est juste' : juste(Q[i], pris) ? 'Il manquait une réponse' : 'Ce n’est pas cela', Q[i].e); boutonSuite(z, () => j ? (++i < 3 ? q() : finModule(ep, r)) : rate()); }; entre();
  };
  const rate = () => { scene.innerHTML = `<div class="fin"><div class="parle guich">${img('perso-male-c')}<div class="bulle"><span class="qui">Brigadier Petit</span>Pas encore ! Relis ce résumé, puis refais le module en prenant ton temps. Tu connais déjà les lieux : cela ira plus vite.</div></div><section class="carte"><h2>À relire avant de recommencer</h2><div class="retenir"><ul>${ep.retenir.map(t => `<li>${t}</li>`).join('')}</ul></div><div class="pied"><button class="btn" type="button" id="b-tout">J’ai relu, je refais le module</button></div></section></div>`; $('#b-tout').onclick = () => lancer(ep); entre(); };
  q();
}
function finModule(ep, r) {
  const et = r >= .85 ? 3 : r >= .6 ? 2 : 1, x = S.ep[ep.id] = S.ep[ep.id] || {}, neuf = !x.fait;
  scene.innerHTML = `<div class="fin"><div class="diplome"><div class="haut">${img(moi().img + '-emote-yes')}<div><div class="etoiles" role="img" aria-label="${et} étoiles sur 3">${[1, 2, 3].map(i => `<span class="${i <= et ? 'on' : ''}">★</span>`).join('')}</div><h1>${neuf ? 'Visa accordé !' : 'Module refait !'}</h1><p>${neuf ? 'Prends le tampon et pose-le toi-même sur ton passeport.' : 'Ton visa est déjà dans ton passeport. Tes meilleures étoiles sont gardées.'}</p></div></div><div class="zone-t"></div><div class="retenir" style="margin-top:18px"><h3>À retenir pour le passeport</h3><ul>${ep.retenir.map(t => `<li>${t}</li>`).join('')}</ul></div><div class="suite-m"></div></div></div>`;
  const fin = () => {
    x.et = Math.max(x.et || 0, et); if (neuf) { x.fait = true; x.d = jour(); x.rot = Math.round(Math.random() * 24 - 12); } Object.keys(MOTS[ep.id]).forEach(k => { if (!S.mots.includes(k)) { S.mots.push(k); S.neufs.push(k); } }); badge(); delete S.cours[ep.id]; sauver(); majCagnotte(); bip(523, 659, 784, 1047); const p = prochain(); if (!$('.suite-m', scene)) return $('.hub2') && hub(); /* parti pendant le coup de tampon */
    $('.suite-m', scene).innerHTML = `<div class="pied"><button class="btn or" type="button" id="b-hub">${p ? 'Voir mon passeport' : 'Aller au contrôle blanc'} →</button>${et < 3 ? '<button class="btn clair" type="button" id="b-re">Refaire pour 3 étoiles</button>' : ''}</div>`;
    $('#b-hub').onclick = hub; if ($('#b-re')) $('#b-re').onclick = () => lancer(ep); $('#b-hub').focus({ preventScroll: true });
  };
  neuf ? tamponner($('.zone-t', scene), encre(ep, jour()), fin) : fin(); entre();
}

/* ── Questions du contrôle ── */
const coche = z => $$('[data-i][aria-checked=true]', z).map(b => +b.dataset.i);
/* Barème officiel : juste si au moins une bonne réponse est cochée, et aucune fausse */
const juste = (q, pris) => pris.length > 0 && pris.every(i => q.o[i][1]);
/* À l'entraînement, on est plus exigeant : toutes les bonnes réponses, et aucune fausse (sinon on réussit trop souvent au hasard) */
const exact = (q, pris) => q.o.every((o, i) => !!o[1] === pris.includes(i));
const colore = (z, q, pris) => $$('[data-i]', z).forEach(b => { b.disabled = true; const o = q.o[b.dataset.i]; if (o[1]) b.classList.add('juste'); else if (pris.includes(+b.dataset.i)) b.classList.add('rate'); });
/* Contrôle blanc raté : on révise ses erreurs avant de recommencer */
const aReviser = () => !S.quiz && !!S.note && !S.note.ok && aRevoir().length > 0;
function question(z, q, ordre, pris = [], change) {
  z.insertAdjacentHTML('beforeend', `<p class="qz">${q.q}</p><p class="nbr-r">${q.u ? 'Une seule réponse' : 'Coche toutes les bonnes réponses'}</p><div class="choix coches${q.u ? ' uni' : ''}" ${q.u ? 'role="radiogroup"' : ''}>${(ordre || rangs(q)).map(i => `<button type="button" role="${q.u ? 'radio' : 'checkbox'}" aria-checked="${pris.includes(i)}" data-i="${i}"><i></i><span>${q.o[i][0]}</span></button>`).join('')}</div>`);
  const B = $$('[data-i]', z); B.forEach(b => b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; if (q.u) B.forEach(x => x.setAttribute('aria-checked', false)); b.setAttribute('aria-checked', v); change && change(coche(z)); });
}
const rangs = q => { const r = q.o.map((_, i) => i); return q.o.every(o => /^[+−\d]/.test(o[0])) ? r : melange(r); };
function controle() {
  if (aReviser()) return revision('Avant de repasser le contrôle blanc, on revoit ce que tu as raté. Je te corrige tout de suite, et les questions sont différentes.');
  teinte(); fil(0); const c = S.quiz && Array.isArray(S.quiz.q) && S.quiz.q.length && S.quiz.q.every(k => QUIZ[k[0]] && QUIZ[k[0]].v[k[1]]) ? S.quiz : null;
  scene.innerHTML = `<div class="ep"><section class="intro"><div><span class="date">Avant le vrai test</span><h1>Le contrôle blanc</h1><p class="q">« Blanc » veut dire « pour s’entraîner ». Il ressemble au vrai test : même nombre de questions, mêmes sujets. Mais il est un peu plus difficile, pour que tu arrives sans stress le jour du test. Pas de Zip, pas d’indice. La correction arrive à la fin.</p><ul class="regles"><li>✅ Toutes les bonnes réponses cochées, et aucune fausse : <b>1 point</b>.</li><li>❌ Il en manque une, ou il y en a une fausse : <b>0 point</b>. Lis donc chaque réponse avant de cocher.</li><li>🎯 Il faut au moins <b>la moitié</b> des points.</li></ul><div class="pied">${c ? `<button class="btn or" type="button" id="b-rep">Reprendre à la question ${c.i + 1} →</button>` : ''}<button class="btn${c ? ' clair' : ''}" type="button" data-q="20">20 questions</button><button class="btn clair" type="button" data-q="10">Version courte : 10 questions</button></div></div>${img('salle-controle')}</section></div>`;
  $$('[data-q]', scene).forEach(b => b.onclick = () => { S.der = S.der || {}; const n = +b.dataset.q; S.quiz = { n, i: 0, r: [], q: QUIZ.map((x, k) => [x, k]).filter(([x]) => n === 20 || x.d).map(([x, k]) => { const V = x.v.map((_, i) => i), v = melange(V.filter(i => i !== S.der[k]))[0] ?? 0; S.der[k] = v; return [k, v, rangs(x.v[v])]; }) }; sauver(); epreuveBlanche(); });
  if (c) $('#b-rep').onclick = epreuveBlanche; entre();
}
/* Le déroulé d'une épreuve : contrôle blanc (questions maison) ou test officiel (test.js) */
const epreuveBlanche = () => passe(S.quiz, i => { const [k, v, o] = S.quiz.q[i]; return { q: QUIZ[k].v[v], o }; }, S.quiz.q.length, corrige, epreuveBlanche);
function passe(C, lire, N, rendre, encore) {
  const { q, o, c } = lire(C.i), L = Array.from({ length: N });
  scene.innerHTML = `<div class="fin"><section class="carte quiz"><div class="plan" role="group" aria-label="Aller à une question">${L.map((_, i) => `<button type="button" data-p="${i}" class="${i === C.i ? 'ici' : ''}${(C.r[i] || []).length ? ' rep' : ''}" aria-label="Question ${i + 1}${(C.r[i] || []).length ? ', répondue' : ''}">${i + 1}</button>`).join('')}</div><h2 class="sr">Question ${C.i + 1} sur ${N}</h2></section></div>`;
  const z = $('.quiz', scene); question(z, q, o, C.r[C.i] || [], p => { C.r[C.i] = p; sauver(); $(`[data-p="${C.i}"]`, z).classList.toggle('rep', p.length > 0); }); if (c != null) $('.nbr-r', z).textContent = c;
  z.insertAdjacentHTML('beforeend', `<div class="pied">${C.i ? '<button class="btn clair" type="button" id="q-av">← Précédente</button>' : ''}<button class="btn" type="button" id="q-ap">${C.i < N - 1 ? 'Suivante →' : 'Rendre ma copie'}</button></div>`);
  const va = i => { C.i = i; sauver(); encore(); }; $$('[data-p]', z).forEach(b => b.onclick = () => va(+b.dataset.p)); if (C.i) $('#q-av').onclick = () => va(C.i - 1);
  $('#q-ap').onclick = () => { if (C.i < N - 1) return va(C.i + 1); const vide = L.map((_, i) => i).filter(i => !(C.r[i] || []).length); if (!vide.length) return rendre(); const { boite, ferme } = fenetre('Rendre ta copie ?', `<p>${vide.length > 1 ? `Il reste ${vide.length} questions sans réponse : ${vide.map(i => i + 1).join(', ')}.` : `La question ${vide[0] + 1} est sans réponse.`}</p><div class="pied"><button class="btn" type="button">Y retourner</button><button class="btn clair" type="button">Rendre quand même</button></div>`), [a, b] = $$('.pied button', boite); a.onclick = () => { ferme(); va(vide[0]); }; b.onclick = () => { ferme(); rendre(); }; };
  entre();
}
function corrige() {
  const C = S.quiz, R = C.q.map(([k, v], i) => { const q = QUIZ[k].v[v], pris = C.r[i] || []; return { q, m: QUIZ[k].m, pris, ok: exact(q, pris), o: C.q[i][2] }; }), p = R.filter(r => r.ok).length, n = R.length, ok = p >= moitie(n), avant = S.note && S.note.ok;
  if (!S.note || p / n >= S.note.p / S.note.n) S.note = { p, n, ok: ok || !!avant, d: (avant && S.note.d) || jour() }; S.quiz = null;
  /* Ce qui est raté rejoint les révisions, ce qui est réussi en sort */
  C.q.forEach(([k], i) => { S.rev = aRevoir().filter(x => x !== k); if (!R[i].ok) S.rev.push(k); }); sauver();
  const mod = EPISODES.map(e => { const l = R.filter(r => r.m === e.id); return { e, t: l.length, b: l.filter(r => r.ok).length }; }).filter(m => m.t), revoir = mod.filter(m => m.b < m.t);
  scene.innerHTML = `<div class="fin"><div class="diplome"><div class="haut">${img(ok ? moi().img + '-emote-yes' : 'perso-male-c')}<div><h1>${ok ? 'Contrôle réussi !' : 'Pas encore, mais tu progresses'}</h1><p class="note"><b>${p}</b> sur ${n}</p><p>${ok ? (p === n ? 'Sans faute ! Même Zip est impressionné.' : `Tu as ${p === moitie(n) ? 'juste' : 'plus de'} la moitié des points. Relis quand même la correction : le vrai test aura d’autres questions.`) : `Il faut ${moitie(n)} points. Révise d’abord tes erreurs, puis repasse le contrôle : les questions changeront.`}</p></div></div><div class="zone-t"></div>
    <div class="par-m">${mod.map(m => `<div style="--ep:${m.e.c}"><span>${m.e.e} ${m.e.nom}</span><span class="jauge"><i style="width:${m.b / m.t * 100}%"></i></span><b>${m.b} / ${m.t}</b></div>`).join('')}</div>${revoir.length ? `<h3 class="h-rev">À revoir</h3><div class="pastilles">${revoir.map(m => `<button type="button" class="past" data-id="${m.e.id}">${m.e.e} ${m.e.nom}</button>`).join('')}</div>` : ''}<div class="pied">${S.rev.length ? `<button class="btn or" type="button" id="b-rev">Réviser mes erreurs (${S.rev.length}) →</button>` : ''}<button class="btn${S.rev.length ? ' clair' : ' or'}" type="button" id="b-hub">Mon passeport</button>${aReviser() ? '' : '<button class="btn clair" type="button" id="b-re">Repasser le contrôle</button>'}</div></div>
    <section class="carte corr"><h2>La correction</h2>${R.map((r, i) => `<details${r.ok ? '' : ' open'}><summary><i class="${r.ok ? 'b' : 'f'}">${r.ok ? '✓' : '✕'}</i><span>${i + 1}. ${r.q.q}</span></summary><ul>${r.o.map(k => `<li class="${r.q.o[k][1] ? 'j' : r.pris.includes(k) ? 'x' : ''}">${r.q.o[k][0]}${r.pris.includes(k) ? ' <em>ta réponse</em>' : ''}</li>`).join('')}</ul><p>${!r.pris.length ? 'Tu n’as pas répondu. ' : !r.ok && juste(r.q, r.pris) ? 'Ce que tu as coché est juste, mais il manquait au moins une bonne réponse. ' : ''}${r.q.e}</p></details>`).join('')}</section></div>`;
  if (ok && !avant) tamponner($('.zone-t', scene), encre({ nom: 'Validé', c: '#c4265a', forme: 'ovale' }, jour(), ['Validé !']), () => bip(523, 659, 784, 1047));
  $$('[data-id]', scene).forEach(b => b.onclick = () => lancer(EPISODES.find(e => e.id === b.dataset.id))); $('#b-hub').onclick = hub; if ($('#b-re')) $('#b-re').onclick = controle; if ($('#b-rev')) $('#b-rev').onclick = () => revision(); entre();
}
/* ── Réviser ses erreurs : d'autres questions sur les mêmes sujets, corrigées tout de suite ; une question ratée revient plus tard ── */
const aRevoir = () => (Array.isArray(S.rev) ? S.rev : []).filter(k => QUIZ[k]);
function revision(dit) {
  teinte(); const L = aRevoir(); if (!L.length) return finRevision(); fil(0); S.der = S.der || {};
  const k = L[0], Q = QUIZ[k], v = ((S.der[k] || 0) + 1) % Q.v.length, q = Q.v[v], ep = EPISODES.find(e => e.id === Q.m); S.der[k] = v; sauver();
  scene.innerHTML = `<div class="fin"><div class="parle guich">${img('perso-robot')}<div class="bulle"><span class="qui">Zip</span>${dit || 'Ici, ce n’est plus un contrôle : je te corrige tout de suite. Les questions portent sur ce que tu as raté, mais elles sont différentes.'}</div></div><section class="carte rev" style="--ep:${ep.c};--epc:${ep.cc}"><p class="rev-t"><span class="past">${ep.e} ${ep.nom}</span><b>${L.length > 1 ? `Encore ${L.length} sujets à revoir` : 'Dernier sujet à revoir'}</b></p><h2 class="sr">Révision</h2></section></div>`;
  const z = $('.rev', scene); question(z, q); z.insertAdjacentHTML('beforeend', '<div class="pied"><button class="btn" type="button">Valider</button></div>');
  $('.pied .btn', z).onclick = () => {
    const pris = coche(z); if (!pris.length) return retour(z, 'info', 'Rien n’est coché', 'Choisis une réponse avant de valider.');
    const j = exact(q, pris); colore(z, q, pris);
    S.rev = L.slice(1).concat(j ? [] : [k]); sauver(); if (j) { bien(); bip(660, 880); volePieces(z, 3); }
    retour(z, j ? 'ok' : 'ko', j ? 'Compris !' : juste(q, pris) ? 'C’est juste, mais il en manquait' : 'Pas encore', q.e + (j ? '' : ' Ce sujet reviendra un peu plus tard, avec une autre question.'));
    boutonSuite(z, () => revision(j ? 'Un sujet de moins. On continue !' : 'Ce n’est pas grave, c’est fait pour cela. On continue !'), aRevoir().length ? 'Question suivante' : 'Terminer');
    if (!j) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn clair libre'; b.textContent = 'Relire le résumé'; b.onclick = () => fenetre(ep.nom, `<div class="retenir"><ul>${ep.retenir.map(t => `<li>${t}</li>`).join('')}</ul></div>`); $('.pied', z).append(b); faute(z); }
  };
  entre();
}
function finRevision() {
  const ratt = off() && off().es.length && !reussi() && testOuvert();
  bip(523, 659, 784, 1047); scene.innerHTML = `<div class="fin"><div class="diplome"><div class="haut">${img(moi().img + '-emote-yes')}<div><h1>Plus rien à revoir !</h1><p>Tu as répondu juste à une nouvelle question sur chaque sujet raté. C’est le bon moment pour ${ratt ? 'passer le rattrapage' : 'repasser le contrôle blanc'}.</p></div></div><div class="pied"><button class="btn or" type="button" id="b-re">${ratt ? 'Passer le rattrapage' : 'Repasser le contrôle'} →</button><button class="btn clair" type="button" id="b-hub">Mon passeport</button></div></div></div>`;
  $('#b-re').onclick = ratt ? testOfficiel : controle; $('#b-hub').onclick = hub; entre();
}
function bilan() {
  teinte(); fil(0);
  scene.innerHTML = `<div class="fin"><div class="diplome imprime"><h1>Mon passeport d’entraînement</h1>${passeportHTML()}<div class="retenir"><h3>À relire la veille du test</h3><ul>${EPISODES.map(e => `<li><b>${e.nom}.</b> ${e.retenir[e.id === 'budget' ? 2 : 0]}</li>`).join('')}</ul></div><p><small>Entraînement fait sur mathenlarge.fr. Ce n’est pas le diplôme officiel du passeport EDUCFI, qui se passe au collège.</small></p></div><div class="pied sans-print"><button class="btn or" type="button" id="b-imp">Imprimer</button><button class="btn clair" type="button" id="b-hub">Retour</button></div></div>`;
  $('#b-imp').onclick = () => print(); $('#b-hub').onclick = hub; entre();
}

/* Espaces insécables dans tout ce qui s'affiche : jamais un « ! » ou un « € » seul en début de ligne */
const colle = n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t = n.nodeType === 3 ? n : w.nextNode(); while (t) { const v = ty(t.data); if (v !== t.data) t.data = v; t = w.nextNode(); } };
const oeil = new MutationObserver(L => L.forEach(m => m.addedNodes.forEach(colle))); ['#scene', '#modale'].forEach(s => oeil.observe($(s), { childList: true, subtree: true }));
$('#b-retour').onclick = $('#b-ville').onclick = () => S.heros ? hub() : accueil();
majCagnotte(); badge(); accueil();
