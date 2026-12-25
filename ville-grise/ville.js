/* La ville grise : feuilles d'exercices de Proportionnalité (4ème).
   Une question réussie peint un élément de la scène et une bande du caméléon, dans n'importe quel ordre.
   Chaque élément est un calque (ville-grise/q1-objet-01.webp…) posé sur l'image grise. Sa place est dans scenes.js.
   NOMS : un nom par question, dans l'ordre de la feuille. */
(function(){
  'use strict';
  const QUARTIERS = [
    { titre:'Le bord de mer', url:'4eme_ch2_exercice1.html', cle:'mathenlarge:4eme_ch2_exercice1:v3',
      noms:["la voiture de la famille d'Inès", 'la station-service', 'la route', 'le stand du fromager', 'la place du marché', "le stand d'olives", "l'école", 'la pelouse et les arbres', 'la maison jaune', 'la maison verte', "l'imprimerie de photos", 'la maison violette', 'la mer et la plage', 'le phare et le voilier', "l'arrivée de la course"] },
    { titre:'La fête et le musée', url:'4eme_ch2_exercice2.html', cle:'mathenlarge:4eme_ch2_exercice2:v2',
      noms:['la grande roue', 'le manège', 'le bar à cocktails de fruits', 'le parc du goûter', 'le vélo de Nora', 'le canal', 'le musée', 'le bus et la route', 'le jardin des statues', "l'atelier de peinture"] },
    { titre:'La montagne', url:'4eme_ch2_exercice3.html', cle:'mathenlarge:4eme_ch2_exercice3',
      noms:["l'eau de l'aquarium", 'les poissons', "le cadre de l'aquarium", 'les algues et les coraux', 'le magasin Roule Vite', 'le magasin Vélo Soleil', 'les vélos à louer', 'le campement', 'la montagne', 'le sentier et les sapins', 'le ressort géant', 'la règle graduée', 'les masses', 'la prairie'] },
    { titre:'Le collège et la gare', url:'4eme_ch2_exercice4.html', cle:'mathenlarge:4eme_ch2_exercice4',
      noms:['le robinet et le seau', 'le collège', 'la cour du collège', 'la route et la voiture', 'le train', 'la gare', 'le mur en vert', "l'échafaudage et les pots", 'le magasin de peinture', 'la fresque du caméléon'] }
  ];
  const D = window.SCENES, dossier = 'ville-grise/', deux = n => String(n).padStart(2,'0');

  window.Ville = function(num, Q){
    const S = D[num], quartier = QUARTIERS[num-1], vues = [], peint = Q.map(() => false);

    // une scène complète : l'image grise, les calques et l'œil. Avec seul = true : le caméléon détouré, sans décor
    function scene(seul){
      const v = document.createElement('div'); v.className = 'ville'; v.style.aspectRatio = D.l+'/'+D.h;
      const c = D.cameleon;
      v.innerHTML = seul ? `<img src="${dossier}cameleon-gris.webp" alt="" style="left:${c[0]}%;top:${c[1]}%;width:${c[2]}%;height:${c[3]}%">`
        : `<img class="fond" src="${dossier}q${num}-gris.webp" alt="" width="${D.l}" height="${D.h}">`;
      v.calques = [['objet',S.objets],['bande',S.bandes]].slice(seul ? 1 : 0).map(([t,L]) => L.map((b,i) => {
        const im = new Image(); im.alt = ''; im.className = 'calque'; im.dataset.fichier = `${dossier}q${num}-${t}-${deux(i+1)}.webp`;
        im.style.cssText = `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`; v.append(im); return im;
      }));
      v.insertAdjacentHTML('beforeend', `<span class="pupille" style="left:${D.oeil[0]}%;top:${D.oeil[1]}%;width:${D.pupille}%"><i></i></span>`);
      vues.push(v); peint.forEach((oui,i) => { if(oui) pose(v, i, true); }); return v;
    }
    function pose(v, i, oui){
      v.calques.forEach(L => { const im = L[i]; im.voulu = oui;
        if(oui && !im.src){ im.src = im.dataset.fichier; im.decode().catch(() => {}).then(() => im.classList.toggle('peint', im.voulu)); }
        else im.classList.toggle('peint', oui); });
    }
    // une vue rapprochée : la zone [gauche, haut, largeur, hauteur] de la scène remplit l'élément
    function vue(el, zone, marge = 1.35, zoomMax = 5, seul = false){
      const l = el.clientWidth, h = el.clientHeight; if(!l) return; el.classList.add('vue');
      const r = D.h/D.l, L = Math.min(l*zoomMax, Math.max(l, Math.min(l/(zone[2]/100*marge), h/(zone[3]/100*marge*r)))), H = L*r;
      const borne = (x, taille, cadre) => taille>cadre ? Math.min(0, Math.max(cadre-taille, x)) : (cadre-taille)/2;
      const v = scene(seul); v.style.width = L+'px'; v.style.left = borne(l/2-(zone[0]+zone[2]/2)/100*L, L, l)+'px'; v.style.top = borne(h/2-(zone[1]+zone[3]/2)/100*H, H, h)+'px';
      el.append(v); return v;
    }

    // la bande « La ville » : les quatre quartiers et leur avancement
    const lis = q => { try{ return JSON.parse(localStorage.getItem(q.cle)) || {}; }catch(e){ return {}; } };
    const liste = document.getElementById('quartiers');
    function ville(){
      if(!liste) return; let tous = 0, total = 0;
      liste.innerHTML = '<h2></h2><ul>'+QUARTIERS.map((q,k) => {
        const n = q.noms.length, ok = k===num-1 ? peint.filter(Boolean).length : Math.min(n, Object.values(lis(q)).filter(x => x==='ok').length); tous += ok; total += n;
        return `<li><a href="${q.url}"${k===num-1 ? ' aria-current="page"' : ''}><span class="apercu" style="--p:${100*ok/n}%"><img src="${dossier}q${k+1}-mini-gris.webp" alt="" loading="lazy" width="420" height="${Math.round(420*D.h/D.l)}"><img src="${dossier}q${k+1}-mini-couleur.webp" alt="" loading="lazy" width="420" height="${Math.round(420*D.h/D.l)}"></span>${q.titre}<small>Feuille ${k+1} : ${ok} / ${n}</small></a></li>`;
      }).join('')+'</ul>';
      liste.querySelector('h2').textContent = tous===total ? 'Toute la ville est en couleurs !' : 'La ville';
    }

    addEventListener('pointermove', e => vues.forEach(v => { const r = v.getBoundingClientRect(); if(!r.width || r.bottom<0 || r.top>innerHeight) return;
      const x = e.clientX-r.left-r.width*D.oeil[0]/100, y = e.clientY-r.top-r.height*D.oeil[1]/100, a = Math.atan2(y,x), d = Math.min(38, Math.hypot(x,y)/r.width*400); v.querySelector('.pupille i').style.transform = `translate(${d*Math.cos(a)}%,${d*Math.sin(a)}%)`; }), {passive:true});

    return {
      nom: i => quartier.noms[i], scene, vue,
      cameleon: el => vue(el, D.cameleon, 1.03, 9, true),
      objet: (el, i) => vue(el, S.objets[i]),
      oublie: v => { const k = vues.indexOf(v); if(k>=0) vues.splice(k,1); },
      peins: ok => { ok.forEach((oui,i) => { if(oui!==peint[i]){ peint[i] = oui; vues.forEach(v => pose(v, i, oui)); } }); ville(); }
    };
  };
})();
