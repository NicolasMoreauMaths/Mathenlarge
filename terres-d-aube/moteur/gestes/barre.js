// À la barre du navire de Coralie : un ordre de route dit de combien tourner, et sur quelle distance avancer.
// L'élève tourne la barre, lit l'angle sur l'anneau gradué autour du navire, choisit le nombre de sabliers, et le navire part pour de vrai.
// À la dernière traversée, la brume se lève : plus d'ordre, il invente sa route entre les récifs.
// Vu du ciel, tout droit. Nombres et textes : contenu/gestes.json → barre. Un cap est en degrés, 0 = vers la droite de l'écran, dans le sens des aiguilles.
// manches : sablier = les kilomètres faits pendant un sablier ; choix = {depart:[x,y,cap], ordres:[{a, km}]} (a > 0 : vers tribord) ou {depart, but:[x,y], recifs:[[x,y,rayon]]}.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {pause,lisser,mel} from '../gestes.js';import {fr} from '../interface.js';
const rad=a=>a*Math.PI/180,tour=a=>((a+540)%360)-180,BORD={1:0x3ecf7a,[-1]:0xff5a4a};
// Où arrive le navire après une manœuvre, et ce qu'il touche en chemin (l'outil outils/barre.mjs s'en sert aussi pour vérifier les traversées).
export const naviguer=(C,m,v,p,a,nb)=>{const cap=p[2]+a,L=nb*m.sablier*C.km,ux=Math.cos(rad(cap)),uy=Math.sin(rad(cap));for(let d=0;d<=L;d+=4){const x=p[0]+ux*d,y=p[1]+uy*d;if((v.recifs||[]).some(r=>Math.hypot(x-r[0],y-r[1])<r[2]+C.coque))return{p:[x,y,cap],d,touche:'recif'};if(x<C.mer[0]||x>C.mer[2]||y<C.mer[1]||y>C.mer[3])return{p:[x,y,cap],d,touche:'loin'}}return{p:[p[0]+ux*L,p[1]+uy*L,cap],d:L}};
export class Barre{
  constructor(G,C){this.G=G;this.C=C;this.k=0;this.v=0;this.a=0;this.nb=0;this.etiq=[];this.roue=0;this.eau=0}
  get m(){return this.C.manches[this.k]}get choix(){return this.m.choix[this.v%this.m.choix.length]}get ordre(){return this.choix.ordres?.[this.e]}
  async monter(){const G=this.G,C=this.C;for(const n of['fond','sillage','sol','anneau','bateaux','brume','dessus'])G.monde.addChild(this[n]=new T.Container());
    this.ob=G.ombre(0,0,C.navire*.5,C.navire,.4,this.bateaux);this.bateau=new T.Sprite(G.im.navire_ciel);this.bateau.anchor.set(.5,C.pivot);this.bateau.scale.set(C.navire/this.bateau.texture.height);this.bateaux.addChild(this.bateau);
    // la brume, percée autour du navire
    this.brume.filters=[new T.AlphaFilter({alpha:1})];this.brume.addChild(new T.Graphics().rect(-700,-500,3320,2080).fill({color:0xe4eef5,alpha:.86}));this.nappes=Array.from({length:30},(_,i)=>{const s=new T.Sprite(J.eff.fumee);s.anchor.set(.5);s.tint=i%3?0xffffff:0xbfd6e6;s.width=s.height=520+300*Math.random();s.x0=Math.random()*2300-190;s.y=Math.random()*1200-60;s.alpha=.34;s.f=Math.random()*9;this.brume.addChild(s);return s});
    this.trou=new T.Graphics();for(let i=0;i<34;i++)this.trou.circle(0,0,C.vue+(33-i)*6).fill({color:0xffffff,alpha:.05+.006*i});this.trou.blendMode='erase';this.trous=new T.Container();this.brume.addChild(this.trous,this.trou);
    // l'anneau : 0 devant le navire, puis les degrés de chaque côté
    const R=C.anneau,g=this.cadran=new T.Graphics();g.circle(0,0,R+34).fill({color:0x0e2a44,alpha:.5}).circle(0,0,R-26).cut();g.circle(0,0,R+34).stroke({width:5,color:0xf3cf7f}).circle(0,0,R-26).stroke({width:3,color:0xf3cf7f,alpha:.8});
    for(let d=0;d<360;d+=5){const q=rad(d),l=d%30?d%10?10:18:26;g.moveTo(Math.cos(q)*(R-26),Math.sin(q)*(R-26)).lineTo(Math.cos(q)*(R-26+l),Math.sin(q)*(R-26+l))}g.stroke({width:3,color:0xffffff});this.anneau.addChild(this.arc=new T.Graphics(),g);
    this.nombres=[];for(let d=-150;d<=180;d+=30){const t=new T.Text({text:Math.abs(d)+(d?'':'°'),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:30,fill:0xffffff}});t.anchor.set(.5);t.position.set(Math.cos(rad(d))*(R+17),Math.sin(rad(d))*(R+17));t.scale.set(.86);this.anneau.addChild(t);this.nombres.push(t)}
    this.anneau.addChild(this.fleche=new T.Graphics());this.pointe=new T.Container();this.pointe.addChild(new T.Graphics().circle(0,0,30).fill(0xffffff).stroke({width:7,color:0xd8432e}).moveTo(-9,-13).lineTo(11,0).lineTo(-9,13).closePath().fill(0xd8432e));this.dessus.addChild(this.pointe);
    // la barre et les sabliers, sur le côté
    const[bx,by]=C.barre;G.ombre(bx+8,by+20,C.roue*2.5,C.roue*2.5,.55,this.dessus);this.volant=G.objet('barre',bx,by,C.roue*2,{ay:.5,dans:this.dessus});this.rang=new T.Container();this.dessus.addChild(this.rang);
    let q=null,reste=0;G.prise('La barre',()=>[bx,by+C.roue*1.05,C.roue*2.1,C.roue*2.1],{clic:e=>{const b=e.currentTarget.getBoundingClientRect();this.tourner(this.a+5*(e.clientX&&e.clientX<b.left+b.width/2?-1:1))},debut:(x,y)=>{q=Math.atan2(y-by,x-bx);reste=0},bouge:(x,y)=>{const a=Math.atan2(y-by,x-bx);let d=a-q;d-=Math.round(d/(2*Math.PI))*2*Math.PI;q=a;reste+=d*180/Math.PI;const n=Math.trunc(reste/C.demultiplie);if(n){reste-=n*C.demultiplie;this.tourner(this.a+5*n)}}});
    G.prise('Le nouveau cap',()=>[this.pointe.x,this.pointe.y+42,84,84],{bouge:(x,y)=>{const p=this.p;this.tourner(Math.round(tour(Math.atan2(y-p[1],x-p[0])*180/Math.PI-p[2])/5)*5)}});
    G.plaquette('',()=>[bx,by],'cache');this.poser()}
  debut(){const[x,y]=this.C.barre,r=this.C.roue*.8;this.G.main([x-r*.7,y-r*.7],[x+r*.7,y-r*.7])}
  oter(L){for(const p of L)p.e.remove();this.G.plaques=this.G.plaques.filter(p=>!L.includes(p))}
  // Une traversée : le navire à son point de départ, et ce qui l'attend.
  poser(){const G=this.G,C=this.C,m=this.m,v=this.choix;this.oter(this.etiq);for(const c of[this.sol,this.sillage,this.trous])for(const e of c.removeChildren())e.destroy({children:true});this.e=0;this.p=[...v.depart];this.reste=m.max||0;this.brume.visible=true;this.brume.alpha=m.libre?0:1;this.placerBateau();
    for(const[i,r]of(v.recifs||[]).entries()){const e=new T.Sprite(J.eff.halo);e.anchor.set(.5);e.position.set(r[0],r[1]);e.width=e.height=r[2]*3;e.alpha=.5;this.sol.addChild(e);const s=G.objet(i%2?'recif2':'recif1',r[0],r[1],r[2]*2.1,{ay:.55,dans:this.sol});s.rotation=i*.35-.3}
    if(v.but){this.cercle=new T.Graphics();this.cercle.position.set(...v.but);this.sol.addChild(this.cercle);this.bouee(v.but)}else this.cercle=null;
    this.etiq=[G.plaquette('',()=>C.ordres_ou,'ardoise commande route'),G.plaquette('',()=>C.sabliers_ou,'terre')];if(v.but)this.etiq.push(G.plaquette(C.nom_but,()=>[v.but[0],v.but[1]+C.rayon+26],'terre'));
    if(m.bords)this.etiq.push(...[-1,1].map(s=>G.plaquette(s>0?'tribord':'bâbord',()=>{if(this.va)return[-999,-999];const q=rad(this.p[2]+90*s);return[this.p[0]+Math.cos(q)*(C.anneau+92),this.p[1]+Math.sin(q)*(C.anneau+60)]},s>0?'bord vert':'bord rouge')));
    this.preparer()}
  preparer(){const m=this.m,o=this.ordre;if(!this.cercle)for(const s of[...this.sol.children])if(s.b)J.anime(.5,k=>{if(!s.destroyed)s.alpha=1-k}).then(()=>s.destroyed||s.destroy());this.nb=0;this.a=0;this.va=false;this.anneau.visible=this.pointe.visible=true;const[x,y,h]=this.p;this.anneau.position.set(x,y);this.anneau.rotation=rad(h);for(const t of this.nombres)t.rotation=-rad(h);
    this.etiq[0].e.innerHTML=o?`<small>Traversée ${this.k+1} sur ${this.C.manches.length}${this.choix.ordres.length>1?`<br>Ordre ${this.e+1} sur ${this.choix.ordres.length}`:''}</small><span>Tourne de <b>${Math.abs(o.a)}°</b><br>vers <b>${o.a>0?'tribord':'bâbord'}</b>,<br>puis avance<br>de <b>${o.km} km</b></span>`:`<small>Traversée ${this.k+1} sur ${this.C.manches.length}</small><span>${m.ecrit}<br>Manœuvres : <b>${this.reste}</b></span>`;this.etiq[0].l=0;this.compter();this.tracer();this.G.jauge()}
  bouee([x,y]){const s=this.G.objet('bouee',x,y+18,this.C.bouee,{dans:this.sol});s.x0=x;s.b=true;return s}
  placerBateau(){const[x,y,h]=this.p;this.bateau.position.set(x,y);this.bateau.rotation=rad(h-90);this.ob.position.set(x-9,y+12);this.ob.rotation=this.bateau.rotation;this.trou.position.set(x,y)}
  tourner(a){a=tour(a);if(a==this.a||this.va)return;this.G.montre?.remove();Sons.bruit('clic',.22,.8+Math.abs(a)/220);this.roueVise=(this.roueVise||0)+rad(tour(a-this.a)*this.C.demultiplie/5);this.a=a;this.tracer();this.G.jauge()}
  // La flèche du nouveau cap, l'angle ouvert, et les kilomètres quand on trace sa route soi-même.
  tracer(){const C=this.C,R=C.anneau,a=rad(this.a),c=BORD[this.a<0?-1:1],u=[Math.cos(a),Math.sin(a)],n=[-u[1],u[0]],L=this.m.libre?C.regle*C.km:R-28;this.arc.clear();if(this.a)this.arc.moveTo(0,0).arc(0,0,R-28,Math.min(0,a),Math.max(0,a)).closePath().fill({color:c,alpha:.34});
    const f=this.fleche.clear();for(let d=0;d<R-30;d+=24)f.moveTo(d,0).lineTo(Math.min(d+14,R-30),0);f.stroke({width:5,color:0xffffff,alpha:.9});f.moveTo(0,0).lineTo(u[0]*L,u[1]*L).stroke({width:12,color:0x2a1c10,alpha:.7}).moveTo(0,0).lineTo(u[0]*L,u[1]*L).stroke({width:6,color:0xffe27a});
    if(this.m.libre){for(let i=1;i<=C.regle;i++){const d=i*C.km,h=i%5?11:20;f.moveTo(u[0]*d-n[0]*h,u[1]*d-n[1]*h).lineTo(u[0]*d+n[0]*h,u[1]*d+n[1]*h)}f.stroke({width:5,color:0xffffff})}
    const q=rad(this.p[2]+this.a),l=R+76;this.pointe.position.set(this.p[0]+Math.cos(q)*l,this.p[1]+Math.sin(q)*l);this.pointe.rotation=q}
  pas(s){const n=Math.max(0,Math.min(this.C.max,this.nb+s));if(n==this.nb)return;this.nb=n;Sons.bruit('coup',.25,1.3);this.compter()}
  compter(){const C=this.C,L=this.rang.children;while(L.length>this.nb)L.at(-1).destroy();while(L.length<this.nb){const s=this.G.objet('sablier',0,C.sabliers_ou[1]+C.sablier+34,C.sablier,{ay:.5,dans:this.rang}),e=s.scale.x;s.y-=C.sablier*.5;J.anime(.2,k=>{if(!s.destroyed)s.scale.set(e*(.5+.5*lisser(k)))})}
    L.forEach((s,i)=>s.x=C.sabliers_ou[0]+(i-(this.nb-1)/2)*C.sablier*.72);const p=this.etiq[1];p.e.innerHTML=`1 sablier = <b>${fr(this.m.sablier)} km</b>`;p.l=0}
  pret(){return this.nb>0&&!this.va}
  touche(e){const k=e.key;if(k=='ArrowLeft'||k=='ArrowRight'){this.tourner(this.a+(k=='ArrowRight'?5:-5));return true}return false}
  maj(dt,t){for(const s of this.nappes){s.x=((s.x0+t*14+s.f*40+260)%2500)-260;s.rotation=Math.sin(t*.1+s.f)*.5}this.roue+=((this.roueVise||0)-this.roue)*Math.min(1,dt*12);this.volant.rotation=this.roue;const e=this.C.navire/this.bateau.texture.height;this.bateau.scale.set(e*(1+.01*Math.sin(t*1.7)),e*(1+.014*Math.sin(t*1.3+1)));this.pointe.scale.set(1+(this.a?0:.09*Math.sin(t*5)));
    for(const s of this.sol.children)if(s.b)s.rotation=.13*Math.sin(t*2+s.x0);if(this.cercle&&!this.cercle.destroyed){const c=this.cercle.clear();for(let i=0;i<3;i++){const q=(t*.3+i/3)%1;c.circle(0,0,this.C.rayon*(.25+.75*q)).stroke({width:6,color:0xffffff,alpha:.75*(1-q)})}c.circle(0,0,this.C.rayon).stroke({width:5,color:0xffe27a,alpha:.9})}}
  ecume(x,y,cap){for(const s of[-1,1]){const o=new T.Sprite(J.eff.halo),q=rad(cap);o.anchor.set(.5);const X=x-Math.cos(q)*this.C.navire*.36,Y=y-Math.sin(q)*this.C.navire*.36,n=[-Math.sin(q)*s,Math.cos(q)*s];o.width=o.height=22;this.sillage.addChild(o);J.anime(2,k=>{if(o.destroyed)return;o.position.set(X+n[0]*(9+30*k),Y+n[1]*(9+30*k));o.width=o.height=22+46*k;o.alpha=.65*(1-k)}).then(()=>o.destroyed||o.destroy())}}
  // Le navire vire, puis file : un sablier se retourne et se vide pour chaque morceau de route.
  async voguer(){const C=this.C,m=this.m,R=naviguer(C,m,this.choix,this.p,this.a,this.nb),d0=[...this.p];this.va=true;this.anneau.visible=this.pointe.visible=false;Sons.bruit('vent',.5);const a=this.a,un=m.sablier*C.km;
    await J.anime(.5+Math.abs(a)/150,k=>{this.p=[d0[0],d0[1],d0[2]+a*lisser(k)];this.placerBateau()});let der=0,vide=0;const S=[...this.rang.children],u=[Math.cos(rad(R.p[2])),Math.sin(rad(R.p[2]))];
    await J.anime(Math.max(.5,R.d/C.vitesse),k=>{const d=R.d*(k<.12?k*k/.24:(k-.06)/.94);this.p=[d0[0]+u[0]*d,d0[1]+u[1]*d,R.p[2]];this.placerBateau();if(d-der>17){der=d;this.ecume(this.p[0],this.p[1],this.p[2])}const q=d/un;S.forEach((s,i)=>{if(s.destroyed)return;const z=Math.max(0,Math.min(1,q-i));s.rotation=Math.min(1,z*4)*Math.PI;s.alpha=z>=1?.25:1});if(Math.floor(q)>vide){vide=Math.floor(q);Sons.bruit('clic',.35,1.4)}});
    this.p=[...R.p];this.placerBateau();return R}
  async verifier(){const G=this.G,C=this.C,m=this.m,o=this.ordre,a=this.a,km=this.nb*m.sablier;G.dire('');const R=await this.voguer(),[x,y]=this.p;
    if(o){if(a==o.a&&km==o.km){this.bouee([x+Math.cos(rad(this.p[2]))*C.navire*.62,y+Math.sin(rad(this.p[2]))*C.navire*.62]);const t=new T.Graphics();for(let i=0;i<5;i++)t.circle(x,y,C.vue*.8+(4-i)*26).fill({color:0xffffff,alpha:.3});t.blendMode='erase';this.trous.addChild(t);Sons.bruit('Cristal',.55,.9);G.bravo(x,y);await pause(800);
        if(++this.e<this.choix.ordres.length){await G.parler(m.entre);this.preparer();G.dire(m.accueil2||m.accueil);return false}return this.suite()}
      Sons.bruit('rate',.5);await pause(300);const plus={ton:Math.abs(a),but:Math.abs(o.a),fait:fr(km),km:fr(o.km),bord:o.a>0?'tribord':'bâbord',cote:o.a>0?'droite':'gauche',un:fr(m.sablier)};
      await G.parler(Math.abs(a)==Math.abs(o.a)&&a!=o.a&&Math.abs(a)!=180?C.dit_bord:a!=o.a?C.dit_angle:C.dit_km,plus);return this.autre(C.dit_autre)}
    if(R.touche=='recif'){Sons.bruit('gros_coup',.6,.8);G.choc=.7;const[X,Y]=G.pos([x,y]);G.gerbe(X,Y,'halo',0xffffff,{nb:26,force:.7,taille:.5,vie:.8});await pause(500);await G.parler(C.dit_recif);return this.autre(C.dit_autre_libre)}
    if(R.touche){Sons.bruit('rate',.5);await G.parler(C.dit_loin);return this.autre(C.dit_autre_libre)}
    if(Math.hypot(x-this.choix.but[0],y-this.choix.but[1])<=C.rayon){Sons.bruit('Cristal',.6,.8);G.bravo(...this.choix.but);await pause(800);return this.suite()}
    if(--this.reste<=0){Sons.bruit('rate',.5);await G.parler(C.dit_fini);return this.autre(C.dit_autre_libre)}this.preparer();G.dire(m.accueil2||m.accueil);return false}
  async suite(){const G=this.G;await G.parler(this.m.suite);if(this.k+1>=this.C.manches.length)return true;this.k++;this.v=0;const br=this.brume.alpha;await this.passer();const f=this.m.libre?0:1;if(br&&!f){this.brume.alpha=1;await G.parler(this.m.dit);Sons.bruit('vent',.6);await J.anime(1.8,k=>this.brume.alpha=1-lisser(k));this.brume.visible=false}else await G.parler(this.m.dit);G.dire(this.m.accueil);return false}
  // Un coup de brume, et le navire est ailleurs.
  async passer(){this.brume.visible=true;const b=this.brume.alpha;await J.anime(.45,k=>{this.trou.scale.set(1-.98*lisser(k));this.brume.alpha=mel(b,1,k)});this.poser();const f=this.brume.alpha;await J.anime(.45,k=>{this.trou.scale.set(.02+.98*lisser(k));this.brume.alpha=mel(1,f,k)})}
  async autre(t){this.v++;await this.passer();await this.G.parler(t);this.G.dire(this.m.accueil);return false}
}
