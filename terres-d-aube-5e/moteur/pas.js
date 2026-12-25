// Les pas du héros : il accélère, il glisse le long des murs, il contourne tout seul. Doigt, souris ou clavier : le même mouvement.
import {Ecran} from './ecran.js';
export class Pas{
  constructor(monde){this.M=monde;this.arreter()}
  arreter(){this.vx=this.vy=0;this.voie=null;this.but=null;this.calc=0;this.bute=0}
  // Marche jusqu'à un point du sol, en contournant.
  aller(but){const h=this.M.heros,L=this.M.e.chemin([h.x,h.y],but);this.voie=L.length?L:null;this.but=L.length?L.at(-1):null;return!!L.length}
  // dir : la direction voulue [x, y] et sa force (0 à 1), ou null. suit : un point du sol à suivre (souris maintenue), ou null.
  maj(dt,dir,suit,c){const h=this.M.heros,L=this.M.e;let x=0,y=0,f=1;
    if(dir){[x,y]=dir;f=dir[2]??1;this.voie=this.but=null}
    else{if(suit&&(this.calc-=dt)<=0){this.calc=.1;if(Math.hypot(suit[0]-h.x,suit[1]-h.y)<.3)this.voie=this.but=null;else this.aller(suit)}
      if(this.voie){const V=this.voie;while(V.length&&Math.hypot(V[0][0]-h.x,V[0][1]-h.y)<(V.length>1?.2:.07))V.shift();if(!V.length)this.voie=this.but=null;else{x=V[0][0]-h.x;y=V[0][1]-h.y;if(V.length==1)f=Math.min(1,Math.max(.22,Math.hypot(x,y)/.55))}}}
    const r=Math.hypot(x,y),k=1-Math.exp(-dt*(r?14:20)),v=c.vitesse*f;this.vx+=((r?x/r*v:0)-this.vx)*k;this.vy+=((r?y/r*v:0)-this.vy)*k;
    if(!r&&Math.hypot(this.vx,this.vy)<.12){this.vx=this.vy=0;if(!h.fige)h.jouer('Idle');return}
    const[a,b]=L.pousser(h.x+this.vx*dt,h.y+this.vy*dt),rx=(a-h.x)/dt,ry=(b-h.y)/dt,reel=Math.hypot(rx,ry);h.x=a;h.y=b;
    // Ce que le mur a retenu ne s'accumule pas ; arrêté pour de bon, on abandonne le chemin.
    this.vx+=(rx-this.vx)*.35;this.vy+=(ry-this.vy)*.35;this.bute=this.voie&&reel<.25?this.bute+dt:0;if(this.bute>.35){this.voie=this.but=null;this.bute=0}
    if(reel>.3)h.tourner(rx,ry);else if(r)h.tourner(x,y);if(!h.fige)h.jouer(reel>.3?c.geste:'Idle')}
}
