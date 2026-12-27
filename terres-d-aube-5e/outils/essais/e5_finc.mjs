// Une épreuve des chapitres 5 et 6 (et de leurs voyages), seule, avec des réponses choisies : pour voir la phrase d'une erreur classique.
//  EP=melange|cuves|graphes|moyenne|jauge | horaires|pente|foyer|plan | equilibre|palier|manque|para|tri|champ|frein | point|cadran|oreilles
//  SUITE='[…]' : la réponse à donner à chaque question, dans l'ordre ; "ok" (ou rien) = la bonne. CAS=n pour le foyer, la borne, le sac qui manque, le champ.
//  Formes : un nombre (pavé, repère, pelletées, minutes du livret, cran) ; [x,y(,z)] (mélange, règles du point) ; "7/12" (sac qui manque) ;
//           "=E.r*2" (calculée dans la page : E l'épreuve, N les nombres de la consigne, Q(sel) les éléments) ; {"s":1,"n":14} (cadran) ; {"sur":0,"d":2} (trois oreilles : sur la première droite tracée, à 2 m du centre) ; {"loin":[x,y]}
const EP=process.env.EP||'melange',CAS=+(process.env.CAS||0),SUITE=JSON.parse(process.env.SUITE||'[]'),MAX=+(process.env.MAX||40);
const CH5={melange:['machine5',-3.4,7.6],cuves:['machine5',3.4,5.9],graphes:['chiffres',0,6.6],moyenne:['chiffres',0,6.6],jauge:['chiffres',4.7,6.5]},GARE=['horaires','pente','foyer','plan'],TOITS=['equilibre','palier','manque','para','tri','champ','frein'];
export default async({p,photo,dodo})=>{
 await p.evaluate(async([EP,CAS,CH5,GARE,TOITS])=>{const j=window.jeu,J=j.J;j.presse=1;Object.assign(J.S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:CH5[EP]||GARE.includes(EP)||TOITS.includes(EP)?5:6});j.C1.connaitre();document.querySelector('#titre').hidden=true;let r;
  if(CH5[EP]){const[l,x,y]=CH5[EP];await J.entrer(l,[x,y],4);J.jouer(false);J.muet=true;const m=await import('./moteur/'+EP+'.js'),C=await J.lire('chapitre5'),M=j.M,g=M.e.vie.gens,G=C.mesures,loin=(n,a,b)=>{if(g[n]){g[n].occupe=true;g[n].route=null;g[n].poser(a,b)}};if(l=='machine5'){loin('porteur',10.2,4.9);loin('apprentie',9.4,4.6);loin('ancien',-2.2,5.8);loin('tison',-1.4,5.2)}
   if(EP=='melange'){g.firmin.occupe=true;r=m.melange(M,C.melange,G,{firmin:g.firmin})}if(EP=='cuves')r=m.cuves(M,C.cuves,G,{odette:g.odette});if(EP=='graphes')r=m.graphes(M,C.graphes);if(EP=='moyenne')r=m.moyenne(M,C.moyenne,G);if(EP=='jauge'){loin('essuie',10,5);r=m.jauge(M,C.jauge,G)}}
  else if(GARE.includes(EP)){await J.entrer('ligne5',[-26,-9.8],0);J.jouer(false);J.muet=true;const m=await import('./moteur/gare.js'),C=await J.lire('voyage5'),V=await J.lire('voyages/ligne5');if(EP=='horaires')r=m.horaires(C.horaires);if(EP=='pente')r=m.pente(C.pente);if(EP=='foyer')r=(async()=>{let a,i=CAS;do a=await m.foyer(C.pente,i++,8);while(!a.ok);return a})();/* comme dans le voyage : on recompte, avec une autre règle, tant que le compte est faux */if(EP=='plan')r=m.plan(C.plan,V,V.bornes[CAS%3])}
  else if(TOITS.includes(EP)){await J.entrer('toits5',[-18,-2.95],2);J.jouer(false);J.muet=true;const m=await import('./moteur/perches.js'),C=await J.lire('toits5'),rien=async()=>{};if(EP=='equilibre')r=m.equilibre(C.monte,rien);if(EP=='palier')r=m.palier(C.monte);if(EP=='manque')r=m.manque(C.monte,CAS,rien);if(EP=='para')r=m.para(C.panneaux);if(EP=='tri')r=m.tri(C.panneaux);if(EP=='champ')r=m.champ(C.panneaux,CAS);if(EP=='frein')r=m.frein(C.frein,{lancer:rien})}
  else{const C=await J.lire('chapitre6');if(EP=='point'){await J.entrer('navire6',[0,-1.6],4);J.jouer(false);J.muet=true;r=(await import('./moteur/point.js')).point(C.point)}
   if(EP=='cadran'){await J.entrer('sommet6',[0,13.6],0);J.jouer(false);J.muet=true;r=(await import('./moteur/cadran.js')).cadran(C.cadran)}
   if(EP=='oreilles'){await J.entrer('sommet6',[-5.9,-4.6],2);J.jouer(false);J.muet=true;r=(await import('./moteur/oreilles.js')).oreilles(j.M,C.oreilles,{heros:j.M.heros})}}
  window.fini=null;r.then(v=>window.fini=['ok',typeof v=='object'?{rates:v?.rates,ok:v?.ok,n:v?.n}:v],x=>window.fini=['ERREUR',x.stack])},[EP,CAS,CH5,GARE,TOITS]);await dodo(900);await photo('debut');
 let k=0,n=0,der='';const t0=Date.now(),texte=()=>p.evaluate(()=>(document.querySelector('#outil .texte')?.textContent||'').trim());
 while(Date.now()-t0<85000&&n<MAX){const f=await p.evaluate(()=>window.fini);if(f){console.log(EP,((Date.now()-t0)/1000).toFixed(0)+'s',JSON.stringify(f).slice(0,300));break}
  const s=await p.evaluate(async a=>{const q=s=>document.querySelector('#outil '+s),E=window.jeu.epreuve?.(),go=q('.go'),w=window.wf??={},pause=n=>new Promise(r=>setTimeout(r,n));
   const b=[...document.querySelectorAll('#outil .rangee .gros:not(.go)')].find(b=>!b.hidden&&b.offsetParent&&!b.disabled);if(b){const t=b.textContent;b.click();return{b:t}}
   if(!E)return null;const g=E.genre,ok=a==null||a=='ok',pret=go&&!go.hidden;
   // "=…" : une réponse calculée dans la page. E : l'épreuve ; N : les nombres de la consigne ; Q(sel) : les éléments de la page
   if(typeof a=='string'&&a[0]=='='){const N=((q('.texte')?.textContent||'').match(/\d+(,\d+)?/g)||[]).map(x=>+x.replace(',','.')),Q=s=>[...document.querySelectorAll(s)];a=new Function('E','N','Q','return '+a.slice(1))(E,N,Q)}
   const taper=v=>{const P=q('.pave4');if(!P)return false;for(let i=0;i<5;i++)P.querySelector('[data-n="x"]').click();for(const c of String(v).replace('.',','))P.querySelector(`[data-n="${c}"]`).click();return true},valider=()=>{if(go.disabled)return{attente:g+' : bouton grisé'};go.click();return{r:g+' '+(ok?'juste':JSON.stringify(a))}};
   // --- chapitre 5 ---
   if(g=='pave'){if(!E.v.e.isConnected||!pret)return null;E.v.poser(ok?E.r:a);return valider()}
   if(g=='melange'){if(!q('.verse5')||q('.verse5').classList.contains('fige')||!pret)return null;(ok?E.but:a).forEach((v,k)=>E.mettre(k,v));return valider()}
   if(g=='repere'){if(!pret||go.disabled)return null;E.mR(ok?E.r:a);await pause(250);return valider()}
   if(g=='echelle'){if(!pret)return null;if(w.ech!==q('.texte').textContent){w.ech=q('.texte').textContent;E.regler();await pause(350)}go.click();return{r:'échelle'}}
   if(g=='choix'){if(!E.b.isConnected||!E.b.offsetParent)return null;E.b.click();return{r:'choix juste'}}
   // --- le train ---
   if(g=='tri_glisse'||g=='para_glisse'){if(w.gl===E.resoudre)return null;w.gl=E.resoudre;E.resoudre();return{r:g}}
   if(['arrivee','planche','essai'].includes(g)||ok&&E.resoudre){if(!pret)return null;E.resoudre();return{r:g+' juste'}}
   if(['attente','tableau','plan','para','tri'].includes(g)){if(!pret||!taper(a))return null;return valider()}
   if(g=='livret'){if(!pret)return null;for(let i=0;i<a;i++)dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));await pause(80);return valider()}
   if(g=='foyer'){if(!pret)return null;for(let i=0;i<a;i++)q('.pelle5').click();await pause(80);return valider()}
   // --- les toits ---
   if(g=='palier'){if(!pret)return null;const B=[...document.querySelectorAll('#outil .bande5')];fin:for(let i=0;i<5;i++){for(let k=0;k<5;k++){if(q('.etat5').classList.contains('oui'))break fin;B[1].click()}B[0].click()}await pause(60);if(!taper(a))return{attente:'palier : pas de pavé'};return valider()}
   if(g=='manque'){if(!pret)return null;const c=[...document.querySelectorAll('#outil .choix5 .sac5')].find(x=>[...x.querySelectorAll('.frac i')].map(i=>i.textContent).join('/')==a);if(!c)return{attente:'manque : pas de sac '+a};c.click();return valider()}
   if(g=='colis'||g=='nael'){if(!pret)return null;const B=document.querySelectorAll('#outil .poulie5 .minutes5 button'),lu=()=>+q('.cadran5 output').textContent.replace(',','.');for(let i=0;i<40&&lu()!=a;i++)B[lu()<a?1:0].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})),dispatchEvent(new PointerEvent('pointerup'));await pause(60);return valider()}
   // --- chapitre 6 ---
   if(g=='point'){if(!pret)return null;const v=ok?E.juste:a;E.poser(0,v[0]);E.poser(1,v[1]);await pause(120);return valider()}
   if(g=='cadran'){if(!pret)return null;E.donner(ok?E.e:a.s*a.n);await pause(120);return valider()}
   if(g=='chercher'){if(w.ch===E.A[0])return null;w.ch=E.A[0];const[A,B]=[E.A,E.B],m=[(A[0]+B[0])/2,(A[1]+B[1])/2],u=[-(B[1]-A[1]),B[0]-A[0]],l=Math.hypot(...u);for(const t of[-2,0,2]){E.va([m[0]+u[0]/l*t,m[1]+u[1]/l*t]);await pause(250)}return{r:'chercher'}}
   if(g=='compas'){if(!pret)return null;const r=Math.ceil(E.d)/2+.5;E.regler(0,r);E.regler(1,r);await pause(120);go.click();return{r:'compas juste'}}
   if(g=='trois'){if(!E.pret){if(w.tr!==E.c[0]){w.tr=E.c[0];E.tracer(0);await pause(900);E.tracer(1)}return null}if(w.tr2===E.c[0])return null;w.tr2=E.c[0];await pause(500);let pt=E.c;
     if(!ok&&a.loin)pt=a.loin;if(!ok&&a.sur!=null){const[A,B]=[[0,1],[1,2],[0,2]][a.sur].map(i=>E.K[i]),u=[-(B[1]-A[1]),B[0]-A[0]],l=Math.hypot(...u);pt=[E.c[0]+u[0]/l*a.d,E.c[1]+u[1]/l*a.d]}E.ici(pt);return{r:'trois '+(ok?'juste':JSON.stringify(a))}}
   return null},SUITE[k]).catch(e=>({attente:'ERR '+e.message.slice(0,300)}));
  if(!s){await dodo(180);continue}
  if(s.b){const t=await texte();/* la phrase qu'on quitte */if(t!=der)console.log('   [',s.b,']');der=t;await dodo(350);continue}
  if(s.attente){console.log('  …',s.attente);await dodo(400);continue}
  k++;n++;await dodo(+process.env.LENT||900);const t=await texte();console.log(String(k).padStart(2,'0'),s.r,'→',t.slice(0,330));await photo(String(k).padStart(2,'0')+'_'+s.r.replace(/[^\wéàèç]+/g,'_').slice(0,24));await dodo(150)}
 /* MAX atteint : on passe la phrase et on photographie la question suivante, avant d'y répondre */if(n>=MAX){await p.evaluate(()=>[...document.querySelectorAll('#outil .rangee .gros:not(.go)')].find(b=>!b.hidden&&b.offsetParent)?.click());await dodo(1500);await photo('question')}
 await dodo(300)};
