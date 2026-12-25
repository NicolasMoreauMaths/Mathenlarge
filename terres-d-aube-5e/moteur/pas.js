// Les pas du héros. Règle d'or : il part à l'image même où l'on appuie, et il va droit vers ce que l'on montre.
// Souris maintenue : direction directe vers le pointeur, vitesse selon la distance. Le détour n'est calculé que si un meuble est entre les deux.
export class Pas{
  constructor(monde){this.M=monde;this.arreter()}
  arreter(){this.vx=this.vy=0;this.voie=null;this.but=null;this.bute=0;this.detour=null;this.calc=0}
  get vitesse(){return Math.hypot(this.vx,this.vy)}
  // Marche jusqu'à un point du sol, en contournant.
  aller(but){const h=this.M.heros,L=this.M.e.chemin([h.x,h.y],but);this.voie=L.length?L:null;this.but=L.length?L.at(-1):null;return!!L.length}
  // Vers où marcher tout de suite pour suivre un chemin : le point le plus lointain que rien ne cache, pour couper les virages.
  viser(V){const h=this.M.heros,L=this.M.e;while(V.length>1&&(Math.hypot(V[0][0]-h.x,V[0][1]-h.y)<.16||L.ligne([h.x,h.y],V[1])))V.shift();return V[0]}
  // Le pointeur est sur un meuble : on vise le bord de ce meuble, de notre côté.
  devant(p){const h=this.M.heros,L=this.M.e;if(L.ligne(p,p))return p;const d=Math.hypot(p[0]-h.x,p[1]-h.y),n=Math.ceil(d/.12);for(let i=1;i<n;i++){const q=[p[0]+(h.x-p[0])*i/n,p[1]+(h.y-p[1])*i/n];if(L.ligne(q,q))return q}return[h.x,h.y]}
  // dir : [x, y, force] ou null. suit : le point du sol sous la souris, ou null. c : {vitesse, geste, repos}
  maj(dt,dir,suit,c){const h=this.M.heros,L=this.M.e;let x=0,y=0,f=1;
    if(dir){[x,y]=dir;f=dir[2]??1;this.voie=this.but=null}
    else if(suit){this.voie=this.but=null;suit=this.devant(suit);const d=Math.hypot(suit[0]-h.x,suit[1]-h.y);
      if(d>.22){f=Math.min(1,.4+.6*(d-.22)/1.1);let b=suit;
        // rien entre les deux sur les deux prochains mètres : tout droit
        const k=Math.min(1,2/d),loin=[h.x+(suit[0]-h.x)*k,h.y+(suit[1]-h.y)*k];
        if(L.ligne([h.x,h.y],loin))this.detour=null;
        else{if((this.calc-=dt)<=0||!this.detour){this.calc=.12;const V=L.chemin([h.x,h.y],suit);this.detour=V.length?V:null}
          if(this.detour){b=this.viser(this.detour);if(this.detour.length==1&&Math.hypot(b[0]-h.x,b[1]-h.y)<.12)b=[h.x,h.y]}}
        x=b[0]-h.x;y=b[1]-h.y}}
    else if(this.voie){const b=this.viser(this.voie),d=Math.hypot(b[0]-h.x,b[1]-h.y);if(this.voie.length==1&&d<.07)this.voie=this.but=null;else{x=b[0]-h.x;y=b[1]-h.y;if(this.voie.length==1)f=Math.min(1,Math.max(.25,d/.5))}}
    const r=Math.hypot(x,y),v=c.vitesse*f;
    if(r){const ux=x/r*v,uy=y/r*v;if(this.vitesse<v*.5){this.vx+=(ux-this.vx)*.5;this.vy+=(uy-this.vy)*.5} // le premier pas ne se fait pas attendre
      const k=1-Math.exp(-dt*17);this.vx+=(ux-this.vx)*k;this.vy+=(uy-this.vy)*k}
    else{const k=Math.exp(-dt*13);this.vx*=k;this.vy*=k;if(this.vitesse<.25){this.vx=this.vy=0;if(!h.fige)h.jouer(c.repos||'Idle');return}}
    const[a,b]=L.pousser(h.x+this.vx*dt,h.y+this.vy*dt),rx=(a-h.x)/dt,ry=(b-h.y)/dt,reel=Math.hypot(rx,ry);h.x=a;h.y=b;
    // Ce que le mur a retenu ne s'accumule pas ; arrêté pour de bon, on abandonne le chemin.
    this.vx+=(rx-this.vx)*.4;this.vy+=(ry-this.vy)*.4;this.bute=this.voie&&reel<.25?this.bute+dt:0;if(this.bute>.35){this.voie=this.but=null;this.bute=0}
    // il regarde où il va ; contre un mur, où l'on pousse
    if(reel>.35)h.tourner(rx,ry);else if(r)h.tourner(x,y);
    if(!h.fige)h.jouer(reel>.35||r&&this.vitesse>.35?(c.lent&&reel<c.lent[0]?c.lent[1]:c.geste):(c.repos||'Idle'))}
}
