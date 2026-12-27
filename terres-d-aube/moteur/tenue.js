// Le héros habillé comme on veut : une tête coiffée, une tenue, une cape, un chapeau. Chaque pièce est une planche en gris neutre ; on la colore, puis on superpose le tout.
// Pièces, couleurs et prix : contenu/tenues.json. Images : persos/tenues (fabriquées par outils/tenues.sh puis outils/emballer_tenues.py).
import {depot} from './depot.js';
import * as T from '../lib/bibliotheques.js';
const GRIS=.6,C=()=>depot('persos/tenues/'),cache={},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const image=u=>new Promise((r,x)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>x(new Error('image absente : '+u));i.src=u});
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// Les pièces portées, de l'arrière vers l'avant. De dos, la cape passe devant le corps.
const pieces=t=>[t.cape&&{n:'cape_'+t.cape,c:[t.cape_couleur]},{n:'corps_'+t.corps,c:[t.corps_couleur,t.peau]},{n:'tete_'+t.coiffure,c:[t.cheveux,t.peau]},t.chapeau&&{n:'chapeau_'+t.chapeau,c:[t.chapeau_couleur]}].filter(Boolean);
async function piece({n,c},suf){const D=cache[n]??=fetch(C()+n+'.json').then(r=>r.json()),[d,a,z]=await Promise.all([D,image(C()+n+suf+'.webp'),image(C()+n+suf+'_t.webp')]),w=a.width,h=a.height,k=toile(w,h),x=k.getContext('2d',{willReadFrequently:true});
  x.drawImage(z,0,0,w,h);const m=x.getImageData(0,0,w,h).data;x.clearRect(0,0,w,h);x.drawImage(a,0,0);const I=x.getImageData(0,0,w,h),p=I.data,A=rgb(c[0]||'#999999'),B=rgb(c[1]||'#999999');
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const u=m[i]/255,v=m[i+1]/255,s=u+v;if(s<.06)continue;const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255/GRIS,e=l>1?(l-1)*.55:0,f=l>1?1:l,q=s>1?1/s:1;for(let j=0;j<3;j++){const a=A[j]*f+(255-A[j])*e,b=B[j]*f+(255-B[j])*e;p[i+j]=p[i+j]*(1-Math.min(1,s))+a*u*q+b*v*q}}
  x.putImageData(I,0,0);return{k,d}}
// Deux pièces qui se touchent laissent parfois un fil transparent entre elles (une main devant le visage) : on le comble avec les couleurs de ses deux bords.
function souder(c,q,R){const r=Math.max(...R),W=c.width,H=c.height,I=q.getImageData(0,0,W,H),p=I.data,A=new Uint8Array(W*H);for(let i=0;i<A.length;i++)A[i]=p[i*4+3];const S=R.flatMap(r=>[r,r*W,r*W+r,r*W-r]);
  for(let y=r;y<H-r;y++)for(let x=r,i=y*W+r;x<W-r;x++,i++){if(A[i]>246)continue;for(const s of S)if(A[i-s]>246&&A[i+s]>246){const j=i*4,a=(i-s)*4,b=(i+s)*4;for(let k=0;k<3;k++)p[j+k]=(p[a+k]+p[b+k])/2;p[j+3]=255;break}}q.putImageData(I,0,0)}
