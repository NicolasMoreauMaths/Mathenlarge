/* ══════════════════════════════════════════════════════════════════════
   ESPACE PROFESSEUR — la liste « code → nom de l'élève ».

   Elle reste sur l'ordinateur du professeur (IndexedDB) et n'est jamais envoyée : en ligne, un élève n'est qu'un code.
   Pas de localStorage ici : « Changer d'appareil » (transfert.js) le copie sur Internet.
   Chargé avant mission-cv-firebase.js par toutes les pages du professeur qui affichent des noms.
   ══════════════════════════════════════════════════════════════════════ */
'use strict';
window.NOMS = (() => {
  const M = { eleves: new Map(), classes: new Map(), sauve: null, change: null };
  const abonnes = [], canal = typeof BroadcastChannel === 'function' ? new BroadcastChannel('mel_espace_prof') : null;
  let bd = null;
  const propre = (t, m = 60) => String(t ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, m);
  const promesse = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });

  async function lire() {
    const t = bd.transaction(['eleves', 'classes', 'reglages'], 'readonly');
    const [E, C, s, c] = await Promise.all([promesse(t.objectStore('eleves').getAll()), promesse(t.objectStore('classes').getAll()), promesse(t.objectStore('reglages').get('sauve')), promesse(t.objectStore('reglages').get('change'))]);
    M.eleves = new Map(E.map(e => [e.code, e])); M.classes = new Map(C.map(e => [e.id, e])); M.sauve = s || null; M.change = c || null;
  }
  const pret = (async () => {
    try {
      const r = indexedDB.open('mel_espace_prof', 1);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('eleves', { keyPath: 'code' }); d.createObjectStore('classes', { keyPath: 'id' }); d.createObjectStore('reglages'); };
      bd = await promesse(r); await lire(); return true;
    } catch (e) { console.warn('Liste des noms indisponible', e); bd = null; return false; }
  })();
  const prevenir = () => abonnes.forEach(f => f());
  if (canal) canal.onmessage = () => pret.then(ok => ok && lire().then(prevenir));

  /* Une écriture entière ou rien. Si l'ordinateur refuse, l'appelant le sait : on ne crée pas un code dont le nom serait perdu. */
  async function ecrire(f, change = true) {
    if (!await pret) throw new Error('Ce navigateur refuse d’enregistrer la liste des noms (navigation privée ?).');
    await new Promise((ok, non) => {
      const t = bd.transaction(['eleves', 'classes', 'reglages'], 'readwrite');
      f(t.objectStore('eleves'), t.objectStore('classes'), t.objectStore('reglages')); if (change) t.objectStore('reglages').put(new Date().toISOString(), 'change');
      t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error || new Error('Écriture refusée'));
    });
    await lire(); if (canal) canal.postMessage(1); prevenir();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  const fiche = e => ({ code: e.code, n: propre(e.n), p: propre(e.p) });
  return {
    pret, propre, suivre: f => abonnes.push(f),
    eleve: code => M.eleves.get(code) || null, classe: id => (M.classes.get(id) || {}).nom || '',
    nombre: () => M.eleves.size,
    poserEleves: L => ecrire(E => L.forEach(e => E.put(fiche(e)))),
    oterEleves: C => ecrire(E => C.forEach(c => E.delete(c))),
    poserClasse: (id, nom) => ecrire((_, C) => C.put({ id, nom: propre(nom, 40) })),
    oterClasse: (id, codes) => ecrire((E, C) => { C.delete(id); codes.forEach(c => E.delete(c)); }),
    vider: () => ecrire((E, C, R) => { E.clear(); C.clear(); R.clear(); }, false),
    /* La sauvegarde : un fichier à garder ailleurs (clé USB) */
    aSauver: () => M.eleves.size > 0 && (!M.sauve || (M.change || '') > M.sauve), dateSauve: () => M.sauve,
    exporter: () => JSON.stringify({ espaceProf: 1, date: new Date().toISOString(), eleves: [...M.eleves.values()], classes: [...M.classes.values()] }, null, 1),
    sauvee: () => ecrire((_, __, R) => R.put(new Date().toISOString(), 'sauve'), false),
    async importer(texte) {
      let o; try { o = JSON.parse(texte); } catch (e) { o = null; }
      if (!o || o.espaceProf !== 1 || !Array.isArray(o.eleves)) throw new Error('Ce fichier n’est pas une sauvegarde de l’espace professeur.');
      const E = o.eleves.filter(e => e && /^[A-Z0-9-]{6,24}$/.test(e.code || '')), C = (o.classes || []).filter(c => c && /^[\w-]{4,40}$/.test(c.id || ''));
      await ecrire((s, k) => { E.forEach(e => s.put(fiche(e))); C.forEach(c => k.put({ id: c.id, nom: propre(c.nom, 40) })); }); return E.length;
    }
  };
})();
