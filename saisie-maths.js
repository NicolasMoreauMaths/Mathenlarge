/*
 * saisie-maths.js — écriture mathématique dans les champs de saisie des exerciseurs.
 *
 * Pendant la frappe, ce que voit l'élève est mis en écriture mathématique :
 *   *  → ×        -  → −        /  → ÷  (sauf là où l'on attend une fraction : / reste la barre)
 *   x entre deux nombres (3x5)  → ×
 *   lettre d'une expression (3x + 2y, 2ab, -x²)  → lettre italique mathématique (𝑥, 𝑦, 𝑎, 𝑏…)
 *
 * Le code des exerciseurs, lui, continue de lire exactement ce qu'il lisait avant :
 * input.value rend 3x*2-5 quand l'écran montre 3𝑥 × 2 − 5. Rien ne change donc pour
 * la correction ni pour la sauvegarde ; et une valeur écrite par le code (3*4) s'affiche 3 × 4.
 *
 * Restent tels quels : les mots (cos, racine, cm, réponses en toutes lettres), les majuscules
 * (points A, B ; chiffres romains), les champs sans chiffre ni opération (mots croisés),
 * les champs en majuscules (autocapitalize="characters" : tableur, chiffres romains),
 * les zones de texte (programmes Python) et tout champ placé dans data-saisie="brute".
 */
