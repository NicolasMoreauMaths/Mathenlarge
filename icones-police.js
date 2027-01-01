/* icones-police.js — Mathenlarge
   De vrais dessins à la place des emojis, sur les leçons, les fiches et les exerciseurs.

   Les emojis changent d'un téléphone à l'autre. Ici, une petite police (polices/icones/icones.woff2, dessins
   Phosphor Icons, licence MIT ; la maison vient de Fluent Emoji, Microsoft, MIT) fournit les mêmes signes, dans la couleur du texte, avec une touche de couleur.
   Le texte des pages n'est pas modifié : 💡 reste le caractère 💡, seul son dessin change. Rien à refaire
   page par page, et les scripts qui lisent ou changent un texte marchent comme avant.

   Comment : chaque police de la page (DM Sans, Crimson Pro…) reçoit un complément limité à ces signes.
   Non remplacés : les emojis qui servent d'image dans un énoncé (fruits, animaux, pastilles de couleur).
   Pour ajouter un signe : polices/icones/fabriquer.py. Chargé par largeur-mobile.js. */
(function () {
  'use strict';
  if (window.MelIcones || !window.FontFace || !document.fonts) return;
  var PLAGE = 'U+21A9,U+21BA,U+21BB,U+2328,U+232B,U+23ED,U+23F0,U+23F1,U+23F3,U+23F8,U+23F9,U+2600,U+2605,U+2606,U+2696,U+2697,U+2699,U+26A0,U+26A1,U+26F6,U+2702,U+2705,U+270D,U+270E,U+270F,U+2713,U+2714,U+2715,U+2716,U+2717,U+2718,U+2728,U+274C,U+2753,U+2B50,U+FE0F,U+1F30D,U+1F319,U+1F31F,U+1F321,U+1F389,U+1F392,U+1F393,U+1F3A8,U+1F3AE,U+1F3AF,U+1F3B2,U+1F3C1,U+1F3C5,U+1F3C6,U+1F3DB,U+1F3E0,U+1F3EB,U+1F3F7,U+1F440,U+1F441,U+1F446,U+1F449,U+1F44D,U+1F44F,U+1F451,U+1F4A1,U+1F4AA,U+1F4AC,U+1F4B0,U+1F4BB,U+1F4C4,U+1F4C8,U+1F4C9,U+1F4CA,U+1F4CB,U+1F4CC,U+1F4CD,U+1F4CE,U+1F4CF,U+1F4D0,U+1F4D2,U+1F4D5,U+1F4D6,U+1F4D7,U+1F4D8,U+1F4D9,U+1F4DA,U+1F4DC,U+1F4DD,U+1F4E1,U+1F4E5,U+1F4E6,U+1F4F1,U+1F500,U+1F501,U+1F504,U+1F50B,U+1F50D,U+1F50E,U+1F511,U+1F512,U+1F513,U+1F517,U+1F522,U+1F525,U+1F527,U+1F52C,U+1F58A,U+1F58C,U+1F5A8,U+1F5A9,U+1F5BC,U+1F5C2,U+1F5D1,U+1F5DD,U+1F5FA,U+1F680,U+1F6A9,U+1F6AB,U+1F6E0,U+1F6F0,U+1F914,U+1F947,U+1F9E0,U+1F9E9,U+1F9EA,U+1F9ED,U+1F9EE,U+1F9FD,U+1FA99,U+1FAA3';
  var ici = document.currentScript && document.currentScript.src; if (!ici) return;
  var url = 'url("' + ici.replace(/icones-police\.js(\?.*)?$/, 'polices/icones/icones.woff2') + '") format("woff2")', vus = {};
  function completer() {
    var F = []; document.fonts.forEach(function (f) { F.push(f); });
    F.forEach(function (f) {
      var nom = f.family.replace(/^["']|["']$/g, ''), cle = [nom, f.weight, f.style, f.stretch].join('|');
      if (vus[cle] || /^(KaTeX|MathJax|MJX|MathLive)/i.test(nom)) return; vus[cle] = 1;
      try { document.fonts.add(new FontFace(nom, url, { weight: f.weight, style: f.style, stretch: f.stretch, unicodeRange: PLAGE, display: 'swap' })); } catch (e) {}
    });
  }
  /* Boutons écrits dans une police du téléphone (Arial…) : on ne peut pas la compléter, on place la nôtre devant. */
  var SIGNES = null;
  function signes() { return SIGNES || (SIGNES = new RegExp('[' + PLAGE.replace(/U\+FE0F,?/, '').replace(/U\+([0-9A-F]+),?/g, '\\u{$1}') + ']', 'u')); }
  function rattraper() {
    if (!document.body) return; var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, L = [], nos = {}; Object.keys(vus).forEach(function (k) { nos[k.split('|')[0].toLowerCase()] = 1; });
    while ((n = w.nextNode())) if (signes().test(n.data) && n.parentElement && !/^(script|style|textarea|option)$/i.test(n.parentElement.localName)) L.push(n.parentElement);
    L.forEach(function (e) { var f = getComputedStyle(e).fontFamily; if (/KaTeX|MathJax|MelIcones/i.test(f) || f.split(',').some(function (x) { return nos[x.trim().replace(/["']/g, '').toLowerCase()]; })) return; e.style.fontFamily = 'MelIcones, ' + f; });
  }
  document.fonts.add(new FontFace('MelIcones', url, { weight: '100 900', unicodeRange: PLAGE, display: 'swap' }));
  window.MelIcones = { completer: completer };
  completer();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', completer);
  if (document.readyState !== 'complete') addEventListener('load', function () { completer(); rattraper(); setTimeout(rattraper, 900); }); else { rattraper(); setTimeout(rattraper, 900); }
})();
