name='4eme_ch13_exerciseur3'
o=open(ORIG+name+'.html',encoding='utf8').read()
sc=main_script(o)
# bug : une opération « -50 » était acceptée pour « -5 » (test includes) → égalité stricte
sc=rep(sc,"const ok=valids.some(f=>v===norm(f)||v.includes(norm(f)));","const ok=valids.some(f=>v===norm(f));")
# ancienne carte remplacée par la carte commune
sc=cut(sc,"/* ═══════ MAP ═══════ */","/* ═══════ SETUP ═══════ */")
sc=rep(sc,"function startGame(){","function startGame(){\n  _tokPrev=null;")
# bilan : vocabulaire de la descente, « du 1er coup » corrigé
sc=rep(sc,"if(totKo===0){e='🌳';t='Parcours parfait !';","if(totKo===0){e='🏆';t='Descente parfaite !';")
sc=rep(sc,"else if(totKo<=1){e='🌿';","else if(totKo<=1){e='🛶';")
sc=rep(sc,"e='🌱';t='Bien !'","e='🌊';t='Bien !'")
sc=rep(sc,"e='🌰';t='Courage !'","e='🧭';t='Courage !'")
sc=rep(sc,"`<span class=\"sc-b g\">✓ ${totOk}/${N} du 1er coup</span>","`<span class=\"sc-b g\">✓ ${firstTry(mainPath)}/${N} du 1er coup</span>")
# Entrée sur l'écran d'accueil : ne rien valider
sc=rep(sc,"""        if (done) doNxt();
        else doVal();""","""        if (document.getElementById('exCard').classList.contains('hidden')) return;
        if (done) doNxt();
        else doVal();""")
