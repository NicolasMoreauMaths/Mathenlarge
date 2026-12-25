/* Passeport EDUCFI — résultats du test officiel pour le professeur.
   Les copies arrivent par mail : le lien de chaque mail ouvre cette page et y range la copie. Tout est gardé sur l'appareil
   (même base que les devoirs maison, « mel_dm_prof »), rien n'est envoyé. La note est recalculée ici à partir des réponses. */
'use strict';
(() => {
  const O = window.OFFICIEL, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, propre, classe, verifier, note, admis, nom, feuille, listeAdmis, parQuestion, tableur } = window.COPIES;
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const E = { L: [], vue: 'classe', cl: '', u: null, essai: null, cor: true, listes: {} };

  /* ── Rangement ── */
  let bd = null;
  const ouvrir = () => new Promise(ok => { try { const r = indexedDB.open('mel_dm_prof', 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('copies')) d.createObjectStore('copies', { keyPath: 'id' }); if (!d.objectStoreNames.contains('reglages')) d.createObjectStore('reglages'); }; r.onsuccess = () => { bd = r.result; ok(true); }; r.onerror = r.onblocked = () => ok(false); } catch (e) { ok(false); } });
  const demande = (mode, f) => new Promise(ok => { if (!bd) return ok(null); try { const t = bd.transaction('reglages', mode), r = f(t.objectStore('reglages')); mode === 'readonly' ? r.onsuccess = () => ok(r.result) : t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } });
  const lireBase = k => demande('readonly', s => s.get(k));
  /* Relire avant d'écrire : deux onglets ouverts depuis deux mails ne s'effacent pas l'un l'autre */
  async function garder(ote) {
    const la = (await lireBase('educfi')) || [], ici = new Map(E.L.map(c => [c.u, c])); la.forEach(c => { if (c && c.u && c.u !== ote && !ici.has(c.u)) { ici.set(c.u, c); E.L.push(c); } });
    if (!await demande('readwrite', s => s.put(E.L, 'educfi'))) dire('⚠ Ce navigateur refuse d’enregistrer (navigation privée ?). Les copies seront perdues à la fermeture.');
  }
  let minuterie; const dire = t => { const z = $('#toast'); z.textContent = t; z.classList.add('vu'); clearTimeout(minuterie); minuterie = setTimeout(() => { z.classList.remove('vu'); }, 5000); };

  /* ── Lecture d'une copie ── */
  function ranger(L) {
    const r = { n: 0, maj: 0, deja: 0, faux: 0, der: null };
    L.forEach(o => { const c = verifier(o); if (!c) return r.faux++; const i = E.L.findIndex(x => x.u === c.u), a = E.L[i]; r.der = a || c;
      if (i < 0) { E.L.push(c); r.n++; } else if (Date.parse(c.t) > Date.parse(a.t) && !a.x) { E.L[i] = r.der = c; r.maj++; } else r.deja++; });
    if (r.n && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return r;
  }
  const bilan = r => { const s = n => n > 1 ? 's' : ''; dire([r.n && `${r.n} copie${s(r.n)} ajoutée${s(r.n)}${r.n === 1 ? ` : ${nom(r.der)}` : ''}`, r.maj && `${r.maj} copie${s(r.maj)} mise${s(r.maj)} à jour`, r.deja && `${r.deja} déjà là`, r.faux && `${r.faux} élément${s(r.faux)} illisible${s(r.faux)}`].filter(Boolean).join(' · ') || 'Aucune copie trouvée.'); };
  async function importer(t) { const r = ranger(await O.lire(t)); if (r.n || r.maj) await garder(); bilan(r); return r; }

  /* ── Classes, et qui n'a pas encore envoyé ── */
  const classes = () => [...new Set([...E.L.map(c => c.c), ...Object.keys(E.listes).filter(c => /^4/.test(c))])].sort((a, b) => a.localeCompare(b, 'fr'));
  const visibles = () => E.L.filter(c => !E.cl || c.c === E.cl).sort((a, b) => `${a.c} ${nom(a)}`.localeCompare(`${b.c} ${nom(b)}`, 'fr'));
  const cle = (n, p) => norm(`${n} ${p}`).split(' ').sort().join(' ');
  const absents = cl => { const L = E.listes[cl]; if (!Array.isArray(L) || !L.length) return null; const la = new Set(E.L.filter(c => c.c === cl).map(c => cle(c.n, c.p))); return L.filter(e => !la.has(cle(e.n, e.p))); };
  const jourH = t => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  /* ── La copie ── */
  const imprimer = h => { $('#impression').innerHTML = h; setTimeout(() => print(), 80); };

  /* ── Vues ── */
  const codes = () => `<section class="carte codes"><p><b>Code du jour</b>, à écrire au tableau : il ouvre le test officiel dans « Objectif passeport ». Choisissez la version à 20 ou à 10 questions. Il change chaque jour.</p><div><b>${O.code(20)}</b><small>20 questions</small></div><div><b>${O.code(10)}</b><small>10 questions</small></div></section>`;
  function vueClasse() {
    const L = visibles(), ok = L.filter(admis), A = (E.cl ? [E.cl] : classes()).map(cl => [cl, absents(cl)]).filter(a => a[1]);
    if (!L.length && !A.length) return codes() + `<section class="carte"><h2>Aucun test reçu pour l’instant</h2><p>Quand un élève réussit le test et l’envoie, vous recevez un mail. Le lien de ce mail ouvre cette page et range la copie ici. Vous pouvez aussi coller plusieurs mails d’un coup dans « Import · sauvegarde ».</p></section>`;
    return codes() + `<div class="outils"><button class="btn fort" data-a="tests" ${L.length ? '' : 'disabled'}>🖨 Imprimer les tests (${L.length})</button><button class="btn" data-a="admis" ${ok.length ? '' : 'disabled'}>🖨 Liste de ceux qui ont réussi (${ok.length})</button><button class="btn" data-a="tableur" ${L.length ? '' : 'disabled'}>Copier pour un tableur</button></div>
      <section class="carte tab-z">${L.length ? `<table class="tab"><thead><tr><th>Élève</th><th>Classe</th><th>Note</th><th>Essais</th><th>Durée</th><th>Page quittée</th><th>Reçu le</th><th></th></tr></thead><tbody>${L.map(c => { const e = c.es[c.es.length - 1]; return `<tr><td class="n">${esc(nom(c))}</td><td>${esc(c.c)}</td><td><span class="note-p ${admis(c) ? 'ok' : 'ko'}">${note(c)} / ${c.q}</span></td><td>${c.es.length > 1 ? `${c.es.length} <span class="avant">(avant : ${c.es.slice(0, -1).map(x => note(c, x)).join(', ')})</span>` : '1'}</td><td>${e.m} min</td><td>${e.s ? `<span class="alerte">${e.s} fois</span>` : 'non'}</td><td>${jourH(c.t)}</td><td><button class="btn" data-u="${c.u}">Voir la copie</button></td></tr>`; }).join('')}</tbody></table>` : '<p>Aucun test reçu dans cette classe.</p>'}</section>
      ${A.length ? `<section class="carte"><h2>Pas encore reçu</h2>${A.map(([cl, a]) => `<p style="margin-top:.6rem"><b>${esc(cl)}</b> : ${a.length ? `${a.length} élève${a.length > 1 ? 's' : ''}` : 'tout le monde a envoyé 🎉'}</p>${a.length ? `<div class="absents">${a.map(e => `<span>${esc(`${String(e.n).toUpperCase()} ${e.p || ''}`)}</span>`).join('')}</div>` : ''}`).join('')}<p class="muet" style="margin-top:.8rem">D’après les listes de classes de l’espace des devoirs maison.</p></section>` : '<p class="muet" style="margin-top:1rem">Pour savoir qui n’a pas encore envoyé, ajoutez la liste de la classe dans l’espace des devoirs maison.</p>'}`;
  }
  function vueCopie(c) {
    const k = E.essai ?? c.es.length - 1;
    return `<div class="outils"><button class="btn" data-a="retour">← Tous les élèves</button><button class="btn fort" data-a="un">🖨 Imprimer cette copie</button><label class="btn"><input type="checkbox" id="cor" ${E.cor ? 'checked' : ''}> Montrer les bonnes réponses</label><button class="btn danger" data-a="oter" style="margin-left:auto">Supprimer</button></div>
      <section class="carte"><form class="rn" id="rn"><label>Nom<input name="n" value="${esc(c.n)}" maxlength="40"></label><label>Prénom<input name="p" value="${esc(c.p)}" maxlength="40"></label><label>Classe<input name="c" value="${esc(c.c)}" maxlength="12" size="6"></label><button class="btn">Corriger le nom</button></form></section>
      ${c.es.length > 1 ? `<div class="essais" role="group" aria-label="Essai affiché">${c.es.map((e, i) => `<button class="btn" data-e="${i}" aria-pressed="${i === k}">Essai ${i + 1} : ${note(c, e)} / ${c.q}</button>`).join('')}</div>` : '<p style="height:1rem"></p>'}<section class="carte">${feuille(c, c.es[k], k, E.cor)}</section>`;
  }
  const vueQuestion = () => parQuestion(visibles());
  const vueDonnees = () => `<section class="carte"><h2>Ajouter des copies</h2><p>Collez ici un ou plusieurs mails entiers : la page retrouve les liens toute seule.</p><textarea class="colle" id="colle" aria-label="Contenu des mails"></textarea><button class="btn fort" data-a="coller">Ajouter ces copies</button> <label class="btn">Ouvrir des fichiers<input type="file" id="fichiers" accept=".json,application/json" multiple hidden></label></section>
    <section class="carte"><h2>Sauvegarde</h2><p>${E.L.length > 1 ? `Les ${E.L.length} copies sont gardées` : 'Les copies sont gardées'} sur cet appareil seulement. Pour les retrouver sur un autre, téléchargez la sauvegarde ici, puis ouvrez-la là-bas.</p><p style="margin-top:.7rem"><button class="btn" data-a="sauver" ${E.L.length ? '' : 'disabled'}>Télécharger la sauvegarde</button></p></section>`;
  function rendre() {
    if (E.cl && !classes().includes(E.cl)) E.cl = ''; const c = E.u && E.L.find(x => x.u === E.u), C = classes();
    $('#classe').innerHTML = `<option value="">Toutes les classes</option>${C.map(x => `<option${x === E.cl ? ' selected' : ''}>${esc(x)}</option>`).join('')}`; $$('.onglet').forEach(b => b.setAttribute('aria-selected', b.dataset.vue === E.vue));
    $('#vue').innerHTML = E.vue === 'question' ? vueQuestion() : E.vue === 'donnees' ? vueDonnees() : c ? vueCopie(c) : vueClasse();
  }

  /* ── Gestes ── */
  const derniers = L => L.map(c => feuille(c, c.es[c.es.length - 1], c.es.length - 1, E.cor)).join('');
  const G = {
    retour: () => { E.u = E.essai = null; rendre(); }, tests: () => imprimer(derniers(visibles())), admis: () => imprimer(listeAdmis(visibles().filter(admis), E.cl)),
    un: () => { const c = E.L.find(x => x.u === E.u), k = E.essai ?? c.es.length - 1; imprimer(feuille(c, c.es[k], k, E.cor)); },
    tableur: async () => { const T = tableur(visibles()); try { await navigator.clipboard.writeText(T); dire('Tableau copié : collez-le dans votre tableur.'); } catch (e) { dire('La copie a été refusée par le navigateur.'); } },
    oter: async () => { const c = E.L.find(x => x.u === E.u); if (!confirm(`Supprimer la copie de ${nom(c)} ? Le lien du mail permettra de la remettre.`)) return; E.L = E.L.filter(x => x !== c); E.u = null; await garder(c.u); rendre(); },
    coller: async () => { const r = await importer($('#colle').value); if (r.n || r.maj) E.vue = 'classe'; rendre(); },
    sauver: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ educfi: 1, copies: E.L })], { type: 'application/json' })); a.download = `educfi-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.vue) { E.vue = b.dataset.vue; E.u = E.essai = null; rendre(); } else if (b.dataset.u) { E.u = b.dataset.u; E.essai = null; rendre(); scrollTo(0, 0); } else if (b.dataset.e) { E.essai = +b.dataset.e; rendre(); } else if (G[b.dataset.a]) G[b.dataset.a](); });
  document.addEventListener('change', async e => {
    if (e.target.id === 'classe') { E.cl = e.target.value; E.u = null; rendre(); } if (e.target.id === 'cor') { E.cor = e.target.checked; rendre(); }
    if (e.target.id === 'fichiers') { const T = await Promise.all([...e.target.files].map(f => f.text())), L = (await Promise.all(T.map(O.lire))).flat(), r = ranger(L); if (r.n || r.maj) { await garder(); E.vue = 'classe'; } bilan(r); rendre(); }
  });
  /* x : nom corrigé par le professeur, un nouvel envoi de l'élève ne l'écrase plus */
  document.addEventListener('submit', async e => { if (e.target.id !== 'rn') return; e.preventDefault(); const c = E.L.find(x => x.u === E.u), f = new FormData(e.target); c.n = propre(f.get('n')) || c.n; c.p = propre(f.get('p')); c.c = classe(f.get('c')); c.x = 1; await garder(); rendre(); dire('Nom corrigé.'); });

  async function adresse() {
    if (!/^#[cj]=/.test(location.hash)) return; const h = location.hash; history.replaceState(null, '', location.pathname); const r = await importer(h); if (r.der) { E.vue = 'classe'; E.u = r.der.u; E.essai = null; }
  }
  addEventListener('hashchange', () => adresse().then(rendre));
  window.MelAcces.ouvert.then(async () => { await ouvrir(); E.L = ((await lireBase('educfi')) || []).map(verifier).filter(Boolean); const l = await lireBase('g:listes'); if (l && typeof l === 'object') E.listes = l; await adresse(); rendre(); });
})();
