// le voyage des toits, d'un bout à l'autre ou à partir d'une étape : ETAPE=5_toits JUSQU=5_drones ; SAUTER=0 pour jouer les épreuves (le robot les résout) ;
// RATER=1 : le robot se trompe une fois à chaque épreuve ; S='{"caisses":2,"panier":0}' pour l'autre histoire
export default async({p,photo,dodo,err})=>{const E=process.env.ETAPE||'5_toits',FIN=process.env.JUSQU||'5_drones',S=JSON.parse(process.env.S||'{}'),SAUTER=process.env.SAUTER!='0',O={rater:+(process.env.RATER||0),trop:+(process.env.TROP||0),exces:+(process.env.EXCES||0),arret:process.env.ARRET||'',panier:process.env.PANIER!='0'},FILM=process.env.FILM;let nf=0;
await p.evaluate(([E,S,SAUTER,FILM])=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;localStorage.setItem('aube5_reglages','{"dialogues":2,"chrono":0}');Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:5},S);jeu.C1.connaitre();jeu.sauter=SAUTER;jeu.presse=!FILM;jeu.M.heros.visible=true;jeu.faits={};(E=='debut'?jeu.C5.debut():jeu.C5.suite(E)).catch(e=>console.error('SUITE '+e.stack))},[E,S,SAUTER,FILM]);
let der='',dit=0,n=0,vu=0;const t0=Date.now();while(Date.now()-t0<+(process.env.DUREE||78)*1000&&err.length<4){await dodo(FILM?25:110);if(FILM&&FILM[0]=='/'&&nf<900)await p.screenshot({path:`${FILM}/${String(nf++).padStart(4,'0')}.jpg`,type:'jpeg',quality:72});const r=await p.evaluate(O=>{const q=s=>document.querySelector(s),D=q('#dialogue'),o={e:jeu.J.S.etape,ici:jeu.M.ici},R=jeu.train,F=jeu.faits;if(R)o.r=[R.s.toFixed(1),R.v.toFixed(2),R.caisses,R.metres??''].join(' ');
  {const B=[...document.querySelectorAll('#panneau:not([hidden]) .rangee.fin button')];if(B.length){const b=B[O.panier?0:B.length-1];b.click();return{...o,p:['panneau '+b.textContent]}}}
  if(!D.hidden){o.d=q('#dialogue p').textContent;return o}
  if(q('.poste4')){const b=[...document.querySelectorAll('.poste4 .rangee button')].find(b=>!b.hidden&&/Continuer|Un autre|D'autres|Recommencer|Remesurer|Reprendre/.test(b.textContent)),ep=jeu.epreuve?.();o.ep=q('.poste4 h2')?.textContent+(ep?' '+ep.genre:'');
    if(b)b.click();else if(ep){const g=ep.genre;if(O.trop&&g=='foyer'&&!F.trop){F.trop=1;ep.trop();o.ep+=' TROP'}else if(O.rater&&!F[g]&&g!='planche'){F[g]=1;ep.rater();o.ep+=' RATE'}else ep.resoudre()}return o}
  if(!jeu.libre)return o;
  if(R&&R.pilote){let c=1;const z=R.V.limites.find(z=>R.s>z.de-3.5&&R.s<=z.a);if(z&&!(O.exces&&z.nom=='courbe')&&R.v>z.v-.35)c=R.v>z.v-.1?-1:0;
    if(o.e=='5_brume'&&R.s0!=null){if(O.arret=='long'&&R.s>206.4)F.arret=1;let but=R.V.haltes.mont.s;if(O.arret&&!F.arret)but+=O.arret=='court'?-4:9;const d=but-R.s;if(d<R.v*R.v/(2*2.7)+.12){c=R.v>.02?-1:0;if(R.v<=.02&&O.arret&&!F.arret){F.halte=(F.halte||0)+1;if(F.halte>3)F.arret=1}}else if(R.v>(d>14?3.6:1.9))c=0}
    jeu.robot=c;o.p=['(train)'];return o}
  jeu.robot=null;const L=jeu.points.filter(x=>x.lieu==jeu.M.ici),w=L[0];if(!w)return o;const wx=w.a?.x??w.x,wy=w.a?.y??w.y;o.p=[w.texte||'(auto)',wx,wy];const b=q('#action');
  const h=jeu.M.heros,c=jeu.M.e.chemin([h.x,h.y],[wx,wy]),f=c[c.length-1];o.ch=c.length;o.reste=f?Math.hypot(f[0]-wx,f[1]-wy).toFixed(2):null;if(f){h.route=null;h.poser(...f);h.px=h.x;h.py=h.y;jeu.pas.arreter()}if(!b.hidden&&b.textContent.includes(w.texte))b.click();return o},O);
 const k=JSON.stringify([r.e,r.p?.[0],r.ici,r.ep]);if(k!=der){der=k;console.log(((Date.now()-t0)/1000).toFixed(0)+'s',r.e,r.ici,r.p?.join(' ')||'',r.ep||'',r.ch??'',r.reste??'',r.r||'');if(n<30&&!FILM){await dodo(350);await photo((r.e||'').slice(2,8));n++}}
 if(r.r&&r.p?.[0]=='(train)'&&++vu%(+process.env.VUES||60)==0&&n<34&&!FILM){await photo('voie');n++;console.log('   train',r.r)}
 if(r.d){if(dit++%(+process.env.TOUS||7)==0&&n<34&&!FILM){await photo((r.e||'').slice(2,8));n++}await p.evaluate(()=>jeu.UI.suite?.())}
 if(r.e==FIN){await dodo(900);await photo('fin');break}}
if(FILM)console.log('IMAGES',nf,((Date.now()-t0)/1000).toFixed(1)+'s');console.log(await p.evaluate(()=>JSON.stringify(jeu.J.S)))};
