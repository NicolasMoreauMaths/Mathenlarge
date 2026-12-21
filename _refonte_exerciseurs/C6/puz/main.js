const PI=Math.PI;
function rad(d){return d*PI/180}

/* Les 12 pièces du professeur (données, réponses et propositions inchangées) */
const PIECES=[
  {id:1,angle:35,hyp:10,find:"opp",q:"Calcule le côté opposé à l'angle",answer:5.7,wrongs:[8.2,4.2,3.5]},
  {id:2,angle:50,adj:8,find:"opp",q:"Calcule le côté opposé à l'angle",answer:9.5,wrongs:[6.1,5.1,12.4]},
  {id:3,angle:42,hyp:15,find:"adj",q:"Calcule le côté adjacent à l'angle",answer:11.1,wrongs:[10.0,7.5,13.2]},
  {id:4,angle:28,adj:12,find:"hyp",q:"Calcule l'hypoténuse",answer:13.6,wrongs:[10.8,15.2,6.4]},
  {id:5,angle:60,hyp:14,find:"adj",q:"Calcule le côté adjacent à l'angle",answer:7.0,wrongs:[12.1,9.9,4.0]},
  {id:6,angle:0,opp:6,hyp:10,find:"angle",q:"Calcule la mesure de l'angle α",answer:36.9,wrongs:[53.1,30.0,42.0]},
  {id:7,angle:0,opp:7,adj:9,find:"angle",q:"Calcule la mesure de l'angle α",answer:37.9,wrongs:[52.1,45.0,28.4]},
  {id:8,angle:55,adj:6,find:"opp",q:"Calcule le côté opposé à l'angle",answer:8.6,wrongs:[4.9,3.4,10.5]},
  {id:9,angle:40,hyp:20,find:"opp",q:"Calcule le côté opposé à l'angle",answer:12.9,wrongs:[15.3,10.0,8.4]},
  {id:10,angle:0,adj:8,hyp:11,find:"angle",q:"Calcule la mesure de l'angle α",answer:43.3,wrongs:[46.7,36.9,55.2]},
  {id:11,angle:33,opp:5,find:"hyp",q:"Calcule l'hypoténuse",answer:9.2,wrongs:[6.1,7.5,12.3]},
  {id:12,angle:48,hyp:18,find:"adj",q:"Calcule le côté adjacent à l'angle",answer:12.0,wrongs:[13.4,8.9,15.6]},
];
/* triangle ABC rectangle en C, angle α en A : hypoténuse AB, opposé BC, adjacent AC */
const NAME={hyp:'AB',opp:'BC',adj:'AC'};
const ROLE={hyp:"l'hypoténuse",opp:"le côté opposé à α",adj:"le côté adjacent à α"};
const FN={sin:['opp','hyp'],cos:['adj','hyp'],tan:['opp','adj']};
const MNEMO={sin:'S·O·H',cos:'C·A·H',tan:'T·O·A'};
const F={sin:x=>Math.sin(rad(x)),cos:x=>Math.cos(rad(x)),tan:x=>Math.tan(rad(x))};
const AF={sin:x=>Math.asin(x)*180/PI,cos:x=>Math.acos(x)*180/PI,tan:x=>Math.atan(x)*180/PI};
function nb(v){return String(v).replace('.',',');}
function fr(a,b){return '<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>';}
function r1(v){return Math.round(v*10)/10;}

