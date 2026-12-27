/* ══════════════════════════════════════════════════════════════════
   L'Atelier de géométrie — Mathenlarge
   Moteur commun à tous les ateliers de construction :
   feuille millimétrée, règle, équerre, compas, rapporteur, aimantation,
   validation, indices de Margot, correction animée, progression.
   Chaque atelier appelle Atelier.start({...}) avec sa configuration.
   Unités : 1 unité = 1 mm sur la feuille.
   ══════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

/* ═══════════════ OUTILS MATHS ═══════════════ */
const D=Math.PI/180;
const V=(x,y)=>({x,y});
const add=(a,b)=>V(a.x+b.x,a.y+b.y), sub=(a,b)=>V(a.x-b.x,a.y-b.y), mul=(a,k)=>V(a.x*k,a.y*k);
const dot=(a,b)=>a.x*b.x+a.y*b.y, crs=(a,b)=>a.x*b.y-a.y*b.x;
const len=a=>Math.hypot(a.x,a.y), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const norm=a=>{const l=len(a)||1;return V(a.x/l,a.y/l)};
const dirA=a=>V(Math.cos(a*D),Math.sin(a*D));
const angOf=v=>Math.atan2(v.y,v.x)/D;
const wrap180=a=>((a+180)%360+360)%360-180;
const rnd=(a,b)=>a+Math.random()*(b-a), rndi=(a,b)=>Math.floor(a+Math.random()*(b-a+1)), pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=mm=>(Math.round(mm)/10).toFixed(1).replace('.',',');
const fmtN=(x,d)=>{const s=(+x).toFixed(d==null?2:d).replace(/\.?0+$/,'');return s.replace('.',',').replace('-','−');};
const f2=n=>Math.round(n*100)/100;
const PR='′';
const mid=(a,b)=>V((a.x+b.x)/2,(a.y+b.y)/2);
const centroid=pts=>pts.length?mul(pts.reduce((s,p)=>add(s,p),V(0,0)),1/pts.length):V(0,0);
const projLine=(P,a,d)=>add(a,mul(d,dot(sub(P,a),d)));
/* rotation « à l'écran » : sens inverse des aiguilles d'une montre pour th>0 (l'axe y de l'écran descend) */
const rotS=(v,th)=>{const c=Math.cos(th*D),s=Math.sin(th*D);return V(v.x*c+v.y*s,-v.x*s+v.y*c);};
const rotAround=(P,O,th)=>add(O,rotS(sub(P,O),th));
const distDroite=(P,a,b)=>Math.abs(crs(norm(sub(b,a)),sub(P,a)));
function distSeg(P,a,b){const ab=sub(b,a),L2=dot(ab,ab);if(L2<1e-9)return dist(P,a);const t=clamp(dot(sub(P,a),ab)/L2,0,1);return dist(P,add(a,mul(ab,t)));}
function projSeg(P,a,b){const ab=sub(b,a),L2=dot(ab,ab);if(L2<1e-9)return a;const t=clamp(dot(sub(P,a),ab)/L2,0,1);return add(a,mul(ab,t));}
function onArc(A,P){if(A.sw>=359.5)return true;const a=angOf(sub(P,V(A.cx,A.cy)));const rel=((a-A.a0)%360+360)%360;return rel<=A.sw+1.2||rel>=358.8;}
function arcPath(A){
  const sw=Math.min(A.sw,359.99),c=V(A.cx,A.cy);
  if(sw>=359.5){return `M${f2(A.cx-A.r)} ${f2(A.cy)}a${f2(A.r)} ${f2(A.r)} 0 1 0 ${f2(2*A.r)} 0a${f2(A.r)} ${f2(A.r)} 0 1 0 ${f2(-2*A.r)} 0`;}
  const p1=add(c,mul(dirA(A.a0),A.r)),p2=add(c,mul(dirA(A.a0+sw),A.r));
  return `M${f2(p1.x)} ${f2(p1.y)}A${f2(A.r)} ${f2(A.r)} 0 ${sw>180?1:0} 1 ${f2(p2.x)} ${f2(p2.y)}`;
}
function vAngle(A,B,C){const u=norm(sub(A,B)),v=norm(sub(C,B));return Math.acos(clamp(dot(u,v),-1,1))/D;}
function inBoard(P,W,H,m){return P.x>=m&&P.x<=W-m&&P.y>=m&&P.y<=H-m;}
function polyArea(pts){let a=0;for(let i=0;i<pts.length;i++)a+=crs(pts[i],pts[(i+1)%pts.length]);return Math.abs(a)/2;}
/* polygone « propre » : angles entre amin et amax, côtés >= smin, aire >= amin2 */
function nicePoly(pts,o){
  o=o||{};const n=pts.length;
  for(let i=0;i<n;i++){
    const A=pts[(i+n-1)%n],B=pts[i],C=pts[(i+1)%n];
    if(dist(B,C)<(o.side||17))return false;
    const an=vAngle(A,B,C);if(an<(o.amin||28)||an>(o.amax||160))return false;
  }
  if(polyArea(pts)<(o.area||(n===3?320:520)))return false;
  /* pas de croisement de côtés */
  for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(segX(pts[i],pts[(i+1)%n],pts[j],pts[(j+1)%n]))return false;}
  return true;
}
function segX(a,b,c,d){const r=sub(b,a),q=sub(d,c),den=crs(r,q);if(Math.abs(den)<1e-9)return false;const w=sub(c,a),t=crs(w,q)/den,u=crs(w,r)/den;return t>0&&t<1&&u>0&&u<1;}
function sortAround(pts){const G=centroid(pts);return pts.slice().sort((a,b)=>angOf(sub(a,G))-angOf(sub(b,G)));}

