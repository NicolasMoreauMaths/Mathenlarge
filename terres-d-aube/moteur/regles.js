// Règles des duels, sans rien d'affiché. Les nombres viennent de contenu/familiers.json et contenu/duels.json.
//   dégâts = (puissance + attaque) × multiplicateur des types − défense
const arr=x=>Math.round(x*100)/100;
export const Regles={F:null,
  // Un Familier prêt pour le duel. niv : niveau ; r : nombres changés pour ce duel (contenu/duels.json).
  // Les attaques d'un Familier à ce niveau : la dernière devient plus puissante aux niveaux écrits dans renforts.
  forces(b,niv){const p=this.F.regles.renforts.reduce((q,r)=>q+(niv>=r.niveau?r.puissance:0),0);return p?b.attaques.map((a,i,L)=>i==L.length-1?{...a,puissance:a.puissance+p}:a):b.attaques},
  creer(id,r={},niv=this.F.regles.niveau_depart){const b=this.F.familiers[id],g=this.F.regles,pv=Math.max(8,(r.pv??b.pv)+(niv-g.niveau_depart)*g.pv_par_niveau);const S=g.sauvages,n=Math.max(0,niv-g.niveau_depart);return{id,niv,nom:b.nom,type:b.type,pv,pvMax:pv,att:r.att??b.att+Math.floor(n/S.attaque_tous_les),def:r.def??b.def+Math.floor(n/S.defense_tous_les),vit:b.vit,attaques:this.forces(b,niv),visee:0,armure:r.armure||0,givre:r.givre||0,mirage:r.mirage||0,voile:!!r.mirage,depuis:0,maree:r.maree||0,flot:0,poids:r.poids||0,charge:0,etats:{}}},
  // Un membre de l'équipe de l'élève : ses points gagnés s'ajoutent, et il garde les PV qu'il lui reste.
  membre(f){const b=this.F.familiers[f.id],m=this.creer(f.id,{att:b.att,def:b.def},f.niv);m.f=f;m.pv=f.pv;m.att+=f.att;m.def+=f.def;return m},
  // L'attaque choisie par l'ordinateur : souvent la plus forte, parfois une autre.
  choisir(a,d,hasard=.3){const L=a.attaques;return Math.random()<hasard?L[Math.random()*L.length|0]:L.reduce((m,x)=>this.coup(a,d,x).degats>this.coup(a,d,m).degats?x:m)},
  // Une erreur de calcul crédible, pour ceux qui truquent les nombres : défense oubliée, anneau oublié, défense ajoutée…
  truquer(d,c){const n=this.apres(d,c.degats),L=[c.passe,c.somme-c.def,c.passe+c.def,c.p*c.m-c.def,c.degats+2].map(x=>this.apres(d,x)).filter(x=>x!==n&&x>=0&&x<d.pv);return L.length?L[Math.random()*Math.min(3,L.length)|0]:n>0?Math.max(0,n-1):1},
  multiplicateur(a,d){return this.F.types[a].contre?.[d]??1},
  // Les étapes du calcul, dans l'ordre où le coup les traverse.
  coup(a,d,at){const m=this.multiplicateur(at.type,d.type),mar=this.hauteur(a),fa=a.etats?.elan?2:1,fd=d.etats?.perdu?0:d.etats?.mur?2:1,att=a.att*fa,somme=at.puissance+att+mar,passe=arr(somme*m),def=arr(this.garde(d)*fd);return{at,p:at.puissance,att,fa,fd,mar,somme,m,passe,def,degats:m?Math.max(1,arr(passe-def)):0,...this[d.givre?'givre':'armure'](d.givre||d.armure,m?Math.max(1,arr(passe-def)):0,at.type)}},
  // Le givre garde 1 dégât sur n (1 sur 2, puis 1 sur 3, puis 1 sur 4), et fond un peu à chaque coup. Une attaque Flamme le fait fondre d'un seul coup.
  givre(n,brut,type){const fond=type=='Flamme',garde=fond?0:Math.floor(brut/n);return{givre:n,brut,garde,fond,degats:arr(brut-garde)}},
  // Une Armure n ne laisse passer les dégâts que par paquets de n. Le reste est arrêté. Pas de reste : l'armure se brise.
  armure(n,brut){if(!n)return{};const paquets=Math.floor(brut/n),reste=arr(brut-paquets*n);return{armure:n,brut,paquets,reste,brise:paquets>0&&!reste,degats:paquets*n}},
  // L'armure après le coup : brisée, ou un peu entamée par ce qu'elle a arrêté.
  user(d,c){if(c.givre){if(c.brut)d.givre=c.fond||c.givre>=4?0:c.givre+1;return d.givre}if(c.armure&&c.brut)d.armure=c.brise?0:Math.max(0,d.armure-1);return d.armure},
  // La marée : elle monte de n à chaque attaque du Familier, trois fois de suite, puis elle redescend pareil.
  FLOTS:[0,1,2,3,2,1],hauteur(f,t=f.flot){return f.maree?f.maree*this.FLOTS[t%6]:0},monte(f){return f.flot%6<3},
  // Les poids d'Anselme : à chaque coup reçu, un poids de plus sur le plateau, et la Défense monte. Un coup visé juste les fait tous tomber.
  garde(d){return arr(d.def+(d.charge||0)*(d.poids||0))},lester(d,juste){return d.charge=juste?0:Math.min(4,d.charge+1)},
  // --- les tactiques (contenu/tactiques.json) : une par type, à partir d'un certain niveau ---
  tactique(f){const T=this.TA;return T&&f.niv>=T.niveau?T.types[f.type]:null},
  // Ce que la tactique réussie change. Les nombres sont écrits dans tactiques.json : n = pour combien de coups ou de tours, part = part de tous les PV.
  poserEffet(t,a,d){const E=t.effet;if(E.etat=='soin')return;if(E.sur=='lui')a.etats[E.etat]=E.n;else if(E.etat=='brule'||E.etat=='liane')d.etats[E.etat]={n:E.n,p:Math.max(1,Math.round(d.pvMax*E.part))};else if(E.etat!='soin')d.etats[E.etat]=E.n},
  // Après un coup donné par a : l'élan sert, le mur et la garde perdue s'usent.
  userEtats(a,d){for(const[f,k]of[[a,'elan'],[d,'mur'],[d,'perdu']])if(f.etats?.[k]&&!--f.etats[k])delete f.etats[k]},
  // Ce que perd (et prend) chacun à la fin de son tour : [combien, quoi].
  finTour(f){const L=[];for(const k of['brule','liane'])if(f.etats?.[k]){L.push([Math.min(f.pv,f.etats[k].p),k]);if(!--f.etats[k].n)delete f.etats[k]}return L},
  // Un dresseur malin regarde ses autres Familiers : l'un d'eux s'en sort-il nettement mieux contre celui de l'élève ?
  interet(l,m){const f=(a,b)=>Math.max(...a.attaques.map(x=>this.coup(a,b,x).degats))/Math.max(1,b.pv);return Math.min(1.5,f(l,m))-Math.min(1.5,f(m,l))},
  relais(l,banc,m,seuil=.3){let b=-1,v=this.interet(l,m)+seuil;banc.forEach((x,i)=>{const q=this.interet(x,m);if(q>v){v=q;b=i}});return b},
  // Où tombe la barre après le coup.
  apres(d,n){return Math.max(0,arr(d.pv-n))},
  moitie(f){return arr(f.pvMax/2)},
  // La part d'un Lien : [1, 3] = un tiers de tous les PV.
  part(f,[a,b]){return arr(f.pvMax/b*a)},
  // Le repère avance de 1 en 1, ou de 0,5 en 0,5 dès qu'un nombre du calcul a une virgule.
  pas(c,cible){return[c.passe,c.def,cible.pv].every(Number.isInteger)?1:.5}
};
export const mult=m=>m==.5?'× ½':m==0?'× 0':'× '+m;
