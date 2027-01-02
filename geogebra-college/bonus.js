/* ══════════════════════════════════════════════════════════════════
   LE BONUS GEOGEBRA (4e et 3e) : un devoir facultatif.
   L'élève tape son code personnel, jamais son nom. Sa progression le suit
   alors d'un ordinateur à l'autre. Chaque activité compte à part : quand ses missions
   sont toutes réussies, il l'envoie et il a bleu (un bleu par activité). Rien n'est
   enregistré des erreurs ni du nombre d'essais. Le professeur le voit dans « Devoirs maison »
   (dm-bonus.js). Sans code, les activités marchent normalement.

   Rangé comme un devoir maison, sous eleves/{code}.dm.{NIVEAU.bonus} :
     { p: { 1: [missions réussies], 2: […], 3: […] }, c: { 1: { t: date d'envoi }, … } }
   Les règles de la base n'ont pas à changer (mission-cv-firestore.rules).
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const C = window.COMPTE, NIV = window.NIVEAU;
if (!C || !NIV.bonus) return;
const TOTAL = Object.values(ACTIVITES).map(a => a.missions.length), N = +document.documentElement.dataset.activite, NUMS = TOTAL.map((_, k) => k + 1);
let E = null, lien = {}, avant = null, D = null, occupe = false;

/* Ce texte a pu être modifié : on ne garde que des numéros de mission qui existent */
function propre(o) {
  const p = {}; TOTAL.forEach((n, k) => { const L = o && o.p && Array.isArray(o.p[k + 1]) ? o.p[k + 1] : []; p[k + 1] = [...new Set(L)].filter(x => Number.isInteger(x) && x >= 0 && x < n); });
  const c = {}; NUMS.forEach(k => { const x = o && o.c && (o.c[k] || (o.c.t ? o.c : null)), t = x && Date.parse(x.t); if (t && p[k].length === TOTAL[k - 1]) c[k] = { t: new Date(t).toISOString() }; }); // o.c.t : premier format, un seul envoi pour tout
  return { p, c };
}
const finie = (p, k) => p[k].length === TOTAL[k - 1];
const nb = p => TOTAL.reduce((s, _, k) => s + (p[k + 1] || []).length, 0);
const local = () => { try { return propre({ p: JSON.parse(localStorage.getItem(NIV.cle)) }).p; } catch (e) { return propre(null).p; } };
const oublier = () => { try { localStorage.removeItem(NIV.cle); } catch (e) {} };
const ouvert = () => !!E;
const jour = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');

C.relier({ champ: 'dm', sous: NIV.bonus, donner: () => E, etat: () => { if (D && D.open && !occupe) peindre(); } });

/* ───────── La fenêtre ───────── */
function peindre(msg, genre) {
  const m = msg ? `<p class="b-${genre || 'non'}" role="status">${msg}</p>` : '';
  if (!E) {
    D.innerHTML = `<h2>Bonus facultatif</h2><p><b>Une activité réussie, c'est un bleu.</b> Fais les ${TOTAL[N - 1]} missions de cette activité, puis envoie-la à ton professeur. Une seule suffit. Si tu en fais d'autres, chacune te donne un bleu de plus.</p><p>Tu ne risques rien. Chaque mission est vérifiée tout de suite, tu recommences autant que tu veux, et tes erreurs ne comptent pas.</p>
      <form novalidate><label for="bonusC">Ton code personnel</label><input id="bonusC" placeholder="RENARD-1234-AB" maxlength="24" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button class="bleu">Entrer</button></form>${m}
      <p>C'est le code donné par ton professeur, le même que pour la Pause Maths. Ton nom n'est pas demandé.</p><div class="b-actions"><button data-b="fermer">Jouer sans code</button></div>`;
    return;
  }
  const et = C.etat(), ok = et !== 'panne' && et !== 'envoi', ici = E.p[N].length, reste = TOTAL[N - 1] - ici;
  const ligne = k => E.c[k] && ok ? '<b class="b-oui">Envoyée : bleu</b>' : finie(E.p, k) && !E.c[k] ? `<button class="bleu" data-b="envoyer" data-k="${k}" aria-label="Envoyer l'activité ${k}">Envoyer</button>` : `<b>${E.p[k].length} / ${TOTAL[k - 1]}</b>`;
  const autre = NUMS.find(k => !E.c[k] && k !== N);
  D.innerHTML = `<h2>Bonus facultatif</h2><p>Code <b>${C.code()}</b>. <b>Une activité réussie, c'est un bleu.</b></p>
    <ul>${NUMS.map(k => `<li${k === N ? ' class="b-ici"' : ''}><span>${k}. ${ACTIVITES[k].titre}</span>${ligne(k)}</li>`).join('')}</ul>
    ${avant ? `<p><b>${nb(avant)} mission${nb(avant) > 1 ? 's ont' : ' a'} été réussie${nb(avant) > 1 ? 's' : ''} sur cet appareil avant d'entrer le code.</b> C'était toi&nbsp;?</p><div class="b-actions"><button class="bleu" data-b="moi">Oui, je les garde</button><button data-b="pasmoi">Non, ce n'était pas moi</button></div>` : ''}
    ${E.c[N] ? ok ? `<p class="b-oui">Activité envoyée le ${jour(E.c[N].t)}. Bravo, c'est bleu.</p>${autre ? '<p>Tu peux t\'arrêter là. Si tu veux un autre bleu, fais une autre activité.</p>' : '<p>Tu as envoyé les trois activités : trois bleus !</p>'}` : ''
      : reste ? `<p>Encore ${reste} mission${reste > 1 ? 's' : ''} dans cette activité, et tu pourras l'envoyer pour avoir bleu. Prends ton temps : ta progression est gardée avec ton code, et tes erreurs ne comptent pas.</p>` : '<p><b>Cette activité est réussie et vérifiée.</b> Envoie-la : c\'est bleu, à coup sûr.</p>'}
    ${et === 'panne' ? '<p class="b-non">Internet ne répond pas. Ton travail est gardé sur cet appareil et partira dès que possible.</p>' : et === 'ailleurs' ? '<p class="b-non">Ton bonus est ouvert sur une autre page. Ferme ton code, puis entre-le de nouveau.</p>' : et === 'ferme' ? '<p class="b-non">Ce code ne marche plus. Demande à ton professeur.</p>' : ''}${m}
    <div class="b-actions"><button data-b="fermer">Continuer</button><button data-b="quitter">J'ai fini : fermer mon code</button></div>`;
}
function montrer() { if (!D) fenetre(); peindre(); if (!D.open) D.showModal(); }
function bouton() { const b = document.querySelector('#bonusB'); if (b) b.textContent = !E ? 'Bonus : mon code' : E.c[N] ? 'Bonus envoyé' : finie(E.p, N) ? 'Envoyer mon bonus' : `Bonus ${E.p[N].length}/${TOTAL[N - 1]}`; }
function adopter(d) { E = propre(d); bouton(); lien.reprendre && lien.reprendre(); }

