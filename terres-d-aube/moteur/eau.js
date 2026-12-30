// La mer de Port-Sablier, vue de côté : une vraie surface en perspective, qui monte et qui descend, et tout ce qui est dessous ondule (PixiJS).
// La caméra est celle qui a peint le décor (contenu/gestes.json → mer.camera) : l'eau touche donc la falaise au bon endroit.
import * as T from '../lib/bibliotheques.js';
export const camera=({oeil,vise,angle})=>{const dy=vise[1]-oeil[1],p=Math.atan2(oeil[2]-vise[2],dy),f=960/Math.tan(angle*Math.PI/360),c=Math.cos(p),s=Math.sin(p);return(x,y,z)=>{const a=y-oeil[1],h=z-oeil[2],D=a*c-h*s;return[960+f*(x-oeil[0])/D,540-f*(h*c+a*s)/D,f/D]}};
const degrade=(...L)=>new T.FillGradient({type:'linear',start:{x:0,y:0},end:{x:0,y:1},colorStops:L.map(([offset,color])=>({offset,color})),textureSpace:'local'});
export class Mer{
  // ou : le conteneur ; bateau : ce qui flotte se range dans mer.flotte, entre l'eau de derrière et l'eau de devant.
  constructor(ou,C,peinture,{simple=false}={}){this.C=C;this.cam=camera(C.camera);this.h=C.depart||1;const N=()=>new T.Container();ou.addChild(this.fond=N(),this.flotte=N(),this.devant=N());
    // sous l'eau : la peinture du décor, déformée par des vagues douces
    this.sous=new T.Container();for(const x of[0,1920,-1920]){const s=new T.Sprite(peinture);s.width=1920;s.height=1080;if(x){s.scale.x*=-1;s.x=x+1920}this.sous.addChild(s)}this.sous.tint=0xbfe9f2;this.fond.addChild(this.sous);this.masque=new T.Graphics();this.fond.addChild(this.masque);this.sous.mask=this.masque;
    if(!simple){const t=J.eff.vagues;t.source.addressMode='repeat';this.onde=new T.Sprite(t);this.onde.scale.set(2.4,1.2);this.fond.addChild(this.onde);this.onde.renderable=false;this.sous.filters=[new T.DisplacementFilter({sprite:this.onde,scale:{x:16,y:9}})]}
    this.g1=degrade([0,'#a5ecdfcc'],[.35,'#4fc6d3b8'],[1,'#2a92c9b0']);this.g2=degrade([0,'#2a92c9a0'],[1,'#1b5f9ecc']);this.g3=degrade([0,'#3fb0d255'],[1,'#2a92c98c']);
    this.nappe=new T.Graphics();this.fond.addChild(this.nappe);this.eclat=[this.fond,this.devant].map((c,i)=>{const s=new T.TilingSprite({texture:J.eff.reflets,width:3320,height:10});s.x=-700;s.blendMode='add';s.alpha=i?.3:.42;s.tileScale.set(2.6,.7);c.addChild(s);return s});
    this.face=new T.Graphics();this.devant.addChildAt(this.face,0);this.ecume=new T.Graphics();this.devant.addChild(this.ecume)}
  niveau(h){this.h=h}
  get z(){return this.C.fond+this.h}
  // y à l'écran de la surface, à une distance donnée
  ligne(nord,z=this.z){return this.cam(0,nord,z)[1]}
  vague(x,t,a=1){return a*(5*Math.sin(x/170+t*1.3)+3*Math.sin(x/71-t*1.9))}
  maj(dt,t){const C=this.C,a=this.ligne(C.loin),m=this.ligne(C.bateau),b=this.ligne(C.pres),X=[];for(let x=-700;x<=2620;x+=40)X.push(x);
    const bord=(y,f)=>X.map(x=>[x,y+this.vague(x,t,f)]),forme=(g,H,B)=>{g.moveTo(...H[0]);for(const p of H.slice(1))g.lineTo(...p);for(const p of B.slice().reverse())g.lineTo(...p);return g.closePath()};
    const h=bord(a,.25),q=bord(m,.55),n=bord(b,1),sol=[[-700,1090],[2620,1090]];forme(this.masque.clear(),h,sol).fill(0xffffff);forme(this.nappe.clear(),h,n).fill(this.g1);
    forme(this.face.clear(),q,n).fill(this.g3);if(b<1090)forme(this.face,n,sol).fill(this.g2);const g=this.ecume.clear();g.moveTo(...n[0]);for(const p of n.slice(1))g.lineTo(...p);g.stroke({width:5,color:0xeafcff,alpha:.75});g.moveTo(...h[0]);for(const p of h.slice(1))g.lineTo(...p);g.stroke({width:3,color:0xffffff,alpha:.5});
    for(const[i,s]of this.eclat.entries()){const[y0,y1]=i?[m,b]:[a,m];s.y=y0+6;s.height=Math.max(1,y1-y0-8);s.tilePosition.set(t*(i?26:14),t*4);s.tileScale.set(i?3.4:2.2,i?.9:.5)}
    if(this.onde)this.onde.position.set(t*22,t*13)}
}