/* ═══════════════ ICÔNES ═══════════════ */
const IP={
  hand:'<path d="M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L6 14"/>',
  point:'<path d="M6 6l12 12M18 6L6 18"/>',
  line:'<path d="M5 19L19 5"/><circle cx="5" cy="19" r="2" fill="currentColor"/><circle cx="19" cy="5" r="2" fill="currentColor"/>',
  eraser:'<path d="M7 21h12"/><path d="M5.6 13.6l7-7a2 2 0 0 1 2.8 0l3 3a2 2 0 0 1 0 2.8L12 19H8.4l-2.8-2.8a2 2 0 0 1 0-2.6z"/><path d="M9 10l5 5"/>',
  ruler:'<path d="M3 16.5L16.5 3 21 7.5 7.5 21z"/><path d="M7.5 12l2 2M10.5 9l1.5 1.5M13.5 6l2 2"/>',
  square:'<path d="M4 3v17h17z"/><path d="M8 11.5V16h4.5z"/>',
  compass:'<circle cx="12" cy="4.5" r="2"/><path d="M11 6.5L6 21M13 6.5l5 14.5M8 15h8"/>',
  protractor:'<path d="M2.5 18h19a9.5 9.5 0 0 0-19 0z"/><path d="M12 18l4.5-6.5M12 8.5v2M6.3 10.7l1.3 1.3M17.7 10.7l-1.3 1.3"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  bulb:'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check:'<path d="M4.5 12.5l5 5L20 7"/>',
  back:'<path d="M15 18l-6-6 6-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  fit:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a2.9 2.9 0 0 1 5.6 1c0 2-2.8 2.6-2.8 4.3M12 17.6v.1"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  mirror:'<path d="M12 3v18" stroke-dasharray="2.5 2.5"/><path d="M9 7L3 17h6zM15 7l6 10h-6z"/>',
  rot:'<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5"/><path d="M20 3.5v5h-5"/>',
  move:'<path d="M12 2v20M2 12h20M12 2L9 5M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"/>',
  pen:'<path d="M16.5 3.5l4 4L8 20H4v-4z"/>',
  flip:'<path d="M12 3v18"/><path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5"/>',
  home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'
};
const ico=n=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]}</svg>`;
/* logo de la marque : compas qui trace un arc */
const LOGO='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 25a13 13 0 0 1 22 0" stroke="#e4572e" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 3.2"/><circle cx="16" cy="6" r="2.6" fill="#fff"/><path d="M15 8.2L9 25M17 8.2L23 25" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M11.4 18h9.2" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="23" cy="25" r="1.8" fill="#f2a91e"/></svg>';

/* Couleurs du tracé */
const C_GIVEN='#2563eb',C_GIVEN_T='#1d4ed8',C_STUD='#1f2937',C_CONS='#9aa7b8',C_ARC='#8796aa',C_OK='#2b8a3e',C_HL='#e11d48',C_AC='#e4572e';

/* Catalogue des ateliers (pour les liens croisés et la page d'accueil) */
const CATALOG=[
  {id:'sym-axiale',url:'atelier_symetrie_axiale.html',name:'Symétrie axiale',col:'#e4572e',cls:'6e · 5e · 4e · 3e'},
  {id:'sym-centrale',url:'atelier_symetrie_centrale.html',name:'Symétrie centrale',col:'#0d9488',cls:'5e · 4e · 3e'},
  {id:'translation',url:'atelier_translation.html',name:'Translation',col:'#2563eb',cls:'4e · 3e'},
  {id:'rotation',url:'atelier_rotation.html',name:'Rotation',col:'#7c3aed',cls:'3e'},
  {id:'homothetie',url:'atelier_homothetie.html',name:'Homothétie',col:'#db2777',cls:'3e'},
  {id:'triangles',url:'atelier_triangles.html',name:'Triangles et droites',col:'#b45309',cls:'6e · 5e'}
];
const HUB='ateliers_geometrie.html';
/* Mode Quête (quete_geometrie.html) : une mission = un niveau d’un atelier, ouvert avec ?niveau=N&quete=cXmY.
   La réussite de la mission est notée à part, dans atelierGeo.quete, sans toucher à la progression habituelle. */
const QUETE='quete_geometrie.html',QUETE_KEY='atelierGeo.quete';
let QM=null; /* mission en cours : {id,ch,level} */
const inQuest=()=>!!(QM&&S.ex&&S.level===QM.level&&!(TU&&TU.lv)&&!(tutoEx&&S.ex===tutoEx));
function questDone(stars){
  try{const q=JSON.parse(localStorage.getItem(QUETE_KEY))||{};q.done=q.done||{};q.done[QM.id]=Math.max(q.done[QM.id]||0,stars);localStorage.setItem(QUETE_KEY,JSON.stringify(q));}catch(_){}
}

/* ═══════════════ ÉTAT ═══════════════ */
let CFG=null;
const S={
  level:1, ex:null, objs:{pts:[],segs:[],lines:[],arcs:[]}, hist:[], redo:[], tool:'move',
  ins:{ruler:{on:false,x:0,y:0,a:0},sq:{on:false,x:0,y:0,a:0,flip:false},cmp:{on:false,cx:0,cy:0,r:30,a:0},pro:{on:false,x:0,y:0,a:0,flip:false}},
  view:{tx:0,ty:0,s:3,fit:3}, dim:null, ver:0,
  check:null, vi:0, hint:null, hintsUsed:0, attempts:0, solved:false, corr:false, corrT:0, showSym:false,
  rLock:null, sqLock:null, pLock:null, rInfo:null, sqInfo:null, pInfo:null, rSnapPt:null, sqSnapPt:null, cSnapPt:null, pSnapPt:null
};
let uidN=1;const uid=()=>'o'+(uidN++)+'_'+Math.random().toString(36).slice(2,6);
const coarse=matchMedia('(pointer:coarse)').matches;
const $=s=>document.querySelector(s);
let svg,stage,world,L;
const px=v=>v/S.view.s;
const HR=()=>coarse?19:15;
const isFree=()=>!!(CFG&&CFG.levels[S.level-1]&&CFG.levels[S.level-1].free);

/* ═══════════════ STOCKAGE ═══════════════ */
const KEY=()=>'atelierGeo.'+CFG.id;
function loadProg(){try{return JSON.parse(localStorage.getItem(KEY()))||{}}catch(_){return{}}}
function saveProg(p){try{localStorage.setItem(KEY(),JSON.stringify(p))}catch(_){}}
function loadCur(){try{const c=JSON.parse(localStorage.getItem(KEY()+'.cur'));if(c&&c.ex)return c;}catch(_){}return null;}
/* XP sur Mathenlarge (xp-ateliers.js) : chaque niveau réussi compte une fois, même s'il l'a été avant */
const XP_NIVEAU=10;
function crediterXP(){
  if(!window.mlXpAteliers)return 0;
  const pr=loadProg(),o={};
  CFG.levels.forEach((L0,i)=>{if(!L0.free&&(pr['n'+(i+1)]||{}).best>0)o[CFG.id+'-n'+(i+1)]=XP_NIVEAU;});
  return mlXpAteliers.crediter('geometrie',o);
}
let saveT=0;
function saveCur(inWork){
  clearTimeout(saveT);
  if((TU&&TU.lv)||(tutoEx&&S.ex===tutoEx))return;
  saveT=setTimeout(()=>{try{
    if(!S.ex){return;}
    localStorage.setItem(KEY()+'.cur',JSON.stringify({level:S.level,ex:S.ex,objs:S.objs,mes:S.mes||undefined,hintsUsed:S.hintsUsed,attempts:S.attempts,solved:S.solved,inWork:inWork!==false&&!$('#work').classList.contains('hidden'),t:Date.now()}));
  }catch(_){}},120);
}
function hasWork(c){const o=c&&c.objs;return !!(o&&(o.pts.length||o.segs.length||o.lines.length||o.arcs.length));}

/* ═══════════════ GÉNÉRATION ═══════════════ */
function genExercise(level,portrait){
  const W=portrait?130:200,H=portrait?180:130;
  const ctx={W,H,portrait,m:12,level,L:CFG.levels[level-1]};
  for(let i=0;i<60;i++){
    let ex=null;try{ex=CFG.gen(level,ctx);}catch(e){console.error(e);}
    if(ex){
      ex.level=level;ex.board=ex.board||{w:W,h:H};
      ex.G=ex.G||{};ex.G.pts=ex.G.pts||[];ex.G.edges=ex.G.edges||[];ex.G.circles=ex.G.circles||[];ex.G.polys=ex.G.polys||[];
      if(!ex.variants)ex.variants=[{T:ex.T||[],req:ex.req||[],circ:ex.circ||[],lines:ex.lines||[],poly:ex.poly||[]}];
      ex.variants.forEach(v=>{v.T=v.T||[];v.req=v.req||[];v.circ=v.circ||[];v.lines=v.lines||[];v.poly=v.poly||[];});
      delete ex.T;delete ex.req;delete ex.circ;delete ex.lines;delete ex.poly;
      return ex;
    }
  }
  return null;
}
const VAR=()=>S.ex.variants[S.vi]||S.ex.variants[0];

/* ═══════════════ CACHE : POINTS AIMANTÉS & INTERSECTIONS ═══════════════ */
let cache={ver:-1,pts:[],lines:[]};
function givenSnap(){return CFG.givenSnap?CFG.givenSnap(S.ex):{pts:[],lines:[]};}
function givenArcs(){return S.ex.G.circles.map(c=>({cx:c.cx,cy:c.cy,r:c.r,a0:0,sw:360,given:true}));}
function lineEls(){
  const ex=S.ex,arr=[],gs=givenSnap();
  (gs.lines||[]).forEach((l,k)=>{
    if(l.inf){const d=norm(sub(l.b,l.a));arr.push({id:l.id||('x'+k),a:sub(l.a,mul(d,3000)),b:add(l.a,mul(d,3000)),inf:true,hl:!!l.hl,label:l.label});}
    else arr.push({id:l.id||('x'+k),a:l.a,b:l.b,hl:!!l.hl,label:l.label});
  });
  ex.G.edges.forEach(([i,j],k)=>arr.push({id:'g'+k,a:ex.G.pts[i],b:ex.G.pts[j]}));
  S.objs.segs.forEach(s=>arr.push({id:s.id,a:s.a,b:s.b}));
  S.objs.lines.forEach(s=>arr.push({id:s.id,a:s.a,b:s.b,constr:true}));
  return arr;
}
function segSeg(L1,L2){
  const r=sub(L1.b,L1.a),q=sub(L2.b,L2.a),den=crs(r,q);
  if(Math.abs(den)<1e-9)return null;
  const w=sub(L2.a,L1.a),t=crs(w,q)/den,u=crs(w,r)/den,e1=.6/len(r),e2=.6/len(q);
  if(t<-e1||t>1+e1||u<-e2||u>1+e2)return null;
  return add(L1.a,mul(r,t));
}
function lineCirc(Ln,A){
  const c=V(A.cx,A.cy),d=sub(Ln.b,Ln.a),f=sub(Ln.a,c),a=dot(d,d),b=2*dot(f,d),cc=dot(f,f)-A.r*A.r;
  let disc=b*b-4*a*cc;if(disc<0)return[];disc=Math.sqrt(disc);
  const res=[],e=.6/Math.sqrt(a);
  for(const t of [(-b-disc)/(2*a),(-b+disc)/(2*a)]){if(t<-e||t>1+e)continue;const P=add(Ln.a,mul(d,t));if(onArc(A,P))res.push(P);}
  return res;
}
function circCirc(A,B){
  const c1=V(A.cx,A.cy),c2=V(B.cx,B.cy),dd=dist(c1,c2);
  if(dd<1e-6||dd>A.r+B.r+.05||dd<Math.abs(A.r-B.r)-.05)return[];
  const a=(A.r*A.r-B.r*B.r+dd*dd)/(2*dd),h=Math.sqrt(Math.max(0,A.r*A.r-a*a));
  const m=add(c1,mul(sub(c2,c1),a/dd)),pp=mul(V(-(c2.y-c1.y)/dd,(c2.x-c1.x)/dd),h);
  return [add(m,pp),sub(m,pp)].filter(P=>onArc(A,P)&&onArc(B,P));
}
function rebuild(){
  cache.ver=S.ver;
  const ex=S.ex,pts=[],gs=givenSnap();
  ex.G.pts.forEach(p=>pts.push({x:p.x,y:p.y,kind:'point',name:p.label}));
  (gs.pts||[]).forEach(p=>pts.push({x:p.x,y:p.y,kind:'point',name:p.label}));
  ex.G.circles.forEach(c=>{if(c.center)pts.push({x:c.cx,y:c.cy,kind:'point',name:c.center});});
  S.objs.pts.forEach(p=>pts.push({x:p.x,y:p.y,kind:'point'}));
  S.objs.segs.forEach(s=>{pts.push({x:s.a.x,y:s.a.y,kind:'point'});pts.push({x:s.b.x,y:s.b.y,kind:'point'});});
  const lines=lineEls(),arcs=S.objs.arcs.concat(givenArcs()),inter=[];
  for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){const q=segSeg(lines[i],lines[j]);if(q)inter.push(q);}
  for(const Ln of lines)for(const A of arcs)lineCirc(Ln,A).forEach(q=>inter.push(q));
  for(let i=0;i<arcs.length;i++)for(let j=i+1;j<arcs.length;j++)circCirc(arcs[i],arcs[j]).forEach(q=>inter.push(q));
  inter.forEach(q=>{if(!pts.some(p=>dist(p,q)<.3))pts.push({x:q.x,y:q.y,kind:'inter',name:'intersection'});});
  cache.pts=pts;cache.lines=lines;
}
function snapPoints(){if(cache.ver!==S.ver)rebuild();return cache.pts;}
function lines(){snapPoints();return cache.lines;}

/* ═══════════════ GÉOMÉTRIE DES INSTRUMENTS ═══════════════ */
function rulerG(){const R=S.ins.ruler,O=V(R.x,R.y),u=dirA(R.a),n=V(-u.y,u.x);return{O,u,n};}
function sqG(){const Q=S.ins.sq,O=V(Q.x,Q.y),u=dirA(Q.a),n=V(-u.y,u.x),sy=Q.flip?1:-1,v=mul(n,sy);return{O,u,v,n,sy};}
function proG(){const P=S.ins.pro,O=V(P.x,P.y),u=dirA(P.a),n=V(-u.y,u.x),sy=P.flip?1:-1,v=mul(n,sy);return{O,u,v,sy};}
const proAngle=(g,W)=>{const r=sub(W,g.O);return Math.atan2(dot(r,g.v),dot(r,g.u))/D;};
const proAt=(g,t,R)=>add(g.O,add(mul(g.u,R*Math.cos(t*D)),mul(g.v,R*Math.sin(t*D))));
const sqOff2=()=>S.ins.sq.flip?90:-90;

/* ═══════════════ AIMANTATION ═══════════════ */
const snapR=()=>(coarse?21:13)/S.view.s;
function nearestPt(w,R,filter){let best=null,bd=R;for(const q of snapPoints()){if(filter&&!filter(q))continue;const d=dist(w,q);if(d<bd){bd=d;best=q;}}return best;}
function instrEdges(){
  const arr=[];
  if(S.ins.ruler.on){const g=rulerG();arr.push({p:g.O,d:g.u,grad:true,t0:0,t1:S.dim.rl,who:'règle',n:g.n,side:1});}
  if(S.ins.sq.on){const g=sqG();arr.push({p:g.O,d:g.u,grad:true,t0:0,t1:S.dim.s1,who:'équerre',n:g.v,side:1});arr.push({p:g.O,d:g.v,grad:false,t0:0,t1:S.dim.s2,who:'équerre',n:g.u,side:1});}
  return arr;
}
function proSnap(w,R){
  if(!S.ins.pro.on)return null;
  const g=proG(),Rp=S.dim.pr,r=dist(w,g.O);
  if(Math.abs(r-Rp)>R*1.25)return null;
  let t=proAngle(g,w);if(t<-4||t>184)return null;
  t=clamp(Math.round(t),0,180);const P=proAt(g,t,Rp);
  return{x:P.x,y:P.y,kind:'edge',label:t+'° | '+(180-t)+'°'};
}
function snapPt(w,lock){
  const R=snapR();
  if(lock){
    let P=projLine(w,lock.p,lock.d);
    const q=nearestPt(P,R,q=>Math.abs(crs(lock.d,sub(q,lock.p)))<.4);
    if(q)return{x:q.x,y:q.y,kind:q.kind,label:q.name,edge:lock};
    if(lock.grad){const t=Math.round(dot(sub(P,lock.p),lock.d));P=add(lock.p,mul(lock.d,t));return{x:P.x,y:P.y,kind:'edge',label:fmt(Math.abs(t))+' cm',edge:lock};}
    return{x:P.x,y:P.y,kind:'edge',label:'le long de l’'+lock.who,edge:lock};
  }
  let q=nearestPt(w,R);
  const edges=instrEdges();
  /* au doigt, l'aimant des points est large : si le doigt vise nettement une graduation, elle passe avant un point voisin */
  if(q&&coarse){const dq=dist(w,q);if(dq>R*.38&&edges.some(e=>{if(!e.grad)return false;const t=dot(sub(w,e.p),e.d);return t>e.t0&&t<e.t1&&Math.abs(dot(sub(w,e.p),e.n))<dq*.45;}))q=null;
    else if(dq>R*.38&&S.ins.pro.on){const g=proG(),t=proAngle(g,w);if(t>-2&&t<182&&Math.abs(dist(w,g.O)-S.dim.pr)<dq*.45)return proSnap(w,R)||q;}}
  if(q){
    const r={x:q.x,y:q.y,kind:q.kind,label:q.name};
    for(const e of edges){if(Math.abs(crs(e.d,sub(q,e.p)))<.4){r.edge=e;break;}}
    return r;
  }
  for(const e of edges){
    const t=dot(sub(w,e.p),e.d),off=dot(sub(w,e.p),e.n);
    if(off>-R&&off<R*.9&&t>e.t0-2&&t<e.t1+2){
      let tt=clamp(t,e.t0,e.t1);if(e.grad)tt=Math.round(tt);
      const P=add(e.p,mul(e.d,tt));
      return{x:P.x,y:P.y,kind:'edge',label:e.grad?fmt(tt)+' cm':'bord de l’équerre',edge:e};
    }
  }
  const ps=proSnap(w,R);if(ps)return ps;
  let best=null,bd=R;
  for(const Ln of lines()){const P=Ln.inf?projLine(w,Ln.a,norm(sub(Ln.b,Ln.a))):projSeg(w,Ln.a,Ln.b);const d=dist(w,P);if(d<bd){bd=d;best={x:P.x,y:P.y,kind:'on',label:Ln.label?'sur '+Ln.label:'sur le trait'};}}
  for(const A of S.objs.arcs.concat(givenArcs())){const c=V(A.cx,A.cy),v=sub(w,c),l=len(v);if(l<1e-6)continue;const P=add(c,mul(v,A.r/l));if(!onArc(A,P))continue;const d=dist(w,P);if(d<bd){bd=d;best={x:P.x,y:P.y,kind:'on',label:A.given?'sur le cercle':'sur l’arc'};}}
  if(best)return best;
  return{x:w.x,y:w.y,kind:'free'};
}
/* verrouillage d'un bord d'instrument sur une droite */
function lockSnap(raw,legOffs,key,mode){
  const O=V(raw.x,raw.y),R=snapR(),cur=S[key];let best=null;
  for(const Ln of lines()){
    const d=norm(sub(Ln.b,Ln.a)),la=angOf(d);
    legOffs.forEach((off,li)=>{
      const legA=raw.a+off;let df=Math.abs(wrap180(legA-la));df=Math.min(df,180-df);
      const locked=cur&&cur.id===Ln.id&&cur.leg===li;
      if(df>(locked?30:12))return;
      const dO=Math.abs(crs(d,sub(O,Ln.a)));
      if(dO>(locked?R*2.4:R))return;
      if(!Ln.inf){const t=dot(sub(O,Ln.a),d),Ll=dist(Ln.a,Ln.b);if(t<-30||t>Ll+30)return;}
      const sc=dO/R+df/30-(locked?1:0);
      if(!best||sc<best.sc)best={sc,Ln,d,la,li,off,legA};
    });
  }
  if(!best){S[key]=null;return{pose:raw,info:null};}
  const {Ln,d,la,li,off,legA}=best;
  const tgt=Math.abs(wrap180(legA-la))<=90?la:la+180;
  let On=projLine(O,Ln.a,d),snapQ=null,bd=R;
  for(const Q of snapPoints()){
    const F=projLine(Q,Ln.a,d),onLine=dist(F,Q)<.5;
    if(mode==='perp'||onLine){const dd=dist(F,On);if(dd<bd){bd=dd;snapQ={Q,F,onLine};}}
  }
  if(snapQ)On=snapQ.F;
  S[key]={id:Ln.id,leg:li};
  return{pose:{x:On.x,y:On.y,a:tgt-off},info:{line:Ln,leg:li,Q:snapQ&&!snapQ.onLine?snapQ.Q:null,onPt:snapQ&&snapQ.onLine?snapQ.Q:null,onAxis:!!Ln.hl}};
}
/* l'origine de l'instrument est posée sur un point, et la droite voisine passe seulement à côté : c'est le point qui compte */
function pointAvant(raw,r,key){
  if(!r.info)return r;
  const O=V(raw.x,raw.y),q=nearestPt(O,snapR()),La=r.info.line,d=norm(sub(La.b,La.a));
  if(!q||Math.abs(crs(d,sub(q,La.a)))<=.3||dist(q,O)>=.6*Math.abs(crs(d,sub(O,La.a))))return r;
  S[key]=null;return{pose:raw,info:null};
}
function angleCands(O){
  const c=[];
  for(const q of snapPoints()){if(dist(q,O)>4)c.push(angOf(sub(q,O)));}
  for(const Ln of lines()){const a=angOf(sub(Ln.b,Ln.a));c.push(a,a+180);}
  return c;
}
/* règle : points posés sur son bord (lx = graduation, en mm) */
function rulerEdgePts(){
  const g=rulerG(),out=[];
  for(const q of snapPoints()){const lx=dot(sub(q,g.O),g.u),ly=dot(sub(q,g.O),g.n);if(Math.abs(ly)<.5&&lx>-.3&&lx<=S.dim.rl+.3)out.push({q:V(q.x,q.y),lx:Math.max(0,lx)});}
  return out.sort((a,b)=>a.lx-b.lx);
}
/* rotation autour d'un pivot P situé à la graduation pl : le bord s'aimante sur les points
   (tolérance mesurée à l'écran, donc efficace même loin du pivot) et sur les droites */
function snapAngPivot(a,P,pl){
  const R=snapR();let best=null,bd=Infinity;
  const tryC=(c,tol)=>{const d=Math.abs(wrap180(a-c));if(d<tol&&d<bd){bd=d;best=c;}};
  for(const q of snapPoints()){const dd=dist(q,P);if(dd<2)continue;const tol=clamp(Math.atan(R/dd)/D,1,8),c=angOf(sub(q,P));
    if(dd<=S.dim.rl-pl+.5)tryC(c,tol);
    if(dd<=pl+.5)tryC(c+180,tol);}
  for(const Ln of lines()){const d=norm(sub(Ln.b,Ln.a)),la=angOf(d),onL=Math.abs(crs(d,sub(P,Ln.a)))<.5,tol=onL?5:3;tryC(la,tol);tryC(la+180,tol);}
  return best===null?a:best;
}
/* la règle est-elle exactement posée sur une droite ? (pour la colorer) */
function rulerOnLine(){
  const g=rulerG();
  for(const Ln of lines()){const d=norm(sub(Ln.b,Ln.a));if(Math.abs(crs(d,g.u))>.002)continue;if(Math.abs(crs(d,sub(g.O,Ln.a)))>.05)continue;
    if(!Ln.inf){const t0=dot(sub(Ln.a,g.O),g.u),t1=dot(sub(Ln.b,g.O),g.u);if(Math.max(t0,t1)<-1||Math.min(t0,t1)>S.dim.rl+1)continue;}
    return{line:Ln,leg:0,Q:null,onPt:null,onAxis:!!Ln.hl};}
  return null;
}
function snapAng(a,cands,offs,tol){let best=null,bd=tol;for(const off of offs)for(const c of cands){const d=Math.abs(wrap180(a+off-c));if(d<bd){bd=d;best=c-off;}}return best===null?a:best;}

/* ═══════════════ VUE ═══════════════ */
function stageSize(){const r=stage.getBoundingClientRect();return{w:r.width,h:r.height};}
function fit(){
  const {w,h}=stageSize(),b=S.ex.board,m=coarse?10:22;
  const s=Math.min((w-2*m)/b.w,(h-2*m)/b.h);
  S.view={s,fit:s,tx:(w-b.w*s)/2,ty:(h-b.h*s)/2};
  requestRender(true);
}
function zoomAt(p,k){
  const v=S.view,s=clamp(v.s*k,v.fit*.5,v.fit*8),w=toW(p);
  v.s=s;v.tx=p.x-w.x*s;v.ty=p.y-w.y*s;requestRender(true);
}
function scr(e){const r=svg.getBoundingClientRect();return V(e.clientX-r.left,e.clientY-r.top);}
function toW(p){return V((p.x-S.view.tx)/S.view.s,(p.y-S.view.ty)/S.view.s);}
function toS(w){return V(w.x*S.view.s+S.view.tx,w.y*S.view.s+S.view.ty);}

/* ═══════════════ PRIMITIVES DE DESSIN ═══════════════ */
const crossP=(P,s,col,w)=>`<path d="M${f2(P.x-s)} ${f2(P.y-s)}L${f2(P.x+s)} ${f2(P.y+s)}M${f2(P.x-s)} ${f2(P.y+s)}L${f2(P.x+s)} ${f2(P.y-s)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const lineS=(a,b,col,w,extra='')=>`<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const halo=c=>`paint-order="stroke" stroke="${c}" stroke-width="${px(4)}" stroke-linejoin="round"`;
function textAt(Q,txt,col,size,extra){
  return `<text x="${f2(Q.x)}" y="${f2(Q.y)}" font-family="Fraunces,serif" font-style="italic" font-weight="600" font-size="${px(size||18)}" fill="${col}" text-anchor="middle" dominant-baseline="central" ${halo('#fff')} ${extra||''}>${txt}</text>`;
}
function labelAt(P,G,txt,col,size){
  let dv=sub(P,G);if(len(dv)<1)dv=V(.7,-.7);dv=norm(dv);
  return textAt(add(P,mul(dv,px(16))),txt,col,size);
}
function rightAngle(H,P,d,s){
  let e1=sub(P,H);if(len(e1)<1e-6)return'';e1=norm(e1);
  const a=add(H,mul(e1,s)),b=add(a,mul(d,s)),c=add(H,mul(d,s));
  return `M${f2(a.x)} ${f2(a.y)}L${f2(b.x)} ${f2(b.y)}L${f2(c.x)} ${f2(c.y)}`;
}
function ticks(A,B,n,col,shape){
  const Mi=mid(A,B),t=norm(sub(B,A)),nn=V(-t.y,t.x);let d='';
  if(shape==='o'){return `<circle cx="${f2(Mi.x)}" cy="${f2(Mi.y)}" r="${px(4)}" fill="none" stroke="${col}" stroke-width="${px(2)}"/>`;}
  for(let k=0;k<n;k++){const o=add(Mi,mul(t,(k-(n-1)/2)*px(4.5)));const a=add(o,mul(add(nn,mul(t,.35)),px(6))),b=sub(o,mul(add(nn,mul(t,.35)),px(6)));d+=`M${f2(a.x)} ${f2(a.y)}L${f2(b.x)} ${f2(b.y)}`;}
  return `<path d="${d}" stroke="${col}" stroke-width="${px(2)}" stroke-linecap="round"/>`;
}
function arrowS(A,B,col,w,extra){
  const d=norm(sub(B,A)),n=V(-d.y,d.x),h=px(11),b=sub(B,mul(d,h));
  const p1=add(b,mul(n,h*.5)),p2=sub(b,mul(n,h*.5));
  return lineS(A,sub(B,mul(d,h*.6)),col,w,extra)+`<path d="M${f2(B.x)} ${f2(B.y)}L${f2(p1.x)} ${f2(p1.y)}L${f2(p2.x)} ${f2(p2.y)}Z" fill="${col}"/>`;
}
/* arc d'angle au sommet B entre les directions BA et BC (le plus petit) */
function angleArc(B,A,C,r,col,w,fill){
  const a1=angOf(sub(A,B));let sw=wrap180(angOf(sub(C,B))-a1);let a0=a1;if(sw<0){a0=a1+sw;sw=-sw;}
  const P1=add(B,mul(dirA(a0),r)),P2=add(B,mul(dirA(a0+sw),r));
  return `<path d="M${f2(B.x)} ${f2(B.y)}L${f2(P1.x)} ${f2(P1.y)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(P2.x)} ${f2(P2.y)}Z" fill="${fill||'none'}" stroke="none"/><path d="M${f2(P1.x)} ${f2(P1.y)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(P2.x)} ${f2(P2.y)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
}
function clipLine(p,d,b){
  b=b||S.ex.board;const {w,h}=b;let t0=-1e9,t1=1e9;
  [[p.x,d.x,w],[p.y,d.y,h]].forEach(([o,dd,mx])=>{if(Math.abs(dd)<1e-9)return;let a=(0-o)/dd,bb=(mx-o)/dd;if(a>bb)[a,bb]=[bb,a];t0=Math.max(t0,a);t1=Math.min(t1,bb);});
  return[add(p,mul(d,t0)),add(p,mul(d,t1))];
}
function polyFill(pts,col){return pts.length<3?'':`<path d="M${pts.map(p=>f2(p.x)+' '+f2(p.y)).join('L')}Z" fill="${col}"/>`;}
function pointDot(P,col,lab,G,size){return crossP(P,px(6),col,px(2.4))+(lab?labelAt(P,G||add(P,V(-1,1)),lab,col,size):'');}
function centerDot(P,col,lab){return `<circle cx="${f2(P.x)}" cy="${f2(P.y)}" r="${px(4)}" fill="${col}" stroke="#fff" stroke-width="${px(1.6)}"/>`+(lab?textAt(add(P,V(px(13),px(-13))),lab,col,18):'');}
/* fabrique d'aides au dessin passée aux ateliers */
function helpers(extra){
  return Object.assign({px,f2,lineS,crossP,labelAt,textAt,halo,ticks,rightAngle,arcPath,arrowS,angleArc,clipLine,polyFill,pointDot,centerDot,
    C:{given:C_GIVEN,givenT:C_GIVEN_T,stud:C_STUD,cons:C_CONS,ok:C_OK,hl:C_HL,ac:C_AC},
    pulseAt:(P,col)=>{const T=performance.now()/1000;return `<circle class="pulse" style="animation-delay:${-(T%1.4).toFixed(2)}s" cx="${f2(P.x)}" cy="${f2(P.y)}" r="${px(16)}" fill="none" stroke="${col||C_AC}" stroke-width="${px(3)}"/>`;},
    target:(P,col)=>`<circle cx="${f2(P.x)}" cy="${f2(P.y)}" r="${px(11)}" fill="rgba(228,87,46,.12)" stroke="${col||C_AC}" stroke-width="${px(2)}" stroke-dasharray="${px(4)} ${px(3)}"/>`,
    dashed:(A,B,col,w)=>lineS(A,B,col||C_AC,w||px(1.8),`stroke-dasharray="${px(7)} ${px(5)}"`),
    arcD:(A,col,w)=>`<path d="${arcPath(A)}" fill="none" stroke="${col||C_AC}" stroke-width="${w||px(1.8)}" stroke-dasharray="${px(6)} ${px(4)}"/>`
  },extra||{});
}

/* ═══════════════ RENDU ═══════════════ */
let rafAll=false,rafPending=false;
function requestRender(all){if(all)rafAll=true;if(rafPending)return;rafPending=true;requestAnimationFrame(()=>{rafPending=false;const a=rafAll;rafAll=false;render(a);});}
function render(all){
  if(!S.ex)return;
  world.setAttribute('transform',`translate(${S.view.tx} ${S.view.ty}) scale(${S.view.s})`);
  if(all){renderPaper();renderGiven();renderStudent();renderMarks();}
  renderHint();renderTuto();renderCorr();renderInstr();renderOver();
}
function renderPaper(){
  const {w,h}=S.ex.board;let g='';
  g+=`<rect x="${px(2)}" y="${px(4)}" width="${w}" height="${h}" rx="${px(4)}" fill="rgba(70,50,30,.16)"/>`;
  g+=`<rect x="0" y="0" width="${w}" height="${h}" rx="${px(4)}" fill="#fffefb"/>`;
  let p5='',p10='';
  for(let x=5;x<w;x+=5)(x%10?(p5+=`M${x} 0V${h}`):(p10+=`M${x} 0V${h}`));
  for(let y=5;y<h;y+=5)(y%10?(p5+=`M0 ${y}H${w}`):(p10+=`M0 ${y}H${w}`));
  g+=`<path d="${p5}" stroke="#f1ede6" stroke-width="${px(.8)}"/><path d="${p10}" stroke="#e7e1d7" stroke-width="${px(.9)}"/>`;
  L.paper.innerHTML=g;
}
function renderGiven(){
  const ex=S.ex,H=helpers();let g='',f='';
  if(CFG.drawGivenBelow)g+=CFG.drawGivenBelow(ex,H);
  if(S.solved){
    ex.G.polys.forEach(P=>{f+=polyFill(P,'rgba(37,99,235,.13)');});
    VAR().poly.forEach(P=>{f+=polyFill(P,'rgba(43,138,62,.16)');});
  }
  L.fill.innerHTML=f;
  ex.G.circles.forEach(c=>{
    g+=`<circle cx="${f2(c.cx)}" cy="${f2(c.cy)}" r="${f2(c.r)}" fill="none" stroke="${C_GIVEN}" stroke-width="${px(2.6)}"/>`;
    if(c.center)g+=crossP(V(c.cx,c.cy),px(5),C_GIVEN,px(2))+labelAt(V(c.cx,c.cy),add(V(c.cx,c.cy),V(-1,1)),c.center,C_GIVEN_T);
    if(c.label){const P=add(V(c.cx,c.cy),mul(norm(V(.75,-.66)),c.r+px(12)));g+=textAt(P,c.label,C_GIVEN_T,18);}
  });
  ex.G.edges.forEach(([i,j])=>{g+=lineS(ex.G.pts[i],ex.G.pts[j],C_GIVEN,px(2.8));});
  const Gc=ex.G.anchor||centroid(ex.G.pts);
  ex.G.pts.forEach(p=>{if(p.hide)return;g+=crossP(p,px(6),C_GIVEN,px(2.4));g+=labelAt(p,p.anchor||(ex.G.pts.length>1?Gc:add(p,V(-1,1))),p.label,C_GIVEN_T);});
  if(CFG.drawGiven)g+=CFG.drawGiven(ex,H);
  L.given.innerHTML=g;
}
function sampleArc(A,n){const pts=[];const sw=Math.min(A.sw,360);n=n||Math.max(8,Math.ceil(sw/6));for(let i=0;i<=n;i++){const t=A.a0+sw*i/n;pts.push(add(V(A.cx,A.cy),mul(dirA(t),A.r)));}return pts;}
function renderStudent(){
  let g='';
  S.objs.lines.forEach(s=>{g+=lineS(s.a,s.b,C_CONS,px(1.4));});
  S.objs.arcs.forEach(A=>{g+=`<path d="${arcPath(A)}" fill="none" stroke="${C_ARC}" stroke-width="${px(1.5)}" stroke-linecap="round"/>`;});
  S.objs.segs.forEach(s=>{g+=lineS(s.a,s.b,S.solved?C_OK:C_STUD,px(2.6));});
  S.objs.pts.forEach(p=>{g+=crossP(p,px(5.5),S.solved?C_OK:C_STUD,px(2.2));});
  if(isFree()&&S.showSym&&CFG.image){
    const C=C_GIVEN,im=P=>CFG.image(S.ex,P);
    S.objs.segs.forEach(s=>{g+=lineS(im(s.a),im(s.b),C,px(2.4),`stroke-dasharray="${px(7)} ${px(5)}" opacity=".85"`);});
    S.objs.lines.forEach(s=>{g+=lineS(im(s.a),im(s.b),C,px(1.2),`stroke-dasharray="${px(5)} ${px(4)}" opacity=".6"`);});
    S.objs.pts.forEach(p=>{g+=crossP(im(p),px(5.5),C,px(2));});
    S.objs.arcs.forEach(A=>{const pts=sampleArc(A).map(im);g+=`<path d="M${pts.map(p=>f2(p.x)+' '+f2(p.y)).join('L')}" fill="none" stroke="${C}" stroke-width="${px(1.6)}" stroke-dasharray="${px(5)} ${px(4)}"/>`;});
  }
  L.student.innerHTML=g;
}
function renderMarks(){
  let g='';const ck=S.check,v=VAR();
  if(S.solved){
    const G=v.anchor||centroid(v.T);
    v.T.forEach(q=>{if(q.label)g+=labelAt(q,q.anchor||(v.T.length>1?G:add(q,V(1,1))),q.label,C_OK);});
    v.circ.forEach(c=>{if(c.label){const P=add(V(c.cx,c.cy),mul(norm(V(-.75,-.66)),c.r+px(12)));g+=textAt(P,c.label,C_OK,18);}});
    v.lines.forEach(l=>{if(l.label){const [a,b]=clipLine(l.p,l.d);const P=add(add(b,mul(sub(a,b),.08)),mul(V(-l.d.y,l.d.x),px(14)));g+=textAt(P,l.label,C_OK,18);}});
  } else if(ck){
    /* vert : point juste et construit ; orange pointillé : à revoir (à côté, ou posé à l'œil) */
    const tour=(q,ok)=>`<circle cx="${f2(q.x)}" cy="${f2(q.y)}" r="${px(ok?12:13)}" fill="none" stroke="${ok?C_OK:'#d97706'}" stroke-width="${px(2.4)}" ${ok?'':`stroke-dasharray="${px(4)} ${px(3)}"`}/>`;
    ck.found.forEach(i=>{g+=tour(v.T[i],!(ck.oeil&&ck.oeil.has(i)));});
    ck.near.forEach(n=>{g+=`<circle cx="${f2(n.p.x)}" cy="${f2(n.p.y)}" r="${px(13)}" fill="none" stroke="#d97706" stroke-width="${px(2.4)}" stroke-dasharray="${px(4)} ${px(3)}"/>`;});
  }
  L.marks.innerHTML=g;
}
function renderHint(){
  const h=S.hint;if(!h||S.solved||S.corr){L.hint.innerHTML='';return;}
  const r=hintContent(h,true);L.hint.innerHTML=r.g||'';
}
function renderCorr(){
  if(!S.corr){L.corr.innerHTML='';return;}
  const ex=S.ex,el=(performance.now()-S.corrT)/1000,v=VAR();
  const pr=(t,d)=>clamp((el-t)/(d||.6),0,1);
  const dash=(A,B,t,w,col)=>{const k=pr(t);if(k<=0)return'';const E=add(A,mul(sub(B,A),k));return lineS(A,E,col||C_OK,w);};
  const op=t=>pr(t,.35);
  const arcA=(A,t,w,col)=>{const k=pr(t,.7);if(k<=0)return'';return `<path d="${arcPath({...A,sw:Math.max(.5,A.sw*k)})}" fill="none" stroke="${col||C_OK}" stroke-width="${w||px(1.5)}"/>`;};
  const H=helpers({el,pr,dash,op,arcA,G:C_OK});
  let g='',t=0;
  if(CFG.correction){const r=CFG.correction(ex,v,H);g+=r.g;t=r.t;}
  v.req.forEach((s,m)=>{g+=dash(s.a,s.b,t+m*.3,px(2.8));});
  t+=v.req.length*.3;
  v.circ.forEach((c,m)=>{g+=arcA({cx:c.cx,cy:c.cy,r:c.r,a0:-90,sw:360},t+m*.5,px(2.6));});
  v.lines.forEach((l,m)=>{const [a,b]=clipLine(l.p,l.d);g+=dash(a,b,t+m*.4,px(2.6));});
  L.corr.innerHTML=g;
}
function corrDuration(){
  const ex=S.ex,v=VAR();let t=0;
  if(CFG.correction){const H=helpers({el:0,pr:()=>0,dash:()=>'',op:()=>0,arcA:()=>'',G:C_OK});t=CFG.correction(ex,v,H).t;}
  return t+v.req.length*.3+v.circ.length*.5+v.lines.length*.4+1.2;
}
/* ── Instruments ── */
function handle(x,y,h,icon,col,scale){
  const r=px(HR())*(scale||1),ip=r*1.15;
  return `<g data-h="${h}" style="cursor:${h.endsWith('rot')||h==='c-head'?'grab':'pointer'}"><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r*1.35)}" fill="transparent"/><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${col}" stroke="#fff" stroke-width="${px(2.5)}"/><g transform="translate(${f2(x-ip/2)} ${f2(y-ip/2)}) scale(${f2(ip/24)})"><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${IP[icon]}</g></g></g>`;
}
function rulerSVG(){
  const R=S.ins.ruler,Lr=S.dim.rl,rh=S.dim.rh,hr=px(HR()),info=S.rInfo,lk=!!info;
  const strk=lk?(info.onAxis?C_HL:C_OK):'#a86400';
  const fs=Math.max(3.3,px(10));
  let g=`<g transform="translate(${f2(R.x)} ${f2(R.y)}) rotate(${f2(R.a)})">`;
  g+=`<rect x="-7" y="0" width="${Lr+14}" height="${rh}" rx="1.5" fill="rgba(255,222,140,.8)" stroke="${strk}" stroke-width="${px(lk?2.2:1.3)}" ${S.tool==='move'?'data-h="r-body" style="cursor:grab"':''}/>`;
  g+=`<rect x="-7" y="${rh-3}" width="${Lr+14}" height="3" fill="rgba(160,100,0,.12)"/>`;
  g+=`<line x1="-7" y1="0" x2="${Lr+7}" y2="0" stroke="${lk?strk:'#6b4000'}" stroke-width="${px(lk?3:1.6)}"/>`;
  let tk='';for(let i=0;i<=Lr;i++){const hh=i%10===0?5.6:i%5===0?3.9:2.5;tk+=`M${i} 0V${hh}`;}
  g+=`<path d="${tk}" stroke="#4a2e00" stroke-width="${f2(Math.min(.32,px(1)))}" fill="none"/>`;
  for(let i=0;i<=Lr;i+=10)g+=`<text x="${i}" y="${8+fs*.62}" font-size="${f2(fs)}" font-weight="700" fill="#4a2e00" text-anchor="middle" font-family="DM Sans,sans-serif">${i/10}</text>`;
  g+=`<text x="${Lr-1}" y="${rh-2.5}" font-size="${f2(fs*.8)}" fill="#7a5200" text-anchor="end" font-family="DM Sans,sans-serif">cm</text>`;
  /* lectures : points posés sur le bord */
  const g0=rulerG();
  for(const q of snapPoints()){
    if(q.kind!=='point'&&q.kind!=='inter')continue;
    const lx=dot(sub(q,g0.O),g0.u),ly=dot(sub(q,g0.O),g0.n);
    if(Math.abs(ly)<.5&&lx>.4&&lx<=Lr+.3){
      g+=`<path d="M${f2(lx)} 0l${f2(-px(5))} ${f2(-px(8))}h${f2(px(10))}z" fill="${C_AC}"/>`;
      g+=`<text x="${f2(lx)}" y="${f2(-px(13))}" font-size="${f2(px(13))}" font-weight="800" fill="${C_AC}" text-anchor="middle" font-family="DM Sans,sans-serif" ${halo('#fff')}>${q.name&&q.name!=='intersection'?q.name+' : ':''}${fmt(lx)} cm</text>`;
    }
  }
  if(S.rSnapPt){const sx=dot(sub(S.rSnapPt,g0.O),g0.u),sy=dot(sub(S.rSnapPt,g0.O),g0.n);g+=`<circle cx="${f2(sx)}" cy="${f2(sy)}" r="${px(9)}" fill="none" stroke="${C_AC}" stroke-width="${px(2.5)}"/>`;}
  g+=handle(Lr*.5,rh*.6,'r-move','move','#a86400');
  g+=handle(Lr*.18,rh*.6,'r-pen','pen','#475569',.85);
  g+=`<line x1="${Lr+7}" y1="${rh/2}" x2="${f2(Lr+7+hr*1.1)}" y2="${rh/2}" stroke="#a86400" stroke-width="${px(3)}"/>`;
  g+=handle(Lr+7+hr*1.9,rh/2,'r-rot','rot','#a86400');
  return g+'</g>';
}
function sqSVG(){
  const Q=S.ins.sq,L1=S.dim.s1,L2=S.dim.s2,sy=Q.flip?1:-1,hr=px(HR()),info=S.sqInfo;
  const c=Math.hypot(L1,L2),r=(L1+L2-c)/2,k=(r-S.dim.sm)/r,I=V(r,sy*r);
  const outer=[V(0,0),V(L1,0),V(0,sy*L2)],inner=outer.map(P=>add(I,mul(sub(P,I),k)));
  const P2=a=>a.map(p=>f2(p.x)+' '+f2(p.y)).join('L');
  const lk=!!info;
  let g=`<g transform="translate(${f2(Q.x)} ${f2(Q.y)}) rotate(${f2(Q.a)})">`;
  g+=`<path d="M${P2(outer)}ZM${P2(inner)}Z" fill-rule="evenodd" fill="rgba(165,222,245,.62)" stroke="${lk?(info.onAxis?C_HL:C_OK):'#0e7490'}" stroke-width="${px(lk?2:1.3)}" ${S.tool==='move'?'data-h="s-body" style="cursor:grab"':''}/>`;
  let tk='';for(let i=0;i<=L1-14;i++){const hh=i%10===0?4.6:i%5===0?3.2:2;tk+=`M${i} 0V${sy*hh}`;}
  g+=`<path d="${tk}" stroke="#0b4f5f" stroke-width="${f2(Math.min(.3,px(1)))}" fill="none"/>`;
  const fs=Math.max(2.8,px(9));
  for(let i=10;i<=L1-14;i+=10)g+=`<text x="${i}" y="${f2(sy*7.2+fs*.35)}" font-size="${f2(fs)}" font-weight="700" fill="#0b4f5f" text-anchor="middle" font-family="DM Sans,sans-serif">${i/10}</text>`;
  g+=`<path d="M5 0V${sy*5}H0" fill="none" stroke="#0b4f5f" stroke-width="${px(1.6)}"/>`;
  if(lk){
    const legEnd=info.leg===0?V(L1,0):V(0,sy*L2),other=info.leg===0?V(0,sy*L2):V(L1,0);
    g+=`<line x1="0" y1="0" x2="${legEnd.x}" y2="${legEnd.y}" stroke="${info.onAxis?C_HL:C_OK}" stroke-width="${px(4)}" stroke-linecap="round"/>`;
    if(info.Q)g+=`<line x1="0" y1="0" x2="${other.x}" y2="${other.y}" stroke="${C_AC}" stroke-width="${px(4)}" stroke-linecap="round"/>`;
    g+=`<path d="M${f2(px(16))} 0V${f2(sy*px(16))}H0" fill="rgba(43,138,62,.18)" stroke="${C_OK}" stroke-width="${px(2)}"/>`;
  }
  if(S.sqSnapPt)g+=`<circle cx="0" cy="0" r="${px(9)}" fill="none" stroke="${C_AC}" stroke-width="${px(2.5)}"/>`;
  g+=handle(I.x,I.y,'s-move','move','#0e7490');
  g+=handle(L1*.5,-sy*hr*1.7,'s-pen1','pen','#475569',.85);
  g+=handle(-hr*1.7,sy*L2*.5,'s-pen2','pen','#475569',.85);
  const nh=norm(V(L2,sy*L1)),Mh=V(L1/2,sy*L2/2),fp=add(Mh,mul(nh,hr*1.8));
  g+=handle(fp.x,fp.y,'s-flip','flip','#0e7490',.85);
  g+=`<line x1="${L1}" y1="0" x2="${f2(L1+hr*1.1)}" y2="0" stroke="#0e7490" stroke-width="${px(3)}"/>`;
  g+=handle(L1+hr*1.9,0,'s-rot','rot','#0e7490');
  return g+'</g>';
}
function cmpGeom(){const C=S.ins.cmp,c=V(C.cx,C.cy),u=dirA(C.a),P=add(c,mul(u,C.r)),Mi=mid(c,P),Lg=S.dim.cl;const h=Math.sqrt(Math.max(Lg*Lg-(C.r/2)**2,36));const w=V(u.y,-u.x);return{c,u,P,Mi,w,Hn:add(Mi,mul(w,h))};}
function cmpSVG(){
  const C=S.ins.cmp,{c,P,Mi,w,Hn}=cmpGeom();
  let g='';
  const Pp=add(P,mul(norm(sub(Hn,P)),9));
  g+=lineS(c,Hn,'#4b5563',px(6.5))+lineS(c,Hn,'#cbd5e1',px(2.2));
  g+=lineS(Hn,Pp,'#4b5563',px(6.5))+lineS(Hn,Pp,'#cbd5e1',px(2.2));
  g+=lineS(Pp,P,'#eab308',px(6))+lineS(add(P,mul(norm(sub(Pp,P)),2.2)),P,'#3f3f46',px(3));
  g+=`<circle cx="${f2(c.x)}" cy="${f2(c.y)}" r="${px(3)}" fill="#dc2626"/>`;
  const lab=add(Mi,mul(w,-px(16)));
  g+=`<text x="${f2(lab.x)}" y="${f2(lab.y)}" font-size="${px(13)}" font-weight="800" fill="#6d28d9" text-anchor="middle" dominant-baseline="central" font-family="DM Sans,sans-serif" ${halo('#fff')}>${fmt(C.r)} cm</text>`;
  if(S.cSnapPt)g+=`<circle cx="${f2(S.cSnapPt.x)}" cy="${f2(S.cSnapPt.y)}" r="${px(10)}" fill="none" stroke="${C_AC}" stroke-width="${px(2.5)}"/>`;
  g+=handle(c.x,c.y,'c-pointe','move','#dc2626',.8);
  g+=handle(P.x,P.y,'c-pencil','plus','#ca8a04',.8);
  g+=handle(Hn.x,Hn.y,'c-head','rot','#7c3aed',1.05);
  return g;
}
/* Rapporteur : demi-disque gradué en degrés, double graduation (0 → 180 et 180 → 0) */
function proSVG(){
  const P=S.ins.pro,R=S.dim.pr,sy=P.flip?1:-1,hr=px(HR()),info=S.pInfo,lk=!!info,Re=R+3;
  const at=(t,r)=>V(r*Math.cos(t*D),sy*r*Math.sin(t*D));
  const sw=sy>0?1:0;
  let g=`<g transform="translate(${f2(P.x)} ${f2(P.y)}) rotate(${f2(P.a)})">`;
  g+=`<path d="M${Re} 0A${Re} ${Re} 0 0 ${sw} ${-Re} 0Z" fill="rgba(252,207,228,.6)" stroke="${lk?(info.onAxis?C_HL:C_OK):'#be185d'}" stroke-width="${px(lk?2:1.3)}" ${S.tool==='move'?'data-h="p-body" style="cursor:grab"':''}/>`;
  const ri=R*.36;
  g+=`<path d="M${f2(ri)} 0A${f2(ri)} ${f2(ri)} 0 0 ${sw} ${f2(-ri)} 0Z" fill="rgba(255,255,255,.45)" stroke="rgba(190,24,93,.35)" stroke-width="${px(1)}"/>`;
  let tk='';
  for(let t=0;t<=180;t++){const l=t%10===0?6:t%5===0?4.2:2.6;const a=at(t,R-l),b=at(t,R);tk+=`M${f2(a.x)} ${f2(a.y)}L${f2(b.x)} ${f2(b.y)}`;}
  g+=`<path d="${tk}" stroke="#6b0f3a" stroke-width="${f2(Math.min(.28,px(1)))}" fill="none"/>`;
  const fs=Math.max(2.5,px(8.5)),fs2=fs*.82;
  for(let t=0;t<=180;t+=10){
    const a=at(t,R-9.6);g+=`<text x="${f2(a.x)}" y="${f2(a.y)}" font-size="${f2(fs)}" font-weight="800" fill="#6b0f3a" text-anchor="middle" dominant-baseline="central" font-family="DM Sans,sans-serif">${t}</text>`;
    const b=at(t,R-15.8);g+=`<text x="${f2(b.x)}" y="${f2(b.y)}" font-size="${f2(fs2)}" font-weight="600" fill="#9d4b72" text-anchor="middle" dominant-baseline="central" font-family="DM Sans,sans-serif">${180-t}</text>`;
  }
  g+=`<line x1="${-Re}" y1="0" x2="${Re}" y2="0" stroke="${lk?(info.onAxis?C_HL:C_OK):'#6b0f3a'}" stroke-width="${px(lk?3:1.4)}"/>`;
  g+=`<path d="M0 ${f2(-px(7))}V${f2(px(7))}" stroke="#6b0f3a" stroke-width="${px(1.6)}"/><circle cx="0" cy="0" r="${px(4.5)}" fill="none" stroke="#6b0f3a" stroke-width="${px(1.4)}"/>`;
  /* lectures : demi-droites issues du centre passant par un point */
  const gg=proG(),pris=[toS(add(gg.O,mul(gg.u,Re+hr*1.9)))];let lect='';
  for(const q of snapPoints()){
    if(q.kind!=='point'&&q.kind!=='inter')continue;
    const dq=dist(q,gg.O);if(dq<4||dq>R*2.6)continue;
    const t=proAngle(gg,q);if(t<-.5||t>180.5)continue;
    const tt=clamp(t,0,180),a=at(tt,R),b=at(tt,R+px(10));
    g+=`<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${C_AC}" stroke-width="${px(2.4)}"/>`;
    const r1=Math.round(tt);
    const txt=(q.name&&q.name!=='intersection'?q.name+' : ':'')+`${r1}° | ${180-r1}°`,lb=placeLecture(d=>proAt(gg,tt,R+px(d)),txt.length*3.6,pris);
    lect+=`<text x="${f2(lb.x)}" y="${f2(lb.y)}" font-size="${f2(px(12.5))}" font-weight="800" fill="${C_AC}" text-anchor="middle" dominant-baseline="central" font-family="DM Sans,sans-serif" ${halo('#fff')}>${txt}</text>`;
  }
  if(S.pSnapPt)g+=`<circle cx="0" cy="0" r="${px(9)}" fill="none" stroke="${C_AC}" stroke-width="${px(2.5)}"/>`;
  g+=handle(0,sy*R*.55,'p-move','move','#be185d');
  g+=handle(-R*.42,sy*R*.2,'p-flip','flip','#be185d',.8);
  g+=`<line x1="${Re}" y1="0" x2="${f2(Re+hr*1.1)}" y2="0" stroke="#be185d" stroke-width="${px(3)}"/>`;
  g+=handle(Re+hr*1.9,0,'p-rot','rot','#be185d');
  return g+'</g>'+lect;
}
/* une lecture d'angle reste entière et lisible : ni coupée par le bord, ni sous les boutons de zoom, ni sur une autre lecture ou sur la poignée */
function placeLecture(ou,demi,pris){
  const sz=stageSize(),z=$('.zoom'),zw=z?z.offsetWidth+14:0,zh=z?z.offsetHeight+22:0;let p=null;
  for(const d of [24,41,58,75,-30]){
    p=toS(ou(d));p.y=clamp(p.y,12,sz.h-12);p.x=clamp(p.x,demi+5,sz.w-demi-5-(p.y<zh?zw:0));
    if(!pris.some((q,i)=>Math.abs(q.y-p.y)<(i?15:HR()+9)&&Math.abs(q.x-p.x)<demi+(q.demi||HR())+3))break;
  }
  pris.push({x:p.x,y:p.y,demi});return toW(p);
}
function renderInstr(){
  let g='';
  if(S.ins.pro.on)g+=proSVG();
  if(S.ins.ruler.on)g+=rulerSVG();
  if(S.ins.sq.on)g+=sqSVG();
  if(S.ins.cmp.on)g+=cmpSVG();
  L.instr.innerHTML=g;
}
function renderOver(){
  let g='';const A=act;let bub=null;
  const mark=s=>{const r=px(coarse?20:9);return `<circle cx="${f2(s.x)}" cy="${f2(s.y)}" r="${r}" fill="rgba(228,87,46,.12)" stroke="${C_AC}" stroke-width="${px(2)}"/>`+crossP(s,px(5.5),C_AC,px(2.2));};
  if(A&&A.type==='point'&&A.snap){g+=mark(A.snap);bub=A.snap;}
  else if(A&&A.type==='trait'&&A.a){g+=lineS(A.a,A.b,A.lock?C_OK:C_STUD,px(2.6),'opacity=".8"');g+=mark(A.a)+mark(A.b);bub={...A.b,label:(A.b.label?A.b.label+' · ':'')+fmt(dist(A.a,A.b))+' cm'};}
  else if(hover&&!A){g+=`<circle cx="${f2(hover.x)}" cy="${f2(hover.y)}" r="${px(7)}" fill="none" stroke="${C_AC}" stroke-width="${px(1.8)}"/>`;if(hover.kind!=='free')bub=hover;}
  if(A&&(A.type==='c-pencil'||A.type==='c-pointe')){const C=S.ins.cmp;g+=`<circle cx="${f2(C.cx)}" cy="${f2(C.cy)}" r="${f2(C.r)}" fill="none" stroke="#7c3aed" stroke-width="${px(1)}" stroke-dasharray="${px(4)} ${px(4)}" opacity=".6"/>`;}
  if(A&&A.type==='c-head'&&A.mx-A.mn>.3){const C=S.ins.cmp;g+=`<path d="${arcPath({cx:C.cx,cy:C.cy,r:C.r,a0:A.a0+A.mn,sw:Math.min(360,A.mx-A.mn)})}" fill="none" stroke="#7c3aed" stroke-width="${px(1.8)}"/>`;}
  L.over.innerHTML=g;
  const b=$('#bubble');
  if(bub&&bub.label){const s=toS(bub);b.textContent=bub.label;b.classList.remove('hidden');b.style.transform=`translate(${s.x}px,${s.y-(coarse?64:30)}px) translate(-50%,-100%)`;}
  else b.classList.add('hidden');
}

