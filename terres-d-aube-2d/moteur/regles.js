// Règles des duels, sans rien d'affiché. Les nombres viennent de contenu/familiers.json et contenu/duels.json.
//   dégâts = (puissance + attaque) × multiplicateur des types − défense
const arr=x=>Math.round(x*100)/100;
export const Regles={F:null,
  creer(id,r={}){const b=this.F.familiers[id];return{id,nom:b.nom,type:b.type,pv:r.pv??b.pv,pvMax:r.pv??b.pv,att:r.att??b.att,def:r.def??b.def,vit:b.vit,attaques:b.attaques,visee:0}},
  multiplicateur(a,d){return this.F.types[a].contre?.[d]??1},
  // Les étapes du calcul, dans l'ordre où le coup les traverse.
  coup(a,d,at){const m=this.multiplicateur(at.type,d.type),somme=at.puissance+a.att,passe=arr(somme*m);return{at,p:at.puissance,att:a.att,somme,m,passe,def:d.def,degats:m?Math.max(1,arr(passe-d.def)):0}},
  // Où tombe la barre après le coup.
  apres(d,n){return Math.max(0,arr(d.pv-n))},
  pas(c){return Number.isInteger(c.passe)?1:.5}
};
export const mult=m=>m==.5?'× ½':m==0?'× 0':'× '+m;
