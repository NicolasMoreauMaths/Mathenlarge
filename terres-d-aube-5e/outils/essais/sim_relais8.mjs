// simule l'approche du relais (chapitre 8) : part des essais où l'on est pris, selon la façon de marcher
const RELAIS=[2.5,16.5],QUAI=[7.5,10.9];
const boucle=t=>{const g=t*.42,r=3.2+.7*Math.sin(2*g+.6);return[RELAIS[0]+r*Math.cos(g),RELAIS[1]+r*Math.sin(g)]},jum=([x,y])=>[2*RELAIS[0]-x,2*RELAIS[1]-y];
function essai(t0,V,{vit=3.2,bas=true,attente=null}={}){let t=t0,h=[...QUAI],D=[{d:0},{d:0}],dt=1/60,T=0,parti=attente==null;const dir=[RELAIS[0]-QUAI[0],RELAIS[1]-QUAI[1]],L=Math.hypot(...dir);dir[0]/=L;dir[1]/=L;let max=0;
  while(T<40){if(!D.some(d=>d.d>.12))t+=dt;const p=boucle(t),q=boucle(t+.06),c=Math.atan2(q[1]-p[1],q[0]-p[0]);D[0].x=p[0];D[0].y=p[1];D[0].cap=c;const p2=jum(p);D[1].x=p2[0];D[1].y=p2[1];D[1].cap=c+Math.PI;
    if(!parti&&attente(D,h,T))parti=true;
    if(parti){h[0]+=dir[0]*vit*dt;h[1]+=dir[1]*vit*dt}
    for(const d of D){const dx=h[0]-d.x,dy=h[1]-d.y,r=Math.hypot(dx,dy);let v=false;if(r<=V.loin){if(r<.7)v=true;else{let g=Math.atan2(dy,dx)-d.cap;g=Math.atan2(Math.sin(g),Math.cos(g));v=Math.abs(g)<V.angle*Math.PI/360+.03}}
      const pres=v?1.5-Math.min(1,r/V.loin)*.8:0;d.d=Math.max(0,Math.min(1,d.d+(v?dt/V.temps*pres*(bas?V.accroupi:1):-dt*1.1)));max=Math.max(max,d.d);if(d.d>=1)return{pris:1,T,max}}
    if(Math.hypot(h[0]-RELAIS[0],h[1]-RELAIS[1])<1.6)return{pris:0,T,max};T+=dt}return{pris:0,T,max,long:1}}
const ang=(x,y)=>Math.atan2(y-RELAIS[1],x-RELAIS[0]),th=ang(...QUAI);
const derriere=(D)=>{const a=((th-ang(D[0].x,D[0].y))%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;return a<-.3&&a>-.9}; // le drone ALLUMÉ vient de passer devant moi
const part=(V,o)=>{let n=0,N=150,m=0;for(let i=0;i<N;i++){const r=essai(i/N*15,V,o);n+=r.pris;m+=r.max}return (100*n/N).toFixed(0)+'% pris (doute moyen '+(m/N).toFixed(2)+')'};
for(const V of [{loin:3.4,angle:46,temps:1.35,accroupi:.75},{loin:3.4,angle:46,temps:.7,accroupi:.75},{loin:3.6,angle:64,temps:.7,accroupi:.75},{loin:3.8,angle:70,temps:.55,accroupi:.75},{loin:4,angle:80,temps:.45,accroupi:.8},{loin:4.2,angle:90,temps:.4,accroupi:.8}]){
  console.log(JSON.stringify(V),'| tout droit accroupi :',part(V,{}),'| debout en courant :',part(V,{vit:5,bas:false}),'| derrière le drone allumé, accroupi :',part(V,{attente:derriere}),'| pareil debout :',part(V,{attente:derriere,vit:5,bas:false}))}
console.log('--- immobile sur le quai (jamais parti) et marche lente (2.6 debout)');
for(const V of [{loin:4,angle:80,temps:.45,accroupi:.8},{loin:3.8,angle:80,temps:.45,accroupi:.8},{loin:3.8,angle:76,temps:.5,accroupi:.8}]){let m=0;for(let i=0;i<60;i++)m=Math.max(m,essai(i/60*15,V,{attente:()=>false}).max);
  console.log(JSON.stringify(V),'doute max immobile au quai :',m.toFixed(2),'| tout droit accroupi :',part(V,{}),'| en courant :',part(V,{vit:5,bas:false}),'| derrière l\'allumé accroupi :',part(V,{attente:derriere}),'| derrière l\'éteint (symétrie) :',part(V,{attente:D=>derriere([D[1]])}),'| juste DEVANT l\'allumé :',part(V,{attente:D=>{const a=((th-ang(D[0].x,D[0].y))%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;return a>.5&&a<.9}}))}