/* ═══════════════ OBJETS ÉLÈVE ═══════════════ */
function pushHist(){S.hist.push(JSON.stringify(S.objs));if(S.hist.length>120)S.hist.shift();S.redo=[];}
function changed(){S.ver++;S.check=null;if(S.ex)noteEdges();updateUI();requestRender(true);saveCur();}
function addPoint(p){if(S.objs.pts.some(q=>dist(q,p)<.3))return;pushHist();S.objs.pts.push(Object.assign({id:uid(),x:p.x,y:p.y},prov(p)));changed();}
function addSeg(a,b,e){pushHist();S.objs.segs.push({id:uid(),a:Object.assign(V(a.x,a.y),prov(a)),b:Object.assign(V(b.x,b.y),prov(b)),e:e?1:0});
  const R=reperes();if([a,b].every(p=>R.some(q=>dist(q,p)<.05)))noteLen(dist(a,b));changed();}
function addLine(a,b){pushHist();S.objs.lines.push({id:uid(),a,b});changed();}
function addArc(A){pushHist();S.objs.arcs.push(Object.assign({id:uid()},S.mes?{n:S.mes.length}:null,A));changed();}
function eraseAt(w){
  const R=snapR();let best=null,bd=R;
  const test=(d,k,i)=>{if(d<bd){bd=d;best={k,i};}};
  S.objs.pts.forEach((p,i)=>test(dist(w,p)*.8,'pts',i));
  S.objs.segs.forEach((s,i)=>test(distSeg(w,s.a,s.b),'segs',i));
  S.objs.lines.forEach((s,i)=>test(distSeg(w,s.a,s.b),'lines',i));
  S.objs.arcs.forEach((A,i)=>{const c=V(A.cx,A.cy),v=sub(w,c),l=len(v);if(l<1e-6)return;const P=add(c,mul(v,A.r/l));if(onArc(A,P))test(Math.abs(l-A.r),'arcs',i);});
  if(best){pushHist();S.objs[best.k].splice(best.i,1);changed();}
}
function undo(){if(!S.hist.length)return;S.redo.push(JSON.stringify(S.objs));S.objs=JSON.parse(S.hist.pop());changed();}
function redo(){if(!S.redo.length)return;S.hist.push(JSON.stringify(S.objs));S.objs=JSON.parse(S.redo.pop());changed();}
function clearAll(){const o=S.objs;if(!o.pts.length&&!o.segs.length&&!o.lines.length&&!o.arcs.length)return;pushHist();S.objs={pts:[],segs:[],lines:[],arcs:[]};S.hint=null;changed();setFb(null);}

