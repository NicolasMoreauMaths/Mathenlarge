/* feuille.js — la feuille de calcul que l'élève manipule : sélection, saisie, clic pour insérer une cellule, poignée de recopie.
   Au téléphone, un clavier de formules remplace celui du système. */
import { calculer, saisie, estFormule, estErreur, decaler, afficher, nombre, col, nom, lire, plage, faute, tournerDollar, REFS } from './formules.js';
import { h, ico } from './outils.js';

const TEINTES = 5;
export const tactile = () => matchMedia('(pointer:coarse)').matches || innerWidth < 700;
export const propre = s => s.split(/("[^"]*"?)/).map((m, i) => i % 2 ? m : m.toUpperCase().replace(/\s+/g, '')).join('');
export function colorer(txt) { /* chaque cellule citée prend une couleur, la même dans la formule et dans la feuille */
  const vues = new Map(), bouts = []; if (!estFormule(txt.trim())) return { bouts: [txt], vues };
  let d = 0; txt.split(/("[^"]*"?)/).forEach((m, i) => { if (i % 2) { bouts.push(h('span', { class: 'mot' }, m)); return; } d = 0; for (const r of m.matchAll(REFS)) { const n = r[0].replace(/\$/g, '').toUpperCase(); if (!vues.has(n)) vues.set(n, vues.size % TEINTES); bouts.push(m.slice(d, r.index), h('span', { class: 't' + vues.get(n) }, r[0])); d = r.index + r[0].length; } bouts.push(m.slice(d)); });
  return { bouts, vues };
}

export function creerFeuille(A) { /* A : { change(liste, cause), selection(a, b), refus(ref), edition(oui), son(nom) } */
  let S = null, cellules = {}, val = () => '', sel = null, edite = null, pointe = null, libres = new Set(), cachees = new Set(), marques = {}, passe = [], tds = {}, presse = null, vieux = {}, modeZone = false, clic = false, tirage = 1, copieRef = null, gele = false, colle = 0, modeTete = false, formules = false, trace = null;
  const nomC = h('output', { class: 'nomc', 'aria-label': 'Cellule choisie' }), champ = h('input', { class: 'fx', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Barre de formule' }), fond = h('div', { class: 'fxfond', 'aria-hidden': 'true' }), efface = h('button', { class: 'petit', 'aria-label': 'Annuler', title: 'Annuler', onclick: () => annuler() }, ico('annule')), valide = h('button', { class: 'petit ok', 'aria-label': 'Valider la cellule', title: 'Valider', onclick: () => valider() }, ico('ok'));
  const barre = h('div', { class: 'barrefx' }, nomC, h('span', { class: 'signefx', 'aria-hidden': 'true' }, 'fx'), h('div', { class: 'boitefx' }, fond, champ), valide, efface);
  const table = h('table', { class: 'grille', role: 'grid' }), cadre = h('div', { class: 'cadre', tabindex: '0', 'aria-label': 'Feuille de calcul' }, table), poignee = h('i', { class: 'poignee', 'aria-label': 'Poignée de recopie' });
  if (matchMedia('(pointer:coarse)').matches) champ.setAttribute('inputmode', 'none');
  const el = h('section', { class: 'feuille' }, barre, cadre);

  const fmtDe = r => { if (!S) return; const p = lire(r); return S.fmt && (S.fmt[r] ?? (p.l > (S.titres ?? 1) ? S.fmt[col(p.c)] : undefined) ?? Object.entries(S.fmt).find(([z]) => z.includes(':') && plage(z).includes(r))?.[1]); };
  function charger(spec, contenu, apercu) {
    S = spec; cellules = { ...contenu }; passe = []; sel = null; edite = null; pointe = null; marques = {}; vieux = {}; copieRef = null; trace = null; S._ap = apercu; batir(); cadre.scrollTo(0, 0); montrer();
  }
  function batir() {
    const apercu = S._ap; tds = {}; vieux = {};
    const nl = S.lignes, nc = S.cols, v = calculer(apercu || cellules), larg = []; const tel = innerWidth < 700, m2 = document.createElement('canvas').getContext('2d'), base = tel ? 15.04 : 16.32, L = (t, gras) => { m2.font = `${gras ? 800 : 600} ${base}px Nunito,sans-serif`; return m2.measureText(t).width; };
    for (let c = 1; c <= nc; c++) { let m = 0; for (let l = 1; l <= Math.min(nl, 60); l++) { const t = afficher(v(nom(c, l)), fmtDe(nom(c, l))); if (l <= (S.titres ?? 1)) { const w = L(t, 1); m = Math.max(m, t.length > 12 && / /.test(t) ? Math.max(w * .56, ...t.split(' ').map(x => L(x, 1))) : w); } else m = Math.max(m, L(t)); } larg.push(Math.min(tel ? 150 : 230, Math.max(tel ? 46 : 62, S.larg && S.larg[col(c)] ? S.larg[col(c)] * base * .55 : m) + (tel ? 15 : 24))); }
    /* une petite feuille grandit pour remplir la place */
    const dispo = cadre.clientWidth - 48, haut = cadre.clientHeight - 40, somme = larg.reduce((a, b) => a + b, 0), hl = tel ? 31 : 34; let ech = Math.max(1, Math.min(tel ? 1.25 : 1.5, dispo / somme, Math.max(1, haut / (nl * hl + 12)))); table.style.fontSize = ech + 'em'; table.style.setProperty('--ligne', Math.round(hl * ech) + 'px');
    const aise = Math.max(.86, Math.min(1.35, dispo / (somme * ech))); for (let i = 0; i < larg.length; i++) larg[i] = Math.round(aise < 1 ? Math.max(larg[i] * ech * aise, (larg[i] - (tel ? 15 : 24)) * ech + (tel ? 14 : 21)) : larg[i] * ech * aise);
    colle = nc > 3 && larg.reduce((a, b) => a + b, 0) > dispo + 12 && larg[0] < dispo * .45 ? larg[0] : 0; table.classList.toggle('colle', !!colle); table.style.setProperty('--l1', (tel ? 28 : 38) + 'px');
    const total = larg.reduce((a, b) => a + b, 0);
    table.replaceChildren(h('colgroup', null, h('col', { style: `width:${tel ? 28 : 38}px` }), larg.map(w => h('col', { style: `width:${w}px` }))), h('thead', null, h('tr', null, h('th', { class: 'coin' }), larg.map((_, i) => h('th', { scope: 'col', 'data-c': i + 1 }, S.sansTetes ? '?' : col(i + 1))))),
      h('tbody', null, Array.from({ length: nl }, (_, i) => h('tr', null, h('th', { scope: 'row', 'data-l': i + 1 }, S.sansTetes ? '?' : i + 1), larg.map((_, j) => tds[nom(j + 1, i + 1)] = h('td', { 'data-r': nom(j + 1, i + 1), class: i < (S.titres ?? 1) ? 'titre' : '', role: 'gridcell' }, h('span')))))));
    table.style.width = total + (tel ? 28 : 38) + 'px'; recalculer(true);
    /* des cellules vides autour, pour remplir l'écran */
    const larT = total + (tel ? 28 : 38), rx = cadre.clientWidth - larT, hc = Math.round(hl * ech), th = table.tHead.offsetHeight; let nx = rx > 46 ? Math.max(1, Math.round(rx / 95)) : 0; const ny = Math.max(0, Math.floor((cadre.clientHeight - table.offsetHeight - 1) / hc));
    if (nx) { const cg = table.querySelector('colgroup'), lx = Math.floor(rx / nx); for (let i = 0; i < nx; i++) { cg.append(h('col', { style: `width:${lx}px` })); table.tHead.rows[0].append(h('th', { class: 'hors', 'aria-hidden': 'true' }, col(nc + i + 1))); for (const tr of table.tBodies[0].rows) tr.append(h('td', { class: 'hors', 'aria-hidden': 'true' })); } table.style.width = larT + nx * lx + 'px'; }
    for (let i = 0; i < ny; i++) table.tBodies[0].append(h('tr', { 'aria-hidden': 'true' }, h('th', { class: 'hors' }, nl + i + 1), Array.from({ length: nc + nx }, () => h('td', { class: 'hors' }))));
  }
  function recalculer(calme) {
    val = calculer(cellules, tirage); const change = [];
    for (const [r, td] of Object.entries(tds)) {
      if (edite === r) continue; const v = cachees.has(r) && !cachees.vu ? cellules[r] === undefined ? '' : val(r) : val(r), t = formules && estFormule(cellules[r]) ? cellules[r] : afficher(v, fmtDe(r)), s = td.firstChild;
      if (s.textContent !== t) { s.textContent = t; if (!calme && vieux[r] !== undefined) { change.push(r); td.classList.remove('bouge'); void td.offsetWidth; td.classList.add('bouge'); } }
      vieux[r] = t; td.classList.toggle('nb', typeof v === 'number' && !(formules && estFormule(cellules[r]))); td.classList.toggle('err', estErreur(v)); td.classList.toggle('large', t.length > 14 && !td.classList.contains('titre'));
    }
    return change;
  }
  /* ── Affichage de la sélection ── */
  function montrer() {
    const b = sel ? plage(nom(Math.min(sel.a.c, sel.b.c), Math.min(sel.a.l, sel.b.l)) + ':' + nom(Math.max(sel.a.c, sel.b.c), Math.max(sel.a.l, sel.b.l))) : [], ici = sel ? nom(sel.a.c, sel.a.l) : null, B = new Set(b);
    const raw = edite ? champ.value : ici ? brut(ici) : '', { bouts, vues } = colorer(raw), T = {}; for (const [z, t] of vues) try { plage(z).slice(0, 300).forEach(r => { T[r] = t; }); } catch (e) { /* formule en cours de frappe */ }
    /* le chemin de la lettre et du numéro jusqu'à la case */
    const pt = trace ? lire(trace) : S && S.croix && sel && b.length === 1 && !edite ? sel.a : null;
    for (const [r, td] of Object.entries(tds)) {
      const m = marques[r], q = pt && lire(r); td.className = [td.classList.contains('titre') && 'titre', td.classList.contains('nb') && 'nb', td.classList.contains('err') && 'err', td.classList.contains('large') && 'large', td.classList.contains('bouge') && 'bouge', B.has(r) && 'dans', r === (edite || ici) && 'ici', r === edite && 'edite', T[r] !== undefined && 'vise t' + T[r], libres.has(r) && 'libre', pt && ((q.c === pt.c && q.l < pt.l) || (q.l === pt.l && q.c < pt.c)) && 'chemin', m && 'm-' + m, td.classList.contains('bande') && 'bande'].filter(Boolean).join(' ');
    }
    nomC.textContent = b.length > 1 ? b[0] + ':' + b[b.length - 1] : ici || ''; if (!edite) champ.value = raw; fond.replaceChildren(...bouts); fond.scrollLeft = champ.scrollLeft;
    const mod = !!ici && libres.has(ici) && !gele; champ.readOnly = !mod; barre.classList.toggle('active', mod); barre.classList.toggle('edite', !!edite); valide.hidden = !edite; efface.hidden = !!edite; efface.disabled = !passe.length;
    table.querySelectorAll('th.sur').forEach(t => t.classList.remove('sur')); if (sel) { for (let c = Math.min(sel.a.c, sel.b.c); c <= Math.max(sel.a.c, sel.b.c); c++) table.querySelector(`th[data-c="${c}"]`)?.classList.add('sur'); for (let l = Math.min(sel.a.l, sel.b.l); l <= Math.max(sel.a.l, sel.b.l); l++) table.querySelector(`th[data-l="${l}"]`)?.classList.add('sur'); }
    if (trace) { table.querySelector(`th[data-c="${pt.c}"]`)?.classList.add('sur'); table.querySelector(`th[data-l="${pt.l}"]`)?.classList.add('sur'); }
    poignee.remove(); poignee.className = 'poignee';
    if (gele) return;
    if (edite) { if (pointe && tds[pointe.b]) { poignee.classList.add('ronde'); tds[nom(Math.max(lire(pointe.a).c, lire(pointe.b).c), Math.max(lire(pointe.a).l, lire(pointe.b).l))].append(poignee); } }
    else if (b.length) { const coin = b[b.length - 1]; if (modeZone) { poignee.classList.add('ronde'); tds[coin].append(poignee); } else if (libres.has(ici) && cellules[ici] !== undefined && cellules[ici] !== '') tds[coin].append(poignee); }
  }
  const brut = r => { if (cachees.has(r)) return '? ? ?'; const v = cellules[r]; return v === undefined ? '' : typeof v === 'number' ? (fmtDe(r) === '%' ? nombre(Math.round(v * 1e6) / 1e4) + ' %' : nombre(v, undefined).replace(/\u202f/g, '')).replace('−', '-') : v; };
  function choisir(r, etend, doux) { const p = lire(r); if (!tds[r]) return; sel = etend && sel ? { a: sel.a, b: p } : { a: p, b: p }; montrer(); if (!doux) voir(tds[r]); A.selection(nom(sel.a.c, sel.a.l), nom(sel.b.c, sel.b.l)); }
  function voir(td) { const c = cadre.getBoundingClientRect(), t = td.getBoundingClientRect(), tete = 32, g = 40 + (td === tds[nom(1, td.parentNode.rowIndex)] ? 0 : colle); if (t.bottom > c.bottom - 6) cadre.scrollTop += t.bottom - c.bottom + 14; if (t.top < c.top + tete) cadre.scrollTop -= c.top + tete - t.top; if (t.right > c.right - 4) cadre.scrollLeft += t.right - c.right + 10; if (t.left < c.left + g) cadre.scrollLeft -= c.left + g - t.left; }
  /* ── Écrire dans une cellule ── */
  function editer(depart) {
    if (gele || !sel) return false; const r = nom(sel.a.c, sel.a.l); if (!libres.has(r)) { A.refus(r); return false; } if (edite) return true;
    sel = { a: sel.a, b: sel.a }; champ.readOnly = false; champ.value = depart !== undefined ? depart : brut(r); edite = r; pointe = null; champ.focus({ preventScroll: true }); champ.setSelectionRange(champ.value.length, champ.value.length); A.edition(true); tapee(); setTimeout(() => edite && voir(tds[edite]), 60); return true;
  }
  function tapee() { if (!edite) return; tds[edite].firstChild.textContent = champ.value; montrer(); A.frappe && A.frappe(champ.value); }
  function valider(suite) {
    if (!edite) return; const r = edite; let t = champ.value.trim();
    if (t[0] === '=') { const m = (t.replace(/"[^"]*"/g, '').match(/\(/g) || []).length - (t.replace(/"[^"]*"/g, '').match(/\)/g) || []).length; if (m > 0 && faute(t) && !faute(t + ')'.repeat(m))) t += ')'.repeat(m); }
    const v = saisie(t), nv = estFormule(v) ? propre(v) : v, av = cellules[r] === undefined ? '' : cellules[r]; edite = null; pointe = null; champ.blur();
    if (nv !== av) { garder(); if (nv === '') delete cellules[r]; else cellules[r] = nv; } vieux[r] = undefined; const mv = recalculer(); vieux[r] = tds[r].firstChild.textContent; marques = {}; montrer(); A.edition(false);
    if (nv !== av) { A.son('pose'); A.change([r], 'saisie', mv); } if (suite) suite(); if (!tactile()) cadre.focus({ preventScroll: true });
  }
  function abandonner() { if (!edite) return; const r = edite; edite = null; pointe = null; champ.blur(); vieux[r] = undefined; recalculer(true); montrer(); A.edition(false); cadre.focus({ preventScroll: true }); }
  const garder = () => { passe.push({ ...cellules }); if (passe.length > 60) passe.shift(); };
  function annuler() { if (gele || !passe.length) return; const av = cellules; cellules = passe.pop(); const ch = [...new Set([...Object.keys(av), ...Object.keys(cellules)])].filter(r => av[r] !== cellules[r]); marques = {}; recalculer(); montrer(); A.son('prend'); A.change(ch, 'annule'); }
  /* insérer une cellule en cliquant dessus pendant qu'on écrit une formule */
  const peutPointer = () => { if (!edite) return false; const t = champ.value; if (t.trim()[0] !== '=') return false; if (pointe) return true; const av = t.slice(0, champ.selectionStart).replace(/\s+$/, ''); return /[=+\-*/^(;:<>]$/.test(av); };
  function pointer(r, etend) {
    let t = champ.value, d, f; if (pointe) { d = pointe.d; f = pointe.f; if (etend) pointe.b = r; else pointe.a = pointe.b = r; } else { d = champ.selectionStart; f = champ.selectionEnd; pointe = { a: r, b: r }; }
    const p = lire(pointe.a), q = lire(pointe.b), x = nom(Math.min(p.c, q.c), Math.min(p.l, q.l)), y = nom(Math.max(p.c, q.c), Math.max(p.l, q.l)), m = x === y ? x : x + ':' + y;
    champ.value = t.slice(0, d) + m + t.slice(f); pointe.d = d; pointe.f = d + m.length; champ.focus({ preventScroll: true }); champ.setSelectionRange(pointe.f, pointe.f); A.son('prend', .4); tapee();
  }
  champ.addEventListener('input', () => { if (!edite) { const v = champ.value; if (!editer(v)) { montrer(); return; } } pointe = null; tapee(); });
  champ.addEventListener('focus', () => { if (!edite && sel && !gele) { if (!libres.has(nom(sel.a.c, sel.a.l))) { A.refus(nom(sel.a.c, sel.a.l)); champ.blur(); } else { const p = champ.selectionStart; editer(); if (p !== null && p < champ.value.length) champ.setSelectionRange(p, p); } } });
  champ.addEventListener('scroll', () => { fond.scrollLeft = champ.scrollLeft; });
  champ.addEventListener('pointerdown', () => { if (edite) pointe = null; });
  champ.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); valider(); } else if (e.key === 'Escape') { e.preventDefault(); abandonner(); } else if (e.key === 'Tab' && edite) { e.preventDefault(); valider(() => bouge(e.shiftKey ? -1 : 1, 0)); }
    else if (e.key === 'F4') { e.preventDefault(); bloquer(); } else if (edite && pointe && /^Arrow/.test(e.key)) pointe = null; e.stopPropagation();
  });
  function bloquer() { /* F4 et touche $ : fige la cellule juste avant le curseur */
    const p = champ.selectionStart, t = champ.value; for (const m of t.matchAll(/\$?[A-Za-z]{1,2}\$?\d+/g)) if (m.index <= p && m.index + m[0].length >= p) { const n = tournerDollar(m[0]); champ.value = t.slice(0, m.index) + n + t.slice(m.index + m[0].length); champ.setSelectionRange(m.index + n.length, m.index + n.length); pointe = null; tapee(); return true; }
    return false;
  }
  function inserer(k) { /* une touche du clavier de formules */
    if (!edite && !editer(k === 'EFF' ? '' : undefined)) return; champ.focus({ preventScroll: true });
    if (k === 'EFF') { const a = champ.selectionStart, b = champ.selectionEnd; if (pointe) { champ.setRangeText('', pointe.d, pointe.f, 'end'); } else if (a !== b) champ.setRangeText('', a, b, 'end'); else if (a > 0) { const m = /[A-Z.]{2,}\($/.exec(champ.value.slice(0, a)), n = m ? m[0].length : 1; champ.setRangeText('', a - n, a, 'end'); } pointe = null; tapee(); return; }
    if (k === '$' && bloquer()) return;
    champ.setRangeText(k, champ.selectionStart, champ.selectionEnd, 'end'); pointe = null; champ.scrollLeft = 1e4; tapee();
  }
  /* ── Clavier de l'ordinateur ── */
  const bouge = (dc, dl, et) => { if (!sel) return choisir('A1'); const o = et ? sel.b : sel.a, r = nom(Math.max(1, Math.min(S.cols, o.c + dc)), Math.max(1, Math.min(S.lignes, o.l + dl))); choisir(r, et); };
  cadre.addEventListener('keydown', e => {
    if (edite || gele) return; const F = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], Tab: [1, 0] }[e.key], ctrl = e.ctrlKey || e.metaKey;
    if (F) { if (e.key === 'Tab' && !sel) return; e.preventDefault(); bouge(...F, e.shiftKey && e.key !== 'Tab'); if (clic) return; } else if (e.key === 'Enter' && clic && sel) { e.preventDefault(); A.clic && A.clic(nom(sel.a.c, sel.a.l)); } else if (e.key === 'F2' || e.key === 'Enter') { e.preventDefault(); editer(); }
    else if (ctrl && e.key.toLowerCase() === 'z') { e.preventDefault(); annuler(); } else if (ctrl && e.key.toLowerCase() === 'c' && sel) { copieRef = nom(sel.a.c, sel.a.l); }
    else if (ctrl && e.key.toLowerCase() === 'v' && copieRef && sel) { e.preventDefault(); const s = lire(copieRef), z = zoneSel().filter(r => libres.has(r) && r !== copieRef); if (z.length && cellules[copieRef] !== undefined) { garder(); z.forEach(r => { const p = lire(r); cellules[r] = decaler(cellules[copieRef], p.c - s.c, p.l - s.l); }); const mv = recalculer(); marques = {}; montrer(); A.change(z, 'recopie', mv); } }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); const z = zoneSel().filter(r => libres.has(r) && cellules[r] !== undefined); if (z.length) { garder(); z.forEach(r => delete cellules[r]); const mv = recalculer(); marques = {}; montrer(); A.change(z, 'efface', mv); } }
    else if (e.key.length === 1 && !ctrl && !e.altKey) { e.preventDefault(); if (sel) editer(e.key); }
  });
  const zoneSel = () => plage(nom(Math.min(sel.a.c, sel.b.c), Math.min(sel.a.l, sel.b.l)) + ':' + nom(Math.max(sel.a.c, sel.b.c), Math.max(sel.a.l, sel.b.l)));
  /* ── Souris et doigt ── */
  const sous = e => { const r = cadre.getBoundingClientRect(), x = Math.max(r.left + 42, Math.min(r.right - 6, e.clientX)), y = Math.max(r.top + 34, Math.min(r.bottom - 6, e.clientY)), t = document.elementsFromPoint(x, y).map(n => n.closest && n.closest('td')).find(n => n && n.dataset.r && table.contains(n)); return t && t.dataset.r; };
  table.addEventListener('pointerdown', e => {
    if (gele || e.button > 0) return; const td = e.target.closest('td'), surP = e.target === poignee;
    if (modeTete) { const th = e.target.closest('th'); if (th && (th.dataset.c || th.dataset.l)) presse = { mode: 'tape', tete: th.dataset.c ? col(+th.dataset.c) : th.dataset.l, x: e.clientX, y: e.clientY }; else if (td && td.dataset.r) A.tete(null); return; }
    if (surP) { e.preventDefault(); presse = { mode: poignee.classList.contains('ronde') ? 'etend' : 'copie' }; if (sel) { const z = zoneSel(), a = lire(z[0]), b = lire(z[z.length - 1]); presse.bloc = { a, b }; presse.de = z[0]; } try { poignee.setPointerCapture(e.pointerId); } catch (_) { /* déjà relâché */ } defiler(e); return; }
    if (!td || !td.dataset.r) return; const r = td.dataset.r;
    if (peutPointer() && r !== edite) { e.preventDefault(); if (e.pointerType === 'mouse') { pointer(r); presse = { mode: 'pointe', souris: true }; } else presse = { mode: 'tape', r, x: e.clientX, y: e.clientY, pointe: true }; return; }
    if (e.pointerType === 'mouse') { if (edite && r !== edite) { valider(); } if (r === edite) return; e.preventDefault(); cadre.focus({ preventScroll: true }); choisir(r, e.shiftKey, true); if (gele) return; presse = clic ? { mode: 'tape', r, x: e.clientX, y: e.clientY, souris: true } : { mode: 'etend', souris: true }; }
    else presse = { mode: 'tape', r, x: e.clientX, y: e.clientY };
  });
  let derniere = null, defil = 0;
  const defiler = e => { derniere = e; cancelAnimationFrame(defil); const pas = () => { if (!presse || presse.mode === 'tape') return; const r = cadre.getBoundingClientRect(), d = derniere; let dy = 0, dx = 0; if (d.clientY > r.bottom - 26) dy = 9; else if (d.clientY < r.top + 40) dy = -9; if (d.clientX > r.right - 18) dx = 7; else if (d.clientX < r.left + 40 && cadre.scrollLeft) dx = -7; if (dy || dx) { cadre.scrollTop += dy; cadre.scrollLeft += dx; glisser(d); } defil = requestAnimationFrame(pas); }; defil = requestAnimationFrame(pas); };
  function glisser(e) {
    if (!presse) return; if (presse.mode === 'tape') { if (Math.hypot(e.clientX - presse.x, e.clientY - presse.y) > 10) presse = null; return; }
    derniere = e; const r = sous(e); if (!r) return;
    if (presse.mode === 'pointe') { if (r !== edite && pointe && pointe.b !== r) pointer(r, true); }
    else if (presse.mode === 'etend') { if (edite) { if (pointe && r !== edite && pointe.b !== r) pointer(r, true); } else if (sel && nom(sel.b.c, sel.b.l) !== r) choisir(r, true, true); }
    else if (presse.mode === 'copie') { const { a, b } = presse.bloc, p = lire(r), bas = p.l > b.l ? p.l - b.l : p.l < a.l ? p.l - a.l : 0, dr = p.c > b.c ? p.c - b.c : p.c < a.c ? p.c - a.c : 0; presse.vers = !bas && !dr ? null : Math.abs(bas) >= Math.abs(dr) ? { l: p.l } : { c: p.c }; const z = presse.vers ? zoneCopie(presse.bloc, presse.vers).map(q => q[1]) : []; for (const [q, td] of Object.entries(tds)) td.classList.toggle('fantome', z.includes(q)); }
  }
  /* la recopie : des couples [source, cible], seulement dans les cellules à remplir */
  function zoneCopie({ a, b }, vers) {
    const z = []; if (vers.l !== undefined) { const d = vers.l > b.l ? 1 : -1; for (let l = d > 0 ? b.l + 1 : a.l - 1; d > 0 ? l <= vers.l : l >= vers.l; l += d) for (let c = a.c; c <= b.c; c++) if (libres.has(nom(c, l))) z.push([nom(c, d > 0 && a.l !== b.l && cellules[nom(c, b.l)] !== undefined ? b.l : a.l), nom(c, l)]); }
    else { const d = vers.c > b.c ? 1 : -1; for (let c = d > 0 ? b.c + 1 : a.c - 1; d > 0 ? c <= vers.c : c >= vers.c; c += d) for (let l = a.l; l <= b.l; l++) if (libres.has(nom(c, l))) z.push([nom(d > 0 && a.c !== b.c && cellules[nom(b.c, l)] !== undefined ? b.c : a.c, l), nom(c, l)]); }
    return z.filter(([s]) => cellules[s] !== undefined);
  }
  addEventListener('pointermove', e => { if (presse) { glisser(e); if (presse && presse.mode !== 'tape' && e.cancelable) e.preventDefault(); } }, { passive: false });
  addEventListener('pointerup', e => {
    const p = presse; presse = null; cancelAnimationFrame(defil); if (!p) return; for (const td of Object.values(tds)) td.classList.remove('fantome');
    if (p.mode === 'tape') { if (p.tete) { A.tete(p.tete); return; } if (p.pointe) { if (edite) pointer(p.r); return; } if (edite && p.r !== edite) valider(); if (gele) return; if (p.r === edite) return; const deja = sel && nom(sel.a.c, sel.a.l) === p.r && sel.a.c === sel.b.c && sel.a.l === sel.b.l; if (!p.souris) choisir(p.r, false, true); if (clic) { A.clic && A.clic(p.r); return; } if (!p.souris && !modeZone && libres.has(p.r) && (deja || cellules[p.r] === undefined || cellules[p.r] === '')) editer(); return; }
    if (p.mode === 'copie' && p.vers) remplir(p.bloc, p.vers); else if (p.mode === 'etend' && !edite) A.zone && A.zone(zoneSel());
  });
  addEventListener('pointercancel', () => { presse = null; for (const td of Object.values(tds)) td.classList.remove('fantome'); });
  async function remplir(bloc, vers) {
    if (typeof bloc === 'string') { const d = lire(bloc), v = lire(vers); bloc = { a: d, b: d }; vers = v.c === d.c ? { l: v.l } : { c: v.c }; }
    const z = zoneCopie(bloc, vers); if (!z.length) return; garder(); gele = true; montrer(); const src = { ...cellules }, pas = Math.min(70, 1100 / z.length), lot = Math.max(1, Math.round(z.length / 40)); let i = 0; const S0 = S;
    for (const [de, r] of z) { const s = lire(de), p = lire(r); cellules[r] = decaler(src[de], p.c - s.c, p.l - s.l); if (++i % lot === 0 || i === z.length) { recalculer(); tds[r].classList.add('pose'); voir(tds[r]); if (i % (lot * 2) === 0) A.son('prend', .3); await new Promise(f => setTimeout(f, pas)); if (S !== S0) return; } }
    gele = false; const c = z.map(q => lire(q[1])).concat(bloc.a, bloc.b); sel = { a: { c: Math.min(...c.map(q => q.c)), l: Math.min(...c.map(q => q.l)) }, b: { c: Math.max(...c.map(q => q.c)), l: Math.max(...c.map(q => q.l)) } }; marques = {}; recalculer(); montrer(); Object.values(tds).forEach(t => t.classList.remove('pose')); A.son('pose'); A.change(z.map(q => q[1]), 'recopie');
  }
  table.addEventListener('dblclick', e => {
    if (gele) return; if (e.target === poignee && sel && !poignee.classList.contains('ronde')) { const z = zoneSel(), a = lire(z[0]), b = lire(z[z.length - 1]); let l = b.l; while (l < S.lignes && libres.has(nom(a.c, l + 1))) l++; if (l > b.l) remplir({ a, b }, { l }); return; }
    const td = e.target.closest('td'); if (td && td.dataset.r && !edite && !clic && !modeZone) { choisir(td.dataset.r, false, true); editer(); }
  });
  document.addEventListener('pointerdown', e => { if (edite && !el.contains(e.target) && !(e.target.closest && e.target.closest('.clavier,.signes'))) valider(); }, true);

  return {
    el, cadre, barre, champ, charger, montrer, choisir, editer, valider, inserer, annuler, remplir, recalculer,
    val: r => val(r), cellules: () => ({ ...cellules }), fmt: fmtDe, brut, edite: () => edite, selection: () => sel && nom(sel.a.c, sel.a.l), zone: () => sel ? zoneSel() : [],
    ecrire(o, muet) { for (const [r, v] of Object.entries(o)) if (v === '' || v === undefined) delete cellules[r]; else cellules[r] = v; const c = recalculer(muet); montrer(); return c; },
    regler(o) { if (o.libres) libres = new Set(o.libres); if (o.cachees) cachees = new Set(o.cachees); if ('zone' in o) modeZone = o.zone; if ('clic' in o) clic = o.clic; if ('gele' in o) gele = o.gele; if ('tete' in o) { modeTete = o.tete; table.classList.toggle('tetes', !!modeTete); } if ('formules' in o && formules !== !!o.formules) { formules = !!o.formules; if (S) recalculer(true); } montrer(); },
    /* éclairer une colonne ('B') ou une ligne ('3') entière ; suivre la lettre et le numéro d'une case */
    eclairer(t) { trace = null; for (const [r, td] of Object.entries(tds)) td.classList.toggle('bande', !!t && (/\d/.test(t) ? lire(r).l === +t : lire(r).c === lire(t + 1).c)); table.querySelectorAll('thead th,tbody th').forEach(x => x.classList.toggle('choisie', !!t && (x.dataset.l === t || (!!x.dataset.c && col(+x.dataset.c) === t)))); },
    tracer(r) { trace = r || null; montrer(); }, tete: t => table.querySelector(/\d/.test(t) ? `th[data-l="${t}"]` : `th[data-c="${lire(t + 1).c}"]`), poignee, libre: r => libres.has(r),
    marquer(m) { marques = m || {}; montrer(); const r = Object.keys(marques)[0]; if (r && tds[r]) voir(tds[r]); }, oublier() { sel = null; edite = null; montrer(); }, retirer() { tirage++; recalculer(); }, tirage: () => tirage, neuf() { passe = []; montrer(); }, taille() { if (!S || edite) return; batir(); montrer(); }, td: r => tds[r],
  };
}

