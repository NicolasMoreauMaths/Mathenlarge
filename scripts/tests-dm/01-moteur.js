/* Le moteur et le corrigé du DM n°2, sans navigateur : calcul exact, vérification de chaque réponse du corrigé, géométrie. */
const { charger, devoir } = require('./outils');
const DEVOIR = devoir('dm2_3eme_2027');
{const D=charger(DEVOIR, false); if(D.QUESTIONS.some(q=>q.rep||q.corr||q.expl||q.verif||(q.trous||[]).some(t=>t.r!==undefined))||Object.values(D.PLANCHES).some(p=>p.att)) throw new Error('des réponses sont dans le fichier de contenu');
 console.log('sans corrigé:',JSON.stringify(D.verifier(D.Q_PAR_ID.q12a,'−22')), D.attendu(D.Q_PAR_ID.q12a)==='');}
const DM=charger(DEVOIR, true); let ko=0;
function eq(a,b,m){ if(JSON.stringify(a)!==JSON.stringify(b)){ko++;console.log('ECHEC',m,JSON.stringify(a),'≠',JSON.stringify(b));} }
const v=s=>{const q=DM.valeur(s);return q?q.n+'/'+q.d:null};
eq(v('−7+3×(−5)'),'-22/1','A'); eq(v('(−4)²−3×(−2)'),'22/1','B'); eq(v('12−(5−9)×(−3)'),'0/1','C'); eq(v('(−18)÷(−3)−2×(4−7)'),'12/1','D');
eq(v('−5²'),'-25/1','-5²'); eq(v('(−5)²'),'25/1','(-5)²'); eq(v('(−2)³'),'-8/1','(-2)³');
eq(v('{3/4}−{5/6}'),'-1/12','fA'); eq(v('−{2/3}×{9/4}'),'-3/2','fB'); eq(v('{5/6}÷(−{10/3})'),'-1/4','fC'); eq(v('{1/2}−{3/2}×{5/9}'),'-1/3','fD'); eq(v('({2/3}−{1/4})÷{5/6}'),'1/2','fE');
eq(v('{1/3}×{3/5}'),'1/5','jaune'); eq(v('1−{2/5}−{1/5}'),'2/5','blanc'); eq(v('{2/5}×450'),'180/1','450'); eq(v('12×5+6×(−3)'),'42/1','leo'); eq(v('7×5+13×(−3)'),'-4/1','maya'); eq(v('12×5+8×(−3)'),'36/1','ines');
eq(v('0,5+{1/2}'),'1/1','dec'); eq(v('2(3+4)'),'14/1','impl'); eq(v('3+'),null,'incomplet'); eq(v('{1/0}'),null,'div0'); eq(v(''),null,'vide'); eq(v('-3*2'),'-6/1','ascii');
// toutes les lignes de corrigé valent la réponse
DM.QUESTIONS.forEach(q=>{
  if(q.type==='calcul'){ const att=DM.valeur(q.rep); if(!att){ko++;console.log('rep illisible',q.id);}
    if(q.donne) eq(DM.qEq(DM.valeur(q.donne),att),true,'donne '+q.id);
    q.corr.forEach(l=>eq(DM.qEq(DM.valeur(l),att),true,'corr '+q.id+' '+l));
    const r=DM.verifier(q,q.corr.join('\n')); eq(r.note,'ok','verif corr '+q.id);
    eq(DM.verifier(q,'').note,null,'vide '+q.id);
  }
  if(q.type==='trous'){ const val=q.trous.map(t=>Array.isArray(t.r)?t.r[0]:t.r).join('|'); eq(DM.verifier(q,val).note,'ok','trous '+q.id);
    eq(DM.verifier(q,q.trous.map(()=>'').join('|')).note,null,'trous vides '+q.id);
    q.trous.forEach((t,i)=>{ if(t.t==='s'&&t.o.indexOf(t.r)<0){ko++;console.log('option absente',q.id,i);} });
    // nombre de trous dans le gabarit
    const nb=(q.tpl.match(/⟨\d+⟩/g)||[]).length; eq(nb,q.trous.length,'nb trous '+q.id);
  }
  if(q.type==='planche'){ const cfg=DM.PLANCHES[q.planche]; let pl={};
    if(cfg.mode==='droite'){pl={I:[4,2],J:[7,5]};} else cfg.cibles.forEach(c=>pl[c.nom]=cfg.att[c.nom]);
    const s=DM.ecrirePlaces(cfg,pl); eq(DM.verifier(q,s).note,'ok','planche '+q.id+' '+s); eq(DM.lirePlaces(s),pl,'aller-retour '+q.id);
    eq(DM.verifier(q,'').note,null,'planche vide');
  }
  if(q.type==='choix'){ eq(DM.verifier(q,q.rep+'|blabla').note,null,'choix bon'); eq(DM.verifier(q,q.opts.find(o=>o!==q.rep)+'|x').note,'ko','choix faux'); }
  // rendu sans erreur
  DM.rendu(q,'',DM.verifier(q,'')); DM.attendu(q); DM.libelle(q); DM.explication(q);
});
// géométrie : vérifier les images attendues par le calcul
const P=DM.PLANCHES;
for(const c of P.axiale.cibles){const p=P.axiale.pts[c.de]; eq(P.axiale.att[c.nom],[11-p[1],11-p[0]],'axiale '+c.nom);}
for(const c of P.centrale.cibles){const p=P.centrale.pts[c.de]; eq(P.centrale.att[c.nom],[14-p[0],8-p[1]],'centrale '+c.nom);}
for(const k of 'KLMN'){const p=P.centre.pts[k],q=P.centre.pts[k+'′']; eq([(p[0]+q[0])/2,(p[1]+q[1])/2],[6,5],'centre '+k);}
for(const k of 'PQR'){const p=P.axe.pts[k],q=P.axe.pts[k+'′']; eq([q[0],q[1]],[p[1]+2,p[0]-2],'axe '+k); const m=[(p[0]+q[0])/2,(p[1]+q[1])/2]; eq(m[0]-m[1]-2,0,'milieu sur axe '+k); eq(Number.isInteger(m[0]),true,'milieu noeud');}
for(const c of P.translation.cibles){const p=P.translation.pts[c.de]; eq(P.translation.att[c.nom],[p[0]+6,p[1]-1],'transl '+c.nom);}
eq([P.translation.pts.N[0]-P.translation.pts.M[0],P.translation.pts.N[1]-P.translation.pts.M[1]],[6,-1],'fleche MN');
// repère : origine (6;4) ; A(−4;2) B(−1;−2) C′(0;−4)
const R=P.repere, rep=p=>[p[0]-R.rep.ox, R.rep.oy-p[1]];
eq(rep(R.pts.A),[-4,2],'A'); eq(rep(R.pts.B),[-1,-2],'B'); eq(rep(R.pts['C′']),[0,-4],'C′');
eq(rep(R.att['A′']),[1,-1],'A′'); eq(rep(R.att['B′']),[4,-5],'B′'); eq(rep(R.att.C),[-5,-1],'C');
// EFG rectangle isocèle en F, aire 10
{const E=P.centrale.pts.E,F=P.centrale.pts.F,G=P.centrale.pts.G; const u=[E[0]-F[0],E[1]-F[1]],w=[G[0]-F[0],G[1]-F[1]]; eq(u[0]*w[0]+u[1]*w[1],0,'angle droit'); eq(u[0]*u[0]+u[1]*u[1],w[0]*w[0]+w[1]*w[1],'isocele'); eq(Math.abs(u[0]*w[1]-u[1]*w[0])/2,10,'aire');}
// tout tient dans les planches
for(const [nom,cfg] of Object.entries(P)){ const pts=[...Object.values(cfg.pts||{}),...Object.values(cfg.att||{}).filter(a=>Array.isArray(a)&&a.length===2&&typeof a[0]==='number')];
  pts.forEach(p=>{ if(p[0]<0||p[0]>cfg.cols||p[1]<0||p[1]>cfg.rows){ko++;console.log('hors planche',nom,p);} }); }
