// le voyage des Cimes, d'un bout à l'autre ou à partir d'une étape : ETAPE=4_cimes JUSQU=4_givrepic ; SAUTER=0 pour jouer les épreuves (le robot les résout) ;
// RATER=1 : le robot se trompe une fois à chaque épreuve, freine une fois la benne, prend une mauvaise porte ; PIA=0 : Pia reste en bas ; S='{"pia":0}' pour une reprise
export default async({p,photo,dodo,err})=>{const E=process.env.ETAPE||'4_cimes',FIN=process.env.JUSQU||'4_givrepic',S=JSON.parse(process.env.S||'{}'),SAUTER=process.env.SAUTER!='0',O={rater:+(process.env.RATER||0),pia:process.env.PIA!='0',neige:+(process.env.NEIGE||0)},FILM=process.env.FILM;let nf=0;
await p.evaluate(([E,S,SAUTER,FILM,O])=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;localStorage.setItem('aube5_reglages','{"dialogues":2,"chrono":0}');Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:4,pia_essai:O.pia?1:2},S);jeu.C1.connaitre();jeu.sauter=SAUTER;jeu.presse=!FILM;jeu.M.heros.visible=true;jeu.faits={};(E=='debut'?jeu.C4.debut():jeu.C4.suite(E)).catch(e=>console.error('SUITE '+e.stack))},[E,S,SAUTER,FILM,O]);
let der='',dit=0,n=0,vu=0;const t0=Date.now();while(Date.now()-t0<+(process.env.DUREE||78)*1000&&err.length<4){await dodo(FILM?25:110);if(FILM&&FILM[0]=='/'&&nf<900)await p.screenshot({path:`${FILM}/${String(nf++).padStart(4,'0')}.jpg`,type:'jpeg',quality:72});const r=await p.evaluate(O=>{const q=s=>document.querySelector(s),D=q('#dialogue'),o={e:jeu.J.S.etape,ici:jeu.M.ici},F=jeu.faits,B=jeu.benne,L=jeu.luge;
  {const K=[...document.querySelectorAll('#panneau:not([hidden]) .rangee.fin button')];if(K.length){const b=K[O.pia?K.length-1:0];b.click();return{...o,p:['panneau '+b.textContent]}}}
  if(!D.hidden){o.d=q('#dialogue p').textContent;return o}
  if(q('.poste4')){const b=[...document.querySelectorAll('.poste4 .rangee button')].find(b=>!b.hidden&&/Continuer|Un autre chargement|D'autres morceaux|D'autres portes/.test(b.textContent)),ep=jeu.epreuve?.();o.ep=q('.poste4 h2')?.textContent+(ep?' '+ep.genre:'');
    if(b)b.click();else if(ep){const g=ep.genre;if(O.rater&&!F[g]&&!['remplir','voir','somme'].includes(g)){F[g]=1;ep.rater();o.ep+=' RATE'}else ep.resoudre()}return o}
  if(B&&B.actif){B.auto=O.rater?'rate':'bon';o.p=['(benne)'];o.r=[B.u.toFixed(2),B.etat,B.A.toFixed(2),'freins '+B.freins,'éteints '+B.eteints].join(' ');return o}
  if(L&&O.neige&&L.neige>=3)F.neige=1;
  if(L&&L.actif){L.auto=O.neige&&!F.neige?'neige':O.rater?'rate':'bon';o.p=['(luge)'];o.r=['t'+L.troncon,'rang '+L.rang,'y '+L.y.toFixed(0),'v '+L.v.toFixed(1),'neige '+L.neige,L.toile?'toile':''].join(' ');return o}
  if(!jeu.libre)return o;
  const P=jeu.points.filter(x=>x.lieu==jeu.M.ici),w=P[0];if(!w)return o;const wx=w.a?.x??w.x,wy=w.a?.y??w.y;o.p=[w.texte||'(auto)',wx,wy];const b=q('#action');
  const h=jeu.M.heros,c=jeu.M.e.chemin([h.x,h.y],[wx,wy]),f=c[c.length-1];o.ch=c.length;o.reste=f?Math.hypot(f[0]-wx,f[1]-wy).toFixed(2):null;if(f){h.route=null;h.poser(...f);h.px=h.x;h.py=h.y;jeu.pas.arreter()}if(!b.hidden&&b.textContent.includes(w.texte))b.click();return o},O);
 const k=JSON.stringify([r.e,r.p?.[0],r.ici,r.ep]);if(k!=der){der=k;console.log(((Date.now()-t0)/1000).toFixed(0)+'s',r.e,r.ici,r.p?.join(' ')||'',r.ep||'',r.ch??'',r.reste??'',r.r||'');if(n<40&&!FILM){await dodo(350);await photo((r.e||'').slice(2,8));n++}}
 if(r.r&&++vu%(+process.env.VUES||28)==0&&n<46&&!FILM){await photo(r.p[0]=='(luge)'?'luge':'benne');n++;console.log('   ',r.p[0],r.r)}
 if(r.d){if(dit++%(+process.env.TOUS||7)==0&&n<46&&!FILM){await photo((r.e||'').slice(2,8));n++}await p.evaluate(()=>jeu.UI.suite?.())}
 if(r.e==FIN){await dodo(1500);await photo('fin');break}}
if(FILM)console.log('IMAGES',nf,((Date.now()-t0)/1000).toFixed(1)+'s');console.log(await p.evaluate(()=>JSON.stringify(jeu.J.S)))};
