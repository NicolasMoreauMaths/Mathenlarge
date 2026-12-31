/* Figures des cartes, dessinées en SVG à partir d'une ligne de texte.
   Dans un fichier de niveau, une ligne « @ nom paramètres » pose une figure.
   Exemples :  @ barre 5 3        @ grad 0 2 4 | A 5/4
               @ geo P A 0,0 l ; P B 5,0 r ; P C 0,3 l ; G ABC ; R B A C        */
(function () {
  'use strict';
  const ENCRE = '#221c44', DOUX = '#6b6590', VIOLET = '#6d4bc3', ROUGE = '#c0392b', VERT = '#23804c', BLEU = '#2468b4', PALE = '#efeafb';
  const COUL = { rouge: ROUGE, bleu: BLEU, vert: VERT, grand: ROUGE, petit: VERT };
  const n = v => Math.round(v * 100) / 100;
  const num = s => { s = String(s).replace(',', '.'); if (s.includes('/')) { const [a, b] = s.split('/'); return a / b; } return +s; };
  const fr = v => String(n(v)).replace('.', ',').replace('-', '−');
  const ech = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const lisible = s => ech(s).replace(/_/g, ' ').replace(/(^| )-(?=\d)/g, '$1−');
  const trait = (a, b, c = ENCRE, w = 2, plus = '') => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${plus}/>`;
  const texte = (x, y, s, o = {}) => {
    const it = o.it ? 'font-style="italic" font-family="KaTeX_Math, Crimson Pro, serif"' : 'font-family="DM Sans, sans-serif"';
    return `<text x="${n(x)}" y="${n(y)}" ${it} font-size="${o.t || 16}" font-weight="${o.g || 600}" fill="${o.c || ENCRE}" text-anchor="${o.a || 'middle'}" dominant-baseline="central">${lisible(s)}</text>`;
  };
  const svg = (x, y, w, h, corps, titre) => `<svg class="fig" xmlns="http://www.w3.org/2000/svg" viewBox="${n(x)} ${n(y)} ${n(w)} ${n(h)}" style="--fw:${n(w)};--fh:${n(h)}" role="img" aria-label="${ech(titre || 'Figure')}">${corps}</svg>`;
  const fleche = (a, b, c, w = 2.4) => {
    const d = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 11, e = 0.42;
    const p = s => `${n(b[0] - L * Math.cos(d + s))},${n(b[1] - L * Math.sin(d + s))}`;
    const m = [b[0] - 7 * Math.cos(d), b[1] - 7 * Math.sin(d)];
    return trait(a, m, c, w) + `<polygon points="${n(b[0])},${n(b[1])} ${p(e)} ${p(-e)}" fill="${c}"/>`;
  };

  const F = {};

  F.barre = p => {
    const [k, m] = p.split(' ').map(Number), w = 48, h = 56;
    let s = '';
    for (let i = 0; i < k; i++) s += `<rect x="${i * w}" y="0" width="${w}" height="${h}" fill="${i < m ? '#b9a3ec' : '#fff'}" stroke="${ENCRE}" stroke-width="2"/>`;
    return svg(-4, -4, k * w + 8, h + 8, s, `Une barre partagée en ${k} parts égales, ${m} coloriées`);
  };

  function grad(p, bouts) {
    const [g, ...pts] = p.split('|').map(t => t.trim());
    const [a, b, d] = g.split(' ').map(num), L = 340, X = v => (v - a) / (b - a) * L;
    let s = trait([-14, 0], [L + 20, 0], ENCRE, 2.2) + `<polygon points="${L + 28},0 ${L + 17},-5 ${L + 17},5" fill="${ENCRE}"/>`;
    const nb = bouts ? d : (b - a) * d;
    for (let i = 0; i <= nb; i++) {
      const v = a + (b - a) * i / nb, gros = bouts ? (i === 0 || i === nb) : i % d === 0;
      s += trait([X(v), gros ? -10 : -6], [X(v), gros ? 10 : 6], ENCRE, gros ? 2.4 : 1.6);
      if (gros) s += texte(X(v), 24, fr(v));
    }
    pts.forEach(t => { const [nom, v] = t.split(' '); s += `<circle cx="${n(X(num(v)))}" cy="0" r="5" fill="${ROUGE}"/>` + texte(X(num(v)), -22, nom, { c: ROUGE, t: 18 }); });
    return svg(-20, -36, L + 54, 76, s, 'Droite graduée');
  }
  F.grad = p => grad(p, false);
  F.grad2 = p => grad(p, true);

  F.batons = p => {
    const d = p.split('|').map(t => { const m = t.trim().split(' '); return [m[0], +m[1]]; });
    const max = Math.max(...d.map(x => x[1])), H = 14, w = 58;
    let s = '';
    for (let y = 0; y <= max; y++) { s += trait([0, -y * H], [d.length * w, -y * H], '#d9d3ea', 1); if (y % 2 === 0) s += texte(-10, -y * H, y, { t: 12, a: 'end' }); }
    d.forEach(([nom, v], i) => { const x = i * w + w / 2; s += `<rect x="${x - 7}" y="${-v * H}" width="14" height="${v * H}" fill="${VIOLET}"/>` + texte(x, 16, nom, { t: 14 }); });
    s += trait([0, 0], [d.length * w, 0]) + trait([0, 0], [0, -max * H - 8]) + texte(0, -max * H - 20, 'Effectif', { t: 13, a: 'start' });
    return svg(-28, -max * H - 32, d.length * w + 36, max * H + 60, s, 'Diagramme en bâtons : ' + d.map(x => x[0] + ' ' + x[1]).join(', '));
  };

  F.tab = p => {
    const l = p.split('//').map(r => r.split('|').map(c => c.trim())), w1 = 118, w = 58, h = 38;
    let s = '';
    l.forEach((r, j) => r.forEach((c, i) => {
      const x = i ? w1 + (i - 1) * w : 0, W = i ? w : w1, inc = c === '?' || c.startsWith('$');
      s += `<rect x="${x}" y="${j * h}" width="${W}" height="${h}" fill="${i ? '#fff' : PALE}" stroke="${ENCRE}" stroke-width="1.6"/>`;
      s += texte(x + W / 2, j * h + h / 2 + 1, c.replace(/\$/g, ''), { t: i ? 18 : 14.5, it: c.startsWith('$'), c: inc ? ROUGE : ENCRE });
    }));
    return svg(-3, -3, w1 + (l[0].length - 1) * w + 6, l.length * h + 6, s, 'Tableau : ' + l.map(r => r.join(' ')).join(' ; '));
  };

  F.pave = p => {
    const [L, l, h] = p.split(' ');
    const s = `<g fill="none" stroke="${ENCRE}" stroke-width="2.2" stroke-linejoin="round"><path fill="${PALE}" d="M0 0V-64H150V0Z"/><path fill="#fff" d="M0 -64L52 -98H202L150 -64Z"/><path fill="#e2dbf5" d="M150 0V-64L202 -98V-34Z"/></g>` +
      `<g stroke="${DOUX}" stroke-width="1.5" stroke-dasharray="5 5"><path d="M0 0L52 -34H202M52 -34V-98" fill="none"/></g>` +
      texte(75, 16, L) + texte(190, -8, l, { a: 'start' }) + texte(-8, -32, h, { a: 'end' });
    return svg(-50, -106, 290, 134, s, `Pavé droit : ${L}, ${l}, ${h}`);
  };

  F.geo = p => {
    const P = {}, ord = p.split(';').map(t => t.trim()).filter(Boolean).map(t => t.split(/\s+/)), hid = [];
    const noms = [];
    const pos = s => s.split(',').map(Number);
    ord.forEach(o => {
      if (o[0] === 'P') { const [x, y] = pos(o[2]); P[o[1]] = [x, y]; noms.push([o[1], o[3], o.includes('+')]); }
      if (o[0] === 'Q') { P['q' + (hid.length + 1)] = pos(o[1]); hid.push(1); }
    });
    // échelle : la figure tient dans 300 × 190
    let xs = Object.values(P).map(v => v[0]), ys = Object.values(P).map(v => v[1]);
    ord.forEach(o => { if (o[0] === 'C') { const c = P[o[1]], r = +o[2]; xs.push(c[0] - r, c[0] + r); ys.push(c[1] - r, c[1] + r); } });
    const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1, e = Math.min(270 / w, 165 / h);
    const S = k => { const v = P[k]; if (!v) throw Error('point inconnu ' + k + ' dans ' + p); return [v[0] * e, -v[1] * e]; };
    const ctr = [(Math.min(...xs) + w / 2) * e, -(Math.min(...ys) + h / 2) * e];
    let fond = '', s = '', x0 = Math.min(...xs) * e, x1 = Math.max(...xs) * e, y0 = -Math.max(...ys) * e, y1 = -Math.min(...ys) * e;
    const vu = (x, y, m = 12, my = m) => { x0 = Math.min(x0, x - m); x1 = Math.max(x1, x + m); y0 = Math.min(y0, y - my); y1 = Math.max(y1, y + my); };
    const lettres = t => t.match(/q\d+|[A-Z]'?/g);
    const etend = (a, b, l) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const r = [b[0] + (b[0] - a[0]) / d * l, b[1] + (b[1] - a[1]) / d * l]; vu(r[0], r[1], 3); return r; };
    ord.forEach(o => {
      const [t, ...a] = o;
      if (t === 'G') {
        const c = COUL[a[1]] || ENCRE;
        fond += `<polygon points="${lettres(a[0]).map(k => S(k).map(n).join(',')).join(' ')}" fill="${a[1] ? c : VIOLET}" fill-opacity="${a[1] ? .13 : .08}" stroke="${c}" stroke-width="2.3" stroke-linejoin="round"/>`;
      } else if (t === 'S') s += trait(S(a[0]), S(a[1]), COUL[a[2]] || ENCRE, 2.2);
      else if (t === 'HS') s += trait(S(a[0]), etend(S(a[0]), S(a[1]), 14), ENCRE, 2.2);
      else if (t === 'HD') s += trait(S(a[0]), etend(S(a[0]), S(a[1]), 60), ENCRE, 2.2);
      else if (t === 'D') s += trait(etend(S(a[1]), S(a[0]), 50), etend(S(a[0]), S(a[1]), 50), ENCRE, 2.2);
      else if (t === 'C') { const c = S(a[0]); s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(a[1] * e)}" fill="${VIOLET}" fill-opacity=".06" stroke="${ENCRE}" stroke-width="2.2"/>`; }
      else if (t === 'V') s += fleche(S(a[0]), S(a[1]), VIOLET);
      else if (t === 'R') {
        const b = S(a[1]), u = k => { const q = S(k), d = Math.hypot(q[0] - b[0], q[1] - b[1]); return [(q[0] - b[0]) / d * 13, (q[1] - b[1]) / d * 13]; }, u1 = u(a[0]), u2 = u(a[2]);
        s += `<path d="M${n(b[0] + u1[0])} ${n(b[1] + u1[1])}L${n(b[0] + u1[0] + u2[0])} ${n(b[1] + u1[1] + u2[1])}L${n(b[0] + u2[0])} ${n(b[1] + u2[1])}" fill="none" stroke="${ROUGE}" stroke-width="2"/>`;
      } else if (t === 'A') {
        const b = S(a[1]), an = k => { const q = S(k); return Math.atan2(q[1] - b[1], q[0] - b[0]); };
        let d1 = an(a[0]), d2 = an(a[2]), d = d2 - d1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        const r = 24, q = v => `${n(b[0] + r * Math.cos(v))} ${n(b[1] + r * Math.sin(v))}`;
        s += `<path d="M${n(b[0])} ${n(b[1])}L${q(d1)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${q(d1 + d)}Z" fill="${ROUGE}" fill-opacity=".16"/><path d="M${q(d1)}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${q(d1 + d)}" fill="none" stroke="${ROUGE}" stroke-width="2"/>`;
        if (a[3]) { const m = d1 + d / 2, R = 30 + 7 / Math.max(.35, Math.sin(Math.abs(d) / 2)) + (a[3].length > 1 ? 5 : 0), X = b[0] + R * Math.cos(m), Y = b[1] + R * Math.sin(m); s += texte(X, Y, a[3], { c: ROUGE }); vu(X, Y, 16); }
      } else if (t === 'M') {
        const p1 = S(a[0]), p2 = S(a[1]), dx = p2[0] - p1[0], dy = p2[1] - p1[1], d = Math.hypot(dx, dy), k = +a[2] || 1;
        for (let i = 0; i < k; i++) { const m = [(p1[0] + p2[0]) / 2 + (i - (k - 1) / 2) * 5 * dx / d, (p1[1] + p2[1]) / 2 + (i - (k - 1) / 2) * 5 * dy / d]; const v = [-dy / d * 7 + dx / d * 2.5, dx / d * 7 + dy / d * 2.5]; s += trait([m[0] - v[0], m[1] - v[1]], [m[0] + v[0], m[1] + v[1]], ROUGE, 2.2); }
      } else if (t === 'L') {
        const p1 = S(a[0]), p2 = S(a[1]), m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], dx = p2[0] - p1[0], dy = p2[1] - p1[1], d = Math.hypot(dx, dy);
        let v = [-dy / d, dx / d]; if (v[0] * (m[0] - ctr[0]) + v[1] * (m[1] - ctr[1]) < 0) v = [-v[0], -v[1]];
        const lg = lisible(a[2]).length * 8.4, ec = 12 + Math.abs(v[0]) * lg / 2, X = m[0] + v[0] * ec, Y = m[1] + v[1] * ec, seul = /^[a-zA-Z]$/.test(a[2]);
        s += texte(X, Y, a[2], { it: seul, t: seul ? 19 : 16, c: a[2] === '?' ? ROUGE : ENCRE }); vu(X, Y, lg / 2 + 4, 11);
      } else if (t === 'T') { const v = pos(a[0]); s += texte(v[0] * e, -v[1] * e, a.slice(1).join(' '), { it: /^\(/.test(a[1]) }); vu(v[0] * e, -v[1] * e, 16, 11); }
    });
    const D = { b: [0, 17], t: [0, -17], l: [-16, 0], r: [16, 0], br: [14, 15], bl: [-14, 15], rr: [26, 0] };
    noms.forEach(([k, d, croix]) => {
      const q = S(k);
      if (croix) s += trait([q[0] - 5, q[1] - 5], [q[0] + 5, q[1] + 5], ENCRE, 2.2) + trait([q[0] - 5, q[1] + 5], [q[0] + 5, q[1] - 5], ENCRE, 2.2);
      if (D[d]) { const X = q[0] + D[d][0], Y = q[1] + D[d][1]; s += texte(X, Y, k.replace("'", '′'), { t: 17 }); vu(X, Y, 11, 11); }
    });
    return svg(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10, fond + s, 'Figure géométrique');
  };

  F.axes = p => {
    const o = p.split(';').map(t => t.trim().split(/\s+/)), [a, b, c, d] = o[0].map(Number);
    const u = Math.min(300 / (b - a), 205 / (d - c)), X = x => x * u, Y = y => -y * u;
    let s = '', id = 'cl' + Math.random().toString(36).slice(2, 8);
    for (let x = a; x <= b; x++) s += trait([X(x), Y(c)], [X(x), Y(d)], '#ddd7ee', 1);
    for (let y = c; y <= d; y++) s += trait([X(a), Y(y)], [X(b), Y(y)], '#ddd7ee', 1);
    s += fleche([X(a), 0], [X(b) + 9, 0], ENCRE, 1.8) + fleche([0, Y(c)], [0, Y(d) - 9], ENCRE, 1.8);
    s += texte(X(1), 13, '1', { t: 13 }) + texte(-10, Y(1), '1', { t: 13 }) + texte(-9, 12, '0', { t: 13 });
    s += `<clipPath id="${id}"><rect x="${X(a)}" y="${Y(d)}" width="${X(b) - X(a)}" height="${Y(c) - Y(d)}"/></clipPath>`;
    let haut = '';
    o.slice(1).forEach(([t, ...v]) => {
      if (t === 'f') {
        const f = new Function('x', 'return ' + v[0]), i = +v[1], j = +v[2]; let ch = '';
        for (let k = 0; k <= 160; k++) { const x = i + (j - i) * k / 160; ch += (k ? 'L' : 'M') + n(X(x)) + ' ' + n(Y(f(x))); }
        s += `<path d="${ch}" fill="none" stroke="${COUL[v[3]] || VIOLET}" stroke-width="2.8" clip-path="url(#${id})"/>`;
      } else if (t === 'pt') {
        const x = X(+v[1]), y = Y(+v[2]);
        haut += `<circle cx="${n(x)}" cy="${n(y)}" r="4.4" fill="${ROUGE}"/>`; if (v[0] !== '_') haut += texte(x + (v[3] === 'l' ? -13 : 13), y + (v[3] === 'br' ? 13 : -11), v[0], { c: ROUGE, t: 17 });
      } else if (t === 'vh') s += trait([X(+v[0]), 0], [X(+v[0]), Y(+v[1])], ROUGE, 2, 'stroke-dasharray="5 5"') + trait([X(+v[0]), Y(+v[1])], [0, Y(+v[1])], ROUGE, 2, 'stroke-dasharray="5 5"');
      else if (t === 'esc') { const [x, y, dx, dy] = v.map(Number); haut += fleche([X(x), Y(y)], [X(x + dx), Y(y)], VERT) + fleche([X(x + dx), Y(y)], [X(x + dx), Y(y + dy)], ROUGE); }
      else if (t === 'seg') s += trait([X(+v[0]), Y(+v[1])], [X(+v[2]), Y(+v[3])], COUL[v[4]] || ENCRE, 2.6);
      else if (t === 'T') haut += texte(X(+v[0]), Y(+v[1]), v[2], { t: 17, g: 700 });
    });
    return svg(X(a) - 6, Y(d) - 14, X(b) - X(a) + 22, Y(c) - Y(d) + 20, s + haut, 'Graphique dans un repère');
  };

  F.arbre = p => {
    const br = p.split(';').map(t => t.trim().split(/\s+/));
    let s = '';
    const nom = (x, y, t) => { const L = t.replace('̄', '').replace('Ā', 'A').replace('B̄', 'B'), barre = t !== L; return texte(x, y, L, { t: 18 }) + (barre ? trait([x - 7, y - 12], [x + 7, y - 12], ENCRE, 1.8) : ''); };
    const pr = (x, y, v) => { const w = v.length * 8.5 + 6; return `<rect x="${x - w / 2}" y="${y - 10}" width="${w}" height="20" fill="#fffdf6"/>` + texte(x, y, v, { t: 14.5, c: ROUGE }); };
    br.forEach((b, i) => {
      const y = i ? 58 : -58; s += trait([0, 0], [96, y]) + pr(48, y / 2, b[1]) + nom(110, y, b[0]);
      ['B', 'B̄'].forEach((f, j) => { const y2 = y + (j ? 27 : -27); s += trait([126, y], [222, y2]) + pr(174, (y + y2) / 2, b[2 + j]) + nom(238, y2, f); });
    });
    return svg(-6, -104, 260, 206, s, 'Arbre pondéré');
  };

  F.cercle = p => {
    const [deg, et] = p.split(' '), R = 90, t = deg * Math.PI / 180, x = R * Math.cos(t), y = -R * Math.sin(t);
    let s = fleche([-R - 16, 0], [R + 22, 0], ENCRE, 1.6) + fleche([0, R + 14], [0, -R - 20], ENCRE, 1.6) + `<circle r="${R}" fill="none" stroke="${ENCRE}" stroke-width="2"/>`;
    s += trait([0, 0], [x, y], VIOLET, 2.4) + trait([x, y], [x, 0], ROUGE, 2, 'stroke-dasharray="5 4"') + trait([x, y], [0, y], BLEU, 2, 'stroke-dasharray="5 4"');
    s += `<path d="M30 0A30 30 0 0 0 ${n(30 * Math.cos(t))} ${n(-30 * Math.sin(t))}" fill="none" stroke="${VIOLET}" stroke-width="2"/><circle cx="${n(x)}" cy="${n(y)}" r="4.6" fill="${VIOLET}"/>`;
    s += texte(x + (x < 0 ? -17 : 17), y - 10, et, { t: 17 }) + (et === 'M' ? texte(42 * Math.cos(t / 2), -42 * Math.sin(t / 2), 'x', { it: 1, t: 18, c: VIOLET }) : '');
    s += texte(R + 10, 14, '1', { t: 13 }) + texte(-9, -R - 9, '1', { t: 13 }) + texte(-10, 12, 'O', { t: 14 });
    return svg(-R - 20, -R - 24, 2 * R + 52, 2 * R + 42, s, 'Cercle trigonométrique');
  };

  F.boite = p => {
    const v = p.split(' ').map(Number), a = v[0] - 1, b = v[4] + 1, X = x => (x - a) / (b - a) * 320;
    let s = trait([0, 44], [324, 44], ENCRE, 1.8);
    for (let x = Math.ceil(a); x <= b; x++) s += trait([X(x), 40], [X(x), 48], ENCRE, 1.4) + (x % 2 || v.includes(x) && x === 5 ? '' : texte(X(x), 60, x, { t: 12, g: 500 }));
    [5, 11].filter(x => v.includes(x)).forEach(x => { s += texte(X(x), 60, x, { t: 12, g: 500 }); });
    s += trait([X(v[0]), 0], [X(v[1]), 0]) + trait([X(v[3]), 0], [X(v[4]), 0]) + trait([X(v[0]), -9], [X(v[0]), 9]) + trait([X(v[4]), -9], [X(v[4]), 9]);
    s += `<rect x="${n(X(v[1]))}" y="-20" width="${n(X(v[3]) - X(v[1]))}" height="40" fill="${PALE}" stroke="${ENCRE}" stroke-width="2.2"/>` + trait([X(v[2]), -20], [X(v[2]), 20], ROUGE, 3);
    v.forEach(x => { s += trait([X(x), 22], [X(x), 40], '#b7afd4', 1.2, 'stroke-dasharray="3 3"'); });
    return svg(-6, -26, 336, 98, s, 'Boîte à moustaches');
  };

  F.inter = p => {
    const o = p.split(';').map(t => t.trim().split(' ')), [a, b] = o[0].map(Number), X = x => (x - a) / (b - a) * 320;
    let s = trait([-6, 0], [326, 0], ENCRE, 1.8) + `<polygon points="334,0 323,-5 323,5" fill="${ENCRE}"/>`;
    for (let x = a; x <= b; x++) s += trait([X(x), -4], [X(x), 4], ENCRE, 1.4);
    s += trait([X(+o[1][0]), 0], [X(+o[2][0]), 0], VIOLET, 6);
    // o = ouvert, f = fermé ; o[1] borne de gauche, o[2] borne de droite
    [[o[1], 1], [o[2], -1]].forEach(([q, sens]) => { const x = X(+q[0]), d = (q[1] === 'f' ? 1 : -1) * sens * 7; s += `<path d="M${n(x + d)} -15H${n(x)}V15H${n(x + d)}" fill="none" stroke="${ROUGE}" stroke-width="3"/>` + texte(x, 30, q[0], { t: 17 }); });
    return svg(-10, -22, 350, 66, s, 'Intervalle sur une droite graduée');
  };

  F.code = p => `<pre class="code">${ech(p.split('|').join('\n'))}</pre>`;

  window.CarteFigure = function (ligne) {
    const i = ligne.indexOf(' '), nom = i < 0 ? ligne : ligne.slice(0, i);
    if (!F[nom]) throw Error('Figure inconnue : ' + nom);
    return F[nom](ligne.slice(i + 1).trim());
  };
})();
