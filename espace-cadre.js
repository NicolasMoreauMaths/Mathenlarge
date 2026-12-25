/* Un seul endroit pour le professeur : Mon espace (espace-prof.html).
   Les pages Devoirs maison, Témoignages, Mission CV et Passeport reçu par mail s'affichent DANS Mon espace, sous sa barre.
   Ce fichier est chargé en premier par ces pages :
     • affichée dans Mon espace : la page allège sa propre barre, et ses liens vers l'espace restent sur place ;
     • ouverte seule (ancien lien, favori, mail) alors que le professeur est connecté sur cet appareil : on la rouvre dans Mon espace.
   « ?seul=1 » l'en empêche : c'est le secours quand le service en ligne ne répond pas. */
(function () {
'use strict';
var hote = null, html = document.documentElement;
try { if (window.parent !== window && window.parent.__espace) hote = window.parent.__espace; } catch (e) {}

if (!hote) {
  if (window.parent !== window) return;
  try {
    if (/[?&]seul=1\b/.test(location.search)) sessionStorage.setItem('mel_seul', '1');
    if (navigator.onLine === false || sessionStorage.getItem('mel_seul') || localStorage.getItem('mel_espace_ouvert') !== '1') return;
  } catch (e) { return; }
  var page = location.pathname.split('/').pop() + location.search;
  location.replace('espace-prof.html?page=' + encodeURIComponent(page) + (/[?&]emulateur=1\b/.test(page) ? '&emulateur=1' : '') + location.hash);
  return;
}

window.MelCadre = hote;
html.classList.add('dans-espace');
var st = document.createElement('style');
st.textContent =
  'html.dans-espace .barre{background:#fff;color:#1b2a4a;box-shadow:none;border-bottom:1.5px solid #e2dbcf}' +
  'html.dans-espace .barre #deco,html.dans-espace .barre .moi{display:none!important}' +
  'html.dans-espace .barre a:not(.mon-espace),html.dans-espace .barre .logo b{color:#6b3fa0}' +
  'html.dans-espace .barre a[href="temoignages-prof.html"]{display:none}' +
  'html.dans-espace .barre-t small{display:none}' +
  'html.dans-espace .barre .onglet{color:#565c69}html.dans-espace .barre .onglet:hover{color:#1b2a4a;background:#f4f0ea}' +
  'html.dans-espace .barre .onglet[aria-selected=true]{background:#efe8f8;color:#5b3391}' +
  'html.dans-espace .barre select{background:#fff;color:#1b2a4a;border-color:#d9d2c5}' +
  'html.dans-espace .mon-espace{display:none}html.dans-espace .mon-espace.revenir{display:inline-block}' +
  '@media(max-width:700px){html.dans-espace .barre{position:static}}';
(document.head || html).appendChild(st);

/* Les liens de ces pages vers l'espace, ou de l'une à l'autre, ne changent pas d'endroit. */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]');
  if (!a || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
  if (hote.suivre(a.getAttribute('href'))) e.preventDefault();
});
document.addEventListener('DOMContentLoaded', function () {
  var r = document.querySelector('.mon-espace'), t = hote.revenir(location.pathname.split('/').pop());
  if (r && t) { r.textContent = '← ' + t; r.classList.add('revenir'); r.setAttribute('href', 'espace-prof.html?revenir=1'); }
});
})();