/* ═══════════════ ÉVÈNEMENTS CANEVAS ═══════════════ */
let act=null,hover=null,pinch=null;const pointers=new Map();
const drawingLocked=()=>S.solved||S.corr;
function bindCanvas(){
  svg.addEventListener('pointerdown',onDown);
  svg.addEventListener('pointermove',onMove);
  svg.addEventListener('pointerup',onUp);
  svg.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);act=null;pinch=null;requestRender(true);});
  svg.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!act){hover=null;requestRender(false);}});
  svg.addEventListener('wheel',e=>{e.preventDefault();zoomAt(scr(e),e.deltaY>0?.9:1.11);},{passive:false});
  svg.addEventListener('contextmenu',e=>e.preventDefault());
}
function onDown(e){
  if(!S.ex)return;e.preventDefault();
  const p=scr(e);pointers.set(e.pointerId,p);
  try{svg.setPointerCapture(e.pointerId)}catch(_){}
  if(pointers.size===2){act=null;hover=null;const [a,b]=[...pointers.values()];const m=mid(a,b);pinch={d0:dist(a,b)||1,s0:S.view.s,w:toW(m)};requestRender(false);return;}
  if(pointers.size>2||pinch)return;
  if(e.button===1||e.button===2){act={type:'pan',p0:p,tx:S.view.tx,ty:S.view.ty};return;}
  const w=toW(p),h=e.target.closest?e.target.closest('[data-h]'):null;
  if(h){startHandle(h.getAttribute('data-h'),w,p);return;}
  if(drawingLocked()&&S.tool!=='move'){act={type:'pan',p0:p,tx:S.view.tx,ty:S.view.ty};return;}
  switch(S.tool){
    case 'move':act={type:'pan',p0:p,tx:S.view.tx,ty:S.view.ty};break;
    case 'point':act={type:'point',p0:p,snap:snapPt(w)};break;
    case 'trait':{const s=snapPt(w);act={type:'trait',p0:p,a:s,b:s,lock:s.edge||null};break;}
    case 'gomme':act={type:'gomme',p0:p};eraseAt(w);break;
  }
  requestRender(false);
}
function startHandle(name,w,p){
  const I=S.ins;act={type:name,p0:p,moved:false};
  if(name==='r-body'||name==='r-move'){act.type='r-move';act.off=sub(w,V(I.ruler.x,I.ruler.y));}
  else if(name==='r-rot'){
    /* la règle pivote autour du point posé sur son bord (le plus proche du 0), sinon autour du 0 */
    const ep=rulerEdgePts();act.piv=ep.length?ep[0].q:V(I.ruler.x,I.ruler.y);act.pl=ep.length?ep[0].lx:0;act.onPt=!!ep.length;
    act.off=angOf(sub(w,act.piv))-I.ruler.a;}
  else if(name==='s-body'||name==='s-move'){act.type='s-move';act.off=sub(w,V(I.sq.x,I.sq.y));}
  else if(name==='s-rot')act.off=angOf(sub(w,V(I.sq.x,I.sq.y)))-I.sq.a;
  else if(name==='p-body'||name==='p-move'){act.type='p-move';act.off=sub(w,V(I.pro.x,I.pro.y));}
  else if(name==='p-rot')act.off=angOf(sub(w,V(I.pro.x,I.pro.y)))-I.pro.a;
  else if(name==='c-pointe')act.off=sub(w,V(I.cmp.cx,I.cmp.cy));
  else if(name==='c-head'){const c=V(I.cmp.cx,I.cmp.cy);act.prev=angOf(sub(w,c));act.cum=0;act.mn=0;act.mx=0;act.a0=I.cmp.a;}
}
function onMove(e){
  if(!S.ex)return;
  const p=scr(e);if(pointers.has(e.pointerId))pointers.set(e.pointerId,p);
  if(pinch){if(pointers.size>=2){const [a,b]=[...pointers.values()];const m=mid(a,b);const v=S.view,s=clamp(pinch.s0*dist(a,b)/pinch.d0,v.fit*.5,v.fit*8);v.s=s;v.tx=m.x-pinch.w.x*s;v.ty=m.y-pinch.w.y*s;requestRender(true);}return;}
  const w=toW(p);
  if(!act){if(e.pointerType==='mouse'&&(S.tool==='point'||S.tool==='trait')&&!drawingLocked()){hover=snapPt(w);requestRender(false);}return;}
  if(!act.moved&&dist(p,act.p0)>7)act.moved=true;
  const I=S.ins;
  switch(act.type){
    case 'pan':S.view.tx=act.tx+p.x-act.p0.x;S.view.ty=act.ty+p.y-act.p0.y;requestRender(true);return;
    case 'point':act.snap=snapPt(w);break;
    case 'trait':act.b=snapPt(w,act.lock);break;
    case 'gomme':eraseAt(w);break;
    case 'r-move':{
      const raw={x:w.x-act.off.x,y:w.y-act.off.y,a:I.ruler.a};
      const r=pointAvant(raw,lockSnap(raw,[0],'rLock','on'),'rLock');S.rSnapPt=null;
      let pose=r.pose;
      if(!r.info){const q=nearestPt(V(raw.x,raw.y),snapR());if(q){pose={...raw,x:q.x,y:q.y};S.rSnapPt=q;}}
      else if(r.info&&nearestPt(V(pose.x,pose.y),.3))S.rSnapPt=V(pose.x,pose.y);
      if(!r.info&&!S.rSnapPt){
        /* le 0 n'est sur aucun point : le BORD de la règle s'aimante sur le point le plus proche,
           à n'importe quelle graduation (comme quand on pose la règle contre un point) */
        const u=dirA(raw.a),n=V(-u.y,u.x),O=V(raw.x,raw.y),Rr=snapR();let best=null,bd=Rr;
        for(const q of snapPoints()){const lx=dot(sub(q,O),u),ly=dot(sub(q,O),n);if(lx<-.3||lx>S.dim.rl+.3)continue;if(Math.abs(ly)<bd){bd=Math.abs(ly);best={q,ly};}}
        if(best){pose={...raw,x:raw.x+n.x*best.ly,y:raw.y+n.y*best.ly};S.rSnapPt=V(best.q.x,best.q.y);}
      }
      Object.assign(I.ruler,pose);S.rInfo=r.info;break;}
    case 'r-rot':{const P=act.piv;let a=angOf(sub(w,P))-act.off;a=snapAngPivot(a,P,act.pl);
      const u=dirA(a);I.ruler.a=a;I.ruler.x=P.x-u.x*act.pl;I.ruler.y=P.y-u.y*act.pl;
      S.rSnapPt=act.onPt?P:null;S.rInfo=rulerOnLine();S.rLock=S.rInfo?{id:S.rInfo.line.id,leg:0}:null;break;}
    case 's-move':{
      const raw={x:w.x-act.off.x,y:w.y-act.off.y,a:I.sq.a};
      const r=lockSnap(raw,[0,sqOff2()],'sqLock','perp');let pose=r.pose;S.sqSnapPt=null;
      if(!r.info){const q=nearestPt(V(raw.x,raw.y),snapR());if(q){pose={...raw,x:q.x,y:q.y};S.sqSnapPt=q;}}
      Object.assign(I.sq,pose);S.sqInfo=r.info;break;}
    case 's-rot':{const O=V(I.sq.x,I.sq.y);let a=angOf(sub(w,O))-act.off;a=snapAng(a,angleCands(O),[0,sqOff2()],3);I.sq.a=a;S.sqInfo=null;S.sqLock=null;break;}
    case 'p-move':{
      const raw={x:w.x-act.off.x,y:w.y-act.off.y,a:I.pro.a};
      const r=pointAvant(raw,lockSnap(raw,[0],'pLock','on'),'pLock');let pose=r.pose;S.pSnapPt=null;
      if(!r.info){const q=nearestPt(V(raw.x,raw.y),snapR());if(q){pose={...raw,x:q.x,y:q.y};S.pSnapPt=q;}}
      else if(nearestPt(V(pose.x,pose.y),.3))S.pSnapPt=V(pose.x,pose.y);
      Object.assign(I.pro,pose);S.pInfo=r.info;break;}
    case 'p-rot':{const O=V(I.pro.x,I.pro.y);let a=angOf(sub(w,O))-act.off;a=snapAng(a,angleCands(O),[0],3);I.pro.a=a;S.pInfo=null;S.pLock=null;break;}
    case 'c-pointe':{const raw=sub(w,act.off);const q=nearestPt(raw,snapR());const c=q?V(q.x,q.y):raw;I.cmp.cx=c.x;I.cmp.cy=c.y;S.cSnapPt=q?c:null;break;}
    case 'c-pencil':{const c=V(I.cmp.cx,I.cmp.cy);const q=nearestPt(w,snapR(),q=>dist(q,c)>2);let t=q?V(q.x,q.y):w;
      /* sans point proche : l'écartement s'aimante au millimètre */
      const maxR=2*S.dim.cl-12;let r=dist(t,c);if(!q)r=Math.round(r);
      I.cmp.r=clamp(r,3,maxR);I.cmp.a=angOf(sub(t,c));S.cSnapPt=q?t:null;break;}
    case 'c-head':{const c=V(I.cmp.cx,I.cmp.cy),cur=angOf(sub(w,c)),dl=wrap180(cur-act.prev);act.prev=cur;act.cum+=dl;act.mn=Math.min(act.mn,act.cum);act.mx=Math.max(act.mx,act.cum);I.cmp.a=act.a0+act.cum;break;}
  }
  requestRender(false);
}
function onUp(e){
  pointers.delete(e.pointerId);
  if(pinch){if(pointers.size===0)pinch=null;return;}
  if(!act)return;
  const a=act;act=null;const I=S.ins;
  switch(a.type){
    case 'point':if(a.snap)addPoint(a.snap);break;
    case 'trait':if(a.a&&a.b&&dist(a.a,a.b)>Math.max(px(8),.8))addSeg(a.a,a.b,!!a.lock);break;
    case 'r-pen':if(!a.moved){const g=rulerG();addLine(add(g.O,mul(g.u,-4)),add(g.O,mul(g.u,S.dim.rl+4)));}break;
    case 's-pen1':if(!a.moved){const g=sqG();addLine(g.O,add(g.O,mul(g.u,S.dim.s1)));}break;
    case 's-pen2':if(!a.moved){const g=sqG();addLine(g.O,add(g.O,mul(g.v,S.dim.s2)));}break;
    case 's-flip':if(!a.moved){I.sq.flip=!I.sq.flip;S.sqInfo=null;S.sqLock=null;}break;
    case 'p-flip':if(!a.moved){I.pro.flip=!I.pro.flip;}break;
    case 'c-head':if(a.mx-a.mn>2){addArc({cx:I.cmp.cx,cy:I.cmp.cy,r:I.cmp.r,a0:I.cmp.a-a.cum+a.mn,sw:Math.min(360,a.mx-a.mn)});}break;
  }
  if(/^[rs]-/.test(a.type))noteEdges();else if(/^c-p/.test(a.type))noteCompass();
  S.cSnapPt=null;S.rSnapPt=null;S.sqSnapPt=null;S.pSnapPt=null;
  if(e.pointerType!=='mouse')hover=null;
  requestRender(true);
}
function onKey(e){
  if($('#work').classList.contains('hidden'))return;
  const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return;}
  if(e.key==='Escape'){act=null;closeModal();requestRender(false);return;}
  if(e.ctrlKey||e.metaKey||e.altKey||!$('#modal').classList.contains('hidden'))return;
  const k=e.key.toLowerCase(),tools={d:'move',p:'point',t:'trait',g:'gomme'},ins={r:'ruler',e:'sq',c:'cmp',a:'pro'};
  if(tools[k]){S.tool=tools[k];hover=null;updateUI();requestRender(false);}
  else if(ins[k]&&CFG.instruments.includes(ins[k]))toggleInstr(ins[k]);
}

/* ═══════════════ VALIDATION ═══════════════ */
const TOL=1.6,NEAR=5;
/* arrondis au millimètre qui s'additionnent : une construction juste peut tomber un peu plus loin ; tolE est alors élargi (voir evaluate) */
let tolE=TOL;
function covered(A,B,tol){
  const AB=sub(B,A),Ll=len(AB);if(Ll<1e-6)return true;const d=mul(AB,1/Ll),iv=[];
  for(const s of S.objs.segs){
    if(Math.abs(crs(d,sub(s.a,A)))>tol||Math.abs(crs(d,sub(s.b,A)))>tol)continue;
    let t1=dot(sub(s.a,A),d),t2=dot(sub(s.b,A),d);if(t1>t2)[t1,t2]=[t2,t1];iv.push([t1,t2]);
  }
  iv.sort((a,b)=>a[0]-b[0]);let reach=0,started=false;
  for(const [a,b] of iv){if(!started){if(a>tol)break;started=true;reach=b;continue;}if(a<=reach+tol)reach=Math.max(reach,b);}
  return started&&reach>=Ll-tol;
}
/* un cercle est tracé si des arcs de même centre et même rayon couvrent au moins 340° */
function circleCovered(c){
  const iv=[];let nearArc=null;
  for(const A of S.objs.arcs){
    const dc=dist(V(A.cx,A.cy),V(c.cx,c.cy)),dr=Math.abs(A.r-c.r);
    if(dc<=tolE&&dr<=tolE){let a=((A.a0%360)+360)%360;const b=a+Math.min(360,A.sw);iv.push([a,b]);if(b>360)iv.push([0,b-360]);}
    else if(dc<=NEAR&&dr<=NEAR)nearArc=A;
  }
  iv.sort((a,b)=>a[0]-b[0]);let tot=0,cs=-1,ce=-1;
  for(const [a,b] of iv){if(a>ce){if(ce>cs)tot+=ce-cs;cs=a;ce=b;}else ce=Math.max(ce,b);}
  if(ce>cs)tot+=ce-cs;
  return{ok:tot>=340,part:tot>20&&tot<340,near:!!nearArc&&!iv.length};
}
/* une droite est tracée si un trait (ou un trait de construction) est porté par elle sur au moins minLen */
function lineCovered(l){
  const d=norm(l.d);let best=0,near=false;
  for(const s of S.objs.segs.concat(S.objs.lines)){
    const e1=Math.abs(crs(d,sub(s.a,l.p))),e2=Math.abs(crs(d,sub(s.b,l.p)));
    const Lg=dist(s.a,s.b);
    if(e1<=tolE&&e2<=tolE){
      if(l.through){const t0=dot(sub(l.through,l.p),d),t1=dot(sub(s.a,l.p),d),t2=dot(sub(s.b,l.p),d);if(t0<Math.min(t1,t2)-tolE||t0>Math.max(t1,t2)+tolE)continue;}
      best=Math.max(best,Lg);
    } else if(e1<=NEAR*1.6&&e2<=NEAR*1.6&&Lg>10)near=true;
  }
  return{ok:best>=(l.minLen||25),short:best>0&&best<(l.minLen||25),near};
}
function evalVariant(v){
  const pool=[...S.objs.pts];S.objs.segs.forEach(s=>pool.push(s.a,s.b));
  const found=new Set(),near=[],missing=[];
  v.T.forEach((q,i)=>{let bd=1e9,bp=null;pool.forEach(p=>{const d=dist(p,q);if(d<bd){bd=d;bp=p;}});if(bd<=tolE)found.add(i);else if(bd<=NEAR)near.push({i,p:bp});else missing.push(i);});
  const missEdges=[];v.req.forEach((s,k)=>{if(!covered(s.a,s.b,tolE))missEdges.push(k);});
  const circ=v.circ.map(circleCovered),lns=v.lines.map(lineCovered);
  const missCirc=[];circ.forEach((c,k)=>{if(!c.ok)missCirc.push(k);});
  const missLines=[];lns.forEach((c,k)=>{if(!c.ok)missLines.push(k);});
  const ok=found.size===v.T.length&&!missEdges.length&&!missCirc.length&&!missLines.length;
  const score=found.size*3+(v.req.length-missEdges.length)*2+(v.circ.length-missCirc.length)*3+(v.lines.length-missLines.length)*3+near.length;
  return{found,near,missing,missEdges,missCirc,missLines,circ,lns,ok,score};
}
function evaluate(){
  tolE=TOL;
  let best=null,bi=0;
  S.ex.variants.forEach((v,i)=>{const r=evalVariant(v);if(!best||(r.ok&&!best.ok)||(r.ok===best.ok&&r.score>best.score)){best=r;bi=i;}});
  S.vi=bi;
  if(best.near.length&&S.ex.ang==null&&S.ex.al==null){
    const v=S.ex.variants[bi],K=construire();
    if(best.near.every(({i,p})=>dist(p,v.T[i])<=2.6&&K.pi.some(P=>!P.donne&&P.fort&&dist(P,p)<.4))){tolE=2.6;best=evalVariant(v);best.large=true;}
  }
  return best;
}
/* ═══════════════ LA MÉTHODE : D'OÙ VIENT CHAQUE TRACÉ ? ═══════════════
   La figure finale ne suffit pas : chaque point demandé doit venir d'une construction. On ne compare pas à UNE méthode :
   on regarde quels tracés sont « construits », puis si deux d'entre eux (ou un tracé et une mesure) fixent le point.
   - Un trait est construit s'il passe par deux points connus, ou si un instrument l'a tracé perpendiculaire ou parallèle
     à un trait connu, en passant par un point connu, ou s'il suit un angle marqué au rapporteur.
   - Un arc est construit si sa pointe est sur un point connu. Pour fixer un point demandé, son écartement doit aussi venir
     d'une longueur donnée ou mesurée.
   - Un point est construit s'il est à l'intersection de deux tracés construits, ou à une graduation, le long d'un tracé construit.
   Les instruments s'aimantent exactement : un tracé fait à l'œil se reconnaît donc à son écart. Dans le doute, on accepte :
   un ancien dessin, enregistré avant ce contrôle, n'a pas ces renseignements et n'est jamais refusé pour cela. */
