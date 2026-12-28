// La grande luge de Givrepic : elle descend toute seule, on la penche à droite ou à gauche (elle suit le pointeur, la manette ou les flèches),
// et l'on tire la corde pour freiner (le bouton, la flèche du haut, ou le pointeur ramené derrière soi).
// La piste (contenu/voyages/piste4.json) descend vers le sud en trois tronçons. Chaque tronçon a quatre rangées de trois portes numérotées :
// une seule suit la règle du jour (contenu/cimes4.json, « piste »). Une mauvaise porte : de la poudreuse. Trois : on reprend le tronçon, avec d'autres numéros.
// En haut de l'écran, la règle et les trois numéros de la prochaine rangée restent affichés.
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {$,el,UI,melanger} from './interface.js';import {chose} from './voyage.js';
const PI=Math.PI,mille=n=>n.toLocaleString('fr-FR');
export async function luge(J,e,V,D){const M=J.M,P=e.P,k=P.k,MES=await J.lire('voyages/cimes_objets'),tF=await T.Assets.load('images/effets/fumee.webp');
  const axe=y=>{const q=Math.max(0,Math.min(V.axe.length-1.001,V.nord-y)),i=Math.floor(q),f=q-i;return V.axe[i][1]+(V.axe[i+1][1]-V.axe[i][1])*f},C=V.couloirs,BORD=V.demi-.7;
  const img=await chose(e,'luge_0',MES.luge_0);
  const R={x:axe(V.depart),y:V.depart,v:0,vx:0,t:0,neige:0,rates:0,actif:false,passagers:[],troncon:0,rang:0,toile:false,auto:null,e,tirage:[0,0,0]};
  // ---- les portes : trois par rangée, leur numéro sur la planche ----
  const portes=[];for(const[t,L]of V.rangs.entries())for(const[r,y]of L.entries())for(const[c,dx]of C.entries()){const x=axe(y)+dx,o=await e.objet('images/objets/porte.webp',x,y,MES.porte.haut,{pied:MES.porte.pied});const et=UI.etiquette('<b></b>',()=>[x,y,1.52],'num_planche4');et.voir=false;portes.push({t,r,c,x,y,o,et})}
  const rangee=(t,r)=>portes.filter(p=>p.t==t&&p.r==r);
  // un tronçon reçoit quatre rangées de sa réserve ; à chaque reprise, les suivantes
  const tirer=t=>{const pool=D.troncons[t],n0=R.tirage[t];R.tirage[t]+=4;R.rangs=[0,1,2,3].map(i=>pool[(n0+i)%pool.length]);R.rangs.forEach((q,r)=>rangee(t,r).forEach(p=>{p.et.e.innerHTML=`<b>${mille(q.n[p.c])}</b>`;p.et.e.className='num_planche4';p.et.voir=true}));for(const p of portes)if(p.t!=t)p.et.voir=false};
  // ---- le panneau : la règle, les trois numéros qui viennent, la neige, le frein ----
  $('#luge4')?.remove();const hud=el(`<div id="luge4" hidden><div class="consigne4"><small>${D.regle}</small><b></b></div><div class="trois4"><i></i><i></i><i></i></div><div class="neige4" aria-label="${D.neige}"><span></span><span></span><span></span></div><p class="dit4"></p><button class="frein4">${D.frein}</button></div>`);document.body.append(hud);
  const dit=hud.querySelector('.dit4'),frein=hud.querySelector('.frein4');let tdit=0;const dire=(t,cl='',duree=2.2)=>{dit.textContent=t;dit.className='dit4 '+cl+(t?' vu':'');tdit=duree};
  // pourquoi cette porte était mauvaise : la somme des chiffres (pour 3 et 9) ou le dernier chiffre (pour 2, 5 et 10)
  const pourquoi=(n,q)=>{const d=q.r.find(d=>n%d),C=(''+n).split('');return!d||!D.car_somme?'':' '+UI.remplir(d==3||d==9?D.car_somme:D.car_fin,{n:mille(n),s:C.join(' + '),t:C.reduce((a,b)=>a+ +b,0),u:n%10,d})};
  const regle=q=>D.multiple+q.r.join(D.et),afficher=()=>{const q=R.rangs?.[R.rang];hud.classList.toggle('vide4',!q);if(q){hud.querySelector('.consigne4 b').textContent=regle(q);[...hud.querySelectorAll('.trois4 i')].forEach((b,i)=>b.textContent=mille(q.n[i]))}[...hud.querySelectorAll('.neige4 span')].forEach((s,i)=>s.classList.toggle('pleine',i<R.neige));hud.classList.toggle('toile4',!!R.toile)};
  const main={b:false,c:false},H=[[frein,'pointerdown',ev=>{main.b=true;ev.preventDefault()}],[frein,'pointerup',()=>main.b=false],[frein,'pointerleave',()=>main.b=false],[frein,'pointercancel',()=>main.b=false],[window,'keydown',ev=>{if(R.actif&&ev.code=='Space'){main.c=true;ev.preventDefault()}}],[window,'keyup',ev=>{if(ev.code=='Space')main.c=false}],[window,'blur',()=>{main.b=main.c=false}]];for(const[o,n,f]of H)o.addEventListener(n,f);
  // ---- la neige que l'on soulève ----
  const bouffees=Array.from({length:30},()=>{const s=P.lueur(tF,0,0,k,0xffffff,0,'normal');s.zIndex=3;return{s,t:9,vie:1}});
  const gicler=(x,y,vx,vy,r,a,vie)=>{const b=bouffees.find(q=>q.t>=q.vie);if(b)Object.assign(b,{t:0,vie,x,y,z:.1,vx,vy,r,a})};
  const neige=dt=>{for(const b of bouffees){if(b.t>=b.vie){b.s.visible=false;continue}b.t+=dt;const f=b.t/b.vie;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=dt*(1.1-f*1.6);b.s.visible=true;b.s.zIndex=100+(P.K.nord-b.y)*10-.4;b.s.position.set(P.X(b.x),P.Y(b.y,Math.max(0,b.z)));b.s.width=b.s.height=b.r*k*(1+f*1.6);b.s.alpha=b.a*(1-f)}};
  // ---- le dessin ----
  // Une seule image, qui tourne en douceur autour du siège : la luge et ses passagers penchent ensemble, et tremblent un peu avec la vitesse.
  // cap : l'angle de la luge ; il suit la vitesse de côté avec un peu de retard. penche : le corps se couche vers l'intérieur du virage.
  const tourner=(m,d,X,Y)=>{const c=Math.cos(d),n=Math.sin(d),b=-P.s*n,g=n/P.s;m.setFromMatrix(new m.localTransform.constructor(c,b,g,c,X-c*X-g*Y,Y-b*X-c*Y))};
  const pencher=(a,t)=>{const m=a.m;if(!m||m.destroyed)return;const X=P.X(a.x),Y=P.Y(a.y,a.z);m.pivot.set(X,Y);m.position.set(X,Y);m.rotation=t},droit=a=>{const m=a?.m;if(m&&!m.destroyed){m.pivot.set(0,0);m.position.set(0,0);m.rotation=0}};
  R.cap=R.penche=R.saut=0;const dessiner=(dt=0)=>{const k1=Math.min(1,dt*7),k2=Math.min(1,dt*4.5);R.cap+=(Math.atan2(R.vx,Math.max(2.4,R.v))*.62-R.cap)*k1;R.penche+=(R.vx*.05-R.penche)*k2;
    const f=Math.min(1,R.v/5),saut=f*(.022*Math.sin(R.t*17)+.016*Math.sin(R.t*29+1)),z=.02+Math.max(0,saut);img.poser(R.x,R.y,z);tourner(img.m,-R.cap,P.X(R.x),P.Y(R.y,z));const zi=img.m.zIndex,c=Math.cos(R.cap),n=Math.sin(R.cap);
    R.passagers.forEach((p,i)=>{const a=p.a,dx=p.dx||0;a.poser(R.x+dx*c-p.dy*n,R.y+p.dy*c+dx*n,p.dz+saut*(1.3+i*.3));a.px=a.x;a.py=a.y;a.sol=p.dz;a.dir=a.vise=0;pencher(a,R.penche*(1+i*.25)+f*.018*Math.sin(R.t*13+i*1.7))});img.m.zIndex=zi-9;if(R.suit){R.suit.x=axe(R.y-3)*.55+R.x*.45;R.suit.y=R.y-3.4}};
  // ---- le mouvement ----
  let dir=null,vise=null; // la direction (clavier, manette), ou le point du monde que le pointeur tient
  R.maj=dt=>{R.t+=dt;if(window.jeu?.presse)dt*=3;neige(dt);if(tdit>0){tdit-=dt;if(tdit<=0)dit.classList.remove('vu')}if(!R.actif){dessiner(dt);return}
    const T_=R.troncon,ys=V.rangs[T_],fin=T_<2?V.replats[T_+1]:V.fin,qn=R.rangs[R.rang];let cx=0,serre=main.b||main.c;
    if(R.auto){const but=qn?axe(ys[R.rang])+C[R.auto=='neige'||R.auto=='rate'&&!R.rates?(qn.bon+1)%3:qn.bon]:axe(R.y-2);cx=Math.max(-1,Math.min(1,(but-R.x)*1.6));serre=qn&&Math.abs(but-R.x)>.9&&R.y-ys[R.rang]<2.6}
    else if(dir){cx=dir[0]*(dir[2]??1);if(dir[1]>.55&&Math.abs(dir[0])<.7)serre=true}else if(vise){cx=Math.max(-1,Math.min(1,(vise[0]-R.x)*.9));if(vise[1]>R.y+1.4)serre=true}
    // l'allure : la pente tire, la corde retient ; à la fin du tronçon, la luge s'arrête toute seule
    const reste=R.y-fin,vmax=R.enfonce>0?.5:serre?D.lent:D.vitesses[T_],vfin=Math.sqrt(Math.max(0,2*1.6*reste))+.15,va=R.rang>=4?Math.min(vmax,vfin):vmax;R.v+=(va-R.v)*Math.min(1,dt*(va<R.v?3.2:1.15));R.enfonce=Math.max(0,(R.enfonce||0)-dt);
    R.vx+=(cx*3.3*(.5+R.v/4)-R.vx)*Math.min(1,dt*6);const y0=R.y;R.y-=R.v*dt;R.x+=R.vx*dt;{const a=axe(R.y);if(R.x>a+BORD){R.x=a+BORD;R.vx=Math.min(0,R.vx)}if(R.x<a-BORD){R.x=a-BORD;R.vx=Math.max(0,R.vx)}}
    hud.classList.toggle('serre4',!!serre);if(R.v>.8&&Math.random()<dt*(5+R.v*3+Math.abs(R.vx)*6))gicler(R.x+(Math.random()-.5)*.7,R.y+.7,(Math.random()-.5)*1.4-R.vx*.3,R.v*.25,.5+Math.random()*.5,.3,.7);
    if(serre&&R.v>.7&&Math.random()<dt*14)gicler(R.x+(Math.random()-.5)*.9,R.y-.5,(Math.random()-.5)*2.4,-R.v*.4,.7,.42,.6);
    // une rangée : par quelle porte est-on passé ?
    if(qn&&y0>ys[R.rang]&&R.y<=ys[R.rang]){const a=axe(ys[R.rang]),c=C.reduce((m,dx,i)=>Math.abs(R.x-a-dx)<Math.abs(R.x-a-C[m])?i:m,0),L=rangee(T_,R.rang),ok=c==qn.bon;L.forEach(p=>p.et.e.classList.add(p.c==qn.bon?'juste4':p.c==c?'faux4':'passe'));
      if(ok){Sons.bruit('juste',.45,1.2);dire(D.bonne,'juste4')}else if(R.toile){R.toile=false;Sons.bruit('objet',.5,.7);R.enfonce=.5;dire(D.toile,'toile')}
      else{R.neige++;R.rates++;R.enfonce=1.3;Sons.bruit('rate',.5);Sons.bruit('pas',.5,.5);dire(D.mauvaise+pourquoi(qn.n[c],qn),'faux4',4.2);for(let n=0;n<12;n++)gicler(R.x+(Math.random()-.5)*1.4,R.y-.4,(Math.random()-.5)*4,-1-Math.random()*2,1+Math.random(),.6,1)}
      R.rang++;afficher();if(R.neige>=3&&R.fini){const f=R.fini;R.fini=null;R.actif=false;R.v=0;R.vx=0;f({ok:false})}}
    if(R.fini&&R.rang>=4&&reste<.12){const f=R.fini;R.fini=null;R.actif=false;R.v=0;R.vx=0;R.y=fin;f({ok:true})}
    dessiner(dt)};
  // ---- ce que l'on demande à la luge ----
  R.poser=(y,x=axe(y))=>{R.y=y;R.x=x;R.v=R.vx=0;dessiner()};
  R.asseoir=(a,dy,dz=.3,geste,dx=0)=>{R.passagers=R.passagers.filter(p=>p.a!==a);R.passagers.push({a,dy,dz,dx});a.route=null;a.occupe=true;if(geste)a.jouer(geste);dessiner()};
  R.lever=(a,vers)=>{R.passagers=R.passagers.filter(p=>p.a!==a);droit(a);a.poser(vers[0],vers[1],0);a.px=a.x;a.py=a.y;a.sol=0;a.occupe=false;a.jouer(a.repos||'Idle')};
  // on descend le tronçon t : rend { ok } (faux : trois mauvaises portes)
  R.descendre=(t,{toile=false,suit=null}={})=>new Promise(fini=>{Object.assign(R,{troncon:t,rang:0,neige:0,toile,suit,fini,actif:true,enfonce:0});if(R.pret!==t)tirer(t);R.pret=null;afficher();hud.hidden=false;main.b=main.c=false;J.pilote=(dt,d,s)=>{dir=d;vise=s};dessiner()});
  // on montre les numéros du tronçon avant de partir ; la descente qui suit garde ceux-là
  R.apercu=t=>{if(R.pret===t)return;R.troncon=t;R.rang=0;R.neige=0;tirer(t);R.pret=t;afficher()};
  R.lacher=()=>{J.pilote=null;R.actif=false;hud.hidden=true;dir=vise=null};
  R.retirer=()=>{if(R.mort)return;R.mort=true;e.maj_=e.maj_.filter(f=>f!==R.maj);for(const[o,n,f]of H)o.removeEventListener(n,f);hud.remove();if(J.pilote)J.pilote=null;for(const p of R.passagers)droit(p.a);{const s=img.m.shader;img.m.destroy();s?.destroy()}for(const p of portes)p.et.retirer();for(const b of bouffees)b.s.destroy();if(window.jeu)delete window.jeu.luge};
  e.maj_.push(R.maj);dessiner();if(window.jeu)window.jeu.luge=R;return R}
