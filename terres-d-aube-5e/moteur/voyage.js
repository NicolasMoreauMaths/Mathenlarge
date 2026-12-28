// Les voyages. Entre deux lieux, on ne passe plus par un écran noir : on conduit quelque chose (un radeau, plus tard un train…) dans un pays qui a changé.
// La base commune : J.pilote reçoit les commandes à la place de la marche (jeu.js) ; les passagers sont posés sur le véhicule et le suivent.
// Ici, le radeau. On le pousse à la perche, le courant l'emporte, les rives et les roches l'arrêtent. Le loch compte les tours de sa roue : 0,5 m de diamètre, donc 1,57 m par tour.
// Le lit de la rivière est dans contenu/voyages/<lieu>.json (fabriqué par outils/carte_vive.py) ; les mesures des images dans contenu/voyages/objets.json.
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {$,el} from './interface.js';
export const TOUR=1.57;
const NOEUD=.42,RAYON=.85,PERCHE=3.0,EAU=-.42,PONT=EAU+.24,PI=Math.PI;
const tourne=(u,v,c)=>[u*Math.cos(c)-v*Math.sin(c),u*Math.sin(c)+v*Math.cos(c)],demi=a=>((a+PI/2)%PI+PI)%PI-PI/2,doux=t=>t*t*(3-2*t);
export async function radeau(J,e,V,{ou,cap=0,sacs=0,dist=0}={}){
  const M=J.M,P=e.P,O=await J.lire('voyages/objets'),[tR,tS,tP,tO]=await Promise.all(['radeau','sac','perche','onde'].map(n=>T.Assets.load(`images/objets/${n}.webp`)));
  const R={x:ou[0],y:ou[1],vx:0,vy:0,cap,amarre:true,sacs,dist,passagers:[],heurts:0,cmd:null,route:null,barre:null,surChoc:null,t:0,coup:0,phase:0,bouge:0,va:0,main:[0,-.3],niveau:()=>0};
  // --- le lit : le bras où l'on a le plus de marge donne la rive et le courant ---
  const BRAS=V.bras.filter(b=>!b.ferme).map(b=>b.points),RONDS=[...(V.roches||[]).map(q=>[...q,1]),...(V.quais||[]).map(q=>[...q,0])];
  const champ=R.champ=(x,y)=>{let m=null;for(const L of BRAS)for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l2)),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(x-px,y-py),la=a[2]+(b[2]-a[2])*t,marge=la-d;
      if(!m||marge>m.marge){const l=Math.sqrt(l2),k=.35+.65*Math.max(0,1-(d/la)**2);m={marge,px,py,d,cx:dx/l*(a[3]+(b[3]-a[3])*t)*NOEUD*k,cy:dy/l*(a[3]+(b[3]-a[3])*t)*NOEUD*k}}}return m};
  // --- les images : le radeau sous huit caps (il est le même retourné), les sacs, la perche ---
  const mr=O.radeau,wr=tR.source.pixelWidth/mr.n,hr=tR.source.pixelHeight,img=P.image(tR),k=P.k,sacsI=[0,1,2].map(()=>P.image(tS)),ms=O.sac,perche=new T.Sprite(tP);perche.anchor.set(0,.5);perche.visible=false;P.monde.addChild(perche);
  const LOGE=[[-.55,.58],[.72,.58],[1.05,.2]]; // où l'on pose les sacs : au fond, pour laisser le passage à qui tient la perche
  // Entre deux images du radeau (une tous les 22,5°), on tourne l'image à plat sur l'eau : il pivote sans à-coup.
  const pivoter=(d,X,Y)=>{const c=Math.cos(d),n=Math.sin(d),b=-P.s*n,g=n/P.s;img.setFromMatrix(new img.localTransform.constructor(c,b,g,c,X-c*X-g*Y,Y-b*X-c*Y))};
  const dessiner=()=>{const c=R.cap,pas_=Math.round(demi(c)/(PI/mr.n)),i=((pas_%mr.n)+mr.n)%mr.n,sec=R.coup>0?Math.sin(R.coup*40)*.05*R.coup/.3:0,dz=R.dz=R.niveau(R.x),X=P.X(R.x),Y=P.Y(R.y,EAU+dz+sec+.02*Math.sin(R.t*1.7)),c0=e.teinte(R.x,R.y);
    img.u.uCadre.set([i*wr,0,wr,hr]);img.u.uRect.set([X-mr.l*k/2,Y-mr.haut*k*mr.pied,mr.l*k,mr.haut*k]);pivoter(demi(c)-pas_*PI/mr.n,X,Y);img.u.uPied=P.profondeur(R.y-1.5);img.zIndex=100+(P.K.nord-(R.y+1.9))*10;img.u.uTeinte.set([c0[0],c0[1],c0[2],1]);
    sacsI.forEach((s,j)=>{s.visible=j<R.sacs;if(!s.visible)return;const[dx,dy]=tourne(...LOGE[j],c),x=R.x+dx,y=R.y+dy;s.u.uRect.set([P.X(x)-ms.l*k/2,P.Y(y,PONT+dz+sec)-ms.haut*k*ms.pied,ms.l*k,ms.haut*k]);s.u.uPied=P.profondeur(y-.3);s.zIndex=100+(P.K.nord-y)*10-.5;s.u.uTeinte.set([c0[0],c0[1],c0[2],1])});
    for(const p of R.passagers){const[dx,dy]=tourne(p.u,p.v,c),a=p.a;a.poser(R.x+dx,R.y+dy,PONT+dz+sec);a.px=a.x-(p.du||0);a.py=a.y;a.sol=PONT+dz;if(p.face!=null)a.vise=p.face;else a.vers(a.x+Math.cos(R.avant??c),a.y+Math.sin(R.avant??c))}};
  // --- l'eau : le sillage, les brins d'écume que le courant emporte (ils montrent où il est fort), l'écume des roches ---
  const ronds=[],onde=(x,y,r,a,vie,gr=2.4)=>{const s=ronds.find(q=>q.t>=q.vie)||(()=>{const s=new T.Sprite(tO);s.anchor.set(.5);s.zIndex=3;P.monde.addChild(s);const q={s};ronds.push(q);return q})();Object.assign(s,{x,y,r,a,vie,gr,t:0});return s}; // (s : le rond et son image)
  const brins=Array.from({length:34},()=>{const s=new T.Sprite(tO);s.anchor.set(.5);s.zIndex=2.5;P.monde.addChild(s);return{s,vie:0,t:1}}),semer=b=>{for(let n=0;n<8;n++){const x=R.x+(Math.random()-.5)*34,y=R.y+(Math.random()-.5)*20,c=champ(x,y);if(c.marge>.5){Object.assign(b,{x,y,t:0,vie:2.5+Math.random()*3});return}}b.vie=0};
  const eau=dt=>{for(const q of ronds){if(q.t>=q.vie){q.s.visible=false;continue}q.t+=dt;const f=q.t/q.vie,c=champ(q.x,q.y);q.x+=c.cx*dt;q.y+=c.cy*dt;const r=q.r*(1+f*q.gr)*k;q.s.visible=true;q.s.position.set(P.X(q.x),P.Y(q.y,EAU+R.niveau(q.x)));q.s.width=r*2;q.s.height=r*2*P.s;q.s.alpha=q.a*(1-f)**1.4}
    for(const b of brins){if(b.t>=b.vie){semer(b);if(!b.vie){b.s.visible=false;continue}}b.t+=dt;const c=champ(b.x,b.y);if(c.marge<.3){b.t=b.vie;b.s.visible=false;continue}b.x+=c.cx*dt;b.y+=c.cy*dt;const v=Math.hypot(c.cx,c.cy),f=b.t/b.vie;b.s.visible=true;b.s.position.set(P.X(b.x),P.Y(b.y,EAU+R.niveau(b.x)));b.s.rotation=-Math.atan2(c.cy*P.s,c.cx);b.s.width=(.5+v*.55)*k;b.s.height=.13*k;b.s.alpha=.5*Math.sin(f*PI)*Math.min(1,.25+v*.6)}
    R.ecume=(R.ecume||0)+dt;if(R.ecume>.55){R.ecume=0;for(const[x,y,r,roche]of RONDS)if(roche&&Math.abs(x-R.x)<20&&Math.random()<.5){const c=champ(x,y),v=Math.hypot(c.cx,c.cy)||1;onde(x+c.cx/v*r*.7,y+c.cy/v*r*.7,r*.5,.3+.25*Math.min(1,v/1.5),1.5,1.6)}}};
  // --- le loch, en bas de l'écran ---
  $('#loch')?.remove();const loch=el('<div id="loch" hidden><i></i><b>0</b><span>tours</span></div>');document.body.append(loch);R.loch=on=>{loch.hidden=!on};
  Object.defineProperty(R,'tours',{get:()=>Math.floor(R.dist/TOUR)});const afficherLoch=()=>{loch.firstElementChild.style.rotate=`${R.dist/TOUR*360%360}deg`;const n=R.tours;if(n!=R.vu){R.vu=n;loch.querySelector('b').textContent=n}};
  // --- le mouvement ---
  const cogne=(f,roche)=>{if(R.coup>0||f<.9)return;R.coup=.3;R.heurts+=roche?1:0;Sons.bruit(roche?'coup':'pas',Math.min(.5,.12+f*.1),roche?.8:.6);onde(R.x,R.y,.9,.6,.9,1.4);if(roche)R.surChoc?.(f)};
  R.maj=dt=>{R.t+=dt;R.coup=Math.max(0,R.coup-dt);eau(dt);if(R.amarre){R.cmd=null;R.va=0;dessiner();if(R.pilote){perche.visible=false;droit(R.pilote)}return}
    const c=champ(R.x,R.y);let px=0,py=0,f=0,d=R.cmd;R.cmd=null;if(R.route){const q=R.route[0];if(Math.hypot(q[0]-R.x,q[1]-R.y)<(q[2]||1.3)){R.route.shift();if(!R.route.length){R.route=null;const fin=R.finRoute;R.finRoute=null;fin?.()}}else d={vers:q}}
    if(d?.vers){const dx=d.vers[0]-R.x,dy=d.vers[1]-R.y,l=Math.hypot(dx,dy);if(l>.45){px=dx/l;py=dy/l;f=Math.min(1,l/2.4)}}else if(d){const l=Math.hypot(d.x,d.y)||1;px=d.x/l;py=d.y/l;f=d.f??1}
    const q=1-Math.exp(-dt/.5);const el_=R.pilote&&f>.05?.72+.62*Math.sin(Math.min(1,R.phase/.72)*PI):1;R.vx+=(c.cx+px*PERCHE*f*el_-R.vx)*q;R.vy+=(c.cy+py*PERCHE*f*el_-R.vy)*q;let x=R.x+R.vx*dt,y=R.y+R.vy*dt;
    const b=champ(x,y);if(b.marge<RAYON){const ux=(b.px-x)/(b.d||1),uy=(b.py-y)/(b.d||1),en=RAYON-b.marge;x+=ux*en;y+=uy*en;const vn=R.vx*ux+R.vy*uy;if(vn<0){R.vx-=ux*vn*1.25;R.vy-=uy*vn*1.25;cogne(-vn,0)}}
    for(const[rx,ry,rr,roche]of RONDS){const dx=x-rx,dy=y-ry,l=Math.hypot(dx,dy),m=rr+(roche?.62:RAYON*.9);if(l<m&&l>.001){const ux=dx/l,uy=dy/l;x=rx+ux*m;y=ry+uy*m;const vn=R.vx*ux+R.vy*uy;if(vn<0){R.vx-=ux*vn*1.45;R.vy-=uy*vn*1.45;cogne(-vn,roche)}}}
    if(R.barre?.(x,y)){x=R.x;y=R.y;R.vx*=-.2;R.vy*=-.2}
    R.dist+=Math.hypot(x-R.x,y-R.y);R.x=x;R.y=y;const v=Math.hypot(R.vx,R.vy);R.pousse=f>.05?[px,py]:null;
    // le cap : dans le sens où l'on pousse, sinon dans celui où l'on file ; le radeau est le même retourné, il ne fait jamais demi-tour
    const vise=f>.05?Math.atan2(py,px):v>.35?Math.atan2(R.vy,R.vx):null;if(vise!=null){R.va+=(demi(vise-R.cap)*3-R.va)*(1-Math.exp(-dt*5));R.avant=vise}else R.va*=Math.exp(-dt*3);R.cap+=R.va*dt;
    R.bouge+=v*dt;if(R.bouge>1.5){R.bouge=0;const wx=R.vx/v,wy=R.vy/v;onde(R.x-wx*1.3,R.y-wy*1.3,.5,.42,1.3);if(v>1.2)for(const g of[-1,1])onde(R.x+wx*.9-wy*g*.95,R.y+wy*.9+wx*g*.95,.22,.4,1.1,3)}
    // la perche : on la plante, on pousse, on la relève
    const h=R.pilote;if(h){if(R.pousse){const av=R.phase;R.phase=(R.phase+dt/1.05)%1;if(R.phase<av){Sons.bruit('eau',.12,.9+Math.random()*.3);onde(R.x-px*1.5,R.y-py*1.5,.25,.5,.8,1.8)}}else R.phase=0;placer_(dt,h)}
    dessiner();poser();afficherLoch();M.regard=[R.vx*.9,R.vy*.9];if(R.attente?.si()){const a=R.attente;R.attente=null;a.fait()}};
  // Qui tient la perche se met à l'arrière (on pousse toujours vers l'arrière) : si l'on repart dans l'autre sens, il traverse le radeau en marchant.
  const placer_=(dt,h)=>{const p=R.passagers.find(q=>q.a===h);if(!p)return;const a=R.pousse?Math.atan2(R.pousse[1],R.pousse[0]):null;if(a!=null){const g=Math.cos(a-R.cap);if(Math.abs(g)>.3)R.bout=g>0?-.88:.88}const but=R.bout??p.u,d=but-p.u,m=Math.sign(d)*Math.min(Math.abs(d),dt*1.9);p.du=m;p.u+=m;p.v+=(-.3-p.v)*(1-Math.exp(-dt*4));h.jouer(Math.abs(d)>.06?'Walking_A':h.repos||'Idle')};
  // Le corps accompagne la poussée : il se penche sur la perche, puis se redresse.
  const pencher=(a,t)=>{const m=a.m;if(!m||m.destroyed)return;const X=P.X(a.x),Y=P.Y(a.y,a.z);m.pivot.set(X,Y);m.position.set(X,Y);m.rotation=t},droit=a=>{const m=a?.m;if(m&&!m.destroyed){m.pivot.set(0,0);m.position.set(0,0);m.rotation=0}};
  const poser=()=>{const h=R.pilote;perche.visible=!!h&&!R.amarre;if(!perche.visible){if(h)droit(h);return}const p=R.pousse,ph=R.phase,dz=R.dz||0,suit=.16;
    // la perche passe à côté du corps, du côté que l'on voit : jamais devant le visage
    let lx=.36,ly=-.1,tx=.4,ty=-.12,tz=PONT+.02,gz=PONT+.8,pen=0;
    if(p){h.vers(h.x+p[0],h.y+p[1]);let nx=p[1],ny=-p[0];if(ny>.05||Math.abs(ny)<=.05&&nx<0){nx=-nx;ny=-ny}const pousse=ph<.72,g=pousse?doux(ph/.72):1-doux((ph-.72)/.28),l=.8+1.15*g,la=.3+.2*Math.abs(p[1]);lx=nx*la+p[0]*.14;ly=ny*la+p[1]*.14;tx=nx*(la+.1)-p[0]*l;ty=ny*(la+.1)-p[1]*l;tz=EAU-.3+(pousse?0:Math.sin((ph-.72)/.28*PI)*.55);gz=PONT+.86-.16*g;pen=p[0]*(.13*Math.sin(g*PI*.5)-.02)}
    const M_=R.tenue||=[lx,ly,gz,tx,ty,tz,0];[lx,ly,gz,tx,ty,tz,pen].forEach((v,i)=>M_[i]+=(v-M_[i])*(p?.34:suit));
    const X1=P.X(h.x+M_[0]),Y1=P.Y(h.y+M_[1],M_[2]+dz),X0=P.X(h.x+M_[3]),Y0=P.Y(h.y+M_[4],M_[5]+dz);perche.position.set(X0,Y0);perche.rotation=Math.atan2(Y1-Y0,X1-X0);perche.width=2.5*k;perche.height=3*k*tP.source.pixelHeight/tP.source.pixelWidth;perche.zIndex=h.m.zIndex+(p&&p[1]<-.4?-.4:.4);pencher(h,M_[6])};
  // --- embarquer, accoster ---
  R.monter=(a,u,v,face=null)=>{R.passagers=R.passagers.filter(p=>p.a!==a);R.passagers.push({a,u,v,face});a.route=null;a.occupe=true;a.jouer(a.repos||'Idle');dessiner()};
  R.descendre=a=>{R.passagers=R.passagers.filter(p=>p.a!==a);a.occupe=false};
  const saut=(a,de,vers,z0,z1,ms=420)=>new Promise(r=>{const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms),q=doux(t);a.poser(de[0]+(vers[0]-de[0])*q,de[1]+(vers[1]-de[1])*q,z0+(z1-z0)*q+.35*Math.sin(t*PI));a.px=a.x;a.py=a.y;a.sol=z0+(z1-z0)*q;t<1?requestAnimationFrame(pas):r()};a.vers(...vers);pas()});
  R.sauter=async(a,u,v,face=null)=>{const[dx,dy]=tourne(u,v,R.cap);a.occupe=true;a.route=null;Sons.bruit('pas',.3);await saut(a,[a.x,a.y],[R.x+dx,R.y+dy],a.z||0,PONT);R.monter(a,u,v,face)};
  R.quitter=async(a,vers,z=0)=>{R.passagers=R.passagers.filter(p=>p.a!==a);Sons.bruit('pas',.3);await saut(a,[a.x,a.y],vers,PONT,z);a.poser(vers[0],vers[1]);a.sol=0;a.px=a.x;a.py=a.y;a.occupe=false;a.jouer(a.repos||'Idle')};
  // On tient la perche : les commandes vont au radeau.
  R.piloter=on=>{R.pilote=on?M.heros:null;J.pilote=on?(dt,dir,suit)=>{const r=window.jeu?.robot;R.cmd=r?{vers:r}:dir?{x:dir[0],y:dir[1],f:dir[2]}:suit?{vers:suit}:null}:null;M.large=on?1.25:false;R.loch(!!on||R.dist>0);if(!on){M.regard=null;perche.visible=false;droit(M.heros);M.heros?.jouer(M.heros.repos||'Idle')}else R.tenue=null};
  R.larguer=()=>{R.amarre=false};
  R.amarrer=(p,capFin=R.cap,ms=800)=>new Promise(r=>{R.amarre=true;R.vx=R.vy=0;R.route=null;const x0=R.x,y0=R.y,c0=R.cap,dc=demi(capFin-c0),t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms),q=doux(t);R.x=x0+(p[0]-x0)*q;R.y=y0+(p[1]-y0)*q;R.cap=c0+dc*q;t<1?requestAnimationFrame(pas):r()};pas()});
  // Le radeau va tout seul d'un point à l'autre (une scène, ou un joueur automatique).
  R.aller=L=>new Promise(r=>{R.amarre=false;R.route=L.map(q=>[...q]);R.finRoute=r});
  R.jusqua=si=>new Promise(fait=>{R.attente={si,fait}});
  R.onde=onde;R.retirer=()=>{if(R.fini)return;R.fini=true;e.maj_=e.maj_.filter(f=>f!==R.maj);for(const o of[img,...sacsI]){const s=o.shader;o.destroy();s?.destroy()}perche.destroy();for(const q of[...ronds,...brins])q.s.destroy();loch.remove();if(J.pilote)R.piloter(false);M.large=false;if(window.jeu)delete window.jeu.radeau};
  e.maj_.push(R.maj);dessiner();if(window.jeu)window.jeu.radeau=R;return R}
// Une image posée dans le monde, à une ou plusieurs vues côte à côte : la roue du moulin, la porte de l'écluse, un poisson. m : {l, haut, pied, n} en mètres (contenu/voyages/objets.json).
export async function chose(e,nom,m,{sol=false}={}){const P=e.P,t=await T.Assets.load(`images/objets/${nom}.webp`),n=m.n||1,col=m.col||n,w=t.source.pixelWidth/col,h=t.source.pixelHeight/Math.ceil(n/col),img=P.image(t),k=P.k,o={m:img,x:0,y:0,z:0,i:0,
  poser(x,y,z=0,i=o.i){Object.assign(o,{x,y,z,i});const j=((i%n)+n)%n;img.u.uCadre.set([(j%col)*w,Math.floor(j/col)*h,w,h]);img.u.uRect.set([P.X(x)-m.l*k/2,P.Y(y,z)-m.haut*k*m.pied,m.l*k,m.haut*k]);img.u.uPied=sol?0:P.profondeur(y-(m.fond||0));img.zIndex=sol?1.6:100+(P.K.nord-y)*10;const c=e.teinte(x,y);img.u.uTeinte.set([c[0],c[1],c[2],1])}};return o}