const EPS=.35,ANG=.0032; /* mm ; sinus d'environ 0,18° */
/* ce que l'élève a mesuré avec un instrument (longueurs en mm) ; null : ancien dessin, on ne sait pas */
function noteLen(l){if(S.mes&&l>2&&!S.mes.some(x=>Math.abs(x-l)<.15))S.mes.push(f2(l));}
/* les points sur lesquels on peut prendre une mesure : pas ceux que l'élève a posés à l'œil */
function reperes(){
  const oeil=[];const v=p=>{if(p.k==='free'||p.k==='on')oeil.push(p);};
  S.objs.pts.forEach(v);S.objs.segs.forEach(s=>{v(s.a);v(s.b);});
  return snapPoints().filter(q=>!oeil.some(p=>dist(p,q)<.05));
}
function noteEdges(){
  const I=S.ins,ed=[];
  if(I.ruler.on){const g=rulerG();ed.push([g.O,g.u,S.dim.rl]);}
  if(I.sq.on){const g=sqG();ed.push([g.O,g.u,S.dim.s1]);}
  for(const [O,u,Lg] of ed){
    const ts=[];for(const q of reperes())if(Math.abs(crs(u,sub(q,O)))<.6)ts.push(dot(sub(q,O),u));
    for(const Ln of lines()){const d=sub(Ln.b,Ln.a),den=crs(u,d);if(Math.abs(den)<1e-6)continue;const t=crs(sub(Ln.a,O),d)/den,P=add(O,mul(u,t));if(Ln.inf||distSeg(P,Ln.a,Ln.b)<.6)ts.push(t);}
    const on=ts.filter(t=>t>-1&&t<Lg+1);
    on.forEach((a,i)=>on.slice(i+1).forEach(b=>noteLen(Math.abs(a-b))));
  }
}
function noteCompass(){const C=S.ins.cmp,c=V(C.cx,C.cy),P=add(c,mul(dirA(C.a),C.r));const R=reperes();if([c,P].every(X=>R.some(q=>dist(q,X)<.4)))noteLen(C.r);}
/* les bords d'instruments qui passent par un point au moment où on le pose, et le rapporteur s'il est dessus */
function prov(s){
  const o={k:s.kind||'free'},v=[];
  if(S.mes)o.n=S.mes.length; /* nombre de mesures déjà faites : une graduation prise au hasard ne se justifie pas elle-même */
  if(S.ins.ruler.on){const g=rulerG(),t=dot(sub(s,g.O),g.u);if(Math.abs(crs(g.u,sub(s,g.O)))<.4&&t>-1&&t<S.dim.rl+1)v.push([g.O.x,g.O.y,g.u.x,g.u.y,1]);}
  if(S.ins.sq.on){const g=sqG();
    for(const [d,Lg,gr] of [[g.u,S.dim.s1,1],[g.v,S.dim.s2,0]]){const t=dot(sub(s,g.O),d);if(Math.abs(crs(d,sub(s,g.O)))<.4&&t>-1&&t<Lg+1)v.push([g.O.x,g.O.y,d.x,d.y,gr]);}}
  if(v.length)o.v=v.map(a=>a.map((n,i)=>i<2?f2(n):Math.round(n*1e6)/1e6));
  if(S.ins.pro.on){const g=proG();if(Math.abs(dist(s,g.O)-S.dim.pr)<.4)o.pro=[f2(g.O.x),f2(g.O.y),S.ins.pro.a];}
  return o;
}
/* toutes les données exactes que la consigne fournit (longueurs en mm) */
const donnees=ex=>[ex.a,ex.b,ex.c,ex.bc].filter(x=>typeof x==='number');
function construire(){
  const ex=S.ex,gs=givenSnap(),mode=CFG.mesure?CFG.mesure(ex):'toutes';
  const pi=[],li=[],ar=[],kF=Math.abs(ex.k||1),dat=donnees(ex);
  const near=(P,e)=>pi.find(q=>dist(q,P)<(e||EPS));
  const addP=(P,o)=>{const q=near(P,.12);if(q){if(o.fort&&!q.fort){q.fort=true;return true;}if(o.angle&&!q.angle){q.angle=true;return true;}return false;}if(pi.length>700)return false;pi.push(Object.assign({x:P.x,y:P.y},o));return true;};
  ex.G.pts.forEach(p=>addP(p,{donne:1,fort:true,nom:p.label}));(gs.pts||[]).forEach(p=>addP(p,{donne:1,fort:true,nom:p.label}));
  ex.G.circles.forEach(c=>addP(V(c.cx,c.cy),{donne:1,fort:true,nom:c.center}));
  const nDon=pi.length;
  const addL=(p,d,o)=>{li.push(Object.assign({p,d:norm(d),new:true},o));};
  (gs.lines||[]).forEach(l=>addL(l.a,sub(l.b,l.a),{donne:1}));
  ex.G.edges.forEach(([i,j])=>addL(ex.G.pts[i],sub(ex.G.pts[j],ex.G.pts[i]),{donne:1}));
  ex.G.circles.forEach(c=>ar.push({cx:c.cx,cy:c.cy,r:c.r,a0:0,sw:360,mes:true,new:true,donne:1}));
  /* candidats de l'élève */
  const ends=[];S.objs.pts.forEach(p=>ends.push(p));S.objs.segs.forEach(s=>ends.push(s.a,s.b));
  const cand=[];
  S.objs.lines.forEach(s=>cand.push({p:s.a,d:norm(sub(s.b,s.a)),inst:true,src:s,a:s.a,b:s.b}));
  S.objs.segs.forEach(s=>{if(dist(s.a,s.b)>.5)cand.push({p:s.a,d:norm(sub(s.b,s.a)),inst:!s.a.k||!!s.e||s.b.k==='edge'&&s.a.k==='edge',src:s,a:s.a,b:s.b});});
  ends.forEach(P=>(P.v||[]).forEach(v=>{const p=V(v[0],v[1]),d=norm(V(v[2],v[3]));
    if(!cand.some(c=>c.virt&&dist(c.p,p)<.05&&Math.abs(crs(c.d,d))<1e-4))cand.push({p,d,inst:true,virt:true});}));
  const onL=(l,P,e)=>Math.abs(crs(l.d,sub(P,l.p)))<(e||EPS);
  const okLen=(r,moities,n)=>{
    if(!S.mes)return true;
    const mes=n==null?S.mes:S.mes.slice(0,n);
    if(moities)return mes.concat(dat).some(m=>Math.abs(r-m/2)<1.1);
    if(dat.some(m=>Math.abs(r-m)<1.6))return true; /* un millimètre d'écart est une imprécision, pas un hasard */
    if(mes.some(m=>[1,kF,2,.5].some(f=>Math.abs(r-m*f)<1.6)))return true;
    return false;
  };
  /* l'écartement est pris sur la figure : entre deux points sûrs, ou de la pointe à un point sûr */
  const exact=(r,c)=>{const F=pi.filter(q=>q.fort).slice(0,60);return F.some((p,i)=>Math.abs(dist(p,c)-r)<.06||F.some((q,j)=>j>i&&Math.abs(dist(p,q)-r)<.06));};
  const croise=(A,B)=>{
    let r=[];const la='d' in A,lb='d' in B;
    const LL=l=>({a:sub(l.p,mul(l.d,900)),b:add(l.p,mul(l.d,900))});
    if(la&&lb){const den=crs(A.d,B.d);if(Math.abs(den)<.03)return;r=[add(A.p,mul(A.d,crs(sub(B.p,A.p),B.d)/den))];}
    else if(la)r=lineCirc(LL(A),B);else if(lb)r=lineCirc(LL(B),A);else r=circCirc(A,B);
    /* deux arcs de même écartement, même choisi au hasard, donnent un point sûr de la médiatrice */
    const fort=(la||A.mes)&&(lb||B.mes)||!la&&!lb&&Math.abs(A.r-B.r)<.2;
    r.forEach(P=>{if(inBoard(P,ex.board.w,ex.board.h,-60))addP(P,{fort,par:[A,B]});});
  };
  let bouge=true;
  for(let t=0;t<14&&bouge;t++){
    bouge=false;
    /* intersections nouvelles */
    const all=li.concat(ar);
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(all[i].new||all[j].new)croise(all[i],all[j]);
    all.forEach(o=>o.new=false);
    /* marques du rapporteur */
    ends.forEach(P=>{if(!P.pro||P.proOk)return;const C=near(V(P.pro[0],P.pro[1]));if(!C)return;const b=dirA(P.pro[2]);
      const base=pi.some(q=>dist(q,C)>4&&Math.abs(crs(b,norm(sub(q,C))))<ANG)||li.some(l=>onL(l,C)&&Math.abs(crs(l.d,b))<ANG);
      if(base){P.proOk=true;P.angle=true;addP(P,{fort:false,angle:true});addL(C,sub(P,C),{angle:C,virt:true});bouge=true;}});
    /* traits */
    cand.forEach(c=>{
      if(c.ok)return;
      const on=pi.filter(q=>(q.fort||q.angle)&&onL(c,q));
      /* sous l'instrument, deux points sûrs ; pour un trait tiré à main levée d'un point à l'autre, ses deux bouts */
      const dessous=q=>{if(c.virt)return true;const t=dot(sub(q,c.a),c.d),l=dot(sub(c.b,c.a),c.d);return t>-6&&t<l+6;};
      let ok=c.inst?on.some((q,i)=>dessous(q)&&on.some((r,j)=>j>i&&dist(q,r)>5&&dessous(r))):[c.a,c.b].every(e=>on.some(q=>dist(q,e)<EPS));
      /* un instrument posé à un millimètre près sur un point de l'énoncé et un autre point sûr : c'est une pose honnête, on l'accepte */
      if(!ok&&c.inst){const pr=pi.filter(q=>(q.donne||q.fort)&&onL(c,q,1.3));ok=pr.some(q=>q.donne&&pr.some(r=>dist(q,r)>12));}
      if(!ok&&c.inst){
        if(!c.dir){
          const lie=d=>Math.abs(crs(d,c.d))<ANG||Math.abs(dot(d,c.d))<ANG;
          c.dir=li.some(l=>lie(l.d))||cand.some(o=>o!==c&&o.dir&&!o.ok&&lie(o.d))||on.some(P=>pi.some(q=>(q.donne||q.fort)&&dist(q,P)>5&&lie(norm(sub(q,P)))));
          if(c.dir)bouge=true;
        }
        ok=c.dir&&(on.length>0||pi.some(q=>(q.donne||q.fort)&&onL(c,q,1.2)));
      }
      if(ok){c.ok=true;li.push(Object.assign(c,{new:true}));bouge=true;}
    });
    /* arcs */
    S.objs.arcs.forEach(A=>{
      let R=ar.find(x=>x.src===A);if(R&&R.mes)return;
      const c=V(A.cx,A.cy);
      if(!R){
        const C=near(c);
        /* pointe sur un point quelconque d'une droite donnée (l'axe), crayon sur un point connu : valable aussi */
        const surD=!C&&li.some(l=>l.donne&&onL(l,c,.06))&&pi.some(q=>Math.abs(dist(q,c)-A.r)<.06);
        if(!C&&!surD)return;
        R={cx:A.cx,cy:A.cy,r:A.r,a0:A.a0,sw:A.sw,src:A,C,new:true,mes:false};if(surD)R.mes=true;ar.push(R);bouge=true;
      }
      if(!R.mes&&(exact(A.r,c)||okLen(A.r,false,A.n))){R.mes=true;R.new=true;bouge=true;}
    });
    /* points posés à une graduation, le long d'un tracé construit */
    if(mode!=='aucune')ends.forEach(P=>{
      if(P.mesOk)return;
      const vs=(P.v||[]).filter(v=>v[4]);if(P.k&&!vs.length)return;
      const ls=P.k?li.filter(l=>onL(l,P)&&vs.some(v=>Math.abs(crs(l.d,V(v[2],v[3])))<ANG)):li.filter(l=>onL(l,P));
      if(ls.some(l=>!P.k||pi.some(Z=>dist(Z,P)>1.5&&onL(l,Z)&&okLen(dist(Z,P),mode==='moities',P.n)))){P.mesOk=true;if(addP(P,{fort:true,mes:true}))bouge=true;}
    });
  }
  ends.forEach(P=>{delete P.mesOk;delete P.proOk;delete P.angle;});
  return{pi,li:li.concat(cand.filter(c=>!c.ok).map(c=>Object.assign(c,{non:true}))),ar,ends,nDon};
}
/* Le bilan : quels points et quelles droites demandés sont construits, ce qui est déjà reconnu, et ce qui manque */
function bilanMethode(v){
  const K=construire(),ex=S.ex,okL=K.li.filter(l=>!l.non),nonL=K.li.filter(l=>l.non&&!l.virt);
  const colle=(l,w,e,a)=>Math.abs(crs(l.d,w.d))<(a||ANG*3)&&Math.abs(crs(w.d,sub(l.p,w.p)))<(e||.6);
  const att=v.T.map((q,i)=>Object.assign({lignes:[],dist:''},CFG.attendu?CFG.attendu(ex,q,i,v):{}));
  const lgn=v.lines.map((l,i)=>Object.assign({nom:l.name,outil:''},CFG.attenduLigne?CFG.attenduLigne(ex,l,i):{},{p:l.p,d:norm(l.d)}));
  const manque=[],points=[],vus=new Map();
  const vu=(fam,pt)=>{if(!vus.has(fam))vus.set(fam,new Set());if(pt)vus.get(fam).add(pt);};
  const estReq=c=>c.src&&v.req.some(s=>distSeg(c.a,s.a,s.b)<NEAR&&distSeg(c.b,s.a,s.b)<NEAR);
  const aLoeil=W=>nonL.find(c=>!estReq(c)&&dist(c.a,c.b)>8&&Math.abs(crs(c.d,norm(W.d)))<.16&&Math.abs(crs(norm(W.d),sub(mid(c.a,c.b),W.p)))<5);
  const M1=s=>s.charAt(0).toUpperCase()+s.slice(1);
  att.forEach(A=>A.lignes.forEach(W=>{if(okL.some(l=>!l.donne&&!l.virt&&colle(l,{p:W.p,d:norm(W.d)})))vu(W.fam,W.pt);}));
  lgn.forEach(W=>{if(okL.some(l=>!l.donne&&!l.virt&&colle(l,W)))vu(M1(W.nom));});
  K.ar.forEach(a=>{if(a.donne||!a.mes&&!/^(med|circ)$/.test(ex.kind||''))return;const C=a.C&&K.pi.slice(0,K.nDon).find(q=>dist(q,a.C)<EPS);if(C&&C.nom)vu('Arc de centre',C.nom);else vu('Arc de cercle au compas');});
  K.ends.forEach(P=>{if(P.pro){const C=K.pi.slice(0,K.nDon).find(q=>dist(q,V(P.pro[0],P.pro[1]))<EPS);if(C&&C.nom&&okL.some(l=>l.angle&&dist(l.angle,C)<.5))vu('Angle mesuré au rapporteur en',C.nom);}});
  v.T.forEach((q,i)=>{
    const cs=K.ends.filter(P=>dist(P,q)<=tolE);if(!cs.length)return;
    if(K.pi.some(P=>!P.donne&&P.fort&&dist(P,q)<=tolE&&cs.some(c=>dist(c,P)<=1.7))){points.push(q.label);return;}
    const A=att[i],nom=q.label||'Le point',par=okL.filter(l=>Math.abs(crs(l.d,sub(q,l.p)))<1.2&&!(l.donne&&!A.surDonne));
    const oeil=A.lignes.find(W=>!okL.some(l=>colle(l,{p:W.p,d:norm(W.d)}))&&aLoeil(W));
    const arcs=K.ar.filter(a=>!a.donne&&Math.abs(dist(V(a.cx,a.cy),q)-a.r)<tolE),bons=arcs.filter(a=>a.mes),
      perdu=S.objs.arcs.find(a=>Math.abs(dist(V(a.cx,a.cy),q)-a.r)<tolE&&!K.ar.some(x=>x.src===a));
    const W0=A.lignes.find(W=>!okL.some(l=>colle(l,{p:W.p,d:norm(W.d)})));
    const croisees=par.some((l,i)=>par.some((n,j)=>j>i&&Math.abs(crs(l.d,n.d))>.12));
    let m='';
    if(oeil)m=`${M1(oeil.nom)} est tracée à l’œil : ${oeil.outil}.`;
    else if(perdu&&!bons.length)m='La pointe de ton compas n’est pas posée exactement sur un point : elle doit s’aimanter dessus.';
    else if(croisees||par.length&&bons.length)m=`${nom} doit être posé exactement au croisement de tes tracés : l’outil Point s’aimante sur l’intersection.`;
    else if(par.length&&A.lignes.length>1)m=`${nom} est bien sur un tracé construit, mais une seule droite ne suffit pas : il manque ${W0?W0.nom:'un deuxième tracé'}.`;
    else if(par.length&&arcs.length)m=`L’écartement de ton compas est pris au hasard : mesure d’abord ${A.dist||'la longueur dont tu as besoin'}.`;
    else if(par.length)m=`${nom} est sur ${par[0].donne?'la bonne droite':'une droite bien construite'}, mais tu l’as placé à l’œil le long du trait. ${A.dist?`Il reste à prendre ${A.dist} avec la règle ou le compas.`:'Il manque un deuxième tracé pour le fixer.'}`;
    else if(bons.length&&arcs.length>bons.length)m=`Un arc est juste, mais l’écartement de l’autre est pris au hasard : mesure-le d’abord sur la figure ou à la règle.`;
    else if(bons.length)m=`Un arc est juste, mais il ne suffit pas pour fixer ${nom} : il manque un deuxième tracé.`;
    else if(arcs.length)m=`L’écartement de ton compas est pris au hasard : mesure d’abord ${A.dist||'la longueur dont tu as besoin'}.`;
    else m=`${nom} est placé à l’œil : aucun tracé fait avec un instrument n’y mène.${A.oeil?' '+A.oeil:W0?` On ne voit pas ${W0.nom}, par exemple.`:''}`;
    manque.push({i,nom,m,type:'pt'});
  });
  lgn.forEach((W,i)=>{
    if(!lineCovered(v.lines[i]).ok)return;
    if(okL.some(l=>!l.donne&&!l.virt&&colle(l,W,tolE,.06)))return;
    manque.push({i,nom:W.nom,type:'line',m:W.oeil||`${M1(W.nom)} est tracée à l’œil. ${W.outil}`});
  });
  return{ok:!manque.length,manque,points,vus};
}
/* La liste « Étapes reconnues », tenue à jour pendant le travail ; un point demandé n'y entre qu'après « Valider » */
let etVer=-1,etCk=null;
function majEtapes(){
  const box=$('#cEt');if(!box)return;
  if(isFree()||!S.ex){box.innerHTML='';box.classList.add('hidden');return;}
  if(etVer===S.ver&&etCk===S.check&&box.innerHTML)return;
  etVer=S.ver;etCk=S.check;box.classList.remove('hidden');
  evaluate();const B=bilanMethode(VAR()),l=[...B.vus].map(([f,s])=>s.size?`${f} ${/ et$/.test(f)&&s.size>1?[...s].join(', '):joinFr([...s])}`:f);
  if((S.check||S.solved)&&B.points.length)l.push(`${B.points.length>1?'Points construits':'Point construit'} : ${joinFr(B.points)}`);
  box.innerHTML=l.length?`<b>Étapes reconnues</b>${l.map(x=>`<span class="et">${x}</span>`).join('')}`:'<b class="vide">Margot regarde aussi ta méthode : construis avec tes instruments, pas à l’œil.</b>';
}

