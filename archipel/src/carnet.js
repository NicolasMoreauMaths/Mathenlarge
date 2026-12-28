// Le carnet, rangé en quatre pages : le problème du moment, la calculatrice, la carte, et tout ce qui est déjà fait (« Mon île »).
// On n'y voit qu'un problème à la fois ; ce qui est réglé se replie dans « Mon île ».
import { calcule, f, arr } from './maths.js'; import { INFOS, LIEUX, PAGES } from './recit.js'; import { croquis, plan } from './croquis.js';
const NOMS = { infos: 'À résoudre', calculs: 'Calculs', carte: 'Carte', ile: 'Mon île' };

export function installerCarnet(K, { $, el, typo, geler, cad }) {
  const { S, E, P, son, garder, TACT } = K, C = $('#carnet'); let onglet = 'infos', expr = '', sujet = null, bloc = null;
  const ferme = K.fermeCarnet = () => { C.hidden = true; if (!cad() && !$('#feuille').dataset.film && K.fc === false) geler(false); K.fc = null; sujet = null; };
  const carnet = K.carnet = (o = onglet) => {
    if (C.hidden) { K.fc = K.J.fige; K.J.fige = true; document.body.classList.add('fige'); son.jouer('page'); } onglet = o; C.hidden = false; C.innerHTML = ''; K.voir('carnet');
    const n = el('nav'); for (const k in NOMS) { const b = el('button', k == o ? 'on' : '', NOMS[k]); b.onclick = () => { son.jouer('page'); carnet(k); }; n.append(b); }
    const x = el('button', 'fermer', '×'); x.setAttribute('aria-label', 'Fermer le carnet'); x.onclick = ferme; const D = el('div', 'dedans ' + o); C.append(n, x, D); PAGE[o](D); D.scrollTop = 0; $('#bcarnet').classList.remove('neuf');
  };
  const refais = o => { const y = $('#carnet .dedans')?.scrollTop || 0; carnet(o); $('#carnet .dedans').scrollTop = y; };
  const nomMes = (l, m) => { const [a, b] = m; const A = K.reps.find(r => r.lieu == l && r.k == a), B = K.reps.find(r => r.lieu == l && r.k == b); return A && B ? `Du ${A.nom} (${a}) au ${B.nom} (${b})`.replace('Du la ', 'De la ').replace("Du l'", "De l'").replace('Du le ', 'Du ').replace('au la ', 'à la ').replace("au l'", "à l'").replace('au le ', 'au ').replace('Du tes', 'De tes').replace('au tes', 'à tes') : m; }; K.nomMes = nomMes;
  const red = L => el('div', 'red', L.map(t => `<p>${typo(t)}</p>`).join('')), liste = (D, titre, L, c = '') => { if (!L.length) return; const s = el('section', c); s.append(el('h4', '', titre)); const u = el('ul'); for (const [h, k] of L) u.append(el('li', k || '', h)); s.append(u); D.append(s); };
  const lienAide = (t, g) => { const b = el('button', 'lien', t); b.onclick = () => { g(); garder(); son.jouer('mouette'); refais('infos'); }; return b; };

  const probleme = (D, l, enCours) => {
    const I = P().infos.filter(k => INFOS[k].l == l), M = Object.entries(P().mes[l] || {}), dit = k => `${typo(INFOS[k].t(K.T))} <small>${INFOS[k].q}</small>`, b = enCours ? K.but() : '', q = K.QUESTIONS[l], suite = b.startsWith(q) ? b.slice(q.length).trim() : b, avant = enCours && !E.vu('barriere');
    if (!avant) D.append(D.childNodes.length ? '' : el('p', 'lieu', LIEUX[l]), el('h3', '', typo(q))); if (suite) D.append(el('p', 'but', typo(suite)));
    liste(D, 'Ce que je sais', I.filter(k => !INFOS[k].flou).map(k => [dit(k)])); liste(D, 'Mes mesures', M.map(([m, v]) => [`${nomMes(l, m)} : <b>${f(v)} m</b>`, 'mes'])); liste(D, 'Pas sûr du tout', I.filter(k => INFOS[k].flou).map(k => [dit(k), 'flou']));
    if (avant) return; if (!I.length && !M.length) D.append(el('p', 'vide', 'Parle aux habitants, regarde autour de toi, mesure : tout ce qui compte s\'écrira ici.'));
    const a = P().aide[l] || 0, Q = K.PB[l], z = el('div', 'aide'), dessin = () => el('div', 'cro', croquis(l, K.T, P().mes[l] || {}, false, P().infos)); if (a > 0) z.append(el('p', '', typo(Q.piste))); if (l == 'echelle' && a < 2) z.append(dessin()); if (a > 1) z.append(el('p', '', typo(Q.coup)), dessin()); if (a > 2) z.append(el('h4', '', "Un exemple avec d'autres nombres"), red(Q.ex));
    if (a < 2 || (a < 3 && (P().err[l] || 0) >= 3)) z.append(lienAide(['Ernest, une piste ?', 'Ernest, un coup de pouce ?', 'Montre-moi un exemple'][a], () => { P().aide[l] = a + 1; })); D.append(z);
  };
  const chantier = (D, k) => { const c = K.CH[k], s = P().ch[k] || {}; D.append(D.childNodes.length ? '' : el('p', 'lieu', c.nom), el('h3', '', typo(c.q))); liste(D, 'Ce que je sais', [[typo(c.dit[1])]]); const z = el('div', 'aide'); if (s.aide) z.append(el('p', '', typo(c.piste))); else z.append(lienAide('Ernest, une piste ?', () => { s.aide = 1; })); D.append(z); };

  // Un bloc qui s'ouvre et referme les autres
  const pli = (D, k, titre, n, tot, fait) => { const b = el('button', 'pli' + (bloc == k ? ' on' : ''), `<span>${titre}</span><b>${n} sur ${tot}</b>`); b.setAttribute('aria-expanded', bloc == k); b.onclick = () => { bloc = bloc == k ? '' : k; son.jouer('page'); refais('ile'); }; D.append(b); if (bloc == k) { const z = el('div', 'plie'); fait(z); D.append(z); } };
  const detail = (t, petit, ...n) => { const d = el('details'); d.append(el('summary', '', t + (petit ? ` <small>${petit}</small>` : '')), ...n); d.ontoggle = () => { if (d.open) for (const o of d.parentNode.querySelectorAll('details[open]')) if (o != d) o.open = false; }; return d; };
  const REC = { trampoline: v => `Record : ${f(v)} m de haut`, lance: v => `Record : ${v} sur 5`, alpagas: v => `Record : ${f(v)} s`, kiosque: v => `Record : ${v} note${v > 1 ? 's' : ''}`, peche: v => `${v.length} trouvaille${v.length > 1 ? 's' : ''} sur 6` };

  const PAGE = {
    infos(D) {
      const m = K.quelle(), L = Object.keys(LIEUX).filter(l => !E.ok(l) && (l == m || P().infos.some(k => INFOS[k].l == l) || Object.keys(P().mes[l] || {}).length)), H = Object.keys(K.CH).filter(k => K.ouvert(k) && P().ch[k]?.vu && !K.fait(k)), T = [...L, ...H]; if (m) { L.splice(L.indexOf(m), 1); T.splice(T.indexOf(m), 1); T.unshift(m); }
      if (!T.length) { D.append(el('p', 'but', typo(K.but())), el('p', 'vide', 'Aucun problème en attente. Regarde la carte.')); return; }
      const s = T.includes(sujet) ? sujet : T.includes(K.sujet) ? K.sujet : T[0];
      if (T.length > 1) { const p = el('div', 'puces'); for (const k of T) { const b = el('button', k == s ? 'on' : '', LIEUX[k] || K.CH[k].nom); b.onclick = () => { sujet = k; son.jouer('page'); carnet('infos'); }; p.append(b); } D.append(p); }
      if (LIEUX[s]) probleme(D, s, s == m); else chantier(D, s);
    },
    // La calculatrice garde les calculs précédents à l'écran, et la touche Rép reprend le dernier résultat
    calculs(D) {
      const B = P().brouillon = (P().brouillon || []).map(b => typeof b == 'string' ? (([e, v]) => ({ e, v: parseFloat((v || '').replace(/\s|\u202f/g, '').replace(',', '.')) }))(b.split(' = ')) : b).filter(b => b.e && isFinite(b.v)), rep = () => B[0]?.v;
      const egal = v => (Math.abs(v - arr(v, 4)) > 1e-9 ? '≈ ' : '= ') + f(v, 4), net = v => String(arr(v, 8)).replace('.', ',').replace('-', '−');
      const ec = el('div', 'ecran'), h = el('div', 'hist'), i = el('input'), r = el('output', 'res'); i.type = 'text'; i.inputMode = 'none'; i.value = expr; i.setAttribute('aria-label', 'Calcul'); i.placeholder = 'Tape un calcul';
      const lit = () => calcule(expr, rep()), maj = () => { expr = i.value; const v = lit(); r.textContent = v == null || !/[^\d,. ]/.test(expr) ? '\u00a0' : egal(v); }; i.oninput = maj;
      const passes = () => { h.innerHTML = ''; for (const b of B.slice(0, 6).reverse()) { const o = el('button', '', `<span>${b.e.replace(/</g, '')}</span><b>${egal(b.v)}</b>`); o.setAttribute('aria-label', `Reprendre ${f(b.v, 4)}`); o.onpointerdown = e => e.preventDefault(); o.onclick = () => put(b == B[0] ? 'Rép' : net(b.v)); h.append(o); } h.hidden = !B.length; h.scrollTop = 1e5; };
      const garde = () => { const v = lit(); if (v == null) return null; if (/[^\d,. ]/.test(expr) && expr != 'Rép') { B.unshift({ e: expr.trim(), v }); B.length = Math.min(8, B.length); garder(); } return v; };
      const put = t => { const a = i.selectionStart ?? i.value.length, b = i.selectionEnd ?? a;
        if (t == '=') { const v = garde(); if (v == null) { son.jouer('non'); ec.animate([{ translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 180); return; } i.value = ''; son.jouer('touche'); passes(); maj(); return; }
        if (t == '⌫') { const k = a == b ? Math.max(0, a - (/(arc)?(cos|sin|tan)\($|√\($|Rép$/.exec(i.value.slice(0, a))?.[0].length || 1)) : a; i.value = i.value.slice(0, k) + i.value.slice(b); i.setSelectionRange(k, k); } else if (t == 'C') i.value = '';
        else { if (!i.value && B.length && /^[÷×−+²]$/.test(t)) t = 'Rép' + t; i.value = i.value.slice(0, a) + t + i.value.slice(b); i.setSelectionRange(a + t.length, a + t.length); } son.jouer('cran'); maj(); };
      i.onkeydown = e => { if (e.key == 'Enter') { e.preventDefault(); put('='); } };
      const g = el('div', 'pave calc'), T = [...(S.n == 3 ? [['cos', 'cos('], ['sin', 'sin('], ['tan', 'tan('], ['arccos', 'arccos('], ['arcsin', 'arcsin('], ['arctan', 'arctan(']] : []), ['7'], ['8'], ['9'], ['÷'], ['('], ['⌫'], ['4'], ['5'], ['6'], ['×'], [')'], ['C'], ['1'], ['2'], ['3'], ['−'], ['x²', '²'], ['√', '√('], ['0'], [','], ['π'], ['+'], ['Rép'], ['=']];
      for (const [t, q] of T) { const b = el('button', t == '=' ? 'egal' : /[a-z√π²÷×−+]/.test(t) ? 'op' : '', t); if (t == '⌫') b.setAttribute('aria-label', 'Effacer'); if (t == 'Rép') b.setAttribute('aria-label', 'Reprendre le dernier résultat'); b.onpointerdown = e => e.preventDefault(); b.onclick = () => put(q || t); g.append(b); }
      ec.append(h, i, r); D.append(ec, g); if (cad()?.mets) { const ut = el('button', 'gros', 'Utiliser ce résultat'); ut.onclick = () => { const v = expr ? garde() : rep(); if (v == null) return put('='); cad().mets(arr(v, 2)); expr = ''; ferme(); }; D.append(ut); } passes(); maj(); if (!TACT) i.focus();
    },
    carte(D) { D.append(el('div', 'plan', plan(K.W.TR, K.J, E, K.gens, K.CHEMINS, K))); },
    ile(D) {
      const F = Object.keys(LIEUX).filter(l => E.ok(l)), H = Object.values(K.CH), G = H.filter(c => K.fait(c.id)), J = P().pages, R = P().rec || {}; if (bloc == null) bloc = F.length ? 'pb' : '';
      pli(D, 'pb', 'Problèmes résolus', F.length, 6, z => { if (!F.length) z.append(el('p', 'vide', 'Tes solutions rédigées seront rangées ici.')); for (const l of F) z.append(detail(LIEUX[l], P().ok[l] == 2 ? 'du premier coup' : '', el('p', 'q', typo(K.QUESTIONS[l])), el('div', 'cro', croquis(l, K.T, P().mes[l] || {}, true)), red(K.PB[l].red))); });
      pli(D, 'ch', 'Chantiers', G.length, 8, z => { const O = H.filter(c => K.ouvert(c.id)); if (!O.length) z.append(el('p', 'vide', "Quand l'île ira mieux, on pourra la reconstruire.")); for (const c of O) { const s = P().ch[c.id] || {}; if (s.ok) z.append(detail(c.nom, R[c.id] != null && REC[c.id] ? REC[c.id](R[c.id]) : 'construit', red(c.red))); else if (s.vu) { const b = el('button', 'ligne', `${c.nom} <small>en cours</small>`); b.onclick = () => { sujet = c.id; son.jouer('page'); carnet('infos'); }; z.append(b); } else { const b = el('button', 'ligne', `${c.nom} <small>à découvrir, sur la carte</small>`); b.onclick = () => { son.jouer('page'); carnet('carte'); }; z.append(b); } } if (O.length && O.length < 8) z.append(el('p', 'vide', 'Les autres se cachent encore.')); });
      pli(D, 'jo', 'Journal du capitaine', J.length, PAGES.length, z => { if (!J.length) z.append(el('p', 'vide', "Le capitaine a semé des pages de son journal sur l'île, dans des bouteilles.")); PAGES.forEach(([j, t], i) => { if (J.includes(i)) z.append(detail(j, '', el('article', 'page', `<p>${typo(t)}</p>`))); }); });
    }
  };
  return { carnet, ferme };
}
