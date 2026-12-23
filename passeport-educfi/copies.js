/* Passeport EDUCFI — lire, noter et mettre en page les copies du test officiel.
   Partagé par l'espace professeur (espace-prof.html : copies des élèves qui ont un code) et par la page des copies reçues par mail (passeport-prof.html). */
'use strict';
window.COPIES = (() => {
  const O = window.OFFICIEL, esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const propre = (t, m = 40) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, m);
  /* « 4b », « 4ème B », « 4e-b » → « 4e B », comme dans l'espace des devoirs */
  const classe = t => { const b = propre(t, 12).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim(), m = b.match(/^(\d)\s*(.*)$/); if (!m) return propre(t, 12).toUpperCase() || '?'; const r = m[2] === 'E' ? 'E' : m[2].replace(/^(?:eme|e)\s*/i, '').replace(/\s+/g, ''); return !r ? m[1] + 'e' : /^[A-Za-z0-9]{1,2}$/.test(r) ? `${m[1]}e ${r.toUpperCase()}` : propre(t, 12).toUpperCase(); };
  const date = t => isNaN(Date.parse(t)) ? null : t;
  function verifier(o) {
    if (!o || o.d !== O.ID || (o.q !== 10 && o.q !== 20) || !Array.isArray(o.es) || !o.es.length || !/^\w{4,24}$/.test(o.u || '')) return null;
    const es = o.es.slice(-20).filter(e => e && Array.isArray(e.r)).map(e => ({ t: date(e.t) || new Date().toISOString(), m: Math.max(0, +e.m || 0), s: Math.max(0, +e.s || 0), r: O.version(o.q).map((_, i) => String(e.r[i] ?? '').replace(/\D/g, '').slice(0, 8)) }));
    return es.length ? { d: O.ID, v: 1, u: o.u, t: date(o.t) || new Date().toISOString(), n: propre(o.n) || '(sans nom)', p: propre(o.p), c: classe(o.c), q: o.q, es, ...(o.x ? { x: 1 } : {}) } : null;
  }
  const note = (c, e = c.es[c.es.length - 1]) => O.points(c.q, e.r), admis = c => note(c) >= c.q / 2, nom = c => `${c.n.toUpperCase()} ${c.p}`.trim();
  function feuille(c, e, k, cor = true) {
    const V = O.version(c.q);
    const ins = t => t.replace(/ (?=[?!:;»€%])/g, '\u00a0').replace(/« /g, '«\u00a0');
    return ins(`<article class="copie-e${cor ? ' cor' : ''}"><h1>Passeport d’éducation budgétaire et financière – EDUCFI</h1><div class="tete"><span>Nom, prénom : <b>${esc(nom(c))}</b></span><span>Classe : <b>${esc(c.c)}</b></span><span>Le ${new Date(e.t).toLocaleDateString('fr-FR')}</span><span>Note : <b>${note(c, e)} / ${c.q}</b>${note(c, e) >= c.q / 2 ? ' (réussi)' : ''}</span>${c.es.length > 1 ? `<span>Essai n° ${k + 1}${k ? ` (avant : ${c.es.slice(0, k).map(x => `${note(c, x)}/${c.q}`).join(', ')})` : ''}</span>` : ''}</div><div class="qs">${V.map((q, i) => { const Q = O.Q[q], P = O.cases(e.r[i]); return `<div class="qu"><h3><span>${i + 1}. ${Q.q}</span><i>${O.juste(Q, P) ? 1 : 0}/1</i></h3>${O.consigne(Q) ? `<p class="c">${O.consigne(Q)}</p>` : ''}<ul>${Q.o.map(([t, j], n) => `<li class="${P.includes(n) ? 'x' : ''}${j ? ' j' : ''}">${t}</li>`).join('')}</ul></div>`; }).join('')}</div><p class="bas">Questionnaire officiel à ${c.q} questions, rempli en ligne. 1 point si une ou plusieurs bonnes réponses sont cochées et aucune mauvaise. Réussi à partir de ${c.q / 2} points.${cor ? ' ✓ : bonne réponse.' : ''}</p></article>`);
  }
  const listeAdmis = (L, classe) => `<div class="liste-a"><h1>Passeport EDUCFI : élèves ayant réussi le questionnaire</h1><p>${classe ? `Classe : ${esc(classe)}. ` : ''}${L.length} élève${L.length > 1 ? 's' : ''}, au ${new Date().toLocaleDateString('fr-FR')}. Questionnaire officiel, réussi à partir de la moitié des points.</p><table><thead><tr><th>Nom</th><th>Prénom</th><th>Classe</th><th>Note</th><th>Date</th></tr></thead><tbody>${L.map(c => `<tr><td>${esc(c.n.toUpperCase())}</td><td>${esc(c.p)}</td><td>${esc(c.c)}</td><td>${note(c)} / ${c.q}</td><td>${new Date(c.es[c.es.length - 1].t).toLocaleDateString('fr-FR')}</td></tr>`).join('')}</tbody></table></div>`;
  function parQuestion(L) {
    if (!L.length) return '<section class="carte"><h2>Aucun test reçu pour l’instant</h2></section>';
    const R = O.Q.map((Q, k) => { const T = L.map(c => { const i = O.version(c.q).indexOf(k); return i < 0 ? null : c.es.map(e => O.cases(e.r[i])); }).filter(Boolean).map(x => x[0]); const F = {}; T.forEach(P => P.forEach(j => { if (Q.o[j] && !Q.o[j][1]) F[j] = (F[j] || 0) + 1; })); return { Q, k, t: T.length, ok: T.filter(P => O.juste(Q, P)).length, F }; }).filter(r => r.t).sort((a, b) => a.ok / a.t - b.ok / b.t);
    return `<section class="carte"><h2>Les questions, de la plus ratée à la mieux réussie</h2><p class="muet" style="margin:.3rem 0 1rem">Au premier essai de chaque élève. Utile pour la correction avec la classe.</p><ol class="pq" style="list-style:none">${R.map(r => `<li><div><b>${r.k + 1}. ${r.Q.q}</b>${Object.keys(r.F).length ? `<small>Erreurs : ${Object.entries(r.F).sort((a, b) => b[1] - a[1]).map(([j, n]) => `« ${r.Q.o[j][0]} » (${n})`).join(', ')}</small>` : ''}</div><div class="jauge"><i style="width:${100 * r.ok / r.t}%"></i></div><b>${r.ok} / ${r.t}</b></li>`).join('')}</ol></section>`;
  }
  /* Une apostrophe devant ce qui pourrait être pris pour une formule par le tableur */
  function tableur(L) {
    const s = t => String(t).replace(/^[=+@-]/, "'$&");
    return [['Nom', 'Prénom', 'Classe', 'Note', 'Sur', 'Essais', 'Réussi', 'Date'], ...L.map(c => [c.n.toUpperCase(), c.p, c.c, note(c), c.q, c.es.length, admis(c) ? 'oui' : 'non', new Date(c.es[c.es.length - 1].t).toLocaleDateString('fr-FR')])].map(l => l.map(s).join('\t')).join('\n');
  }
  return { esc, propre, classe, verifier, note, admis, nom, feuille, listeAdmis, parQuestion, tableur };
})();
