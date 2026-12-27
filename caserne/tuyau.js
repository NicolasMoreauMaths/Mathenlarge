/* FICHE 3 — La manœuvre : un tuyau court le long de la page, de la borne jusqu'à la lance.
   Chaque question réussie fait avancer l'eau d'une longueur. À la fin, la lance éteint le feu d'entraînement.
   Le tracé est calculé d'après la place des cartes : il suit tout seul si on ajoute ou retire une question. */
(function(){
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const zone = $('.manoeuvre'), svg = $('#tuyau'), feu = $('#feu');
  let part = 0, total = 1, longueur = 0, minuterie;
  function trace(){
    const Z = zone.getBoundingClientRect(), W = Z.width, r = e => { const b = e.getBoundingClientRect(); return {g:b.left-Z.left, d:b.right-Z.left, h:b.top-Z.top, b:b.bottom-Z.top}; };
    const C = $$('.manoeuvre .carte').filter(e => e.offsetHeight).map(r), B = r($('#borne')), L = r($('#lance')), petit = W<760, m = petit ? 7 : 34;
    const P = [[B.g+(B.d-B.g)*.5, B.b-8]]; let cote = 1;             // 1 : à droite, 0 : à gauche
    P.push([P[0][0], (P[0][1]+C[0].h)/2+4], [W-m, (P[0][1]+C[0].h)/2+4]);
    C.forEach((c, i) => { const x = cote ? W-m : m, y = i<C.length-1 ? (c.b+C[i+1].h)/2 : c.b+(petit ? 14 : 26); P.push([x, y]); cote = 1-cote; P.push([cote ? W-m : m, y]); });
    const fin = [L.g+(L.d-L.g)*.8, L.h+(L.b-L.h)*.64]; P.pop(); P.push([L.g-(petit ? 6 : 30), P[P.length-1][1]], [L.g-(petit ? 6 : 30), fin[1]], fin);
    /* angles arrondis */
    let d = `M${P[0]}`; const R = petit ? 9 : 24;
    for(let i = 1; i<P.length-1; i++){ const a = P[i-1], b = P[i], c = P[i+1], la = Math.hypot(a[0]-b[0], a[1]-b[1]), lc = Math.hypot(c[0]-b[0], c[1]-b[1]); if(la<1 || lc<1) continue;
      const k = Math.min(R, la/2, lc/2); d += `L${b[0]+(a[0]-b[0])*k/la},${b[1]+(a[1]-b[1])*k/la}Q${b},${b[0]+(c[0]-b[0])*k/lc},${b[1]+(c[1]-b[1])*k/lc}`; }
    d += `L${P[P.length-1]}`;
    svg.setAttribute('viewBox', `0 0 ${W} ${Z.height}`); svg.style.height = Z.height+'px';
    $$('#tuyau .t').forEach(p => p.setAttribute('d', d)); longueur = $('#tuyau .eau').getTotalLength();
    const e = $('#tuyau .t');
    $('#raccords').innerHTML = Array.from({length:total-1}, (_, i) => { const l = longueur*(i+1)/total, p = e.getPointAtLength(l), q = e.getPointAtLength(l+1), a = Math.atan2(q.y-p.y, q.x-p.x)*180/Math.PI; return `<rect x="-6" y="${petit ? -7 : -11}" width="12" height="${petit ? 14 : 22}" rx="3" transform="translate(${p.x} ${p.y}) rotate(${a})"/>`; }).join('');
    remplit();
  }
  function remplit(){ $$('#tuyau .eau,#tuyau .reflet').forEach(p => { p.style.strokeDasharray = `${longueur*part} ${longueur+10}`; p.style.opacity = part ? 1 : 0; }); }
  function eau(n, t){ total = t; part = n/t; remplit(); clearTimeout(minuterie); if(n<t) feu.classList.remove('arrose', 'eteint'); }
  function eteint(){ feu.classList.add('arrose'); minuterie = setTimeout(() => feu.classList.add('eteint'), calme ? 0 : 1300); }
  $('#rejoue').addEventListener('click', () => { feu.classList.remove('arrose', 'eteint'); clearTimeout(minuterie); minuterie = setTimeout(eteint, calme ? 0 : 900); });

  Caserne({
    cle: 'mathenlarge:4eme_ch3_exercice3:caserne',
    mot: (q, n) => n<total ? '<i class="goutte"></i><span>L\'eau avance dans le tuyau.</span>' : '<i class="goutte"></i><span>L\'eau arrive à la lance !</span>',
    gagne(q, n, t){ eau(n, t); if(n===t) minuterie = setTimeout(() => { feu.scrollIntoView({block:'center', behavior:calme ? 'auto' : 'smooth'}); minuterie = setTimeout(eteint, calme ? 0 : 900); }, calme ? 0 : 1300); },
    perd(q, n, t){ eau(n, t); },
    depart(L, n, t){ eau(n, t); trace(); if(n===t) feu.classList.add('arrose', 'eteint'); },
    fin: {titre:'Feu éteint, manœuvre réussie !', texte:'Tu as réussi toutes les questions. Pour les plus rapides, la nuit de garde commence : place aux défis.'},
    reste: n => n>1 ? `Il manque ${n} longueurs de tuyau pour atteindre le feu. Reprends dans ton cahier les questions à revoir.` : 'Il manque une longueur de tuyau pour atteindre le feu. Reprends dans ton cahier la question à revoir.'
  });
  new ResizeObserver(trace).observe(zone); addEventListener('load', trace); if(document.fonts) document.fonts.ready.then(trace);
})();