function info(p){
  const given=['hyp','opp','adj'].filter(k=>p[k]!==undefined);
  let fn;
  if(p.find==='angle'){fn=Object.keys(FN).find(f=>FN[f].every(k=>given.includes(k)));}
  else{const K=given[0];fn=Object.keys(FN).find(f=>FN[f].includes(K)&&FN[f].includes(p.find));}
  return {given,fn};
}
/* triangle complet (pour un dessin à l'échelle) */
function fullTri(p){
  let a=p.angle;const g=info(p);
  if(p.find==='angle'){const [n,d]=FN[g.fn];a=AF[g.fn](p[n]/p[d]);}
  let adj,opp;
  if(p.adj!==undefined){adj=p.adj;opp=adj*Math.tan(rad(a));}
  else if(p.hyp!==undefined){adj=p.hyp*Math.cos(rad(a));opp=p.hyp*Math.sin(rad(a));}
  else{opp=p.opp;adj=opp/Math.tan(rad(a));}
  return {a,adj,opp};
}
function drawTriangle(p){
  const T=fullTri(p),W=300,H=196;
  const s=Math.min(200/T.adj,128/T.opp);
  const w=T.adj*s,h=T.opp*s,ox=(W-w)/2-14,ax=ox,ay=158,cx=ox+w,cy=158,bx=cx,by=158-h;
  const lab=k=>p.find===k?'?':(p[k]!==undefined?nb(p[k])+' cm':'');
  const cls=k=>'t-l'+(p.find===k?' unk':'');
  let s2='<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Triangle ABC rectangle en C">';
  s2+='<polygon points="'+ax+','+ay+' '+cx+','+cy+' '+bx+','+by+'" class="t-poly"/>';
  s2+='<rect x="'+(cx-12)+'" y="'+(cy-12)+'" width="12" height="12" class="t-ra"/>';
  const R=30,ea=rad(T.a);
  s2+='<path d="M'+(ax+R)+','+ay+' A'+R+','+R+' 0 0,0 '+(ax+R*Math.cos(ea)).toFixed(1)+','+(ay-R*Math.sin(ea)).toFixed(1)+'" class="t-arc"/>';
  const lx=ax+(R+10)*Math.cos(ea/2),ly=ay-(R+10)*Math.sin(ea/2)+5;
  s2+='<text x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" class="t-a'+(p.find==='angle'?' unk':'')+'">'+(p.find==='angle'?'α = ?':'α = '+p.angle+'°')+'</text>';
  s2+='<text x="'+(ax-8)+'" y="'+(ay+16)+'" class="t-v">A</text><text x="'+(cx+4)+'" y="'+(cy+16)+'" class="t-v">C</text><text x="'+(bx+4)+'" y="'+(by-4)+'" class="t-v">B</text>';
  const hl=lab('hyp'),ol=lab('opp'),al=lab('adj');
  if(al)s2+='<text x="'+((ax+cx)/2)+'" y="'+(ay+20)+'" text-anchor="middle" class="'+cls('adj')+'">'+al+'</text>';
  if(ol)s2+='<text x="'+(bx+8)+'" y="'+((by+cy)/2+5)+'" class="'+cls('opp')+'">'+ol+'</text>';
  if(hl){const mx=(ax+bx)/2,my=(ay+by)/2,ang=-Math.atan2(h,w)*180/PI;const nx=mx-10*Math.sin(-ang*PI/180),ny=my-10*Math.cos(-ang*PI/180);
    s2+='<text x="'+nx.toFixed(1)+'" y="'+ny.toFixed(1)+'" text-anchor="middle" class="'+cls('hyp')+'" transform="rotate('+ang.toFixed(1)+','+nx.toFixed(1)+','+ny.toFixed(1)+')">'+hl+'</text>';}
  return s2+'</svg>';
}

