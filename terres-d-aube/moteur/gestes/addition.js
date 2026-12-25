// Payer la coupe, avec la remise des dresseurs : on pose les pièces de sa vraie bourse. Même plateau que le marché (monnaie.js). Textes : contenu/gestes.json → addition.
import {Sons} from '../sons.js';import {pause} from '../gestes.js';import {ecus,mot} from '../monnaie.js';import {Monnaie} from './monnaie.js';
export class Addition extends Monnaie{
  constructor(G,C){const L=C.remises.filter(r=>C.plein_tarif*(100-r)/100%10==0),r=L[Math.random()*L.length|0];super(G,{...C,objets:{ou:[0,0],etiquette:[0,0]},etiquette:'',prix:0,nombre:0,sens:'payer'});this.r=r;this.du=C.plein_tarif*(100-r)/100}
  async monter(){const G=this.G,C=this.C;await super.monter();G.plaques.pop().e.remove();G.plaquette(`<b>${C.quoi}</b><div><span>${ecus(C.plein_tarif)} ${mot(C.plein_tarif)}</span><span class="remise">− ${this.r} %</span></div>`,()=>C.ardoise,'recette papier teinte');this.sac=G.plaquette('',()=>C.bourse.ou,'terre');this.ecrire()}
  ecrire(){const r=J.bourse-this.somme();this.sac.e.innerHTML=`${this.C.bourse.texte} <b>${ecus(r)} ${mot(r)}</b>`}
  ajouter(d,de){if(this.somme()+d.vaut>J.bourse){Sons.bruit('rate',.35);this.G.dire(this.C.vide);return}super.ajouter(d,de);this.ecrire()}
  oter(c){super.oter(c);this.ecrire()}
  async verifier(){const G=this.G,C=this.C,S=this.somme();G.dire('');const pl=G.plaquette('',()=>C.compteur,'grand');let v=0;for(const c of[...this.pose].sort((a,b)=>b.d.vaut-a.d.vaut)){v+=c.d.vaut;pl.e.innerHTML=`<b>${ecus(v)}</b> ${mot(v)}`;const y=c.y;Sons.bruit('clic',.4,1+v/800);J.anime(.25,k=>{if(!c.destroyed)c.y=y-Math.sin(k*Math.PI)*36});await pause(Math.max(150,380-this.pose.length*20))}await pause(350);
    if(S!=this.du){Sons.bruit('rate',.5);await G.parler(S<this.du?C.dit_peu:S==C.plein_tarif?C.dit_plein:C.dit_trop);pl.e.remove();G.dire(C.accueil);return false}
    J.bourse-=S;G.bravo(C.plateau.ou[0],C.plateau.ou[1]-80);const rem=C.plein_tarif-S;C.compte=G.C.compte=[`${this.r} % de ${ecus(C.plein_tarif)} : <b>${ecus(rem)}</b>`,`${ecus(C.plein_tarif)} − ${ecus(rem)} = <b>${ecus(S)}</b>`];return true}
}
