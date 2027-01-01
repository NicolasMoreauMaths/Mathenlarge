/* ══════════════════════════════════════════════════════════════════
   LE BONUS GEOGEBRA (4e et 3e) : un devoir facultatif.
   L'élève tape son code personnel, jamais son nom. Sa progression le suit
   alors d'un ordinateur à l'autre, et il envoie son bonus quand toutes les
   missions sont réussies : un bonus envoyé est donc toujours juste (bleu). Rien n'est
   enregistré des erreurs ni du nombre d'essais. Le professeur le voit dans « Devoirs maison »
   (dm-bonus.js). Sans code, les activités marchent normalement.

   Rangé comme un devoir maison, sous eleves/{code}.dm.{NIVEAU.bonus} :
     { p: { 1: [missions réussies], 2: […], 3: […] }, c: { t: date d'envoi } | null }
   Les règles de la base n'ont pas à changer (mission-cv-firestore.rules).
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const C = window.COMPTE, NIV = window.NIVEAU;
if (!C || !NIV.bonus) return;
const TOTAL = Object.values(ACTIVITES).map(a => a.missions.length), TOUT = TOTAL.reduce((a, b) => a + b, 0);
let E = null, lien = {}, avant = null, D = null, occupe = false;

/* Ce texte a pu être modifié : on ne garde que des numéros de mission qui existent */
function propre(o) {
  const p = {}; TOTAL.forEach((n, k) => { const L = o && o.p && Array.isArray(o.p[k + 1]) ? o.p[k + 1] : []; p[k + 1] = [...new Set(L)].filter(x => Number.isInteger(x) && x >= 0 && x < n); });
  const t = o && o.c && Date.parse(o.c.t); return { p, c: t ? { t: new Date(t).toISOString() } : null };
}
const nb = p => TOTAL.reduce((s, _, k) => s + (p[k + 1] || []).length, 0);
const local = () => { try { return propre({ p: JSON.parse(localStorage.getItem(NIV.cle)) }).p; } catch (e) { return propre(null).p; } };
const oublier = () => { try { localStorage.removeItem(NIV.cle); } catch (e) {} };
const ouvert = () => !!E;
const jour = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

C.relier({ champ: 'dm', sous: NIV.bonus, donner: () => E, etat: () => { if (D && D.open && !occupe) peindre(); } });

/* ───────── La fenêtre ───────── */
function peindre(msg, genre) {
  const m = msg ? `<p class="b-${genre || 'non'}" role="status">${msg}</p>` : '';
  if (!E) {
    D.innerHTML = `<h2>Bonus facultatif</h2><p>Réussis les ${TOUT} missions des trois activités GeoGebra, puis envoie-les à ton professeur : <b>tu auras bleu</b>.</p><p>Tu ne risques rien. Chaque mission est vérifiée tout de suite, tu recommences autant que tu veux, et tes erreurs ne comptent pas.</p>
      <form novalidate><label for="bonusC">Ton code personnel</label><input id="bonusC" placeholder="RENARD-1234-AB" maxlength="24" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button class="bleu">Entrer</button></form>${m}
      <p>C'est le code donné par ton professeur, le même que pour la Pause Maths. Ton nom n'est pas demandé.</p><div class="b-actions"><button data-b="fermer">Jouer sans code</button></div>`;
    return;
  }
  const n = nb(E.p), fini = n === TOUT, et = C.etat();
  D.innerHTML = `<h2>Bonus facultatif</h2><p>Code <b>${C.code()}</b> : <b>${n} mission${n > 1 ? 's' : ''} sur&nbsp;${TOUT}</b>.</p>
    <ul>${TOTAL.map((t, k) => `<li><span>${ACTIVITES[k + 1].titre}</span><b>${E.p[k + 1].length} / ${t}</b></li>`).join('')}</ul>
    ${avant ? `<p><b>${nb(avant)} mission${nb(avant) > 1 ? 's ont' : ' a'} été réussie${nb(avant) > 1 ? 's' : ''} sur cet appareil avant d'entrer le code.</b> C'était toi&nbsp;?</p><div class="b-actions"><button class="bleu" data-b="moi">Oui, je les garde</button><button data-b="pasmoi">Non, ce n'était pas moi</button></div>` : ''}
    ${E.c && et !== 'panne' && et !== 'envoi' ? `<p class="b-oui">Bonus envoyé le ${jour(E.c.t)}. Bravo, c'est bleu. Ton professeur le verra avec les devoirs maison.</p>` : ''}
    ${!E.c ? `<p>${fini ? '<b>Tout est vérifié et tout est juste.</b> Envoie ton bonus : c\'est bleu, à coup sûr.' : 'Quand toutes les missions seront réussies, tu pourras envoyer ton bonus et tu auras bleu. Prends ton temps : ta progression est gardée avec ton code, et tes erreurs ne comptent pas.'}</p>` : ''}
    ${et === 'panne' ? '<p class="b-non">Internet ne répond pas. Ton travail est gardé sur cet appareil et partira dès que possible.</p>' : et === 'ailleurs' ? '<p class="b-non">Ton bonus est ouvert sur une autre page. Ferme ton code, puis entre-le de nouveau.</p>' : et === 'ferme' ? '<p class="b-non">Ce code ne marche plus. Demande à ton professeur.</p>' : ''}${m}
    <div class="b-actions">${E.c ? '' : `<button class="bleu" data-b="envoyer" ${fini ? '' : 'disabled'}>Envoyer mon bonus</button>`}<button data-b="fermer">Continuer</button><button data-b="quitter">J'ai fini : fermer mon code</button></div>`;
}
function montrer() { if (!D) fenetre(); peindre(); if (!D.open) D.showModal(); }
function bouton() { const b = document.querySelector('#bonusB'); if (b) b.textContent = !E ? 'Bonus : mon code' : E.c ? 'Bonus envoyé' : `Bonus ${nb(E.p)}/${TOUT}`; }
function adopter(d) { E = propre(d); bouton(); lien.reprendre && lien.reprendre(); }

