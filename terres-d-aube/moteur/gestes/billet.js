// Le billet à l'envers : on l'approche de l'eau, et son reflet se lit à l'endroit. Plus le papier est loin de l'eau, plus le reflet est loin, de l'autre côté.
// Nombres et textes : contenu/gestes.json → billet. eau : hauteur de la surface de l'eau, sur la peinture ; pres : distance à partir de laquelle on peut lire.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';
export class Billet{
  constructor(G,C){this.G=G;this.C=C;this.d=C.depart}
  feuille(){const C=this.C,c=new T.Container(),s=new T.Sprite(this.G.im.papier),[l,h]=C.taille_papier;s.anchor.set(.5);s.width=l;s.height=h;c.addChild(s);const t=new T.Text({text:C.texte.join('\n'),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:C.ecriture,lineHeight:C.ecriture*1.32,fill:0x3a2410,align:'center'},resolution:2});t.anchor.set(.5);c.addChild(t);return c}
  async monter(){const G=this.G,C=this.C;this.bas=new T.Container();this.haut=new T.Container();G.monde.addChild(this.bas,this.haut);this.reflet=this.feuille();this.bas.addChild(this.reflet);this.papier=this.feuille();this.papier.scale.y=-1;this.o=G.ombre(C.x,C.eau,C.taille_papier[0]*1.2,60,.35,this.bas);this.haut.addChild(this.papier);
    this.ligne=new T.Sprite(J.eff.light_01);this.ligne.anchor.set(.5);this.ligne.blendMode='add';this.ligne.tint=0xbfeaff;this.ligne.width=2300;this.ligne.height=26;this.ligne.position.set(C.x,C.eau);this.bas.addChild(this.ligne);
    this.pr=G.prise(C.nom,()=>[C.x,this.y+C.taille_papier[1]/2,...C.taille_papier],{clic:()=>this.regler(this.d>C.pres?this.d-C.pas:C.depart,true),debut:()=>{this.g0=null},bouge:(X,Y)=>{this.g0??=this.y-Y;this.regler(C.eau-C.taille_papier[1]/2-(Y+this.g0))}});this.placer_()}
  get y(){return this.C.eau-this.C.taille_papier[1]/2-this.d}
  debut(){this.G.main([this.C.x,this.y],[this.C.x,this.y+this.d*.8])}
  placer_(){const C=this.C,f=Math.max(0,1-Math.max(0,this.d-C.pres)/(C.depart-C.pres));this.papier.position.set(C.x,this.y);this.reflet.position.set(C.x,2*C.eau-this.y);this.reflet.alpha=.12+.8*f*f;this.reflet.tint=0xcfe9ff;this.o.alpha=.2+.3*f}
  regler(d,anime){const C=this.C;d=Math.max(0,Math.min(C.depart+30,d));if(anime){const a=this.d;this.G.montre?.remove();J.anime(.3,k=>{this.d=mel(a,d,lisser(k));this.placer_()}).then(()=>this.G.jauge());Sons.bruit('page',.3)}else{this.d=d;this.placer_()}if(!this.lu&&d<=C.pres){this.lu=true;Sons.bruit('Cristal',.4,1.2);const[x,y]=this.G.pos([C.x,C.eau]);this.G.gerbe(x,y,'halo',0xcff4ff,{nb:14,force:.5});this.G.dire(C.lu)}this.G.jauge()}
  pas(s){this.regler(this.d+s*this.C.pas,true)}
  touche(e){const s={ArrowDown:-1,ArrowUp:1}[e.key];if(!s)return false;this.regler(this.d+s*this.C.pas,true);return true}
  pret(){return this.d<=this.C.pres+1}
  maj(dt,t){if(this.reflet){this.reflet.skew.x=Math.sin(t*1.6)*.012;this.reflet.scale.set(1+Math.sin(t*2.1)*.004,1+Math.sin(t*1.7+1)*.012);this.ligne.alpha=.5+.12*Math.sin(t*2)}}
  async verifier(){this.G.dire('');Sons.bruit('niveau',.4);await pause(300);await this.G.parler(this.C.fin);return true}
}
