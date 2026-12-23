// Humains (pièces KayKit assemblées et teintées d'après contenu/personnages.json) et Familiers.
import * as T from '../lib/bibliotheques.js';import {charger} from './monde.js';
const HSL={};
export class Troupe{
  async preparer(P,F){this.P=P;this.F=F;this.mat={};this.humains=await charger('modeles/humains.glb');this.fam={}}
  async familier(id){return this.fam[id]??=await charger(`modeles/${id}.glb`)}
  matiere(m,teinte){const k=m.name+(teinte||'');if(this.mat[k])return this.mat[k];const n=new T.MeshLambertMaterial({map:m.map});
    if(teinte&&this.P.teintes[teinte]){const im=m.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,cv.width,cv.height),a=d.data,c=new T.Color(),R=this.P.teintes[teinte];
      for(let i=0;i<a.length;i+=4){c.setRGB(a[i]/255,a[i+1]/255,a[i+2]/255);c.getHSL(HSL);const h=HSL.h*360;for(const[h0,h1,l0,l1,t,s,l]of R)if(h>=h0&&h<=h1&&HSL.l>=l0&&HSL.l<=l1){c.setHSL((t??h)/360,Math.min(1,HSL.s*s),Math.min(.97,HSL.l*l));a[i]=c.r*255;a[i+1]=c.g*255;a[i+2]=c.b*255;break}}
      x.putImageData(d,0,0);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.flipY=m.map.flipY;t.wrapS=m.map.wrapS;t.wrapT=m.map.wrapT;n.map=t}
    return this.mat[k]=n}
  humain(nom){const p=this.P.personnages[nom],o=T.cloner(this.humains.scene),garde={};const g=(piece,t)=>garde[piece]=t;g(p.tete[0],p.tete[1]);for(const m of['ArmLeft','ArmRight','Body','LegLeft','LegRight'])g(p.corps[0]+'_'+m,p.corps[1]);for(const k of['cape','chapeau','main'])if(p[k])g(p[k][0],p[k][1]);
    const jeter=[];o.traverse(n=>{if(n.isMesh){const nn=garde[n.name]!==undefined||n.name in garde?n.name:null;if(!nn)jeter.push(n);else{n.material=this.matiere(n.material,garde[nn]);n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false}}});jeter.forEach(n=>n.removeFromParent());
    return new Acteur(o,this.humains.animations,p.taille,'humain')}
  async creature(id,k=1){const g=await this.familier(id),o=T.cloner(g.scene);o.traverse(n=>{if(n.isMesh){const m=n.material;n.material=this.mat[id]??=new T.MeshLambertMaterial({map:m.map});n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false}});return new Acteur(o,g.animations,.01*this.F.familiers[id].taille*k*this.ech(o),'familier',id)}
  ech(o){return 1}
}
export class Acteur{
  constructor(o,anims,taille,genre,id){this.corps=o;this.g=new T.Group();this.g.add(o);o.scale.multiplyScalar(taille);this.genre=genre;this.id=id;this.mix=new T.AnimationMixer(o);this.clips={};for(const a of anims)this.clips[a.name]=a;this.cap=0;this.haut=genre=='humain'?2.35*taille:0;
    this.repos=genre=='humain'?'Idle':this.clips.Idle?'Idle':'Flying';this.vol=this.repos=='Flying'?.35:0;this.jouer(this.repos)}
  get p(){return this.g.position}
  jouer(n,{fois=0,fondu=.18,vitesse=1,tenir=false}={}){const c=this.clips[n];if(!c)return Promise.resolve();const a=this.mix.clipAction(c);if(this.act===a&&!fois)return Promise.resolve();a.reset().setEffectiveTimeScale(vitesse).setEffectiveWeight(1);a.setLoop(fois?T.LoopOnce:T.LoopRepeat,fois||Infinity);a.clampWhenFinished=true;if(this.act&&this.act!==a)a.crossFadeFrom(this.act,fondu,false);a.play();this.act=a;this.nom=n;
    if(!fois)return Promise.resolve();this.occupe=true;return new Promise(r=>{const f=e=>{if(e.action!==a)return;this.mix.removeEventListener('finished',f);this.occupe=false;if(!tenir&&this.act===a)this.jouer(this.repos);r()};this.mix.addEventListener('finished',f);setTimeout(()=>{this.occupe=false;r()},c.duration*1000/vitesse+400)})}
  vers(x,z){this.cap=Math.atan2(x-this.p.x,z-this.p.z)}
  poser(x,z,monde){this.p.set(x,monde.sol(x,z)+this.vol,z)}
  maj(dt){let d=this.cap-this.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));this.g.rotation.y+=d*Math.min(1,dt*11);this.mix.update(dt)}
}
