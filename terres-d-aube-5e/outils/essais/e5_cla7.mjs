// chapitre 7 : chaque épreuve jouée avec ses erreurs classiques, tirage par tirage, par les vrais boutons (crans, pavés, quadrillage).
// Vérifie que la phrase affichée est bien celle attendue, puis que la bonne réponse passe. LISTE="derive0,scie" ; CAS=1 : le premier tirage seulement ; PHOTOS=0 : sans capture.
export default async({p,photo,dodo,err})=>{await p.evaluate(()=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin'});jeu.presse=1});
const C=await p.evaluate(()=>jeu.C7.C),un=(o,k,v)=>({...o,[k]:v}),R=[],vues={};let faux=0;R.push=x=>{console.log(x);return Array.prototype.push.call(R,x)};
const T={};
// la radio
T.derive0=C.derive.manches[0].cas.map(K=>({mod:'derive',fn:'derive',arg:0,D:un(C.derive,'manches',[un(C.derive.manches[0],'cas',[K])]),M:C.derive.manches[0],cas:K,pas:[{crans:[[0,K-12]],cle:'vecu'},{crans:[],cle:'plus'},{crans:[[0,60-K]],cle:'age'},{crans:[[0,K]],cle:'rate'},{juste:1}]}));
T.derive1=C.derive.manches[1].cas.map(([x,m])=>({mod:'derive',fn:'derive',arg:0,D:un(C.derive,'manches',[un(C.derive.manches[1],'cas',[[x,m]])]),M:C.derive.manches[1],cas:[x,m],pas:[{crans:[[0,59-x],[1,10-m]],cle:m==5?'mois':'dix'},{crans:[[0,59-x],[1,m]],cle:'mois'},{crans:[[0,60-x],[1,12-m]],cle:'emprunt'},{crans:[[0,59-x],[1,0]],cle:'rate'},{juste:1}]}));
T.derive2=C.derive.manches[2].cas.map(n=>{const q=Math.floor(n/12),r=n%12;return{mod:'derive',fn:'derive',arg:0,D:un(C.derive,'manches',[un(C.derive.manches[2],'cas',[n])]),M:C.derive.manches[2],cas:n,pas:[{crans:[[0,36-q],[1,r]],cle:'mois'},{crans:[[0,37-q],[1,12-r]],cle:'emprunt'},{crans:[[0,37-Math.floor(n/10)],[1,0]],cle:'dix'},{crans:[[0,36-q],[1,0]],cle:'rate'},{juste:1}]}});
// l'établi
const demi=x=>[...new Set([Math.floor(x*2)/2,Math.ceil(x*2)/2])].filter(v=>Math.abs(v-x)<.26);
T.scie=C.etabli.scie.cas.map(K=>{const S=C.etabli.scie,D=un(C.etabli,'scie',un(S,'cas',[K]));return{mod:'etabli',fn:'scie',D,M:{...S,dix0:S.dix[0],dix1:S.dix[1]},cas:K,pas:[{crans:[[0,K[0][1]/10]],cle:'dix0'},{crans:[[0,K[0][1]>60?K[0][1]-10:K[0][1]+10]],cle:'rate'},{juste:1},...demi(K[1][1]/10).map(v=>({crans:[[0,v]],cle:'dix1'})),{crans:[[0,K[1][1]+5]],cle:'rate'},{juste:1}]}});
T.lests=C.etabli.lests.cas.map(K=>({mod:'etabli',fn:'lests',D:un(C.etabli,'lests',un(C.etabli.lests,'cas',[K])),M:C.etabli.lests,cas:K,pas:[{crans:[[0,K[2]-2]],cle:'peu'},{crans:[[0,K[2]+1]],cle:'trop'},{juste:1}]}));
T.huile=C.etabli.huile.cas.map(K=>({mod:'etabli',fn:'huile',D:un(C.etabli,'huile',un(C.etabli.huile,'cas',[K])),M:C.etabli.huile,cas:K,pas:[...(K[2]*10<100?[{pave:K[2]*10,cle:'mille'}]:[]),{pave:K[2]+1,cle:'rate'},{juste:1}]}));
// la cassette (première partie ; la seconde est jouée juste pour finir)
T.cassette=C.cassette.reste.cas.map(([m,s])=>({mod:'cassette',fn:'cassette',D:un(C.cassette,'reste',un(C.cassette.reste,'cas',[[m,s]])),M:C.cassette.reste,cas:[m,s],pas:[{deux:[14-m,s],cle:'secondes'},{deux:[14-m,100-s],cle:s==50?'secondes':'cent'},{deux:[15-m,60-s],cle:'emprunt'},{deux:[15-m,s],cle:'emprunt'},{deux:[13-m,s],cle:'rate'},{juste:1},{juste:1,modele:C.cassette.choisir.bravo}]}));
// la porte à bras
const pgcd=(a,b)=>b?pgcd(b,a%b):Math.abs(a);
T.plan=C.bras.plan.cas.map(K=>{const{A,B,D:Dd}=K,J=[B[0]+Dd[0]-A[0],B[1]+Dd[1]-A[1]],g=pgcd(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/g,(B[1]-A[1])/g],X=[A[0]+Dd[0]-B[0],A[1]+Dd[1]-B[1]],dans=c=>c[0]>=0&&c[0]<=8&&c[1]>=0&&c[1]<=6&&![A,B,Dd,J,X].some(q=>q[0]==c[0]&&q[1]==c[1]);
  const une=[[J[0]-u[0],J[1]-u[1]],[J[0]+u[0],J[1]+u[1]],[B[0],Dd[1]]].filter(c=>dans(c)&&(c[0]-Dd[0])*(B[1]-A[1])==(c[1]-Dd[1])*(B[0]-A[0])),autre=[[J[0],J[1]-1],[J[0]-1,J[1]-1]].filter(c=>dans(c)&&(c[0]-Dd[0])*(B[1]-A[1])!=(c[1]-Dd[1])*(B[0]-A[0]));
  return{mod:'bras',fn:'plan',D:un(C.bras,'plan',un(C.bras.plan,'cas',[K])),M:C.bras.plan,cas:JSON.stringify(K),pas:[...une.map(c=>({grille:c,cle:'une'})),...(X[0]>=0&&X[0]<=8&&X[1]>=0&&X[1]<=6?[{grille:X,cle:'croise'}]:[]),...autre.map(c=>({grille:c,cle:'rate'})),{juste:1}]}});
T.angles=C.bras.angles.cas.map(a=>({mod:'bras',fn:'angles',D:un(C.bras,'angles',un(C.bras.angles,'cas',[a])),M:C.bras.angles,cas:a,pas:[{deux:[180-a,180-a],cle:'face'},{deux:[a,180-a],cle:'inverse'},{deux:[a,a],cle:'egal'},{deux:[90-a,a],cle:'rate'},{juste:1}]}));
T.barres=C.bras.barres.cas.map(K=>({mod:'bras',fn:'barres',D:un(C.bras,'barres',un(C.bras.barres,'cas',[K])),M:C.bras.barres,cas:K,pas:[{faux:1,cle:'croise'},{juste:1}]}));
T.croix=C.bras.croix.cas.map(K=>({mod:'bras',fn:'croix',D:un(C.bras,'croix',un(C.bras.croix,'cas',[K])),M:C.bras.croix,cas:K,pas:[{crans:[[0,K[0]/2],[1,K[0]/2]],cle:'meme'},{crans:[[0,K[0]/2],[1,K[1]/2+3]],cle:'rate'},{juste:1}]}));
const net=t=>t.replace(/<[^>]+>/g,'').replace(/[\u00a0\u202f\u2009]/g,' ').replace(/[’]/g,"'").replace(/\s+/g,' ').trim(),motif=t=>new RegExp('^'+net(t).replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{\w+\}/g,'.+?')+'$');
const pret=async()=>{for(let i=0;i<80;i++){if(await p.evaluate(()=>{const g=document.querySelector('#outil .go');return!!g&&!g.hidden&&!!jeu.epreuve}))return true;await dodo(60)}return false},
      suite=async()=>{for(let i=0;i<120;i++){const t=await p.evaluate(()=>{const b=[...document.querySelectorAll('#outil .rangee .gros:not(.go)')].find(b=>b.offsetParent);return b?document.querySelector('#outil .texte').textContent:null});if(t!=null)return t;await dodo(60)}return null};
for(const nom of(process.env.LISTE||Object.keys(T).join(',')).split(','))for(const t of T[nom].slice(0,+process.env.CAS||99)){
  await p.evaluate(async({mod,fn,D,arg})=>{const m=await import('/moteur/'+mod+'.js');window.jeu.epreuve=null;window.fini7=0;(arg!=null?m[fn](D,arg):m[fn](D)).then(()=>window.fini7=1).catch(e=>console.error('CLA '+e.stack))},t);
  for(const s of t.pas){if(!await pret()){R.push(`${nom} ${JSON.stringify(t.cas)} : jamais prêt`);faux++;break}await dodo(120);
    if(s.grille){const B=await p.locator('#outil .grille7').boundingBox();await p.mouse.click(B.x+(s.grille[0]+.5)/9*B.width,B.y+(1-(s.grille[1]+.5)/7)*B.height)}
    else{const r=await p.evaluate(s=>{const Z=document.querySelector('#outil'),E=jeu.epreuve();if(s.juste)return E.donner(true),'';if(s.faux)return E.donner(false),'';
      const chiffres=(P,n)=>{P.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const b=k=>P.querySelector(`button[data-n="${k}"]`);for(let i=0;i<4;i++)b('x').click();for(const k of''+n)b(k).click()};
      if(s.crans)for(const[i,v]of s.crans){const lire=()=>+Z.querySelectorAll('.lu7 b')[i].textContent.replace(',','.'),[m,pl]=Z.querySelectorAll('.crans7')[i].children;for(let k=0;k<400&&lire()!=v;k++)(lire()>v?m:pl).click();if(lire()!=v)return'crans : '+lire()+' au lieu de '+v}
      if(s.pave!=null)chiffres(Z.querySelector('.pave4'),s.pave);
      if(s.deux){const P=Z.querySelectorAll('.deux7 .pave4');chiffres(P[0],s.deux[0]);chiffres(P[1],s.deux[1])}return''},s);if(r){R.push(`${nom} ${JSON.stringify(t.cas)} ${s.cle} : ${r}`);faux++}}
    await dodo(150);if(await p.evaluate(()=>document.querySelector('#outil .go').disabled)){R.push(`${nom} ${JSON.stringify(t.cas)} ${s.cle||'juste'} : bouton grisé`);faux++;break}
    await p.evaluate(()=>document.querySelector('#outil .go').click());const dit=await suite();if(dit==null){R.push(`${nom} ${JSON.stringify(t.cas)} ${s.cle||'juste'} : pas de retour`);faux++;break}
    const cle=s.cle||'bravo',modele=s.modele??t.M[cle],ok=modele!=null&&motif(Array.isArray(modele)?modele.join('|'):modele).test(net(dit))||(nom=='scie'&&cle=='bravo'&&motif(t.M.bravo).test(net(dit)));
    if(!ok)faux++;R.push(`${ok?'ok  ':'FAUX'} ${nom} ${JSON.stringify(t.cas)} ${JSON.stringify(s.crans||s.pave||s.deux||s.grille||'')} → ${cle} : ${net(dit).slice(0,230)}`);
    if(process.env.PHOTOS!='0'&&!s.juste&&!vues[nom+cle]){vues[nom+cle]=1;await dodo(250);await photo(nom+'_'+cle)}
    await p.evaluate(()=>[...document.querySelectorAll('#outil .rangee .gros:not(.go)')].find(b=>b.offsetParent).click());await dodo(120)}
  for(let i=0;i<40&&!await p.evaluate(()=>window.fini7);i++)await dodo(60);if(!await p.evaluate(()=>window.fini7)){R.push(`${nom} ${JSON.stringify(t.cas)} : l'épreuve ne s'est pas terminée`);faux++}
  await p.evaluate(()=>{const z=document.querySelector('#outil');z.innerHTML='';z.hidden=true;document.body.classList.remove('seul4','monde4')});await dodo(100)}
console.log(`erreurs classiques ch. 7 : ${R.length} retours lus, ${faux} problème(s)`)};
