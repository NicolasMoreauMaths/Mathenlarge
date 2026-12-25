// Petit langage pour écrire les scènes : des étapes à la suite, qui deviennent une partition où tout dépend du temps t.
export const EN={c:null,lieu:'lac'},QUI=['alix','sam','ines','mado','noe'];
const pA={p:[.3,1.55,1.25],v:[-.19,1.535,.05],p2:[.25,1.55,1.13],v2:[-.195,1.54,.05],f:23,r:7,ciel:.16,seul:'alix',suit:[-.27,.03]},pS={p:[-.34,1.62,1.32],v:[.22,1.6,-.02],p2:[-.29,1.62,1.2],v2:[.225,1.605,-.02],f:23,r:7,ciel:-.55,seul:'sam',suit:[.29,-.04]},duo=(p,v,p2,v2,f=26)=>({p,v,p2,v2,f,r:3,ciel:0,duo:1}),ob=(n,p,v,p2,v2,o)=>({objet:n,p,v,p2,v2,f:24,r:9,ciel:-.1,...o});
export const CADRES={
 arrivee:duo([.12,1.36,2.9],[0,1.36,0],[0,1.42,2.1],[0,1.42,0]),duo:duo([0,1.42,2.25],[0,1.41,0],[0,1.44,2.0],[0,1.43,0]),large:duo([-.1,1.5,2.75],[-.1,1.34,0],[-.02,1.47,2.45],[-.05,1.36,0]),recul:duo([0,1.43,2.1],[0,1.42,0],[-.06,1.38,2.8],[0,1.37,0]),
 trio:duo([.05,1.45,3.0],[.12,1.4,-.1],[.1,1.46,2.7],[.14,1.42,-.1]),stands:duo([-.5,1.5,3.1],[-.15,1.3,0],[.3,1.5,2.8],[.05,1.34,0]),selfie:duo([0,1.45,1.75],[0,1.5,0],[0,1.45,1.72],[0,1.5,0]),
 alix:pA,sam:pS,face:{...pS,p:[-.24,1.6,1.12],p2:[-.2,1.6,1.02],r:8},ines:{...pS,p:[-.32,1.52,1.3],v:[.22,1.49,-.02],p2:[-.27,1.52,1.18],v2:[.225,1.495,-.02],seul:'ines'},
 mado:{p:[-.62,1.55,1.05],v:[.02,1.5,0],p2:[-.56,1.55,.93],v2:[.02,1.51,0],f:24,r:7,ciel:-.4,seul:'mado',suit:[0,0]},noe:{p:[-.5,1.42,1.12],v:[.0,1.3,0],p2:[-.44,1.41,1.0],v2:[.0,1.31,0],f:23,r:7,ciel:-.4,seul:'noe',suit:[0,0]},
 foire:duo([-.15,1.5,3.5],[.12,1.35,0],[0,1.47,3.15],[.16,1.38,0]),nuit:duo([.1,1.5,3.0],[.2,1.42,0],[.18,1.48,2.7],[.24,1.43,0]),
 roue:{p:[.93,1.62,.85],v:[.92,1.62,-1.75],p2:[.93,1.62,.8],v2:[.92,1.62,-1.75],f:30,r:.7,ciel:0,seul:'personne',roue:1},
 k7:ob('k7',[.12,.22,.5],[0,.035,0],[.03,.2,.43],[0,.035,0]),
 carton:ob('carton',[.14,.98,.62],[0,.33,.05],[.06,.86,.5],[-.01,.35,.05]),reveil:ob('reveil',[.1,.17,.62],[0,.085,0],[.06,.16,.56],[0,.085,0],{ciel:0,r:7,large:1.6}),croissant:ob('croissant',[-.12,.2,.6],[0,.04,0],[-.08,.18,.54],[0,.04,0],{ciel:.1,r:7}),
 tel:ob('tel',[.05,.2,.85],[0,.12,0],[.03,.2,.78],[0,.12,0],{ciel:0,r:6}),plouf:ob('plouf',[0,1.5,.35],[0,0,0],[0,1.35,.3],[0,0,0],{r:2}),caisse:ob('caisse',[.2,.42,.85],[0,.05,0],[.12,.38,.76],[0,.05,0],{ciel:0}),
 loin:{p:[-.2,1.75,-1.2],v:[-3.4,1.05,-9],p2:[-.3,1.72,-1.5],v2:[-3.45,1.05,-9],f:19,r:1.6,ciel:0,seul:'personne',loin:1},
 poche:{...pS,p:[-.5,1.3,1.35],v:[.27,1.08,.02],p2:[-.44,1.28,1.2],v2:[.27,1.09,.02],f:24},
 eau:{p:[-1.37,1.5,-1.5],v:[-1.75,1.05,-4],p2:[-1.45,1.45,-1.9],v2:[-1.77,1.04,-4],f:22,r:2,ciel:0,seul:'personne'},seule:{...duo([-.05,1.45,2.4],[-.1,1.42,0],[-.1,1.46,2.2],[-.12,1.43,0]),seul:'alix'}};
