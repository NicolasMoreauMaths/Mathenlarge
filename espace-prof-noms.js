/* ══════════════════════════════════════════════════════════════════════
   ESPACE PROFESSEUR — la liste « code → nom de l'élève ».

   Elle reste sur l'ordinateur du professeur (IndexedDB) et n'est jamais envoyée : en ligne, un élève n'est qu'un code.
   Pas de localStorage ici : « Changer d'appareil » (transfert.js) le copie sur Internet.
   Chargé avant mission-cv-firebase.js par toutes les pages du professeur qui affichent des noms.
   ══════════════════════════════════════════════════════════════════════ */
'use strict';
window.NOMS = (() => {
  const M = { eleves: new Map(), classes: new Map(), sauve: null, change: null, corbeille: {}, reglages: {} };
  const abonnes = [], canal = typeof BroadcastChannel === 'function' ? new BroadcastChannel('mel_espace_prof') : null;
  let bd = null;
  const propre = (t, m = 60) => String(t ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, m);
  const promesse = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });

  async function lire() {
    const t = bd.transaction(['eleves', 'classes', 'reglages'], 'readonly');
    const [E, C, s, c, K, a] = await Promise.all([promesse(t.objectStore('eleves').getAll()), promesse(t.objectStore('classes').getAll()), promesse(t.objectStore('reglages').get('sauve')), promesse(t.objectStore('reglages').get('change')), promesse(t.objectStore('reglages').get('corbeille')), promesse(t.objectStore('reglages').get('auto'))]);
    M.eleves = new Map(E.map(e => [e.code, e])); M.classes = new Map(C.map(e => [e.id, e])); M.sauve = s || null; M.change = c || null; M.corbeille = K || {}; M.reglages = { auto: a || null };
  }
  const pret = (async () => {
    try {
      const r = indexedDB.open('mel_espace_prof', 1);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('eleves', { keyPath: 'code' }); d.createObjectStore('classes', { keyPath: 'id' }); d.createObjectStore('reglages'); };
      bd = await promesse(r); await lire(); return true;
    } catch (e) { console.warn('Liste des noms indisponible', e); bd = null; return false; }
  })();
  const prevenir = (ici = false) => abonnes.forEach(f => f(ici)); /* ici : le changement vient de cet onglet */
  if (canal) canal.onmessage = () => pret.then(ok => ok && lire().then(() => prevenir()));

  /* Une écriture entière ou rien. Si l'ordinateur refuse, l'appelant le sait : on ne crée pas un code dont le nom serait perdu. */
  async function ecrire(f, change = true) {
    if (!await pret) throw new Error('Ce navigateur refuse d’enregistrer la liste des noms (navigation privée ?).');
    await new Promise((ok, non) => {
      const t = bd.transaction(['eleves', 'classes', 'reglages'], 'readwrite');
      f(t.objectStore('eleves'), t.objectStore('classes'), t.objectStore('reglages')); if (change) t.objectStore('reglages').put(new Date().toISOString(), 'change');
      t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error || new Error('Écriture refusée'));
    });
    await lire(); if (canal) canal.postMessage(1); prevenir(true);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  const bonE = e => e && /^[A-Z0-9-]{6,24}$/.test(e.code || ''), bonC = c => c && /^[\w-]{4,40}$/.test(c.id || ''), classeP = c => ({ id: c.id, nom: propre(c.nom, 40) });
  function relire(texte) { let o; try { o = JSON.parse(texte); } catch (e) { o = null; } if (!o || o.espaceProf !== 1 || !Array.isArray(o.eleves)) throw new Error('Ce fichier n’est pas une sauvegarde de l’espace professeur.'); const K = {}; Object.entries(o.corbeille && typeof o.corbeille === 'object' ? o.corbeille : {}).forEach(([id, x]) => { if (/^[\w-]{4,40}$/.test(id) && x && Array.isArray(x.eleves)) K[id] = { le: +x.le || 0, eleves: x.eleves.filter(bonE).map(fiche), classes: (x.classes || []).filter(bonC).map(classeP) }; }); return { E: o.eleves.filter(bonE), C: (o.classes || []).filter(bonC), K }; }
  const fiche = e => ({ code: e.code, n: propre(e.n), p: propre(e.p) });
  return {
    pret, propre, suivre: f => abonnes.push(f),
    eleve: code => M.eleves.get(code) || null, classe: id => (M.classes.get(id) || {}).nom || '',
    nombre: () => M.eleves.size,
    poserEleves: L => ecrire(E => L.forEach(e => E.put(fiche(e)))),
    oterEleves: C => ecrire(E => C.forEach(c => E.delete(c))),
    poserClasse: (id, nom) => ecrire((_, C) => C.put({ id, nom: propre(nom, 40) })),
    oterClasse: (id, codes) => ecrire((E, C) => { C.delete(id); codes.forEach(c => E.delete(c)); }),
    /* Corbeille : les noms de ce qui est supprimé, gardés aussi longtemps que les travaux en ligne. { identifiant: { le, eleves, classes } } */
    corbeille: id => M.corbeille[id] || null,
    jeter: (id, codes, classes) => { const x = { le: Date.now(), eleves: codes.map(c => M.eleves.get(c)).filter(Boolean), classes: classes.map(c => M.classes.get(c)).filter(Boolean) }; return ecrire((E, C, R) => { codes.forEach(c => E.delete(c)); classes.forEach(c => C.delete(c)); R.put({ ...M.corbeille, [id]: x }, 'corbeille'); }); },
    /* classes : aussi celles qu'il a fallu recréer pour un élève seul ; leur nom peut être dans un autre lot */
    ramener: (id, classes) => { const x = M.corbeille[id] || { eleves: [], classes: [] }, T = Object.values(M.corbeille).flatMap(y => y.classes), K = { ...M.corbeille }; delete K[id]; return ecrire((E, C, R) => { x.eleves.forEach(e => { if (!M.eleves.has(e.code)) E.put(e); }); classes.forEach(c => { const n = T.find(y => y.id === c); if (n && !M.classes.has(c)) C.put(n); }); R.put(K, 'corbeille'); }); },
    oublier: id => { const K = { ...M.corbeille }; if (!K[id]) return Promise.resolve(); delete K[id]; return ecrire((_, __, R) => R.put(K, 'corbeille')); },
    /* Lots déjà vidés depuis un autre ordinateur (une heure de marge pour un lot qui vient d'être créé) */
    async nettoyerCorbeille(ids) { const K = Object.fromEntries(Object.entries(M.corbeille).filter(([id, x]) => ids.includes(id) || Date.now() - x.le < 36e5)); if (Object.keys(K).length < Object.keys(M.corbeille).length) await ecrire((_, __, R) => R.put(K, 'corbeille')); },
    reglage: k => M.reglages[k], poserReglage: (k, v) => ecrire((_, __, R) => R.put(v, k), false), change: () => M.change,
    /* La sauvegarde : un fichier à garder ailleurs (clé USB) */
    aSauver: () => M.eleves.size > 0 && (!M.sauve || (M.change || '') > M.sauve), dateSauve: () => M.sauve,
    exporter: (date = new Date().toISOString()) => JSON.stringify({ espaceProf: 1, date, eleves: [...M.eleves.values()], classes: [...M.classes.values()], corbeille: M.corbeille }, null, 1),
    /* c : le changement que contient cette sauvegarde. S'il y en a eu un autre depuis, elle est déjà en retard. */
    sauvee: c => M.change && c !== undefined && c !== M.change ? Promise.resolve() : ecrire((_, __, R) => R.put(new Date().toISOString(), 'sauve'), false),
    async importer(texte) { const { E, C, K } = relire(texte); await ecrire((s, k, R) => { E.forEach(e => s.put(fiche(e))); C.forEach(c => k.put(classeP(c))); R.put({ ...K, ...M.corbeille }, 'corbeille'); }); return E.length; },
    /* Reprend d'un fichier seulement ce qui manque ici : rien de ce qui est déjà là ne change */
    async completer(texte) { const { E, C, K } = relire(texte), jetes = new Set(Object.values(M.corbeille).flatMap(x => x.eleves.map(e => e.code))), N = E.filter(e => !M.eleves.has(e.code) && !jetes.has(e.code)), D = C.filter(c => !M.classes.has(c.id)); if (N.length || D.length || Object.keys(K).some(k => !M.corbeille[k])) await ecrire((s, k, R) => { N.forEach(e => s.put(fiche(e))); D.forEach(c => k.put(classeP(c))); R.put({ ...K, ...M.corbeille }, 'corbeille'); }); return N.length; }
  };
})();
