// Les drones des archives : leurs rondes, leur lumière, et ce qui arrive quand elle touche Naël.
import {Sons} from './sons.js';
const NR=26;
export class Lampe{ // la lumière d'un drone, et ce qu'elle voit
  constructor(ep,V,couleur){this.ep=ep;this.V=V;this.m=ep.P.cone(NR,couleur);this.pts=Array.from({length:NR+1},()=>[0,0]);this.loin=new Float32Array(NR+1)}
  maj(d,on=true){this.m.visible=on;this.on=on;if(!on)return;const V=this.V,a=V.angle*Math.PI/180;this.pts[0]=[d.x,d.y];for(let i=1;i<=NR;i++){const g=d.cap-a/2+a*(i-1)/(NR-1),r=this.ep.rayon(d.x,d.y,g,V.loin);this.pts[i]=[d.x+Math.cos(g)*r,d.y+Math.sin(g)*r];this.loin[i]=r/V.loin}this.m.maj(this.pts,this.loin,(d.z||0)+.42)}
  voit(d,h){if(!this.on)return false;const dx=h.x-d.x,dy=h.y-d.y,r=Math.hypot(dx,dy);if(r>this.V.loin)return false;if(r<.7)return true;let g=Math.atan2(dy,dx)-d.cap;g=Math.atan2(Math.sin(g),Math.cos(g));return Math.abs(g)<this.V.angle*Math.PI/360+.03&&this.ep.vu(d.x,d.y,h.x,h.y)}
}
export class Ronde{
  constructor(d,R){this.d=d;this.R=R;this.i=1;this.s=1;this.att=0;[d.x,d.y]=R.points[0];const b=R.points[1];d.cap=Math.atan2(b[1]-d.y,b[0]-d.x)}
  maj(dt){const d=this.d,R=this.R,[x,y]=R.points[this.i],dx=x-d.x,dy=y-d.y,r=Math.hypot(dx,dy),v=Math.atan2(dy,dx);
    if(r<.03){this.att+=dt;if(this.att>R.pause*.35){const n=R.points.length;if(R.boucle)this.i=(this.i+1)%n;else{if(this.i+this.s<0||this.i+this.s>=n)this.s*=-1;this.i+=this.s}this.att=0}return}
    let e=Math.atan2(Math.sin(v-d.cap),Math.cos(v-d.cap));const w=2.6*dt;d.cap+=Math.max(-w,Math.min(w,e));d.vers(d.x+Math.cos(d.cap),d.y+Math.sin(d.cap));if(Math.abs(e)>.12)return;const p=Math.min(r,R.vitesse*dt);d.x+=dx/r*p;d.y+=dy/r*p}
}