/* ── correction rédigée comme dans la leçon ── */
function correction(p){
  const g=info(p),f=g.fn,[n,d]=FN[f];
  let h='<div class="lbl">Correction :</div>';
  h+='On a : le triangle ABC est rectangle en C.<br>';
  if(p.find==='angle'){
    h+='Or : '+f+'(α) = '+fr(NAME[n],NAME[d])+' = '+fr(nb(p[n]),nb(p[d]))+'<br>';
    h+='α = arc'+f+'('+fr(nb(p[n]),nb(p[d]))+')<br>';
    h+='α ≈ <b>'+nb(p.answer)+'°</b><br>Donc : α mesure environ '+nb(p.answer)+'°.';
  }else{
    const X=NAME[p.find],K=g.given[0],v=nb(p[K]),a=p.angle;
    const num=n===p.find;
    h+='Or : '+f+'(α) = '+fr(NAME[n],NAME[d])+'<br>';
    h+=fr(f+'('+a+'°)','1')+' = '+(num?fr('<span class="unkc">'+X+'</span>',v):fr(v,'<span class="unkc">'+X+'</span>'))+'<br>';
    h+='<span class="unkc">'+X+'</span> = '+(num?f+'('+a+'°) × '+v+' ÷ 1':v+' × 1 ÷ '+f+'('+a+'°)')+'<br>';
    h+='<span class="unkc">'+X+'</span> ≈ <b>'+nb(p.answer)+'</b><br>Donc : '+X+' mesure environ '+nb(p.answer)+' cm.';
  }
  return h;
}
/* ── diagnostic d'une proposition fausse (sans donner la réponse) ── */
function diagnose(p,w){
  const g=info(p),fc=g.fn,eq=(x)=>Math.abs(r1(x)-w)<0.051;
  if(p.find==='angle'){
    const [n,d]=FN[fc];
    if(eq(90-p.answer))return "Ce nombre est la mesure de l'<b>autre angle aigu</b> (en B). Vérifie quel côté est en face de α.";
    const r=p[n]/p[d];
    for(const f of Object.keys(AF))for(const x of [r,1/r]){if(f!=='tan'&&x>1)continue;if(!eq(AF[f](x)))continue;
      if(f!==fc)return 'On dirait que tu as utilisé <b>arc'+f+'</b>. Or on connaît '+NAME[n]+' ('+ROLE[n]+') et '+NAME[d]+' ('+ROLE[d]+') → c\'est le <b>'+fc+'</b> ('+MNEMO[fc]+'), donc arc'+fc+'.';
      return 'Bonne fonction (arc'+fc+'), mais le rapport est à l\'envers : '+fc+'(α) = '+NAME[n]+' ÷ '+NAME[d]+'.';}
    return 'On connaît '+NAME[n]+' ('+ROLE[n]+') et '+NAME[d]+' ('+ROLE[d]+') → on utilise le <b>'+fc+'</b> ('+MNEMO[fc]+'), puis arc'+fc+' (touche '+fc+'⁻¹). Vérifie que la calculatrice est en degrés.';
  }
  const K=g.given[0],v=p[K],X=p.find,num=FN[fc][0]===X;
  for(const f of Object.keys(F)){
    const m=v*F[f](p.angle),dv=v/F[f](p.angle);
    if(eq(m)||eq(dv)){
      const op=eq(m)?'×':'÷';
      if(f!==fc)return 'On dirait que tu as calculé '+nb(v)+' '+op+' '+f+'('+p.angle+'°) : ce n\'est pas le bon rapport. On connaît '+NAME[K]+' ('+ROLE[K]+') et on cherche '+NAME[X]+' ('+ROLE[X]+') → <b>'+fc+'</b> ('+MNEMO[fc]+').';
      return 'Bonne fonction (le '+fc+'), mais le produit en croix est à l\'envers : '+NAME[X]+' est au '+(num?'<b>numérateur</b>, donc on multiplie':'<b>dénominateur</b>, donc on divise')+'.';
    }
  }
  return 'Repère les côtés : on connaît '+NAME[K]+' ('+ROLE[K]+'), on cherche '+NAME[X]+' ('+ROLE[X]+') → on utilise le <b>'+fc+'</b> ('+MNEMO[fc]+'). Vérifie que la calculatrice est en degrés.';
}

/* ── pièces de puzzle (forme découpée) ── */
const S=120,COLS=4,ROWS=3;
const HT=[[1,-1,1,-1],[-1,1,-1,1]];   // bord sous la ligne r : +1 = languette vers le bas
const VT=[[1,-1,1],[-1,1,-1],[1,-1,1]]; // bord à droite de la colonne c : +1 = languette vers la droite
function edge(x1,y1,x2,y2,sg){
  if(!sg)return ' L'+x2+','+y2;
  const dx=(x2-x1)/S,dy=(y2-y1)/S,nx=dy*sg,ny=-dx*sg;
  const P=(u,v)=>(x1+dx*S*u+nx*S*v).toFixed(1)+','+(y1+dy*S*u+ny*S*v).toFixed(1);
  return ' L'+P(.37,0)+' C'+P(.42,.06)+' '+P(.28,.22)+' '+P(.5,.22)+' C'+P(.72,.22)+' '+P(.58,.06)+' '+P(.63,0)+' L'+x2+','+y2;
}
function piecePath(r,c){
  const x=c*S,y=r*S;
  const top=r>0?-HT[r-1][c]:0,right=c<COLS-1?VT[r][c]:0,bottom=r<ROWS-1?HT[r][c]:0,left=c>0?-VT[r][c-1]:0;
  return 'M'+x+','+y+edge(x,y,x+S,y,top)+edge(x+S,y,x+S,y+S,right)+edge(x+S,y+S,x,y+S,bottom)+edge(x,y+S,x,y,left)+' Z';
}