export const MINES={calme:{BRW_SORROW:.15},triste:{BRW_SORROW:.9,EYE_SORROW:.55,MTH_DOWN:.35,MTH_SORROW:.15},inquiet:{BRW_SORROW:.55,EYE_SORROW:.15},ferme:{BRW_ANGRY:.7,EYE_ANGRY:.45,MTH_DOWN:.35},decide:{BRW_ANGRY:.45,EYE_ANGRY:.2},doux:{BRW_SORROW:.45,MTH_FUN:.55},surpris:{BRW_SURPRISED:.5,BRW_SORROW:.35,EYE_SURPRISED:.35},peur:{BRW_SURPRISED:.35,BRW_SORROW:.7,EYE_SURPRISED:.6,MTH_DOWN:.2},joueur:{BRW_ANGRY:.3,MTH_FUN:.6,EYE_ANGRY:.15},content:{BRW_FUN:.5,MTH_FUN:.8,EYE_FUN:.15}};
const FORCE={sam:.62,alix:.65,ines:.62,mado:.62,noe:.6,roue:.75,bas:.48,lac:.5,loin:.85,cam:.8};
// étape : {cadre, q, x, pense, ra rs ri (regards), ha hs hi (mines), avant, apres, d, son, vol, eau, pris, mis:{objet:état}}
export function clip(etapes,av=EN.c){const c={lieu:EN.lieu,L:[],P:[],R:{},H:{},M:[],sons:[],vol:null,evt:null,eau:(!!av?.eau||av?.vol!=null)&&!av?.pris&&!av?.garde,garde:!!av?.garde||av?.pris!=null,t:0};let t=0;for(const z of QUI){c.R[z]=[];c.H[z]=[]}
 if(av&&av.lieu==c.lieu){const p=av.P.at(-1);c.P.push({...p,de:0,p:p.p2,v:p.v2});for(const z of QUI){c.R[z].push([-9,...av.R[z].at(-1).slice(1)]);c.H[z].push([-9,av.H[z].at(-1)[1]])}c.M.push([-9,av.M.at(-1)?.[1]||{}])}else{c.P.push({...CADRES.arrivee,de:0});c.R.alix.push([-9,'lac',.5]);c.R.sam.push([-9,'loin',.8]);c.R.ines.push([-9,'bas',.5]);c.R.mado.push([-9,'alix',.6]);c.R.noe.push([-9,'bas',.5]);for(const z of QUI)c.H[z].push([-9,MINES.calme]);c.M.push([-9,{}]);c.eau=c.garde=false}
 for(const e of etapes){if(e.eau!=null){c.eau=e.eau;c.garde=false}if(e.cadre){const p={...CADRES[e.cadre],de:t,nom:e.cadre};if(t==0)c.P[0]=p;else c.P.push(p)}
  t+=e.avant??(e.x?.55:0);for(const [z,k] of [['alix','a'],['sam','s'],['ines','i'],['mado','m'],['noe','n']]){if(e['r'+k])c.R[z].push([t-.2,e['r'+k],FORCE[e['r'+k]]]);if(e['h'+k])c.H[z].push([t-.3,MINES[e['h'+k]]])}if(e.son)for(const n of [].concat(e.son))c.sons.push([t,n]);if(e.vol){c.vol=t;c.evt=t}if(e.evt)c.evt=t;if(e.fait)c.sons.push([t,e.fait]);if(e.pris)c.pris=t-.35;if(e.mis)c.M.push([t,{...c.M.at(-1)[1],...Object.fromEntries(Object.entries(e.mis).map(([k,v])=>[k,[v,t]]))}]);
  if(e.x){const n=e.x.length,lu=1+n*.068;c.L.push({q:e.pense?'pense':e.q||'Alix',de:t,a:t+Math.min(lu,.35+n*.052),fin:t+lu,x:e.x,voix:e.voix});t+=lu}t+=e.d||0;t+=e.apres??0}
 c.duree=t+.15;for(const m of c.M)for(const k in m[1])if(m[0]==-9)m[1][k]=[m[1][k][0],-9];return c}
export const mis=(c,t,k)=>{let m=c.M[0]?.[1];for(const x of c.M)if(x[0]<=t)m=x[1];const v=m?.[k];return v?{e:v[0],t:t-v[1]}:{e:null,t:0}};