const joinFr=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
function validate(){
  if(isFree()){if(CFG.image){S.showSym=!S.showSym;updateUI();requestRender(true);}return;}
  if(S.solved&&inQuest()){location.href=`${QUETE}#c${QM.ch}`;return;}
  if(S.solved||S.corr){newExercise();return;}
  S.attempts++;const r=evaluate();S.check=r;S.hint=null;const v=VAR(),B=bilanMethode(v);
  r.oeil=new Set(B.manque.filter(m=>m.type==='pt').map(m=>m.i));
  if(r.ok&&B.ok){
    S.solved=true;
    const stars=S.hintsUsed===0&&S.attempts===1?3:(S.hintsUsed<=1&&S.attempts<=2?2:1);
    const pr=loadProg(),k='n'+S.ex.level;pr[k]=pr[k]||{best:0,done:0};pr[k].best=Math.max(pr[k].best,stars);pr[k].done++;saveProg(pr);
    const msg=pick(['Bravo !','Parfait !','Excellent travail !','Superbe construction !']);
    let txt=CFG.successMsg?CFG.successMsg(S.ex,v):'Ta construction est juste.';
    const xp=crediterXP();if(xp)txt+=` <b>+${xp} XP</b>`;
    setFb('ok',msg,txt,stars);
    if(inQuest()){questDone(stars);
      $('#fb [role=status] p').insertAdjacentHTML('beforeend',' <b>Mission accomplie !</b> La suite t’attend dans la quête.');}
    confetti();
  } else if(r.ok){
    const p=B.manque[0],pareil=B.manque.slice(1).filter(x=>x.type===p.type).map(x=>x.nom);
    setFb('bad','Figure juste, méthode à revoir',`${p.m}${pareil.length?` Même remarque pour ${joinFr(pareil)}.`:''}`);
  } else {
    const parts=[];
    const good=[...r.found].map(i=>v.T[i].label).filter(Boolean);
    const nmPt=i=>v.T[i].label||'le point';
    if(r.missing.length){const nm=r.missing.map(nmPt);parts.push(nm.length===1?`Le point ${nm[0]} n’est pas encore au bon endroit (ou pas encore placé).`:`Les points ${joinFr(nm)} ne sont pas encore au bon endroit.`);}
    if(r.near.length){const nm=r.near.map(n=>nmPt(n.i));parts.push(`Tu es tout près pour ${joinFr(nm)} : vérifie ta mesure !`);}
    const allPts=!r.missing.length&&!r.near.length;
    if(allPts&&r.missEdges.length){const nm=r.missEdges.map(k=>v.req[k].name);parts.push(`${v.T.length?'Tous les points sont bons ! ':''}Il reste à tracer ${nm.length===1?'le segment':'les segments'} ${joinFr(nm)}.`);}
    else if(r.missEdges.length&&good.length)parts.push(`Pense aussi à relier les points avec des segments.`);
    r.missCirc.forEach(k=>{const c=v.circ[k],s=r.circ[k];parts.push(s.part?`Le cercle ${c.name} n’est pas complet : fais un tour entier avec le compas.`:s.near?`Ton cercle est presque juste : vérifie son centre et son rayon.`:`Il reste à tracer le cercle ${c.name}.`);});
    r.missLines.forEach(k=>{const l=v.lines[k],s=r.lns[k];parts.push(s.short?`${l.name} est bien placée mais trace-la plus longue.`:s.near?`${l.name} est presque juste : vérifie ta construction.`:`Il reste à tracer ${l.name}.`);});
    if(good.length&&(r.missing.length||r.near.length))parts.unshift(`${joinFr(good)} ${good.length>1?'sont bien placés':'est bien placé'} ✓`);
    if(!parts.length)parts.push('Ta construction n’est pas encore complète.');
    setFb('bad','Pas encore…',parts.join(' '));
  }
  updateUI();requestRender(true);saveCur();
}
/* ── Indices ── */
function hintContent(h,draw){
  const ex=S.ex,v=VAR(),H=helpers();let res={g:'',title:'Indice',msg:''};
  if(h.kind==='pt'&&CFG.pointHint)return CFG.pointHint(ex,v,h.i,h.step,H)||res;
  if(h.kind==='seg'){
    const s=v.req[h.i];res.g=H.pulseAt(s.a)+H.pulseAt(s.b)+(h.step>=2?H.dashed(s.a,s.b,C_AC,px(2.4)):'');
    res.msg=h.step<2?`Tes points sont bien placés. Quels points faut-il relier ? Regarde la figure de départ.`:`Il faut tracer le segment ${s.name} : relie ces deux points avec l’outil « Trait ».`;
    return res;
  }
  if(h.kind==='circ'){
    if(CFG.circHint){const r=CFG.circHint(ex,v,h.i,h.step,H);if(r)return r;}
    const c=v.circ[h.i];res.g=H.pulseAt(V(c.cx,c.cy))+(h.step>=2?H.arcD({cx:c.cx,cy:c.cy,r:c.r,a0:0,sw:360}):'');
    res.msg=h.step<2?`Place la pointe du compas au centre du cercle ${c.name}.`:`Règle l’écartement du compas sur ${fmt(c.r)} cm (le rayon), puis fais un tour complet.`;
    return res;
  }
  if(h.kind==='line'){
    if(CFG.lineHint){const r=CFG.lineHint(ex,v,h.i,h.step,H);if(r)return r;}
    const l=v.lines[h.i];const [a,b]=clipLine(l.p,l.d);res.g=h.step>=2?H.dashed(a,b):'';
    res.msg=`Trace ${l.name}.`;return res;
  }
  return res;
}
function hint(){
  if(S.solved||S.corr||isFree())return;
  const r=evaluate(),v=VAR();let tgt=null;
  const order=CFG.hintOrder||['pt','seg','circ','line'];
  for(const k of order){
    if(k==='pt'){const i=v.T.findIndex((q,i)=>!r.found.has(i));if(i>=0){tgt={kind:'pt',i};break;}}
    if(k==='seg'&&r.missEdges.length){tgt={kind:'seg',i:r.missEdges[0]};break;}
    if(k==='circ'&&r.missCirc.length){tgt={kind:'circ',i:r.missCirc[0]};break;}
    if(k==='line'&&r.missLines.length){tgt={kind:'line',i:r.missLines[0]};break;}
  }
  if(!tgt){const p=bilanMethode(v).manque[0];if(p)tgt={kind:p.type,i:p.i};}
  if(!tgt){setFb('hint','Tout semble prêt','Appuie sur « Valider » pour vérifier ta construction.');return;}
  const same=S.hint&&S.hint.kind===tgt.kind&&S.hint.i===tgt.i;
  const maxStep=tgt.kind==='pt'?(CFG.hintSteps||3):2;
  S.hint=same?{...S.hint,step:Math.min(maxStep,S.hint.step+1)}:{...tgt,step:1};
  S.hintsUsed++;
  const c=hintContent(S.hint);
  setFb('hint',c.title||'Indice',c.msg);updateUI();requestRender(true);saveCur();
}
function showCorrection(){
  if(S.corr||S.solved||isFree())return;
  evaluate();
  S.corr=true;S.corrT=performance.now();S.hint=null;S.check=null;
  setFb('hint','Correction',CFG.corrText?CFG.corrText(S.ex,VAR()):'Regarde la construction pas à pas.');
  updateUI();requestRender(true);
  const total=corrDuration()*1000;
  const tick=()=>{if(!S.corr)return;requestRender(false);if(performance.now()-S.corrT<total)requestAnimationFrame(tick);};tick();
}
function setFb(type,title,msg,stars){
  const fb=$('#fb');
  if(!type){fb.className='fb hidden';fb.innerHTML='';return;}
  fb.className='fb '+type;
  fb.innerHTML=`<div class="av" aria-hidden="true">${MG}</div><div role="status"><b>${title}</b><p>${msg}</p>${stars?`<div class="st" aria-label="${stars} étoile${stars>1?'s':''} sur 3">${'<i>★</i>'.repeat(stars)}${'★'.repeat(3-stars)}</div>`:''}</div><button class="x" aria-label="Fermer">✕</button>`;
  fb.querySelector('.x').onclick=()=>setFb(null);
  vivante(fb.querySelector('.av img'),{ok:'contente',bad:'encourage',hint:'pensive'}[type]);
  fb.style.animation='none';void fb.offsetWidth;fb.style.animation='';
  if(!matchMedia('(max-width:900px),(max-height:500px)').matches)fb.scrollIntoView({block:'nearest'});
}
function confetti(){
  const box=$('#confetti'),cols=['#e4572e','#2563eb','#2b8a3e','#f2a91e','#7c3aed','#ec4899'];
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(let i=0;i<46;i++){const c=document.createElement('i');c.style.left=rnd(5,95)+'%';c.style.background=pick(cols);c.style.setProperty('--dx',rnd(-120,120)+'px');c.style.setProperty('--r',rnd(-540,540)+'deg');c.style.animationDelay=rnd(0,.35)+'s';box.appendChild(c);setTimeout(()=>c.remove(),2300);}
}

/* ═══════════════ CONSTRUCTION DE LA PAGE ═══════════════ */
const INSTR_DEF={ruler:{label:'Règle',icon:'ruler',col:'var(--ruler)',key:'R'},sq:{label:'Équerre',icon:'square',col:'var(--square)',key:'E'},cmp:{label:'Compas',icon:'compass',col:'var(--compass)',key:'C'},pro:{label:'Rapporteur',icon:'protractor',col:'var(--pro)',key:'A'}};
const TOOLS=[{id:'move',label:'Déplacer',icon:'hand',key:'D'},{id:'point',label:'Point',icon:'point',key:'P'},{id:'trait',label:'Trait',icon:'line',key:'T'},{id:'gomme',label:'Gomme',icon:'eraser',key:'G'}];
function buildDOM(){
  document.documentElement.style.setProperty('--accent',CFG.accent||'#e4572e');
  if(CFG.accentSoft)document.documentElement.style.setProperty('--accent-soft-l',CFG.accentSoft);
  const others=CATALOG.filter(a=>a.id!==CFG.id).map(a=>`<a href="${a.url}" style="--c:${a.col}"><i></i>${a.name}</a>`).join('');
  const chips=(CFG.classes||[]).map(c=>`<span class="chip">🎓 ${c}</span>`).join('')+CFG.instruments.map(k=>`<span class="chip"><i style="background:${INSTR_DEF[k].col}"></i>${INSTR_DEF[k].label}</span>`).join('');
  const brand=`<a class="brand" href="${HUB}" title="Tous les ateliers de géométrie"><span class="brand-logo">${LOGO}</span><span class="brand-t"><small>Mathenlarge</small><b>L’Atelier <em>de géométrie</em></b></span></a>`;
  const root=document.createElement('div');
  root.innerHTML=`
<section id="home">
  <div class="hm-top"><div class="hm-top-in">${brand}<nav class="hm-nav" aria-label="Navigation"><button class="home-link bt-musique" type="button" data-musique></button><a class="home-link" href="${HUB}"><span aria-hidden="true">📐</span> Ateliers</a><a class="home-link" href="index.html"><span aria-hidden="true">🏠</span> Accueil<span class="hl-x"> du site</span></a></nav></div></div>
  <div class="hm-wrap">
    <div class="hero">
      <svg class="hero-pic" viewBox="0 0 200 150" aria-hidden="true">${CFG.heroSVG||''}</svg>
      <div>
        <span class="kick">${ico('compass').replace('class="ico"','class="ico" style="width:15px;height:15px"')} Atelier de construction</span>
        <h1>${CFG.titleHtml||CFG.title}</h1>
        <p>${CFG.tagline||''}</p>
        <div class="chips">${chips}</div>
        ${CFG.tuto?'<button class="tuto-btn" id="bTutoH"></button>':''}
      </div>
    </div>
    <div id="resume"></div>
    <div class="sec-h">Choisis ton exercice <small>du plus simple au plus difficile</small></div>
    <div class="levels" id="levels"></div>
    <div class="tips">
      <div class="tip"><b>📐 Les vrais instruments</b>${CFG.tipInstr||'Règle, équerre, compas : ils s’utilisent comme sur ta table, et s’aimantent sur les points et les droites.'}</div>
      <div class="tip"><b>✏️ Tracé précis</b>Les points s’aimantent sur les graduations, les points existants et les intersections. Une bulle t’indique où tu es.</div>
      <div class="tip"><b><img class="mg-i" src="margot.webp" alt="" width="20" height="20"> Margot t’aide</b>Margot vérifie ta figure <b>et ta méthode</b> : un point placé à l’œil ne compte pas. Elle te dit ce qui va, ce qui manque, et te donne des indices pas à pas.</div>
    </div>
    <div class="others"><span>Les autres ateliers :</span>${others}</div>
  </div>
</section>
<section id="work" class="hidden">
  <header class="topbar">
    <button class="nav-b" id="bBack" title="Retour au choix des niveaux"></button>
    <div class="tb-title"><span class="k" id="tbK">Niveau 1</span><b id="tbT"></b></div>
    <div class="pills" id="pills"></div>
    <div class="tb-right">
      <button class="nav-b nb-musique" type="button" data-musique="Musique"></button>
      <button class="nav-b tuto-nb" id="bTuto" title="Tuto guidé"><span class="e" aria-hidden="true">🎓</span><span class="l">Tuto</span></button>
      <button class="nav-b" id="bNew" title="Nouvel exercice (même niveau)"></button>
      <a class="nav-b" href="${HUB}" title="Tous les ateliers de géométrie"><span class="e" aria-hidden="true">📐</span><span class="l">Ateliers</span></a>
    </div>
  </header>
  <div class="wk">
    <div class="stage" id="stage">
      <svg id="cv" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Feuille de construction">
        <g id="world"><g id="lPaper"></g><g id="lFill"></g><g id="lGiven"></g><g id="lStudent"></g><g id="lMarks"></g><g id="lHint"></g><g id="lTuto"></g><g id="lCorr"></g><g id="lInstr"></g><g id="lOver"></g></g>
      </svg>
      <div class="zoom">
        <button class="z-musique" type="button" data-musique></button>
        <button id="zIn" title="Zoomer" aria-label="Zoomer"></button>
        <button id="zOut" title="Dézoomer" aria-label="Dézoomer"></button>
        <button id="zFit" title="Recentrer" aria-label="Recentrer"></button>
      </div>
      <div class="legend"><span><i style="background:${C_GIVEN}"></i>${CFG.legendGiven||'figure de départ'}</span><span><i style="background:${C_STUD}"></i>ta figure</span><span><i style="background:${C_CONS}"></i>traits de construction</span></div>
      <div class="bubble hidden" id="bubble"></div>
      <div class="confetti" id="confetti"></div>
    </div>
    <div class="cons"><div class="card"><span class="k" id="cK">Niveau 1</span><p id="cTxt"></p><div class="ets hidden" id="cEt" aria-live="polite"></div><button class="how" id="bHow"><span>Méthode et outils</span><span class="sh">Méthode</span></button></div></div>
    <div class="tools"><div><div class="grp-h">Tracer</div><div class="tgrid" id="tGrid"></div><div class="igrid" id="iGrid" style="--ni:${CFG.instruments.length}"></div></div></div>
    <div class="act">
      <div class="act-grid">
        <button class="abtn big" id="bVal"></button>
        <button class="abtn" id="bHint" title="Indice"></button>
        <button class="abtn" id="bUndo" title="Annuler (Ctrl+Z)"></button>
        <button class="abtn" id="bClear" title="Tout effacer"></button>
        <button class="abtn" id="bCorr"></button>
      </div>
      <div class="fb hidden" id="fb" aria-live="polite"></div>
    </div>
  </div>
</section>
<div class="modal hidden" id="modal" role="dialog" aria-modal="true"><div class="modal-in" id="modalIn"></div></div>`;
  while(root.firstChild)document.body.appendChild(root.firstChild);
  svg=$('#cv');stage=$('#stage');world=$('#world');
  L={paper:$('#lPaper'),fill:$('#lFill'),given:$('#lGiven'),student:$('#lStudent'),marks:$('#lMarks'),hint:$('#lHint'),corr:$('#lCorr'),instr:$('#lInstr'),over:$('#lOver')};
}
function buildUI(){
  $('#tGrid').innerHTML=TOOLS.map(t=>`<button class="tbtn" data-tool="${t.id}" title="${t.label} (${t.key})">${ico(t.icon)}<span>${t.label}</span></button>`).join('');
  $('#iGrid').innerHTML=CFG.instruments.map(id=>{const t=INSTR_DEF[id];return `<button class="tbtn ibtn" data-ins="${id}" style="--c:${t.col}" title="${t.label} (${t.key})" aria-pressed="false">${ico(t.icon)}<span>${t.label}</span></button>`;}).join('');
  document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{S.tool=b.dataset.tool;hover=null;updateUI();requestRender(false);});
  document.querySelectorAll('[data-ins]').forEach(b=>b.onclick=()=>toggleInstr(b.dataset.ins));
  $('#bBack').innerHTML=ico('back')+'<span class="l">Niveaux</span>';$('#bNew').innerHTML=ico('refresh')+'<span class="l">Nouveau</span>';
  $('#zIn').innerHTML=ico('plus');$('#zOut').innerHTML=ico('minus');$('#zFit').innerHTML=ico('fit');
  $('#bHow').insertAdjacentHTML('afterbegin',ico('help'));
  $('#bHint').innerHTML=ico('bulb')+'<span>Indice</span>';$('#bUndo').innerHTML=ico('undo')+'<span>Annuler</span>';
  $('#bClear').innerHTML=ico('trash')+'<span>Effacer</span>';$('#bCorr').innerHTML=ico('eye')+'<span>Correction</span>';
  $('#bBack').onclick=goHome;$('#bNew').onclick=newExercise;
  /* en mission de quête, le bouton retour ramène à l’histoire, pas au menu de l’atelier */
  if(QM){$('#bBack').innerHTML=ico('back')+'<span class="l">Quête</span>';$('#bBack').title='Retour à la quête';
    $('#bBack').onclick=()=>{saveCur(false);location.href=QUETE+'#c'+QM.ch;};}
  /* barre collante de l’accueil : une ombre apparaît dès qu’on fait défiler */
  const hm=$('#home'),hmt=hm.querySelector('.hm-top');hm.addEventListener('scroll',()=>hmt.classList.toggle('sc',hm.scrollTop>4),{passive:true});
  /* sur téléphone, le message de Margot se replie quand l’élève touche la feuille, et se rouvre d’un toucher */
  const small=matchMedia('(max-width:900px),(max-height:500px) and (orientation:landscape)');
  stage.addEventListener('pointerdown',()=>{const f=$('#fb');if(small.matches&&!f.classList.contains('hidden'))f.classList.add('mini');});
  $('#fb').addEventListener('click',e=>{const f=$('#fb');if(f.classList.contains('mini')){e.stopPropagation();f.classList.remove('mini');}else if(small.matches&&!e.target.closest('a,button')&&!(TU&&TU.steps))f.classList.add('mini');});
  $('#zIn').onclick=()=>{const s=stageSize();zoomAt(V(s.w/2,s.h/2),1.25);};
  $('#zOut').onclick=()=>{const s=stageSize();zoomAt(V(s.w/2,s.h/2),.8);};
  $('#zFit').onclick=fit;
  $('#bVal').onclick=validate;$('#bHint').onclick=hint;$('#bUndo').onclick=undo;$('#bClear').onclick=clearAll;$('#bCorr').onclick=showCorrection;
  $('#bHow').onclick=()=>openHelp();
  if(QM)$('#cK').insertAdjacentHTML('beforebegin',`<a class="q-tag hidden" id="qTag" href="${QUETE}#c${QM.ch}" title="Retour à la quête">📜 Quête · chapitre ${QM.ch}</a>`);
  if(window.mlMusique)document.querySelectorAll('[data-musique]').forEach(b=>mlMusique.lier(b));else document.querySelectorAll('[data-musique]').forEach(b=>b.remove());
  if(CFG.tuto){$('#bTutoH').onclick=startTuto;$('#bTuto').onclick=startTuto;}else $('#bTuto').remove();
  $('#pills').innerHTML=CFG.levels.map((l,i)=>`<button class="pill" data-lv="${i+1}" title="${l.name}">${l.free?'Libre':'N'+(i+1)}</button>`).join('');
  document.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{S.level=+b.dataset.lv;newExercise();});
  $('#modal').addEventListener('pointerdown',e=>{if(e.target.id==='modal')closeModal();});
  document.addEventListener('keydown',onKey);
}
function toggleInstr(id){
  if(!CFG.instruments.includes(id))return;
  const I=S.ins[id];I.on=!I.on;
  if(I.on){
    const s=stageSize(),c=toW(V(s.w/2,s.h/2)),d=S.dim,B=S.ex.board,m=6,hr=px(HR());
    if(id==='ruler'){I.a=0;I.x=c.x-d.rl/2;I.y=c.y+d.s2*.45+d.rh*.6;S.rLock=null;S.rInfo=null;I.x=clamp(I.x,m+7,B.w-m-d.rl-7-hr*3);I.y=clamp(I.y,m,B.h-m-d.rh);}
    if(id==='sq'){I.a=0;I.flip=false;I.x=c.x-d.s1*.4;I.y=c.y+d.s2*.35;S.sqLock=null;S.sqInfo=null;I.x=clamp(I.x,m+hr*3,B.w-m-d.s1-hr*3);I.y=clamp(I.y,m+d.s2,B.h-m);}
    if(id==='cmp'){I.r=Math.min(30,d.cl);I.a=0;I.cx=c.x-I.r/2;I.cy=c.y+10;I.cx=clamp(I.cx,m,B.w-m-I.r);I.cy=clamp(I.cy,m+d.cl,B.h-m);}
    if(id==='pro'){I.a=0;I.flip=false;I.x=c.x;I.y=c.y+d.pr*.45;S.pLock=null;S.pInfo=null;I.x=clamp(I.x,m+d.pr,B.w-m-d.pr-hr*3);I.y=clamp(I.y,m+d.pr,B.h-m);}
  }
  updateUI();requestRender(false);
}
function updateUI(){
  const lv=S.level,info=CFG.levels[lv-1],ex=S.ex,free=!!info.free;
  document.documentElement.style.setProperty('--c',info.col);
  $('#tbK').textContent=CFG.title+' · '+(free?'Exploration':'Niveau '+lv);$('#tbT').textContent=info.name;
  $('#cK').textContent=free?'Mode libre':'Niveau '+lv+' · '+info.name;$('#cK').style.background=info.col;
  const qt=$('#qTag');if(qt)qt.classList.toggle('hidden',!inQuest());
  if(ex)$('#cTxt').innerHTML=CFG.consigne(ex);
  document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===S.tool));
  document.querySelectorAll('[data-ins]').forEach(b=>{const on=S.ins[b.dataset.ins].on;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  document.querySelectorAll('[data-lv]').forEach(b=>b.classList.toggle('on',+b.dataset.lv===lv));
  const bv=$('#bVal');bv.classList.remove('next','sym');bv.disabled=false;
  if(free){bv.classList.add('sym');if(CFG.image)bv.innerHTML=ico('mirror')+(S.showSym?'Cacher l’image':(CFG.freeBtn||'Voir l’image'));else{bv.innerHTML=ico('pen')+'Feuille libre';bv.disabled=true;}}
  else if(S.solved&&inQuest()){bv.classList.add('next');bv.innerHTML=ico('arrow')+'Retour à la quête';}
  else if(S.solved||S.corr){bv.classList.add('next');bv.innerHTML=ico('arrow')+'Exercice suivant';}
  else bv.innerHTML=ico('check')+'Valider';
  $('#bHint').disabled=free||S.solved||S.corr;
  $('#bCorr').disabled=free||S.solved||S.corr||S.attempts<1;
  $('#bCorr').title=S.attempts<1?'Valide au moins une fois ta construction avant de voir la correction':'Voir la correction';
  $('#bUndo').disabled=!S.hist.length;
  majEtapes();
}
function dimsFor(portrait){return portrait?{rl:90,rh:16,s1:55,s2:36,sm:7,cl:45,pr:38}:{rl:120,rh:19,s1:70,s2:46,sm:8,cl:55,pr:46};}
function resetState(){
  S.hist=[];S.redo=[];S.ver++;S.vi=0;
  S.check=null;S.hint=null;S.corr=false;S.showSym=false;
  S.rLock=S.sqLock=S.pLock=S.rInfo=S.sqInfo=S.pInfo=null;
  S.ins.ruler.on=S.ins.sq.on=S.ins.cmp.on=S.ins.pro.on=false;
  if(S.tool==='gomme')S.tool='move';
}
function newExercise(){
  const s=stageSize(),portrait=s.h>s.w*1.05;
  S.dim=dimsFor(portrait);
  let ex=null;for(let i=0;i<6&&!ex;i++)ex=genExercise(S.level,portrait);
  if(!ex){console.error('Atelier : exercice impossible à générer');if(S.ex)return;goHome();return;}
  S.ex=ex;S.objs={pts:[],segs:[],lines:[],arcs:[]};S.mes=[];
  S.hintsUsed=0;S.attempts=0;S.solved=false;resetState();
  setFb(null);fit();updateUI();saveCur();
  if(!CFG.tuto)try{if(!localStorage.getItem('atelierGeo.seenHelp.'+CFG.id)){localStorage.setItem('atelierGeo.seenHelp.'+CFG.id,'1');openHelp(true);}}catch(_){}
}
function restore(c){
  S.level=c.level;S.ex=c.ex;S.objs=c.objs;S.mes=c.mes||(hasWork(c)?null:[]);S.hintsUsed=c.hintsUsed||0;S.attempts=c.attempts||0;S.solved=!!c.solved;
  S.dim=dimsFor(c.ex.board.h>c.ex.board.w);resetState();
  S.tool=isFree()?'trait':'move';
  $('#home').classList.add('hidden');$('#work').classList.remove('hidden');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{fit();updateUI();
    if(S.solved){evaluate();setFb('ok','Exercice réussi','Tu as déjà réussi cet exercice. Passe au suivant quand tu veux !');}
    else if(hasWork(c))setFb('hint','Bon retour !','Ta construction a été retrouvée : tu peux continuer là où tu t’étais arrêté.');
    updateUI();saveCur();}));
}
function openLevel(lv){
  S.level=lv;S.tool=CFG.levels[lv-1].free?'trait':'move';
  $('#home').classList.add('hidden');$('#work').classList.remove('hidden');
  requestAnimationFrame(()=>requestAnimationFrame(newExercise));
}
function goHome(){saveCur(false);$('#work').classList.add('hidden');$('#home').classList.remove('hidden');renderHome();closeModal();setFb(null);}
function renderHome(){
  crediterXP();
  const pr=loadProg();
  $('#levels').innerHTML=CFG.levels.map((L0,i)=>{
    const l=i+1,p=pr['n'+l]||{best:0,done:0};
    const prog=L0.free?`<span>Pas de validation : tu explores</span>`:`<span class="stars" aria-label="Meilleur score : ${p.best} sur 3">${'<i>★</i>'.repeat(p.best)}${'★'.repeat(3-p.best)}</span><span>${p.done?'Réussi '+p.done+' fois':'Pas encore fait'+(window.mlXpAteliers?' · +'+XP_NIVEAU+' XP':'')}</span>`;
    return `<button class="lvl" style="--c:${L0.col}" data-open="${l}">${L0.cls?`<span class="cls">${L0.cls}</span>`:''}<div class="lvl-top"><div class="pic"><svg viewBox="0 0 50 50" fill="none" aria-hidden="true">${L0.pic||''}</svg></div><div><span class="num">${L0.free?'Exploration':'Niveau '+l}</span><b>${L0.name}</b><small>${L0.desc}</small></div></div><div class="prog">${prog}</div></button>`;
  }).join('');
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openLevel(+b.dataset.open));
  const c=loadCur(),box=$('#resume');
  if(c&&hasWork(c)&&!c.solved&&CFG.levels[c.level-1]){
    box.innerHTML=`<div class="resume"><span>✏️ Tu as une construction en cours : <b>${CFG.levels[c.level-1].free?'Mode libre':'Niveau '+c.level+' · '+CFG.levels[c.level-1].name}</b></span><button id="bResume">Reprendre</button></div>`;
    $('#bResume').onclick=()=>restore(c);
  } else box.innerHTML='';
}

