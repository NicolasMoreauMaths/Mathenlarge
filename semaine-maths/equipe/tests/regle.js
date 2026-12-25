/* node regle.js <port de l'émulateur Firestore> : la règle « equipes » laisse passer le jeu, et rien d'autre. */
const PORT = process.argv[2] || 8085, D = 'projects/demo-equipes/databases/(default)/documents', U = `http://127.0.0.1:${PORT}/v1/`; let rates = 0;
const vers = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }]));
const appel = async (u, c, m) => { const r = await fetch(U + u, { method: m || (c ? 'POST' : 'GET'), body: c ? JSON.stringify(c) : undefined }); return r.status; };
const base = () => { const f = { v: 1, nb: 3, graine: 123, tir: '', faux: '' }; for (let i = 0; i < 3; i++) Object.assign(f, { ['p' + i]: '', ['s' + i]: 0, ['o' + i]: '', ['c' + i]: 0, ['d' + i]: 0 }); return f; };
const creer = (code, f, sansDate) => appel(D + ':commit', { writes: [{ update: { name: `${D}/equipes/${code}`, fields: vers(f) }, currentDocument: { exists: false }, ...(sansDate ? {} : { updateTransforms: [{ fieldPath: 'cree', setToServerValue: 'REQUEST_TIME' }] }) }] });
const poser = (code, f) => appel(D + ':commit', { writes: [{ update: { name: `${D}/equipes/${code}`, fields: vers(f) }, updateMask: { fieldPaths: Object.keys(f) }, currentDocument: { exists: true } }] });
const code = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)]).join('');
const v = async (nom, p, attendu) => { const s = await p; const ok = (s === 200) === attendu; if (!ok) rates++; console.log(ok ? 'ok  ' : 'RATÉ', nom, s); };
(async () => {
  const A = code();
  await v('créer', creer(A, base()), true); await v('créer deux fois', creer(A, base()), false); await v('lire avec le code', appel(`${D}/equipes/${A}`), true);
  await v('dresser la liste', appel(`${D}/equipes`), false); await v('effacer', appel(`${D}/equipes/${A}`, null, 'DELETE'), false);
  await v('sans date du serveur', creer(code(), base(), true), false); await v('code trop court', creer('ABC', base()), false); await v('4 joueurs', creer(code(), { ...base(), nb: 4 }), false); await v('champ en plus', creer(code(), { ...base(), nom: 'x' }), false);
  await v('prendre une place', poser(A, { p1: 'ABCDEFGH' }), true); await v('avancer', poser(A, { s1: 2, c1: 1 }), true); await v('tirer', poser(A, { tir: '2.12.10.8', o0: 'non:2.12.10.8' }), true);
  await v('changer la graine', poser(A, { graine: 5 }), false); await v('message long', poser(A, { o0: 'x'.repeat(40) }), false); await v('étape folle', poser(A, { s0: 99 }), false); await v('texte à la place d’un nombre', poser(A, { s0: 'deux' }), false); await v('champ inconnu', poser(A, { chat: 'coucou' }), false); await v('fiche absente', poser(code(), { s0: 1 }), false);
  await v('WikiMatières sans connexion reste fermé', appel(`${D}/classes/x/pvp/ABCDE`), false);
  console.log(rates ? rates + ' raté(s)' : 'TOUT PASSE'); process.exit(rates ? 1 : 0);
})();
