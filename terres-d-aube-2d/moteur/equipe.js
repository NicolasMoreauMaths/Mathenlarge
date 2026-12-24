// L'équipe, le sac et la partie enregistrée. Rien d'affiché ici.
//   Un Familier de l'équipe : {id, niv, xp, pv, att, def} — att et def = points gagnés en montant de niveau.
let J;const CLE='aube2d_partie';
export const Equipe={
  preparer(j){J=j;J.equipe=[];J.reserve=[];J.rencontres={}},
  get R(){return J.D.fam.regles},
  base(id){return J.D.fam.familiers[id]},
  creer(id,niv=this.R.niveau_depart){const f={id,niv,xp:0,att:0,def:0};f.pv=this.pvMax(f);return f},
  pvMax(f){return this.base(f.id).pv+(f.niv-this.R.niveau_depart)*this.R.pv_par_niveau},
  seuil(f){return this.R.experience.seuil+this.R.experience.seuil_par_niveau*(f.niv-this.R.niveau_depart)},
  // Gagne de l'expérience ; renvoie le nombre de niveaux gagnés.
  experience(f,n){f.xp+=n;let k=0;while(f.xp>=this.seuil(f)){f.xp-=this.seuil(f);f.niv++;f.pv+=this.R.pv_par_niveau;k++}return k},
  gain(adv){return this.R.experience.par_niveau_adverse*adv.niv},
  // Renvoie 'equipe' ou 'reserve'.
  ajouter(f){J.rencontres[f.id]=2;if(J.equipe.length<this.R.equipe_max){J.equipe.push(f);return'equipe'}J.reserve.push(f);return'reserve'},
  voir(id){J.rencontres[id]??=1},
  soigner(){for(const f of[...J.equipe,...J.reserve])f.pv=this.pvMax(f)},
  boire(f){const g=Math.min(J.D.partie.objets.potion.soin,this.pvMax(f)-f.pv);if(g<=0||!J.sac.potion)return 0;J.sac.potion--;f.pv+=g;return g},
  premier(){return J.equipe.findIndex(f=>f.pv>0)},
  echanger(i,j){[J.equipe[i],J.equipe[j]]=[J.equipe[j],J.equipe[i]]},
  // --- partie enregistrée dans l'appareil de l'élève (rien n'est envoyé) ---
  lire(){try{const p=JSON.parse(localStorage.getItem(CLE));return p?.v===1?p:null}catch{return null}},
  effacer(){try{localStorage.removeItem(CLE)}catch{}},
  enregistrer(){if(!J.heros||J.essai)return;try{localStorage.setItem(CLE,JSON.stringify({v:1,zone:J.zone,ou:[J.heros.x,J.heros.y,J.heros.dir],prenom:J.prenom,fille:J.fille,familier:J.familier,jour:J.cible??J.jour,obj:J.obj||'',sac:J.sac,equipe:J.equipe,reserve:J.reserve,rencontres:J.rencontres,brassins:J.brassins||0,vus:[...J.duel.vus],histoire:J.histoire.state.ToJson()}))}catch(e){console.info('partie non enregistrée')}},
  reprendre(p){Object.assign(J,{prenom:p.prenom,fille:p.fille,sac:p.sac,equipe:p.equipe,reserve:p.reserve,rencontres:p.rencontres,brassins:p.brassins||0});p.vus.forEach(x=>J.duel.vus.add(x));J.histoire.state.LoadJson(p.histoire)}
};