// formes et cas partiels
eq(DM.forme('−{3/2}'),'irr','f1'); eq(DM.forme('{−18/12}'),'red','f2'); eq(DM.forme('−22'),'entier','f3'); eq(DM.forme('{1/2}−{5/6}'),'autre','f4'); eq(DM.forme('{4/1}'),'red','f5');
const qb=DM.Q_PAR_ID.q4b;
eq(DM.verifier(qb,'−{18/12}').note,'part','non simplifié'); eq(DM.verifier(qb,'{18/12}\n{3/2}').note,'ko','signe'); eq(DM.verifier(qb,'−{18/12}\n−{3/2}').note,'ok','ok');
eq(DM.verifier(qb,'−{18/12}\n−{2/3}').note,'part','début juste'); eq(DM.verifier(qb,'−{2×9/3×4}=−{18/12}=−{3/2}').note,'ok','chaine =');
eq(DM.verifier(DM.Q_PAR_ID.q4c,'−0,25').note,'part','décimal');
const qa=DM.Q_PAR_ID.q4a; eq(DM.verifier(qa,'6|6|4|4|18|24|20|24|−1|12').note,'ok','dénominateur 24'); eq(DM.verifier(qa,'3|3|2|2|9|12|10|12|−2|24').note,'part','non simplifié guidé');
eq(DM.verifier(DM.Q_PAR_ID.q51,'6|10').note,'ok','6/10'); 
eq(DM.verifier(DM.Q_PAR_ID.q33,'10,10,20;12,8,36').note,'ok','essais'); eq(DM.verifier(DM.Q_PAR_ID.q33,'10,10,20;14,6,50').note,'part','essais part'); eq(DM.verifier(DM.Q_PAR_ID.q33,'10,9,20').note,'ko','essais ko');
eq(DM.verifier(DM.Q_PAR_ID.q50,'bbjwwbbjwwbbjww').note,'ok','mosa'); eq(DM.verifier(DM.Q_PAR_ID.q50,'bb...bb...bbjjj').note,'ok','mosa2'); eq(DM.verifier(DM.Q_PAR_ID.q50,'bbbbbb...jjjjj.').note,'part','mosa3');
eq(DM.motOk('Parallelograme',['parallélogramme']),'ortho','ortho'); eq(DM.motOk('un parallélogramme',['parallélogramme']),true,'article'); eq(DM.motOk('losange',['parallélogramme']),false,'faux');
eq(DM.verifier(DM.Q_PAR_ID.q61,'A′:9,9;B′:10,5;C′:7,4;D′:8,5').note,'part','3/4');
eq(DM.verifier(DM.Q_PAR_ID.q67,'I:3,1;J:3,1').note,'part','droite 1 point'); eq(DM.verifier(DM.Q_PAR_ID.q67,'I:3,1;J:8,6').note,'ok','droite autre');
console.log('produit P =',v('(−3)×7×(−2)×(−5)×(−1)×(−4)'));
console.log(DM.mathTexte('−{2×9/3×4}'), '|', DM.resumeTexte(qa,'3|3|2|2|9|12|10|12|−1|12'));
console.log('questions:',DM.QUESTIONS.length, ko?('ECHECS: '+ko):'TOUT EST BON');

