/* ══════════════════════════════════════════════════════════════════════
   ACCÈS À L'ESPACE DE CORRECTION — mot de passe du professeur.

   Le mot de passe n'est écrit nulle part : ce fichier n'en garde qu'une
   empreinte, à partir de laquelle on ne peut pas le relire. Pour le changer :
       node scripts/mot_de_passe_prof.js
   (le script demande le nouveau mot de passe et réécrit les deux lignes ci-dessous).

   Tant que le bon mot de passe n'a pas été donné, la page reste masquée et
   l'espace de correction ne charge ni les copies ni le corrigé.

   Exception : affichée dans « Mon espace » (espace-prof.html) par un professeur
   que Firebase a reconnu, la page s'ouvre sans redemander de mot de passe.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
var SEL = '73433c9e76d4f3c64ff6aecd4efb36e9';
var EMPREINTE = '2a7bf94fee37acd3eaeacb1ed6de6477e25f603e68285807723b0b82b223af97';
var TOURS = 310000;                 /* nombre de tours du calcul (PBKDF2 / SHA-256) : ralentit les essais en série */
var CLE = 'mel_prof_acces';         /* où l'appareil retient que le professeur est entré */

var html = document.documentElement;
html.classList.add('mel-verrou');   /* masque la page tout de suite, avant même qu'elle s'affiche */
var style = document.createElement('style');
style.textContent =
  'html.mel-verrou body>*:not(#melVerrou){display:none!important}' +
  '#melVerrou{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:1.2rem;background:#1b2a4a;font-family:"Plus Jakarta Sans",system-ui,sans-serif;overflow:auto}' +
  '#melVerrou form{width:100%;max-width:23rem;background:#fff;color:#1b2a4a;border-radius:20px;padding:1.6rem 1.4rem 1.3rem;box-shadow:0 18px 50px rgba(0,0,0,.35)}' +
  '#melVerrou h1{font:800 1.3rem Fraunces,Georgia,serif;margin:0 0 .3rem;line-height:1.25}' +
  '#melVerrou p{margin:0 0 1rem;font-size:.9rem;line-height:1.5;color:#5b6478}' +
  '#melVerrou label{display:block;font-size:.78rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#5b6478;margin-bottom:.35rem}' +
  '#melVerrou .mv-champ{display:flex;gap:.4rem}' +
  '#melVerrou input[type=password],#melVerrou input[type=text]{flex:1;min-width:0;font:600 16px "Plus Jakarta Sans",system-ui,sans-serif;padding:.75rem .8rem;border:2px solid #d9d2c5;border-radius:12px;background:#fdfbf7;color:#1b2a4a}' +
  '#melVerrou input:focus-visible,#melVerrou button:focus-visible,#melVerrou a:focus-visible{outline:3px solid #7c5cbf;outline-offset:2px}' +
  '#melVerrou .mv-voir{flex:none;width:3rem;border:2px solid #d9d2c5;border-radius:12px;background:#fdfbf7;font-size:1.15rem;cursor:pointer}' +
  '#melVerrou .mv-garde{display:flex;align-items:center;gap:.55rem;margin:.9rem 0 0;font-size:.88rem;font-weight:600;text-transform:none;letter-spacing:0;color:#1b2a4a;cursor:pointer}' +
  '#melVerrou .mv-garde input{width:1.25rem;height:1.25rem;accent-color:#6b3fa0;flex:none}' +
  '#melVerrou .mv-ok{display:block;width:100%;margin-top:1rem;min-height:48px;border:0;border-radius:12px;background:#6b3fa0;color:#fff;font:800 1rem "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer}' +
  '#melVerrou .mv-ok[disabled]{opacity:.55;cursor:default}' +
  '#melVerrou .mv-dit{min-height:1.4rem;margin:.7rem 0 0;font-size:.88rem;font-weight:700;color:#b3261e}' +
  '#melVerrou .mv-retour{display:block;margin-top:.9rem;text-align:center;font-size:.86rem;font-weight:700;color:#6b3fa0}' +
  '@media print{#melVerrou{position:static;background:#fff}}';
(document.head || html).appendChild(style);

function hex(tampon) { return Array.prototype.map.call(new Uint8Array(tampon), function (o) { return ('0' + o.toString(16)).slice(-2); }).join(''); }
function octets(h) { var u = new Uint8Array(h.length / 2); for (var i = 0; i < u.length; i++) u[i] = parseInt(h.substr(2 * i, 2), 16); return u; }
var chiffre = window.crypto && window.crypto.subtle;

