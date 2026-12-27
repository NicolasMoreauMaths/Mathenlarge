// Tout ce qui se dessine : le village peint, les personnages, les lueurs. PixiJS fait le travail.
import {depot} from './depot.js';
import {Ecran} from './ecran.js';import * as T from '../lib/bibliotheques.js';
const V=`in vec2 aPosition;out vec2 vP;out vec2 vQ;uniform mat3 uProjectionMatrix;uniform mat3 uWorldTransformMatrix;uniform mat3 uTransformMatrix;uniform vec4 uRect;
void main(){vQ=aPosition;vP=uRect.xy+aPosition*uRect.zw;gl_Position=vec4((uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix*vec3(vP,1.)).xy,0.,1.);}`;
const COMMUN=`precision highp float;in vec2 vP;in vec2 vQ;out vec4 finalColor;uniform vec4 uRect;uniform float uTemps;uniform float uJour;uniform vec2 uMonde;uniform float uSoir;uniform float uEau;uniform float uDedans;uniform sampler2D uDonnees;
// ce qui cache : rouge quand le rempart est entier, bleu quand il est coupé (on est à l'intérieur)
float devant(vec4 d){return uJour>.5||uEau>.5?d.r:d.b;}
vec2 vent(vec2 p,float f){return vec2(sin(uTemps*1.15+p.x*.006+p.y*.004)+.5*sin(uTemps*2.4+p.x*.021-p.y*.017),.45*cos(uTemps*1.5+p.y*.012+p.x*.009))*f*2.1;}`;
// Le village : deux peintures (nuit, aube) que l'on fond l'une dans l'autre ; vent, vagues et lanterne par-dessus.
const F_FOND=COMMUN+`uniform sampler2D uNuit;uniform sampler2D uAube;uniform vec3 uLanterne;uniform vec4 uCarte;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 d=texture(uDonnees,(vP-uCarte.xy)/uCarte.zw);float t=uTemps,eau=uEau*smoothstep(.02,.06,d.b),loin=uEau*max(0.,(d.b-.06)/.94);
  vec2 o=vent(vP,d.g)+eau*vec2(sin(vP.y*.045+t*1.1)+sin(vP.y*.1-t*.8+vP.x*.02),.8*sin(vP.x*.035+t*.9))*(1.2+2.4*loin);
  vec2 q=vQ+o/uRect.zw;vec4 n4=texture(uNuit,q);vec3 N=n4.rgb/max(n4.a,.004);vec4 a4=texture(uAube,q);float al=a4.a;vec3 A=a4.rgb/max(al,.004);
  // une maison n'a qu'une peinture : le soir, on l'assombrit, et ce qui est chaud reste éclairé
  N=mix(N,N*vec3(.36,.40,.66)+N*vec3(.30,.17,.05)*smoothstep(.25,.7,N.r),min(uSoir,1.)*step(uSoir,1.5));
  // dehors, quand la nuit retombe : une vraie nuit, bleue ; seul ce que les lampes touchent reste chaud
  if(uSoir>1.5){float gr=dot(N,vec3(.3,.59,.11));N=mix(vec3(gr),N,.78)*vec3(.27,.36,.68)+vec3(.0,.008,.03);}
  vec2 e=(vP-uLanterne.xy)*vec2(1.,1.35);float l=exp(-dot(e,e)/(2.*150.*150.))*uLanterne.z;
  N+=A*vec3(1.,.66,.34)*l*.85;
  float nu=n(vP*.0016+vec2(t*.035,t*.012))*.65+n(vP*.0042+vec2(t*.06,0.))*.35;nu=mix(.84,1.05,smoothstep(.32,.6,nu));nu=mix(nu,1.,uDedans);A*=nu;N*=nu;
  vec3 c=mix(N,A,uJour);
  // écume qui avance vers le sable, et reflets
  float w=n(vP*.012+t*.12)*.5+n(vP*.03-t*.1)*.25,ph=fract(loin*7.+w*1.1+t*.075),ec=(smoothstep(.0,.05,ph)*(1.-smoothstep(.06,.2,ph)))*(1.-smoothstep(.12,.42,loin))*smoothstep(.35,.62,n(vP*.022+3.)+.18);
  ec=max(ec,(1.-smoothstep(.0,.035+.03*sin(t*.8+vP.y*.004),loin))*.75);
  ec*=1.-smoothstep(.05,.09,abs(d.b-texture(uDonnees,(vP-uCarte.xy+vec2(4.,0.))/uCarte.zw).b)+abs(d.b-texture(uDonnees,(vP-uCarte.xy-vec2(4.,0.))/uCarte.zw).b)+abs(d.b-texture(uDonnees,(vP-uCarte.xy+vec2(0.,4.))/uCarte.zw).b)+abs(d.b-texture(uDonnees,(vP-uCarte.xy-vec2(0.,4.))/uCarte.zw).b)); // pas d'écume collée aux objets
  float br=n(vP*vec2(.028,.075)+vec2(t*.35,-t*.22))*n(vP*vec2(.05,.12)-vec2(t*.3,t*.12));float ecl=smoothstep(.44,.85,br)*(.5+.5*sin(t*.9+vP.x*.05+vP.y*.09));
  c+=eau*(ec*mix(vec3(.24,.33,.52),vec3(.72,.68,.6),uJour)+ecl*mix(vec3(.10,.17,.30),vec3(.80,.56,.28),uJour)*(.35+.65*loin));
  finalColor=vec4(c*al,al);}`;