async function entrer(saisie) {
  if (!C.normaliser(saisie)) return peindre('Ce code n\'a pas la bonne forme. Exemple : RENARD-1234-AB.');
  const b = D.querySelector('form button'); b.disabled = true; occupe = true;
  try {
    const r = await C.ouvrir(saisie), L = local(); adopter(r.d);
    avant = Object.keys(L).some(k => L[k].some(x => !E.p[k].includes(x))) ? L : null; occupe = false; peindre();
  } catch (e) { occupe = false; peindre(e.type === 'inconnu' ? 'Ce code n\'existe pas. Vérifie chaque lettre et chaque chiffre.' : 'Internet ne répond pas. Réessaie dans un instant.'); const i = D.querySelector('input'); if (i) { i.value = saisie; i.focus(); } }
}
async function envoyer(k) {
  if (!NUMS.includes(k) || !finie(E.p, k) || E.c[k]) return;
  occupe = true; D.querySelectorAll('button').forEach(b => { b.disabled = true; });
  E.c[k] = { t: new Date().toISOString() }; C.sauver(true); const ok = await C.maintenant();
  occupe = false; if (!ok) { delete E.c[k]; C.sauver(); } bouton(); peindre(ok ? '' : 'Ton activité n\'est pas encore partie. Réessaie dans un instant.');
}
function fenetre() {
  D = document.createElement('dialog'); D.id = 'bonusD'; D.setAttribute('aria-label', 'Bonus facultatif'); document.body.append(D);
  D.addEventListener('submit', e => { e.preventDefault(); entrer(D.querySelector('input').value); });
  D.addEventListener('click', async e => {
    const b = e.target.closest('[data-b]'); if (!b) return; const q = b.dataset.b;
    if (q === 'fermer') D.close();
    if (q === 'moi') { for (const k in avant) E.p[k] = [...new Set([...E.p[k], ...avant[k]])]; avant = null; oublier(); C.sauver(true); adopter(E); peindre(); }
    if (q === 'pasmoi') { avant = null; oublier(); peindre(); }
    if (q === 'envoyer') envoyer(+b.dataset.k);
    if (q === 'quitter') { b.disabled = true; occupe = true; const ok = await C.quitter(); occupe = false; if (!ok) return peindre('Ta dernière mission n\'est pas encore enregistrée. Attends quelques secondes, puis réessaie.'); E = null; avant = null; bouton(); lien.reprendre && lien.reprendre(); D.close(); }
  });
}
document.addEventListener('click', e => { if (e.target.closest('[data-bonus]')) montrer(); });

window.BONUS = {
  ouvert, lire: () => E.p,
  ecrire(p) { E.p = propre({ p }).p; C.sauver(true); bouton(); },
  bouton: () => '<button id="bonusB" data-bonus>Bonus : mon code</button>',
  bilan() {
    const p = E ? E.p : local(), reste = TOTAL[N - 1] - p[N].length;
    return E && E.c[N] ? '' : !reste ? '<p>Cette activité est réussie et vérifiée. Envoie-la à ton professeur : c\'est bleu, à coup sûr.</p><button class="bleu" data-bonus>Envoyer pour avoir bleu</button>'
      : `<p>Bonus facultatif : encore ${reste} mission${reste > 1 ? 's' : ''} dans cette activité, et tu pourras l'envoyer à ton professeur pour avoir bleu.</p>`;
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
