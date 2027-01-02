/* Espace professeur, bouton « Nouvelle année scolaire » : les nouvelles listes d'un côté, les élèves de l'an dernier de l'autre.
   Reconnu : il change de classe et garde son code. Nouveau : un code est créé. Absent des listes : corbeille, 30 jours.
   La comparaison des noms se fait ici, sur l'ordinateur du professeur. Chargé avant espace-prof.js, qui lui passe ses outils. */
'use strict';
window.ANNEE_COMPARER = (() => {
  const net = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim(), mots = e => net(`${e.nom} ${e.prenom}`).split(' ').filter(Boolean), cle = e => mots(e).sort().join(' ');
  const niveau = c => { const m = String(c || '').trim().match(/^(\d)/); return m ? +m[1] : null; }, suite = (av, ap) => { const a = niveau(av), b = niveau(ap); return a === null || b === null || b === a || b === a - 1; }; // redoublement ou classe au-dessus
  function ecart(a, b) { let L = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const N = [i]; for (let j = 1; j <= b.length; j++) N[j] = Math.min(L[j] + 1, N[j - 1] + 1, L[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); L = N; } return L[b.length]; }
  function proches(n, v) {
    if (cle(n) === cle(v)) return true; const pn = net(n.prenom), pv = net(v.prenom), nn = net(n.nom), nv = net(v.nom), dans = (x, y) => { const X = x.split(' '), Y = y.split(' '); return X.every(m => Y.includes(m)) || Y.every(m => X.includes(m)); };
    if (!pn || !pv || !nn || !nv) return false; const P = pn === pv || dans(pn, pv) || ecart(pn, pv) <= (Math.min(pn.length, pv.length) > 4 ? 2 : 1), N = nn === nv || dans(nn, nv) || ecart(nn, nv) <= (Math.min(nn.length, nv.length) > 5 ? 2 : 1); return P && N;
  }
  /* nouveaux : [{ nom, prenom, classe }] ; anciens : [{ code, nom, prenom, classe }] → { surs: [[nouveau, ancien]], doutes: [{ n, L: [anciens] }], neufs, partis } */
  return (nouveaux, anciens) => {
    const par = L => L.reduce((o, e) => { const k = cle(e); (o[k] = o[k] || []).push(e); return o; }, {}), PN = par(nouveaux), PA = par(anciens), surs = [], pris = new Set(), faits = new Set();
    nouveaux.forEach(n => { const k = cle(n), a = PA[k]; if (k && a && a.length === 1 && PN[k].length === 1 && suite(a[0].classe, n.classe)) { surs.push([n, a[0]]); pris.add(a[0].code); faits.add(n); } });
    const reste = anciens.filter(a => !pris.has(a.code)), doutes = [], neufs = []; nouveaux.filter(n => !faits.has(n)).forEach(n => { const L = reste.filter(a => proches(n, a) && (cle(n) === cle(a) || suite(a.classe, n.classe))).slice(0, 5); if (L.length) doutes.push({ n, L }); else neufs.push(n); });
    return { surs, doutes, neufs, partis: reste };
  };
})();
window.ESPACE_ANNEE = o => {
  const { $, $$, esc, FB, K, boite, agir, dire, souci, nomT, lireNoms, lireFichier, etiquettes, SECOURS, PERSOS } = o, pl = (n, s = 's') => n > 1 ? s : '', el = n => `${n} élève${pl(n)}`, B = $('#boite');
  let W = null, enCours = false; /* gardé si la fenêtre est fermée par erreur : on reprend où on en était */
  const neuf = () => ({ C: [], choix: new Map() }), tri = L => L.slice().sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true })), fermer = '<button type="button" class="btn" data-non>Plus tard</button>';
  const rentree = () => { const d = new Date(); return +new Date(d.getFullYear() - (d.getMonth() < 7 ? 1 : 0), 7, 1); };
  const nomC = id => (o.classes().find(c => c.id === id) || {}).nom || '', prises = () => W.C.filter(c => c.oui && c.L.length);
  function ajouter(nom, L) { const n = K.classe(nom), c = W.C.find(x => x.nom === n), deja = new Set(c ? c.L.map(e => nomT(e).toLowerCase()) : []), N = L.filter(e => !deja.has(nomT(e).toLowerCase())); if (c) { c.L.push(...N); return c; } const x = { nom: n, L: N, oui: true }; W.C = tri([...W.C, x]); return x; }

  /* ── 1. Les nouvelles classes ── */
  function listes(erreur = '', garde = {}) {
    if (enCours) return; W = W || neuf(); const A = o.tous(), sans = A.filter(e => !e.connu && !e.enLigne).length, P = prises(), n = P.reduce((s, c) => s + c.L.length, 0);
    boite(`<form class="annee"><small>Étape 1 sur 2</small><h2>Nouvelle année scolaire</h2><p>Donnez vos nouvelles listes. Le site retrouve tout seul les élèves de l’an dernier.</p>
      ${sans ? `<p class="avis grave">${sans === 1 ? '1 élève actuel n’a pas de nom' : `${sans} élèves actuels n’ont pas de nom`} sur cet ordinateur : impossible de ${sans > 1 ? 'les' : 'le'} reconnaître. Si vous avez une sauvegarde des noms, fermez cette fenêtre et ouvrez-la d’abord.</p>` : ''}
      <p><button type="button" class="btn ${W.C.length ? '' : 'fort'}" id="an-csv">📄 Importer un ou plusieurs fichiers CSV</button><input type="file" id="an-f" accept=".csv,.txt,.tsv,text/csv,text/plain" multiple hidden></p>
      <details ${garde.ouvert ? 'open' : ''}><summary>Ou coller une liste</summary><label class="champ">Nom de la classe<input id="an-c" maxlength="30" placeholder="4e B" autocomplete="off" value="${esc(garde.c || '')}"></label><label class="champ">Élèves, un par ligne<textarea id="an-l" placeholder="DUPONT Hugo&#10;Léa Martin">${esc(garde.l || '')}</textarea></label><p><button type="button" class="btn" id="an-plus">Ajouter cette classe</button></p></details>
      ${W.C.length ? `<h3>Vos classes de l’année</h3>${W.C.length > 8 ? '<p>Cochez seulement les vôtres.</p>' : ''}<div class="lues">${W.C.map((c, i) => `<label><input type="checkbox" data-i="${i}" ${c.oui ? 'checked' : ''}><b>${esc(c.nom)}</b><span>${el(c.L.length)}</span></label>`).join('')}</div>` : ''}
      <p class="dit ko" role="alert">${esc(erreur)}</p><div class="fin-b">${fermer}<button class="btn fort" id="oui" ${n ? '' : 'disabled'}>Comparer ${n ? `(${el(n)})` : ''}</button></div></form>`, b => {
      b.scrollTop = 0; if (garde.ouvert) $('#an-c', b).scrollIntoView({ block: 'nearest' });
      const redire = (t = '') => listes(t, { ouvert: $('details', b).open, c: $('#an-c', b).value, l: $('#an-l', b).value });
      $('#an-csv', b).onclick = () => $('#an-f', b).click();
      $('#an-f', b).onchange = async ev => {
        const E = []; for (const f of ev.target.files) try { const G = await lireFichier(f), noms = Object.keys(G).filter(Boolean); if (!noms.length) { const c = f.name.match(/(?:^|[^\d])([3-6])\s*(?:e|è|ème|eme)?[\s_-]*([A-Z]|\d{1,2})(?![A-Za-z\d])/i); if (!c) { E.push(`« ${f.name} » n’indique pas la classe : collez cette liste ci-dessous.`); continue; } ajouter(`${c[1]}e ${c[2].toUpperCase()}`, G['']); } else { const L = noms.map(x => ajouter(x, G[x])); if (noms.length > 8) L.forEach(x => { x.oui = false; }); } } catch (e) { E.push(e.message); }
        W.choix.clear(); redire(E.join(' '));
      };
      $('#an-plus', b).onclick = () => { const c = NOMS.propre($('#an-c', b).value, 30), L = lireNoms($('#an-l', b).value); if (!c || !L.length) return redire(c ? 'Collez au moins un nom.' : 'Écrivez le nom de la classe.'); ajouter(c, L); W.choix.clear(); listes(); };
      $$('.lues input', b).forEach(x => x.onchange = () => { W.C[x.dataset.i].oui = x.checked; W.choix.clear(); redire(); });
      $('form', b).onsubmit = agir(async () => { if ($('#an-l', b).value.trim()) throw new Error('Une liste est collée mais pas ajoutée : cliquez sur « Ajouter cette classe », ou videz-la.'); const g = prises().find(c => c.L.length > 60); if (g) throw new Error(`${g.nom} : ${g.L.length} élèves, c’est plus que le maximum de 60.`); verifier(); });
    });
  }

  /* ── 2. Ce qui va se passer ── */
  function verifier() {
    const anciens = o.tous().map(e => ({ code: e.code, nom: e.connu || e.enLigne ? e.nom : '', prenom: e.connu || e.enLigne ? e.prenom : '', classe: nomC(e.classe) })), R = window.ANNEE_COMPARER(prises().flatMap(c => c.L.map(e => ({ nom: e.nom, prenom: e.prenom, classe: c.nom }))), anciens);
    const enDoute = new Set(R.doutes.flatMap(d => d.L)), partis = R.partis.filter(e => !enDoute.has(e));
    const qui = e => esc(nomT(e) || e.code), liste = (L, f) => `<ul class="noms">${L.slice().sort((a, b) => nomT(a).localeCompare(nomT(b), 'fr')).map(f).join('')}</ul>`, bloc = (k, t, L, f, aide) => L.length ? `<details class="b ${k}"><summary><b>${L.length}</b> ${t}</summary><p>${aide}</p>${liste(L, f)}</details>` : '';
    const inattendus = partis.filter(e => !/^3/.test(e.classe)).length, total = anciens.filter(e => !/^3/.test(e.classe)).length, id = d => `${d.n.classe}|${nomT(d.n)}`;
    boite(`<form class="annee"><small>Étape 2 sur 2</small><h2>Tout est bon ?</h2><p>Rien n’est encore changé. Touchez une ligne pour voir les noms.</p>
      ${bloc('v', `reconnu${pl(R.surs.length)} : même code`, R.surs.map(([n, a]) => ({ ...n, av: a.classe })), e => `<li>${qui(e)} <small>${esc(e.av)} → ${esc(e.classe)}</small></li>`, 'Ils passent dans leur nouvelle classe, avec leur code et leur progression.')}
      ${bloc('b', `nouveau${pl(R.neufs.length, 'x')} : code créé`, R.neufs, e => `<li>${qui(e)} <small>${esc(e.classe)}</small></li>`, 'Vous pourrez imprimer leurs étiquettes à la fin.')}
      ${bloc('r', `parti${pl(partis.length)} : corbeille`, partis, e => `<li>${qui(e)} <small>${esc(e.classe)}</small></li>`, 'Ils ne sont pas dans vos listes. Leur code ne marchera plus ; vous avez 30 jours pour revenir en arrière.')}
      ${total > 5 && inattendus > total / 2 ? `<p class="avis grave">Beaucoup d’élèves de 6e, 5e ou 4e ne sont pas dans vos listes (${inattendus} sur ${total}). Avez-vous bien mis <b>toutes</b> vos classes ?</p>` : ''}
      ${R.doutes.length ? `<h3>À vérifier (${R.doutes.length})</h3>${R.doutes.map((d, i) => `<fieldset class="choix-c"><legend>${qui(d.n)}, ${esc(d.n.classe)}</legend>${d.L.map(a => `<label><input type="radio" name="d${i}" value="${esc(a.code)}" ${W.choix.get(id(d)) === a.code ? 'checked' : ''}><span>C’est <b>${qui(a)}</b>, ${esc(a.classe)} l’an dernier</span></label>`).join('')}<label><input type="radio" name="d${i}" value="-" ${W.choix.get(id(d)) === '-' ? 'checked' : ''}><span>C’est un autre élève</span></label></fieldset>`).join('')}` : ''}
      <p>Les devoirs maison et les rendez-vous Psy-EN de l’an dernier vont aussi dans la corbeille.</p>
      <p class="dit ko" role="alert"></p><div class="fin-b"><button type="button" class="btn" id="an-ret">← Retour</button><button class="btn fort" id="oui">Commencer l’année</button></div></form>`, b => {
      b.scrollTop = 0; $('#an-ret', b).onclick = () => listes(); $$('.choix-c input', b).forEach(x => x.onchange = () => W.choix.set(id(R.doutes[+x.name.slice(1)]), x.value));
      $('form', b).onsubmit = agir(async () => {
        const rep = R.doutes.map((d, i) => { const x = $(`input[name=d${i}]:checked`, b); return x ? x.value : null; }), v = rep.indexOf(null); if (v >= 0) { $$('.choix-c', b)[v].scrollIntoView({ block: 'center' }); throw new Error(`Répondez pour ${nomT(R.doutes[v].n)}.`); }
        const deux = rep.find((x, i) => x !== '-' && rep.indexOf(x) !== i); if (deux) throw new Error('Vous avez choisi deux fois le même élève de l’an dernier.');
        const surs = R.surs.slice(), neufs = R.neufs.slice(); R.doutes.forEach((d, i) => { if (rep[i] === '-') neufs.push(d.n); else surs.push([d.n, d.L.find(a => a.code === rep[i]), true]); }); await lancer(surs, neufs, b);
      });
    });
  }
  async function lancer(surs, neufs, b) {
    const pris = new Set(surs.map(([, a]) => a.code)), partis = o.tous().map(e => e.code).filter(c => !pris.has(c)), niv = c => (String(c).match(/^\d/) || [''])[0];
    const plan = { depuis: rentree(), anciennes: o.classes().map(c => c.id), partis, classes: prises().map(c => ({ nom: c.nom, crees: neufs.filter(n => n.classe === c.nom), passes: surs.filter(([n]) => n.classe === c.nom).map(([n, a, corrige]) => ({ code: a.code, nom: n.nom, prenom: n.prenom, corrige: !!corrige, dm: niv(a.classe) !== niv(c.nom) ? (window.MEL_DEVOIRS || []).concat(window.MEL_BONUS || []).filter(d => niv(d.niveau) === niv(c.nom)).flatMap(d => d.parties ? [d.id, ...d.parties.map((_, k) => `${d.id}_${k + 1}`)] : [d.id]) : [] })) })) };
    enCours = true; const garde = e => { e.preventDefault(); e.returnValue = ''; }, rester = e => e.preventDefault(); addEventListener('beforeunload', garde); B.addEventListener('cancel', rester); B.onclick = null; $('#an-ret', b).disabled = true; const d = $('.dit', b); d.className = 'dit'; d.textContent = 'Préparation…';
    try {
      await SECOURS.maintenant(); const r = await FB.nouvelleAnnee(plan, PERSOS, (i, n) => { d.textContent = `En cours : ${i} sur ${n}. Gardez cette page ouverte.`; }); W = null; o.ouvrir(r.classe); finir(r, surs.length, partis.length);
    } catch (e) { d.className = 'dit ko'; if (!e.lot) { $('#an-ret', b).disabled = false; B.onclick = ev => { if (ev.target.closest('[data-non]')) B.close(); }; throw e; } console.warn(e); W = null; boite(`<h2>L’opération s’est arrêtée en route</h2><p>${esc(e.message)}</p><p>Rien n’est perdu. Vérifiez Internet, puis remettez tout comme avant et recommencez.</p><div class="fin-b"><button type="button" class="btn" data-non>Fermer</button><button type="button" class="btn fort" id="oui">Remettre comme avant</button></div>`, z => { $('#oui', z).onclick = () => { z.close(); SECOURS.restaurer(e.lot).catch(souci); }; }); }
    finally { enCours = false; removeEventListener('beforeunload', garde); B.removeEventListener('cancel', rester); }
  }
  function finir(r, n, p) {
    const c = r.crees.length; boite(`<h2>✓ La nouvelle année est prête</h2><ul class="fait"><li><b>${n}</b> élève${pl(n)} avec ${n > 1 ? 'leur' : 'son'} ancien code</li><li><b>${c}</b> nouveau${pl(c, 'x')} code${pl(c)}</li><li><b>${p}</b> parti${pl(p)}, dans la corbeille pour 30 jours</li></ul><p>${SECOURS.actif() ? '✓ Les noms sont enregistrés par la sauvegarde automatique.' : 'La sauvegarde des noms vient d’être téléchargée. Gardez ce fichier.'}</p><p>Une erreur ? « Sauvegarde et corbeille », puis « Restaurer » : tout redevient comme avant.</p><div class="fin-b"><button type="button" class="btn" data-non>Fermer</button>${c ? `<button type="button" class="btn fort" id="oui">🖨 Étiquettes des nouveaux (${c})</button>` : ''}</div>`, b => { const x = $('#oui', b); if (x) x.onclick = () => etiquettes(r.crees); });
    if (!SECOURS.actif()) SECOURS.telecharger().catch(souci);
  }
  /* De fin août à octobre, tant que les classes sont celles de l'an dernier */
  const avis = () => { const m = new Date().getMonth(), C = o.classes(), t = c => c.cree && c.cree.toMillis ? c.cree.toMillis() : 0; return m >= 7 && m <= 9 && C.length && C.every(c => t(c) && t(c) < rentree()) ? '<div class="avis"><p><b>C’est la rentrée ?</b> Vos classes sont celles de l’an dernier. Donnez vos nouvelles listes : les élèves déjà connus gardent leur code.</p><button class="btn fort" data-a="annee">Nouvelle année scolaire</button></div>' : ''; };
  return { ouvrir: () => { if (!o.tous()) return dire('Vos élèves se chargent encore : réessayez dans un instant.'); listes(); }, avis };
};