/* ═══════════════ AIDE ═══════════════ */
const MG='<img src="margot.webp" alt="" width="64" height="64" decoding="async" draggable="false">';
/* Margot réagit à la réponse (margot-animee.js) ; sans ce fichier, l’image reste fixe */
function vivante(img,h){if(img&&window.Margot)Margot.anime(img,{regard:true}).humeur(h||'calme',h==='contente'?6000:h==='encourage'?4500:0);}
const HB=n=>`<span class="hb">${ico(n)}</span>`;
function openHelp(first){
  const h=CFG.help||{};
  const tools=[
    `<div><span class="dot" style="background:#2a2420">${ico('hand').replace('class="ico"','class="ico" style="width:15px;height:15px"')}</span><span><b>Déplacer</b> : fais glisser la feuille. Molette ou deux doigts : zoom.</span></div>`,
    `<div><span class="dot" style="background:#2a2420">✕</span><span><b>Point</b> et <b>Trait</b> : les points s’aimantent sur les graduations, les points existants et les intersections. Une bulle t’indique où tu es.</span></div>`];
  const I=CFG.instruments;
  if(I.includes('ruler'))tools.push(`<div><span class="dot" style="background:var(--ruler)">R</span><span><b>Règle</b> : ${HB("move")} pour la déplacer (son bord s’aimante sur les points, à n’importe quelle graduation, et se colle sur les traits), ${HB("rot")} pour la faire pivoter autour du point posé sur son bord : elle s’aimante sur le point visé, ${HB("pen")} pour tracer un trait de construction. Elle affiche la mesure des points posés sur son bord.</span></div>`);
  if(I.includes('sq'))tools.push(`<div><span class="dot" style="background:var(--square)">É</span><span><b>Équerre</b> : pose un côté de l’angle droit sur une droite : il s’y colle en vert. Fais-la glisser : l’autre côté devient orange quand il passe par un point. ${HB("pen")} trace le long d’un côté, ${HB("flip")} retourne l’équerre.</span></div>`);
  if(I.includes('cmp'))tools.push(`<div><span class="dot" style="background:var(--compass)">C</span><span><b>Compas</b> : la pointe rouge se pose sur un point, le crayon jaune règle l’écartement (au millimètre, ou sur un point), la tête violette se tourne pour tracer l’arc.</span></div>`);
  if(I.includes('pro'))tools.push(`<div><span class="dot" style="background:var(--pro)">A</span><span><b>Rapporteur</b> : ${HB("move")} pour le déplacer (son centre s’aimante sur les points, sa ligne de base se colle sur les droites), ${HB("rot")} pour le tourner, ${HB("flip")} pour le retourner. Avec l’outil Point, clique sur son bord pour marquer un angle : la bulle donne la mesure sur les deux graduations.</span></div>`);
  $('#modalIn').innerHTML=`<button class="icon-btn close" aria-label="Fermer">${ico('x')}</button>
  <h2>${first?'Bienvenue dans l’atelier !':'Méthode et outils'}</h2>
  ${h.def?`<div class="def">${h.def}</div>`:''}
  ${h.illus?`<svg class="illus" viewBox="0 0 300 150">${h.illus}</svg>`:''}
  ${h.method?`<h3>Méthode</h3>${h.method}`:''}
  <h3>Les outils</h3>
  <div class="howto">${tools.join('')}</div>
  ${matchMedia('(pointer:coarse)').matches?'':`<h3>Raccourcis clavier</h3>
  <p class="keys"><kbd>D</kbd> déplacer · <kbd>P</kbd> point · <kbd>T</kbd> trait · <kbd>G</kbd> gomme · ${I.map(k=>`<kbd>${INSTR_DEF[k].key}</kbd> ${INSTR_DEF[k].label.toLowerCase()}`).join(' · ')} · <kbd>Ctrl</kbd>+<kbd>Z</kbd> annuler · <kbd>Ctrl</kbd>+<kbd>Y</kbd> rétablir</p>`}
  ${CFG.tuto?'<button class="tu-relaunch">🎓 Lancer le tuto guidé</button>':''}
  <button class="ok-btn">C’est parti !</button>`;
  $('#modal').classList.remove('hidden');
  $('#modalIn .close').onclick=closeModal;$('#modalIn .ok-btn').onclick=closeModal;
  const tr=$('#modalIn .tu-relaunch');if(tr)tr.onclick=startTuto;
  setTimeout(()=>{const b=$('#modalIn .ok-btn');if(b)b.focus();},30);
}
function closeModal(){$('#modal').classList.add('hidden');}

/* ═══════════════ TUTORIEL GUIDÉ ═══════════════
   Bulles façon « tuto de jeu vidéo » : une zone de l’écran est mise en lumière,
   Margot explique, et certaines étapes attendent que l’élève agisse.
   Proposé à la première visite ; relançable avec le bouton 🎓 (ou ?tuto=1). */
const TUTO_KEY=()=>'atelierGeo.tuto.'+CFG.id;
function tutoState(){try{return localStorage.getItem(TUTO_KEY())||'';}catch(_){return '';}}
function tutoSet(v){try{localStorage.setItem(TUTO_KEY(),v);}catch(_){}}
let TU=null,tuEl=null,tutoEx=null; /* tutoEx : l’exercice du tuto, jamais sauvegardé (le travail en cours de l’élève est préservé) */
const ART={ruler:'la règle',sq:'l’équerre',cmp:'le compas',pro:'le rapporteur'};
const INSTR_TUTO=()=>({
  ruler:`Attrape la règle par ${HB("move")} et pose son bord sur un premier point (il s’aimante à n’importe quelle graduation). Puis ${HB("rot")} la fait pivoter autour de ce point : elle s’aimante sur le second point ou sur un trait. ${HB("pen")} trace un trait le long du bord.`,
  sq:`Fais glisser l’équerre par ${HB("move")} : quand un côté de l’angle droit se pose sur une droite, il devient <b style="color:#2b8a3e">vert</b>, il est collé. ${HB("rot")} la tourne, ${HB("pen")} trace le long d’un côté, ${HB("flip")} la retourne.`,
  cmp:`La <b style="color:#e11d48">pointe rouge</b> se pose sur un point, le <b style="color:#b7791f">crayon jaune</b> règle l’écartement, et la <b style="color:#7c3aed">tête violette</b> se tourne pour tracer un arc.`,
  pro:`Le centre du rapporteur s’aimante sur les points et sa ligne de base se colle sur les droites. ${HB("move")} le déplace, ${HB("rot")} le tourne, ${HB("flip")} le retourne. Avec l’outil Point, clique sur son bord pour marquer un angle.`,
});
function tuBuild(){
  if(tuEl)return;
  tuEl=document.createElement('div');tuEl.id='tuto';tuEl.className='tu hidden';
  tuEl.innerHTML=`<div class="tu-spot"></div><div class="tu-pop" role="dialog" aria-labelledby="tuT"><i class="tu-arrow"></i>
    <div class="tu-head"><span class="tu-av" aria-hidden="true">${MG}</span><span class="tu-step"></span><button class="tu-x" title="Quitter le tuto" aria-label="Quitter le tuto">✕</button></div>
    <h3 id="tuT"></h3><div class="tu-body"></div><div class="tu-do"></div><div class="tu-btns"></div><div class="tu-dots"></div></div>`;
  document.body.appendChild(tuEl);
  vivante(tuEl.querySelector('.tu-av img'));
  tuEl.querySelector('.tu-x').onclick=()=>endTuto(false);
  document.addEventListener('keydown',e=>{if(TU&&e.key==='Escape'){e.stopPropagation();endTuto(false);}},true);
  addEventListener('resize',()=>{if(TU)tuPlace();});
  /* pendant que l’élève manipule la feuille, la bulle s’efface pour ne pas gêner */
  let fadeT=0;
  stage.addEventListener('pointerdown',()=>{if(TU&&TU.lv){clearTimeout(fadeT);tuEl.classList.add('busy');}});
  addEventListener('pointerup',()=>{clearTimeout(fadeT);fadeT=setTimeout(()=>{if(!tuEl)return;tuEl.classList.remove('busy');if(TU)TU.re=(TU.re||0)+1;},900);});
}
const tuQ=s=>typeof s==='function'?s():document.querySelector(s);
function tuSteps(){
  const T=CFG.tuto||{},v=VAR(),ex=S.ex,H=helpers(),ins=T.instr||CFG.instruments[0],IN=INSTR_DEF[ins];
  const tgt=(v.T||[]).map(q=>q.label).filter(Boolean);
  const tgtTxt=tgt.length===1?`le point <b>${tgt[0]}</b>`:tgt.length?`les points <b>${joinFr(tgt)}</b>`:'la figure demandée';
  const figPts=()=>(S.ex.G&&S.ex.G.pts||[]).map(p=>V(p.x,p.y));
  const key=T.key?T.key(S.ex,H):null;
  const glowPts=pts=>pts.map(p=>`<circle class="tu-glow" cx="${f2(p.x)}" cy="${f2(p.y)}" r="${px(15)}"/>`).join('');
  const st=[
    {id:'intro',center:true,big:true,title:T.title||`${CFG.title} : c’est quoi ?`,
      body:(T.intro||'')+(CFG.help&&CFG.help.illus?`<svg class="tu-illus" viewBox="0 0 300 150">${CFG.help.illus}</svg>`:''),next:'C’est parti !'},
    {id:'fig',world:()=>figPts(),g:()=>glowPts(figPts()),title:'La figure de départ',
      body:T.fig?T.fig(S.ex):`Voici ta figure de départ, en bleu. Ton objectif : construire ${tgtTxt}.`},
  ];
  if(key)st.push({id:'key',world:()=>T.key(S.ex,helpers()).pts,g:()=>T.key(S.ex,helpers()).g||'',title:key.title,body:key.text});
  st.push(
    {id:'cons',el:'.cons .card',title:'La consigne',body:'La consigne est toujours écrite ici. Le bouton <b>« Méthode »</b> rappelle la définition et la méthode, si tu as un doute.'},
    {id:'ins',el:`[data-ins="${ins}"]`,title:'Tes instruments',body:`Comme dans ta trousse : ${joinFr(CFG.instruments.map(k=>INSTR_DEF[k].label.toLowerCase()))}. ${T.instrWhy||''}`,
      act:`Clique sur <b>${ART[ins]}</b>.`,
      wait:()=>S.ins[ins].on},
    {id:'insUse',el:'#stage',title:`${ART[ins].charAt(0).toUpperCase()+ART[ins].slice(1)} est sur ta feuille`,
      body:INSTR_TUTO()[ins]+' <br><small>Pour le ranger, reclique sur son bouton. Molette ou deux doigts : zoom.</small>',next:'J’ai compris',enter:()=>{if(!S.ins[ins].on)toggleInstr(ins);setTimeout(()=>{if(TU&&TU.steps[TU.i].id==='insUse')tuNudgeInstr(ins);},140);}},
    {id:'hint',el:'#bHint',title:'Margot t’aide',body:'Si tu ne sais pas par où commencer, demande un indice. Chaque indice est un peu plus précis que le précédent.',
      act:'Clique sur <b>« Indice »</b>.',wait:()=>S.hintsUsed>0},
    {id:'hintRead',el:'#fb',avoid:['#bHint'],title:'Lis l’indice',body:'L’indice s’écrit ici, et Margot dessine des repères en orange sur ta feuille. Tu peux redemander un indice pour aller plus loin : le troisième te montre où le point doit tomber. À toi de le <b>construire</b> avec tes instruments.<br><small>Chaque indice coûte une étoile… mais là, on s’entraîne !</small>',next:'Suivant'},
    {id:'tool',el:'[data-tool="point"]',title:'L’outil Point',body:'Pour placer un point, choisis l’outil <b>Point</b>. Il s’aimante sur les graduations des instruments, les points et les intersections. Un point posé à l’œil ne compte pas : fais d’abord tes tracés.',
      act:'Choisis l’outil <b>Point</b>.',wait:()=>S.tool==='point'},
    {id:'place',el:'#stage',avoid:['#bUndo','#bVal','#fb'],figW:6,insW:1,title:'À toi de construire !',body:T.place?T.place(S.ex):`${T.etapes?T.etapes(S.ex):''}Une bulle te dit où ton point s’accroche. Tu t’es trompé ? Le bouton <b>↶</b> annule.`,
      act:T.place?null:`Fais ces tracés, puis place ${tgtTxt}.`,base:()=>S.objs.pts.length,wait:T.place?null:(b)=>S.objs.pts.length>b,next:T.place?'C’est fait':null,skip:'Je n’y arrive pas'},
    {id:'val',el:'#bVal',avoid:['#fb'],title:'Vérifie ta construction',body:'Quand tu penses avoir fini, Margot vérifie ta figure et ta méthode.',act:'Clique sur <b>« Valider »</b>.',
      base:()=>S.attempts,wait:(b)=>S.attempts>b?(S.solved?'fin':'retry'):false},
    {id:'retry',el:'#fb',avoid:['#bVal','#bUndo','#bHint','#bCorr'],title:'Pas encore… c’est normal !',body:'Lis le message de Margot : il te dit ce qui ne va pas. Corrige avec <b>↶</b> ou la gomme, redemande un indice si besoin, puis valide à nouveau. Le bouton <b>Correction</b> montre la construction complète.',
      act:'Corrige puis clique sur <b>« Valider »</b>.',wait:()=>S.solved||S.corr?'fin':false},
    {id:'fin',center:true,big:true,title:S.corr?'Regarde bien la correction':'Bravo, tu as réussi ta première construction ! 🎉',
      body:(T.recap?`<div class="tu-recap"><b>À retenir</b>${T.recap}</div>`:'')+'<p>Tu peux relancer ce tuto quand tu veux avec le bouton <b>🎓 Tuto</b>.</p>',fin:true}
  );
  return st;
}
function startTuto(){
  if(!CFG.tuto)return;
  tuBuild();closeModal();setFb(null);
  const lv=CFG.tuto.level||1,old=S.ex;
  TU={i:-1,steps:null,lv,old,ready:false,base:0,adv:0};
  tuEl.classList.remove('hidden');tuEl.classList.add('center','wait');
  tuEl.querySelector('.tu-pop').style.visibility='hidden';
  openLevel(lv);
  const loop=()=>{if(!TU)return;tuTick();if(TU)TU.raf=requestAnimationFrame(loop);};loop();
}
function tuTick(){
  if(!TU.ready){
    if(S.ex&&S.ex!==TU.old&&S.level===TU.lv&&!$('#work').classList.contains('hidden')){
      TU.ready=true;tutoEx=S.ex;TU.steps=tuSteps();tuGo(0);
    }
    return;
  }
  const s=TU.steps[TU.i];
  if(!s.center&&!s.fin&&($('#work').classList.contains('hidden')||S.level!==TU.lv)){endTuto(false);return;}
  if(s.wait&&!TU.adv){const r=s.wait(TU.base);if(r){TU.adv=1;
    const d=tuEl.querySelector('.tu-do');
    if(r!=='retry'){d.classList.add('ok');d.innerHTML='<span aria-hidden="true">✓</span><span><b>Bien joué !</b></span>';}
    setTimeout(()=>{if(!TU)return;TU.adv=0;d.classList.remove('ok');tuGo(typeof r==='string'?r:TU.i+1);},r==='retry'?500:900);}}
  tuPlace();
}
function tuGo(k){
  const st=TU.steps;const i=typeof k==='string'?st.findIndex(s=>s.id===k):k;
  if(i<0||i>=st.length){endTuto(true);return;}
  if(st[i].id==='fin')st[i]=tuSteps().find(s=>s.id==='fin');
  TU.i=i;const s=st[i];if(s.enter)s.enter();TU.base=s.base?s.base():0;
  const pop=tuEl.querySelector('.tu-pop');
  tuEl.classList.toggle('center',!!s.center);tuEl.classList.toggle('big',!!s.big);tuEl.classList.remove('wait');
  const visible=st.filter(x=>x.id!=='retry'),pos=visible.indexOf(s.id==='retry'?st.find(x=>x.id==='val'):s);
  const small=innerWidth<600||innerHeight<700;
  tuEl.classList.toggle('compact',!!(small&&s.act&&s.el==='#stage'));TU.key=null;
  tuEl.querySelector('.tu-step').textContent=s.fin?'Tuto terminé':`Tuto · étape ${Math.max(1,pos+1)} / ${visible.length}`;
  tuEl.querySelector('#tuT').innerHTML=s.title;
  tuEl.querySelector('.tu-body').innerHTML=s.body||'';
  const d=tuEl.querySelector('.tu-do');d.innerHTML=s.act?`<span aria-hidden="true">👉</span><span><b>À toi :</b> ${s.act}</span>`:'';d.style.display=s.act?'':'none';
  tuEl.querySelector('.tu-dots').innerHTML=s.fin?'':visible.map((x,j)=>`<i class="${j<pos?'d':j===pos?'on':''}"></i>`).join('');
  const b=tuEl.querySelector('.tu-btns');let h='';
  if(s.fin){
    const nx=CFG.levels[TU.lv]&&!CFG.levels[TU.lv].free;
    /* tuto lancé depuis la quête : on enchaîne sur la mission, pas sur le niveau 2 */
    if(QM)h=`<button class="tu-b pri" data-a="mission">Commencer la mission →</button>`;
    else h=(nx?`<button class="tu-b pri" data-a="next">Niveau ${TU.lv+1} : ${CFG.levels[TU.lv].name} →</button>`:'')+`<button class="tu-b ${nx?'':'pri'}" data-a="end">Terminer le tuto</button>`;
  } else {
    if(s.skip)h+=`<button class="tu-b ghost" data-a="skip">${s.skip}</button>`;
    else if(s.wait)h+=`<button class="tu-b ghost" data-a="skip">Passer</button>`;
    if(s.next)h+=`<button class="tu-b pri" data-a="go">${s.next}</button>`;
    else if(!s.wait)h+=`<button class="tu-b pri" data-a="go">Suivant →</button>`;
  }
  b.innerHTML=h;
  b.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{
    const a=x.dataset.a;
    if(a==='go')tuGo(i+1);
    else if(a==='skip'){if(s.id==='place'){showCorrection();tuGo('fin');}else if(s.id==='val'||s.id==='retry'){if(!S.solved)showCorrection();tuGo('fin');}else tuGo(i+1);}
    else if(a==='next'){const n=TU.lv+1;endTuto(true);openLevel(n);}
    else if(a==='mission'){endTuto(true);openLevel(QM.level);}
    else if(a==='end')endTuto(true);
  });
  if(S.ex)$('#lTuto')&&($('#lTuto').innerHTML=s.g?s.g():'');
  const t=s.el?tuQ(s.el):null;
  if(t&&t.scrollIntoView&&s.el!=='#stage'){const r=t.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)t.scrollIntoView({block:'center',behavior:'smooth'});}
  pop.style.visibility='';pop.classList.remove('in');void pop.offsetWidth;pop.classList.add('in');
  tuPlace();
  setTimeout(()=>{const f=b.querySelector('.pri')||b.querySelector('button');if(f&&TU&&TU.steps[TU.i]===s&&(s.center||!s.wait))f.focus({preventScroll:true});},60);
}
function tuRect(s){
  if(s.el){const e=tuQ(s.el);if(!e)return null;const r=e.getBoundingClientRect();if(!r.width&&!r.height)return null;return {x:r.left,y:r.top,w:r.width,h:r.height};}
  if(s.world){
    const pts=s.world();if(!pts||!pts.length)return null;
    const sr=stage.getBoundingClientRect(),ps=pts.map(p=>toS(p));
    let x0=Math.min(...ps.map(p=>p.x)),x1=Math.max(...ps.map(p=>p.x)),y0=Math.min(...ps.map(p=>p.y)),y1=Math.max(...ps.map(p=>p.y));
    const m=26;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(sr.width,x1+m);y1=Math.min(sr.height,y1+m);
    return {x:sr.left+x0,y:sr.top+y0,w:Math.max(20,x1-x0),h:Math.max(20,y1-y0)};
  }
  return null;
}
/* rectangles écran utiles au placement de la bulle */
const tuR=el=>{if(!el)return null;const r=el.getBoundingClientRect();return r.width||r.height?{l:r.left,t:r.top,r:r.right,b:r.bottom}:null;};
const tuOver=(a,b)=>a&&b?Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t)):0;
function tuInstrRect(){const g=$('#lInstr');if(!g||!g.childNodes.length)return null;const r=tuR(g),sr=tuR(stage);if(!r||!sr)return null;
  return {l:Math.max(r.l,sr.l),t:Math.max(r.t,sr.t),r:Math.min(r.r,sr.r),b:Math.min(r.b,sr.b)};}
