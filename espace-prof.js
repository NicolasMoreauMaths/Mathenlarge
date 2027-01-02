/* Espace professeur commun : les classes, un code par élève, et le travail de chacun dans toutes les activités reliées.
   En ligne, un élève n'est qu'un code. Les noms viennent de cet ordinateur (espace-prof-noms.js). */
'use strict';
(() => {
  const O = window.OFFICIEL, K = window.COPIES, { esc } = K, FB = window.MCVFB, PERSOS = window.MCV_PERSOS || [], $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = { q: '', tem: 0, vue: 'eleves', C: null, cl: null, L: [], e: null, essai: null, anciens: null, pret: false, cor: {}, tous: null, menu: false }; let arretC = null, arretE = null, arretK = null, arretT = null, arretM = null, enChange = null, retard = null;
  const EMU = FB.EMULATEUR ? '&emulateur=1' : '', pl = (n, s = 's') => n > 1 ? s : '';
  const dire = (t, annuler) => { const z = $('#toast'); z.textContent = t; if (annuler) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Annuler'; b.onclick = () => { z.classList.remove('vu'); annuler(); }; z.append(b); } z.classList.add('vu'); clearTimeout(retard); retard = setTimeout(() => z.classList.remove('vu'), annuler ? 15000 : 5000); };
  const souci = e => { console.warn(e); dire(e && e.code === 'permission-denied' ? 'Firebase a refusé. Les nouvelles règles de sécurité sont-elles publiées ?' : 'Cela n’a pas marché : ' + (e && e.message || e)); };
  const jourC = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), nomC = e => `<b>${esc((e.nom || '').toUpperCase())}</b> ${esc(e.prenom || '')}`, nomT = e => `${(e.nom || '').toUpperCase()} ${e.prenom || ''}`.trim();
  const classe = () => (E.C || []).find(c => c.id === E.cl), tri = L => L.slice().sort((a, b) => nomT(a).localeCompare(nomT(b), 'fr'));

  /* ── Boîte de dialogue ── */
  const B = $('#boite');
  function boite(html, f) { B.innerHTML = html; B.onclick = e => { if (e.target === B || e.target.closest('[data-non]')) B.close(); }; if (!B.open) B.showModal(); const c = $('input:not([hidden]),textarea', B); if (c) c.focus(); if (f) f(B); }
  const FIN = (oui, k = 'fort') => `<p class="dit ko" role="alert"></p><div class="fin-b"><button type="button" class="btn" data-non>Annuler</button><button class="btn ${k}" id="oui">${oui}</button></div>`;
  /* Un bouton qui attend la fin de l'action, et montre l'erreur dans la boîte */
  const agir = f => async ev => { if (ev) ev.preventDefault(); const b = $('#oui', B), d = $('.dit', B); if (b.disabled) return; b.disabled = true; d.textContent = ''; try { await f(); } catch (e) { console.warn(e); d.textContent = e.code === 'permission-denied' ? 'Firebase a refusé. Les nouvelles règles de sécurité sont-elles publiées ?' : e.message || String(e); b.disabled = false; } };
  const fichier = (nom, texte) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texte], { type: 'application/json' })); a.download = nom; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); };
  async function sauvegarder() { await SECOURS.telecharger(); dire('Sauvegarde de toutes vos classes téléchargée. Copiez-la sur une clé USB.'); }
  const imprimer = h => { $('#impression').innerHTML = h; setTimeout(() => print(), 80); };

  /* ── Le travail d'un élève ── */
  const MODULES = [['budget', 'Budget'], ['compte', 'Compte bancaire'], ['epargne', 'Épargne'], ['credit', 'Crédit'], ['paiement', 'Moyens de paiement'], ['arnaques', 'Arnaques']];
  /* Ce texte vient de l'ordinateur de l'élève : on ne garde que des nombres et des cases vérifiés */
  function passeport(e) {
    const p = e.passeport; let o = null; try { o = p && JSON.parse(p.j); } catch (x) {} if (!o || typeof o !== 'object') return null; const ep = o.ep || {}, nbr = x => Math.max(0, Math.round(+x || 0));
    const M = MODULES.map(([id, t]) => { const x = ep[id] || {}, c = (o.cours || {})[id]; return { t, ok: !!x.fait, et: Math.min(3, nbr(x.et)), encours: !x.fait && !!(c && c.n > 0) }; }), nt = o.note && typeof o.note === 'object' ? { p: nbr(o.note.p), n: nbr(o.note.n), ok: !!o.note.ok } : null;
    const f = o.off && K.verifier({ ...o.off, d: O.ID, u: e.code.replace(/-/g, ''), n: e.nom, p: e.prenom, c: (classe() || {}).nom || '' }); if (f) { f.t = f.es[f.es.length - 1].t; f.code = e.code; f.c = (classe() || {}).nom || ''; }
    return { M, visas: M.filter(m => m.ok).length, note: nt, rev: Array.isArray(o.rev) ? o.rev.length : 0, test: f, encours: !!(o.off && o.off.e), le: p.le && p.le.toDate ? p.le.toDate() : null, debut: !!o.heros };
  }
  /* Pause Maths : le résumé écrit par la page de l'élève, contrôlé de la même façon */
  function pause(e) {
    const p = e.pause; let o = null; try { o = p && JSON.parse(p.j); } catch (x) {} if (!o || typeof o !== 'object' || !['4e', '3e'].includes(o.niveau)) return null; const nbr = x => Math.max(0, Math.min(999, Math.round(+x || 0)));
    const B = (Array.isArray(o.bil) ? o.bil : []).slice(0, 8).filter(Array.isArray).map(b => ({ t: String(b[0] ?? '').slice(0, 40), n: nbr(b[1]), max: nbr(b[2]) })); return { niveau: o.niveau, B, n: B.reduce((s, b) => s + b.n, 0), max: B.reduce((s, b) => s + b.max, 0), le: p.le && p.le.toDate ? p.le.toDate() : null };
  }
  /* Devoirs maison : où en est l'élève dans chacun (dm-liste.js) */
  const CORR = { c: ['Correction en cours', 'b'], t: ['À rendre', 'o'] };   // correction commencée, puis terminée mais pas encore montrée à l'élève
  const correction = (e, d, c) => { try { return CORR[JSON.parse(E.cor[e.code][d.id + '_' + Date.parse(c.t)].j).statut]; } catch (x) { return null; } };
  /* La copie en ligne peut contenir une photo : on ne la relit que si elle a changé. */
  const LUS = {}; function lireDM(cle, j) { const v = LUS[cle]; if (v && v.j === j) return v.o; let o = null; try { const x = JSON.parse(j); if (x && typeof x === 'object') o = { c: x.c && typeof x.c === 'object' ? { t: x.c.t } : null, b: x.b, s: x.s }; } catch (x) {} LUS[cle] = { j, o }; return o; }
  function devoirs(e) {
    return (window.MEL_DEVOIRS || []).map(d => {
      const p = (e.dm || {})[d.id], q = (e.dmRetour || {})[d.id]; let o = p && typeof p.j === 'string' ? lireDM(e.code + d.id, p.j) : null; if (!o) { if (!q) return null; o = {}; }
      const c = o.c && typeof o.c === 'object' && !isNaN(Date.parse(o.c.t)) ? o.c : null, b = Array.isArray(o.b) ? o.b.map(x => Math.max(0, Math.min(200, Math.round(+x || 0)))) : [0, 0], mail = !c && o.s && Array.isArray(o.s.env) && o.s.env.length > 0;
      if (!c && !mail && !q && !(o.s && o.s.r && Object.keys(o.s.r).length)) return null; const corr = !!(q && (!c || Date.parse(q.t) >= Date.parse(c.t)));
      return { d, court: d.nom.replace('n°', ''), corr, mail, rendu: c ? new Date(c.t) : null, pst: corr ? ['Corrigé', 'v'] : c ? correction(e, d, c) || ['À corriger', 'o'] : mail ? ['Rendu par mail', 'o'] : [`En cours ${b[0]}/${b[1]}`, 'b'] };
    }).filter(Boolean).concat(bonus(e));
  }
  /* Bonus facultatifs (dm-bonus.js) : rien à corriger, seulement à noter */
  const bonus = e => window.MelBonus ? window.MelBonus.tous(e).map(x => ({ d: x.b, dm: x.dm, court: 'GeoGebra ' + x.k, bonus: true, corr: x.note, mail: false, rendu: x.rendu, pst: x.note ? ['Noté', 'v'] : x.rendu ? ['Bonus reçu', 'o'] : [`En cours ${x.n}/${x.max}`, 'b'] })) : [];
  const lienDM = (e, x) => x.bonus ? (x.rendu ? `dm-prof.html?dm=${x.dm}${EMU}` : '') : x.rendu || x.corr || x.mail ? `dm-prof.html?dm=${encodeURIComponent(x.d.id)}&eleve=${encodeURIComponent(e.code)}${EMU}` : '';
  const lienCV = e => `mission-cv-prof.html?eleve=${encodeURIComponent(e.code)}&classe=${encodeURIComponent(e.classe)}${EMU}`;
  const mene = (h, url, titre) => h && url ? h.replace('<span', `<a href="${url}" title="${titre}"`).replace('</span>', '</a>') : h;
  const pst = (t, k = '') => `<span class="pst ${k}">${t}</span>`;
  const etatTest = p => !p ? '' : p.test ? (K.admis(p.test) ? pst(`Réussi ${K.note(p.test)}/${p.test.q}`, 'v') : pst(`${p.encours ? 'Rattrapage en cours' : 'À rattraper'} ${K.note(p.test)}/${p.test.q}`, 'r')) : p.encours ? pst('En cours', 'b') : p.note ? pst(`Contrôle blanc ${p.note.p}/${p.note.n}`, p.note.ok ? 'b' : 'o') : '';
  const ET1 = { tirage: 'Choix du personnage', dossier: 'Lecture', modeles: 'Choix du modèle', cv: 'CV', lettre: 'Lettre', envoi: 'Relecture', attente: 'Envoyé' }, ET2 = { projet: 'Projet', modeles: 'Choix du modèle', cv: 'CV', lettre: 'Lettre', envoi: 'Relecture', attente: 'Envoyé' };
  const etat1 = e => e.p1 && e.p1.statut === 'envoye' ? (e.eval1 ? pst('Évalué', 'v') : pst('À évaluer', 'o')) : e.travail1 ? pst(ET1[e.travail1.etape] || 'En cours', 'b') : '';
  const etat2 = e => e.p2 && e.p2.statut === 'envoye' ? (e.eval2 ? pst('Évalué', 'v') : pst('À évaluer', 'o')) : e.travail2 ? pst(ET2[e.travail2.etape] || 'En cours', 'b') : e.p2Debloquee ? pst('Pas commencé') : '';
  const RIEN = '<span class="rien">—</span>', copies = () => tri(E.L).map(e => (passeport(e) || {}).test).filter(Boolean);

  /* Demandes de rendez-vous avec la Psy-EN (espace-prof-rdv.js) */
  const RDV = window.ESPACE_RDV({ $, $$, esc, FB, boite, FIN, agir, dire, souci, imprimer, nomT, nomC, tous: () => E.tous, classe: id => ((E.C || []).find(c => c.id === id) || {}).nom || '', rendre: () => { if (E.pret && ['rdv', 'eleves'].includes(E.vue)) rendre(); } });
  /* Sauvegarde automatique des noms, corbeille (espace-prof-secours.js) */
  const SECOURS = window.ESPACE_SECOURS({ $, esc, FB, boite, FIN, agir, dire, souci, fichier, rendre: () => { if (E.C) rendre(); } });
  /* Ce qu'une suppression emporte : « 27 élèves, dont 19 ont déjà travaillé » */
  const COLL = ['passeport', 'pause', 'dm', 'dmRetour', 'travail1', 'travail2', 'oral'];
  async function perte(L) { let P = {}; try { P = await FB.parties(L.map(e => e.code)); } catch (e) { console.warn(e); } const n = L.length, t = L.filter(e => P[e.code] || COLL.some(k => e[k] && Object.keys(e[k]).length)).length; return n === 1 ? (t ? 'Cet élève a déjà travaillé avec son code.' : 'Cet élève n’a encore rien fait avec son code.') : n ? `${n} élèves, ${t ? `dont <b>${t} ${t > 1 ? 'ont' : 'a'} déjà travaillé</b> avec ${t > 1 ? 'leur' : 'son'} code` : 'aucun n’a encore travaillé avec son code'}.` : 'Aucun élève.'; }
  const bilan = (b, L) => perte(L).then(t => { const z = $('#perte', b); if (z) z.innerHTML = t; });

  /* ── Vues ── */
  /* accueil : le conseil sur la sauvegarde ne s'affiche que là, pour ne pas encombrer les autres écrans */
  const avis = accueil => {
    const A = [], N = E.anciens, sans = E.L.filter(e => !e.connu && !e.enLigne).length;
    if (N && (N.eleves.length || N.classes.length)) A.push(`<div class="avis grave"><p><b>Des noms sont encore en ligne</b> (${N.eleves.length} élève${pl(N.eleves.length)}), dans des dossiers créés avant ce changement. Ce bouton les range sur cet ordinateur, puis les retire d’Internet. Les codes et les travaux ne changent pas.</p><button class="btn fort" data-a="retirer">Retirer les noms d’Internet</button></div>`);
    if (sans) A.push(`<div class="avis"><p><b>${sans} élève${pl(sans)} sans nom sur cet ordinateur.</b> Ouvrez votre fichier de sauvegarde pour retrouver les noms.</p><button class="btn fort" data-a="ouvrir">Ouvrir ma sauvegarde</button></div>`);
    if (accueil) A.push(ANNEE.avis(), SECOURS.avis());
    return A.join('');
  };
  /* ── À faire, toutes classes confondues : le plus ancien d'abord ── */
  function aFaire() {
    if (!E.tous) return ''; const D = { co: [], re: [], cv: [], bo: [] }, nomC = id => (E.C.find(c => c.id === id) || {}).nom;
    E.tous.filter(e => nomC(e.classe)).forEach(e => {
      devoirs(e).forEach(x => { if (x.rendu && !x.corr) D[x.bonus ? 'bo' : x.pst[0] === 'À rendre' ? 're' : 'co'].push({ t: +x.rendu, url: lienDM(e, x) }); });
      [['p1', 'eval1'], ['p2', 'eval2']].forEach(([p, v]) => { if (e[p] && e[p].statut === 'envoye' && !e[v]) D.cv.push({ t: e[p].le && e[p].le.toMillis ? e[p].le.toMillis() : 0, url: lienCV(e) }); });
    });
    const B = [[D.co, n => `<b>${n}</b> copie${pl(n)} à corriger`, 'o'], [D.re, n => `<b>${n}</b> copie${pl(n)} à rendre`, 'o'], [D.cv, n => `<b>${n}</b> CV à évaluer`, 'b'], [D.bo, n => `<b>${n}</b> bonus GeoGebra à noter`, 'b']].filter(([L]) => L.length).map(([L, dit, k]) => `<a class="pst ${k}" href="${L.sort((a, b) => a.t - b.t)[0].url}" title="Ouvrir ${L.length > 1 ? 'le plus ancien' : ''}">${dit(L.length)}</a>`), rdv = RDV.aFaire(); if (rdv) B.push(rdv); if (E.tem) B.push(`<button class="pst b" data-vue="temoignages"><b>${E.tem}</b> témoignage${pl(E.tem)} à relire</button>`);
    return `<section class="a-faire" aria-label="À faire">${B.length ? `<h2>À faire</h2>${B.join('')}` : '<p>✓ <b>Tout est à jour.</b> Rien à corriger ni à évaluer.</p>'}</section>`;
  }
  const barreC = () => `<div class="classes" role="group" aria-label="Classe">${E.C.map(c => `<button class="btn" data-c="${esc(c.id)}" aria-pressed="${c.id === E.cl}">${esc(c.nom)}</button>`).join('')}</div>`;
  /* Un élève, toutes classes confondues */
  const net = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function trouves() {
    const M = net(E.q).split(' ').filter(Boolean); if (!M.length || !E.tous) return ''; const L = tri(E.tous.filter(e => { const t = ' ' + net(`${e.nom} ${e.prenom} ${e.code}`); return M.every(m => t.includes(' ' + m)); }));
    return L.length ? L.slice(0, 8).map(e => `<button type="button" data-e="${esc(e.code)}" data-cl="${esc(e.classe)}"><span>${nomC(e)}</span><small>${esc((E.C.find(c => c.id === e.classe) || {}).nom || '')}</small></button>`).join('') + (L.length > 8 ? `<p>Et ${L.length - 8} autre${pl(L.length - 8)} : précisez le nom.</p>` : '') : '<p>Aucun élève de ce nom.</p>';
  }
  const chercheur = () => `<div class="cherche"><input type="search" id="cherche" placeholder="Chercher un élève" aria-label="Chercher un élève dans toutes les classes" autocomplete="off" value="${esc(E.q)}"><div id="trouves">${trouves()}</div></div>`;
  $('#vue').addEventListener('input', e => { if (e.target.id === 'cherche') { E.q = e.target.value; $('#trouves').innerHTML = trouves(); } });
  $('#vue').addEventListener('keydown', e => { if (e.target.id !== 'cherche') return; if (e.key === 'Enter') { const b = $('#trouves button'); if (b) b.click(); } else if (e.key === 'Escape') { e.preventDefault(); E.q = e.target.value = ''; $('#trouves').innerHTML = ''; } });
  const menuC = L => `<section class="carte menu-c" aria-label="Gérer la classe"><div><h3>Les élèves</h3><button class="btn" data-a="ajouter">＋ Ajouter des élèves</button><button class="btn" data-a="etiquettes" ${L.length ? '' : 'disabled'}>🖨 Étiquettes pour les élèves</button><button class="btn" data-a="liste" ${L.length ? '' : 'disabled'}>🖨 Ma liste des codes</button></div><div><h3>Cette classe</h3><button class="btn" data-a="renommer">Renommer la classe</button><button class="btn danger" data-a="supclasse">Supprimer la classe</button></div><div><h3>Toutes mes classes</h3><button class="btn" data-a="nclasse">＋ Nouvelle classe</button><button class="btn" data-a="csv">📄 Importer un fichier CSV</button><button class="btn" data-a="annee">Nouvelle année scolaire</button></div></section>`;
  const codesPetit = () => `<p class="codes-p" title="À écrire au tableau : il ouvre le test officiel dans « Objectif passeport ». Il change chaque jour.">Code du jour du test EDUCFI : <span><b>${O.code(20)}</b> pour 20 questions</span> <span><b>${O.code(10)}</b> pour 10 questions</span></p>`;
  const codesJ = () => `<section class="carte codes"><p><b>Code du jour</b>, à écrire au tableau : il ouvre le test officiel dans « Objectif passeport ». Choisissez la version à 20 ou à 10 questions. Il change chaque jour.</p><div><b>${O.code(20)}</b><small>20 questions</small></div><div><b>${O.code(10)}</b><small>10 questions</small></div></section>`;
  function vueEleves() {
    if (!E.C.length) return avis(true) + `<section class="carte entree"><h1>Bienvenue !</h1><p>Créez une classe, puis collez la liste de vos élèves. Chacun recevra un code personnel, le même pour toutes les activités.</p><div class="ligne-a"><button class="btn fort" data-a="nclasse">＋ Créer ma première classe</button><button class="btn" data-a="csv">📄 Importer un fichier CSV</button><button class="btn" data-a="ouvrir">Ouvrir une sauvegarde</button></div></section>`;
    const c = classe(), L = tri(E.L); if (!c) return avis(true) + barreC();
    return aFaire() + avis(true) + `<div class="haut-c">${barreC()}${chercheur()}</div>` + `<div class="tete-c"><h1>${esc(c.nom)}</h1><button class="btn" data-a="menu" aria-expanded="${E.menu}">⚙ Gérer la classe ${E.menu ? '▴' : '▾'}</button></div>${E.menu ? menuC(L) : ''}${codesPetit()}
      <section class="carte tab-z">${!E.pret ? '<p class="muet">Chargement des élèves…</p>' : L.length ? `<table class="tab eleves"><thead><tr><th>Élève</th><th>Code</th><th>Objectif passeport</th><th>Test EDUCFI</th><th>Pause Maths</th><th>Devoirs maison</th><th>CV du personnage</th><th>Son propre CV</th><th>Oral</th></tr></thead><tbody>${L.map(e => { const p = passeport(e), q = pause(e); return `<tr data-l="${esc(e.code)}"><td><button class="nom-b" data-e="${esc(e.code)}">${nomC(e)}</button></td><td><span class="code-e">${esc(e.code)}</span></td><td data-t="Passeport">${p && (p.debut || p.visas) ? `<span class="visas" title="${p.visas} visa${pl(p.visas)} sur 6"><span aria-hidden="true">${p.M.map(m => `<i class="${m.ok ? 'ok' : ''}"></i>`).join('')}</span><b>${p.visas}/6</b>${p.le ? `<small>${jourC(p.le)}</small>` : ''}</span>` : RIEN}</td><td data-t="Test EDUCFI">${etatTest(p) || RIEN}</td><td data-t="Pause Maths">${q ? `<span class="visas" title="Ciel de ${q.niveau}"><b>★ ${q.n}<span class="sur"> / ${q.max}</span></b>${q.le ? `<small>${jourC(q.le)}</small>` : ''}</span>` : RIEN}</td><td data-t="Devoirs">${devoirs(e).map(x => mene(pst(`${x.court} · ${x.pst[0]}`, x.pst[1]), lienDM(e, x), 'Ouvrir sa copie')).join(' ') || RIEN}</td><td data-t="CV personnage">${mene(etat1(e), lienCV(e), 'Ouvrir son CV et sa lettre') || RIEN}</td><td data-t="Son CV">${mene(etat2(e), lienCV(e), 'Ouvrir son CV et sa lettre') || RIEN}</td><td data-t="Oral">${e.oral ? pst('Commencé', 'b') : RIEN}</td></tr>`; }).join('')}</tbody></table>` : '<p>Aucun élève dans cette classe pour l’instant.</p><div class="ligne-a"><button class="btn fort" data-a="ajouter">＋ Ajouter des élèves</button></div>'}</section>`;
  }
  function vueEleve(e) {
    const p = passeport(e), q = pause(e), t = p && p.test, k = t ? Math.min(E.essai ?? t.es.length - 1, t.es.length - 1) : 0, cv = lienCV(e);
    return avis() + `<div class="tete-c"><button class="btn" data-a="retour">← ${esc((classe() || {}).nom || 'Classe')}</button><h1>${nomC(e)}</h1><span class="code-e">${esc(e.code)}</span><button class="btn" data-a="nom">Corriger le nom</button><button class="btn" data-a="chclasse">Changer de classe</button><button class="btn" data-a="etiq1">🖨 Étiquette</button><button class="btn" data-a="ncode">Nouveau code</button><button class="btn danger" data-a="supeleve">Supprimer l’élève</button></div>
      <div class="fiche"><section class="carte"><h2>Objectif passeport</h2>${p && (p.debut || p.visas || t) ? `<ul class="mods">${p.M.map(m => `<li><span>${m.t}</span>${m.ok ? `<span class="et" aria-label="${m.et} étoile${pl(m.et)} sur 3">${'★'.repeat(m.et)}${'☆'.repeat(3 - m.et)}</span>` : m.encours ? pst('En cours', 'b') : RIEN}</li>`).join('')}<li><span>Contrôle blanc</span>${p.note ? pst(`${p.note.p} / ${p.note.n}`, p.note.ok ? 'v' : 'o') : RIEN}</li><li><span>Test officiel</span>${t || p.encours ? etatTest(p) : RIEN}</li></ul>${p.rev ? `<p class="muet" style="margin-top:.6rem">${p.rev} sujet${pl(p.rev)} à revoir.</p>` : ''}${p.le ? `<p class="muet" style="margin-top:.6rem">Dernier enregistrement : ${p.le.toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>` : ''}` : '<p class="muet">Pas encore commencé avec son code.</p>'}</section>
      <section class="carte"><h2>CV et lettre de motivation</h2><ul class="mods"><li><span>Pour son personnage</span>${etat1(e) || RIEN}</li><li><span>Son propre CV</span>${etat2(e) || RIEN}</li><li><span>Exposé d’orientation</span>${e.oral ? pst('Commencé', 'b') : RIEN}</li></ul><div class="ligne-a"><a class="btn fort" href="${cv}">Voir son CV et sa lettre</a>${e.oral ? `<a class="btn" href="mission-oral.html?voir=${encodeURIComponent(e.code)}${EMU}" target="_blank" rel="noopener">Voir son oral</a>` : ''}</div></section>
      <section class="carte large"><h2>Devoirs maison</h2>${devoirs(e).length ? `<ul class="mods">${devoirs(e).map(x => `<li><span>${esc(x.d.nom)} de ${esc(x.d.niveau)}${x.rendu ? ` <small class="muet">rendu le ${jourC(x.rendu)}</small>` : ''}</span><span class="ciel">${pst(...x.pst)}${lienDM(e, x) ? `<a class="btn" href="${lienDM(e, x)}">${x.bonus ? 'Voir les bonus' : 'Ouvrir sa copie'}</a>` : ''}</span></li>`).join('')}</ul>` : '<p class="muet">Pas encore commencé avec son code.</p>'}</section>
      <section class="carte large"><h2>Pause Maths</h2>${q ? `<p><b>★ ${q.n} étoile${pl(q.n)} sur ${q.max}</b>, ciel de ${q.niveau}.</p><ul class="mods" style="margin-top:.6rem">${q.B.map(b => `<li><span>${esc(b.t)}</span><span class="ciel"><progress max="${b.max || 1}" value="${b.n}" aria-hidden="true"></progress><b>${b.n} / ${b.max}</b></span></li>`).join('')}</ul>${q.le ? `<p class="muet" style="margin-top:.6rem">Dernier enregistrement : ${q.le.toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>` : ''}` : '<p class="muet">Pas encore commencée avec son code.</p>'}</section>
      ${t ? `<section class="carte large"><div class="outils"><h2 style="margin:0 auto 0 0">Sa copie du test officiel</h2>${t.es.length > 1 ? `<div class="essais" style="margin:0" role="group" aria-label="Essai affiché">${t.es.map((x, i) => `<button class="btn" data-i="${i}" aria-pressed="${i === k}">Essai ${i + 1} : ${K.note(t, x)} / ${t.q}</button>`).join('')}</div>` : ''}<button class="btn fort" data-a="copie">🖨 Imprimer</button></div><p class="muet" style="margin-bottom:.8rem">Durée : ${t.es[k].m} min. ${t.es[k].s ? `<span class="alerte">Page quittée ${t.es[k].s} fois.</span>` : 'Page jamais quittée.'}</p>${K.feuille(t, t.es[k], k)}</section>` : ''}</div>`;
  }
  function vueTests() {
    const c = classe(), L = copies(), ok = L.filter(K.admis), P = E.L.map(passeport), prets = P.filter(p => p && !p.test && p.note && p.note.ok).length; if (!c) return vueEleves();
    return avis() + barreC() + `<div class="tete-c"><h1>Tests EDUCFI, ${esc(c.nom)}</h1><button class="btn fort" data-a="tests" ${L.length ? '' : 'disabled'}>🖨 Imprimer les tests (${L.length})</button><button class="btn" data-a="admis" ${ok.length ? '' : 'disabled'}>🖨 Liste de ceux qui ont réussi (${ok.length})</button><button class="btn" data-a="tableur" ${L.length ? '' : 'disabled'}>Copier pour un tableur</button></div>
      <div class="chiffres"><div class="chiffre"><b>${ok.length} / ${E.L.length}</b><span>test réussi</span></div><div class="chiffre"><b>${L.length - ok.length}</b><span>à rattraper</span></div><div class="chiffre"><b>${prets}</b><span>prêt${pl(prets)} à passer le test</span></div><div class="chiffre"><b>${P.filter(p => p && p.visas === 6).length}</b><span>avec les six visas</span></div></div>${codesJ()}${L.length ? K.parQuestion(L) : '<section class="carte"><h2>Aucun test passé pour l’instant</h2><p>Dès qu’un élève entré avec son code termine le test, sa copie apparaît ici. Rien à importer.</p></section>'}
      <p class="muet" style="margin-top:1rem">Les copies reçues par mail (élèves sans code) sont dans l’<a href="passeport-prof.html">ancienne page des résultats</a>.</p>`;
  }
  const vueDonnees = () => avis() + `<section class="carte"><h2>La liste des noms</h2><p>Elle est gardée sur cet ordinateur seulement : ${NOMS.nombre()} nom${pl(NOMS.nombre())}. En ligne, il n’y a que les codes et les travaux. La sauvegarde contient <b>toutes vos classes</b> dans un seul fichier.</p><p style="margin-top:.5rem">${NOMS.dateSauve() ? `Dernière sauvegarde : ${new Date(NOMS.dateSauve()).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}.` : 'Aucune sauvegarde pour l’instant.'} Si vous changez d’ordinateur, ou si vous videz votre navigateur, ouvrez ce fichier ici : les noms reviennent.</p>${SECOURS.carteAuto()}<div class="ligne-a">${SECOURS.boutonsAuto()}<button class="btn" data-a="sauver" ${NOMS.nombre() ? '' : 'disabled'}>Télécharger la sauvegarde</button><button class="btn" data-a="ouvrir">Ouvrir une sauvegarde</button></div></section>
    ${SECOURS.carteCorbeille()}
    <section class="carte"><h2>Nouvelle année scolaire</h2><p>À la rentrée, donnez vos nouvelles listes de classe. Les élèves déjà connus passent dans leur nouvelle classe et <b>gardent leur code</b>. Les nouveaux en reçoivent un. Ceux qui ne sont plus dans vos listes vont dans la corbeille.</p><p style="margin-top:.5rem">Vous n’avez rien à effacer en juin.</p><div class="ligne-a"><button class="btn fort" data-a="annee">Nouvelle année scolaire</button></div></section>
    <section class="carte"><h2>Tout effacer</h2><p>Met dans la corbeille toutes les classes, tous les codes et tous les travaux en ligne, avec la liste des noms. À la rentrée suivante, aucun élève ne serait reconnu. Les copies reçues par mail ne sont pas concernées.</p><div class="ligne-a"><button class="btn danger" data-a="toutefface">Tout effacer…</button></div></section>`;
  /* ── Les autres pages, dans l'espace ──
     Une page par rubrique, gardée ouverte quand on passe à une autre : on la retrouve comme on l'avait laissée. */
  const CADRES = { 'dm-prof.html': 'devoirs', 'temoignages-prof.html': 'temoignages', 'mission-cv-prof.html': 'cv', 'passeport-prof.html': 'parmail', 'etiquettes-prof.html': 'etiquettes', 'tests-prof.html': 'fabrique', 'correction-prof.html': 'correction', 'annee-prof.html': 'annee', 'appreciations-prof.html': 'appreciations', 'quiz-prof.html': 'quiz', 'jeux-prof.html': 'jeux' }, RUBRIQUE = { cv: 'eleves', parmail: 'tests' }, cadres = {};
  const pageDe = v => Object.keys(CADRES).find(k => CADRES[k] === v), sure = u => /^(?:(dm|temoignages|mission-cv|passeport|etiquettes|tests|correction|annee|appreciations|quiz|jeux)-prof)\.html(\?[\w=&%.-]*)?$/.test(u);
  function poserCadre(v, url, ancre = '') {
    const c = cadres[v], entier = url + ancre; if (c && c.url === entier) return;
    if (!c) { const f = document.createElement('iframe'); f.title = v === 'devoirs' ? 'Devoirs maison' : v === 'temoignages' ? 'Témoignages' : v === 'etiquettes' ? 'Étiquettes de révision' : v === 'quiz' ? 'Quiz en direct' : v === 'jeux' ? 'Jeux à imprimer' : v === 'appreciations' ? 'Appréciation générale' : v === 'annee' ? 'Ma progression' : v === 'fabrique' ? 'Créer un test' : v === 'correction' ? 'Corriger un test' : v === 'cv' ? 'CV et lettre' : 'Copies reçues par mail'; f.src = entier; $('#cadres').append(f); cadres[v] = { f, url: entier }; return; }
    c.url = entier; const q = new URLSearchParams(url.split('?')[1] || ''), w = c.f.contentWindow;
    if (v === 'devoirs' && !ancre && w.__prof && w.__prof.devoir() === q.get('dm') && q.get('eleve')) return w.__prof.ouvrirEleve(q.get('eleve'));
    w.location.replace(entier);
  }
  function fermerCadres() { Object.keys(cadres).forEach(k => { cadres[k].f.remove(); delete cadres[k]; }); surListes = []; document.body.classList.remove('cadre-ouvert'); }
  const haut = () => document.documentElement.style.setProperty('--haut', $('.barre').offsetHeight + 'px'); if (window.ResizeObserver) new ResizeObserver(haut).observe($('.barre')); haut();
  /* Le bouton « Précédent » du navigateur ou du téléphone revient à l'écran d'avant, sans quitter l'espace. */
  let defile = 0; const etatIci = () => ({ v: E.vue, e: E.e, c: E.cl, p: pageDe(E.vue) ? E.page : null });
  function aller(ch) { if (!pageDe(E.vue)) defile = scrollY; Object.assign(E, { e: null, essai: null, menu: false }, ch); history.pushState(etatIci(), ''); rendre(); if (!pageDe(E.vue)) scrollTo(0, 0); }
  addEventListener('popstate', ev => { const s = ev.state; if (!s || !E.C) return; if (s.c && s.c !== E.cl && E.C.some(c => c.id === s.c)) ouvrirClasse(s.c); Object.assign(E, { vue: s.v, e: s.e, essai: null, page: s.p || E.page }); rendre(); if (!pageDe(E.vue)) scrollTo(0, defile); });
  function ouvrirPage(url, ancre) { const v = CADRES[url.split('?')[0]], cl = v === 'cv' && new URLSearchParams(url.split('?')[1]).get('classe'); if (cl && cl !== E.cl && E.C.some(c => c.id === cl)) ouvrirClasse(cl); if (v === 'devoirs' && /[?&](?:eleve|dm)=/.test(url) && cadres[v]) cadres[v].url = ''; poserCadre(v, url, ancre); aller({ vue: v, page: url, e: v === 'cv' ? new URLSearchParams(url.split('?')[1]).get('eleve') : E.e }); }
  function suivre(u) {
    u = String(u || ''); if (sure(u)) { ouvrirPage(u); return true; } if (!/^espace-prof\.html(\?|$)/.test(u)) return false;
    const q = new URLSearchParams(u.split('?')[1] || ''), c = q.get('classe'), e = q.get('eleve'); if (q.get('revenir')) { aller({ vue: RUBRIQUE[E.vue] || 'eleves', e: E.vue === 'cv' ? E.e : null }); return true; }
    if (c && c !== E.cl && E.C.some(x => x.id === c)) ouvrirClasse(c); aller({ vue: 'eleves', e }); return true;
  }
  /* Étiquettes de révision : la page intégrée reçoit les classes et les noms, déjà lus ici, et les suit. Rien n'est envoyé en ligne. */
  let surListes = []; const listes = () => { for (const recevoir of surListes) try { recevoir(E.C && E.tous ? E.C.map(c => ({ id: c.id, nom: c.nom, eleves: tri(E.tous.filter(e => e.classe === c.id)).map(e => ({ id: e.code, nom: e.connu || e.enLigne ? e.nom || '' : '', prenom: e.connu || e.enLigne ? e.prenom || '' : '' })) })) : null, E.cl); } catch (e) { console.warn(e); } };
  window.__espace = { listes: f => { surListes.push(f); listes(); }, suivre, connecte: () => profOk, revenir: p => ({ 'mission-cv-prof.html': 'Retour à l’élève', 'passeport-prof.html': 'Tests EDUCFI' })[p] || '' };
  /* « Orientation » : témoignages et rendez-vous Psy-EN, peu utilisés, dans un seul onglet à dérouler */
  /* « Outils » : ce qui prépare la classe, sur le même modèle */
  const MENUS = $$('.groupe').map(b => { const m = $('#' + b.getAttribute('aria-controls')); return { b, m, vues: [...m.querySelectorAll('[data-vue]')].map(x => x.dataset.vue) }; }), groupeDe = v => MENUS.find(g => g.vues.includes(v));
  const fermerSous = () => MENUS.forEach(g => { g.m.hidden = true; g.b.setAttribute('aria-expanded', 'false'); });
  for (const { b: groupe, m: sous } of MENUS) groupe.onclick = () => { const ferme = sous.hidden; fermerSous(); if (!ferme) return; sous.hidden = false; groupe.setAttribute('aria-expanded', 'true'); const r = groupe.getBoundingClientRect(); sous.style.top = r.bottom + 6 + 'px'; sous.style.left = Math.max(8, Math.min(r.left, innerWidth - sous.offsetWidth - 8)) + 'px'; $('button', sous).focus(); };
  document.addEventListener('click', e => { if (!e.target.closest('.groupe')) fermerSous(); });
  addEventListener('blur', fermerSous); addEventListener('resize', fermerSous);
  document.addEventListener('keydown', e => { const g = MENUS.find(x => !x.m.hidden); if (!g) return; const sous = g.m; if (e.key === 'Escape') { fermerSous(); g.b.focus(); } if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const B = [...sous.querySelectorAll('button')], i = B.indexOf(document.activeElement); B[(i + (e.key === 'ArrowDown' ? 1 : B.length - 1)) % B.length].focus(); } });
  let vueVue = '', profOk = false; // profOk : compte reconnu par Firebase ; les pages affichées ici ne redemandent pas le mot de passe (dm-prof-acces.js)
  function rendre() {
    const cadre = pageDe(E.vue); if (E.vue !== vueVue) { vueVue = E.vue; const g = groupeDe(E.vue), o = g ? g.b : $(`.onglet[data-vue=${RUBRIQUE[E.vue] || E.vue}]`); MENUS.forEach(x => x.b.setAttribute('aria-selected', x === g)); if (o) setTimeout(() => { const z = $('#onglets'); z.scrollTo({ left: o.offsetLeft - z.offsetLeft - (z.clientWidth - o.offsetWidth) / 2 }); }); } /* téléphone : l'onglet ouvert reste visible */ document.body.classList.toggle('cadre-ouvert', !!cadre && !!E.C);
    if (cadre && E.C) {
      if (!cadres[E.vue] || E.page && CADRES[E.page.split('?')[0]] === E.vue && !cadres[E.vue].url.startsWith(E.page)) poserCadre(E.vue, E.page && CADRES[E.page.split('?')[0]] === E.vue ? E.page : cadre + EMU.replace('&', '?'));
      const f = cadres[E.vue].f; if (!f.classList.contains('vu')) { $$('#cadres .vu').forEach(x => x.classList.remove('vu')); f.classList.add('vu'); f.focus(); } $$('.onglet[data-vue]').forEach(b => b.setAttribute('aria-selected', b.dataset.vue === (RUBRIQUE[E.vue] || E.vue))); return;
    }
    $$('#cadres .vu').forEach(x => x.classList.remove('vu'));
    if (!E.C) return; const f = document.activeElement, ch = f && f.id === 'cherche' ? f.selectionStart : null, u = f && f.dataset && f.dataset.e, e = E.e && E.L.find(x => x.code === E.e); if (E.e && !e && E.pret && E.e !== enChange) E.e = null;
    $$('.onglet[data-vue]').forEach(b => b.setAttribute('aria-selected', b.dataset.vue === E.vue)); $('#vue').innerHTML = E.vue === 'donnees' ? vueDonnees() : E.vue === 'rdv' && E.C.length ? RDV.vue() : E.vue === 'tests' ? vueTests() : e ? vueEleve(e) : vueEleves(); if (u) { const b = $(`[data-e="${u}"]`); if (b) b.focus(); } if (ch !== null) { const b = $('#cherche'); if (b) { b.focus(); b.setSelectionRange(ch, ch); } }
  }

  /* ── Classes et élèves ── */
  /* Où en sont les corrections (dm-prof.js). Refusé tant que les règles Firebase ne sont pas à jour : on s'en passe sans rien dire. */
  function suivreCorrections() { if (!arretK) arretK = FB.ecouterCorrections(o => { E.cor = o; if (E.pret && E.vue === 'eleves') rendre(); }, e => { console.warn(e); arretK = null; }); }
  function suivreTous() { if (!arretT) arretT = FB.ecouterEleves(null, L => { E.tous = L; listes(); if (E.pret && ['rdv', 'eleves'].includes(E.vue)) rendre(); }, e => { console.warn(e); arretT = null; }); }
  function suivreTem() { if (!arretM) arretM = FB.ecouterTemoignages(L => { E.tem = L.filter(t => (t.statut || 'attente') === 'attente').length; if (E.pret && E.vue === 'eleves') rendre(); }, e => { console.warn(e); arretM = null; }); }
  function ouvrirClasse(id) { if (id) { suivreTem(); suivreCorrections(); suivreTous(); RDV.suivre(); } SECOURS.suivre(); E.cl = id; E.L = []; E.pret = false; E.e = null; if (arretE) arretE(); arretE = id ? FB.ecouterEleves(id, L => { E.L = L; E.pret = true; rendre(); }, souci) : null; try { sessionStorage.setItem('mel_prof_classe', id || ''); } catch (e) {} rendre(); }
  /* Un élève par ligne : « NOM Prénom » (Pronote) ou « Prénom Nom » */
  const cap = s => s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (a, b, c) => b + c.toUpperCase());
  function lireNoms(texte) {
    const maj = w => w.length > 1 && w === w.toUpperCase() && /\p{Lu}/u.test(w);
    return texte.split(/\r?\n/).map(l => NOMS.propre(l.replace(/[;,\t]+/g, ' '))).filter(Boolean).map(l => { const m = l.split(' '); if (m.length === 1) return { prenom: m[0], nom: '' }; if (maj(m[0]) && !maj(m[m.length - 1])) { let k = 1; while (k < m.length - 1 && maj(m[k])) k++; return { nom: cap(m.slice(0, k).join(' ')), prenom: m.slice(k).join(' ') }; } return { prenom: m[0], nom: cap(m.slice(1).join(' ')) }; });
  }
  /* Les listes déjà données dans l'espace des devoirs maison (même navigateur) : inutile de les recoller */
  const listesDM = () => new Promise(ok => { try { const r = indexedDB.open('mel_dm_prof'); r.onupgradeneeded = () => r.transaction.abort(); r.onerror = () => ok({}); r.onsuccess = () => { const d = r.result; try { const q = d.transaction('reglages').objectStore('reglages').get('g:listes'); q.onsuccess = () => { ok(q.result && typeof q.result === 'object' ? q.result : {}); d.close(); }; q.onerror = () => { ok({}); d.close(); }; } catch (e) { d.close(); ok({}); } }; } catch (e) { ok({}); } });
  /* ── Fichier CSV : une ou plusieurs classes d'un coup ── */
  let versCSV = null; const choisirCSV = f => { versCSV = f; $('#csv').click(); };
  $('#csv').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f && versCSV) versCSV(f); };
  const enTexte = L => L.map(e => `${e.nom.toUpperCase()} ${e.prenom}`.trim()).join('\n');
  async function lireFichier(f) { // → { '4e B': [{ nom, prenom }], '': [élèves sans classe] }
    const G = {}, vus = new Set(); for (const r of LISTES_CSV.lignes(await LISTES_CSV.lire(f))) { const el = r.entier == null ? { nom: cap(NOMS.propre(r.n)), prenom: NOMS.propre(r.p) } : lireNoms(r.entier)[0]; if (!el || !(el.nom || el.prenom)) continue; const c = r.classe ? K.classe(r.classe) : '', k = c + '|' + nomT(el).toLowerCase(); if (vus.has(k)) continue; vus.add(k); (G[c] = G[c] || []).push(el); }
    if (!vus.size) throw new Error(LISTES_CSV.VIDE(f.name)); return G;
  }
  const elevesDe = id => new Promise((ok, ko) => { let stop = null, fait = false; const fin = () => { fait = true; if (stop) stop(); }; stop = FB.ecouterEleves(id, L => { fin(); ok(L); }, e => { fin(); ko(e); }); if (fait) stop(); });
  const fini = (n, d, k) => boite(`<h2>${n ? `${n} code${pl(n)} créé${pl(n)}` : 'Rien à ajouter'}${n && k > 1 ? `, dans ${k} classes` : ''}</h2>${d ? `<p>${d} élève${pl(d)} déjà dans ${k > 1 ? 'ces classes' : 'la classe'} : rien n’a changé pour ${d > 1 ? 'eux' : 'cet élève'}.</p>` : ''}${n && !SECOURS.actif() ? `<p><b>Téléchargez maintenant votre sauvegarde.</b> Elle contient toutes vos classes. La liste « code et nom » n’existe que sur cet ordinateur : ce fichier est votre seule copie. Gardez-le ailleurs, par exemple sur une clé USB.</p>` : ''}${n && SECOURS.actif() ? '<p>✓ Les noms sont enregistrés par la sauvegarde automatique.</p>' : ''}<div class="fin-b"><button type="button" class="btn" data-non>${n && !SECOURS.actif() ? 'Plus tard' : 'Fermer'}</button>${n && !SECOURS.actif() ? '<button type="button" class="btn fort" id="oui">Télécharger la sauvegarde</button>' : ''}</div>`, b => { const o = $('#oui', b); if (o) { o.onclick = () => { b.close(); sauvegarder().catch(souci); }; o.focus(); } });
  function choisirClasses(G, nomF, D) {
    const cle = c => K.classe(c), noms = Object.keys(G).filter(Boolean).sort((a, b) => a.localeCompare(b, 'fr', { numeric: true })), la = n => E.C.find(c => cle(c.nom) === n), miennes = noms.filter(n => la(n) || Object.keys(D || {}).some(x => cle(x) === n)), sans = (G[''] || []).length;
    boite(`<form><h2>${noms.length ? `${noms.length} classe${pl(noms.length)} dans ce fichier` : `${sans} élève${pl(sans)} dans ce fichier`}</h2><p class="muet">${esc(nomF)}</p>${noms.length ? `<p>Cochez les classes à ajouter${miennes.length && miennes.length < noms.length ? ' (les vôtres sont déjà cochées)' : ''}.</p><div class="lues">${noms.map(n => `<label><input type="checkbox" value="${esc(n)}" ${!miennes.length || miennes.includes(n) ? 'checked' : ''}><b>${esc(n)}</b><span>${G[n].length} élève${pl(G[n].length)}</span><small>${la(n) ? 'existe déjà : seuls les nouveaux élèves seront ajoutés' : 'nouvelle classe'}</small></label>`).join('')}</div>${sans ? `<p class="muet">${sans} élève${pl(sans)} sans classe dans le fichier : non repris.</p>` : ''}` : '<p>Le fichier n’indique pas la classe.</p><label class="champ">Nom de la classe<input id="nc" maxlength="30" placeholder="4e B" autocomplete="off"></label>'}${FIN('Créer les codes')}</form>`, b => {
      $('form', b).onsubmit = agir(async () => {
        const T = noms.length ? $$('.lues input:checked', b).map(x => [x.value, G[x.value]]) : [[NOMS.propre($('#nc', b).value, 30), G['']]]; if (!T.length) throw new Error('Cochez au moins une classe.'); if (!T[0][0]) throw new Error('Écrivez le nom de la classe.');
        const gros = T.find(([, L]) => L.length > 60); if (gros) throw new Error(`${gros[0]} : ${gros[1].length} élèves, c’est plus que le maximum de 60. Ce fichier contient-il plusieurs classes ?`);
        let n = 0, d = 0, der = null; for (const [nom, L] of T) { const c = la(cle(nom)) || await FB.creerClasse(nom), ici = await elevesDe(c.id), deja = new Set(ici.map(e => nomT(e).toLowerCase())), N = L.filter(e => !deja.has(nomT(e).toLowerCase())); if (N.length) await FB.ajouterEleves(c.id, N, PERSOS, ici.map(e => e.tirage || [])); n += N.length; d += L.length - N.length; der = der || c.id; }
        E.vue = 'eleves'; ouvrirClasse(der); fini(n, d, T.length);
      });
    });
  }
  const etiquettes = L => imprimer(`<div class="etiq">${L.map(e => `<div><small>Ton code pour mathenlarge.fr · ${esc(e.classe)}</small><b>${esc(e.prenom)} ${esc(e.nom)}</b><strong>${esc(e.code)}</strong><small>Le même pour toutes les activités : Devoirs maison, Pause Maths, Objectif passeport, Mission CV… Ne le donne à personne.</small></div>`).join('')}</div>`);
  const A = {
    annee: () => ANNEE.ouvrir(),
    csv: () => choisirCSV(async f => { try { choisirClasses(await lireFichier(f), f.name, await listesDM()); } catch (e) { boite(`<h2>Fichier non reconnu</h2><p>${esc(e.message)}</p><div class="fin-b"><button type="button" class="btn" data-non>Fermer</button></div>`); } }),
    nclasse: () => boite(`<form><h2>Nouvelle classe</h2><label class="champ">Nom de la classe<input id="nc" maxlength="30" placeholder="4e B" autocomplete="off"></label>${FIN('Créer')}</form>`, b => { $('form', b).onsubmit = agir(async () => { const n = NOMS.propre($('#nc', b).value, 30); if (!n) throw new Error('Écrivez le nom de la classe.'); const r = await FB.creerClasse(n); b.close(); E.vue = 'eleves'; ouvrirClasse(r.id); }); }),
    renommer: () => boite(`<form><h2>Renommer la classe</h2><label class="champ">Nom de la classe<input id="nc" maxlength="30" value="${esc(classe().nom)}" autocomplete="off"></label>${FIN('Enregistrer')}</form>`, b => { $('form', b).onsubmit = agir(async () => { const n = NOMS.propre($('#nc', b).value, 30); if (!n) throw new Error('Écrivez le nom de la classe.'); await FB.renommerClasse(E.cl, n); b.close(); }); }),
    supclasse: () => { const c = classe(); boite(`<form><h2>Supprimer « ${esc(c.nom)} » ?</h2><p id="perte">${E.L.length} élève${pl(E.L.length)}.</p><p>La classe, ses codes et tous les travaux en ligne vont dans la corbeille. Vous avez 30 jours pour les restaurer. En attendant, les codes ne marchent plus.</p><label class="champ">Pour confirmer, écrivez le nom de la classe<input id="nc" autocomplete="off"></label>${FIN('Supprimer', 'rouge')}</form>`, b => { $('form', b).onsubmit = agir(async () => { if ($('#nc', b).value.trim() !== c.nom) throw new Error('Ce n’est pas le nom de la classe.'); await SECOURS.maintenant(); const id = await FB.supprimerClasse(c.id, SECOURS.avance('Suppression')); b.close(); SECOURS.jete(`${c.nom} est`, id); }); bilan(b, E.L); }); },
    ajouter: async () => {
      const D = await listesDM(), c = classe(), id = E.cl, cle = t => K.classe(t), noms = Object.keys(D).filter(x => Array.isArray(D[x]) && D[x].length).sort((a, b) => (cle(b) === cle(c.nom)) - (cle(a) === cle(c.nom)) || a.localeCompare(b, 'fr'));
      boite(`<form><h2>Ajouter des élèves en ${esc(c.nom)}</h2><p>Un élève par ligne : « NOM Prénom », comme dans Pronote, ou « Prénom Nom ». Les noms restent sur cet ordinateur.</p>${noms.length ? `<p>Reprendre une liste des devoirs maison : ${noms.map(x => `<button type="button" class="btn" data-l="${esc(x)}">${esc(x)} (${D[x].length})</button>`).join(' ')}</p>` : ''}<p><button type="button" class="btn" id="b-csv">📄 Importer un fichier CSV</button> <span class="muet">ou collez la liste ci-dessous.</span></p><label class="champ">Élèves<textarea id="noms" placeholder="DUPONT Hugo&#10;Léa Martin"></textarea></label><p class="muet" id="apercu"></p>${FIN('Créer les codes')}</form>`, b => {
        const z = $('#noms', b), voir = () => { const L = lireNoms(z.value); $('#apercu', b).textContent = L.length ? `${L.length} élève${pl(L.length)} : ${L.slice(0, 4).map(e => `${e.prenom} ${e.nom}`.trim()).join(', ')}${L.length > 4 ? '…' : ''}` : ''; }; z.oninput = voir;
        $$('[data-l]', b).forEach(x => x.onclick = () => { z.value = D[x.dataset.l].map(e => `${String(e.n || '').toUpperCase()} ${e.p || ''}`.trim()).join('\n'); voir(); });
        $('#b-csv', b).onclick = () => choisirCSV(async f => {
          const d = $('.dit', b); d.textContent = ''; try { const G = await lireFichier(f), L = Object.keys(G), k = L.includes(cle(c.nom)) ? cle(c.nom) : L.length === 1 ? L[0] : null; if (k === null) return choisirClasses(G, f.name, D); z.value = enTexte(G[k]); voir(); } catch (e) { d.textContent = e.message; }
        });
        $('form', b).onsubmit = agir(async () => {
          const deja = new Set(E.L.map(e => nomT(e).toLowerCase())), T = lireNoms(z.value), L = T.filter(e => !deja.has(nomT(e).toLowerCase())); if (!T.length) throw new Error('Collez au moins un nom.'); if (!L.length) throw new Error('Ces élèves sont déjà dans la classe.'); if (L.length > 60) throw new Error('60 élèves au maximum à la fois.');
          await FB.ajouterEleves(id, L, PERSOS, E.L.map(e => e.tirage || [])); fini(L.length, T.length - L.length, 1);
        });
      });
    },
    etiquettes: () => etiquettes(tri(E.L).map(e => ({ ...e, classe: classe().nom }))),
    liste: () => {
      const J = []; for (let i = 0; J.length < 10; i++) { const d = new Date(); d.setDate(d.getDate() + i); if (d.getDay()) J.push(d); }
      imprimer(`<div class="liste-codes"><h1>${esc(classe().nom)} : codes des élèves</h1><p>À garder pour vous. Imprimé le ${new Date().toLocaleDateString('fr-FR')}.</p><ul>${tri(E.L).map(e => `<li><span>${esc(nomT(e))}</span><b>${esc(e.code)}</b></li>`).join('')}</ul><h2>Codes du jour du test officiel (Objectif passeport)</h2><table style="margin-top:2mm"><thead><tr><th>Jour</th><th>20 questions</th><th>10 questions</th></tr></thead><tbody>${J.map(d => `<tr><td>${d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</td><td>${O.code(20, d)}</td><td>${O.code(10, d)}</td></tr>`).join('')}</tbody></table></div>`);
    },
    menu: () => { E.menu = !E.menu; rendre(); const b = $('[data-a=menu]'); if (b) b.focus(); },
    retour: () => aller({}),
    nom: () => { const e = E.L.find(x => x.code === E.e), v = e.connu || e.enLigne; boite(`<form><h2>Corriger le nom</h2><label class="champ">Nom<input id="nn" maxlength="40" value="${v ? esc(e.nom) : ''}" autocomplete="off"></label><p></p><label class="champ">Prénom<input id="np" maxlength="40" value="${v ? esc(e.prenom) : ''}" autocomplete="off"></label>${FIN('Enregistrer')}</form>`, b => { $('form', b).onsubmit = agir(async () => { const n = $('#nn', b).value.trim(), p = $('#np', b).value.trim(); if (!n && !p) throw new Error('Écrivez au moins le prénom.'); await NOMS.poserEleves([{ code: e.code, n, p }]); b.close(); }); }); },
    chclasse: () => {
      const e = E.L.find(x => x.code === E.e), ici = classe(), D = E.C.filter(c => c.id !== E.cl);
      if (!D.length) return boite('<h2>Changer de classe</h2><p>Vous n’avez qu’une classe. Créez d’abord l’autre : « Gérer la classe », puis « Nouvelle classe ».</p><div class="fin-b"><button type="button" class="btn" data-non>Fermer</button></div>');
      boite(`<form><h2>Changer de classe</h2><p><b>${esc(nomT(e))}</b> est en ${esc(ici.nom)}. Son code et tout son travail restent les mêmes : rien à faire pour l’élève.</p><fieldset class="choix-c"><legend>Nouvelle classe</legend>${D.map(c => `<label><input type="radio" name="vers" value="${esc(c.id)}"><b>${esc(c.nom)}</b></label>`).join('')}</fieldset>${FIN('Changer de classe')}</form>`, b => {
        $('form', b).onsubmit = agir(async () => {
          const x = $('input[name=vers]:checked', b), c = x && E.C.find(y => y.id === x.value); if (!c) throw new Error('Choisissez la nouvelle classe.');
          await FB.majEleve(e.code, { classe: c.id }); b.close(); E.e = null; rendre();
          dire(`${nomT(e)} est maintenant en ${c.nom}.`, () => FB.majEleve(e.code, { classe: ici.id }).then(() => dire(`${nomT(e)} est de nouveau en ${ici.nom}.`)).catch(souci));
        });
      });
    },
    etiq1: () => { const e = E.L.find(x => x.code === E.e); etiquettes([{ ...e, classe: classe().nom }]); },
    ncode: () => { const e = E.L.find(x => x.code === E.e); boite(`<form><h2>Donner un nouveau code ?</h2><p>L’ancien code, <span class="code-e">${esc(e.code)}</span>, ne marchera plus. L’élève garde tout son travail.</p>${FIN('Changer le code')}</form>`, b => { $('form', b).onsubmit = agir(async () => { enChange = e.code; try { const nv = await FB.changerCode(e.code); E.e = enChange = nv; rendre(); boite(`<h2>Nouveau code créé</h2><p><b>${esc(nomT(e))}</b> : <span class="code-e">${esc(nv)}</span></p><p>Donnez-le à l’élève. Sur son appareil, il le tape dans Paramètres → Changer d’appareil → « J’ai un nouveau code ».</p><div class="fin-b"><button type="button" class="btn" data-non>Fermer</button><button type="button" class="btn fort" id="oui">🖨 Imprimer son étiquette</button></div>`, z => { $('#oui', z).onclick = () => etiquettes([{ ...e, code: nv, classe: classe().nom }]); }); } catch (x) { enChange = null; throw x; } }); }); },
    supeleve: () => { const e = E.L.find(x => x.code === E.e); boite(`<form><h2>Supprimer cet élève ?</h2><p><b>${esc(nomT(e))}</b>. <span id="perte"></span></p><p>Son code et tout son travail en ligne vont dans la corbeille. Vous avez 30 jours pour les restaurer. En attendant, son code ne marche plus.</p>${FIN('Supprimer', 'rouge')}</form>`, b => { $('form', b).onsubmit = agir(async () => { const id = await FB.supprimerEleve(e.code); b.close(); E.e = null; rendre(); SECOURS.jete(`${nomT(e)} est`, id); }); bilan(b, [e]); }); },
    copie: () => { const t = passeport(E.L.find(x => x.code === E.e)).test, k = Math.min(E.essai ?? t.es.length - 1, t.es.length - 1); imprimer(K.feuille(t, t.es[k], k)); },
    tests: () => imprimer(copies().map(c => K.feuille(c, c.es[c.es.length - 1], c.es.length - 1)).join('')), admis: () => imprimer(K.listeAdmis(copies().filter(K.admis), classe().nom)),
    tableur: async () => { try { await navigator.clipboard.writeText(K.tableur(copies())); dire('Tableau copié : collez-le dans votre tableur.'); } catch (e) { dire('La copie a été refusée par le navigateur.'); } },
    sauver: () => sauvegarder().catch(souci), ouvrir: () => $('#fichier').click(),
    retirer: () => { const N = E.anciens; boite(`<form><h2>Retirer les noms d’Internet</h2><p>1. Les ${N.eleves.length} noms sont copiés sur cet ordinateur.<br>2. Votre sauvegarde se télécharge.<br>3. Les noms sont effacés en ligne, y compris dans les CV et les exposés des élèves.</p><p>Faites-le sur votre ordinateur personnel : c’est là que les noms resteront.</p>${FIN('Continuer')}</form>`, b => { $('form', b).onsubmit = agir(async () => { const X = await FB.nomsEnLigne(); for (const c of X.classes) if (!NOMS.classe(c.id)) await NOMS.poserClasse(c.id, c.nom); await NOMS.poserEleves(X.eleves.filter(e => (e.n || e.p) && !NOMS.eleve(e.code))); await sauvegarder(); await FB.retirerNoms(X); E.anciens = null; b.close(); rendre(); dire('Il n’y a plus aucun nom en ligne.'); }); }); },
    toutefface: () => boite(`<form><h2>Tout effacer ?</h2><p id="perte"></p><p>Toutes les classes, tous les codes et tous les travaux en ligne vont dans la corbeille. Vous avez 30 jours pour tout restaurer. Ensuite, c’est définitif : imprimez d’abord les copies que vous voulez garder.</p><label class="champ">Pour confirmer, écrivez EFFACER<input id="nc" autocomplete="off"></label>${FIN('Tout effacer', 'rouge')}</form>`, b => { $('form', b).onsubmit = agir(async () => { if ($('#nc', b).value.trim() !== 'EFFACER') throw new Error('Écrivez EFFACER en majuscules.'); await SECOURS.maintenant(); const id = await FB.toutEffacer(SECOURS.avance('Suppression')); b.close(); SECOURS.jete('Tout est', id); }); if (E.tous) bilan(b, E.tous); })
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.closest('#boite')) return; const d = b.dataset;
    if (d.vue) { if (d.vue !== E.vue || E.e) aller({ vue: d.vue, page: cadres[d.vue] ? cadres[d.vue].url.split('#')[0] : null }); else if (d.vue === 'devoirs') { const w = cadres.devoirs.f.contentWindow; if (w.__prof) w.__prof.liste(); } } else if (d.c) { E.essai = null; E.menu = false; ouvrirClasse(d.c); } else if (d.e) { E.q = ''; if (d.cl && d.cl !== E.cl) ouvrirClasse(d.cl); aller({ e: d.e }); } else if (d.i) { E.essai = +d.i; rendre(); } else if (A[d.a]) { if (b.closest('.menu-c')) { E.menu = false; rendre(); } A[d.a](); }
  });
  document.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return; const a = e.target.closest('a[href]'); if (a) { if (a.target !== '_blank' && suivre(a.getAttribute('href'))) e.preventDefault(); return; }
    const l = e.target.closest('tr[data-l]'); if (l && !e.target.closest('button,.code-e') && !String(getSelection())) aller({ e: l.dataset.l });
  });
  $('#fichier').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const n = await NOMS.importer(await f.text()); await NOMS.sauvee(NOMS.change()); dire(`${n} nom${pl(n)} retrouvé${pl(n)}.`); } catch (x) { souci(x); } };
  NOMS.suivre(() => rendre());

  const ANNEE = window.ESPACE_ANNEE({ $, $$, esc, FB, K, boite, agir, dire, souci, nomT, lireNoms, lireFichier, etiquettes, SECOURS, PERSOS, tous: () => E.tous, classes: () => E.C || [], ouvrir: id => { E.vue = 'eleves'; if (E.C.some(c => c.id === id)) ouvrirClasse(id); } });

  /* ── Connexion ── */
  function connexion() {
    $('#onglets').hidden = $('#deco').hidden = true; E.C = null; $('#vue').innerHTML = `<section class="carte entree"><h1>Espace professeur</h1><p>Connectez-vous avec votre compte professeur, le même que pour Mission CV.</p><form><label class="champ">Adresse e-mail<input type="email" id="em" autocomplete="username" required></label><label class="champ">Mot de passe<input type="password" id="mp" autocomplete="current-password" required></label><button class="btn fort">Se connecter</button><p class="dit" role="alert"></p></form><button class="lien" type="button" id="oubli">Mot de passe oublié ?</button></section>`;
    const d = $('.entree .dit'), dit = (t, k) => { d.className = 'dit ' + k; d.textContent = t; };
    $('.entree form').onsubmit = async ev => { ev.preventDefault(); const b = $('.entree .fort'); b.disabled = true; dit('Connexion…', ''); try { await FB.profConnexion($('#em').value.trim(), $('#mp').value); } catch (e) { b.disabled = false; const c = e.code || ''; dit(/invalid|wrong|user-not-found|credential/.test(c) ? 'Adresse ou mot de passe incorrect.' : /too-many/.test(c) ? 'Trop d’essais : attendez quelques minutes.' : 'Connexion impossible. Vérifiez Internet, puis réessayez.', 'ko'); } };
    $('#oubli').onclick = async () => { const m = $('#em').value.trim(); if (!m) return dit('Écrivez d’abord votre adresse e-mail.', 'ko'); try { await FB.profReinitMdp(m); dit('Un mail vient de partir pour choisir un nouveau mot de passe.', 'ok'); } catch (e) { dit('L’envoi n’a pas marché.', 'ko'); } };
  }
  const arreter = () => { profOk = false; if (arretC) arretC(); if (arretE) arretE(); if (arretK) arretK(); if (arretT) arretT(); if (arretM) arretM(); arretC = arretE = arretK = arretT = arretM = null; E.tem = 0; E.q = ''; RDV.arreter(); SECOURS.arreter(); E.cor = {}; E.tous = null; };
  const retenir = oui => { try { if (oui) localStorage.setItem('mel_espace_ouvert', '1'); else localStorage.removeItem('mel_espace_ouvert'); } catch (e) {} };
  /* L'accès aux devoirs maison et les corrigés gardés sur cet appareil partent avec la déconnexion (les copies restent) */
  const oublierIci = () => { try { sessionStorage.removeItem('mel_prof_acces'); Object.keys(localStorage).filter(k => k === 'mel_prof_acces' || k.startsWith('mel_corrige:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} };
  $('#deco').onclick = () => { arreter(); fermerCadres(); retenir(false); oublierIci(); FB.profDeconnexion(); };
  FB.surEtatProf(async (u, prof) => {
    arreter(); if (!u) { fermerCadres(); retenir(false); return connexion(); } $('#deco').hidden = false;
    if (!prof) { $('#vue').innerHTML = `<section class="carte entree"><h1>Compte non reconnu</h1><p>Le compte ${esc(u.email)} n’est pas déclaré comme professeur. Dans la console Firebase, collection <b>profs</b>, créez un document qui porte cet identifiant :</p><p style="margin-top:.6rem"><span class="code-e">${esc(u.uid)}</span></p></section>`; return; }
    retenir(true); profOk = true;
    if (!await NOMS.pret) dire('⚠ Ce navigateur refuse d’enregistrer (navigation privée ?). Les noms ne peuvent pas être gardés.');
    $('#onglets').hidden = false; const q = new URLSearchParams(location.search), garde = history.state && history.state.v ? history.state : null; let voulue = garde ? garde.c : q.get('classe'); try { voulue = voulue || sessionStorage.getItem('mel_prof_classe'); } catch (e) {} if (garde) Object.assign(E, { vue: garde.v, e: garde.e, page: garde.p }); else {
      if (q.get('eleve')) E.e = q.get('eleve'); let [p, h = ''] = (q.get('page') || q.get('retour') || '').split('#'); h = h ? '#' + h : /^#(copie|c|j)=/.test(location.hash) ? location.hash : '';
      if (EMU && p && !/emulateur=1/.test(p)) p += (p.includes('?') ? '&' : '?') + 'emulateur=1';
      if (q.get('vue') === 'rdv') E.vue = 'rdv';
      if (sure(p)) { E.vue = CADRES[p.split('?')[0]]; E.page = p; E.ancre = h; }
    }
    arretC = FB.ecouterClasses(C => { E.C = C; listes(); if (!C.some(c => c.id === E.cl)) { const v = E.e; ouvrirClasse(((C.find(c => c.id === voulue) || C[0]) || {}).id || null); if (v) { E.e = v; } } if (E.ancre != null) { const h = E.ancre; delete E.ancre; poserCadre(E.vue, E.page, h); } if (!(history.state && history.state.v)) history.replaceState(etatIci(), '', location.pathname + EMU.replace('&', '?')); rendre(); }, souci);
    FB.nomsEnLigne().then(N => { E.anciens = N; rendre(); }).catch(souci);
  }).catch(e => { console.error(e); $('#vue').innerHTML = '<section class="carte entree"><h1>Connexion impossible</h1><p>Le service en ligne (Firebase) ne répond pas. Vérifiez Internet, puis rechargez la page.</p><p style="margin-top:.6rem">Les copies déjà reçues sur cet appareil restent lisibles : <a href="dm-prof.html?seul=1" target="_top" data-seul>ouvrir les devoirs maison</a>.</p></section>'; });
})();
