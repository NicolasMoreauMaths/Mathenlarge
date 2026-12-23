// Règles de calcul, sans rien d'affiché. Les nombres viennent de contenu/familiers.json.
let F;export const regler=d=>F=d;
export function creer(id,niv,reglage={}){const b=F.familiers[id],R=F.regles,plus=(niv-R.niveau_depart)*R.pv_par_niveau,pv=Math.max(8,(reglage.pv??b.pv)+plus);return{id,nom:b.nom,type:b.type,niv,xp:0,pv,pvMax:pv,att:reglage.att??b.att,def:reglage.def??b.def,vit:b.vit,attaques:b.attaques,jauge:0}}
export const multiplicateur=(a,d)=>F.types[a].contre[d]??1;
export const degats=(a,d,at)=>{const m=multiplicateur(at.type,d.type);return m?Math.max(1,(at.puissance+a.att)*m-d.def):0};
export const capturable=(f,part)=>f.pv<=f.pvMax*part;
export const seuil=f=>F.regles.experience.seuil+4*(f.niv-F.regles.niveau_depart);
export function gagner(f,adv){f.xp+=F.regles.experience.par_niveau_adverse*adv.niv;let n=0;while(f.xp>=seuil(f)){f.xp-=seuil(f);f.niv++;f.pvMax+=F.regles.pv_par_niveau;f.pv+=F.regles.pv_par_niveau;n++}return n}
export function choisir(a,d,seulement){const L=a.attaques.filter(x=>!seulement||seulement.includes(x.nom));return Math.random()<F.regles.choix_ordinateur_au_hasard?L[Math.random()*L.length|0]:L.reduce((m,x)=>degats(a,d,x)>degats(a,d,m)?x:m)}