/* ═════════ Le clavier de formules ═════════ */
export function creerClavier(taper) {
  const el = h('div', { class: 'clavier', role: 'group', 'aria-label': 'Clavier de formules' });
  /* une touche qui valide fait disparaître le clavier : la fin du même appui ne doit pas cliquer sur ce qui apparaît à sa place */
  let appui = false; document.addEventListener('pointerdown', e => { appui = el.contains(e.target); }, true);
  document.addEventListener('click', e => { if (appui && e.detail && !el.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } appui = false; }, true);
  const T = (k, cl, lib) => h('button', { type: 'button', class: 'k ' + (cl || ''), 'aria-label': { '*': 'étoile, multiplier', '/': 'barre, diviser', EFF: 'Effacer', OK: 'Valider', $: 'dollar, bloquer la cellule' }[k] || k, onpointerdown: e => { e.preventDefault(); taper(k); }, onclick: e => { if (e.detail === 0) taper(k); } }, lib || k);
  return {
    el, regler({ mode, fonctions = [], mots = [], simple, signes }) { /* mode : 'formule', 'prevoir' (avec les lettres) ou 'nombre' */
      el.dataset.mode = mode; const t = k => signes !== undefined && '=+-*/():'.includes(k) && !signes.includes(k) ? h('i') : T(k, /\d/.test(k) ? '' : 'op', k === '-' ? '−' : k), eff = T('EFF', 'eff', ico('efface')), F = fonctions.map(f => T(f + '(', 'fn', f)), M = mots.map(m => T(m, 'fn', m));
      if (mode === 'nombre') { el.replaceChildren(h('div', { class: 'pave' }, ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', ','].map(k => T(k)), T('EFF', 'eff', ico('efface')), T('OK', 'ok', ico('ok')))); return; }
      const L = (l, cl) => h('div', { class: 'fns lettres' + (cl || '') }, [...l].map(k => T(k)));
      if (mode === 'nom') { el.replaceChildren(L('ABCDE'), h('div', { class: 'fns lettres' }, [...'123456'].map(k => T(k)), eff, T('OK', 'ok', ico('ok')))); return; } /* le nom d'une case : une lettre, un numéro */
      if (mode === 'mot') { el.replaceChildren(L('AZERTYUIOP'), L('QSDFGHJKLM'), h('div', { class: 'fns lettres' }, [...'WXCVBN'].map(k => T(k)), eff, T('OK', 'ok', ico('ok')))); return; }
      el.replaceChildren(F.length + M.length ? h('div', { class: 'fns' }, F, M) : '', mode === 'prevoir' ? h('div', { class: 'fns lettres' }, ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(k => T(k))) : '',
        h('div', { class: 'pave large' + (simple ? ' six' : '') }, simple ? [...'789+-'].map(t).concat(eff, [...'456*/('].map(t), [...'123=:)'].map(t), T('0', 'deux'), T(','), T('OK', 'ok trois', ico('ok')))
          : [...'789+-='].map(t).concat(eff, [...'456*/()'].map(t), [...'123:;$^'].map(t), fonctions.includes('SI') ? [T('0'), T(','), T('<', 'op'), T('>', 'op'), T('"', 'op'), T('OK', 'ok deux', ico('ok'))] : [T('0', 'deux'), T(',', 'deux'), T('OK', 'ok trois', ico('ok'))])));
    },
  };
}
