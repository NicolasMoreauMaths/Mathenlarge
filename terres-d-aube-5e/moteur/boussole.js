// La boussole : son aiguille montre l'objectif le plus proche (ou la porte qui y mène), avec la distance. Un appui : le chemin s'éclaire au sol quelques secondes.
import {$,UI,typo} from './interface.js';import {Sons} from './sons.js';
export function boussole(J){const{M,PA}=J,b=$('#boussole'),aig=b.querySelector('.bsl_a'),face=b.querySelector('.bsl_f'),dist=b.querySelector('b'),nom=b.querySelector('span');let ang=0,v=0,trace=null,qui='',dernier='';
  // La porte à prendre pour aller d'un lieu à un autre, même s'il faut en traverser plusieurs.
  const porteVers=n=>{const vu=new Set([M.ici]),F=(M.e.portes||[]).map(p=>[p,p.vers]);for(const[p,l]of F){if(l==n)return p;if(vu.has(l))continue;vu.add(l);for(const q of PA.portes[l]||[])F.push([p,q.vers])}return null};
  const ou=o=>{if(o.lieu==M.ici)return[o.a?.x??o.x,o.a?.y??o.y];const p=porteVers(o.lieu);return p&&[p.x,p.y]};
  const cible=()=>{const h=M.heros;let m=null,dm=1e9;for(const o of J.points){if(o.discret||o.si&&!o.si())continue;const p=ou(o);if(!p)continue;const d=Math.hypot(p[0]-h.x,p[1]-h.y);if(d<dm){dm=d;m={p,d,o}}}return m};
  const effacer=()=>{if(trace){for(const s of trace.L)if(!s.destroyed)s.destroy();trace=null}};
  const eclairer=()=>{effacer();const c=cible(),h=M.heros,e=M.e;if(!c){UI.note('compass',PA.boussole.rien,'',2600);return Sons.bruit('clic',.3,.8)}
    Sons.bruit('eclat',.22,1.3);const R=[[h.x,h.y],...e.chemin([h.x,h.y],c.p)],P=[];let reste=.8;for(let i=1;i<R.length;i++){const[x0,y0]=R[i-1],dx=R[i][0]-x0,dy=R[i][1]-y0,l=Math.hypot(dx,dy);let t=reste;for(;t<l;t+=.85)P.push([x0+dx*t/l,y0+dy*t/l]);reste=t-l}P.push(c.p);
    const nu=e.qui=='nael';trace={e,t:0,L:P.map(([x,y],i)=>{const s=e.P.lueur(M.troupe.ombre,e.P.X(x),e.P.Y(y),e.P.k*(i==P.length-1?1.5:.72),nu?0x7ff0ff:0xfff0b8,0);s.height*=.72;s.zIndex=2.5;return s})}};
  b.onclick=()=>{if(J.libre)eclairer()};addEventListener('keydown',e=>{if(e.code=='KeyB'&&!e.repeat&&J.libre&&!b.hidden)eclairer()});
  J.images.push(dt=>{if(trace){trace.t+=dt;const t=trace.t,n=trace.L.length;if(t>6.5||trace.e!==M.e)effacer();else trace.L.forEach((s,i)=>{if(s.destroyed)return;const a=Math.max(0,Math.min(1,(t-i*.045)*4)),f=Math.min(1,(6.5-t)/1.2);s.alpha=a*f*(.62+.38*Math.sin(t*5-i*.55))})}
    if(!J.libre)return;const nu=M.e.qui=='nael'?'_n':'';if(qui!==nu||b.hidden){qui=nu;face.src=`images/objets/boussole${nu}.webp`;aig.src=`images/objets/aiguille_boussole${nu}.webp`;b.hidden=false}
    const c=cible(),h=M.heros;b.classList.toggle('nord',!c);b.classList.toggle('pres',!!c&&c.d<(c.o.r||1.7)+.4);
    // l'aiguille tourne vers sa cible comme une vraie : un peu d'élan, puis elle se calme
    const vise=c?Math.atan2(c.p[0]-h.x,(c.p[1]-h.y)*M.P.s):0;let q=vise-ang;q=Math.atan2(Math.sin(q),Math.cos(q));v+=(q*46-v*8.5)*dt;ang+=v*dt;aig.style.transform=`rotate(${ang.toFixed(3)}rad)`;
    const d=c?`${Math.max(1,Math.round(c.d))} m`:'';if(d!==dernier)dist.textContent=dernier=d;const l=PA.lieux?.[M.ici]||'';if(nom.textContent!==l)nom.textContent=l;
    if(c&&!J.S.boussole&&!document.querySelector('.note')){J.S.boussole=1;UI.note(`images/objets/boussole${nu}.webp`,PA.boussole.titre,PA.boussole.texte,9000)}});
  return{porteVers,cible,eclairer}}
