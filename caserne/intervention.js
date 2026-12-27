/* FICHE 2 — L'intervention : quand la question est réussie, la figure rejoue le résultat.
   Avant, rien ne bouge et la longueur cherchée reste un « ? ».
   Les nombres des animations (JEUX) doivent suivre les énoncés si on les change. */
(function(){
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const doux = t => t<.5 ? 4*t*t*t : 1-Math.pow(2-2*t, 3)/2, borne = t => Math.max(0, Math.min(1, t)), vg = (x, d = 1) => x.toFixed(d).replace('.', ',');
  const JEUX = {
    /* la grande échelle se déploie de C vers B */
    'q1-1': {duree:2600, dessine(S, t){ const k = doux(t); $('#cEch', S).setAttribute('width', 400*k); $('.trouve', S).textContent = t>=1 ? '10 cm' : vg(10*k)+' cm'; }},
    /* un mètre ruban se déroule de L vers K : 8,06… cm, soit 8,1 cm au dixième */
    'q2-1': {duree:2600, dessine(S, t){ const k = doux(t), h = Math.sqrt(65)*32*k; const r = $('#cRub', S); r.setAttribute('height', h); r.setAttribute('y', 310-h); $('.trouve', S).textContent = (t>=1 ? '≈ 8,1' : vg(Math.sqrt(65)*k))+' cm'; }},
    /* le mât se dresse, le câble se tend, puis on mesure la hauteur */
    'q3-1': {duree:3400, dessine(S, t){ const a = doux(borne(t/.55)), m = doux(borne((t-.6)/.4)); $('.mat', S).setAttribute('transform', `translate(330 372) rotate(${82*(1-a)})`);
      $('.cable', S).style.opacity = a>=1 ? 1 : 0; $('.regle', S).setAttribute('d', `M372 372V${372-312*m}`); $('.regle', S).style.opacity = m>.03 ? 1 : 0; $('.trouve', S).textContent = t>.6 ? (t>=1 ? '6 m' : vg(6*m)+' m') : ''; }},
    /* l'échelle de 2,80 m bascule vers le toit : elle s'arrête 20 cm avant le ballon ; le camion arrive et fait tomber le ballon */
    'q4-1': {duree:5200, dessine(S, t){ const a = doux(borne(t/.36)), A = -90-36.87*a; $('.ech', S).setAttribute('transform', `translate(470 392) rotate(${A})`);
      $('.manque', S).style.opacity = borne((t-.36)/.08); $('.vise', S).style.opacity = 1-a; $('.trouve', S).textContent = a>=1 ? '2,8 m' : '';
      const c = doux(borne((t-.5)/.26)); $('.renfort', S).setAttribute('transform', `translate(${280*(1-c)} 0)`);
      const b = borne((t-.8)/.2), y = b<.6 ? (b/.6)**2 : 1-.22*Math.sin((b-.6)/.4*Math.PI); $('.ballon', S).setAttribute('transform', `translate(${302+b*62} ${140+y*240}) rotate(${b*320})`); }}
  };
  const scene = q => $(`.scene[data-q="${q.id}"]`), courses = new Map();
  function arrete(q){ cancelAnimationFrame(courses.get(q)); courses.delete(q); }
  function joue(q, direct){
    const S = scene(q), J = JEUX[q.id]; arrete(q); S.classList.add('joue');
    if(direct || calme) return J.dessine(S, 1);
    J.dessine(S, 0); S.scrollIntoView({block:'nearest', behavior:'smooth'});
    let t0; const pas = t => { t0 = t0 || t+350; const f = borne((t-t0)/J.duree); J.dessine(S, f); if(f<1) courses.set(q, requestAnimationFrame(pas)); else courses.delete(q); };
    courses.set(q, requestAnimationFrame(pas));
  }
  /* au repos, la figure est celle de l'énoncé */
  function repos(q){ const S = scene(q); arrete(q); S.classList.remove('joue');
    if(q.id==='q3-1'){ $('.mat', S).setAttribute('transform', 'translate(330 372)'); $('.cable', S).style.opacity = 1; }
    if(q.id==='q4-1') JEUX[q.id].dessine(S, 0); }
  document.querySelectorAll('.rejoue').forEach(b => b.addEventListener('click', () => joue(document.getElementById(b.dataset.q))));
  const roule = (n, total) => $('.barre').style.setProperty('--km', n/total);
  const MOTS = {'q1-1':'L\'échelle se déploie sur la maquette : elle rejoue ton résultat.', 'q2-1':'Le mètre ruban se déroule : il rejoue ton résultat.', 'q3-1':'Le mât se dresse : il rejoue ton résultat.', 'q4-1':'Léa essaie son échelle : la figure rejoue ton résultat.'};

  Caserne({
    cle: 'mathenlarge:4eme_ch3_exercice2:caserne',
    mot: q => `<img src="caserne/camion.webp" alt="" class="large"><span>${MOTS[q.id]}</span>`,
    gagne(q, n, total){ roule(n, total); joue(q); },
    perd(q, n, total){ roule(n, total); repos(q); },
    depart(L, n, total){ roule(n, total); document.querySelectorAll('.question').forEach(q => L.includes(q) ? joue(q, true) : repos(q)); },
    fin: {titre:'Interventions terminées !', texte:'Tu as réussi toutes les questions. Au retour, l\'équipe part à l\'entraînement : c\'est la fiche n°3.'},
    reste: n => n>1 ? `Il reste ${n} interventions. Reprends dans ton cahier les questions à revoir.` : 'Il reste une intervention. Reprends dans ton cahier la question à revoir.'
  });
})();