/* ── état ── */
let solved=new Set(),selSlot=-1,wrongs={},firstOk=0;

function buildGrid(){
  const g=document.getElementById('covers');let s='';
  for(let i=0;i<12;i++){const r=Math.floor(i/COLS),c=i%COLS,id=i+1;
    const cx=c*S+S/2,cy=r*S+S/2;
    s+='<g class="pc'+(solved.has(id)?' gone':'')+'" id="slot'+id+'" data-id="'+id+'" role="button" tabindex="0" aria-label="Pièce '+id+'" style="transform-origin:'+cx+'px '+cy+'px">'+
      '<path d="'+piecePath(r,c)+'"/><path class="grain" d="M'+(c*S+18)+','+(cy-22)+' q30,-8 60,0 t24,4 M'+(c*S+14)+','+(cy+26)+' q34,6 70,-2"/>'+
      '<text x="'+cx+'" y="'+cy+'">'+id+'</text></g>';}
  g.innerHTML=s;
  g.querySelectorAll('.pc').forEach(el=>{const id=+el.dataset.id;
    el.addEventListener('click',()=>{if(!solved.has(id))selectSlot(id,true);});
    el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!solved.has(id)){e.preventDefault();selectSlot(id,true);}});});
}
function mobile(){return window.innerWidth<=820;}
function selectSlot(id,scroll){
  selSlot=id;
  document.querySelectorAll('.pc').forEach(s=>s.classList.toggle('sel',+s.dataset.id===id));
  const sl=document.getElementById('slot'+id);sl.parentNode.appendChild(sl); // au premier plan
  document.getElementById('pempty').style.display='none';
  document.getElementById('final').classList.remove('vis');
  document.getElementById('pcontent').style.display='block';
  const p=PIECES[id-1];
  document.getElementById('pbadge').textContent='Pièce '+id;
  const st=document.getElementById('pstate');st.textContent=(wrongs[id]&&wrongs[id].size)?'déjà essayée':'à résoudre';
  document.getElementById('triWrap').innerHTML=drawTriangle(p);
  const tgt=p.find==='angle'?'':' '+NAME[p.find]+',';
  document.getElementById('question').innerHTML=(p.find==='angle'?'Calcule la mesure de l\'angle α':p.find==='hyp'?'Calcule AB, l\'hypoténuse':'Calcule '+NAME[p.find]+', '+ROLE[p.find])+' (arrondir au dixième)';
  const fb=document.getElementById('fb');fb.className='fb';fb.innerHTML='';
  if(wrongs[id]&&wrongs[id].size>=2)showCorr(p);
  buildQCM(p);
  if(scroll&&mobile())document.getElementById('panel').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}
