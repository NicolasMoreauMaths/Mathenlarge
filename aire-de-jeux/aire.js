/* ══════════ LE CHANTIER DE L'AIRE DE JEUX ══════════
   Feuilles 4eme_ch14_exercice1.html et 4eme_ch14_exercice2.html (réciproque et contraposée de Thalès, 3ème).
   Chaque question réussie pose la pièce suivante : images aire-de-jeux/etape-00.webp à etape-17.webp.
   L'image 18 est l'inauguration : les visiteurs, avec les balançoires et le toboggan qui bougent.
   Places des pièces et des animations : plan.js (fabriqué par atelier/assemble.py). Mode d'emploi : LISEZMOI.md.

   Dans la page :  Aire({ cle, debut, pieces, fete, fin })
     cle     clé de la mémoire de la fiche (localStorage)
     debut   étape affichée au départ (0 pour la fiche n°1, 6 pour la fiche n°2)
     pieces  nom de la pièce posée par la 1re, la 2e… question réussie
     fete    true : quand tout est réussi, les visiteurs arrivent (image 18)
     fin     { titre, texte } affichés quand tout est réussi                                                        */
function Aire(opt){
  'use strict';
  const D = 'aire-de-jeux/', P = window.PLAN, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const image = n => `${D}etape-${String(n).padStart(2,'0')}.webp`;
  const maths = el => { if(window.renderMathInElement) renderMathInElement(el, {delimiters:[{left:'\\(',right:'\\)',display:false}], throwOnError:false}); };
  const COULEURS = ['#ffc531','#ff8a3c','#f2545b','#8a63d9','#4d9cf0','#3fc47a'];
  const Q = $$('.question'), DEBUT = opt.debut, FETE = 18;
  let etat = {}; try{ etat = JSON.parse(localStorage.getItem(opt.cle)) || {}; }catch(e){}

  /* ── le témoin des corrections : deux barres, parallèles ou non ── */
  $$('.temoin-ici').forEach(t => {
    const a = +t.dataset.a || 0, c = a ? '#e5463d' : '#17703f';
    t.outerHTML = `<svg class="temoin" viewBox="0 0 92 40" role="img" aria-label="${a ? 'Les deux droites ne sont pas parallèles' : 'Les deux droites sont parallèles'}"><rect x="6" y="6" width="80" height="8" rx="4" fill="${c}"/><rect class="b2" style="--a:${a}deg" x="6" y="26" width="80" height="8" rx="4" fill="${c}"/></svg>`;
  });

  /* ── les questions : boutons, indices, correction, bilan ── */
  $('#jalons').innerHTML = $$('section[id^=ex]').map((s,k) => { const L = $$('.question', s); return `<div style="flex:${L.length}">`+L.map(q => `<a href="#${q.id}" id="n-${q.id}" style="--c:${COULEURS[Q.indexOf(q)%6]}" aria-label="Exercice ${k+1}, question ${q.dataset.num}" title="Exercice ${k+1}, question ${q.dataset.num}"></a>`).join('')+'</div>'; }).join('');
  Q.forEach(q => {
    q.insertAdjacentHTML('afterbegin', `<span class="num">${q.dataset.num}</span>`);
    q.querySelector('.indice').insertAdjacentHTML('beforebegin', '<div class="actions"><button type="button" class="plein b-corr" aria-expanded="false">Voir la correction</button><button type="button" class="lien b-indice" aria-expanded="false">Indice</button></div>');
    q.querySelector('.correction').insertAdjacentHTML('beforeend', '<div class="bilan"><span>Compare avec ton cahier :</span><button type="button" data-e="ok">J\'ai réussi</button><button type="button" data-e="revoir">À revoir</button></div>');
    q.querySelector('.b-corr').addEventListener('click', () => ouvre(q, !q.classList.contains('montre-corr')));
    q.querySelector('.b-indice').addEventListener('click', e => { const o = q.classList.toggle('montre-indice'); e.target.setAttribute('aria-expanded', o); e.target.textContent = o ? 'Masquer l\'indice' : 'Indice'; });
    if(q.querySelector('.indice2')){ q.querySelector('.indice').insertAdjacentHTML('beforeend', '<button type="button" class="lien b-indice2" aria-expanded="false">Encore un indice</button>');
      q.querySelector('.b-indice2').addEventListener('click', e => { const o = q.classList.toggle('montre-indice2'); e.target.setAttribute('aria-expanded', o); e.target.textContent = o ? 'Masquer le deuxième indice' : 'Encore un indice'; }); }
    $$('.bilan button', q).forEach(b => b.addEventListener('click', () => {
      const avant = etat[q.id]; etat[q.id] = choisit(q, avant, b.dataset.e); progression(true);
      $$('.piece').forEach(p => p.remove());
      if(etat[q.id]==='ok' && avant!=='ok'){
        q.querySelector('.correction').insertAdjacentHTML('afterend', `<div class="piece" role="status"><span class="loupe"></span><span>Tu viens de poser ${opt.pieces[pose-DEBUT-1]}.</span></div>`);
        loupe(q.querySelector('.loupe'), pose);
      }
      if(etat[q.id]) releve(q, () => ouvre(q, false));
    }));
  });
  function ouvre(q, oui){
    q.classList.toggle('montre-corr', oui); const b = q.querySelector('.b-corr'); b.textContent = oui ? 'Masquer la correction' : 'Voir la correction'; b.setAttribute('aria-expanded', oui);
  }

  /* ── la loupe : la pièce qui vient d'être posée, vue de près ── */
  function loupe(el, n){
    const z = P.zones[n], L = el.clientWidth, H = el.clientHeight, m = 1.3, r = P.h/P.l;
    const l = Math.max(L, H/r, Math.min(P.l*.8, L/(z[2]/100*m), H/(z[3]/100*m*r))), h = l*r, borne = (x, taille, cadre) => Math.min(0, Math.max(cadre-taille, x));
    const i = new Image(); i.alt = ''; i.src = image(n); i.style.cssText = `width:${l}px;height:${h}px;left:${borne(L/2-(z[0]+z[2]/2)/100*l, l, L)}px;top:${borne(H/2-(z[1]+z[3]/2)/100*h, h, H)}px`; el.append(i);
  }

  /* ── la scène : la nouvelle image arrive sur l'ancienne ; la pièce posée tombe à sa place ── */
  const scenes = [$('#aire'), $('#finAire')].filter(Boolean);
  scenes.forEach(s => s.style.setProperty('--ratio', P.l+'/'+P.h));
  let etape = -1, pose = DEBUT, minuterie;
  function montre(n, anime){
    if(n===etape) return; const monte = anime && n>etape && !calme; etape = n; clearTimeout(minuterie);
    const src = image(n), pre = new Image(); pre.src = src;
    const fait = () => { if(n!==etape) return;
      scenes.forEach(S => {
        const avant = $$('img,.mot', S), z = P.zones[n], i = new Image(P.l, P.h); i.alt = ''; i.src = src; S.append(i);
        if(monte && n<FETE && S.offsetWidth){
          const g = z[0], hh = z[1], d = z[0]+z[2], b = z[1]+z[3], j = i.cloneNode();
          i.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${g}% ${hh}%,${g}% ${b}%,${d}% ${b}%,${d}% ${hh}%,${g}% ${hh}%)`;
          j.style.clipPath = `inset(${hh}% ${100-d}% ${100-b}% ${g}%)`; j.className = 'pose'; S.append(j);
          setTimeout(() => { if(i.isConnected){ i.style.clipPath = ''; j.remove(); } avant.forEach(x => x.remove()); }, 820);
        } else avant.forEach(x => x.remove());
        if(n===FETE) fete(S);
      });
      $('#mini').src = src;
      if(n<FETE) new Image().src = image(n+1);
    };
    (pre.decode ? pre.decode().catch(() => {}) : Promise.resolve()).then(fait);
  }
  /* l'inauguration : les balançoires et le toboggan s'animent (images animées posées sur la scène) */
  function fete(S){
    if(calme) return;
    Object.entries(P.anim).forEach(([nom, z]) => { const a = new Image(); a.alt = ''; a.className = 'anime'; a.src = `${D}${nom}.webp`; a.style.cssText = `left:${z[0]}%;top:${z[1]}%;width:${z[2]}%;height:${z[3]}%`; S.append(a); });
  }

  function progression(anime){
    try{ localStorage.setItem(opt.cle, JSON.stringify(etat)); }catch(e){}
    const ok = Q.filter(q => etat[q.id]==='ok').length, vues = Q.filter(q => etat[q.id]).length, reste = Q.length-ok;
    Q.forEach(q => { const e = etat[q.id]; [q, $('#n-'+q.id)].forEach(x => { x.classList.toggle('ok', e==='ok'); x.classList.toggle('revoir', e==='revoir'); });
      $$('.bilan button', q).forEach(b => b.setAttribute('aria-pressed', b.dataset.e===e)); });
    pose = DEBUT+ok;
    if(opt.fete && !reste){                                // tout est posé : les visiteurs arrivent
      if(anime && etape<pose){ montre(pose, true); minuterie = setTimeout(() => { montre(FETE, true); mot('Les visiteurs arrivent des quatre villages !'); }, 2300); }
      else montre(FETE, false);
    } else montre(pose, anime);
    $('#compteur').textContent = `${ok} / ${Q.length}`;
    $('#fin').classList.toggle('visible', vues===Q.length);
    $('#finTitre').textContent = reste ? 'Fiche terminée' : opt.fin.titre;
    $('#finTexte').textContent = reste ? `Il reste ${reste} pièce${reste>1?'s':''} à poser. Reprends dans ton cahier les questions à revoir.` : opt.fin.texte;
    const s = $('#suite'); if(s) s.hidden = !!reste;
  }
  function mot(t){ const S = $('#aire'); setTimeout(() => { const m = document.createElement('span'); m.className = 'mot'; m.setAttribute('role', 'status'); m.textContent = t; S.append(m); setTimeout(() => m.remove(), 6000); }, 60); }
  $('#recommencer').addEventListener('click', () => { etat = {}; $$('.piece').forEach(p => p.remove()); Q.forEach(q => ouvre(q,false)); progression(false); scrollTo(0,0); });

  /* ══════════ RAPPEL DE LA FICHE 1 : LA TRAVERSE DU PORTIQUE ══════════
     AB = 20, AM = 8 et AC = 30 ne bougent pas (en dm). On règle AN : la traverse [MN] n'est parallèle au sol que si AN = 12. */
  if($('#portique')){
    let an = 10; const K = 8, A = [150,62], B = [72.5,202], C = [345,202], sur = (p, q, t) => [p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t], vg = v => String(Math.round(v*100)/100).replace('.',',');
    const tube = (p, q, c, l = 11) => `<path d="M${p}L${q}" stroke="#1d2a33" stroke-width="${l+3}" stroke-linecap="round"/><path d="M${p}L${q}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"/>`;
    const texte = (x, y, t, s = 19, c = '#1d2a33', a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}" dominant-baseline="central">${t}</text>`;
    const regle = () => {
      const M = sur(A, B, 8/20), N = sur(A, C, an/30), egal = an===12, g = 20/8, d = 30/an;
      $('#portique').innerHTML = `<path d="M30 ${B[1]+9}H410" stroke="#5c6470" stroke-width="3"/>`
        + Array.from({length:24}, (_, i) => `<path d="M${46+i*15} ${B[1]+12}l-9 10" stroke="#8b939e" stroke-width="2"/>`).join('')
        + (egal ? '' : `<path d="M${M}L${sur(A, C, 12/30)}" stroke="#1d2a33" stroke-width="2" stroke-dasharray="5 6" opacity=".45"/>`)
        + tube(A, B, '#2f7fe0') + tube(A, C, '#2f7fe0') + tube(M, N, egal ? '#3fc47a' : '#ffc531', 9)
        + [A,B,C,M,N].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#1d2a33"/>`).join('')
        + texte(A[0]-6, A[1]-22, 'A') + texte(B[0]-22, B[1]-4, 'B') + texte(C[0]+22, C[1]-4, 'C') + texte(M[0]-22, M[1]-2, 'M') + texte(N[0]+20, N[1]-12, 'N')
        + texte(12, 38, 'AM = 8 dm', 16, '#1565c0', 'start') + texte(12, 60, 'AB = 20 dm', 16, '#1565c0', 'start')
        + texte(416, 96, `AN = ${an} dm`, 16, '#1565c0', 'end') + texte(416, 118, 'AC = 30 dm', 16, '#1565c0', 'end');
      $('#valAN').textContent = an+' dm'; $('#moins').disabled = an<=10; $('#plus').disabled = an>=14;
      const kt = v => vg(v).replace(',','{,}');
      $('#calc').innerHTML = `<div class="membres"><div class="membre"><b>Gauche</b><p>\\(\\dfrac{AB}{AM} = \\dfrac{20}{8} = ${kt(g)}\\)</p></div><div class="membre"><b>Droite</b><p>\\(\\dfrac{AC}{AN} = \\dfrac{30}{${an}} ${Number.isInteger(d*100) ? '=' : '\\approx'} ${kt(d)}\\)</p></div></div>`; maths($('#calc'));
      $('#barreR').style.transform = `rotate(${egal ? 0 : (an<12 ? -1 : 1)*Math.min(14, 5+Math.abs(12-an)*4)}deg)`;
      $('#barreR').setAttribute('fill', egal ? '#17703f' : '#e5463d'); $('#barreF').setAttribute('fill', egal ? '#17703f' : '#e5463d');
      $('#verdict').innerHTML = egal ? "<strong class=\"conclusion\">Les deux quotients sont égaux.</strong> Les points sont alignés dans le même ordre : d'après la <strong>réciproque</strong> du théorème de Thalès, (MN) et (BC) sont parallèles." : "<strong>Les deux quotients ne sont pas égaux.</strong> D'après la <strong>contraposée</strong> du théorème de Thalès, (MN) et (BC) ne sont pas parallèles.";
    };
    $('#moins').addEventListener('click', () => { an--; regle(); }); $('#plus').addEventListener('click', () => { an++; regle(); }); regle();
  }

  progression(false);
  maths(document.body);
}
