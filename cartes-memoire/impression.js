/* Planches A4 : 8 cartes de 97 × 70 mm par page.
   Bord long : la feuille tourne autour d'un bord vertical, donc on échange les colonnes au verso.
   Bord court : elle tourne autour d'un bord horizontal, donc on échange les rangées.
   À plier : la réponse est imprimée à droite de sa question. */
window.CarteImpression = function (cartes, mode, deco, plante) {
  'use strict';
  const boite = document.getElementById('feuilles'), pages = []; boite.innerHTML = '';
  const face = (c, cote) => {
    const d = document.createElement('div'); d.className = 'pc ' + cote; if (!c) { d.classList.add('vide'); return d; }
    d.innerHTML = (cote === 'recto' && deco ? `<img src="${plante(c.plante)}" alt="">` : '') + `<h4>${Paquets.ech(cote === 'recto' ? c.chap || c.chapitre : 'Réponse')}</h4><div class="corps">${cote === 'recto' ? Paquets.recto(c) : Paquets.verso(c)}</div>`; return d;
  };
  const page = (t, cl) => { const p = document.createElement('div'); p.className = 'a4 ' + (cl || ''); const g = document.createElement('div'); g.className = 'grille'; g.append(...t); p.append(g); boite.append(p); pages.push(p); };
  if (mode === 'plier') for (let i = 0; i < cartes.length; i += 4) page([0, 1, 2, 3].flatMap(k => [face(cartes[i + k], 'recto'), face(cartes[i + k], 'verso')]), 'plier');
  else for (let i = 0; i < cartes.length; i += 8) {
    const l = [0, 1, 2, 3, 4, 5, 6, 7].map(k => cartes[i + k]), ordre = mode === 'long' ? [1, 0, 3, 2, 5, 4, 7, 6] : [6, 7, 4, 5, 2, 3, 0, 1];
    page(l.map(c => face(c, 'recto'))); page(ordre.map(k => face(l[k], 'verso')));
  }
  boite.querySelectorAll('.pc:not(.vide)').forEach(f => {
    const c = f.querySelector('.corps'); let t = 14, k = .9;
    const met = () => { c.style.fontSize = t + 'pt'; c.style.setProperty('--k', k); }; met();
    while ((c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1 || [...c.querySelectorAll('.katex')].some(x => x.offsetWidth > c.clientWidth)) && t > 7.5) { t -= .5; k = Math.max(.42, k - .05); met(); }
  });
  return { pages };
};
