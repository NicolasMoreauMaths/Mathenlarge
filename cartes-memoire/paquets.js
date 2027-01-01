/* Lecture des paquets et mémoire de l'élève. */
(function () {
  'use strict';
  const PAS = [1, 3, 7, 21];                 // jours avant de revoir une carte
  const CLE = 'mel-cartes', jour = k => MelCartesRappel.jour(k);
  const paquets = {};                        // niveau -> [{nom, theme, cartes, plante}]
  const DEPART = { '6eme': 0, '4eme': 18, '3eme': 29, '2nde': 6, '1erestc': 41, '1erespe': 23, '5eme': 12 };

  const empreinte = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const ech = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  window.MelCartes = {
    ajoute(niveau, texte) {
      const L = []; let ch = null, c = null, cote = '';
      texte.split('\n').forEach(l => {
        const t = l.trim(); if (!t) return;
        const m = /^([#?!@*]) (.*)$/.exec(t);
        if (!m) { c[cote] += '\n' + t; return; }
        const [, s, v] = m;
        if (s === '#') { const [nom, theme] = v.split('|').map(x => x.trim()); ch = { nom, theme, niveau, cartes: [], plante: (DEPART[niveau] + L.length) % 52 }; L.push(ch); }
        else if (s === '?') { c = { q: v, r: '', x: '', fq: '', fr: '', chapitre: ch.nom, niveau }; ch.cartes.push(c); cote = 'q'; }
        else if (s === '!') { c.r = v; cote = 'r'; }
        else if (s === '*') { c.x += (c.x ? '\n' : '') + v; cote = 'x'; }
        else if (s === '@') { if (cote === 'q') c.fq = v; else c.fr = v; }
      });
      L.forEach(p => p.cartes.forEach(k => { k.id = niveau + '.' + empreinte(p.nom + '|' + k.q + '|' + k.fq); k.plante = p.plante; }));
      paquets[niveau] = L;
    }
  };

  /* ---------- texte d'une carte ---------- */
  function mathe(t) { try { return katex.renderToString(t.replace(/°/g, '^\\circ').replace(/([\[\]])-/g, '$1{-}'), { throwOnError: false, strict: false }); } catch (e) { return ech(t); } }
  function rendu(t, perso) {
    if (perso) t = facile(t);
    return t.split(/(\$[^$]+\$|\[\[.+?\]\](?!\]))/).map((m, i) => {
      if (!(i % 2)) return ech(m).replace(/\n/g, '<br>').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}\b|€|%|cm|m\b|km|L\b|h\b|min|kg|g\b)/g, '$1\u00a0');
      return m[0] === '$' ? mathe(m.slice(1, -1)) : '<code>' + ech(m.slice(2, -2)) + '</code>';
    }).join('').replace(/(<span class="katex">(?:(?!<span class="katex">|<br>).)*?<\/span>)((?:\u00a0?[?!:;»]|[.,)])+)(?=\s|$|<br>)/g, (m, k, f) => k.split('<span').length === k.split('</span').length ? '<span class="lie">' + k + f + '</span>' : m);
  }
  // Pour les cartes de l'élève : 3/4 devient une fraction, √(12) une racine, x^2 une puissance.
  function facile(t) {
    return t.split(/(\$[^$]+\$)/).map((m, i) => i % 2 ? m : m
      .replace(/√\(([^()]+)\)/g, '$\\sqrt{$1}$').replace(/√(\d+|[a-z])/g, '$\\sqrt{$1}$')
      .replace(/(^|[^\w,/])(\d+|[a-z])\/(\d+|[a-z])(?![\w/])/g, '$1$\\frac{$2}{$3}$')
      .replace(/([a-zA-Z0-9]|\([^()]+\))\^(-?\w+)/g, '$$$1^{$2}$$')).join('').replace(/\$\$/g, '');
  }
  const recto = c => (c.fq ? CarteFigure(c.fq) : '') + `<div class="txt">${rendu(c.q, c.perso)}</div>`;
  const verso = c => `<div class="txt">${rendu(c.r, c.perso)}</div>` + (c.fr ? CarteFigure(c.fr) : '') + (c.x ? `<div class="ex">${rendu(c.x, c.perso)}</div>` : '');

  /* ---------- mémoire ---------- */
  let M;
  function lis() { try { M = JSON.parse(localStorage.getItem(CLE)); } catch (e) { M = null; } if (!M || typeof M !== 'object') M = {}; M.v = 1; M.c = M.c || {}; M.perso = Array.isArray(M.perso) ? M.perso : []; return M; }
  const NIVEAUX_CONNUS = /^(6eme|5eme|4eme|3eme|2nde|1erestc|1erespe)$/;
  let muet = false;
  function garde() { try { localStorage.setItem(CLE, JSON.stringify(M)); return true; } catch (e) { muet = true; return false; } }
  lis();
  window.addEventListener('storage', e => { if (e.key === CLE) lis(); });

  const etat = id => M.c[id];
  const due = id => { const e = M.c[id]; return !!e && !!e[1] && e[1] <= jour(); };
  const sue = id => { const e = M.c[id]; return !!e && e[0] >= 1; };
  function repond(id, savais) {
    const e = M.c[id];
    if (!savais) M.c[id] = [0, jour(1)];
    else if (!e || e[0] === 0) M.c[id] = [1, jour(PAS[0])];
    else if (due(id)) { const k = e[0] + 1; M.c[id] = [k, k > PAS.length ? '' : jour(PAS[k - 1])]; }
    garde();
  }

  function charge(niveau) {
    if (niveau === '5eme') { paquets['5eme'] = []; return Promise.resolve(); }
    if (paquets[niveau]) return Promise.resolve();
    return new Promise((ok, non) => {
      const s = document.createElement('script'); s.src = 'cartes-memoire/' + niveau + '.js';
      s.onload = () => {
        // une carte corrigée ou retirée par le professeur ne doit pas rester « à revoir »
        const vus = new Set(paquets[niveau].flatMap(p => p.cartes.map(c => c.id))); let ote = false;
        Object.keys(M.c).forEach(k => { if (k.startsWith(niveau + '.') && !k.includes('.perso-') && !vus.has(k)) { delete M.c[k]; ote = true; } });
        if (ote) garde(); ok();
      };
      s.onerror = () => { s.remove(); non(); }; document.head.appendChild(s);
    });
  }
  const perso = niveau => M.perso.filter(p => p.niveau === niveau).map(p => ({ ...p, x: '', perso: true, fq: '', fr: '', plante: 49 }));
  function liste(niveau) {
    const miennes = perso(niveau);
    const L = (paquets[niveau] || []).map(p => ({ ...p, cartes: p.cartes.concat(miennes.filter(c => c.chapitre === p.nom)) }));
    const libres = miennes.filter(c => !L.some(p => p.nom === c.chapitre));
    if (libres.length || niveau === '5eme') L.unshift({ nom: 'Mes cartes à moi', theme: 'perso', niveau, cartes: libres, plante: 49 });
    return L;
  }

  window.Paquets = {
    PAS, charge, liste, recto, verso, rendu, etat, due, sue, repond, ech,
    memoire: () => M, garde, estMuet: () => muet,
    remet(id, e) { if (e) M.c[id] = e; else delete M.c[id]; garde(); },
    niveau(n) {       // sans choix ici, on prend la classe déjà donnée dans Réviser
      if (n) { M.niveau = n; garde(); return n; }
      if (M.niveau) return M.niveau;
      try { const c = localStorage.getItem('mel-fiches-niveau'); return NIVEAUX_CONNUS.test(c) ? c : undefined; } catch (e) {}
    },
    ecris(o) { const i = M.perso.findIndex(p => p.id === o.id); if (i < 0) { o.id = o.niveau + '.perso-' + Date.now().toString(36); M.perso.push(o); } else M.perso[i] = o; return garde() && o; },
    efface(id) { M.perso = M.perso.filter(p => p.id !== id); delete M.c[id]; garde(); },
    compte(p) { const n = p.cartes.length, s = p.cartes.filter(c => sue(c.id)).length, d = p.cartes.filter(c => due(c.id)).length, v = p.cartes.filter(c => etat(c.id)).length; return { total: n, sues: s, dues: d, vues: v, nouvelles: n - v, ancrees: p.cartes.filter(c => (etat(c.id) || [0])[0] > PAS.length).length }; }
  };
})();