/* Mot de passe → clé (longue à calculer, exprès). On ne garde jamais le mot de passe, seulement cette clé. */
function cleDe(motDePasse) {
  return chiffre.importKey('raw', new TextEncoder().encode(motDePasse), 'PBKDF2', false, ['deriveBits'])
    .then(function (k) { return chiffre.deriveBits({ name: 'PBKDF2', salt: octets(SEL), iterations: TOURS, hash: 'SHA-256' }, k, 256); })
    .then(hex);
}
/* La clé est la bonne si son empreinte est celle de ce fichier. */
function bonne(cle) {
  if (!chiffre || !/^[0-9a-f]{64}$/.test(cle || '')) return Promise.resolve(false);
  return chiffre.digest('SHA-256', octets(cle)).then(function (e) { return hex(e) === EMPREINTE; }, function () { return false; });
}
function retenue() {
  var c = null;
  try { c = sessionStorage.getItem(CLE) || localStorage.getItem(CLE); } catch (e) {}
  return c;
}
function retenir(cle, longtemps) {
  try { (longtemps ? localStorage : sessionStorage).setItem(CLE, cle); } catch (e) {}
}
function oublier() {
  try { localStorage.removeItem(CLE); sessionStorage.removeItem(CLE); } catch (e) {}
}

var ouvrir, ouvert = new Promise(function (oui) { ouvrir = oui; });
function entrer() {
  var v = document.getElementById('melVerrou'); if (v) v.parentNode.removeChild(v);
  html.classList.remove('mel-verrou');
  ouvrir();
}

function ecran() {
  if (document.getElementById('melVerrou')) return;
  var v = document.createElement('div'); v.id = 'melVerrou';
  v.innerHTML =
    '<form autocomplete="on" novalidate>' +
    '<h1>Espace réservé au professeur</h1>' +
    '<p>Cette page est protégée par un mot de passe.</p>' +
    '<label for="mvMot">Mot de passe</label>' +
    '<div class="mv-champ"><input type="password" id="mvMot" name="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required>' +
    '<button type="button" class="mv-voir" aria-label="Afficher le mot de passe" aria-pressed="false">👁</button></div>' +
    '<label class="mv-garde"><input type="checkbox" id="mvGarde" checked>Rester connecté sur cet appareil</label>' +
    '<button type="submit" class="mv-ok">Entrer</button>' +
    '<p class="mv-dit" role="alert"></p>' +
    '<a class="mv-retour" href="index.html">← Retour au site</a>' +
    '</form>';
  document.body.appendChild(v);
  var f = v.querySelector('form'), mot = v.querySelector('#mvMot'), ok = v.querySelector('.mv-ok'), dit = v.querySelector('.mv-dit'), voir = v.querySelector('.mv-voir');
  var rates = 0, attente = null;
  voir.addEventListener('click', function () {
    var montre = mot.type === 'password';
    mot.type = montre ? 'text' : 'password';
    voir.setAttribute('aria-pressed', montre ? 'true' : 'false');
    voir.setAttribute('aria-label', montre ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    mot.focus();
  });
  if (!chiffre) {
    dit.textContent = 'Ce navigateur est trop ancien pour vérifier le mot de passe. Ouvrez la page avec un navigateur à jour.';
    ok.disabled = true; mot.disabled = true; return;
  }
  /* Après une erreur, on fait patienter : 2 s, 4 s, 8 s… (30 s au plus). */
  function patienter(s) {
    ok.disabled = true;
    (function tic() {
      if (s <= 0) { ok.disabled = false; ok.textContent = 'Entrer'; attente = null; return; }
      ok.textContent = 'Réessayer dans ' + s + ' s'; s--; attente = setTimeout(tic, 1000);
    })();
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (ok.disabled) return;
    var saisi = mot.value.trim();
    if (!saisi) { dit.textContent = 'Écrivez le mot de passe.'; mot.focus(); return; }
    ok.disabled = true; ok.textContent = 'Vérification…'; dit.textContent = '';
    cleDe(saisi).then(function (cle) { return bonne(cle).then(function (b) { return b ? cle : null; }); }, function () { return null; })
      .then(function (cle) {
        if (cle) { retenir(cle, v.querySelector('#mvGarde').checked); entrer(); return; }
        rates++;
        dit.textContent = 'Mot de passe incorrect.';
        mot.value = ''; mot.focus();
        patienter(Math.min(30, Math.pow(2, rates)));
      });
  });
  setTimeout(function () { try { mot.focus(); } catch (e) {} }, 50);
}

/* « Mon espace » dit si le professeur y est connecté, son compte vérifié par Firebase. Rien n'est retenu : ouverte seule, la page redemande le mot de passe. */
function dansMonEspace() {
  try { return window.parent !== window && !!window.parent.__espace && window.parent.__espace.connecte() === true; } catch (e) { return false; }
}
if (dansMonEspace()) entrer();
else bonne(retenue()).then(function (b) {
  if (b) return entrer();
  oublier();
  if (document.body) ecran(); else document.addEventListener('DOMContentLoaded', ecran);
});

window.MelAcces = {
  /* se réalise quand le professeur est entré : l'espace de correction attend cela pour démarrer */
  ouvert: ouvert,
  /* oublie l'accès sur cet appareil et redemande le mot de passe */
  verrouiller: function () { oublier(); location.reload(); }
};
})();
