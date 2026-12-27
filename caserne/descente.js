/* FICHE 1 — L'alerte : à chaque question réussie, le pompier de l'étage glisse le long du mât jusqu'au camion.
   Dans la page, le pompier d'une question est l'image .pom[data-q="q1-1"] (numéro du visage : data-n). */
(function(){
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], D = 'caserne/', calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const bat = $('.batiment'), garage = $('#garage'), pom = q => $(`.pom[data-q="${q.id}"]`), vols = new Map();
  const visage = q => pom(q).dataset.n;
  let minuterie;
  function pose(q, dedans){ pom(q).classList.toggle('parti', !dedans); }
  function descend(q, fin){
    const p = pom(q), R = p.getBoundingClientRect(), B = bat.getBoundingClientRect(), g = $('.gaine').clientWidth, k = visage(q);
    pose(q, false); if(calme || !R.width) return fin();
    const v = new Image(), auSol = !!p.closest('.garage'); v.className = 'vole'; v.alt = ''; v.src = `${D}${auSol ? 'face' : 'marche'}-${k}.webp`; v.style.width = R.width+'px'; bat.append(v); vols.set(q, v);
    const t = (x, y) => `translate(${x}px,${y}px)`, x0 = R.left-B.left, y0 = R.top-B.top, xm = g/2-R.width*.28, yb = bat.offsetHeight-R.height-14, xc = bat.offsetWidth*.55;
    const va = (a, b, d, e) => v.animate([{transform:a}, {transform:b}], {duration:d, easing:e || 'linear', fill:'forwards'}).finished;
    const marche = auSol ? va(t(x0,y0), t(xc,y0), 900)
      : va(t(x0,y0), t(xm,y0), Math.max(500, (x0-xm)*2.4))
        .then(() => { v.src = `${D}glisse-${k}.webp`; return va(t(xm,y0), t(xm,yb), Math.max(900, Math.min(3200, (yb-y0)*.9)), 'cubic-bezier(.5,0,.8,1)'); })
        .then(() => { v.src = `${D}face-${k}.webp`; return va(t(xm,yb), t(xc,yb), 900); });
    marche.then(() => { if(vols.get(q)!==v) return; vols.delete(q); v.remove(); fin(); }).catch(() => {});
  }
  function arrete(q){ const v = vols.get(q); if(v){ vols.delete(q); v.remove(); } }
  function range(){ clearTimeout(minuterie); garage.classList.remove('part'); $('#depart').hidden = true; }
  function part(){                                          // l'équipage est complet : la porte se lève, le camion s'en va
    range(); garage.scrollIntoView({block:'center', behavior:calme ? 'auto' : 'smooth'});
    minuterie = setTimeout(() => { garage.classList.add('part'); minuterie = setTimeout(() => $('#depart').hidden = false, calme ? 0 : 3900); }, calme ? 0 : 900);
  }
  $('#rejoue').addEventListener('click', part);
  const abord = q => $('#n-'+q.id).classList.toggle('abord', true);

  Caserne({
    cle: 'mathenlarge:4eme_ch3_exercice1:caserne',
    temoin: q => `<img src="${D}face-${visage(q)}.webp" alt="">`,
    mot: q => `<img src="${D}glisse-${visage(q)}.webp" alt=""><span>Un pompier de plus glisse jusqu'au camion.</span>`,
    gagne(q, n, total){ descend(q, () => { abord(q); if(n===total && $$('.jalons a.ok').length===total) part(); }); },
    perd(q){ arrete(q); pose(q, true); $('#n-'+q.id).classList.remove('abord'); range(); },
    depart(L, n, total){ range(); $$('.question').forEach(q => { arrete(q); const ok = L.includes(q); pose(q, !ok); $('#n-'+q.id).classList.toggle('abord', ok); }); $('#depart').hidden = n<total; },
    fin: {titre:'Tout l\'équipage est parti !', texte:'Tu as réussi toutes les questions. Le camion roule vers ses interventions : elles t\'attendent dans la fiche n°2.'},
    reste: n => n>1 ? `Il reste ${n} pompiers à la caserne. Reprends dans ton cahier les questions à revoir.` : 'Il reste un pompier à la caserne. Reprends dans ton cahier la question à revoir.'
  });
})();
