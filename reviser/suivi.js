/* ═══════════════════════════════════════════════════════════════
   reviser/suivi.js — Mathenlarge
   Ce que l'espace « Réviser » retient, sur cet appareil seulement :
     mel-fiches-papier : { "url de la leçon": { le, du, dit } }   fiches faites au stylo ou imprimées
     mel-controles     : [ { id, cle, date, plan:[{ jour, quoi, url, nom, fait }] } ]
   Une fiche se redit le lendemain, puis une semaine plus tard.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  function lire(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function jour(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (n || 0)); return cle(d); }
  function cle(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function date(s) { var p = String(s).split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function ecart(s) { return Math.round((date(s) - date(jour(0))) / 864e5); }
  function enClair(s, court) {
    var n = ecart(s);
    if (n === 0) return 'aujourd\'hui'; if (n === 1) return 'demain'; if (n === -1) return 'hier';
    return date(s).toLocaleDateString('fr-FR', court ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function fiches() { return lire('mel-fiches-papier', {}); }
  function ficheFaite(url) { var f = fiches(); f[url] = { le: jour(0), du: jour(1), dit: 0 }; return ecrire('mel-fiches-papier', f); }
  function ficheDite(url) { var f = fiches(); if (!f[url]) return; f[url].dit = (f[url].dit || 0) + 1; f[url].du = f[url].dit === 1 ? jour(7) : null; ecrire('mel-fiches-papier', f); }
  function aRedire() { var f = fiches(); return Object.keys(f).filter(function (u) { return f[u] && f[u].du && ecart(f[u].du) <= 0; }); }

  function controles() { var c = lire('mel-controles', []); return Array.isArray(c) ? c.filter(function (x) { return x && x.date && Array.isArray(x.plan) && ecart(x.date) >= 0; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }) : []; }
  function garder(liste) { return ecrire('mel-controles', liste); }

  window.MelSuivi = { lire: lire, jour: jour, ecart: ecart, enClair: enClair, date: date, fiches: fiches, ficheFaite: ficheFaite, ficheDite: ficheDite, aRedire: aRedire, controles: controles, garder: garder };
})();