// Un personnage : caché point par point par ce qui se trouve devant lui, et éclairé par l'endroit où il est.
const F_IMAGE=COMMUN+`uniform sampler2D uTex;uniform vec4 uCadre;uniform vec2 uAtlas;uniform vec4 uTeinte;uniform float uPied;uniform float uFantome;uniform float uEclat;uniform float uPierre;
float hp(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float np(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hp(i),hp(i+vec2(1,0)),f.x),mix(hp(i+vec2(0,1)),hp(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 c=texture(uTex,(uCadre.xy+vQ*uCadre.zw)/uAtlas);
  // endormi : une petite statue, le gris de la pierre, du givre sur ce qui regarde le ciel. La couleur revient par le bas quand il se réveille.
  if(uPierre>.001){vec2 q=vQ*uCadre.zw;float g=dot(c.rgb,vec3(.3,.59,.11)),gr=np(q*.35)*.6+np(q*.9)*.4,m=smoothstep(-.12,.12,uPierre*1.24-.12-(vQ.y)+.18*(gr-.5)*step(.02,1.-uPierre));vec4 h=texture(uTex,(uCadre.xy+clamp(vQ-vec2(0.,5./uCadre.w),0.,1.)*uCadre.zw)/uAtlas);float s=(1.-h.a)*c.a*smoothstep(.95,.3,vQ.y);vec3 st=(vec3(.36,.40,.50)*c.a*.42+g*vec3(.72,.77,.88)*.72)*(.84+.3*gr)+vec3(.55,.62,.72)*s*.8;c.rgb=mix(c.rgb,st,m);}vec2 u=vP/uMonde;float f=texture(uDonnees,u).g;float r=devant(texture(uDonnees,(vP+vent(vP,f))/uMonde));
  float cache=1.-smoothstep(uPied-.004,uPied-.0015,r);c*=uTeinte.a;vec3 k=mix(c.rgb*uTeinte.rgb,vec3(1.,.97,.86)*c.a,uEclat);
  finalColor=mix(vec4(k,c.a),vec4(vec3(.26,.30,.42)*c.a+k*.25,c.a)*uFantome,cache);}`;