function buildQCM(p){
  const qcm=document.getElementById('qcm');qcm.innerHTML='';
  const L=['A','B','C','D'];
  let choices=[{val:p.answer,correct:true}];
  p.wrongs.forEach(w=>choices.push({val:w,correct:false}));
  choices.sort((a,b)=>((a.val*1e3+p.id*7)%97)-((b.val*1e3+p.id*7)%97));
  const unit=p.find==="angle"?"°":" cm",W=wrongs[p.id]||new Set(),done=solved.has(p.id);
  choices.forEach((ch,i)=>{
    const btn=document.createElement('button');
    let cls='qb';
    if(W.has(ch.val))cls+=' ko';
    if(ch.correct&&done)cls+=' ok';
    else if(ch.correct&&W.size>=2)cls+=' show';
    btn.className=cls;btn.disabled=done||W.has(ch.val);
    btn.innerHTML='<span class="lt">'+L[i]+'</span><span>'+nb(ch.val)+unit+'</span>';
    btn.addEventListener('click',()=>submitAnswer(p.id,ch.val,ch.correct));
    qcm.appendChild(btn);
  });
}
function showCorr(p,extra){
  const fb=document.getElementById('fb');
  fb.className='fb vis ko';
  fb.innerHTML=(extra||'<div class="fb-t">Voici la méthode pour cette pièce :</div>')+'<div class="corr">'+correction(p)+'</div>';
}
function submitAnswer(id,val,correct){
  const p=PIECES[id-1],fb=document.getElementById('fb');
  if(!wrongs[id])wrongs[id]=new Set();
  if(correct){
    if(!wrongs[id].size)firstOk++;
    solved.add(id);
    const sl=document.getElementById('slot'+id);sl.classList.remove('sel');
    requestAnimationFrame(()=>{sl.style.transform='translate(0,-14px) scale(1.06) rotate(-4deg)';sl.classList.add('gone');});
    document.getElementById('pstate').textContent='posée ✓';
    fb.className='fb vis ok';
    const nxt=nextFree(id);
    fb.innerHTML='<div class="fb-t">✅ Bravo ! La pièce '+id+' est retirée.</div>'+(wrongs[id].size?'<div class="corr">'+correction(p)+'</div>':'')+
      (nxt?'<button class="next" id="nextBtn">Pièce suivante ('+nxt+') →</button>':'');
    if(nxt)document.getElementById('nextBtn').onclick=()=>selectSlot(nxt,false);
    buildQCM(p);updateProgress();
    if(mobile()&&solved.size<12)setTimeout(()=>document.getElementById('boardCard').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}),900);
  }else{
    wrongs[id].add(val);
    const sl=document.getElementById('slot'+id);sl.classList.add('wrong','tried');setTimeout(()=>sl.classList.remove('wrong'),400);
    document.getElementById('pstate').textContent='déjà essayée';
    if(wrongs[id].size===1){fb.className='fb vis ko';fb.innerHTML='<div class="fb-t">❌ Pas tout à fait.</div>'+diagnose(p,val);}
    else showCorr(p,'<div class="fb-t">❌ Ce n\'est toujours pas ça. '+diagnose(p,val)+'</div>');
    buildQCM(p);
  }
}
function nextFree(id){for(let k=1;k<=12;k++){const j=(id-1+k)%12+1;if(!solved.has(j))return j;}return 0;}
function updateProgress(){
  const n=solved.size;
  document.getElementById('progress').innerHTML='<b>'+n+'</b>/12 pièces';
  document.getElementById('progressFill').style.width=(n/12*100)+'%';
  if(n===12){
    document.getElementById('boardCard').classList.add('done');
    setTimeout(()=>{document.getElementById('pcontent').style.display='none';
      document.getElementById('finalTxt').textContent='Le paysage est entièrement dévoilé. Pièces trouvées du premier coup : '+firstOk+'/12.';
      document.getElementById('final').classList.add('vis');
      if(mobile())document.getElementById('boardCard').scrollIntoView({behavior:'smooth',block:'start'});},1200);
  }
}
function razAll(){
  solved=new Set();wrongs={};selSlot=-1;firstOk=0;
  document.getElementById('boardCard').classList.remove('done');
  document.getElementById('final').classList.remove('vis');
  document.getElementById('pempty').style.display='block';
  document.getElementById('pcontent').style.display='none';
  updateProgress();buildGrid();
}
function toggleFormulas(){document.getElementById('modalOverlay').classList.toggle('show')}
document.getElementById('modalOverlay').addEventListener('click',function(e){if(e.target===this)toggleFormulas()});
function toggleCalc(){document.getElementById('calcOverlay').classList.toggle('show')}
document.getElementById('calcOverlay').addEventListener('click',function(e){if(e.target===this)toggleCalc()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));}});