async function entrer(saisie) {
  if (!C.normaliser(saisie)) return peindre('Ce code n\'a pas la bonne forme. Exemple : RENARD-1234-AB.');
  const b = D.querySelector('form button'); b.disabled = true; occupe = true;
  try {
    const r = await C.ouvrir(saisie), L = local(); adopter(r.d);
    avant = Object.keys(L).some(k => L[k].some(x => !E.p[k].includes(x))) ? L : null; occupe = false; peindre();
  } catch (e) { occupe = false; peindre(e.type === 'inconnu' ? 'Ce code n\'existe pas. Vérifie chaque lettre et chaque chiffre.' : 'Internet ne répond pas. Réessaie dans un instant.'); const i = D.querySelector('input'); if (i) { i.value = saisie; i.focus(); } }
}
async function envoyer() {
  if (nb(E.p) !== TOUT) return;
  occupe = true; D.querySelectorAll('button').forEach(b => { b.disabled = true; });
  E.c = { t: new Date().toISOString() }; C.sauver(true); const ok = await C.maintenant();
  occupe = false; if (!ok) E.c = null, C.sauver(); bouton(); peindre(ok ? '' : 'Ton bonus n\'est pas encore parti. Réessaie dans un instant.');
}
function fenetre() {
  D = document.createElement('dialog'); D.id = 'bonusD'; D.setAttribute('aria-label', 'Bonus facultatif'); document.body.append(D);
  D.addEventListener('submit', e => { e.preventDefault(); entrer(D.querySelector('input').value); });
  D.addEventListener('click', async e => {
    const b = e.target.closest('[data-b]'); if (!b) return; const q = b.dataset.b;
    if (q === 'fermer') D.close();
    if (q === 'moi') { for (const k in avant) E.p[k] = [...new Set([...E.p[k], ...avant[k]])]; avant = null; oublier(); C.sauver(true); adopter(E); peindre(); }
    if (q === 'pasmoi') { avant = null; oublier(); peindre(); }
    if (q === 'envoyer') envoyer();
    if (q === 'quitter') { b.disabled = true; occupe = true; const ok = await C.quitter(); occupe = false; if (!ok) return peindre('Ta dernière mission n\'est pas encore enregistrée. Attends quelques secondes, puis réessaie.'); E = null; avant = null; bouton(); lien.reprendre && lien.reprendre(); D.close(); }
  });
}
document.addEventListener('click', e => { if (e.target.closest('[data-bonus]')) montrer(); });

window.BONUS = {
  ouvert, lire: () => E.p,
  ecrire(p) { E.p = propre({ p }).p; C.sauver(true); bouton(); },
  bouton: () => '<button id="bonusB" data-bonus>Bonus : mon code</button>',
  bilan() {
    const p = E ? E.p : local(), n = nb(p);
    return E && E.c ? '' : n === TOUT ? '<p>Les trois activités sont réussies et vérifiées. Envoie-les à ton professeur : c\'est bleu, à coup sûr.</p><button class="bleu" data-bonus>Envoyer mon bonus</button>'
      : `<p>Bonus facultatif : encore ${TOUT - n} mission${TOUT - n > 1 ? 's' : ''} dans les autres activités, et tu pourras tout envoyer à ton professeur pour avoir bleu.</p>`;
  },
  relier(a) { lien = a; }
};
/* Page rechargée, ou activité suivante : le code est encore ouvert */
if (C.code()) {
  const d = C.ici(); if (d) E = propre(d);
  else C.ouvrir(C.code()).then(r => adopter(r.d), () => {});
  addEventListener('DOMContentLoaded', bouton); setTimeout(bouton, 0);
}
})();
