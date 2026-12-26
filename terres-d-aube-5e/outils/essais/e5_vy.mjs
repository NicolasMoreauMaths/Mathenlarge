// le voyage sur la Vive, d'un bout à l'autre ou à partir d'une étape : ETAPE=3_vive JUSQU=3_marche ; SAUTER=0 pour jouer les épreuves (le robot les résout) ; BRAS=rapides|roseaux ; ARRET=1 pour s'arrêter aux Échasses
export default async({p,photo,dodo,err})=>{const E=process.env.ETAPE||'3_pont',FIN=process.env.JUSQU||'3_marche',S=JSON.parse(process.env.S||'{}'),SAUTER=process.env.SAUTER!='0',BRAS=process.env.BRAS||'roseaux',ARRET=+(process.env.ARRET||0);
await p.evaluate(([E,S,SAUTER])=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;localStorage.setItem('aube5_reglages','{"dialogues":2,"chrono":0}');Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin'},S);jeu.C1.connaitre();jeu.sauter=SAUTER;jeu.presse=true;jeu.M.heros.visible=true;(E=='debut'?jeu.C3.debut():jeu.C3.suite(E)).catch(e=>console.error('SUITE '+e.stack))},[E,S,SAUTER]);
let der='',dit=0,n=0,vu=0;const t0=Date.now();while(Date.now()-t0<+(process.env.DUREE||78)*1000&&err.length<4){await dodo(110);const r=await p.evaluate(([BRAS,ARRET])=>{const q=s=>document.querySelector(s),D=q('#dialogue'),o={e:jeu.J.S.etape,ici:jeu.M.ici},R=jeu.radeau;if(R)o.r=[R.x.toFixed(1),R.y.toFixed(1),R.tours,R.sacs,R.heurts].join(' ');
  {const b=q('#panneau:not([hidden]) .gros');if(b){b.click();return{...o,p:['panneau '+b.textContent]}}}
  if(!D.hidden){o.d=q('#dialogue p').textContent;return o}
  if(q('.poste4')){const b=[...document.querySelectorAll('.poste4 .rangee button')].find(b=>/Continuer|Une autre|Recommencer|Recompter/.test(b.textContent));if(b)b.click();else jeu.epreuve?.()?.resoudre();o.ep=q('.poste4 h2')?.textContent;return o}
  if(!jeu.libre)return o;const L=jeu.points.filter(x=>x.lieu==jeu.M.ici);let w=L.find(x=>ARRET&&x.id=='echasses')||L.find(x=>x.id!='echasses')||L[0];if(!w)return o;const wx=w.a?.x??w.x,wy=w.a?.y??w.y;o.p=[w.texte||'(auto)',wx,wy];const b=q('#action');
  if(R&&R.pilote){ // à la perche : on suit le milieu du bras, puis on vise le point
    const B=R.V.bras.filter(b=>!b.ferme&&!(b.nom==(BRAS=='rapides'?'roseaux':'rapides'))&&b.nom!='lagune'),d=Math.hypot(wx-R.x,wy-R.y);let c=[wx,wy];
    if(d>7){let m=1e9,k=null;for(const b of B)for(let i=0;i<b.points.length;i++){const a=b.points[i],dd=Math.hypot(a[0]-R.x,a[1]-R.y),vers=Math.hypot(a[0]-wx,a[1]-wy);if(dd>3.5&&dd<9&&vers<d-1&&vers+dd<m){m=vers+dd;k=a}}if(k)c=[k[0],k[1]]}
    const Q=jeu.coince??={x:R.x,y:R.y,n:0,d:0,s:1};if(Q.d>0){Q.d--;c=[R.x+3,R.y+Q.s*5]}else if(++Q.n>=22){if(Math.hypot(R.x-Q.x,R.y-Q.y)<.5){Q.d=14;Q.s=-Q.s;o.coince=1}Q.x=R.x;Q.y=R.y;Q.n=0}jeu.robot=c;if(!b.hidden&&b.textContent.trim()==w.texte)b.click();return o}
  jeu.robot=null;const h=jeu.M.heros,c=jeu.M.e.chemin([h.x,h.y],[wx,wy]),f=c[c.length-1];o.ch=c.length;o.reste=f?Math.hypot(f[0]-wx,f[1]-wy).toFixed(2):null;if(f){h.route=null;h.poser(...f);h.px=h.x;h.py=h.y;jeu.pas.arreter()}if(!b.hidden&&b.textContent.includes(w.texte))b.click();return o},[BRAS,ARRET]);
 const k=JSON.stringify([r.e,r.p?.[0],r.ici,r.ep]);if(k!=der){der=k;console.log(((Date.now()-t0)/1000).toFixed(0)+'s',r.e,r.ici,r.p?.join(' ')||'',r.ep||'',r.ch??'',r.reste??'',r.r||'');if(n<30){await dodo(350);await photo((r.e||'').slice(2,8));n++}}
 if(r.coince)console.log('   coincé',r.r);if(r.r&&++vu%(+process.env.VUES||70)==0&&n<34){await photo('eau');n++;console.log('   radeau',r.r)}
 if(r.d){if(dit++%(+process.env.TOUS||7)==0&&n<34){await photo((r.e||'').slice(2,8));n++}await p.evaluate(()=>jeu.UI.suite?.())}
 if(r.e==FIN){await dodo(600);await photo('fin');break}}
console.log(await p.evaluate(()=>JSON.stringify(jeu.J.S)))};
