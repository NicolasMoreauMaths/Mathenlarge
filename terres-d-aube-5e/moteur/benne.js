// La benne de la télébenne des Cimes : une caisse de planches pendue à un câble, que l'on fait avancer à la manivelle.
// Trois gares (contenu/voyages/cimes4.json : gare, relais, col), deux portées. Un seul geste : maintenir (la manivelle tourne), lâcher.
//  - Les rafales s'annoncent (la neige file, le vent siffle). Avancer dans la rafale fait balancer la benne ; trop de balancement, et le frein de secours la fait reculer.
//  - Le givre arrête les galets. On maintient : Tison souffle sa flamme. Une rafale l'éteint.
// Les réglages de chaque portée sont dans contenu/cimes4.json (« benne »). Les images : outils/objets_cimes.py.
import * as T from '../lib/bibliotheques.js';import {Sons} from './sons.js';import {$,el,ico} from './interface.js';import {chose} from './voyage.js';
const PI=Math.PI,doux=t=>t*t*(3-2*t),BRAS=2.62,FLECHE=.55,AMAX=.3,VIT=1.55,entre=([a,b])=>a+Math.random()*(b-a);
export async function benne(J,e,V,B){const M=J.M,P=e.P,k=P.k,MES=await J.lire('voyages/cimes_objets'),ST=[V.gare.ou,V.relais.ou,V.col.ou],HC=V.cable;
  const[tHalo,tFlam,tFum,tEto]=await Promise.all(['halo','flame_05','fumee','star_08'].map(n=>T.Assets.load(`images/effets/${n}.webp`)));
  const cab=await chose(e,'benne',MES.benne),dv=await chose(e,'benne_dv',MES.benne_dv),sacs=await Promise.all([[-.5,.0],[.05,.1],[.55,-.02]].map(async q=>{const o=await e.objet('images/objets/sac.webp',0,0,.95,{pied:.643,visible:false});o.q=q;o.m.u.uTeinte.set([.5,.45,.42,1]);return o}));
  const R={i:0,u:0,v:0,A:0,ph:0,t:0,vent:0,etat:'calme',reste:2,freins:0,eteints:0,passagers:[],actif:false,charge:0,tenu:false,auto:null,fini:null,e};
  // ---- le câble : d'un ancrage à l'autre, par les trois portiques ; il plie un peu sous la benne ----
  const sur=(i,u)=>{const a=ST[i],b=ST[i+1];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,HC-FLECHE*4*u*(1-u)]},long=i=>Math.hypot(ST[i+1][0]-ST[i][0],ST[i+1][1]-ST[i][1]),dir=i=>{const l=long(i);return[(ST[i+1][0]-ST[i][0])/l,(ST[i+1][1]-ST[i][1])/l]};
  const fil=new T.Graphics(),gel=new T.Graphics();fil.zIndex=3940;gel.zIndex=3941;P.monde.addChild(fil,gel);
  const cable=()=>{fil.clear();const d0=dir(0),d1=dir(1),pts=[[ST[0][0]-d0[0]*3.4,ST[0][1]-d0[1]*3.4,.25]];for(const i of[0,1])for(let n=0;n<=16;n++){const q=sur(i,n/16);if(i==R.i&&R.actif_cable){const w=Math.max(0,1-Math.abs(n/16-R.u)*5);q[2]-=.12*w}pts.push(q)}pts.push([ST[2][0]+d1[0]*3.4,ST[2][1]+d1[1]*3.4,.25]);
    pts.forEach((q,n)=>n?fil.lineTo(P.X(q[0]),P.Y(q[1],q[2])):fil.moveTo(P.X(q[0]),P.Y(q[1],q[2])));fil.stroke({width:Math.max(1.5,k*.045),color:0x2b303c,alpha:.95})};
  // ---- le givre : une gaine blanche sur le câble, des étoiles ----
  const givres=[0,1].map(i=>(B.portees[i].givre||[]).map(u=>({u,p:0,fait:false,et:[0,1,2].map(()=>{const s=P.lueur(tEto,0,0,k*.7,0xdff2ff,0);s.zIndex=3942;return s})})));
  const givre=()=>{gel.clear();givres.forEach((L,i)=>L.forEach(g=>{const a=g.fait?0:1-g.p*.85;if(a<=0){g.et.forEach(s=>s.alpha=0);return}for(let n=0;n<=6;n++){const q=sur(i,g.u+.012+(n/6)*.07);n?gel.lineTo(P.X(q[0]),P.Y(q[1],q[2])):gel.moveTo(P.X(q[0]),P.Y(q[1],q[2]))}gel.stroke({width:Math.max(3,k*.16),color:0xeaf6ff,alpha:.92*a,cap:'round'});
    g.et.forEach((s,n)=>{const q=sur(i,g.u+.02+n*.028);s.position.set(P.X(q[0]),P.Y(q[1],q[2]+.08));s.alpha=a*(.55+.45*Math.sin(R.t*3+n*2));s.rotation=R.t*.6+n})}))};
  // ---- la flamme de Tison, la buée ----
  const flam=P.lueur(tFlam,0,0,k,0xffa24a,0),lueurF=P.lueur(tHalo,0,0,k*2.4,0xff9a3c,0);flam.zIndex=4003;lueurF.zIndex=4002;
  const bouffees=Array.from({length:26},()=>{const s=P.lueur(tFum,0,0,k,0xffffff,0,'normal');s.zIndex=4004;return{s,t:9,vie:1}});
  const souffler=(x,y,z,vx,vz,r,a,vie)=>{const b=bouffees.find(q=>q.t>=q.vie);if(b)Object.assign(b,{t:0,vie,x,y,z,vx,vz,r,a,long:0})};
  const fumee=dt=>{for(const b of bouffees){if(b.t>=b.vie){b.s.visible=false;continue}b.t+=dt;const f=b.t/b.vie;b.x+=b.vx*dt;b.z+=b.vz*dt;b.s.visible=true;b.s.position.set(P.X(b.x),P.Y(b.y,b.z));b.s.width=b.r*k*(1+f)*(b.long||1);b.s.height=b.r*k*(1+f)*(b.long?.16:1);b.s.alpha=b.a*Math.sin(PI*Math.min(1,f*1.05))}};
  // ---- les cadrans : ce qu'il faut faire, le balancement, la manivelle ----
  $('#benne4')?.remove();const hud=el(`<div id="benne4" hidden><p class="msg4"></p><div class="bal4"><span>${B.balance}</span><i><b></b></i></div><button class="mani4" aria-label="${B.tenir}">${ico('arrows-clockwise')}</button></div>`);document.body.append(hud);
  const msg=hud.querySelector('.msg4'),jauge=hud.querySelector('.bal4 b'),bouton=hud.querySelector('.mani4');let dit='';const dire=(t,alerte=false)=>{hud.classList.toggle('alerte4',alerte);if(t!=dit){dit=t;msg.textContent=t}};
  const main={b:false,v:false,c:false},appui=(q,on)=>ev=>{main[q]=on;if(on)ev.preventDefault?.()},vue=$('#vue'),H=[[bouton,'pointerdown',appui('b',true)],[bouton,'pointerup',appui('b',false)],[bouton,'pointerleave',appui('b',false)],[bouton,'pointercancel',appui('b',false)],[vue,'pointerdown',appui('v',true)],[vue,'pointerup',appui('v',false)],[vue,'pointercancel',appui('v',false)],
    [window,'keydown',ev=>{if(R.actif&&(ev.code=='Space'||ev.code=='Enter')){main.c=true;ev.preventDefault()}}],[window,'keyup',ev=>{if(ev.code=='Space'||ev.code=='Enter')main.c=false}],[window,'blur',()=>{main.b=main.v=main.c=false}]];
  for(const[o,n,f]of H)o.addEventListener(n,f);
  // ---- le dessin : la benne tourne autour de ses galets ; ceux qui sont dedans passent entre le fond et le bord de devant ----
  const dessiner=()=>{const[x,y,zc]=sur(R.i,R.u),d=dir(R.i),th=R.A*Math.sin(R.ph)+R.vent*.035,z=zc-BRAS-(R.actif_cable?.12:0),X=P.X(x),Y=P.Y(y,zc);R.x=x;R.y=y;R.z=z;
    for(const o of[cab,dv]){o.poser(x,y,z);o.m.pivot.set(X,Y);o.m.position.set(X,Y);o.m.rotation=-th;o.m.u.uPied=0}
    const dans=(du,dz)=>{const h=BRAS-dz,ox=du*Math.cos(th)+h*Math.sin(th),oz=h*Math.cos(th)-du*Math.sin(th);return[x+d[0]*ox,y+d[1]*ox,zc-(R.actif_cable?.12:0)-oz]};R.dans=dans;
    let zi=cab.m.zIndex;for(const p of R.passagers){const q=dans(p.du,p.dz),a=p.a;a.poser(q[0],q[1]-.02,q[2]);a.px=a.x;a.py=a.y;a.sol=q[2];a.ciel=true;if(p.face!=null)a.dir=a.vise=p.face}
    const plein=R.passagers.length>0;/* ceux qui sont dedans sont dessinés par-dessus le décor : la caisse aussi, le fond derrière eux, le bord devant */cab.m.zIndex=plein?3999:zi-4;dv.m.zIndex=plein?4001:zi+4;sacs.forEach((o,n)=>{o.m.visible=n<R.charge;if(n>=R.charge)return;const q=dans(o.q[0],.07+o.q[1]);o.x=q[0];o.y=q[1];o.m.u.uRect.set([P.X(q[0])-o.l*k/2,P.Y(q[1],q[2])-o.haut*k*o.pied,o.l*k,o.haut*k]);o.m.u.uPied=0;o.m.zIndex=plein?4000.5:zi+1});
    cable();givre();jauge.style.width=Math.min(100,R.A/AMAX*100)+'%';hud.classList.toggle('fort4',R.A>AMAX*.62)};
  // ---- le vent ----
  const rafale=dt=>{const Q=B.portees[R.i];R.reste-=dt;if(R.reste<=0){if(R.etat=='calme'){R.etat='annonce';R.reste=.75;Sons.bruit('vent',.4,1.5)}else if(R.etat=='annonce'){R.etat='rafale';R.reste=entre(Q.rafale);R.souffle=false;Sons.bruit('vent',.6,1.1)}else{R.etat='calme';R.reste=entre(Q.calme)}}
    const but=R.etat=='rafale'?1:R.etat=='annonce'?.3:0;R.vent+=(but-R.vent)*Math.min(1,dt*(but>R.vent?5:2.4));
    if(R.vent>.12&&Math.random()<dt*(6+R.vent*26)){const b=bouffees.find(q=>q.t>=q.vie);if(b){Object.assign(b,{t:0,vie:.9+Math.random()*.5,x:R.x+9+Math.random()*5,y:R.y+(Math.random()-.5)*9,z:R.z+Math.random()*5-1,vx:-(13+Math.random()*7)*(0.6+R.vent*.6),vz:(Math.random()-.5)*1.2,r:2.2+Math.random()*2,a:.16+.3*R.vent,long:1})}}};
  // ---- le mouvement ----
  R.maj=dt=>{R.t+=dt;if(window.jeu?.presse)dt*=3;if(!R.actif){fumee(dt);dessiner();return}const Q=B.portees[R.i],L=long(R.i),G=givres[R.i].find(g=>!g.fait&&R.u>=g.u-.002);rafale(dt);
    let tenu=main.b||main.v||main.c||R.touche;if(R.auto)tenu=R.auto=='rate'&&R.freins<1?true:G?R.vent<.25:R.etat=='calme'&&R.vent<.3;R.tenu=tenu;R.ph+=dt*2.7;
    if(R.frein>0){R.frein-=dt;R.u+=(R.recul-R.u)*Math.min(1,dt*2.2);R.v=0;R.A=Math.max(.07,R.A-dt*.22);dire(B.frein,true);if(R.frein<=0)R.etat=='rafale'||(R.reste=Math.max(R.reste,1.2))}
    else if(G){R.u=G.u;R.v=0;R.A=Math.max(0,R.A-dt*(.5*R.A+.03));const chaud=tenu&&R.vent<.5;if(R.vent>=.5&&R.flamme&&!R.souffle){R.souffle=true;G.p=Math.max(0,G.p-.3);R.eteints++;Sons.bruit('vent',.45,2)}
      R.flamme=chaud;if(chaud){G.p+=dt/1.6;if(Math.random()<dt*9){const q=sur(R.i,G.u+.03);souffler(q[0],q[1],q[2]+.1,(Math.random()-.5)*.6,1+Math.random(),.5,.3,.8)}if(G.p>=1){G.fait=true;R.flamme=false;Sons.bruit('objet',.5,1.6);for(let n=0;n<6;n++){const q=sur(R.i,G.u+.03);souffler(q[0],q[1],q[2],(Math.random()-.5)*2,1.2+Math.random(),.9,.4,1.1)}}}
      dire(R.vent>=.5?B.eteint:B.givre,R.vent>=.5)}
    else{R.flamme=false;const va=tenu?VIT*(R.lourd?.8:1):0;R.v+=(va-R.v)*Math.min(1,dt*4);R.u=Math.min(1,R.u+R.v*dt/L);
      if(R.vent>.5&&R.v>.25)R.A+=dt*.25*Q.force;else R.A=Math.max(R.vent*.05,R.A-dt*(.55*R.A+.025));
      if(R.v>.3){R.clic=(R.clic||0)-dt;if(R.clic<=0){R.clic=.27;Sons.bruit('clic',.16,.7)}}
      if(R.A>=AMAX){R.frein=1.5;R.freins++;R.recul=Math.max(0,R.u-Q.recul,...givres[R.i].filter(g=>g.fait&&g.u<R.u).map(g=>g.u+.005));Sons.bruit('eclat',.5,.7);Sons.bruit('verrou',.5,.6)}
      dire(R.etat=='rafale'||R.etat=='annonce'?B.rafale:B.tenir,R.etat!='calme')}
    // la flamme : de Tison vers le câble
    {const t=R.tison,on=R.flamme&&t;flam.alpha+=((on?.95:0)-flam.alpha)*Math.min(1,dt*9);lueurF.alpha=flam.alpha*.5;if(t){const q=sur(R.i,R.u+.03),X0=P.X(t.x+.25),Y0=P.Y(t.y,(t.sol||0)+.55),X1=P.X(q[0]),Y1=P.Y(q[1],q[2]),l=Math.hypot(X1-X0,Y1-Y0);flam.position.set((X0+X1)/2,(Y0+Y1)/2);flam.rotation=Math.atan2(Y1-Y0,X1-X0)+PI/2;flam.height=l*1.25*(1+.08*Math.sin(R.t*31));flam.width=l*.5*(1+.1*Math.sin(R.t*23));lueurF.position.set(X1,Y1);
      if(on&&!t.souffle_){t.souffle_=true;t.jouer('Dance');Sons.bruit('vent',.3,2.6)}else if(!on&&t.souffle_){t.souffle_=false;t.jouer(t.repos||'Idle')}}}
    hud.classList.toggle('tenu4',!!tenu);fumee(dt);dessiner();if(R.suit){R.suit.x=R.x;R.suit.y=R.y+R.z+1.5}
    if(R.u>=1&&R.fini){const f=R.fini;R.fini=null;R.actif=false;R.v=0;R.A=0;R.vent=0;R.flamme=false;flam.alpha=lueurF.alpha=0;hud.hidden=true;dessiner();f()}};
  // ---- ce que l'on demande à la benne ----
  R.placer=(i,u)=>{R.i=i;R.u=u;dessiner()};
  R.monter=(a,du,dz=.07,face=0)=>{R.passagers=R.passagers.filter(p=>p.a!==a);R.passagers.push({a,du,dz,face});a.route=null;a.occupe=true;a.jouer(a.repos||'Idle');dessiner()};
  R.descendre=(a,vers,dir=0)=>{R.passagers=R.passagers.filter(p=>p.a!==a);a.poser(vers[0],vers[1],0);a.px=a.x;a.py=a.y;a.sol=0;a.ciel=false;a.dir=a.vise=dir;a.occupe=false;dessiner()};
  // glisse toute seule (le charbon, ou quand on passe l'épreuve)
  R.glisser=(i,u0,u1,ms=2600)=>new Promise(r=>{if(window.jeu?.sauter)ms=30;else if(window.jeu?.presse)ms=Math.min(ms,200);R.i=i;const t0=performance.now(),pas=()=>{const t=Math.min(1,(performance.now()-t0)/ms);R.u=u0+(u1-u0)*doux(t);R.A=.05*Math.sin(PI*t);dessiner();if(R.suit){R.suit.x=R.x;R.suit.y=R.y+R.z+1.5}t<1?requestAnimationFrame(pas):r()};pas()});
  // on traverse la portée i à la manivelle
  R.traverser=(i,{lourd=false,suit=null}={})=>new Promise(fini=>{Object.assign(R,{i,u:0,v:0,A:0,etat:'calme',reste:1.6,vent:0,lourd,suit,fini,actif:true,actif_cable:true});main.b=main.v=main.c=false;hud.hidden=false;dire(B.tenir);J.pilote=(dt,d)=>{R.touche=!!d};dessiner()});
  R.lacher=()=>{J.pilote=null;R.actif=false;R.actif_cable=false;hud.hidden=true;dessiner()};
  R.retirer=()=>{if(R.mort)return;R.mort=true;e.maj_=e.maj_.filter(f=>f!==R.maj);for(const[o,n,f]of H)o.removeEventListener(n,f);hud.remove();if(J.pilote)J.pilote=null;for(const o of[cab,dv]){const s=o.m.shader;o.m.destroy();s?.destroy()}for(const o of sacs){const i=e.choses.indexOf(o);if(i>=0)e.choses.splice(i,1);o.m.destroy()}
    for(const s of[fil,gel,flam,lueurF,...bouffees.map(b=>b.s),...givres.flat().flatMap(g=>g.et)])s.destroy();if(window.jeu)delete window.jeu.benne};
  e.maj_.push(R.maj);dessiner();if(window.jeu)window.jeu.benne=R;return R}