(function () {
  'use strict';
  if (window.__melSaisieMaths) return;
  window.__melSaisieMaths = true;

  var desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  if (!desc || !desc.get || !desc.set) return;
  var lire = desc.get, ecrire = desc.set;

  /* ---------- Lettres italiques mathématiques (U+1D44E…), h = ℎ (U+210E) ---------- */
  var ITAL = {}, ASCII = {};
  for (var i = 0; i < 26; i++) {
    var l = String.fromCharCode(97 + i);
    var m = l === 'h' ? '\u210E' : String.fromCodePoint(0x1D44E + i);
    ITAL[l] = m; ASCII[m] = l;
  }
  ASCII['×'] = '*'; ASCII['÷'] = '/'; ASCII['−'] = '-';

  /* Suites de lettres qui ne sont pas des variables : fonctions, unités, petits mots */
  var MOTS = {
    cos: 1, sin: 1, tan: 1, sqrt: 1, racine: 1, rac: 1, ln: 1, log: 1, exp: 1, pi: 1,
    pgcd: 1, ppcm: 1, arccos: 1, arcsin: 1, arctan: 1, abs: 1, max: 1, min: 1,
    mm: 1, cm: 1, dm: 1, km: 1, hm: 1, dam: 1, kg: 1, mg: 1, cg: 1, dg: 1, hg: 1,
    ml: 1, cl: 1, dl: 1, hl: 1, ha: 1, kw: 1, kwh: 1, km2: 1,
    et: 1, ou: 1, le: 1, la: 1, les: 1, de: 1, un: 1, une: 1, oui: 1, non: 1, si: 1
  };

  /* ---------- Police des lettres mathématiques ----------
   * Seules les lettres 𝑎…𝑧 (et ℎ) utilisent cette police (unicode-range) : le reste du champ
   * garde sa police. Cambria Math si l'appareil l'a (Windows, Office), sinon la police
   * mathématique du site (italique de KaTeX, comme dans les leçons), gardée hors ligne. */
  var BASE = (function () {
    var sc = document.currentScript && document.currentScript.src;
    return sc ? sc.replace(/saisie-maths\.js(\?.*)?$/, '') : '';
  })();
  var NOM_POLICE = 'MEL Saisie Maths';
  try {
    var css = document.createElement('style');
    var plage = 'unicode-range:U+210E,U+1D44E-1D467;';
    css.textContent =
      "@font-face{font-family:'" + NOM_POLICE + "';font-style:normal;font-weight:100 550;" + plage +
      "src:local('Cambria Math'),local('CambriaMath'),url('" + BASE + "polices/saisie-maths-italique.woff2') format('woff2');font-display:swap}" +
      "@font-face{font-family:'" + NOM_POLICE + "';font-style:normal;font-weight:551 900;" + plage +
      "src:local('Cambria Math'),local('CambriaMath'),url('" + BASE + "polices/saisie-maths-gras.woff2') format('woff2');font-display:swap}";
    (document.head || document.documentElement).appendChild(css);
  } catch (e) {}
  var POLICE_POSEE = typeof WeakSet === 'function' ? new WeakSet() : null;
  function poserPolice(el) {
    if (!POLICE_POSEE || POLICE_POSEE.has(el)) return;
    POLICE_POSEE.add(el);
    try {
      var ff = getComputedStyle(el).fontFamily || 'inherit';
      if (ff.indexOf(NOM_POLICE) < 0) el.style.fontFamily = "'" + NOM_POLICE + "', " + ff;
    } catch (e) {}
  }

  /* ---------- Quels champs ? ---------- */
  function eligible(el) {
    var t = (el.getAttribute('type') || 'text').toLowerCase();
    if (t !== 'text' && t !== 'search' && t !== 'tel') return false;
    if ((el.getAttribute('autocapitalize') || '').toLowerCase() === 'characters') return false;
    if (el.closest && el.closest('[data-saisie="brute"]')) return false;
    return true;
  }

  /* Le / est-il une barre de fraction dans ce champ ? (mémorisé par champ) */
  var FRAC = typeof WeakMap === 'function' ? new WeakMap() : null;
  function attendFraction(el) {
    if (FRAC && FRAC.has(el)) return FRAC.get(el);
    var oui = false;
    var ph = (el.getAttribute('placeholder') || '') + ' ' + (el.getAttribute('aria-label') || '');
    if (/\/|fraction/i.test(ph)) oui = true;
    if (!oui && /fraction/i.test(document.title)) oui = true;
    if (!oui) {
      var p = el.parentElement;
      for (var k = 0; p && k < 4; k++, p = p.parentElement) {
        var txt = p.textContent || '';
        if (txt.length > 1500) break;
        if (/fraction/i.test(txt)) { oui = true; break; }
      }
    }
    if (FRAC) FRAC.set(el, oui);
    return oui;
  }

  /* ---------- Écran → code : ce que lit l'exerciseur ---------- */
  function versAscii(s) {
    if (!s) return s;
    var out = '';
    for (var c of s) out += ASCII[c] || c;
    return out;
  }

  /* ---------- Code → écran : un caractère tapé = un caractère affiché ---------- */
  function versMaths(a, el) {
    if (!a) return a;
    var cs = Array.from(a), n = cs.length, out = new Array(n);
    var frac = a.indexOf('/') >= 0 && attendFraction(el);
    // Les lettres ne passent en italique que si le champ contient un calcul (chiffre ou opération)
    // (ou si le champ ne contient qu'une lettre minuscule : réponse « x », sauf case de mots croisés)
    var calcul = /[0-9+\-*\/=^²³()]/.test(a) || (/^[a-z]$/.test(a) && el.maxLength !== 1);
    var estLettre = function (c) { return /[A-Za-zÀ-ÿ]/.test(c || ''); };
    var avantNum = function (j) { // caractère significatif avant j : chiffre ou ) ?
      for (j--; j >= 0 && cs[j] === ' '; j--);
      return j >= 0 && /[0-9)]/.test(cs[j]);
    };
    var apresNum = function (j) {
      for (j++; j < n && cs[j] === ' '; j++);
      return j < n && /[0-9(]/.test(cs[j]);
    };
    var apresTerme = function (j) { // caractère significatif avant j : nombre, lettre ou ) ?
      for (j--; j >= 0 && cs[j] === ' '; j--);
      return j >= 0 && /[0-9A-Za-zÀ-ÿ)²³]/.test(cs[j]);
    };
    for (var j = 0; j < n; j++) {
      var c = cs[j];
      if (c === '*') out[j] = '×';
      else if (c === '-') out[j] = '−';
      // barre de fraction seulement entre deux termes (5/3) ; une opération « /2 » reste ÷2
      else if (c === '/') out[j] = (frac && apresTerme(j)) ? '/' : '÷';
      else if (estLettre(c)) {
        // suite de lettres qui commence ici
        var f = j; while (f < n && estLettre(cs[f])) f++;
        var mot = cs.slice(j, f).join('');
        var bas = mot.toLowerCase();
        var italique = calcul && !MOTS[bas] && mot.length <= 3 && /^[a-z]+$/.test(mot);
        if (mot === 'X' && calcul) { italique = true; } // X majuscule seul dans un calcul
        for (var q = j; q < f; q++) {
          var ch = cs[q];
          if (mot.length === 1 && (ch === 'x' || ch === 'X') && avantNum(q) && apresNum(q)) out[q] = '×'; // 3x5
          else if (italique && ch === 'h' && mot.length === 1 && avantNum(q) && /[0-9]/.test(cs[q + 1] || '')) out[q] = ch; // 4h30
          else if (italique) out[q] = ITAL[ch.toLowerCase()];
          else out[q] = ch;
        }
        j = f - 1;
      } else out[j] = c;
    }
    return out.join('');
  }

  /* ---------- input.value : lu en « code », écrit puis affiché en maths ---------- */
  Object.defineProperty(HTMLInputElement.prototype, 'value', {
    configurable: true,
    enumerable: desc.enumerable,
    get: function () {
      var v = lire.call(this);
      return eligible(this) ? versAscii(v) : v;
    },
    set: function (v) {
      if (eligible(this) && v != null && v !== '') {
        var m = versMaths(versAscii(String(v)), this);
        ecrire.call(this, m);
        if (/[\uD835\u210E]/.test(m)) poserPolice(this);
      }
      else ecrire.call(this, v);
    }
  });

  /* Remise en forme du champ, curseur conservé (compté en caractères, pas en unités UTF-16) */
  function nbCar(s) { return Array.from(s).length; }
  function indexDuCar(s, k) {
    var i = 0;
    for (var c of s) { if (k-- <= 0) break; i += c.length; }
    return i;
  }
  function mettreEnForme(el) {
    if (!eligible(el)) return;
    var vu = lire.call(el);
    if (vu && /[\uD835\u210E]/.test(vu)) poserPolice(el);
    if (!vu) return;
    var neuf = versMaths(versAscii(vu), el);
    if (neuf === vu) return;
    var actif = document.activeElement === el;
    var deb = null, fin = null;
    try { if (actif) { deb = nbCar(vu.slice(0, el.selectionStart)); fin = nbCar(vu.slice(0, el.selectionEnd)); } } catch (e) {}
    ecrire.call(el, neuf);
    if (/[\uD835\u210E]/.test(neuf)) poserPolice(el);
    if (deb != null) {
      try { el.setSelectionRange(indexDuCar(neuf, deb), indexDuCar(neuf, fin)); } catch (e) {}
    }
  }

  // Capture au niveau du document : la mise en forme passe avant les écouteurs de l'exerciseur
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT' || e.isComposing) return;
    mettreEnForme(el);
  }, true);
  document.addEventListener('compositionend', function (e) {
    var el = e.target;
    if (el && el.tagName === 'INPUT') mettreEnForme(el);
  }, true);
  document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (el && el.tagName === 'INPUT') mettreEnForme(el);
  }, true);

  // Champs déjà remplis par la page (attribut value, exercice généré, sauvegarde rejouée)
  function balayer(racine) {
    var champs = racine.querySelectorAll ? racine.querySelectorAll('input') : [];
    for (var k = 0; k < champs.length; k++) mettreEnForme(champs[k]);
  }
  function demarrer() {
    balayer(document);
    if (typeof MutationObserver === 'function') {
      new MutationObserver(function (muts) {
        for (var k = 0; k < muts.length; k++) {
          var ns = muts[k].addedNodes;
          for (var q = 0; q < ns.length; q++) {
            var nd = ns[q];
            if (nd.nodeType !== 1) continue;
            if (nd.tagName === 'INPUT') mettreEnForme(nd); else balayer(nd);
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
