// Outils du chapitre 6 : images que l'on tourne dans le monde, rayons de lumière, arcs d'angle. Les angles posés au sol sont vrais à l'écran : (X, V) = mètres d'écran, V vers le haut.
import * as T from '../lib/bibliotheques.js';
export const R2=2**-.5,rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI;
// Une image du jeu, posée dans le lieu et libre de tourner. part : la portion de l'image que l'on garde (0 à 1, dans la longueur).
export async function piece(e,nom,{l,x=0,y=0,z=0,ancre=[.5,.5],part=1,plan=2,teinte=true}){const t=await T.Assets.load(`images/objets/${nom}.webp`),w=t.source.pixelWidth,h=t.source.pixelHeight,f=part<1?new T.Texture({source:t.source,frame:new T.Rectangle(0,0,Math.round(w*part),h)}):t,s=new T.Sprite(f),P=e.P;s.anchor.set(...ancre);const k=l*P.k/f.width;s.scale.set(k);s.k0=k;
  s.ou=(x,y,z=0)=>{s.position.set(P.X(x),P.Y(y,z));s.sol=[x,y,z];return s};s.ou(x,y,z);s.zIndex=plan;if(teinte){const c=e.teinte(x,y),q=v=>Math.max(0,Math.min(255,Math.round(v*255)));s.tint=(q(c[0])<<16)+(q(c[1])<<8)+q(c[2])}P.monde.addChild(s);return s}
// a en degrés, dans le sens contraire des aiguilles d'une montre
export const tourner=(s,a)=>{s.rotation=-rad(a);return s};
export function dessin(e,plan=2.5,add){const g=new T.Graphics();g.zIndex=plan;if(add)g.blendMode='add';e.P.monde.addChild(g);return g}
// Un point d'écran (mètres d'écran) autour d'un point du sol
export const autour=(e,[x,y],a,r)=>[e.P.X(x)+Math.cos(rad(a))*r*e.P.k,e.P.Y(y)-Math.sin(rad(a))*r*e.P.k];
// L'arc d'angle entre les directions a et b (degrés), au point du sol p
export function arc(g,e,p,a,b,r=.7,c=0xffffff,plein=.28,ep=4){const x=e.P.X(p[0]),y=e.P.Y(p[1]),k=e.P.k*r;g.moveTo(x,y).arc(x,y,k,-rad(a),-rad(b),b>a).lineTo(x,y).fill({color:c,alpha:plein});g.moveTo(x+Math.cos(rad(a))*k,y-Math.sin(rad(a))*k).arc(x,y,k,-rad(a),-rad(b),b>a).stroke({width:ep,color:c,alpha:.95})}
// Un rayon de lumière : trois traits l'un sur l'autre, dans un dessin « add »
export function rayon(g,a,b,c=0xffd27a,f=1){for(const[w,al]of[[26,.12],[12,.28],[4,.95]])g.moveTo(...a).lineTo(...b).stroke({width:w*f,color:c,alpha:al,cap:'round'})}
// L'angle (degrés) que montre le doigt autour d'un point du sol
export const vise=(e,[x,y],p)=>deg(Math.atan2((p[1]-y)*R2,p[0]-x));
