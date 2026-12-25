/* ══════════════════════════════════════════════════════════════════════
   LE CODE DE L'ÉLÈVE — retrouver son travail sur n'importe quel ordinateur.

   Un seul code par élève (créé dans espace-prof.html), le même pour toutes les activités reliées. Le travail est rangé
   dans la base du professeur, sous ce code et sans aucun nom : chaque activité retire ce qui doit rester sur l'ordinateur.
   Simples requêtes HTTPS, sans bibliothèque ni connexion : c'est ce qui passe le mieux sur le réseau d'un collège.

   Sur l'ordinateur : le code est oublié quand on ferme le navigateur. La copie locale vit dans sessionStorage ; elle n'est
   dans localStorage que tant qu'elle n'est pas arrivée en ligne (coupure de réseau), puis elle en est retirée.
   ══════════════════════════════════════════════════════════════════════ */
'use strict';
window.COMPTE = (() => {
  const TEST = /[?&]emulateur=1\b/.test(location.search), PROJET = TEST ? 'demo-mission-cv' : 'mission-cv';
  const BASE = `${TEST ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'}/v1`, RACINE = `projects/${PROJET}/databases/(default)/documents`, CLE_API = 'AIzaSyAJmjPrSDwXJ4ySZnWym6cAw1RCOXHPwww';
  const CLE = 'mel_code_eleve', PAUSE = 20000, moi = Math.random().toString(36).slice(2, 12);
  const lireS = (z, k) => { try { return JSON.parse(z.getItem(k) || 'null'); } catch (e) { return null; } }, ecrireS = (z, k, v) => { try { v == null ? z.removeItem(k) : z.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const normaliser = c => { const m = String(c || '').toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '').match(/^([A-Z]+?)(\d{4})([A-Z]{2})$/); return m ? `${m[1]}-${m[2]}-${m[3]}` : ''; };
  let A = null;   /* activité reliée : { champ, sous, aussi, donner, etat } */
  let n = 0, du = false, enRoute = null, minuterie = null, dernier = 0, etat = 'ok', rates = 0;
  let code = normaliser(lireS(sessionStorage, CLE));
  const chemin = () => A.sous ? `${A.champ}.${A.sous}` : A.champ, place = (c = code) => `mel_eleve:${chemin()}:${c}`;
  const erreur = (type, x) => Object.assign(new Error(type), { type, x });
  const dit = e => { etat = e; if (A && A.etat) A.etat(e); };

  async function demander(adresse, o = {}) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000); let r;
    try { r = await fetch(`${BASE}/${adresse}${adresse.includes('?') ? '&' : '?'}key=${CLE_API}`, { cache: 'no-store', ...o, signal: stop.signal }); } catch (e) { throw erreur('reseau', e); } finally { clearTimeout(t); }
    if (r.ok) return r.json().catch(() => { throw erreur('reseau'); });
    /* Un filtre de collège répond parfois à la place de Google, avec une page : ce n'est pas un vrai refus */
    const j = await r.json().catch(() => null); if (!j || !j.error) throw erreur('reseau', r.status);
    throw erreur(r.status === 404 ? 'inconnu' : r.status === 403 ? 'refus' : 'reseau', j.error.message);
  }
  const creuser = (f, voie) => voie.split('.').reduce((x, k) => x && x[k] && x[k].mapValue && x[k].mapValue.fields, f), texte = f => { try { return JSON.parse(f.j.stringValue); } catch (e) { return null; } };
  async function lireEnLigne(c) {
    const d = await demander(`${RACINE}/eleves/${c}?mask.fieldPaths=${chemin()}${A.aussi ? '&mask.fieldPaths=' + A.aussi : ''}`), f = creuser(d.fields, chemin()), g = A.aussi && creuser(d.fields, A.aussi), plus = g ? texte(g) : null;
    return f ? { n: +(f.n || {}).integerValue || 0, s: (f.s || {}).stringValue || '', d: texte(f), plus } : { n: 0, s: '', d: null, plus };
  }
  const corps = (j, m) => {
    const p = { mapValue: { fields: { j: { stringValue: j }, n: { integerValue: String(m) }, s: { stringValue: moi } } } }, v = chemin();
    return JSON.stringify({ writes: [{ update: { name: `${RACINE}/eleves/${code}`, fields: A.sous ? { [A.champ]: { mapValue: { fields: { [A.sous]: p } } }, [A.champ + 'Qui']: { stringValue: A.sous } } : { [A.champ]: p } }, updateMask: { fieldPaths: [`${v}.j`, `${v}.n`, `${v}.s`, ...(A.sous ? [A.champ + 'Qui'] : [])] }, updateTransforms: [{ fieldPath: `${v}.le`, setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: true } }] });
  };

  /* Copie locale : complète (prénom et signature compris) */
  function ranger() { const o = { d: A.donner(true), n, du, s: moi }; ecrireS(sessionStorage, place(), o); ecrireS(localStorage, place(), du ? o : null); }

  const jeter = () => { du = false; ecrireS(sessionStorage, place(), null); ecrireS(localStorage, place(), null); };

  async function pousser(fin) {
    if (!code || !A || !du) return true; if (enRoute) return enRoute;
    clearTimeout(minuterie); minuterie = null; du = false; const c = code; dit('envoi');
    enRoute = (async () => {
      try {
        const j = JSON.stringify(A.donner(false));
        try { await demander(`${RACINE}:commit`, { method: 'POST', body: corps(j, n + 1), keepalive: !!fin && j.length < 50000 }); n++; }
        catch (e) {
          if (e.type !== 'refus') throw e;
          /* Refusé : une autre page a enregistré depuis, ou notre envoi était arrivé sans que la réponse revienne */
          const L = await lireEnLigne(c); if (code !== c) return false; if (L.s !== moi) { if (L.n > n) { jeter(); dit('ailleurs'); return false; } throw e; }
          n = L.n; await demander(`${RACINE}:commit`, { method: 'POST', body: corps(j, n + 1) }); n++;
        }
        if (code !== c) return true; rates = 0; dernier = Date.now(); ranger(); dit(du ? 'attente' : 'ok'); return true;
      } catch (e) {
        if (code !== c) return false; du = true; rates++; ranger();
        if (e.type === 'inconnu') { dit('ferme'); return false; }
        dit('panne'); clearTimeout(minuterie); minuterie = setTimeout(() => pousser(), Math.min(60000, 6000 * rates)); return false;
      } finally { enRoute = null; if (du && !minuterie && etat !== 'ferme') prevoir(); }
    })();
    return enRoute;
  }
  const prevoir = vite => { if (minuterie && !vite) return; clearTimeout(minuterie); minuterie = setTimeout(() => pousser(), vite ? 300 : Math.max(1500, dernier + PAUSE - Date.now())); };
  addEventListener('online', () => du && prevoir(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden && du) pousser(true); });
  addEventListener('beforeunload', e => { if (code && du && etat === 'panne') { e.preventDefault(); e.returnValue = ''; } });

  return {
    normaliser, code: () => code, etat: () => etat,
    /* a = { champ, donner(entier) : l'état à enregistrer (entier = pour cet ordinateur, noms compris), etat(e),
             sous : la case dans ce champ, s'il en a plusieurs (un devoir maison) ; aussi : un champ à lire en plus, écrit par le professeur (rendu dans « plus ») } */
    relier: a => { A = a; },
    /* Copie de cet ordinateur (page rechargée), sans attendre le réseau */
    ici() { const o = code && lireS(sessionStorage, place()); if (!o) return null; n = o.n; du = !!o.du; return o.d; },
    /* Ouvre un code. Rend { d, local } : le travail à reprendre (null : pas encore commencé) ; local : la copie de cet ordinateur est la bonne. */
    async ouvrir(saisie) {
      const c = normaliser(saisie); if (!c) throw erreur('forme');
      const L = await lireEnLigne(c), k = place(c), o = lireS(sessionStorage, k) || lireS(localStorage, k), local = !!(o && o.d && (o.n === L.n || (L.s && L.s === o.s)));
      code = c; ecrireS(sessionStorage, CLE, code); n = L.n; du = local && !!o.du; rates = 0; if (!local) { ecrireS(sessionStorage, k, null); ecrireS(localStorage, k, null); }
      dit(du ? 'attente' : 'ok'); if (du) prevoir(true); return { d: local ? o.d : L.d, local, plus: L.plus };
    },
    sauver(vite) { if (!code || etat === 'ferme' || etat === 'ailleurs') return; du = true; ranger(); if (etat === 'ok') dit('attente'); prevoir(vite); },
    /* Le corrigé d'un devoir maison : la base ne le donne qu'une fois la date limite passée */
    async corrige(id) { const d = await demander(`${RACINE}/corriges/${id}`); return d.fields.j.stringValue; },
    maintenant: () => { rates = 0; return enRoute ? enRoute.then(() => pousser()) : pousser(); },
    /* Ferme le code. Rend false si le travail n'a pas pu partir : il reste alors sur cet ordinateur. */
    async quitter(force) {
      if (du && !force && !await (enRoute ? enRoute.then(() => pousser()) : pousser())) return false;
      clearTimeout(minuterie); minuterie = null; ecrireS(sessionStorage, place(), null); if (!du) ecrireS(localStorage, place(), null);
      ecrireS(sessionStorage, CLE, null); code = ''; n = 0; du = false; etat = 'ok'; return true;
    }
  };
})();