/* ── calculatrice (celle de l'original ; affichage avec virgule) ── */
var cMode='deg',cCur='0',cExpr='',cEvaled=false;
function cDisp(){document.getElementById('calcScreen').textContent=cCur.replace(/\./g,',');document.getElementById('calcExpr').innerHTML=(cExpr||'&nbsp;').replace(/\./g,',');}
function setMode(m){cMode=m;document.getElementById('modeDeg').classList.toggle('active',m==='deg');document.getElementById('modeRad').classList.toggle('active',m==='rad');document.getElementById('modeLabel').textContent='Mode : '+(m==='deg'?'degrés':'radians');}
var cMap={'sin(':'sin(','cos(':'cos(','tan(':'tan(','asin(':'sin⁻¹(','acos(':'cos⁻¹(','atan(':'tan⁻¹(','sqrt(':'√(','pi':'π','*':'×','/':'÷','-':'−'};
function cIn(v){
  if(cEvaled){if(/^[0-9.]$/.test(v)||v==='pi'){cCur='';cExpr='';}cEvaled=false;}
  if(cCur==='0'&&v!=='.'){cCur='';cExpr='';}
  var d=cMap[v]!==undefined?cMap[v]:v;
  cExpr+=d; cCur+=(v==='pi'?'π':v); cDisp();
}
function cDel(){if(cEvaled){cClr();return;}var tk=['asin(','acos(','atan(','sin(','cos(','tan(','sqrt('];var r=false;for(var i=0;i<tk.length;i++){if(cCur.endsWith(tk[i])){cCur=cCur.slice(0,-tk[i].length);cExpr=cExpr.slice(0,-(cMap[tk[i]]||tk[i]).length);r=true;break;}}if(!r){cCur=cCur.slice(0,-1)||'0';cExpr=cExpr.slice(0,-1)||'';}if(!cCur)cCur='0';cDisp();}
function cClr(){cCur='0';cExpr='';cEvaled=false;cDisp();}
function cAC(){cClr();}
function cPM(){if(cCur.startsWith('-'))cCur=cCur.slice(1);else if(cCur!=='0')cCur='-'+cCur;cExpr=cCur;cDisp();}
function cPct(){try{var v=cEval(cCur);cCur=String(Math.round(v/100*1e10)/1e10);cExpr=cCur+'%';cDisp();}catch(e){}}
function toR(x){return cMode==='deg'?x*Math.PI/180:x;}
function toD(x){return cMode==='deg'?x*180/Math.PI:x;}
function cEval(raw){
  var s=raw.replace(/π/g,'Math.PI').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
  s=s.replace(/asin\(/g,'_as(').replace(/acos\(/g,'_ac(').replace(/atan\(/g,'_at(');
  s=s.replace(/sin\(/g,'_s(').replace(/cos\(/g,'_c(').replace(/tan\(/g,'_t(');
  s=s.replace(/sqrt\(/g,'Math.sqrt(').replace(/\^/g,'**');
  var _s=function(x){return Math.sin(toR(x));};
  var _c=function(x){return Math.cos(toR(x));};
  var _t=function(x){return Math.tan(toR(x));};
  var _as=function(x){return toD(Math.asin(x));};
  var _ac=function(x){return toD(Math.acos(x));};
  var _at=function(x){return toD(Math.atan(x));};
  return (new Function('_s','_c','_t','_as','_ac','_at','return '+s+';'))(_s,_c,_t,_as,_ac,_at);
}
function cEq(){
  try{var r=cEval(cCur);if(!isFinite(r)){cExpr=cCur+' =';cCur='Erreur';cEvaled=true;cDisp();return;}cExpr=cCur+' =';cCur=String(Math.round(r*1e10)/1e10);cEvaled=true;}
  catch(e){cExpr=cCur+' =';cCur='Erreur';cEvaled=true;}
  cDisp();
}
/* thème */
(function(){const b=document.getElementById('themeBtn');
  const paint=()=>{b.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';};
  b.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('mathenlarge-theme',t);}catch(e){}paint();};paint();})();
buildGrid();
