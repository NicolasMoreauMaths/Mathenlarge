// Le mirage : le Familier adverse ne montre que son reflet. Un miroir de lumière coupe le terrain, avec des pas égaux de chaque côté.
// L'élève touche l'endroit où se cache le vrai : de l'autre côté du miroir, à la même distance. Juste : le mirage se brise. Faux : le coup ne touche que de l'air.
import {Sons} from './sons.js';import {Ecran} from './ecran.js';import {el} from './interface.js';
const pause=ms=>new Promise(r=>setTimeout(r,ms)),lisser=k=>k*k*(3-2*k),mel=(a,b,k)=>a+(b-a)*k,pris=L=>L[Math.random()*L.length|0];
export async function mirage(D,d){const A=d.a,H=D.H,z=D.z,autres=D.acteurs.filter(a=>a!==A),l=Ecran.l,u=l*.072,y=D.sol,X=i=>l/2+i*u;D.oterJetons();
  // le miroir n'est pas toujours au milieu, et le reflet n'est pas toujours du même côté
  let m,q;do{m=pris([-1,0,1]);q=pris([2,3,4,5])*pris([-1,1])}while(Math.abs(m+q)>5||Math.abs(m-q)>5||D.dernier===m+'_'+q);D.dernier=m+'_'+q;const vu=m+q,vrai=m-q;
  Sons.bruit('Onde',.5,1.2);const va=(a,x,t=.4)=>{const x0=a.x;return J.anime(t,k=>a.x=mel(x0,x,lisser(k)))};await Promise.all([J.anime(.4,k=>{for(const a of autres)a.alpha=1-k}),va(A,X(vu)-A.x0,.55)]);
  const miroir=[D.lueur('light_01',X(m),y-H*.62,10,0xbfe9ff,.95),D.lueur('halo',X(m),y-H*.55,10,0x8fd4ff,.5)];const ouvrir=k=>{miroir[0].width=H*.2;miroir[0].height=H*2.5*k;miroir[1].width=H*.8;miroir[1].height=H*2.6*k};J.anime(.35,k=>ouvrir(lisser(k)));
  const L=[];for(let i=-6;i<=6;i++)if(i!=m){const b=el(`<button class="pas_miroir" aria-label="${Math.abs(i-m)} pas ${i<m?'à gauche':'à droite'} du miroir"><i></i></button>`);b.i=i;Object.assign(b.style,{left:X(i)-u/2+'px',width:u+'px',top:y-H*1.05+'px',height:H*1.35+'px'});if(i==vu)b.disabled=true;z.append(b);L.push(b)}
  if(!D.vus.has('mirage')){D.vus.add('mirage');await D.parle(D.D.lecon.mirage)}
  // Deux erreurs de suite : on compte les pas du reflet avec l'élève.
  const aide=[];if(D.rates>=2)for(let k=1;k<=Math.abs(q);k++)aide.push(D.jeton('pas_compte',`<b>${k}</b>`,X(m+Math.sign(q)*k),y+H*.2));
  const o=el(`<div class="ordres"><div class="phrase bois">${D.t(D.rates>=2?'mirage_aide':'mirage',{n:Math.abs(q)})}</div></div>`);z.querySelector('.ordres')?.remove();z.append(o);
  const i=await new Promise(r=>{const C=L.filter(b=>!b.disabled),fin=b=>{removeEventListener('keydown',k,true);Sons.bruit('clic',.5);r(b.i)},k=e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(!s||J.mode!='duel')return;e.preventDefault();e.stopPropagation();const n=C.indexOf(document.activeElement);C[n<0?C.findIndex(b=>b.i>m):(n+s+C.length)%C.length].focus()};addEventListener('keydown',k,true);for(const b of C)b.onclick=()=>fin(b)});o.remove();for(const b of L){b.disabled=true;b.classList.toggle('pris',b.i==i)}
  // on compte les pas des deux côtés à la fois
  for(const e of aide)e.remove();const s=Math.sign(q),n=Math.abs(q),J_=[];for(let k=1;k<=n;k++){Sons.bruit('clic',.4,.8+.12*k);for(const c of[s,-s]){const e=D.jeton('pas_compte',`<b>${k}</b>`,X(m+c*k),y+H*.2);J_.push(e)}await pause(240)}
  const bon=i==vrai;D.rates=bon?0:(D.rates||0)+1;const x0=X(vu)-A.x0,x1=X(vrai)-A.x0,g=A.sens;await J.anime(.55,k=>{const p=lisser(k);A.x=mel(x0,x1,p);A.alpha=.35+.65*Math.abs(1-2*p)});A.sens=-g;A.alpha=1;
  const[tx,ty]=[X(vrai),y-H*.55];if(bon){Sons.bruit('Cristal',.6,.8);D.choc=.5;D.gerbe(X(m),y-H*.6,'star_06',0xd6f2ff,{nb:30,force:1.3});D.gerbe(tx,ty,'star_08',0xffe27a,{nb:14,force:.7});D.geste(A,'HitRecieve',{fois:1});await D.annonce(D.t('mirage_juste'),1300,'bravo')}
  else{Sons.bruit('rate',.5);const w=X(i);D.gerbe(w,y-H*.4,'smoke_07',0xcfe0ff,{nb:12,force:.5,taille:1.6,g:-.1,a:.5});D.geste(A,'Dance');await D.annonce(D.t('mirage_rate',{n}),2600);D.geste(A,'Idle')}
  for(const b of L)b.remove();for(const e of J_)e.remove();await J.anime(.35,k=>{ouvrir(1-lisser(k));miroir[0].alpha=1-k});for(const s of miroir)s.destroy();A.sens=g;A.g=A.repos;
  await Promise.all([va(A,0,.4),J.anime(.4,k=>{for(const a of autres)a.alpha=k})]);for(const a of autres)a.alpha=undefined;return bon}