{const DM=globalThis.MelDM;
 const e=(q,v)=>DM.etat(DM.Q_PAR_ID[q],v);
 const t=[[e('q22a',''),'vide'],[e('q22a','Vrai|'),'partiel'],[e('q22a','Vrai|C\'est vrai car '),'partiel'],[e('q22a','Vrai|C\'est vrai car on ajoute'),'complet'],[e('q55','Jade se trompe car '),'vide'],[e('q55','Jade se trompe car elle'),'complet'],
 [e('q33',';;'),'vide'],[e('q33','10,,;'),'partiel'],[e('q33','10,10,20;,,'),'complet'],[e('q50','...............'),'vide'],[e('q50','b..............'),'complet'],[e('q61','A′:1,1'),'partiel'],[e('q12a','\n\n'),'vide'],[e('q12a','\n−22'),'complet']];
 t.forEach((x,i)=>{if(x[0]!==x[1])console.log('ETAT ECHEC',i,x)});
 const ind=DM.indices({r:{q55:'Jade se trompe car indubitablement elle a tort',q35:'Non|Non, c\'est impossible car le score saute de −4 à 4, ce qui clôt la recherche.'},k:{bonus_a:'Pythagore'},tr:{a:300,s:1,h:[20,600],f:{q74:[3,1,150,150,20]}}});
 console.log(ind.map(i=>i.n+' '+i.t.slice(0,70)).join('\n'));
 console.log(DM.verifier(DM.Q_PAR_ID.q22a,'Vrai|C\'est vrai car ').note, DM.verifier(DM.Q_PAR_ID.q22b,'Vrai|x').note, DM.resumeTexte(DM.Q_PAR_ID.q50,'bbj............'));
}