# flèches aux couleurs du thème
sc=sc.replace('stroke="#6c3fa0"','style="stroke:var(--arrow)"')
sc+='''
function MAPV(){return {N,cur:curI,path:mainPath,rem:remPath,remI,inRem,finished:curI>=N,ok:totOk,ko:totKo,remCt};}
const MAPSTAT='mapSt';
const MAPT={
  bg:L=>{let s='<rect width="'+L.W+'" height="'+L.H+'" class="m-land"/>';
    L.pts.forEach((p,i)=>{const x=p.x+(i%2?30:-30),y=p.y-30;s+='<g class="m-tree" transform="translate('+x+','+y+')"><polygon points="0,-11 8,6 -8,6"/><rect x="-1.5" y="6" width="3" height="5"/></g>';});
    return s;},
  route:d=>'<path d="'+d+'" class="m-bank"/><path d="'+d+'" class="m-water"/><path d="'+d+'" class="m-water2"/>',
  trail:d=>'<path d="'+d+'" class="m-trail"/>',
  start:p=>'<g transform="translate('+(p.x+8)+','+(p.y-22)+')"><polygon points="-10,10 0,-6 10,10" class="m-tent"/><line x1="0" y1="-6" x2="0" y2="10" class="m-tentl"/></g>',
  end:(p,f)=>'<g transform="translate('+p.x+','+(p.y-30)+')"><line x1="0" y1="0" x2="0" y2="26" class="m-pole"/><rect x="0" y="0" width="16" height="11" class="m-flag'+(f?' won':'')+'"/><rect x="0" y="0" width="4" height="3.7" class="m-chk"/><rect x="8" y="0" width="4" height="3.7" class="m-chk"/><rect x="4" y="3.7" width="4" height="3.7" class="m-chk"/><rect x="12" y="3.7" width="4" height="3.7" class="m-chk"/><rect x="0" y="7.4" width="4" height="3.6" class="m-chk"/><rect x="8" y="7.4" width="4" height="3.6" class="m-chk"/></g>',
  detour:(p,act,st,ri)=>{let s='<path d="M'+(p.x-6)+','+(p.y+12)+' C'+(p.x-34)+','+(p.y+40)+' '+(p.x+34)+','+(p.y+40)+' '+(p.x+6)+','+(p.y+12)+'" class="m-detour"/>';
    if(act){[-14,14].forEach((dx,j)=>{const c=st[j]==='success'?'st-ok':st[j]==='fail'?'st-fail':(j===ri?'st-cur':'st-pend');s+='<circle cx="'+(p.x+dx)+'" cy="'+(p.y+33)+'" r="7" class="'+c+'"/>';});}
    else s+='<text x="'+p.x+'" y="'+(p.y+33)+'" class="nlbl m-rtxt" font-size="11">↩</text>';
    return s;},
  station:(p,i,st,wf)=>{const c=st==='cur'?'st-cur':st==='success'?'st-ok':st==='fail'?'st-fail':'st-pend';
    return '<circle cx="'+p.x+'" cy="'+p.y+'" r="'+(st==='cur'?17:15)+'" class="'+c+'"/>'+(st==='success'?'':'<path d="M'+(p.x-15)+','+p.y+' h30" class="m-buoy"/>')+'<text x="'+p.x+'" y="'+p.y+'" class="nlbl '+c+'-t">'+(st==='success'?'✓':i+1)+'</text>';},
  token:()=>'<path d="M-17,4 Q0,13 17,4 L13,0 L-13,0 Z" class="m-canoe"/><circle cx="-3" cy="-5" r="4.2" class="m-rower"/><path d="M-3,-1 L-3,-6" class="m-rowerb"/><line x1="-14" y1="-12" x2="8" y2="9" class="m-paddle"/>'
};
document.querySelectorAll('.opt').forEach(el=>el.addEventListener('click',()=>previewMap(document.getElementById('setupArt'),+el.dataset.n)));
previewMap(document.getElementById('setupArt'),7);
'''
fonts='https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800&display=swap'
css='''
:root{--fh:'Baloo 2',system-ui,sans-serif;--fhw:800;--fb:'Nunito',system-ui,sans-serif;
  --bg:#e8f4f1;--card:#ffffff;--card2:#f3faf8;--ink:#17323a;--ink2:#56717a;--line:#d6ebe6;--line2:#b5d8d0;
  --acc:#0f7c8c;--accink:#fff;--acc2:#0a5d69;--accbg:#d9f0f2;--ok:#2e8b3e;--okbg:#e1f3e3;--ko:#c0392b;--kobg:#fbe3df;--warn:#c9741c;--warnbg:#fcecd8;
  --title:#0a5d69;--shadow:0 8px 22px rgba(15,90,100,.10);--rad:18px;--arrow:#d0582a;
  --land:#dcefd2;--tree:#4f9a5b;--trunk:#8a5a33;--water:#7fc6e3;--water2:#ffffff;--bank:#c4e2b5}
:root[data-theme="dark"]{--bg:#0e1b1f;--card:#16272c;--card2:#1b3036;--ink:#e3f2f0;--ink2:#9bbcc2;--line:#24414a;--line2:#33575f;
  --acc:#3fc1d1;--accink:#0b1a1e;--acc2:#7fd8e3;--accbg:#173b42;--ok:#69d27a;--okbg:#18351e;--ko:#ff8b7b;--kobg:#45231f;--warn:#f0a75a;--warnbg:#3d2a14;
  --title:#7fd8e3;--shadow:0 8px 22px rgba(0,0,0,.4);--arrow:#ff9a6a;
  --land:#1b3324;--tree:#3f7d4a;--trunk:#6d4a2c;--water:#2a6f8c;--water2:#8fd3ea;--bank:#244a31}
body{background:radial-gradient(ellipse at 10% 0,rgba(127,198,227,.25),transparent 50%),var(--bg)}
.m-land{fill:var(--land)}
.m-tree polygon{fill:var(--tree)}.m-tree rect{fill:var(--trunk)}
.m-bank{fill:none;stroke:var(--bank);stroke-width:36;stroke-linecap:round;stroke-linejoin:round}
.m-water{fill:none;stroke:var(--water);stroke-width:26;stroke-linecap:round;stroke-linejoin:round}
.m-water2{fill:none;stroke:var(--water2);stroke-width:2;stroke-dasharray:3 9;opacity:.8;stroke-linecap:round}
.m-trail{fill:none;stroke:var(--acc);stroke-width:5;stroke-linecap:round;opacity:.55}
.m-detour{fill:none;stroke:var(--warn);stroke-width:2.5;stroke-dasharray:4 4}
.m-rtxt{fill:var(--warn)}
.st-pend{fill:var(--card);stroke:var(--line2);stroke-width:2.5}.st-pend-t{fill:var(--ink2)}
.st-cur{fill:var(--acc);stroke:var(--acc2);stroke-width:3}.st-cur-t{fill:var(--accink)}
.st-ok{fill:var(--ok);stroke:var(--ok);stroke-width:2.5}.st-ok-t{fill:#fff}
.st-fail{fill:var(--kobg);stroke:var(--ko);stroke-width:2.5}.st-fail-t{fill:var(--ko)}
.m-buoy{stroke:#e2553a;stroke-width:3;opacity:.35}
.m-tent{fill:#e2853a}.m-tentl{stroke:#8a4a1a;stroke-width:1.5}
.m-pole{stroke:var(--ink);stroke-width:2}.m-flag{fill:#fff;stroke:var(--ink);stroke-width:1}.m-chk{fill:var(--ink)}
.m-canoe{fill:#c8733a;stroke:#7a3e16;stroke-width:1.2}.m-rower{fill:#f3c27a;stroke:#7a3e16}.m-rowerb{stroke:#d94b3a;stroke-width:5;stroke-linecap:round}.m-paddle{stroke:#5a3010;stroke-width:2.2;stroke-linecap:round}
/* flèches */
.arrows{margin:10px auto;max-width:600px}
.eq-line{font-size:1.4em;text-align:center;margin:6px 0;font-family:'Times New Roman',serif;font-style:italic;line-height:1.6}
.circled{display:inline-block;border:3px solid #d62828;border-radius:50%;padding:.1em .45em;color:#d62828;font-weight:bold;font-style:normal}
:root[data-theme="dark"] .circled{border-color:#ff7b7b;color:#ff7b7b}
.arrow-sec{position:relative;height:75px;margin:8px 0}
.arrow-svg{position:absolute;width:100%;height:100%}
.op-input{position:absolute;transform:translateY(-50%);font-family:'Times New Roman',serif;font-style:italic;font-size:1.05em;font-weight:700;padding:7px 10px;border:2px dashed var(--arrow);border-radius:10px;background:var(--card);width:92px;text-align:center;outline:none;top:50%!important}
.step-input,.sol-input{font-family:'Times New Roman',serif;font-style:italic;font-size:1.25em;font-weight:700;width:200px;padding:9px;text-align:center;border:3px dashed var(--acc);border-radius:12px;background:var(--card);outline:none;max-width:100%}
.op-input:focus,.step-input:focus,.sol-input:focus{border-style:solid;box-shadow:0 0 0 3px var(--accbg)}
.op-input.ok,.step-input.ok,.sol-input.ok{border-color:var(--ok);border-style:solid;background:var(--okbg)}
.op-input.err,.step-input.err,.sol-input.err{border-color:var(--ko);border-style:solid;background:var(--kobg)}
.l-op{left:16%}.r-op{right:16%}
.fb-corr-s{font-family:'Times New Roman',serif;font-style:italic;font-size:1.05rem;line-height:2}
@media(max-width:600px){.eq-line{font-size:1.15em}.op-input{width:76px;font-size:.95em;padding:6px}.step-input,.sol-input{width:170px;font-size:1.1em}.l-op{left:6%}.r-op{right:6%}}
@media(max-width:380px){.eq-line{font-size:1em}.step-input,.sol-input{width:140px}}
'''
body='''<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>
  <marker id="al" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><polygon points="0 0,10 5,0 10" style="fill:var(--arrow)"/></marker>
  <marker id="ar" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><polygon points="10 0,0 5,10 10" style="fill:var(--arrow)"/></marker>
</defs></svg>
<header class="top">
  <a class="pillb" href="index.html" aria-label="Retour au menu du site">🏠 <span class="t">Menu</span></a>
  <div class="ttl"><div class="kick">Descente en canoë · 4e</div><h1>Parcours fléché — les équations</h1></div>
  <button class="pillb icon" id="themeBtn" aria-label="Changer de thème">🌙</button>
</header>
<div class="container">
  <div class="panel recap">
    <div class="recap-tog" id="recTog"><span class="recap-tog-t">📖 Rappel — la méthode des flèches</span><span class="recap-arr" id="recArr">▼</span></div>
    <div class="recap-body" id="recBody"><div class="recap-inner">
      Pour isoler <em>x</em>, on fait la <strong>même opération des deux côtés</strong> du signe = (on l'écrit sur les deux flèches).<br>
      • Pour enlever <strong>+ a</strong> → on fait <strong>− a</strong> des deux côtés.<br>
      • Pour enlever <strong>− a</strong> → on fait <strong>+ a</strong> des deux côtés.<br>
      • Pour enlever un <strong>coefficient</strong> (ex : 3<em>x</em>) → on <strong>divise</strong> les deux côtés par ce coefficient.<br>
      • S'il y a des <em>x</em> des deux côtés → on les <strong>regroupe</strong> d'abord, puis les nombres, puis on divise.<br>
      Le terme à faire disparaître est <strong>entouré</strong> en rouge.
    </div></div>
  </div>
  <div id="setupScr" class="panel setup">
    <div class="setup-art" id="setupArt"></div>
    <div class="setup-in">
      <div class="setup-t">Prêt pour la descente ?</div>
      <div class="setup-d">Chaque balise de la rivière est une équation, de plus en plus difficile. Une erreur ? Tu passes par une petite crique (2 équations plus simples) avant de retenter la balise.</div>
      <div class="opts"><button class="opt" data-n="5">5 balises<small>balade</small></button><button class="opt active" data-n="7">7 balises<small>randonnée</small></button><button class="opt" data-n="10">10 balises<small>expédition</small></button></div>
      <button class="go-btn" id="goBtn">Mettre le canoë à l'eau →</button>
    </div>
  </div>
  <div class="panel map-w hidden" id="mapW"><div class="map-h"><span class="map-l">🛶 Ta descente</span><div class="map-st" id="mapSt"></div></div><div class="map-svg" id="mapSvg"></div></div>
  <div class="panel ex hidden" id="exCard">
    <div class="ex-top"><span class="ex-num" id="exNum"></span><span class="badge" id="exBadge"></span></div>
    <div class="auto-note" id="autoNote">🚀 En autonomie : à toi de tout remplir !</div>
    <div id="zone"></div>
    <div class="fb" id="fb"><div class="fb-t" id="fbT"></div><div class="fb-d" id="fbD"></div>
      <div class="fb-corr" id="fbC"><div class="fb-corr-t">📝 Correction :</div><div class="fb-corr-s" id="fbCS"></div></div>
      <button class="nxt" id="nxtBtn">Suite →</button>
    </div>
  </div>
  <div class="panel score" id="scoreCard"><span class="sc-e" id="scE"></span><div class="sc-t" id="scT"></div><div class="sc-s" id="scS"></div><div class="sc-m" id="scM"></div><div class="sc-bs" id="scB"></div><button class="restart" id="restBtn">🔄 Nouvelle descente</button></div>
</div>'''
# bug : la 1re remédiation était sautée (doNxt passait directement à la 2e)
sc=rep(sc,"function doNxt(){","let _remNew=false;\nfunction doNxt(){\n  if(inRem&&_remNew){_remNew=false;renderMap();showQ();return;}")
sc=rep(sc,"inRem=true;remI=0;","inRem=true;remI=0;_remNew=true;")
sc=rep(sc,"function startGame(){\n  _tokPrev=null;","function startGame(){\n  _tokPrev=null;_remNew=false;")
assemble(name,fonts,css,body,sc)