function tuFigRect(){
  if(!S.ex)return null;const v=VAR(),sr=stage.getBoundingClientRect();
  const pts=[...((S.ex.G&&S.ex.G.pts)||[]),...((v&&v.T)||[])].map(p=>toS(p));if(!pts.length)return null;
  const m=30;return {l:sr.left+Math.min(...pts.map(p=>p.x))-m,t:sr.top+Math.min(...pts.map(p=>p.y))-m,r:sr.left+Math.max(...pts.map(p=>p.x))+m,b:sr.top+Math.max(...pts.map(p=>p.y))+m};
}
/* Ce que la bulle ne doit jamais cacher : l’instrument présenté, la figure, et les boutons dont l’élève a besoin à cette étape */
function tuAvoid(s){
  const out=[];(s.avoid||[]).forEach(q=>{const r=tuR(tuQ(q));if(r)out.push({r,w:4});});
  if(s.el==='#stage'||s.world){const i=tuInstrRect();if(i)out.push({r:i,w:s.insW||3});const f=tuFigRect();if(f)out.push({r:f,w:s.figW||2});}
  return out;
}
function tuPlace(){
  if(!TU||TU.i<0)return;
  const s=TU.steps[TU.i],spot=tuEl.querySelector('.tu-spot'),pop=tuEl.querySelector('.tu-pop'),ar=tuEl.querySelector('.tu-arrow');
  const W=innerWidth,Hh=innerHeight,r=s.center?null:tuRect(s);
  if(!r){spot.style.cssText='display:none';pop.style.left=pop.style.top='';pop.dataset.side='c';tuEl.classList.add('dim');return;}
  tuEl.classList.remove('dim');
  const pd=s.el==='#stage'?2:7;
  spot.style.cssText=`display:block;left:${r.x-pd}px;top:${r.y-pd}px;width:${r.w+2*pd}px;height:${r.h+2*pd}px`;
  const pw=pop.offsetWidth,ph=pop.offsetHeight,g=16,M=10;
  const R={l:r.x-pd,t:r.y-pd,r:r.x+r.w+pd,b:r.y+r.h+pd},cxR=(R.l+R.r)/2,cyR=(R.t+R.b)/2;
  /* le choix de l’emplacement est figé pendant l’étape (pas de bulle qui saute), et refait au redimensionnement */
  const key=[TU.i,W,Hh,pw,ph,Math.round(R.l),Math.round(R.t),Math.round(R.r),Math.round(R.b),TU.re||0].join('|');
  if(TU.key!==key){
    TU.key=key;
    const cands=[
      {side:'b',x:cxR-pw/2,y:R.b+g},{side:'t',x:cxR-pw/2,y:R.t-g-ph},
      {side:'r',x:R.r+g,y:cyR-ph/2},{side:'l',x:R.l-g-pw,y:cyR-ph/2},
      {side:'in',x:R.r-pw-12,y:R.t+12},{side:'in',x:R.l+12,y:R.t+12},
      {side:'in',x:R.r-pw-12,y:R.b-ph-12},{side:'in',x:R.l+12,y:R.b-ph-12}];
    const av=tuAvoid(s),big=(R.r-R.l)*(R.b-R.t)>W*Hh*.35;
    let best=null;
    cands.forEach((c,k)=>{
      c.x=clamp(c.x,M,W-pw-M);c.y=clamp(c.y,M,Hh-ph-M);
      const P={l:c.x,t:c.y,r:c.x+pw,b:c.y+ph};
      /* recouvrir la cible : interdit pour un bouton, toléré (coin) pour la grande feuille */
      let sc=tuOver(P,R)*(big?(c.side==='in'?.6:1):6);
      av.forEach(a=>sc+=tuOver(P,a.r)*a.w);
      sc+=k*.5; /* à égalité, ordre de préférence */
      if(!best||sc<best.sc)best={...c,sc};
    });
    TU.pos=best;
  }
  const o=TU.pos,x=o.x,y=o.y;
  pop.style.left=x+'px';pop.style.top=y+'px';
  /* flèche seulement si la bulle est vraiment à côté de la cible */
  const P={l:x,t:y,r:x+pw,b:y+ph};
  pop.dataset.side=o.side!=='in'&&!tuOver(P,R)?o.side:'in';
  if(o.side==='b'||o.side==='t'){ar.style.left=clamp(cxR-x,18,pw-18)+'px';ar.style.top='';}
  else if(o.side==='l'||o.side==='r'){ar.style.top=clamp(cyR-y,18,ph-18)+'px';ar.style.left='';}
}
/* L’instrument qu’on présente est déplacé dans la partie libre de la feuille, pour qu’on le voie à côté de la bulle */
function tuNudgeInstr(ins){
  const I=S.ins[ins];if(!I||!I.on)return;
  const ir=tuInstrRect(),sr=tuR(stage),pop=tuR(tuEl.querySelector('.tu-pop'));if(!ir||!sr||!pop)return;
  if(!tuOver(ir,pop))return;
  const zones=[{l:sr.l,t:sr.t,r:sr.r,b:Math.max(sr.t,pop.t)},{l:sr.l,t:Math.min(sr.b,pop.b),r:sr.r,b:sr.b},
               {l:sr.l,t:sr.t,r:Math.max(sr.l,pop.l),b:sr.b},{l:Math.min(sr.r,pop.r),t:sr.t,r:sr.r,b:sr.b}];
  const z=zones.reduce((a,q)=>(q.r-q.l)*(q.b-q.t)>(a.r-a.l)*(a.b-a.t)?q:a);
  const dx=((z.l+z.r)-(ir.l+ir.r))/2/S.view.s,dy=((z.t+z.b)-(ir.t+ir.b))/2/S.view.s;
  if('cx' in I&&ins==='cmp'){I.cx+=dx;I.cy+=dy;}else{I.x+=dx;I.y+=dy;}
  requestRender(false);
}
function endTuto(done){
  if(!TU)return;cancelAnimationFrame(TU.raf);
  if(!done&&QM&&!S.solved&&!S.corr)tutoEx=null; /* tuto fermé en route pendant la quête : l'exercice devient la mission */
  if(done)tutoSet('done');else if(tutoState()!=='done')tutoSet('later');
  TU=null;tuEl.classList.add('hidden');
  const l=$('#lTuto');if(l)l.innerHTML='';
  renderTutoBtns();
}
/* Proposition à la première visite, et rappel de l’emplacement du bouton */
function offerTuto(){
  if(!CFG.tuto)return;
  tuBuild();
  const T=CFG.tuto,pop=tuEl.querySelector('.tu-pop');
  TU={i:0,offer:true,steps:[{center:true,big:true,fin:true}]};
  tuEl.classList.remove('hidden','wait');tuEl.classList.add('center','big','dim');
  tuEl.querySelector('.tu-step').textContent='Première visite';
  tuEl.querySelector('#tuT').innerHTML=`Tu découvres ${T.name} ?`;
  tuEl.querySelector('.tu-body').innerHTML=`<p>Je te propose un <b>tuto guidé de 2 minutes</b> : je t’explique ${T.name}, puis tu construis ta première figure avec moi, pas à pas.</p>${CFG.help&&CFG.help.illus?`<svg class="tu-illus" viewBox="0 0 300 150">${CFG.help.illus}</svg>`:''}`;
  tuEl.querySelector('.tu-do').style.display='none';tuEl.querySelector('.tu-dots').innerHTML='';
  const b=tuEl.querySelector('.tu-btns');
  b.innerHTML=`<button class="tu-b ghost" data-a="no">Pas maintenant</button><button class="tu-b pri" data-a="yes">Oui, je lance le tuto !</button>`;
  pop.style.visibility='';pop.style.left=pop.style.top='';pop.dataset.side='c';pop.classList.remove('in');void pop.offsetWidth;pop.classList.add('in');
  b.querySelector('[data-a=yes]').onclick=()=>{TU=null;startTuto();};
  b.querySelector('[data-a=no]').onclick=()=>{TU=null;tutoSet('later');pointTutoBtn();};
  setTimeout(()=>{const f=b.querySelector('.pri');if(f)f.focus({preventScroll:true});},60);
}
function pointTutoBtn(){
  const onHome=!$('#home').classList.contains('hidden'),sel=onHome?'#bTutoH':'#bTuto';
  TU={i:0,steps:[{el:sel,title:'Le tuto t’attend ici',body:'Tu pourras le lancer quand tu veux, en cliquant sur ce bouton. Bonne construction !',fin:false}]};
  tuEl.classList.remove('center','big','dim');
  tuEl.querySelector('.tu-step').textContent='Plus tard';
  tuEl.querySelector('#tuT').innerHTML=TU.steps[0].title;tuEl.querySelector('.tu-body').innerHTML=TU.steps[0].body;
  const b=tuEl.querySelector('.tu-btns');b.innerHTML='<button class="tu-b pri">D’accord</button>';
  b.firstChild.onclick=()=>{cancelAnimationFrame(TU.raf);TU=null;tuEl.classList.add('hidden');};
  const pop=tuEl.querySelector('.tu-pop');pop.classList.remove('in');void pop.offsetWidth;pop.classList.add('in');
  const loop=()=>{if(!TU||TU.offer)return;tuPlace();TU.raf=requestAnimationFrame(loop);};loop();
  setTimeout(()=>b.firstChild&&b.firstChild.focus({preventScroll:true}),60);
}
function renderTutoBtns(){
  if(!CFG.tuto)return;
  const done=tutoState()==='done',h=$('#bTutoH');
  if(h)h.innerHTML=`<span class="g" aria-hidden="true">🎓</span><span><b>${done?'Revoir le tuto':'Jamais vu '+CFG.tuto.name+' ?'}</b><small>${done?'Tuto terminé ✓ · relance-le quand tu veux':'Tuto guidé · 2 minutes avec Margot'}</small></span><span class="go" aria-hidden="true">→</span>`;
}
function renderTuto(){const l=$('#lTuto');if(!l||!TU||!TU.steps||TU.i<0)return;const s=TU.steps[TU.i];l.innerHTML=s&&s.g?s.g():'';}

/* ═══════════════ DÉMARRAGE ═══════════════ */
function start(cfg){
  CFG=cfg;CFG.instruments=CFG.instruments||['ruler','sq','cmp'];
  {const q0=new URLSearchParams(location.search),m=/^c(\d+)m(\d+)$/.exec(q0.get('quete')||''),n=parseInt(q0.get('niveau'),10);
   if(m&&n>=1&&n<=CFG.levels.length&&!CFG.levels[n-1].free)QM={id:m[0],ch:+m[1],level:n};}
  buildDOM();buildUI();bindCanvas();renderHome();
  let lastSz=null;
  new ResizeObserver(()=>{
    if(!S.ex||$('#work').classList.contains('hidden'))return;
    const s=stageSize();if(s.w<10||s.h<10)return;
    if(!lastSz||Math.abs(s.w-lastSz.w)/lastSz.w>.12||Math.abs(s.h-lastSz.h)/lastSz.h>.12){lastSz=s;fit();}else requestRender(true);
  }).observe(stage);
  window.addEventListener('pagehide',()=>{if(S.ex&&!(TU&&TU.lv)&&!(tutoEx&&S.ex===tutoEx)){clearTimeout(saveT);try{localStorage.setItem(KEY()+'.cur',JSON.stringify({level:S.level,ex:S.ex,objs:S.objs,mes:S.mes||undefined,hintsUsed:S.hintsUsed,attempts:S.attempts,solved:S.solved,inWork:!$('#work').classList.contains('hidden'),t:Date.now()}));}catch(_){}}});
  /* ?niveau=N : ouvre directement un niveau ; sinon, reprise après un rechargement */
  const q=new URLSearchParams(location.search),nv=parseInt(q.get('niveau'),10),c=loadCur();
  if(nv>=1&&nv<=CFG.levels.length){
    /* en mission de quête, on ne rouvre pas un exercice déjà réussi : la mission doit être faite */
    if(c&&c.inWork&&c.level===nv&&(QM?hasWork(c)&&!c.solved:(hasWork(c)||c.solved)))restore(c);else openLevel(nv);
  } else if(c&&c.inWork&&CFG.levels[c.level-1])restore(c);
  renderTutoBtns();
  if(CFG.tuto){
    if(q.get('tuto')==='1')setTimeout(startTuto,250);
    else if(!tutoState()&&!QM)setTimeout(()=>{if(!TU&&$('#modal').classList.contains('hidden'))offerTuto();},700);
  }
}

/* ═══════════════ GÉNÉRATEURS DE FIGURES (partagés par les ateliers de transformations) ═══════════════
   makeFig : n sommets tirés par o.sample(), dont l'image o.map(P) reste sur la feuille.
   Renvoie G (figure de départ) et une variante {T,req,poly} (figure image attendue). */
function makeFig(o){
  const {W,H}=o,m=o.m||12,n=o.n,names=o.names||'ABCDE';
  for(let tries=0;tries<700;tries++){
    let pts=[];
    for(let g=0;g<400&&pts.length<n;g++){
      const P=o.sample();const Q=o.map(P);
      if(!inBoard(P,W,H,m)||!inBoard(Q,W,H,m))continue;
      if(pts.some(q=>dist(q,P)<(o.minD||18)))continue;
      if(o.okPt&&!o.okPt(P,Q))continue;
      pts.push(P);
    }
    if(pts.length<n)continue;
    let edges=[];
    if(n>=3){pts=sortAround(pts);if(!nicePoly(pts,o.poly))continue;for(let i=0;i<n;i++)edges.push([i,(i+1)%n]);(o.diag||[]).forEach(e=>edges.push(e));}
    else if(n===2){if(dist(pts[0],pts[1])<(o.minSeg||24))continue;edges=[[0,1]];}
    const imgs=pts.map(o.map);
    if(imgs.some(q=>!inBoard(q,W,H,m)))continue;
    if(o.sepImg!==false&&imgs.some(q=>pts.some(p=>dist(p,q)<(o.sepImg||10))))continue;
    if(o.ok&&!o.ok(pts,imgs))continue;
    const G={pts:pts.map((p,i)=>({x:p.x,y:p.y,label:names[i]})),edges,polys:n>=3?[pts.map(p=>V(p.x,p.y))]:[]};
    const T=imgs.map((q,i)=>({x:q.x,y:q.y,label:names[i]+PR,src:G.pts[i]}));
    const req=edges.map(([i,j])=>({a:V(imgs[i].x,imgs[i].y),b:V(imgs[j].x,imgs[j].y),name:`[${names[i]}${PR}${names[j]}${PR}]`}));
    return{G,variants:[{T,req,poly:n>=3?[imgs.map(q=>V(q.x,q.y))]:[]}]};
  }
  return null;
}
/* makeCircle : un cercle de centre « name » et son image (rayon multiplié par |o.k|) */
function makeCircle(o){
  const {W,H}=o,m=o.m||10,k=Math.abs(o.k||1),name=o.name||'I';
  for(let tries=0;tries<500;tries++){
    const P=o.sample(),r=o.r?o.r():rnd(9,19),Q=o.map(P),r2=r*k;
    if(!inBoard(P,W,H,m+r)||!inBoard(Q,W,H,m+r2))continue;
    if(o.ok&&!o.ok(P,Q,r,r2))continue;
    if(dist(P,Q)<r+r2+6)continue;
    return{G:{pts:[],edges:[],circles:[{cx:P.x,cy:P.y,r,center:name,label:'(C)'}],polys:[]},
      variants:[{T:[{x:Q.x,y:Q.y,label:name+PR,src:{x:P.x,y:P.y,label:name}}],req:[],circ:[{cx:Q.x,cy:Q.y,r:r2,name:'(C'+PR+')',label:'(C'+PR+')'}]}]};
  }
  return null;
}

/* API publique */
window.Atelier={
  start,
  geo:{D,V,add,sub,mul,dot,crs,len,dist,norm,dirA,angOf,wrap180,rnd,rndi,pick,clamp,fmt,fmtN,f2,PR,mid,centroid,projLine,rotS,rotAround,distDroite,distSeg,projSeg,vAngle,inBoard,polyArea,nicePoly,sortAround,segX},
  makeFig,makeCircle,
  catalog:CATALOG,hub:HUB,logo:LOGO,
  /* outils de test (utilisés par les tests automatiques) */
  _t:{construire,bilanMethode,noteEdges,noteLen,startTuto,offerTuto,endTuto,tuGo,get TU(){return TU;},S,addPoint,addSeg,addLine,addArc,validate,evaluate,hint,showCorrection,newExercise,openLevel,goHome,toggleInstr,snapPt,proSnap,undo,redo,lineCovered,circleCovered,rulerG,toS,get dim(){return S.dim;}}
};
})();
