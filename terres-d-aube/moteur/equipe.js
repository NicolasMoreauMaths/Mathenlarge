// L'équipe, le sac et la partie enregistrée. Rien d'affiché ici.
//   Un Familier de l'équipe : {id, niv, xp, pv, att, def, pts} — att et def = points gagnés en montant de niveau, pts = points qui restent à placer.
//   J.bourse : l'argent, en centièmes d'écu (120 = 1,20 écu). J.trouves : ce que l'on n'a qu'une fois (objets ramassés, premières primes).
let J;const CLE='aube2d_partie';
export const Equipe={
  preparer(j){J=j;J.equipe=[];J.reserve=[];J.rencontres={};J.bourse=0;J.trouves=[];J.fidele=0;J.jeux={}},
  get R(){return J.D.fam.regles},
  base(id){return J.D.fam.familiers[id]},
  // Un Familier que l'on vient de lier garde les points qu'il avait dans la nature.
  creer(id,niv=this.R.niveau_depart){const f={id,niv,xp:0,...this.naturel(niv)};f.pv=this.pvMax(f);return f},
  naturel(niv){const S=this.R.sauvages,n=Math.max(0,niv-this.R.niveau_depart);return{att:Math.floor(n/S.attaque_tous_les),def:Math.floor(n/S.defense_tous_les)}},
  // Les niveaux possibles d'un Familier sauvage : ceux où ses PV se partagent bien (½, ⅓).
  niveaux(id,[a,b]){const L=[];for(let n=a;n<=b;n++)if(this.pvMax({id,niv:n})%this.R.sauvages.multiple==0)L.push(n);return L.length?L:[a]},
  pvMax(f){return this.base(f.id).pv+(f.niv-this.R.niveau_depart)*this.R.pv_par_niveau},
  seuil(f){const X=this.R.experience,n=f.niv-this.R.niveau_depart;const p=Math.min(n,X.palier.niveau-this.R.niveau_depart);return Math.max(4,Math.round((X.seuil+(n<0?X.seuil_avant*n:X.seuil_par_niveau*p+X.palier.ensuite*(n-p)))*(this.base(f.id).rythme||1)))},
  // Gagne de l'expérience ; renvoie le nombre de niveaux gagnés.
  experience(f,n){f.xp+=n;let k=0;while(f.xp>=this.seuil(f)){f.xp-=this.seuil(f);f.niv++;if(f.pv>0)f.pv+=this.R.pv_par_niveau;k++}return k},
  gain(adv){return this.R.experience.par_niveau_adverse*adv.niv},
  // Toute l'équipe gagne la même expérience (partage = 1), même celui qui n'a pas combattu ou qui est K.O. Renvoie ceux qui ont gagné un niveau.
  partager(sauf,n){const L=[],Q=J.equipe.filter(f=>!sauf.includes(f)).map(f=>[f,this.part(f,Math.ceil(n*this.R.experience.partage))]);for(const[f,g]of Q){const k=this.experience(f,g);if(k){f.pts=(f.pts||0)+k;L.push(f)}}return L},
  // --- le retour du refuge ---
  // Au refuge, un Familier ne gagne rien. Quand il revient (f.retour), son expérience est augmentée d'autant de fois `par_niveau` % qu'il a de niveaux de retard sur la moyenne des autres : le bonus fond à mesure qu'il les rattrape.
  retard(f){const L=J.equipe.filter(x=>x!==f);return L.length?Math.max(0,Math.round(L.reduce((s,x)=>s+x.niv,0)/L.length-f.niv)):0},
  elan(f){const B=this.R.experience.retour;return f.retour?Math.min(B.maximum,B.par_niveau*this.retard(f)):0},
  part(f,n){return Math.round(n*(1+this.elan(f)/100))},
  revenir(f){if(this.retard(f))f.retour=1;else delete f.retour},
  // Ceux qui viennent de rattraper les autres : pour eux, le bonus s'arrête.
  rattrapes(){return J.equipe.filter(f=>f.retour&&!this.retard(f)&&delete f.retour)},
  placer(f,c){if(!f.pts)return false;f.pts--;f[c]++;return true},
  // --- grandir : le premier de l'équipe qui est prêt à changer de forme ---
  pret(){return J.equipe.find(f=>{const e=this.base(f.id).evolue;return e&&this.base(e.vers)&&f.niv>=e.niveau&&f.pv>0&&!(f.attend>=f.niv)})},
  evoluer(f){const avant=this.pvMax(f);f.id=this.base(f.id).evolue.vers;f.pv+=this.pvMax(f)-avant;J.rencontres[f.id]=2;delete f.attend},
  // --- l'argent, en centièmes d'écu ---
  gagner(c){J.bourse+=c},
  une_fois(cle){if(J.trouves.includes(cle))return false;J.trouves.push(cle);return true},
  // Renvoie 'equipe' ou 'reserve'.
  ajouter(f){J.rencontres[f.id]=2;if(J.equipe.length<this.R.equipe_max){J.equipe.push(f);return'equipe'}J.reserve.push(f);return'reserve'},
  voir(id){J.rencontres[id]??=1},
  soigner(){for(const f of[...J.equipe,...J.reserve])f.pv=this.pvMax(f)},
  boire(f,o='potion'){const g=Math.min(J.D.partie.objets[o].soin,this.pvMax(f)-f.pv);if(g<=0||!J.sac[o])return 0;J.sac[o]--;f.pv+=g;return g},
  // Les objets du sac qui ont cet effet (soin, part), du plus petit au plus grand.
  objets(effet){return Object.keys(J.D.partie.objets).filter(o=>J.D.partie.objets[o][effet]&&J.sac[o]>0)},
  premier(){return J.equipe.findIndex(f=>f.pv>0)},
  echanger(i,j){[J.equipe[i],J.equipe[j]]=[J.equipe[j],J.equipe[i]]},
  // --- partie enregistrée dans l'appareil de l'élève (rien n'est envoyé) ---
  lire(){try{const p=JSON.parse(localStorage.getItem(CLE));return p?.v===1?p:null}catch{return null}},
  effacer(){try{localStorage.removeItem(CLE)}catch{}},
  enregistrer(){if(!J.heros||J.essai)return;try{localStorage.setItem(CLE,JSON.stringify({v:1,zone:J.zone,ou:[J.heros.x,J.heros.y,J.heros.dir],prenom:J.prenom,fille:J.fille,familier:J.familier,jour:J.cible??J.jour,obj:J.obj||'',sac:J.sac,equipe:J.equipe,reserve:J.reserve,rencontres:J.rencontres,brassins:J.brassins||0,bourse:J.bourse,trouves:J.trouves,braises:J.braises,fidele:J.fidele,jeux:J.jeux||{},maisons:J.maisons,meubles:J.meubles,chambre:J.chambre,tenue:J.tenue||null,garde:J.garde||null,vus:[...J.duel.vus],histoire:J.histoire.state.ToJson()}))}catch(e){console.info('partie non enregistrée')}J.reussites?.()},
  reprendre(p){Object.assign(J,{prenom:p.prenom,fille:p.fille,sac:p.sac,equipe:p.equipe,reserve:p.reserve,rencontres:p.rencontres,brassins:p.brassins||0,bourse:p.bourse||0,trouves:p.trouves||[],braises:p.braises??J.D.partie.halte.braises,fidele:p.fidele||0,jeux:p.jeux||{},maisons:p.maisons||{},meubles:p.meubles||['lit'],chambre:p.chambre||null,tenue:p.tenue||null,garde:p.garde||null});p.vus.forEach(x=>J.duel.vus.add(x));J.histoire.state.LoadJson(p.histoire)}
};
