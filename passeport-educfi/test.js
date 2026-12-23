/* Objectif passeport — le test officiel : code du jour, questionnaire, rattrapage, envoi au professeur. */
'use strict';
const OF = window.OFFICIEL, PAGE_PROF = 'https://mathenlarge.fr/passeport-prof.html', ENVOIS_MAX = 2;
/* Même service d'envoi que les devoirs maison (dm-eleve.js) */
const ENVOI = { script: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js', cle: '1YKIi4or8eaRiVBZb', service: 'service_ze2yuu9', modele: 'template_3talbpa' };
/* S.off = { q: 10 ou 20, u: numéro de copie, id: { n, p, c }, code, e: essai en cours { i, r, a, s }, es: essais rendus { t, m, s, r }, att: sujets ratés, env: dates d'envoi } */
const off = () => { const o = S.off; return o && typeof o === 'object' && Array.isArray(o.es) && (o.q === 10 || o.q === 20) ? o : null; };
const dernier = () => { const o = off(); return o && o.es.length ? o.es[o.es.length - 1] : null; };
const noteTest = () => { const o = off(), d = dernier(); return d ? OF.points(o.q, d.r) : 0; };
const reussi = () => !!dernier() && noteTest() >= off().q / 2;
const testOuvert = () => pret() && !!(S.note && S.note.ok);
/* Le rattrapage s'ouvre quand tous les sujets ratés au test ont été révisés */
const aRattraper = () => { const o = off(); return o && o.es.length && !reussi() ? aRevoir().filter(k => (o.att || []).includes(k)) : []; };
const quand = t => { const d = new Date(t); return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`; };

function carteTest() {
  const ok = testOuvert(), o = off(), r = reussi();
  return `<button type="button" class="lieu-c final test${ok && !r ? ' suivant' : ''}${r ? ' fait' : ''}" id="b-test" style="--ep:#8a2f5c;--epc:#fde4ee" ${ok ? '' : 'disabled'}>${img('objet-tampon')}<span class="nm"><small>${!ok ? '🔒 Réussis d’abord le contrôle blanc' : r ? (COMPTE.code() ? '✅ Réussi' : o.env && o.env.length ? '✅ Réussi et envoyé' : '✅ Réussi. Il reste à l’envoyer !') : o && o.es.length ? 'Rattrapage' : 'Il s’ouvre en classe, avec un code'}</small><b>Le test officiel</b></span></button>`;
}
function testOfficiel() {
  if (!testOuvert()) return hub(); teinte(); fil(0); const o = off();
  if (reussi()) return testReussi(); if (o && o.e) return testIntro(); if (aRattraper().length) return testRate(); testIntro();
}
function testIntro() {
  const o = off(), e = o && o.e, id = (o && o.id) || { n: '', p: S.nom || '', c: '' }, ratt = o && o.es.length, avec = !!COMPTE.code();
  scene.innerHTML = `<div class="ep"><section class="intro officiel"><div><span class="date">${ratt ? `Essai n° ${o.es.length + 1}` : 'Cette fois, c’est pour de vrai'}</span><h1>${ratt ? 'Le rattrapage' : 'Le test officiel'}</h1><p class="q">Voici les questions du vrai passeport EDUCFI. ${avec ? 'Ta copie arrive toute seule à ton professeur.' : 'Quand le test est réussi, tu envoies ta copie à ton professeur.'}</p><ul class="regles"><li>🤫 Pas d’aide : ni Zip, ni lexique, ni les autres élèves. Tu peux écouter les questions avec 🔊.</li><li>🎯 Comme au contrôle blanc : il faut la moitié des points, et une réponse fausse cochée donne 0 à la question.</li><li>👀 Reste sur cette page : ton professeur verra la durée du test et le nombre de fois où tu l’as quittée.</li></ul>
    ${e ? `<div class="pied"><button class="btn or" type="button" id="t-rep">Reprendre à la question ${e.i + 1} →</button></div>` : `<form class="identite" novalidate>${avec ? '' : `<label>Nom<input id="t-n" maxlength="30" autocomplete="off" value="${propre(id.n)}"></label><label>Prénom<input id="t-p" maxlength="30" autocomplete="off" value="${propre(id.p)}"></label><label>Classe<input id="t-c" maxlength="8" autocomplete="off" placeholder="4e B" value="${classePropre(id.c)}"></label>`}<label>Code du jour<input id="t-k" maxlength="4" inputmode="numeric" autocomplete="off" placeholder="donné en classe"></label><div class="pied"><button class="btn or" type="submit">Commencer le test →</button></div></form>`}</div>${img('salle-controle')}</section></div>`;
  if (e) $('#t-rep').onclick = epreuve;
  else $('.identite', scene).onsubmit = ev => {
    ev.preventDefault(); const f = ev.target, v = k => $('#t-' + k) ? $('#t-' + k).value.trim() : '', manque = !avec && ['n', 'p', 'c'].find(k => !v(k)), k = v('k'), q = [20, 10].find(n => OF.code(n) === k);
    $$('input', f).forEach(i => i.removeAttribute('aria-invalid')); const non = (c, t, x) => { $('#t-' + c).setAttribute('aria-invalid', 'true'); $('#t-' + c).focus(); retour(f, 'info', t, x); };
    if (manque) return non(manque, 'Il manque quelque chose', 'Écris ton nom, ton prénom et ta classe : ils seront sur ta copie.');
    if (!q) return non('k', 'Ce n’est pas le code du jour', 'Le code a quatre chiffres et il change chaque jour. Demande-le à ton professeur.');
    /* Changer de version (10 ou 20) recommence les essais : on ne mélange pas deux notes différentes */
    S.off = { q, u: (o && o.u) || Date.now().toString(36) + Math.random().toString(36).slice(2, 7), id: avec ? id : { n: propre30(v('n')), p: propre30(v('p')), c: classePropre(v('c')) }, es: o && o.q === q ? o.es : [], att: o && o.q === q ? o.att : [], env: [], e: { i: 0, r: [], a: 0, s: 0 } }; sauver(); epreuve();
  };
  entre();
}
const propre30 = t => propre(t).trim(), classePropre = t => String(t || '').replace(/[^\p{L}\d °-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 8);
function epreuve() {
  const o = off(), V = OF.version(o.q); passe(o.e, i => { const q = OF.Q[V[i]]; return { q, o: q.o.map((_, j) => j), c: OF.consigne(q) }; }, V.length, rendreTest, epreuve); $('.quiz', scene).classList.add('officiel'); suivi.la = true;
}
/* Durée réellement passée sur le test, et nombre de fois où la page a été quittée */
const suivi = { la: false }, dessus = () => !!$('.quiz.officiel', scene);
setInterval(() => { const o = off(), e = o && o.e; if (!e) return void (suivi.la = false); if (dessus()) { if (!document.hidden) { e.a = (e.a || 0) + 5; sauver(); } } else if (suivi.la) { suivi.la = false; e.s = (e.s || 0) + 1; sauver(); } }, 5000);
document.addEventListener('visibilitychange', () => { const o = off(); if (document.hidden && o && o.e && dessus()) { o.e.s = (o.e.s || 0) + 1; sauver(); } });

function rendreTest() {
  const o = off(), e = o.e, V = OF.version(o.q); suivi.la = false;
  o.es.push({ t: new Date().toISOString(), m: Math.max(1, Math.round((e.a || 0) / 60)), s: e.s || 0, r: V.map((_, i) => (e.r[i] || []).slice().sort().join('')) }); o.e = null;
  o.att = V.filter((k, i) => !OF.juste(OF.Q[k], e.r[i] || [])); if (!reussi()) S.rev = [...new Set([...aRevoir(), ...o.att])]; sauver();
  reussi() ? testReussi(true) : testRate();
}
function testRate() {
  const o = off(), L = aRattraper(), M = [...new Set(o.att.map(k => QUIZ[k].m))].map(id => EPISODES.find(e => e.id === id));
  scene.innerHTML = `<div class="fin"><div class="diplome"><div class="haut">${img('perso-male-c')}<div><h1>Pas encore, mais ce n’est pas fini</h1><p class="note"><b>${noteTest()}</b> sur ${o.q}</p><p>Il faut ${o.q / 2} points. Tu as droit à un rattrapage : révise d’abord ce qui t’a manqué, puis repasse le test.</p></div></div><h3 class="h-rev">Les sujets à revoir</h3><div class="pastilles">${M.map(e => `<button type="button" class="past" data-id="${e.id}">${e.e} ${e.nom}</button>`).join('')}</div><ol class="etapes-r"><li>Révise tes ${L.length} erreurs, avec d’autres questions et la correction.</li><li>Passe le rattrapage.</li></ol><div class="pied"><button class="btn or" type="button" id="b-rev">Réviser mes erreurs (${L.length}) →</button><button class="btn clair" type="button" id="b-hub">Mon passeport</button></div></div></div>`;
  $$('[data-id]', scene).forEach(b => b.onclick = () => lancer(EPISODES.find(e => e.id === b.dataset.id))); $('#b-rev').onclick = () => revision(); $('#b-hub').onclick = hub; entre();
}
function testReussi(neuf) {
  const o = off(), p = noteTest(), n = (o.env || []).length, avec = !!COMPTE.code(); o.id = o.id || { n: '', p: S.nom || '', c: '' };
  scene.innerHTML = `<div class="fin"><div class="diplome"><div class="haut">${img(moi().img + '-emote-yes')}<div><h1>Test réussi !</h1><p class="note"><b>${p}</b> sur ${o.q}</p><p>${o.es.length > 1 ? `Réussi à l’essai n° ${o.es.length} : tes révisions ont payé.` : 'Réussi du premier coup.'} C’est le collège qui te remettra le passeport officiel.</p></div></div><div class="zone-t"></div>
    ${avec ? '<section class="envoi" id="env-c"></section>' : `<section class="envoi${n ? ' parti' : ''}"><h2>${n ? '✅ Copie envoyée' : 'Dernière étape : envoie ta copie'}</h2><p class="env-t">${n ? `Partie le ${quand(o.env[n - 1])}. Tu n’as plus rien à faire.` : 'Ton professeur recevra ton nom, ta note et toutes tes réponses. Vérifie bien ton nom.'}</p><form class="identite" novalidate>${n >= ENVOIS_MAX ? '' : `<label>Nom<input id="t-n" maxlength="30" autocomplete="off" value="${propre(o.id.n)}"></label><label>Prénom<input id="t-p" maxlength="30" autocomplete="off" value="${propre(o.id.p)}"></label><label>Classe<input id="t-c" maxlength="8" autocomplete="off" value="${classePropre(o.id.c)}"></label>`}<div class="pied">${n >= ENVOIS_MAX ? '' : `<button class="btn ${n ? 'clair' : 'or'}" type="submit" id="t-env">${n ? 'Mon nom était faux : renvoyer' : 'Envoyer à mon professeur →'}</button>`}<button class="btn clair" type="button" id="b-hub">Mon passeport</button></div></form></section>`}</div></div>`;
  if (avec) copieEnLigne(); if (neuf) tamponner($('.zone-t', scene), encre({ nom: 'Réussi', c: '#c4265a', forme: 'ovale' }, jour(), ['Réussi !']), () => bip(523, 659, 784, 1047));
  if (avec) return entre(); $('#b-hub').onclick = hub; const f = $('.identite', scene); f.onsubmit = ev => { ev.preventDefault(); if ($('#t-env')) envoyerTest(f); }; if (n < ENVOIS_MAX) serviceEnvoi().catch(() => {}); entre();
}

/* Avec un code d'élève, la copie est déjà en route : on dit seulement si elle est arrivée */
function copieEnLigne() {
  const z = $('#env-c'); if (!z) return CODE.suivre(null); const e = COMPTE.etat(), ok = e === 'ok', panne = e === 'panne'; z.className = 'envoi' + (ok ? ' parti' : '');
  z.innerHTML = `<h2>${ok ? '✅ Ton professeur a reçu ta copie' : panne ? '⚠️ Ta copie n’est pas encore partie' : 'Ta copie part…'}</h2><p class="env-t">${ok ? 'Tu n’as plus rien à faire.' : panne ? 'Internet ne répond pas. Ta copie est gardée ici, rien n’est perdu. <b>Ne ferme pas cette page</b> et préviens ton professeur.' : 'Reste sur cette page encore un instant.'}</p><div class="pied">${panne ? '<button class="btn or" type="button" id="b-re-env">Réessayer</button>' : ''}<button class="btn clair" type="button" id="b-hub">Mon passeport</button></div>`;
  $('#b-hub').onclick = hub; if (panne) $('#b-re-env').onclick = () => COMPTE.maintenant(); CODE.suivre(copieEnLigne);
}

/* ── Envoi ── */
const copieTest = () => { const o = off(); return { d: OF.ID, v: 1, u: o.u, t: new Date().toISOString(), n: o.id.n, p: o.id.p, c: o.id.c, q: o.q, es: o.es }; };
function resumeTest(c) {
  const V = OF.version(c.q), d = c.es[c.es.length - 1];
  return [`${c.p} ${c.n} — ${c.c}`, `Test officiel EDUCFI, ${c.q} questions : ${OF.points(c.q, d.r)} / ${c.q}`, `Essais : ${c.es.map(e => `${OF.points(c.q, e.r)}/${c.q} (${e.m} min, page quittée ${e.s} fois)`).join(' puis ')}`, '', ...V.map((k, i) => { const q = OF.Q[k], p = OF.cases(d.r[i]); return `${i + 1}. [${OF.juste(q, p) ? 1 : 0}] ${q.q}\n    → ${p.map(j => q.o[j][0]).join(' / ') || '(pas de réponse)'}`; })].join('\n');
}
let attenteEnvoi = null;
const serviceEnvoi = () => window.emailjs ? Promise.resolve(window.emailjs) : attenteEnvoi || (attenteEnvoi = new Promise((ok, non) => { const s = document.createElement('script'), rate = () => { attenteEnvoi = null; s.remove(); non(new Error('service d’envoi non chargé')); }; s.src = ENVOI.script; s.onload = () => window.emailjs ? ok(window.emailjs) : rate(); s.onerror = rate; setTimeout(() => window.emailjs || rate(), 15000); document.head.append(s); }));
async function envoyerTest(f) {
  const v = k => $('#t-' + k).value.trim(), b = $('#t-env'), o = off(); if (b.disabled) return; const manque = ['n', 'p', 'c'].find(k => !v(k));
  if (manque) { $('#t-' + manque).focus(); return retour(f, 'info', 'Il manque quelque chose', 'Écris ton nom, ton prénom et ta classe.'); }
  o.id = { n: propre30(v('n')), p: propre30(v('p')), c: classePropre(v('c')) }; sauver(); const c = copieTest(), txt = b.textContent; b.disabled = true; b.textContent = 'Envoi en cours…';
  try {
    const [L, E] = await Promise.all([OF.lien(c, PAGE_PROF), serviceEnvoi()]);
    await E.send(ENVOI.service, ENVOI.modele, { dm_titre: `Passeport EDUCFI, test réussi : ${noteTest()} / ${o.q}`, nom: c.n, prenom: c.p, classe: c.c, date_envoi: quand(c.t), reponses_texte: resumeTest(c), lien_correction: L, donnees_json: JSON.stringify(c) }, { publicKey: ENVOI.cle });
    (o.env = o.env || []).push(c.t); sauver(); bip(660, 880, 1100); if ($('.envoi', scene)) testReussi();
  } catch (e) {
    console.warn('Envoi impossible', e); if (!b.isConnected) return; b.disabled = false; b.textContent = txt;
    retour(f, 'ko', 'L’envoi n’a pas marché', 'Ta copie est gardée ici, rien n’est perdu. Vérifie la connexion et réessaie. Si cela continue, télécharge ta copie et donne le fichier à ton professeur.');
    if (!$('#t-tel')) { const t = document.createElement('button'); t.type = 'button'; t.id = 't-tel'; t.className = 'btn clair'; t.textContent = 'Télécharger ma copie'; t.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(copieTest())], { type: 'application/json' })); a.download = `educfi_${`${o.id.n}_${o.id.p}`.normalize('NFD').replace(/[^\w-]+/g, '')}.json`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }; $('.pied', f).append(t); }
  }
}
CODE.reprise();
