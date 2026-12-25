/* Le partage entre les écrans d'une équipe. Deux magasins, avec les mêmes fonctions :
   - Salon.enLigne() : base Firebase « tiroir-aux-fiches » (celle de WikiMatières, à part des devoirs maison). Un document par équipe,
     sans aucun nom. Les écritures sont de simples requêtes HTTPS. La lecture se fait en direct ; si le réseau bloque
     le direct, on relit la fiche toutes les 3 secondes.
   - Salon.local() : une fiche en mémoire, pour les trois écrans côte à côte.
   Fiche : v, nb, graine, cree, tir, faux, puis pour chaque place i : p (jeton de l'appareil), s (étape atteinte),
   o (accord sur le tir), c (mission acceptée 1, refusée 2), d (mission dévoilée). Chacun n'écrit que ses champs. */
(function (racine) {
  'use strict';
  const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ', alea = n => { const t = new Uint32Array(1); crypto.getRandomValues(t); return t[0] % n; };
  const mot = n => Array.from({ length: n }, () => LETTRES[alea(LETTRES.length)]).join(''), normaliser = c => String(c || '').toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '').slice(0, 5);
  const vierge = nb => { const f = { v: 1, nb, graine: 1 + alea(2000000000), tir: '', faux: '' }; for (let i = 0; i < 3; i++) Object.assign(f, { ['p' + i]: '', ['s' + i]: 0, ['o' + i]: '', ['c' + i]: 0, ['d' + i]: 0 }); return f; };
  const erreur = type => Object.assign(new Error(type), { type });

  function local(nb) {
    const f = vierge(nb || 3), abonnes = new Set(); for (let i = 0; i < f.nb; i++) f['p' + i] = 'local' + i;
    const magasin = { fiche: f, ecrire(o) { Object.assign(f, o); for (const a of [...abonnes]) a({ ...f }); }, place: i => ({ code: 'ESSAI', i, jeton: 'local' + i, ecouter(cb) { abonnes.add(cb); cb({ ...f }); return () => abonnes.delete(cb); }, ecrire(o) { magasin.ecrire(o); return Promise.resolve(); } }) };
    return magasin;
  }

  function enLigne(options) {
    const o = options || {}, TEST = !!o.emulateur, PROJET = TEST ? 'demo-equipes' : 'tiroir-aux-fiches', HOTE = TEST ? 'http://127.0.0.1:' + o.emulateur : 'https://firestore.googleapis.com';
    const CLE_API = 'AIzaSyDA9TMR8lHIoTZm-YTasdesLCXC-ILy1ys', DOCS = `projects/${PROJET}/databases/(default)/documents`, SDK = o.sdk || 'https://www.gstatic.com/firebasejs/10.12.2/';
    async function demander(adresse, corps) {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000); let r;
      try { r = await fetch(`${HOTE}/v1/${adresse}?key=${CLE_API}`, { cache: 'no-store', signal: stop.signal, ...(corps ? { method: 'POST', body: JSON.stringify(corps) } : {}) }); } catch (e) { throw erreur('reseau'); } finally { clearTimeout(t); }
      const j = await r.json().catch(() => null); if (r.ok && j) return j;
      /* Un filtre de collège répond parfois à la place de Google, avec une page : ce n'est pas un vrai refus */
      if (!j || !j.error) throw erreur('reseau');
      throw erreur({ NOT_FOUND: 'inconnu', PERMISSION_DENIED: 'refus', FAILED_PRECONDITION: 'conflit', ABORTED: 'conflit', ALREADY_EXISTS: 'conflit', RESOURCE_EXHAUSTED: 'quota' }[j.error.status] || 'reseau');
    }
    const vers = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }]));
    const depuis = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, 'integerValue' in v ? +v.integerValue : v.stringValue !== undefined ? v.stringValue : v.timestampValue]));
    const lire = async code => { const d = await demander(`${DOCS}/equipes/${code}`); return { fiche: depuis(d.fields), le: d.updateTime }; };
    const envoyer = (code, champs, plus) => demander(`${DOCS}:commit`, { writes: [{ update: { name: `${DOCS}/equipes/${code}`, fields: vers(champs) }, ...plus }] });
    const poser = (code, champs, le) => envoyer(code, champs, { updateMask: { fieldPaths: Object.keys(champs) }, currentDocument: le ? { updateTime: le } : { exists: true } });

    let sdk = null;
    const chargerSdk = () => sdk || (sdk = Promise.all(['app', 'firestore'].map(n => import(`${SDK}firebase-${n}.js`))).then(([A, F]) => {
      const db = F.getFirestore(A.initializeApp({ apiKey: CLE_API, projectId: PROJET }, 'equipes')); if (TEST) F.connectFirestoreEmulator(db, '127.0.0.1', +o.emulateur); return { F, db };
    }).catch(e => { sdk = null; throw e; }));
    /* En direct si possible ; sinon, on relit la fiche toutes les 3 s tant que la page est visible. */
    function suivre(code, recu, etat) {
      let fini = false, direct = false, couper = null, minuterie = null; const PAS = 3000;
      const relire = async () => {
        clearTimeout(minuterie); if (fini || direct) return;
        if (!document.hidden) try { const { fiche } = await lire(code); if (!fini && !direct) { recu(fiche); etat('releve'); } } catch (e) { if (!fini) etat('coupure'); }
        if (!fini && !direct) minuterie = setTimeout(relire, PAS);
      };
      relire();
      if (!o.sansDirect) chargerSdk().then(({ F, db }) => {
        if (fini) return;
        couper = F.onSnapshot(F.doc(db, 'equipes', code), { includeMetadataChanges: true }, s => {
          if (fini) return; if (s.metadata.fromCache) { if (direct) { direct = false; relire(); } return; }
          direct = true; clearTimeout(minuterie); if (s.exists()) { const f = s.data(); delete f.cree; recu(f); etat('direct'); }
        }, () => { direct = false; relire(); });
      }).catch(() => {});
      const vu = () => { if (!document.hidden && !direct) relire(); }; document.addEventListener('visibilitychange', vu);
      return () => { fini = true; clearTimeout(minuterie); document.removeEventListener('visibilitychange', vu); if (couper) couper(); };
    }

    const cleS = code => 'mel_equipe_' + code, garder = p => { try { sessionStorage.setItem(cleS(p.code), JSON.stringify({ i: p.i, jeton: p.jeton })); sessionStorage.setItem('mel_equipe', p.code); } catch (e) {} };
    const garde = code => { try { return JSON.parse(sessionStorage.getItem(cleS(code))); } catch (e) { return null; } };
    function place(code, i, jeton) {
      const attente = {}, miens = {}; let envoi = null, dernier = {}, cb = () => {}, etat = () => {};
      /* Une fiche lue avant notre dernier envoi peut arriver après lui : ce qu'on a écrit soi-même ne revient jamais en arrière. */
      const rang = t => { const [m, n] = (t || '').split('.'); return t ? (+m + 1) * 1e6 + +n : 0; };
      const fondre = x => { const f = { ...x, ...miens }; if (rang(x.tir) >= rang(miens.tir)) f.tir = x.tir; if (x.faux) f.faux = x.faux; return f; };
      const moi = { code, i, jeton,
        ecouter(f, e) { cb = f; etat = e || etat; return suivre(code, x => { dernier = x; cb(fondre(dernier)); }, etat); },
        /* L'écran avance tout de suite ; l'envoi est refait jusqu'à ce qu'il passe. */
        ecrire(champs) { Object.assign(attente, champs); Object.assign(miens, champs); cb(fondre(dernier)); return envoi || (envoi = vider().finally(() => { envoi = null; })); } };
      async function vider() {
        for (let rate = 0; Object.keys(attente).length;) {
          const lot = { ...attente };
          try { await poser(code, lot); rate = 0; for (const k in lot) if (attente[k] === lot[k]) delete attente[k]; }
          catch (e) { if (e.type === 'refus' || e.type === 'inconnu') { etat(e.type); for (const k in attente) { delete attente[k]; delete miens[k]; } return; } etat('coupure'); await new Promise(r => setTimeout(r, Math.min(8000, 800 * 2 ** rate++))); }
        }
      }
      garder(moi); return moi;
    }
    async function creer(nb) {
      for (let n = 0; n < 5; n++) {
        const code = mot(5), jeton = mot(8), f = { ...vierge(nb), p0: jeton };
        try { await envoyer(code, f, { currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'cree', setToServerValue: 'REQUEST_TIME' }] }); return place(code, 0, jeton); } catch (e) { if (e.type !== 'conflit') throw e; }
      }
      throw erreur('reseau');
    }
    /* Rend une place, ou { complet: nb } si l'équipe est au complet : on peut alors reprendre la place de quelqu'un (reprise). */
    async function rejoindre(texte, reprise) {
      const code = normaliser(texte); if (code.length !== 5) throw erreur('inconnu');
      for (let n = 0; n < 8; n++) {
        const { fiche, le } = await lire(code), g = garde(code); if (g && fiche['p' + g.i] === g.jeton) return place(code, g.i, g.jeton);
        let i = reprise; if (i === undefined) { i = [0, 1, 2].slice(0, fiche.nb).find(k => !fiche['p' + k]); if (i === undefined) return { complet: fiche.nb, code }; }
        const jeton = mot(8); try { await poser(code, { ['p' + i]: jeton }, le); return place(code, i, jeton); } catch (e) { if (e.type !== 'conflit') throw e; await new Promise(r => setTimeout(r, 100 + alea(400))); }
      }
      throw erreur('reseau');
    }
    const derniere = () => { try { return sessionStorage.getItem('mel_equipe') || ''; } catch (e) { return ''; } }, oublier = () => { try { sessionStorage.removeItem('mel_equipe'); } catch (e) {} };
    /* Le test de la salle : écrire, relire, recevoir en direct. dire(nom, resultat, millisecondes) */
    async function tester(dire) {
      let t = performance.now(), p; const ms = () => Math.round(performance.now() - t), bilan = {};
      try { p = await creer(2); bilan.ecrire = true; dire('ecrire', 'oui', ms()); } catch (e) { dire('ecrire', e.type, ms()); return bilan; } finally { oublier(); }
      t = performance.now(); try { await lire(p.code); bilan.relire = true; dire('relire', 'oui', ms()); } catch (e) { dire('relire', e.type, ms()); }
      t = performance.now(); let stop = () => {};
      bilan.direct = await new Promise(async oui => {
        const fin = setTimeout(() => oui(false), 12000), dit = v => { clearTimeout(fin); oui(v); };
        try { const { F, db } = await chargerSdk(); let pret = false; stop = F.onSnapshot(F.doc(db, 'equipes', p.code), s => { if (s.metadata.fromCache) return; if (!pret) { pret = true; t = performance.now(); poser(p.code, { s0: 1 }).catch(() => dit(false)); } else if (s.data().s0 === 1) dit(true); }, () => dit(false)); } catch (e) { dit(false); }
      });
      stop(); dire('direct', bilan.direct ? 'oui' : 'non', ms()); return bilan;
    }
    return { creer, rejoindre, tester, derniere, oublier };
  }
  racine.Salon = { local, enLigne, normaliser };
})(this);
