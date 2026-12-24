/* ══════════════════════════════════════════════════════════════════════
   LES CORRIGÉS À L'ABRI — côté professeur (dm-prof.html).

   Un corrigé posé sur le site peut être lu par n'importe qui, même avant la date limite. Il est donc rangé dans la base
   du professeur (/corriges/{devoir}) : les règles Firebase ne le donnent aux élèves qu'une fois la date passée, à l'heure de Google.

   • « corrige » présent dans dm-liste.js : le fichier est encore sur le site. C'est lui qui fait foi, et la base
     en reçoit une copie toute seule dès que le professeur est connecté.
   • « corrige » absent : le corrigé n'existe plus que dans la base. Le professeur l'y dépose lui-même (deposer).
   La date d'ouverture suit la DEADLINE du fichier de contenu. Une copie reste sur l'appareil du professeur, pour ouvrir
   la page sans attendre ; « Verrouiller cet appareil » l'efface.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
var DEVOIRS = window.MEL_DEVOIRS || [], FB = window.MCVFB || null, CLE = 'mel_corrige:';
/* par devoir : 'ok' (à l'abri), 'absent', 'regles' (règles Firebase pas encore publiées), 'panne' ; vide : pas connecté ou pas encore vérifié */
var ETATS = {}, base = {};

function lireIci(id) { try { return localStorage.getItem(CLE + id); } catch (e) { return null; } }
function garderIci(id, j) { try { localStorage.setItem(CLE + id, j); } catch (e) {} }
/* Un vrai corrigé, et non la page d'erreur d'un filtre ou un fichier abîmé */
function valable(j) {
  if (typeof j !== 'string' || !/\bchargerCorrige\s*\(/.test(j)) return false;
  try { new Function(j); return true; } catch (e) { return false; }
}
function executer(j) { var s = document.createElement('script'); s.textContent = j; document.head.appendChild(s); s.remove(); }
function fichier(f) { return fetch(f, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('fichier introuvable : ' + f); return r.text(); }); }
function dateLimite(dv) {
  return fichier(dv.contenu).then(function (t) {
    var d = Date.parse((/\bDEADLINE:\s*['"]([^'"]+)['"]/.exec(t) || [])[1]);
    if (isNaN(d)) throw new Error('date limite illisible : ' + dv.contenu); return d;
  });
}
function etatDe(e) { return e && e.code === 'permission-denied' ? 'regles' : 'panne'; }

/* Rend le texte du corrigé, au plus vite : le site, sinon cet appareil, sinon la base. */
function trouver(dv) {
  return (dv.corrige ? fichier(dv.corrige).then(function (j) { if (!valable(j)) throw new Error('corrigé illisible'); return j; }) : Promise.reject(new Error('hors du site')))
    .catch(function () {
      var ici = lireIci(dv.id); if (valable(ici)) return ici;
      if (!FB) throw new Error('corrigé introuvable');
      return attendreConnexion().then(function (oui) {
        if (!oui) throw Object.assign(new Error('non connecté'), { code: 'connexion' });
        return FB.lireCorriges().then(function (o) {
          var x = o[dv.id]; if (!x || !valable(x.j)) throw Object.assign(new Error('corrigé absent'), { code: 'absent' });
          garderIci(dv.id, x.j); return x.j;
        });
      });
    });
}
function attendreConnexion() {
  return new Promise(function (ok, ko) {
    var stop = null, fini = false;
    FB.surEtatProf(function (u, prof) { if (fini) return; fini = true; if (stop) stop(); ok(!!(u && prof)); }).then(function (f) { stop = f; if (fini) f(); }, ko);
  });
}

/* Met la base d'accord avec le site. Rend la liste des devoirs dont le corrigé a changé depuis la copie de cet appareil. */
function ranger() {
  return FB.lireCorriges().then(function (o) {
    base = o; var changes = [];
    return DEVOIRS.reduce(function (suite, dv) {
      return suite.then(function () {
        var x = base[dv.id];
        return Promise.all([dateLimite(dv), dv.corrige ? fichier(dv.corrige) : null]).then(function (r) {
          var site = r[1]; if (site !== null && !valable(site)) throw new Error('corrigé illisible : ' + dv.corrige);
          var j = site !== null ? site : x && x.j; if (!j) { ETATS[dv.id] = 'absent'; return; }
          return (x && x.j === j && x.ouvre === r[0] ? Promise.resolve() : FB.poserCorrige(dv.id, j, r[0])).then(function () {
            base[dv.id] = { j: j, ouvre: r[0] }; ETATS[dv.id] = 'ok';
            if (!dv.corrige) { if (lireIci(dv.id) !== j) changes.push(dv.id); garderIci(dv.id, j); }
          });
        }).catch(function (e) { if (window.console) console.warn(e); ETATS[dv.id] = etatDe(e); });
      });
    }, Promise.resolve()).then(function () { return changes; });
  }, function (e) { DEVOIRS.forEach(function (dv) { ETATS[dv.id] = etatDe(e); }); return []; });
}

window.MelCorriges = {
  trouver: trouver, executer: executer, ranger: ranger,
  etat: function (id) { return ETATS[id] || ''; },
  ouverture: function (id) { return base[id] ? base[id].ouvre : 0; },
  texte: function (id) { return base[id] ? base[id].j : null; },
  /* Dépose le corrigé d'un devoir qui n'est pas sur le site */
  deposer: function (dv, j) {
    if (!valable(j)) return Promise.reject(Object.assign(new Error('pas un corrigé'), { code: 'fichier' }));
    return dateLimite(dv).then(function (d) { return FB.poserCorrige(dv.id, j, d).then(function () { base[dv.id] = { j: j, ouvre: d }; ETATS[dv.id] = 'ok'; garderIci(dv.id, j); }); });
  },
  oublier: function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(CLE) === 0) localStorage.removeItem(k); }); } catch (e) {} }
};
})();
