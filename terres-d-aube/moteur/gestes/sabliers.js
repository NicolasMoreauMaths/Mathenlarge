// Des sabliers pour faire passer le temps : on en pose sur l'étagère, on les retourne, et le monde avance (la mer monte, le navire file).
// Ce fichier porte ce que « maree » et « carte » partagent. Durées et places : contenu/gestes.json.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export const heure=m=>{m=Math.round(m);const h=Math.floor(m/60)%24,r=m%60;return`${h} h${r?` ${String(r).padStart(2,'0')}`:''}`};
export const duree=m=>m<60?`${m} min`:heure(m);
export class Sabliers{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.pose=[]}
  // Un sablier entier : le sable du bas, celui du haut, le cadre et le verre par-dessus. s.temps(k) : k = la part de sable tombée.
  creer(m,x,y){const G=this.G,o=this.C.sabliers.sortes.find(s=>s.min==m),h=o.haut,c=new T.Container(),e=h/.525,sp=(n,z,H)=>{const s=new T.Sprite(G.im[n]);s.anchor.set(.5,1);s.scale.set(H*e/s.texture.height);s.y=-z*e;s.tint=o.teinte;s.k0=s.scale.y;c.addChild(s);return s};
    c.bas=sp('sable_bas',.045,.118);c.haut=sp('sable_haut',.255,.108);c.fil=new T.Graphics().rect(-.004*e,-.255*e,.008*e,.2*e).fill(o.teinte);c.fil.visible=false;c.addChild(c.fil);const f=new T.Sprite(G.im.sablier);f.anchor.set(.5,1);f.scale.set(h/f.texture.height);c.addChild(f);c.position.set(x,y);c.min=m;c.h=h;c.l=f.width;c.p={x,y,vit:1};
    c.temps=k=>{const a=Math.cbrt(Math.max(0,1-k)),b=Math.cbrt(k);c.haut.visible=k<.995;c.bas.visible=k>.005;c.haut.scale.set(c.haut.k0*a);c.bas.scale.set(c.bas.k0*mel(.55,1,b),c.bas.k0*b);c.fil.visible=k>0&&k<1};c.temps(0);this.couche.addChild(c);return c}
  installer(){const G=this.G,S=this.C.sabliers;this.couche=new T.Container();G.monde.addChild(this.couche);const E=S.etagere;G.ombre((E.x0+E.x1)/2,E.y+34,E.x1-E.x0+60,60,.55,this.couche);const p=new T.Sprite(G.im.planche);p.anchor.set(.5,.5);p.width=E.x1-E.x0;p.height=46;p.position.set((E.x0+E.x1)/2,E.y+12);this.couche.addChild(p);this.planche=p;
    for(const o of S.sortes){const s=this.creer(o.min,...o.ou);G.ombre(o.ou[0],o.ou[1]-6,s.l*1.3,26,.5,this.couche);this.couche.addChild(s);G.plaquette(`<b>${duree(o.min)}</b>`,()=>[o.ou[0],o.ou[1]+26],'terre');let tenu;
      G.prise(`Ajouter le sablier de ${duree(o.min)}`,()=>[o.ou[0],o.ou[1]+40,Math.max(s.l*1.15,96),o.haut+60],{clic:()=>this.ajouter(o.min,o.ou),debut:()=>{G.montre?.remove();tenu=this.creer(o.min,...o.ou)},bouge:(x,y)=>{tenu.position.set(x,y+o.haut/2);tenu.p=null;p.tint=this.surPlanche(x,y)?0xffe9b0:0xffffff},fin:(x,y,ok)=>{p.tint=0xffffff;const a=[tenu.x,tenu.y];tenu.destroy({children:true});if(ok&&this.surPlanche(x,y))this.ajouter(o.min,a)}})}
    this.vide=G.plaquette(S.vide,()=>[(E.x0+E.x1)/2,E.y-70],'terre')}
  surPlanche(x,y){const E=this.C.sabliers.etagere;return x>E.x0-60&&x<E.x1+60&&y>E.y-300&&y<E.y+130}
  get total(){return this.pose.reduce((s,c)=>s+c.min,0)}
  ajouter(m,de){if(this.pose.length>=this.C.sabliers.max){this.G.dire(this.C.sabliers.plein);return}const G=this.G,c=this.creer(m,...de);c.pr=G.prise(`Retirer le sablier de ${duree(m)}`,()=>[c.x,c.y+14,c.l*1.05,c.h+14],{clic:()=>this.retirer(c),bouge:(x,y)=>{c.p=null;c.position.set(x,y+c.h/2)},fin:(x,y,ok)=>{if(ok&&!this.surPlanche(x,y))this.retirer(c);else{c.p={vit:1};this.ranger()}}});this.pose.push(c);this.pose.sort((a,b)=>b.min-a.min);this.ranger();Sons.bruit('coup',.25,1.2+m/200);G.jauge()}
  retirer(c){if(!this.pose.includes(c))return;this.pose=this.pose.filter(x=>x!==c);this.G.retirerPrise(c.pr);c.destroy({children:true});this.ranger();Sons.bruit('clic',.35,.8);this.G.jauge()}
  ranger(){const E=this.C.sabliers.etagere,n=this.pose.length,L=this.pose.reduce((s,c)=>s+c.l,0),e=Math.min(26,(E.x1-E.x0-40-L)/Math.max(1,n-1));let x=(E.x0+E.x1)/2-(L+e*(n-1))/2;for(const c of this.pose){c.p={x:x+c.l/2,y:E.y,vit:1};x+=c.l+e}this.vide.e.hidden=n>0}
  vider(){for(const c of[...this.pose]){this.G.retirerPrise(c.pr);c.destroy({children:true})}this.pose=[];this.ranger();this.G.jauge()}
  // Les sabliers se vident l'un après l'autre. avance(m) : m minutes ont passé depuis le début.
  async couler(avance){let fait=0;for(const c of this.pose){Sons.bruit('clic',.5,.8);c.tourne=true;await J.anime(.26,k=>{c.rotation=(1-lisser(k))*Math.PI;c.pivot.y=-c.h/2;c.y=c.p.y-c.h/2});c.rotation=0;c.pivot.y=0;c.y=c.p.y;c.tourne=false;let der=0;await J.anime(.45+1.1*Math.sqrt(c.min/60),k=>{c.temps(k);avance(fait+c.min*k);if(k-der>.12){der=k;Sons.bruit('herbe',.12,2.2)}});fait+=c.min;avance(fait)}}
  pas(s){if(s>0)this.ajouter(this.C.sabliers.sortes.at(-1).min,this.C.sabliers.sortes.at(-1).ou);else if(this.pose.length)this.retirer(this.pose.at(-1))}
  // Au clavier : 1, 2, 3, 4 pour les quatre sabliers, Retour arrière pour en reprendre un.
  touche(e){const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code),o=m&&this.C.sabliers.sortes[m[1]-1];if(o){this.ajouter(o.min,o.ou);return true}if(e.key=='Backspace'){if(this.pose.length)this.retirer(this.pose.at(-1));return true}return false}
  pret(){return this.pose.length>0}
  maj(dt){const k=Math.min(1,dt*12);for(const c of this.pose)if(c.p?.x!==undefined&&!c.destroyed&&!c.tourne){c.x+=(c.p.x-c.x)*k;c.y+=(c.p.y-c.y)*k}}
  // Une horloge à aiguilles ; son heure en chiffres est dessous.
  horloge(C){const G=this.G,[x,y]=C.ou,r=C.rayon,c=new T.Container();c.position.set(x,y);G.ombre(x+6,y+12,r*2.6,r*2.6,.5);const g=new T.Graphics().circle(0,0,r).fill(0x7a4a22).circle(0,0,r*.9).fill(0xe8c46a).circle(0,0,r*.84).fill(0xfff6df);for(let i=0;i<60;i++){const a=i*Math.PI/30,l=i%5?.05:.12;g.moveTo(Math.sin(a)*r*.8,-Math.cos(a)*r*.8).lineTo(Math.sin(a)*r*(.8-l),-Math.cos(a)*r*(.8-l)).stroke({width:i%5?2:5,color:0x5a3413})}c.addChild(g);
    for(const n of[12,3,6,9]){const t=new T.Text({text:n,style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:r*.3,fill:0x5a3413}}),a=n*Math.PI/6;t.anchor.set(.5);t.position.set(Math.sin(a)*r*.54,-Math.cos(a)*r*.54);c.addChild(t)}
    const aig=(l,w,q)=>{const s=new T.Graphics().roundRect(-w/2,-l,w,l+r*.12,w/2).fill(q);c.addChild(s);return s};const H=aig(r*.44,r*.1,0x3a200a),M=aig(r*.7,r*.06,0xc8452e);c.addChild(new T.Graphics().circle(0,0,r*.07).fill(0x3a200a));G.monde.addChild(c);const p=G.plaquette('',()=>[x,y+r+34],'grand terre');this.regler=m=>{M.rotation=m/60*2*Math.PI;H.rotation=m/720*2*Math.PI;const t=heure(m);if(p.t!==t){p.t=t;p.l=0;p.e.innerHTML=`<b>${t}</b>`}};return c}
}
