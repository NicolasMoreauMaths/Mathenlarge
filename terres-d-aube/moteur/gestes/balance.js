// Le Pêcheur : une balance à bras. Les poissons dans le seau d'un côté ; de l'autre, un sac que l'on fait glisser sur la règle.
// La règle porte des kilos et des dixièmes : poser le sac au bon endroit, c'est savoir l'addition ET lire la graduation.
import * as T from '../../lib/bibliotheques.js';import {Sons} from '../sons.js';import {fr} from '../interface.js';import {pause,lisser,mel} from '../gestes.js';
export class Balance{
  constructor(G,C){this.G=G;this.C=C;this.v=0;this.angle=0;this.poids=Math.round(C.poissons.reduce((s,p)=>s+p.poids,0)*10)/10}
  async monter(){const G=this.G,C=this.C,[X,Y]=C.pivot,B=C.bras;G.ombre(X,C.sol-4,190,50,.8);G.objet('poteau',X,C.sol,C.sol-Y+70).scale.x*=1.5;
    this.cale=G.objet('poteau',X+C.cale,C.sol,C.sol-Y-B.epais*.4);this.cale.scale.x*=.8;
    const f=this.fleau=new T.Container();f.position.set(X,Y);G.monde.addChild(f);const p=G.objet('poutre',-B.gauche-50,0,B.epais,{ax:0,ay:.5,dans:f});p.width=B.gauche+50+C.max*B.kg+60;
    // la règle : un grand trait par kilo, un moyen au demi, un petit par dixième
    const g=new T.Graphics();for(let i=0;i<=C.max*10;i++){const h=i%10==0?.62:i%5==0?.46:.28;g.rect(i*B.kg/10-(i%10?1.5:2.5),B.epais*.5-B.epais*h,i%10?3:5,B.epais*h)}g.fill({color:0x2c1407,alpha:.9});f.addChild(g);
    for(let i=0;i<=C.max;i++){const t=new T.Text({text:i+(i==C.max?' kg':''),style:{fontFamily:'Fredoka',fontWeight:'600',fontSize:44,fill:0xfff1d6,stroke:{color:0x2c1407,width:9,join:'round'}}});t.anchor.set(i==C.max?.28:.5,1);t.position.set(i*B.kg,-B.epais*.5-4);f.addChild(t)}
    this.seau=new T.Container();this.seau.position.set(-B.gauche,B.epais*.3);f.addChild(this.seau);G.objet('seau_pese',0,C.seau*.96,C.seau,{dans:this.seau});this.dedans=new T.Container();this.seau.addChildAt(this.dedans,0);
    this.sac=new T.Container();f.addChild(this.sac);G.objet('poids',0,C.sac*.9,C.sac,{dans:this.sac});this.poser();
    const s=()=>{const a=this.angle;return[X+Math.cos(a)*this.v*B.kg-Math.sin(a)*0,Y+Math.sin(a)*this.v*B.kg+C.sac*.95,C.sac*1.1,C.sac*1.25]};
    this.prSac=G.prise(C.nom_sac,s,{debut:()=>0,bouge:x=>{if(this.prets())this.mettre((x-X)/B.kg)}});
    this.L=C.poissons.map((p,i)=>{const s=G.objet(p.image,p.ou[0],p.ou[1],p.haut,{rot:p.rot||0}),q={...p,s,dans:false};q.om=G.ombre(p.ou[0],p.ou[1]-4,s.width*1.1,34,.6);G.monde.swapChildren(q.om,s);q.pl=G.plaquette(`<b>${fr(p.poids)} kg</b>`,()=>{if(!q.dans)return[p.ou[0],p.ou[1]-p.haut-24];const n=this.L.filter(o=>o.dans).indexOf(q);return[X-B.gauche,Y+C.seau+66+n*C.ligne]});
      q.pr=G.prise(`Poisson de ${fr(p.poids)} kg`,()=>q.dans?[-900,0,1,1]:[s.x,s.y,s.width*.95,p.haut],{clic:()=>this.charger(q),bouge:(x,y)=>{q.om.visible=false;s.position.set(x,y+p.haut/2);s.rotation=Math.sin(x*.03)*.2},fin:(x,y,bon)=>{const[a,b]=[X-B.gauche,Y+C.seau*.6];if(bon&&Math.hypot(x-a,(y-b)*.8)<C.seau*1.15)this.charger(q);else{const x0=s.x,y0=s.y;J.anime(.25,k=>s.position.set(mel(x0,p.ou[0],lisser(k)),mel(y0,p.ou[1],lisser(k)))).then(()=>q.om.visible=true)}}});return q});this.etape()}
  debut(){const p=this.L[0],C=this.C;this.G.main([p.ou[0],p.ou[1]-30],[C.pivot[0]-C.bras.gauche,C.pivot[1]+C.seau*.4])}
  prets(){return this.L?.every(p=>p.dans)}
  etape(){const G=this.G,C=this.C,ok=this.prets();G.z.classList.toggle('charge',!ok);G.dire(ok?C.regle:C.accueil)}
  poser(){this.sac.position.set(this.v*this.C.bras.kg,this.C.bras.epais*.2)}
  mettre(v){const w=Math.min(this.C.max,Math.max(0,Math.round(v*10)/10));if(w!==this.v){this.v=w;Sons.bruit('clic',.16,1.5);this.poser()}}
  pas(s){if(!this.prets()){if(s>0){const p=this.L.find(p=>!p.dans);if(p)this.charger(p)}return}this.mettre(this.v+s*.1)}
  pret(){return this.prets()&&this.v>0}
  async charger(q){if(q.dans||q.vol)return;q.vol=true;const G=this.G,C=this.C,s=q.s,x0=s.x,y0=s.y,r0=s.rotation,[X,Y]=C.pivot,i=this.L.filter(p=>p.dans).length,x1=X-C.bras.gauche+(i-1)*30,y1=Y+C.seau*.3,e0=s.scale.x,yc=y0-q.haut/2;s.anchor.set(.5,.5);q.om.visible=false;q.pl.e.hidden=true;G.montre?.remove();
    await J.anime(.38,k=>{s.x=mel(x0,x1,k);s.y=mel(yc,y1,k)-Math.sin(k*Math.PI)*170;s.rotation=mel(r0,-1.57+(i-1)*.3,k);s.scale.set(e0*(1-.22*k))});Sons.bruit('onde',.35,1.3);this.dedans.addChild(s);s.position.set((i-1)*30,C.seau*.22);q.dans=true;q.vol=false;q.pl.l=0;q.pl.e.innerHTML=`<img src="images/manip/${q.image}.webp" alt=""><b>${fr(q.poids)} kg</b>`;q.pl.e.classList.add('pese');q.pl.e.hidden=false;this.fleau.rotation=0;J.anime(.4,k=>this.fleau.y=C.pivot[1]+Math.sin(k*Math.PI*3)*4*(1-k));this.etape();G.jauge()}
  maj(){this.fleau.rotation=this.angle;this.seau.rotation=-this.angle+(this.bal||0);this.sac.rotation=-this.angle+(this.bal||0)*.6}
  // On enlève la cale : la balance penche, ou tient toute seule.
  async verifier(){const G=this.G,C=this.C,d=Math.round((this.v-this.poids)*10)/10,c=this.cale;G.dire('');Sons.bruit('coup',.4,1.3);J.anime(.45,k=>{c.rotation=k*1.4;c.alpha=1-k*k;c.x=C.pivot[0]+C.cale+k*60});await pause(220);
    if(!d){await J.anime(2.2,k=>{const q=Math.exp(-4*k);this.angle=Math.sin(k*20)*.05*q;this.bal=Math.sin(k*26)*.06*q});this.angle=this.bal=0;G.bravo(C.pivot[0],C.pivot[1]-40);G.dire(C.tient);return true}
    const but=Math.sign(d)*Math.min(C.penche,.05+Math.abs(d)*.09);Sons.bruit('vent',.4,.8);await J.anime(1.15,k=>{this.angle=but*(1-Math.exp(-5*k)*Math.cos(k*11));this.bal=Math.sin(k*15)*.12*(1-k)});G.choc=.4;Sons.bruit('gros_coup',.45,.8);G.dire(d<0?C.seau_lourd:C.sac_lourd);await this.renverser(d);await pause(350);await G.parler(d<0?C.dit_seau:C.dit_sac);
    const a=this.angle;c.x=C.pivot[0]+C.cale;c.rotation=0;await J.anime(.5,k=>{this.angle=a*(1-lisser(k));c.alpha=k});this.angle=0;this.etape();return false}
  // Les poissons sautent hors du seau et retombent sur le ponton.
  async renverser(d){const C=this.C,G=this.G,f=this.fleau;await Promise.all(this.L.map(async(q,i)=>{await pause(i*130);const s=q.s,p=G.monde.toLocal(s.getGlobalPosition()),r=s.rotation,e=q.haut/s.texture.height,h=q.haut/2;G.monde.addChild(s);q.dans=false;await J.anime(.7,k=>{s.x=mel(p.x,q.ou[0],k);s.scale.set(e*(.78+.22*k));s.y=mel(p.y,q.ou[1]-h,k)-Math.sin(k*Math.PI)*(d>0?330:170);s.rotation=mel(r,q.rot||0,k)+Math.sin(k*Math.PI)*5*(i%2?1:-1)});s.anchor.set(.5,1);s.position.set(...q.ou);s.rotation=q.rot||0;Sons.bruit('onde',.3,1+i*.2);q.om.visible=true;q.pl.l=0;q.pl.e.classList.remove('pese');q.pl.e.innerHTML=`<b>${fr(q.poids)} kg</b>`;q.pl.e.hidden=false}))}
}