// La lumière d'un drone : un éventail posé au sol. Elle ne monte pas sur ce qui est debout.
const V_CONE=`in vec2 aPosition;in float aLoin;out vec2 vP;out float vL;uniform mat3 uProjectionMatrix;uniform mat3 uWorldTransformMatrix;uniform mat3 uTransformMatrix;void main(){vP=aPosition;vL=aLoin;gl_Position=vec4((uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix*vec3(aPosition,1.)).xy,0.,1.);}`;
const F_CONE=`precision highp float;in vec2 vP;in float vL;out vec4 finalColor;uniform vec4 uCouleur;uniform vec2 uMonde;uniform float uTemps;uniform float uJour;uniform sampler2D uDonnees;
void main(){vec4 d=texture(uDonnees,vP/uMonde);float s=step(.97,uJour>.5?d.r:d.b);float a=uCouleur.a*(.95-.55*vL)*(1.-smoothstep(.93,1.,vL)*.6)*(.94+.06*sin(uTemps*9.+vL*22.))*mix(.22,1.,s);a+=smoothstep(.955,.985,vL)*.28*s*uCouleur.a;finalColor=vec4(uCouleur.rgb*a,a*.25);}`;
const geo=()=>new T.Geometry({attributes:{aPosition:{buffer:new Float32Array([0,0,1,0,1,1,0,1]),format:'float32x2'}},indexBuffer:new Uint32Array([0,1,2,0,2,3])});
export class Peintre{
  constructor(app,nom,K,nuit=true){this.app=app;this.nuit=nuit;this.nom=nom;this.T=K.tuiles||[2,1];this.K=K;this.k=K.points_par_metre;this.s=Math.SQRT1_2;this.L=(K.est-K.ouest)*this.k;this.H=Math.round((K.nord-K.sud)*this.k*this.s);
    this.monde=new T.Container();this.monde.sortableChildren=true;app.stage.addChild(this.monde);
    this.com=new T.UniformGroup({uTemps:{value:0,type:'f32'},uJour:{value:0,type:'f32'},uMonde:{value:new Float32Array([this.L,this.H]),type:'vec2<f32>'},uSoir:{value:0,type:'f32'},uEau:{value:0,type:'f32'},uDedans:{value:0,type:'f32'}});this.geo=geo();
    this.pFond=T.GlProgram.from({vertex:V,fragment:F_FOND,name:'fond'});this.pImage=T.GlProgram.from({vertex:V,fragment:F_IMAGE,name:'image'});this.vue={x:0,y:0,z:1}}
  // mètres → points de la peinture
  set soir(v){this.com.uniforms.uSoir=+v||0;this._soir=v}get soir(){return this._soir}
  X(x){return(x-this.K.ouest)*this.k}Y(y,z=0){return this.H-(y-this.K.sud+z)*this.s*this.k}
  profondeur(y){return(y-this.K.sud+3)/(this.K.nord-this.K.sud+3)*.98}
  // nuit = false : un lieu où il fait toujours jour, il n'a qu'une peinture.
  static lots={};
  static fichiers(nom,fin,[c,r],nuit=true){return['donnees',...(nuit?['nuit','aube']:['aube']).flatMap(q=>Array.from({length:c*r},(_,i)=>q+'_'+i+fin))].map(f=>depot(`peintures/${nom}/${f}.webp`))}
  detruire(){const S=this.monde.children.map(m=>m.shader).filter(s=>s?.resources);this.monde.destroy({children:true});for(const s of S)s.destroy();if(this.tuiles_){for(const x of this.tuiles_)x.destroy(true);delete Peintre.lots[this.nom+this.fin];T.Assets.unload(depot(`peintures/${this.nom}/donnees.webp`))}else for(const u of Peintre.fichiers(this.nom,this.fin,this.T,this.nuit))T.Assets.unload(u)}
  // Une tuile de la peinture. Dans le jeu livré en paquet (outils/paquet.py), les tuiles d'un lieu sont réunies dans un seul fichier : window.TUILES[lieu][tuile] = [début, taille].
  async tuile(f){const I=window.TUILES?.[this.nom]?.[f];if(!I)return T.Assets.load({src:depot(`peintures/${this.nom}/${f}.webp`),data:{autoGenerateMipmaps:true}});const fin=f.endsWith('_l')?'_l':'',k=this.nom+fin,lot=await(Peintre.lots[k]??=fetch(depot(`peintures/${this.nom}/tuiles${fin}.bin`)).then(r=>{if(!r.ok)throw new Error('tuiles '+k);return r.blob()}));
    const b=await createImageBitmap(lot.slice(I[0],I[0]+I[1],'image/webp')),x=T.Texture.from({resource:b,autoGenerateMipmaps:true},true);(this.tuiles_??=[]).push(x);return x}
  async fond(fin,avance){this.fin=fin;const Q=[this.nuit?'nuit':'aube','aube'],I=Array.from({length:this.T[0]*this.T[1]},(_,i)=>Q.map(q=>this.tuile(`${q=='nuit'?'coupe':q}_${i}${fin}`))),D=await T.Assets.load(depot(`peintures/${this.nom}/donnees.webp`));D.source.autoGenerateMipmaps=false;this.donnees=D;this.fonds=[];const[c,r]=this.T,n=c*r;let f=0;
    await Promise.all(Array.from({length:n},async(_,i)=>{const[a,b]=await Promise.all(I[i].map(p=>p.then(t=>{avance(++f/n/2);return t})));
      const u=new T.UniformGroup({uRect:{value:new Float32Array([i%c*this.L/c,(i/c|0)*this.H/r,this.L/c,this.H/r]),type:'vec4<f32>'},uLanterne:{value:new Float32Array(3),type:'vec3<f32>'},uCarte:{value:new Float32Array([0,0,this.L,this.H]),type:'vec4<f32>'}});
      const m=new T.Mesh({geometry:this.geo,shader:new T.Shader({glProgram:this.pFond,resources:{com:this.com,loc:u,uNuit:a.source,sNuit:a.source.style,uAube:b.source,uDonnees:D.source}})});m.zIndex=0;m.u=u.uniforms;this.monde.addChild(m);this.fonds.push(m)}))}
  // Un morceau du lieu dans un autre état (un pont cassé), posé sur la peinture. Il a ses propres données : l'eau y bouge aussi.
  calque(tex,don,[x0,y0,x1,y1]){const R=[this.X(x0),this.Y(y1),this.X(x1)-this.X(x0),this.Y(y0)-this.Y(y1)],u=new T.UniformGroup({uRect:{value:new Float32Array(R),type:'vec4<f32>'},uLanterne:{value:new Float32Array(3),type:'vec3<f32>'},uCarte:{value:new Float32Array(R),type:'vec4<f32>'}});
    const m=new T.Mesh({geometry:this.geo,shader:new T.Shader({glProgram:this.pFond,resources:{com:this.com,loc:u,uNuit:tex.source,sNuit:tex.source.style,uAube:tex.source,uDonnees:don.source}})});m.zIndex=1;m.u=u.uniforms;this.monde.addChild(m);return m}
  image(tex,fantome=0){const u=new T.UniformGroup({uRect:{value:new Float32Array(4),type:'vec4<f32>'},uCadre:{value:new Float32Array([0,0,tex.source.pixelWidth,tex.source.pixelHeight]),type:'vec4<f32>'},uAtlas:{value:new Float32Array([tex.source.pixelWidth,tex.source.pixelHeight]),type:'vec2<f32>'},uTeinte:{value:new Float32Array([1,1,1,1]),type:'vec4<f32>'},uPied:{value:0,type:'f32'},uFantome:{value:fantome,type:'f32'},uEclat:{value:0,type:'f32'},uPierre:{value:0,type:'f32'}});
    const m=new T.Mesh({geometry:this.geo,shader:new T.Shader({glProgram:this.pImage,resources:{com:this.com,loc:u,uTex:tex.source,uDonnees:this.donnees.source}})});m.u=u.uniforms;this.monde.addChild(m);return m}
  // n rayons ; maj(points) reçoit [x,y] en mètres : le sommet, puis le bout de chaque rayon.
  cone(n,couleur){this.pCone??=T.GlProgram.from({vertex:V_CONE,fragment:F_CONE,name:'cone'});const pos=new Float32Array((n+1)*2),lo=new Float32Array(n+1),ix=[];for(let i=1;i<n;i++)ix.push(0,i,i+1);
    const g=new T.Geometry({attributes:{aPosition:{buffer:pos,format:'float32x2'},aLoin:{buffer:lo,format:'float32'}},indexBuffer:new Uint32Array(ix)}),u=new T.UniformGroup({uCouleur:{value:new Float32Array(couleur),type:'vec4<f32>'}});
    const m=new T.Mesh({geometry:g,shader:new T.Shader({glProgram:this.pCone,resources:{com:this.com,loc:u,uDonnees:this.donnees.source}})});m.zIndex=3;m.blendMode='add';m.u=u.uniforms;this.monde.addChild(m);
    m.maj=(P,L,haut=0)=>{for(let i=0;i<=n;i++){pos[i*2]=this.X(P[i][0]);pos[i*2+1]=this.Y(P[i][1],i?0:haut);lo[i]=i?L[i]:0}g.getBuffer('aPosition').update();g.getBuffer('aLoin').update()};return m}
  // Une lueur posée sur l'image (lanterne, luciole, étincelle, fumée).
  lueur(tex,x,y,taille,teinte,alpha=1,mode='add'){const s=new T.Sprite(tex);s.anchor.set(.5);s.position.set(x,y);s.width=s.height=taille;s.tint=teinte;s.alpha=alpha;s.blendMode=mode;s.zIndex=5000;this.monde.addChild(s);return s}
  // Place la caméra : centre en points de peinture, z = points d'écran par point de peinture.
  cadrer(x,y,z){const w=Ecran.l,h=Ecran.h;z=Math.max(z,w/this.L,h/this.H);const mx=w/2/z,my=h/2/z;x=Math.min(this.L-mx,Math.max(mx,x));y=Math.min(this.H-my,Math.max(my,y));this.vue={x,y,z};this.monde.scale.set(z);this.monde.position.set(w/2-x*z,h/2-y*z)}
  ecran(x,y){return[Ecran.l/2+(x-this.vue.x)*this.vue.z,Ecran.h/2+(y-this.vue.y)*this.vue.z]}
  sol(ex,ey){const px=(ex-Ecran.l/2)/this.vue.z+this.vue.x,py=(ey-Ecran.h/2)/this.vue.z+this.vue.y;return[px/this.k+this.K.ouest,(this.H-py)/this.k/this.s+this.K.sud]}
}