// Une planche unique, avec les mêmes gestes et les mêmes appuis au sol que les autres personnages.
async function assembler(t,sorte,suf,ech=1){const L=await Promise.all(pieces(t).map(p=>piece(p,suf))),noms=pieces(t).map(p=>p.n),D=L.map(p=>p.d[sorte]),V=[],G={};let surf=0;const corps=D[noms.findIndex(n=>n.startsWith('corps'))];
  for(const[g,Q]of Object.entries(corps))for(const[d,I]of Object.entries(Q))I.forEach((_,i)=>{const R=D.map(p=>p[g]?.[d]?.[i]||0),ok=R.filter(Boolean),x0=Math.min(...ok.map(r=>r[4])),y0=Math.min(...ok.map(r=>r[5])),w=Math.max(...ok.map(r=>r[4]+r[2]))-x0,h=Math.max(...ok.map(r=>r[5]+r[3]))-y0;V.push({g,d,i,R,x0,y0,w:Math.ceil(w/2)*2,h:Math.ceil(h/2)*2});surf+=(w+6)*(h+6)});
  V.sort((a,b)=>b.h-a.h);const W=Math.min(4096,Math.max(V[0].w+4,Math.ceil(surf**.5*1.06/4)*4));let x=0,y=0,h=0;for(const v of V){if(x+v.w+4>W){x=0;y+=h;h=0}v.x=x+2;v.y=y+2;x+=v.w+4;h=Math.max(h,v.h+4)}
  const c=toile(W*ech,Math.ceil((y+h)/4)*4*ech),q=c.getContext('2d');for(const v of V){const O=noms.map((n,j)=>j);if(noms[0].startsWith('cape')&&sorte=='monde'&&!['0','1','7'].includes(v.d))[O[0],O[1]]=[1,0];
    for(const j of O){const r=v.R[j];if(r)q.drawImage(L[j].k,r[0]*ech,r[1]*ech,r[2]*ech,r[3]*ech,(v.x+r[4]-v.x0)*ech,(v.y+r[5]-v.y0)*ech,r[2]*ech,r[3]*ech)}(G[v.g]??={})[v.d]??=[];G[v.g][v.d][v.i]=[v.x,v.y,v.w,v.h,v.x0,v.y0]}
  souder(c,q,sorte=='monde'?[1]:ech==1?[3,6]:[2,3]);return{c,G}}
export const Tenue={
  // Une pièce manque encore (vieille sauvegarde, image retirée) ? On garde le héros d'origine.
  async monde(t,modele){const{c,G}=await assembler(t,'monde','');return{t:T.Texture.from(c),D:{...modele,gestes:Object.fromEntries(Object.entries(G).filter(([g])=>modele.gestes[g]).map(([g,I])=>[g,{...modele.gestes[g],images:I}]))}}},
  async duel(t,modele,leger){const{c,G}=await assembler(t,'duel',leger?'_dl':'_d',leger?.5:1);return{t:T.Texture.from(c),k:leger?.5:1,D:{...modele,gestes:Object.fromEntries(Object.entries(G).filter(([g])=>modele.gestes[g]).map(([g,I])=>[g,{...modele.gestes[g],images:Object.values(I)[0]}]))}}},
  // Le buste des dialogues (616 × 748) et la petite tête ronde de la carte (220 × 220).
  async portraits(t){const{c,G}=await assembler(t,'portrait','_p'),[x,y,w,h]=Object.values(Object.values(G)[0])[0][0],H=Math.min(h,Math.round(h*.66)),g=toile(616,748),k=Math.min(616/w,742/H),q=g.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,x,y,w,H,(616-w*k)/2,748-H*k,w*k,H*k);const p=toile(220,220),z=p.getContext('2d'),s=Math.min(w,H);z.imageSmoothingQuality='high';const e=220/Math.max(w,s);z.drawImage(c,x,y,w,s,(220-w*e)/2,220-s*e,w*e,s*e);return{grand:g.toDataURL('image/webp',.9),petit:p.toDataURL('image/webp',.9)}},
  // Une pièce seule, dans ses couleurs : les images du rayon.
// Une cape se montre de dos ; des cheveux longs, cadrés sur la tête.
  async vignette(n,c,cadre=9){const dos=n.startsWith('cape_'),{k,d}=await piece({n,c},dos?'':'_p'),I=Object.values(d[dos?'monde':'portrait'])[0],[x,y,w,h]=(dos?I['4']:Object.values(I)[0])[0];return{k,x,y,w,h:Math.min(h,w*cadre)}},
  // De dos, sur la luge.
  async luge(t){return T.Texture.from((await assembler(t,'luge','_g')).c)},
  apercu:assembler
};
