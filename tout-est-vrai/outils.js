// Les outils : ce que l'on voit sur l'affiche, ce que l'on peut tirer. Cadre de 400 × 260.
import { nb, somme, tri, classesDe } from './regles.js';
const G = 58, D = 346, H = 20, B = 220, N = 'var(--n)', A = 'var(--a)', F = 'var(--f)';
export const loupe = { k: 1 };
const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${(o.t || 15) * ((o.t || 15) < 15.5 ? loupe.k : 1)}" text-anchor="${o.a || 'middle'}" ${o.c ? `class="${o.c}"` : ''} fill="${o.f || N}">${s}</text>`;
const li = (a, b, c, d, o = '') => `<path d="M${a} ${b}L${c} ${d}" stroke="${N}" ${o} fill="none"/>`;
const ico = { ciseaux: '<circle cx="-5" cy="6" r="3.400"/><circle cx="5" cy="6" r="3.400"/><path d="M-3.500 3.500 5-8M3.500 3.500-5-8"/>', v: '<path d="M-4-4 0-9 4-4M-4 4 0 9 4 4"/>', h: '<path d="M-4-4-9 0-4 4M4-4 9 0 4 4"/>', d: '<path d="M-7 7 7-7M1-7h6v6M-1 7h-6v-6"/>' };
const prise = (id, x, y, i, nom) => `<g class="prise" data-p="${id}" transform="translate(${x} ${y})"><title>${nom}</title><circle r="26" fill="transparent"/><circle r="15" class="rond"/><g class="ic">${ico[i]}</g></g>`;
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const obj = (n, x, y, w, h, o = 'xMidYMid meet') => `<g class="obj"><image href="images/${n}-f.webp" x="${x + 2}" y="${y + 2}" width="${w}" height="${h}" preserveAspectRatio="${o}" class="forme"/><image href="images/${n}-t.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${o}"/></g>`;
const joli = x => { const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };

const axe = {
  max: t => t.max ?? Math.min(...t.d.vals) - t.d.pas,
  dessin(t, e, fixe) {
    const { vals, noms, unites } = t.d, M = Math.max(...vals); let s = '', y;
    if (unites) { y = v => B - (v - e.m) / e.u * 20; for (let i = 0; i <= 10; i++) s += li(G, B - i * 20, D, B - i * 20, 'class="gr"') + (i % 2 ? '' : tx(G - 7, B - i * 20 + 5, nb(e.m + i * e.u), { a: 'end', t: 13 })); }
    else { y = v => B - (v - e.m) / (M - e.m) * (B - H - 16); const g = joli((M - e.m) / 5); for (let v = e.m; v <= M + 1e-9; v += g) s += li(G, y(v), D, y(v), 'class="gr"') + tx(G - 7, y(v) + 5, nb(v), { a: 'end', t: 14, c: v === e.m ? 'gras' : '' }); }
    vals.forEach((v, i) => { const x = G + 32 + i * 136, h = y(v), c = Math.max(h, 4); s += `<rect class="barre" x="${x + 3}" y="${c + 2}" width="88" height="${Math.max(0, B - c)}" fill="${i ? A : F}"/><rect x="${x}" y="${c}" width="88" height="${Math.max(0, B - c)}" fill="url(#trame)" stroke="${N}" stroke-width="2"/>` + `<g class="val">${tx(x + 44, B - c > 34 ? c + 24 : c - 7, nb(v), { t: 20, c: 'titre' })}</g>` + (h < 0 ? `<path d="M${x + 30} 16l14-12 14 12" stroke="${N}" stroke-width="3" fill="none"/>` : '') + tx(x + 44, B + 22, noms[i], { t: 16, c: 'gras' }); });
    s += li(G, H - 8, G, B, 'stroke-width="2.500"') + li(G, B, D, B, 'stroke-width="2.500"');
    if (!fixe) { const m = this.max(t); s += li(376, H, 376, B, 'stroke-width="2" stroke-dasharray="2 5"') + tx(376, B + 22, '0', { t: 13 }) + prise('m', 376, B - (e.m / m) * (B - H), 'ciseaux', 'Début de l’axe'); }
    return s;
  },
  tire(t, e, p, x, y) { const m = this.max(t); return { ...e, m: borne(Math.round((B - y) / (B - H) * m / t.d.pas) * t.d.pas, 0, m) }; },
  regles(t, e) { const m = this.max(t), p = t.d.pas, r = [{ nom: 'L’axe commence à', val: nb(e.m), moins: e.m > 0 && { ...e, m: e.m - p }, plus: e.m < m && { ...e, m: e.m + p } }], U = t.d.unites; if (U) { const i = U.indexOf(e.u); r.push({ nom: '1 carreau vaut', val: nb(e.u), moins: i > 0 && { ...e, u: U[i - 1] }, plus: i < U.length - 1 && { ...e, u: U[i + 1] } }); } return r; } };

