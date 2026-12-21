name='3eme_ch6_exerciseur7'
o=open(ORIG+name+'.html',encoding='utf8').read()
sc=main_script(o)
# KaTeX (CDN) supprimé : rendu HTML maison des mêmes chaînes
sc=rep(sc,"function rk(el,t){if(typeof katex!=='undefined')katex.render(t,el,{throwOnError:false});else el.textContent=t;}",
"""function tx(t){
  let s=String(t).replace(/\\\\Large\\s*/g,'').replace(/\\\\cdot|\\\\times/g,'×').replace(/x\\^2/g,'x²').replace(/-/g,'−');
  s=s.replace(/([^\\s(\\u0028{])([+−])/g,'$1 $2 ').replace(/([+])(?=\\S)/g,'$1 ');
  s=s.replace(/\\\\textcolor\\{#c0392b\\}\\{([^{}]*)\\}/g,'<span class="f1">$1</span>').replace(/\\\\textcolor\\{#4a90c4\\}\\{([^{}]*)\\}/g,'<span class="f2">$1</span>').replace(/\\\\boxed\\{([^{}]*)\\}/g,'<span class="boxed">$1</span>');
  s=s.replace(/\\s+/g,' ').replace(/x(?![^<]*>)/g,'<i>x</i>');
  return s;}
function rk(el,t){el.innerHTML=tx(t);}""")
sc=rep(sc,"function rkd(el,t){if(typeof katex!=='undefined')katex.render(t,el,{throwOnError:false,displayMode:true});else el.textContent=t;}","function rkd(el,t){el.innerHTML=tx(t);}")
# saisie : accepter le vrai signe moins et les espaces insécables
sc=rep(sc,"function parsePoly(s){s=s.replace(/\\s/g,'')","function parsePoly(s){s=s.replace(/[−–]/g,'-').replace(/\\s/g,'')")
# ancienne carte remplacée par la carte commune
sc=cut(sc,"/* ═════════════ SVG MAP ═════════════ */","/* ═════════════ SETUP ═════════════ */")
sc=rep(sc,"function startGame(){","function startGame(){\n  _tokPrev=null;")
sc=rep(sc,"""document.getElementById('restartBtn').addEventListener('click',()=>{""","""document.getElementById('restartBtn').addEventListener('click',()=>{previewMap(document.getElementById('setupArt'),+document.querySelector('.setup-opt.active').dataset.n);""")
# correction : selon la méthode choisie, rédigée comme dans la leçon (× et parenthèses autour des négatifs)
a=sc.index("function showCorr(){");b=sc.index("/* ═════════════ NEXT")
sc=sc[:a]+r"""function showCorr(){
  const p=curProb,box=document.getElementById('fbC'),st=document.getElementById('fbCS');
  function ts(co,x){if(x){if(co===1)return'x';if(co===-1)return'-x';return co+'x';}return''+co;}
  function fmt(v,va){if(v===0)return'0';if(va==='')return''+v;if(v===1)return va;if(v===-1)return'-'+va;return v+va;}
  const aL=ts(p.a,true),cL=ts(p.c,true),wn=v=>v<0?'('+v+')':''+v;
  const t1=fmt(p.ac,'x^2'),t2=fmt(p.ad,'x'),t3=fmt(p.bc,'x'),t4=''+p.bd,sg=v=>v<0?'':'+';
  let h='';
  if(meth===1){
    h+='<div class="cor-l">On place les termes du <span class="f1">1er facteur</span> en ligne, ceux du <span class="f2">2e facteur</span> en colonne :</div>';
    h+='<table class="cor-tab"><tr><th>×</th><th class="f2">'+tx(cL)+'</th><th class="f2">'+tx(''+p.d)+'</th></tr>'+
       '<tr><th class="f1">'+tx(aL)+'</th><td>'+tx(t1)+'</td><td>'+tx(t2)+'</td></tr>'+
       '<tr><th class="f1">'+tx(''+p.b)+'</th><td>'+tx(t3)+'</td><td>'+tx(t4)+'</td></tr></table>';
  } else {
    h+='<div>'+tx(`= \\textcolor{#c0392b}{${wn(aL)}}\\times\\textcolor{#4a90c4}{${cL}} + \\textcolor{#c0392b}{${wn(aL)}}\\times\\textcolor{#4a90c4}{${wn(p.d)}} + \\textcolor{#c0392b}{${wn(p.b)}}\\times\\textcolor{#4a90c4}{${cL}} + \\textcolor{#c0392b}{${wn(p.b)}}\\times\\textcolor{#4a90c4}{${wn(p.d)}}`)+'</div>';
  }
  h+='<div>'+tx(`= ${t1} ${sg(p.ad)}${t2} ${sg(p.bc)}${t3} ${sg(p.bd)}${t4}`)+'</div>';
  if(p.ad!==0&&p.bc!==0)h+='<div class="cor-rg">'+tx(`Termes en x : ${p.ad}x ${p.bc>=0?'+ ':'- '}${Math.abs(p.bc)}x = ${p.xCoeff}x`)+'</div>';
  h+='<div>'+tx(`= \\boxed{${p.reducedRaw}}`)+'</div>';
  st.innerHTML=h;box.classList.add('vis');
}

"""+sc[b:]
# bilan : vocabulaire de la chasse au trésor, « du 1er coup » corrigé
sc=rep(sc,"if(totKo===0){e='🌳';t='Parcours parfait !';","if(totKo===0){e='💰';t='Trésor trouvé sans faute !';")
sc=rep(sc,"else if(totKo<=1){e='🌿';","else if(totKo<=1){e='🏴‍☠️';")
sc=rep(sc,"e='🌱';t='Bien !'","e='🧭';t='Bien !'")
sc=rep(sc,"e='🌰';t='Courage !'","e='⚓';t='Courage !'")
sc=rep(sc,"`<span class=\"sc-b g\">✓ ${totOk}/${TOTAL} du 1er coup</span>","`<span class=\"sc-b g\">✓ ${firstTry(mainPath)}/${TOTAL} du 1er coup</span>")
# Entrée sur l'écran d'accueil ou le bilan : ne rien faire
sc=rep(sc,"document.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(done)doNxt();else doVal();}});",
"document.addEventListener('keydown',e=>{if(e.key==='Enter'){if(document.getElementById('exCard').classList.contains('hidden'))return;e.preventDefault();if(done)doNxt();else doVal();}});")
sc=rep(sc,"(function w(){if(typeof katex!=='undefined')rk(document.getElementById('recapF'),'(\\\\textcolor{#c0392b}{a+b})(\\\\textcolor{#4a90c4}{c+d})');else setTimeout(w,80);})();",
"rk(document.getElementById('recapF'),'(\\\\textcolor{#c0392b}{a+b})(\\\\textcolor{#4a90c4}{c+d})');")
sc+=r'''
/* clavier d'appoint (téléphone) : insère x², x, +, − dans la dernière case utilisée */
let _lastMI=null;
document.addEventListener('focusin',e=>{if(e.target.classList&&e.target.classList.contains('mi'))_lastMI=e.target;});
document.querySelectorAll('.kp').forEach(b=>{b.addEventListener('pointerdown',e=>e.preventDefault());b.addEventListener('click',()=>{
  const i=(_lastMI&&!_lastMI.disabled&&document.body.contains(_lastMI))?_lastMI:document.getElementById('finalI');if(i.disabled)return;
  const v=b.dataset.k,s=i.selectionStart??i.value.length,en=i.selectionEnd??s;i.value=i.value.slice(0,s)+v+i.value.slice(en);i.focus();i.setSelectionRange(s+v.length,s+v.length);});});
function MAPV(){return {N:TOTAL,cur:curIdx,path:mainPath,rem:remPath,remI,inRem,finished:curIdx>=TOTAL,ok:totOk,ko:totKo,remCt};}
const MAPSTAT='mapStats';
const MAPT={
  bg:L=>{let s='<rect width="'+L.W+'" height="'+L.H+'" class="m-sea"/>';
    for(let y=22;y<L.H;y+=34)for(let x=(y/34%2)*40+14;x<L.W;x+=80)s+='<path d="M'+x+','+y+' q5,-4 10,0 t10,0" class="m-wave"/>';
    L.pts.forEach((p,i)=>{const q=L.pts[i+1];if(i%2===0&&q&&q.r===p.r&&Math.max(p.x,q.x)<L.W-60){const x=(p.x+q.x)/2,y=p.y+44;s+='<ellipse cx="'+x+'" cy="'+y+'" rx="11" ry="6" class="m-isl"/><path d="M'+x+','+(y-4)+' l0,-10 m0,0 q-6,-2 -8,2 m8,-2 q6,-2 8,2" class="m-palm"/>';}});
    const cx=L.W-22,cy=L.H-22;
    s+='<g class="m-rose" transform="translate('+cx+','+cy+')"><circle r="12"/><path d="M0,-15 L3,0 L0,15 L-3,0 Z M-15,0 L0,3 L15,0 L0,-3 Z"/><text y="-17" class="m-n">N</text></g>';
    s+='<rect x="2" y="2" width="'+(L.W-4)+'" height="'+(L.H-4)+'" rx="6" class="m-frame"/>';
    return s;},
  route:d=>'<path d="'+d+'" class="m-route"/>',
  trail:d=>'<path d="'+d+'" class="m-trail"/>',
  start:p=>'<g transform="translate('+(p.x+12)+','+(p.y-26)+')" class="m-anchor"><circle cx="0" cy="-7" r="3"/><path d="M0,-4 V9 M-5,0 H5 M-8,4 Q-7,11 0,10 Q7,11 8,4"/></g>',
  end:(p,f)=>'<g transform="translate('+Math.max(24,Math.min(p.x,334))+','+(p.y-6)+')"><ellipse cx="0" cy="10" rx="19" ry="9" class="m-isl"/>'+
    '<path d="M-14,-14 l8,8 m0,-8 l-8,8" class="m-x"/>'+
    '<g transform="translate(5,-6)"><rect x="-9" y="0" width="18" height="11" rx="2" class="m-chest"/>'+(f?'<path d="M-9,0 l-2,-8 h22 l-2,8" class="m-chest"/><circle cx="-3" cy="-2" r="2.4" class="m-gold"/><circle cx="3" cy="-3" r="2.4" class="m-gold"/>':'<path d="M-9,0 Q0,-9 9,0 Z" class="m-chest"/>')+'<rect x="-1.5" y="1" width="3" height="4" class="m-gold"/></g></g>',
  detour:(p,act,st,ri)=>{let s='<path d="M'+(p.x-8)+','+(p.y+14)+' C'+(p.x-38)+','+(p.y+44)+' '+(p.x+38)+','+(p.y+44)+' '+(p.x+8)+','+(p.y+14)+'" class="m-detour"/>';
    if(act){[-14,14].forEach((dx,j)=>{const c=st[j]==='success'?'st-ok':st[j]==='fail'?'st-fail':(j===ri?'st-cur':'st-pend');s+='<circle cx="'+(p.x+dx)+'" cy="'+(p.y+35)+'" r="7" class="'+c+'"/>';});}
    else s+='<text x="'+p.x+'" y="'+(p.y+35)+'" class="nlbl m-rtxt" font-size="11">↩</text>';
    return s;},
  station:(p,i,st)=>{const c=st==='cur'?'st-cur':st==='success'?'st-ok':st==='fail'?'st-fail':'st-pend';
    return '<ellipse cx="'+p.x+'" cy="'+(p.y+3)+'" rx="23" ry="19" class="m-isl"/><circle cx="'+p.x+'" cy="'+p.y+'" r="'+(st==='cur'?16:14)+'" class="'+c+'"/><text x="'+p.x+'" y="'+p.y+'" class="nlbl '+c+'-t">'+(st==='success'?'✓':i+1)+'</text>';},
  token:()=>'<path d="M-15,3 L15,3 L10,11 L-10,11 Z" class="m-hull"/><line x1="0" y1="3" x2="0" y2="-19" class="m-mast"/><path d="M1,-17 L1,0 L12,0 Z" class="m-sail"/><path d="M-1,-15 L-1,0 L-11,0 Z" class="m-sail"/><path d="M0,-19 l7,2.5 l-7,2.5 Z" class="m-pflag"/>'
};
document.querySelectorAll('.setup-opt').forEach(el=>el.addEventListener('click',()=>previewMap(document.getElementById('setupArt'),+el.dataset.n)));
previewMap(document.getElementById('setupArt'),7);
'''
fonts='https://fonts.googleapis.com/css2?family=Pirata+One&family=Nunito:wght@400;600;700;800&family=Fraunces:ital,wght@0,600;1,400;1,600&display=swap'
css='''
:root{--fh:'Pirata One',Georgia,serif;--fhw:400;--fb:'Nunito',system-ui,sans-serif;--fm:'Fraunces',Georgia,serif;
  --bg:#efe2c2;--card:#fbf4e2;--card2:#f4e8cb;--ink:#3a2a18;--ink2:#7a6243;--line:#e3d2ab;--line2:#cdb27f;
  --acc:#1f5f73;--accink:#fff;--acc2:#174a5a;--accbg:#d8e8ea;--ok:#3d7f2e;--okbg:#e3efd6;--ko:#b2361f;--kobg:#f7ddd3;--warn:#b86b14;--warnbg:#f6e3c6;
  --title:#5a2e12;--shadow:0 8px 20px rgba(90,60,20,.14);--rad:14px;
  --f1:#dc2626;--f1bg:#fde7e4;--f2:#2563eb;--f2bg:#e3ebfd;
  --sea:#cfe3dc;--wave:#8fb7ae;--isl:#ead39a;--islk:#c7a55d;--route:#8a3a1c;--palm:#3f7a3a}
:root[data-theme="dark"]{--bg:#16120d;--card:#221c14;--card2:#2b2319;--ink:#f0e4cc;--ink2:#bfa983;--line:#3a3022;--line2:#56462f;
  --acc:#5fb7c9;--accink:#0f1c20;--acc2:#8fd1de;--accbg:#1c3439;--ok:#8fd37a;--okbg:#1e3319;--ko:#ff8e78;--kobg:#45221a;--warn:#f0aa55;--warnbg:#3e2a12;
  --title:#f2c98a;--shadow:0 8px 22px rgba(0,0,0,.45);
  --f1:#ff7b7b;--f1bg:#3f1d1d;--f2:#7fa9ff;--f2bg:#1b2747;
  --sea:#14313a;--wave:#2d5862;--isl:#5c4b2c;--islk:#7d6639;--route:#f0a07a;--palm:#78b36c}
body{background:radial-gradient(ellipse at 15% 0,rgba(255,255,255,.35),transparent 55%),radial-gradient(ellipse at 100% 100%,rgba(140,90,30,.12),transparent 50%),var(--bg)}
.ttl h1{letter-spacing:.02em}
.ex-num{font-size:1.35rem}
.ex-badge{font-size:.75rem;font-weight:800;padding:3px 10px;border-radius:99px}
.f1{color:var(--f1);font-weight:700}.f2{color:var(--f2);font-weight:700}
.boxed{border:2px solid var(--ink);border-radius:6px;padding:1px 8px;display:inline-block}
.maths,.ex-expr,.calc-static,.cor-tab,.fb-corr-s{font-family:var(--fm)}
.m-sea{fill:var(--sea)}.m-frame{fill:none;stroke:var(--line2);stroke-width:3}
.m-wave{fill:none;stroke:var(--wave);stroke-width:1.6;stroke-linecap:round}
.m-isl{fill:var(--isl);stroke:var(--islk);stroke-width:1.5}
.m-palm{fill:none;stroke:var(--palm);stroke-width:2;stroke-linecap:round}
.m-rose circle{fill:none;stroke:var(--ink2);stroke-width:1}.m-rose path{fill:var(--ink2);opacity:.7}.m-n{font:700 9px var(--fb);fill:var(--ink2);text-anchor:middle}
.m-route{fill:none;stroke:var(--route);stroke-width:2.6;stroke-dasharray:2 7;stroke-linecap:round;opacity:.75}
.m-trail{fill:none;stroke:var(--route);stroke-width:4;stroke-linecap:round}
.m-detour{fill:none;stroke:var(--warn);stroke-width:2.4;stroke-dasharray:4 4}
.m-rtxt{fill:var(--warn)}
.st-pend{fill:var(--card);stroke:var(--islk);stroke-width:2}.st-pend-t{fill:var(--ink2)}
.st-cur{fill:var(--acc);stroke:var(--acc2);stroke-width:3}.st-cur-t{fill:var(--accink)}
.st-ok{fill:var(--ok);stroke:var(--ok);stroke-width:2}.st-ok-t{fill:#fff}
.st-fail{fill:var(--kobg);stroke:var(--ko);stroke-width:2.5}.st-fail-t{fill:var(--ko)}
.m-anchor circle,.m-anchor path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round}
.m-x{stroke:var(--ko);stroke-width:3.2;stroke-linecap:round}
.m-chest{fill:#8a5226;stroke:#4a2a10;stroke-width:1.2}.m-gold{fill:#f2c230;stroke:#a87b10;stroke-width:.8}
.m-hull{fill:#7a4420;stroke:#3e200a;stroke-width:1.2}.m-mast{stroke:#3e200a;stroke-width:2}
.m-sail{fill:#fffaf0;stroke:#9a8a6a;stroke-width:.8}.m-pflag{fill:#1b1b1b}
/* barre de méthode */
.method-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px}
.method-bar-label{font-size:.78rem;font-weight:800;color:var(--ink2);text-transform:uppercase;letter-spacing:.06em}
.mb-btn{flex:1;min-width:120px;min-height:42px;display:flex;align-items:center;justify-content:center;border-radius:12px;border:2px solid var(--line2);background:var(--card2);font-weight:800;cursor:pointer;user-select:none}
.mb-btn.sel1,.mb-btn.sel2{border-color:var(--acc);background:var(--accbg);color:var(--acc2)}
/* exercice */
.ex-expr{text-align:center;font-size:1.7rem;margin:4px 0 14px;line-height:1.4}
.area-t{font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--ink2);margin-bottom:8px;text-align:center}
.tbl-grid{display:grid;margin:0 auto;max-width:380px;border:2px solid var(--line2);border-radius:12px;overflow:hidden;background:var(--card)}
.tbl-cell{min-height:50px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line);font-family:var(--fm);font-size:1.15rem;padding:4px}
.tbl-corner{background:var(--card2);color:var(--ink2);font-family:var(--fb);font-weight:800;min-width:56px}
.tbl-ch{background:var(--f2bg);color:var(--f2);font-weight:700}
.tbl-rh{background:var(--f1bg);color:var(--f1);font-weight:700}
.mi{width:100%;font-family:var(--fm);font-style:italic;font-size:1.1rem;color:var(--ink);padding:9px 10px;border:2px dashed var(--line2);border-radius:10px;background:var(--card);outline:none;text-align:center;min-height:44px}
.mi::placeholder{color:var(--ink2);opacity:.6;font-style:normal;font-family:var(--fb);font-size:.85rem}
.mi:focus{border-style:solid;border-color:var(--acc);box-shadow:0 0 0 3px var(--accbg)}
.mi.ok{border-style:solid;border-color:var(--ok);background:var(--okbg)}
.mi.ko{border-style:solid;border-color:var(--ko);background:var(--kobg)}
.mi:disabled{opacity:.6}
.mi-cell{border:none;border-radius:6px;background:transparent;padding:6px 4px;min-height:40px}
.mi-cell:focus{box-shadow:inset 0 0 0 2px var(--acc)}
.tbl-header-in{padding:2px}
.calc-steps{display:flex;flex-direction:column;gap:8px}
.calc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.calc-eq{font-family:var(--fm);font-size:1.15rem;color:var(--ink2);min-width:16px}
.calc-static{font-size:1.1rem;flex:1;min-width:0;overflow-wrap:anywhere}
.calc-input-w{flex:1;min-width:150px}
.calc-input-w .mi{text-align:left}
.final-section{margin-top:16px;padding-top:14px;border-top:2px dashed var(--line2)}
.final-label{font-weight:800;color:var(--title);margin-bottom:6px;font-size:.95rem}
.final-row{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap}
.final-row .mi{flex:1;min-width:170px;text-align:left;font-size:1.25rem;border-color:var(--acc)}
.kpad{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
.kp{min-width:48px;min-height:40px;border-radius:10px;border:1.5px solid var(--line2);background:var(--card2);font-family:var(--fm);font-style:italic;font-size:1.05rem;font-weight:600}
.kp:active{background:var(--accbg)}
.fb-corr-s{font-size:1.08rem;line-height:2;overflow-x:auto}
.cor-l{font-family:var(--fb);font-size:.88rem;line-height:1.5;margin-bottom:4px}
.cor-tab{border-collapse:collapse;margin:4px 0 6px;font-size:1.05rem}
.cor-tab th,.cor-tab td{border:1.5px solid var(--line2);padding:2px 14px;text-align:center;line-height:1.7}
.cor-tab th{background:var(--card2)}
.cor-tab th.f1{background:var(--f1bg)}.cor-tab th.f2{background:var(--f2bg)}
.cor-rg{font-family:var(--fb);font-size:.86rem;color:var(--ink2);font-style:italic}
.recap-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
.rc{background:var(--card2);border:1.5px solid var(--line);border-radius:12px;padding:8px 10px;font-size:.88rem}
.rc-t{font-weight:800;margin-bottom:2px}
@media(max-width:600px){.ex-expr{font-size:1.35rem}.recap-grid{grid-template-columns:1fr}.tbl-cell{font-size:1rem;min-height:46px}.mb-btn{min-width:100px}}
'''
body='''<header class="top">
  <a class="pillb" href="index.html" aria-label="Retour au menu du site">🏠 <span class="t">Menu</span></a>
  <div class="ttl"><div class="kick">Carte au trésor · 3e</div><h1>Parcours fléché — double distributivité</h1></div>
  <button class="pillb icon" id="themeBtn" aria-label="Changer de thème">🌙</button>
</header>
<div class="container">
  <div class="panel recap">
    <div class="recap-tog" id="recapToggle"><span class="recap-tog-t">📜 Rappel — la double distributivité</span><span class="recap-arr" id="recapArrow">▼</span></div>
    <div class="recap-body" id="recapBody"><div class="recap-inner">
      <p>Pour développer <span id="recapF" class="maths"></span>, chaque terme du <span class="f1">1er facteur</span> se multiplie par chaque terme du <span class="f2">2e facteur</span> → <strong>4 produits</strong>, puis on <strong>réduit</strong> (on regroupe les termes en <i>x</i>).</p>
      <div class="recap-grid">
        <div class="rc"><div class="rc-t">📊 Méthode du tableau</div>Termes du <span class="f1">1er facteur</span> en ligne, du <span class="f2">2e facteur</span> en colonne.</div>
        <div class="rc"><div class="rc-t">✏️ Méthode du calcul</div>Le <span class="f1">1er terme</span> distribue, puis le <span class="f1">2e terme</span>.</div>
      </div>
    </div></div>
  </div>
  <div id="setupScreen" class="panel setup">
    <div class="setup-art" id="setupArt"></div>
    <div class="setup-in">
      <div class="setup-t">Hissez les voiles !</div>
      <div class="setup-d">Chaque île de la carte cache une expression à développer et réduire, de plus en plus difficile. Une erreur ? Tu fais escale dans une crique (2 exercices plus simples) avant de retenter l'île.</div>
      <div class="opts"><button class="opt setup-opt" data-n="5">5 îles<small>croisière</small></button><button class="opt setup-opt active" data-n="7">7 îles<small>expédition</small></button><button class="opt setup-opt" data-n="10">10 îles<small>grande traversée</small></button></div>
      <button class="go-btn" id="setupGo">Lever l'ancre →</button>
    </div>
  </div>
  <div class="panel map-w hidden" id="mapW"><div class="map-h"><span class="map-l">🗺️ Ta carte</span><div class="map-st" id="mapStats"></div></div><div class="map-svg" id="mapSvg"></div></div>
  <div class="panel method-bar hidden" id="methBar"><span class="method-bar-label">Méthode :</span><div class="mb-btn sel1" id="mb1" role="button" tabindex="0">📊 Tableau</div><div class="mb-btn" id="mb2" role="button" tabindex="0">✏️ Calcul</div></div>
  <div class="panel ex hidden" id="exCard">
    <div class="ex-top"><span class="ex-num" id="exNum"></span><span class="badge" id="exBadge"></span></div>
    <div class="auto-note" id="autoNote">🚀 En autonomie : à toi de tout remplir !</div>
    <div class="ex-expr" id="exExpr"></div>
    <div id="areaT"><div class="area-t">📊 Remplis le tableau (brouillon)</div><div class="tbl-grid" id="tblG"></div></div>
    <div id="areaC" class="hidden"><div class="area-t">✏️ Développe étape par étape (brouillon)</div><div class="calc-steps" id="calcS"></div></div>
    <div class="final-section">
      <div class="final-label">Résultat développé et réduit :</div>
      <div class="final-row"><input type="text" class="mi mi-final" id="finalI" placeholder="ex : x² + 5x + 6" autocomplete="off" spellcheck="false" autocapitalize="off"><button class="val-btn" id="valBtn">Valider</button></div>
      <div class="kpad" aria-label="Clavier d'appoint"><button class="kp" data-k="x²">x²</button><button class="kp" data-k="x">x</button><button class="kp" data-k="+">+</button><button class="kp" data-k="-">−</button></div>
      <div class="enter-hint">Appuie sur <kbd>Entrée</kbd> pour valider</div>
    </div>
    <div class="fb" id="fb"><div class="fb-t" id="fbT"></div><div class="fb-d" id="fbD"></div>
      <div class="fb-corr" id="fbC"><div class="fb-corr-t">📝 Correction :</div><div class="fb-corr-s" id="fbCS"></div></div>
      <button class="nxt-btn" id="nxtBtn">Suite →</button></div>
  </div>
  <div class="panel score-card" id="scoreCard"><span class="sc-emoji" id="scE"></span><div class="sc-title" id="scT"></div><div class="sc-stars" id="scS"></div><div class="sc-msg" id="scM"></div><div class="sc-badges" id="scB"></div><button class="restart-btn" id="restartBtn">🔄 Nouvelle carte</button></div>
</div>'''
# bug : la 1re remédiation était sautée (doNxt passait directement à la 2e)
sc=rep(sc,"function doNxt(){","let _remNew=false;\nfunction doNxt(){\n  if(inRem&&_remNew){_remNew=false;renderMap();showQ();return;}")
sc=rep(sc,"inRem=true;remI=0;","inRem=true;remI=0;_remNew=true;")
sc=rep(sc,"function startGame(){\n  _tokPrev=null;","function startGame(){\n  _tokPrev=null;_remNew=false;")
assemble(name,fonts,css,body,sc)
