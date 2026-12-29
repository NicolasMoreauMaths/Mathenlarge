/* Quiz en direct : corriger une réponse et expliquer l'erreur la plus fréquente.
   Une réponse d'élève est une petite suite de chiffres et de signes, jamais du texte :
     choix « 2 » (numéro du bouton) · nombre « -12,5 » · fraction « -3/8 » · cases « 3;7 » · nombres touchés « 0:4:5 » (leurs numéros). */
(function (racine, usine) { if (typeof module === 'object' && module.exports) module.exports = usine(); else racine.QuizJuger = usine(); })(this, function () {
  'use strict';
  const num = (s) => { s = String(s).replace(/\s/g, ''); return /^-?\d{1,12}([.,]\d{1,8})?$/.test(s) ? Number(s.replace(',', '.')) : NaN; };
  const fra = (s) => { const m = /^(-?\d{1,9})\/(-?\d{1,9})$/.exec(String(s)); return m && Number(m[2]) ? [Number(m[1]), Number(m[2])] : null; };
  const egal = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  const dixieme = (n) => /^10+$/.test(String(n));
  /** Une réponse a-t-elle la bonne forme ? (le téléphone vérifie avant d'envoyer, le professeur vérifie en recevant) */
  function forme(r, x) {
    x = String(x); if (!/^[0-9,;:/-]{1,40}$/.test(x)) return false;
    if (r.k === 'qcm') return /^\d$/.test(x) && Number(x) < r.c.length;
    if (r.k === 'nb') return !Number.isNaN(num(x));
    if (r.k === 'fr') return !!fra(x) || !Number.isNaN(num(x));
    if (r.k === 'cases') { const l = x.split(';'); return l.length === r.j.length && l.every((v) => !Number.isNaN(num(v))); }
    if (r.k === 'coche') return x.split(':').every((v) => /^\d+$/.test(v) && Number(v) < r.v.length);
    return false;
  }
  function juste(q, x) {
    const r = q.r; x = String(x); if (!forme(r, x)) return false;
    if (r.k === 'qcm') return !!r.c[Number(x)].ok;
    if (r.k === 'nb') { const v = num(x); if (r.entre) return v > r.entre[0] && v < r.entre[1]; return egal(v, num(r.j)) || (r.ou || []).some((o) => egal(v, num(o))); }
    if (r.k === 'fr') {
      const j = r.j.map(Number); let f = fra(x); if (!f) { const v = num(x); return !r.strict && egal(v, j[0] / j[1]); } if (f[1] < 0) f = [-f[0], -f[1]];
      if (r.decimale) return dixieme(f[1]) && f[0] * j[1] === j[0] * f[1];
      return r.strict ? f[0] === j[0] && f[1] === j[1] : f[0] * j[1] === j[0] * f[1];
    }
    if (r.k === 'cases') {
      const v = x.split(';').map(num), j = r.j.map(num);
      if (r.produit) return v.every(Number.isInteger) && v[0] * v[1] === r.produit;
      if (r.mixte) return v.every(Number.isInteger) && v[1] >= 0 && v[2] > 0 && v[1] < v[2] && v[0] === j[0] && v[1] * j[2] === j[1] * v[2];
      if (r.libre) { const t = (a, b) => a - b; v.sort(t); j.sort(t); } return v.every((n, i) => egal(n, j[i]));
    }
    return x.split(':').map((i) => num(r.v[Number(i)])).sort((a, b) => a - b).join() === r.j.map(num).sort((a, b) => a - b).join();
  }
  /** Même réponse écrite autrement (12,50 et 12,5) : pour compter les réponses ensemble. */
  function cle(q, x) {
    const r = q.r, n = (v) => String(num(v)).replace('.', ',');
    if (r.k === 'nb') return n(x); if (r.k === 'cases') { const l = x.split(';').map(n); return (r.libre ? l.sort() : l).join(';'); }
    if (r.k === 'coche') return x.split(':').map(Number).sort((a, b) => a - b).join(':'); return x;
  }
  const tex = (v) => String(v).replace('-', '-').replace(',', '{,}');
  /** La réponse d'un élève, écrite pour être projetée (HTML avec $…$). */
  function ecrire(q, x) {
    const r = q.r;
    if (r.k === 'qcm') return r.c[Number(x)].t; if (r.k === 'nb') return (r.av || '') + '$' + tex(x) + '$' + (r.u ? '&nbsp;' + r.u : '');
    if (r.k === 'fr') { const f = fra(x); return f ? '$' + (f[0] * f[1] < 0 ? '-' : '') + '\\dfrac{' + Math.abs(f[0]) + '}{' + Math.abs(f[1]) + '}$' : '$' + tex(x) + '$'; }
    if (r.k === 'cases') { const l = x.split(';'); return ecrireCases(r.h, l.map((v) => '$' + tex(v) + '$')); }
    return x.split(':').map((i) => '$' + tex(r.v[Number(i)]) + '$').join(' ; ');
  }
  const ecrireCases = (h, l) => h.replace(/\[\[(\d)\]\]/g, (_, i) => l[Number(i)] ?? '');
  /** La bonne réponse, écrite pour être projetée. */
  function bonne(q) {
    const r = q.r; if (r.k === 'qcm') return (r.c.find((c) => c.ok) || {}).t; if (r.k === 'nb') return ecrire(q, r.j); if (r.k === 'fr') return ecrire(q, r.j.join('/')); if (r.k === 'cases') return ecrire(q, r.j.join(';'));
    return r.j.map((v) => '$' + tex(v) + '$').join(' ; ');
  }
  /** Pourquoi cette réponse est fausse : la raison écrite avec la question, sinon ce que les nombres montrent. Rien si on ne sait pas. */
  function pourquoi(q, x) {
    const r = q.r; if (r.k === 'qcm') return r.c[Number(x)].w || '';
    if (r.k === 'nb') {
      const v = num(x), l = [r.j].concat(r.ou || []).map(num); if (r.entre || l.length > 1) return '';
      const j = l[0]; if (v === 0 || j === 0) return ''; if (egal(v, -j)) return 'C’est l’opposé : vérifie le signe.';
      for (const p of [10, 100, 1000]) { if (egal(v, j * p)) return 'C’est ' + p + ' fois trop grand : regarde la place de la virgule et les zéros.'; if (egal(v * p, j)) return 'C’est ' + p + ' fois trop petit : regarde la place de la virgule et les zéros.'; }
      if (egal(v, 2 * j)) return 'C’est le double de la réponse.'; if (egal(2 * v, j)) return 'C’est la moitié de la réponse.'; if (j !== 1 && egal(v * j, 1)) return 'C’est l’inverse de la réponse.'; return '';
    }
    if (r.k === 'fr') {
      const f = fra(x), j = r.j.map(Number); if (!f) return egal(num(x), j[0] / j[1]) ? 'La valeur est juste, mais on demande une fraction.' : '';
      const a = f[0] / f[1], b = j[0] / j[1]; if (egal(a, b)) return r.decimale ? 'La valeur est juste, mais le dénominateur doit être 10, 100 ou 1 000.' : 'La fraction est égale à la bonne réponse, mais elle n’est pas simplifiée au maximum.';
      if (egal(a, -b)) return 'Vérifie le signe.'; if (b && egal(a * b, 1)) return 'La fraction est à l’envers : numérateur et dénominateur sont échangés.'; return '';
    }
    if (r.k === 'cases' && !r.produit) {
      const v = x.split(';').map(num), j = r.j.map(num), t = (l) => l.slice().sort((a, b) => a - b).join(); if (v.length > 1 && t(v) === t(j)) return 'Les bons nombres, mais pas dans les bonnes cases.';
      const ok = v.filter((n, i) => egal(n, j[i])).length; return ok && !r.libre ? 'Une partie est juste : ' + ok + (ok > 1 ? ' cases sur ' : ' case sur ') + v.length + '.' : '';
    }
    if (r.k === 'coche') { const v = x.split(':').map((i) => r.v[Number(i)]), j = r.j.map(String), en = v.filter((n) => !j.includes(String(n))), ou = j.filter((n) => !v.map(String).includes(n)); return !en.length ? 'Il en manque : ' + ou.join(' ; ') + '.' : !ou.length ? 'Tous les bons y sont, avec ' + en.join(' ; ') + ' en trop.' : ''; }
    return '';
  }
  /** Ce que les téléphones reçoivent : la question sans la réponse, les choix déjà dans l'ordre du tableau. */
  function publique(q, avecEnonce) {
    const r = q.r, p = { k: r.k }; if (avecEnonce) { p.e = q.e; if (q.f) p.f = q.f; if (q.fc) p.fc = q.fc; if (q.css) p.css = q.css; }
    if (r.k === 'qcm') p.c = r.c.map((c) => c.t); if (r.k === 'nb') { if (r.av) p.av = r.av; if (r.u) p.u = r.u; }
    if (r.k === 'cases') { p.h = r.h; p.n = r.j.length; if (r.m) p.m = 1; if (r.v) p.v = 1; } if (r.k === 'coche') { p.v = r.v; p.col = r.col; p.quoi = r.quoi; } return p;
  }
  return { num, fra, forme, juste, cle, ecrire, ecrireCases, bonne, pourquoi, publique };
});