const echelle = {
  dessin(t, e, fixe) {
    const { noms, series, base, faux, ns } = t.d, n = noms.length, X = i => G + 18 + i * (D - G - 36) / (n - 1); let s = '';
    for (let i = 0; i <= 10; i++) s += li(G, B - i * 20, D, B - i * 20, 'class="gr"');
    noms.forEach((m, i) => { s += li(X(i), H, X(i), B, 'class="gr"') + tx(X(i), B + 20, m, { t: 14 }); });
    const g = (u, x, a) => { for (let i = 0; i <= 10; i++) if (i % 2 === 0 || i === 1) s += tx(x, B - i * 20 + 5, nb(base + i * u), { a, t: 13 }); };
    if (e.u) g(e.u, G - 7, 'end'); else { g(faux[0], G - 7, 'end'); g(faux[1], D + 7, 'start'); }
    s += '<g clip-path="url(#cadre)">';
    series.forEach((L, k) => { const u = e.u || faux[k], d = k ? 4 : 0, P = L.map((v, i) => [X(i), B - (v - base) / u * 20 - (e.u ? 0 : d)]), c = k ? F : A; s += `<path d="M${P.map(p => p.join(' ')).join('L')}" stroke="${N}" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M${P.map(p => p.join(' ')).join('L')}" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round"/>` + P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5.500" fill="${c}" stroke="${N}" stroke-width="2"/>`).join(''); });
    s += '</g>' + li(G, H - 8, G, B, 'stroke-width="2.500"') + li(G, B, D, B, 'stroke-width="2.500"');
    if (ns) s += ns.map((x, i) => `<rect x="${G + 8 + i * 92}" y="2" width="14" height="14" fill="${i ? F : A}" stroke="${N}" stroke-width="2"/>` + tx(G + 27 + i * 92, 15, x, { a: 'start', t: 14, c: 'gras' })).join('');
    if (!fixe) { const U = t.d.unites, i = U.indexOf(e.u), y = i < 0 ? 120 : H + 14 + i / (U.length - 1) * (B - H - 28), x = e.u ? 376 : 388; s += `<path d="M${x} ${B}l-6-5 12-${(B - y) / 6} -12-${(B - y) / 6} 12-${(B - y) / 6} -12-${(B - y) / 6} 6-${Math.max(0, (B - y) / 3 - 20)}" stroke="${A}" stroke-width="4" fill="none"/>` + prise('u', e.u ? 376 : 384, y, 'v', 'Échelle'); }
    return s;
  },
  tire(t, e, p, x, y) { const U = t.d.unites; return { u: U[borne(Math.round((y - H - 14) / (B - H - 28) * (U.length - 1)), 0, U.length - 1)] }; },
  regles(t, e) { const U = t.d.unites, i = U.indexOf(e.u); return [{ nom: 'L’élastique', val: !e.u ? '?' : 'cran ' + (U.length - i), moins: i < 0 ? { u: U.at(-1) } : i < U.length - 1 && { u: U[i + 1] }, plus: i < 0 ? { u: U.at(-1) } : i > 0 && { u: U[i - 1] } }]; } };

const fenetre = {
  X: (t, i) => 34 + i * 332 / (t.d.vals.length - 1),
  dessin(t, e, fixe) {
    const { vals, ans } = t.d, M = Math.max(...vals), y = v => B - 8 - v / M * (B - H - 40), P = vals.map((v, i) => [this.X(t, i), y(v)]), d = L => 'M' + L.map(p => p.join(' ')).join('L'), a = P[e.a][0] - 13, b = P[e.b][0] + 13; let s = '';
    if (!fixe) s += `<path d="${d(P)}" stroke="${N}" stroke-width="2.500" opacity=".35" fill="none"/>`;
    s += `<rect x="${a}" y="${H - 12}" width="${b - a}" height="${B - H + 12}" fill="var(--p2)" stroke="${N}" stroke-width="3"/><path d="${d(P.slice(e.a, e.b + 1))}" stroke="${N}" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="${d(P.slice(e.a, e.b + 1))}" stroke="${A}" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
    P.forEach((p, i) => { const on = i >= e.a && i <= e.b, bout = i === e.a || i === e.b; if (!on && fixe) return; s += `<g opacity="${on ? 1 : .5}"><circle cx="${p[0]}" cy="${p[1]}" r="${bout ? 7 : 4.5}" fill="${on ? F : '#fff'}" stroke="${N}" stroke-width="2"/>` + '<g class="val">' + tx(p[0], p[1] - 12, vals[i], { t: bout ? 16 : 13, c: bout ? 'gras' : '' }) + '</g>' + tx(p[0], B + 18, bout ? ans[i] : '’' + String(ans[i]).slice(2), { t: bout ? 14 : 12.5, c: bout ? 'gras' : '' }) + '</g>'; });
    if (!fixe) s += prise('a', a, 196, 'h', 'Début') + prise('b', b, 196, 'h', 'Fin'); return s;
  },
  tire(t, e, p, x) { const i = Math.round((x + (p === 'a' ? 13 : -13) - 34) / 332 * (t.d.vals.length - 1)), n = t.d.vals.length - 1; return p === 'a' ? { ...e, a: borne(i, 0, e.b - 1) } : { ...e, b: borne(i, e.a + 1, n) }; },
  regles(t, e) { const n = t.d.vals.length - 1; return [{ nom: 'Début', val: t.d.ans[e.a], moins: e.a > 0 && { ...e, a: e.a - 1 }, plus: e.a < e.b - 1 && { ...e, a: e.a + 1 } }, { nom: 'Fin', val: t.d.ans[e.b], moins: e.b > e.a + 1 && { ...e, b: e.b - 1 }, plus: e.b < n && { ...e, b: e.b + 1 } }]; } };

const droite = (vals, max, y, r, X, neuf) => { const k = {}; return vals.map((v, i) => { const c = k[v] = (k[v] || 0) + 1, n = i === neuf; return `<circle cx="${X(v) + 1.5}" cy="${y - r - 2 - (c - 1) * (r * 2 + 1) + 1.5}" r="${r}" fill="${n ? F : A}"/><circle cx="${X(v)}" cy="${y - r - 2 - (c - 1) * (r * 2 + 1)}" r="${r}" fill="none" stroke="${N}" stroke-width="2"/>`; }).join(''); };
const resume = {
  X: (t, v) => 24 + v / (t.d.invite || Math.max(100, ...t.d.vals) * 1.02) * 350,
  dessin(t, e, fixe) {
    const inv = t.d.invite, L = inv ? [...t.d.vals, e.x] : t.d.vals, X = v => this.X(t, v), y = 196, M = inv || Math.max(100, ...L); let s = tx(200, 28, `Argent de poche de ${L.length} enfants :`, { t: 16 });
    const w = Math.min(44, 372 / L.length); L.forEach((v, i) => { const x = 200 + (i - (L.length - 1) / 2) * w, n = inv && i === L.length - 1; s += `<rect x="${x - w / 2 + 2}" y="40" width="${w - 4}" height="30" fill="${n ? F : '#fff'}" stroke="${N}" stroke-width="2"/>` + tx(x, 62, v, { t: 18, c: 'gras' }); });
    s += droite(L, M, y, 11, X, inv ? L.length - 1 : -1) + li(12, y, 388, y, 'stroke-width="2.500"'); const p = joli(M / 6); for (let v = 0; v <= M; v += p) s += li(X(v), y, X(v), y + 7, 'stroke-width="2"') + tx(X(v), y + 24, v, { t: 14 }); s += tx(388, y + 44, 'en euros', { a: 'end', t: 14 });
    if (inv && !fixe) s += prise('x', borne(X(e.x), 18, 382), 112, 'h', 'Argent du nouvel enfant') + li(X(e.x), 128, X(e.x), y - 26 - (t.d.vals.filter(v => v === e.x).length * 23), `stroke-width="2" stroke-dasharray="3 4"`); return s;
  },
  tire(t, e, p, x) { return { ...e, x: borne(Math.round((x - 24) / 350 * t.d.invite / 5) * 5, 0, t.d.invite) }; },
  regles(t, e) { const r = []; if (t.d.choix.length > 1) r.push({ choix: [['moyenne', 'La moyenne'], ['mediane', 'La médiane']].map(([q, n]) => ({ nom: n, e: { ...e, q }, on: e.q === q })) }); if (t.d.invite) r.push({ nom: 'Le nouveau reçoit', val: e.x + ' €', moins: e.x > 0 && { ...e, x: e.x - 5 }, plus: e.x < t.d.invite && { ...e, x: e.x + 5 } }); return r; } };

const image = {
  dessin(t, e, fixe) {
    const { noms, vals, maxH } = t.d, u = Math.floor((B - 12) / maxH / 2) * 2, q = u / 2, gx = 30 + u + 30, W = e.h * u; let s = '';
    for (let x = 30 % q; x <= 400; x += q) s += li(x, 6, x, B, 'class="gr"'); for (let y = B; y >= 6; y -= q) s += li(0, y, 400, y, 'class="gr"');
    const X2 = Math.ceil((gx - 30) / q) * q + 30; s += `<rect x="30" y="${B - u}" width="${u}" height="${u}" class="cadrei"/>` + obj(t.objet, 30, B - u, u, u, 'none') + `<rect x="${X2}" y="${B - W}" width="${W}" height="${W}" class="cadrei"/>` + obj(t.objet, X2, B - W, W, W, 'none') + li(0, B, 400, B, 'stroke-width="2.500"');
    s += tx(30 + u / 2, B + 18, noms[0], { t: 14, c: 'gras' }) + tx(30 + u / 2, B + 36, nb(vals[0]), { t: 15 }) + tx(X2 + Math.max(W, 70) / 2, B + 18, noms[1], { t: 14, c: 'gras' }) + tx(X2 + Math.max(W, 70) / 2, B + 36, nb(vals[1]), { t: 15 });
    if (!fixe) s += prise('h', X2 + W, B - W, 'd', 'Taille'); this.x2 = X2; this.u = u; return s;
  },
  tire(t, e, p, x, y) { const h = Math.max((x - this.x2) / this.u, (B - y) / this.u); return { h: borne(Math.round(h * 2) / 2, 1, t.d.maxH) }; },
  regles(t, e) { return [{ nom: 'Hauteur du grand', val: nb(e.h * 2) + ' carreaux', moins: e.h > 1 && { h: e.h - .5 }, plus: e.h < t.d.maxH && { h: e.h + .5 } }]; } };

const mots = {
  dessin(t) { return obj(t.objet, 196, 20, 196, 200) + t.d.info.map((l, i) => { const [a, b] = l.split(' : '); return b ? tx(14, 62 + i * 78, a, { a: 'start', t: 16 }) + tx(14, 92 + i * 78, b, { a: 'start', t: b.length > 9 ? 27 : 32, c: 'titre' }) : tx(14, 74 + i * 62, a, { a: 'start', t: 24, c: 'titre' }); }).join(''); },
  tire: (t, e) => e, regles: (t, e) => t.d.cartes.length < 2 ? [] : [{ long: 1, choix: t.d.cartes.map((c, k) => ({ nom: c.t.map(x => typeof x === 'number' ? '…' : x).join(''), e: { k }, on: e.k === k })) }] };

const classes = {
  X: v => 18 + v * 18.2,
  dessin(t, e, fixe) {
    const X = this.X, b = [0, ...e.s, 20], y = 190, C = [F, '#fff', A, F], n = t.d.noms; let s = '';
    for (let i = 0; i < b.length - 1; i++) { const x = X(b[i]), w = X(b[i + 1]) - x; s += `<rect x="${x}" y="48" width="${w}" height="${y - 48}" fill="${C[i]}" opacity=".55"/>`; }
    for (let i = 0; i < b.length - 1; i++) { const m = (X(b[i]) + X(b[i + 1])) / 2, l = n[i].length * 8.5, c = borne(m, 12 + l / 2, 388 - l / 2); s += tx(c, i % 2 ? 22 : 40, n[i], { t: 16, c: 'gras' }); }
    s += droite(t.d.vals, 20, y, 8, X) + li(12, y, 392, y, 'stroke-width="2.500"'); for (let v = 0; v <= 20; v++) s += li(X(v), y, X(v), y + (v % 5 ? 4 : 8), 'stroke-width="1.500"') + (v % 2 === 0 && !e.s.includes(v) && !e.s.includes(v - 1) && !e.s.includes(v + 1) ? tx(X(v), y + 22, v, { t: 13 }) : '');
    e.s.forEach((v, i) => { s += li(X(v), 46, X(v), y + 8, 'stroke-width="4"') + tx(X(v), y + 23, v, { t: 17, c: 'gras' }) + (fixe ? '' : prise(i, X(v), 236, 'h', 'Limite ' + (i + 1))); }); return s;
  },
  tire(t, e, p, x) { const s = [...e.s], i = +p; s[i] = borne(Math.round((x - 18) / 18.2), (s[i - 1] ?? 0) + 1, (s[i + 1] ?? 20) - 1); return { s }; },
  regles(t, e) { return e.s.map((v, i) => { const k = d => { const s = [...e.s]; s[i] += d; return { s }; }; return { nom: 'Limite ' + (i + 1), val: v, moins: v > (e.s[i - 1] ?? 0) + 1 && k(-1), plus: v < (e.s[i + 1] ?? 20) - 1 && k(1) }; }); } };

const micro = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-5" y="-11" width="10" height="15" rx="5" fill="${A}" stroke="${N}" stroke-width="2"/><path d="M-8-2a8 8 0 0 0 16 0M0 6v5" stroke="${N}" stroke-width="2" fill="none"/></g>`;
const micros = {
  dessin(t, e, fixe) {
    const { lieux, total } = t.d, r = total - somme(e.n); let s = '';
    lieux.forEach((l, i) => { const x = 6 + i * 131, c = x + 63; s += `<rect x="${x}" y="4" width="126" height="${fixe ? 200 : 246}" fill="#fff" stroke="${N}" stroke-width="2.500"/>` + tx(c, 25, l.nom, { t: 16, c: 'gras' }) + tx(c, 44, nb(l.hab) + ' habitants', { t: 13.5 });
      for (let k = 0; k < 10; k++) s += `<circle cx="${x + 23 + k % 5 * 20}" cy="${62 + (k > 4 ? 20 : 0)}" r="8" fill="${k < l.pour / 10 ? A : '#fff'}" stroke="${N}" stroke-width="2"/>`; s += tx(c, 110, `${l.pour / 10} oui sur 10`, { t: 15, c: 'gras' });
      for (let k = 0; k < e.n[i]; k++) s += micro(x + 15 + k % 5 * 24, 132 + Math.floor(k / 5) * 30);
      if (!fixe) s += `<g class="bt ${e.n[i] ? '' : 'non'}" data-e="${i}-"><rect x="${x + 6}" y="206" width="38" height="38"/><path d="M${x + 17} 225h16"/></g><g class="bt ${r ? '' : 'non'}" data-e="${i}+"><rect x="${x + 82}" y="206" width="38" height="38"/><path d="M${x + 93} 225h16M${x + 101} 217v16"/></g>` + tx(c, 233, e.n[i], { t: 24, c: 'titre' }); });
    return s;
  },
  touche(t, e, k) { const i = +k[0], d = k[1] === '+' ? 1 : -1; if (d > 0 && somme(e.n) >= t.d.total || d < 0 && !e.n[i]) return e; const n = [...e.n]; n[i] += d; return { n }; },
  tire: (t, e) => e, regles: (t, e) => { const r = t.d.total - somme(e.n); return [{ info: r ? `${r} micro${r > 1 ? 's' : ''} à placer` : 'Tous les micros sont placés' }]; } };

const enquete = {
  dessin(t, e, fixe) {
    const d = !e.ok ? t.d : { ...t.d, ...{ barres: { m: 0, pas: 150 }, sondage: { oui: 42, sur: 100, source: 'Source : toute la ville, 10 000 habitants.' }, points: { mot: 'Médiane : 1 100 €' } }[t.d.scene] }; let s = '', Z = {};
    if (d.scene === 'barres') { const y = v => B - (v - d.m) / d.pas * 42, x0 = 150; for (let v = d.m, i = 0; i < 5; i++, v += d.pas) s += li(x0, y(v), 392, y(v), 'class="gr"') + tx(x0 - 7, y(v) + 5, v, { a: 'end', t: 15 });
      d.vals.forEach((v, i) => { const x = x0 + 24 + i * 116; s += `<rect x="${x + 3}" y="${y(v) + 2}" width="80" height="${B - y(v)}" fill="${i ? A : F}"/><rect x="${x}" y="${y(v)}" width="80" height="${B - y(v)}" fill="url(#trame)" stroke="${N}" stroke-width="2"/>` + tx(x + 40, y(v) - 7, v, { t: 18, c: 'titre' }) + tx(x + 40, B + 19, d.noms[i], { t: 15, c: 'gras' }); }); s += li(x0, H, x0, B, 'stroke-width="2.500"') + li(x0, B, 392, B, 'stroke-width="2.500"') + obj('chat', 2, 84, 96, 140) + tx(200, 8 + 6, 'Nombre de votes', { t: 14 });
      Z = { titre: [134, 0, 132, 20], axe: [104, 190, 56, 42], barres: [164, 224, 226, 20], source: [4, 242, 300, 18] }; s += tx(8, 256, d.source, { a: 'start', t: 13 }); }
    if (d.scene === 'sondage') { const r = 84, a = d.oui / d.sur * 2 * Math.PI, c = [130, 118]; s += `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${F}" stroke="${N}" stroke-width="2.500"/><path d="M${c[0]} ${c[1]}V${c[1] - r}A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${c[0] + r * Math.sin(a)} ${c[1] - r * Math.cos(a)}Z" fill="${A}" stroke="${N}" stroke-width="2.500"/>` + tx(c[0] + 10, c[1] + 34, d.oui + ' sur ' + d.sur, { t: 26, c: 'titre' }) + obj('chat', 252, 44, 130, 176) + tx(200, 20, 'Ceux qui aiment le chat', { t: 17, c: 'gras' }) + tx(8, 252, d.source, { a: 'start', t: 13.5 }); Z = { titre: [96, 2, 208, 26], rond: [70, 122, 140, 44], source: [2, 236, 390, 24], image: [250, 40, 138, 184] }; }
    if (d.scene === 'points') { const X = v => 18 + v / d.max * 364, y = 178; s += tx(200, 24, 'Salaires au bureau du chat', { t: 17, c: 'gras' }) + tx(200, 62, d.mot || '2 400 € en moyenne', { t: 30, c: 'titre' }); const k = {}; d.vals.forEach(v => { const b = Math.round(v / 400); k[b] = (k[b] || 0) + 1; s += `<circle cx="${X(v)}" cy="${y - 11 - (k[b] - 1) * 17}" r="8" fill="${A}" stroke="${N}" stroke-width="2"/>`; }); s += li(10, y, 392, y, 'stroke-width="2.500"'); for (let v = 0; v <= 14000; v += 2000) s += li(X(v), y, X(v), y + 7, 'stroke-width="2"') + tx(X(v), y + 23, nb(v), { t: 12.5 }); s += tx(200, 223, 'Les neuf : ' + d.vals.map(v => nb(v)).join(', '), { t: 12 }) + tx(8, 252, d.source, { a: 'start', t: 13.5 }); Z = { titre: [82, 6, 236, 26], mot: [205, 34, 112, 38], axe: [6, 180, 388, 26], source: [2, 236, 330, 22] }; }
    if (!fixe) for (const z of d.zones) { const [x, y, w, h] = Z[z.id]; s += `<rect data-z="${z.id}" class="zone ${e.z === z.id ? 'on' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"><title>${z.n}</title></rect>`; } return s;
  },
  touche: (t, e, k) => ({ z: k }), tire: (t, e) => e, regles: (t, e) => [{ zones: 1, choix: t.d.zones.map(z => ({ nom: z.n, e: { z: z.id }, on: e.z === z.id })) }] };

export const OUTILS = { axe, echelle, fenetre, resume, image, mots, classes, micros, enquete };
export const DEFS = `<defs><pattern id="trame" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.500" cy="2.500" r="1" fill="${N}" opacity=".5"/></pattern><clipPath id="cadre"><rect x="${G}" y="${H - 6}" width="${D - G}" height="${B - H + 8}"/></clipPath><filter id="encre" color-interpolation-filters="sRGB"><feFlood style="flood-color:var(--a)"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>`;
