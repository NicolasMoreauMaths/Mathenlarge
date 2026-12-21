/* ═══════ CARTE DU PARCOURS (commune) ═══════ */
let _tokPrev=null;
function mapPts(N){
  const per=N===7?4:5,W=360,mx=42,top=56,gy=92;const pts=[];
  for(let i=0;i<N;i++){const r=Math.floor(i/per),c=i%per;const x0=per>1?mx+c*(W-2*mx)/(per-1):W/2;pts.push({x:r%2?W-x0:x0,y:top+r*gy,r});}
  const rows=Math.ceil(N/per),last=pts[N-1];
  const start={x:6,y:top-2},end={x:last.r%2?Math.max(10,last.x-40):Math.min(350,last.x+40),y:last.y};
  return {pts,start,end,W,H:top+(rows-1)*gy+66};
}
function crPath(P){let d='M'+P[0].x+','+P[0].y;
  for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    const c1={x:p1.x+(p2.x-p0.x)/6,y:p1.y+(p2.y-p0.y)/6},c2={x:p2.x-(p3.x-p1.x)/6,y:p2.y-(p3.y-p1.y)/6};
    d+=' C'+c1.x.toFixed(1)+','+c1.y.toFixed(1)+' '+c2.x.toFixed(1)+','+c2.y.toFixed(1)+' '+p2.x+','+p2.y;}
  return d;}
function renderMap(){drawMap(document.getElementById('mapSvg'),MAPV(),true);}
function previewMap(el,N){drawMap(el,{N,cur:-1,path:[],rem:[],remI:0,inRem:false,finished:false,ok:0,ko:0,remCt:0},false);}
function drawMap(w,V,live){
  const N=V.N,L=mapPts(N),T=MAPT;
  let s='<svg viewBox="0 0 '+L.W+' '+L.H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carte du parcours">';
  s+=T.bg(L);
  const all=[L.start,...L.pts,L.end];
  s+=T.route(crPath(all),L);
  // portion déjà parcourue
  const k=V.finished?all.length:V.cur+2;
  if(live&&k>=2)s+=T.trail(crPath(all.slice(0,k)));
  s+=T.start(L.start)+T.end(L.end,V.finished);
  for(let i=0;i<N;i++){const st=V.path[i]?V.path[i].status:'pending';if(st==='fail')V.path[i].wasFail=true;}
  // détours de remédiation
  for(let i=0;i<N;i++){const p=L.pts[i];const act=i===V.cur&&V.inRem;
    if(!(V.path[i]&&V.path[i].wasFail)&&!act)continue;
    s+=T.detour(p,act,act?V.rem.map(r=>r.status):null,act?V.remI:-1);}
  for(let i=0;i<N;i++){const p=L.pts[i];const st=V.path[i]?V.path[i].status:'pending';
    const cur=i===V.cur&&!V.inRem&&!V.finished;
    s+=T.station(p,i,cur?'cur':st,V.path[i]&&V.path[i].wasFail);}
  // jeton
  if(!live){w.innerHTML=s+'</svg>';return;}
  let tp;if(V.finished){const q=L.pts[N-1];tp={x:(q.x*2+L.end.x)/3,y:q.y};}else if(V.inRem){const p=L.pts[V.cur],ro=T.remOff||{dx:14,dy:44};tp={x:p.x+(V.remI?ro.dx:-ro.dx),y:p.y+ro.dy};}else tp=L.pts[Math.min(V.cur,N-1)];
  const tr='translate('+tp.x+'px,'+(tp.y-22)+'px)';
  s+='<g class="tok" id="tok" style="transform:'+tr+'">'+T.token()+'</g>';
  s+='</svg>';
  w.innerHTML=s;
  const tk=document.getElementById('tok');
  if(_tokPrev&&tk&&!matchMedia('(prefers-reduced-motion: reduce)').matches){tk.style.transition='none';tk.style.transform=_tokPrev;tk.getBoundingClientRect();tk.style.transition='';requestAnimationFrame(()=>requestAnimationFrame(()=>{tk.style.transform=tr;}));}
  _tokPrev=tr;
  document.getElementById(MAPSTAT).innerHTML='<span class="pill pill-g">✓ '+V.ok+'</span><span class="pill pill-r">✗ '+V.ko+'</span>'+(V.remCt?'<span class="pill pill-o">↩ '+V.remCt+'</span>':'');
}
function firstTry(path){return path.filter(p=>p.status==='success'&&!p.wasFail).length;}
/* thème clair / sombre */
(function(){const b=document.getElementById('themeBtn');if(!b)return;
  const paint=()=>{b.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';};
  b.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('mathenlarge-theme',t);}catch(e){}paint();};paint();})();
