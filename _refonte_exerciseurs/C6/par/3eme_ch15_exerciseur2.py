name='3eme_ch15_exerciseur2'
o=open(ORIG+name+'.html',encoding='utf8').read()
sc=main_script(o)
# ancienne carte remplacée par la carte commune
sc=cut(sc,"/* ═══════ MAP ═══════ */","/* ═══════ SETUP ═══════ */")
sc=rep(sc,"function startGame() {","function startGame() {\n    _tokPrev = null; _remNew = false;")
sc=rep(sc,"function backToSetup() {","function backToSetup() {\n    previewMap(document.getElementById('setupArt'), +document.querySelector('.opt.active').dataset.n);")
# bug : la 1re remédiation était sautée
sc=rep(sc,"function doNxt() {","let _remNew = false;\nfunction doNxt() {\n    if (inRem && _remNew) { _remNew = false; renderMap(); showQ(); return; }")
sc=rep(sc,"inRem = true; remI = 0;","inRem = true; remI = 0; _remNew = true;")
# bug : options en double possibles (ex. 4 couleurs et 4 billes → deux fois « 4 »)
sc=rep(sc,"const opts = shuffle([`${total}`, `${colors.length}`, `${total + 2}`, `${total - 1}`]);",
          "const opts = shuffle([...new Set([`${total}`, `${colors.length}`, `${total + 2}`, `${total - 1}`, `${total + 1}`])].slice(0, 4));")
# urne : on accepte aussi « RV » (sans parenthèses ni point-virgule), plus simple au téléphone
sc=rep(sc,"const norm = s => s.replace(/[\\s()]/g, '').replace(/,/g, ';').toUpperCase();","const norm = s => s.replace(/[\\s();,.:/-]/g, '').toUpperCase();")
sc=rep(sc,"(ex : <strong>(R;V)</strong> pour Rouge puis Vert)","(ex : <strong>(R;V)</strong>, ou simplement <strong>RV</strong>, pour Rouge puis Vert)")
# cases pré-remplies : classe au lieu d'un style en dur (mode sombre)
sc=rep(sc,"h += `<td style=\"background:var(--leaf-light);font-weight:700;font-size:.9rem;color:var(--forest)\">${val}</td>`;","h += `<td class=\"pre\">${val}</td>`;")
sc=rep(sc,"h += `<td><input type=\"text\" id=\"tc_${r}_${c}\"","h += `<td><input type=\"text\" ${p.isUrn ? 'autocapitalize=\"characters\"' : 'inputmode=\"numeric\"'} id=\"tc_${r}_${c}\"")
sc=rep(sc,"""h += `<div class="tbl-wrap"><table class="prob-tbl"><thead><tr><th>${p.tableLabel}</th>`;""",
"""const tl = p.tableLabel.split(' \\\\ ');
        h += `<div class="tbl-wrap"><table class="prob-tbl"><thead><tr><th class="corner"><span class="c-col">${tl[1]} →</span><span class="c-row">${tl[0]} ↓</span></th>`;""")
sc=rep(sc,"h += `<div class=\"ans-row\" style=\"margin-top:.6rem\">`;","h += `<div class=\"ans-row\">`;")
# QCM : une absence de choix ne compte plus comme un essai ; la bonne réponse n'est plus montrée après le 1er essai raté
sc=rep(sc,"""    if (done) return;
    const p = curP;""","""    if (done || !curP) return;
    if (curP.mcq && selectedMcqIdx === -1) { const z = document.getElementById('mcqZone'); z.classList.remove('nudge'); void z.offsetWidth; z.classList.add('nudge'); return; }
    const p = curP;""")
sc=rep(sc,"if (idx === p.correctIdx) o.classList.add('ok');","if (idx === p.correctIdx && (selectedMcqIdx === p.correctIdx || att >= 2)) o.classList.add('ok');")
# correction : fractions écrites comme dans la leçon + tableau corrigé affiché
sc=rep(sc,"corrBox.innerHTML = curP.correction;","corrBox.innerHTML = '<div class=\"fb-corr-t\">📝 Correction :</div>' + prettyFr(curP.correction); fixTable();")
sc=rep(sc,"""document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();""","""document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        if (document.getElementById('exCard').classList.contains('hidden')) return;
        e.preventDefault();""")
# bilan
sc=rep(sc,"if (totKo === 0) { e = '🌳'; t = 'Parcours parfait !';","if (totKo === 0) { e = '🎈'; t = 'Vol parfait !';")
sc=rep(sc,"else if (totKo <= 1) { e = '🌿';","else if (totKo <= 1) { e = '☁️';")
sc=rep(sc,"e = '🌱'; t = 'Bien !'","e = '🌤️'; t = 'Bien !'")
sc=rep(sc,"e = '🌰'; t = 'Courage !'","e = '🪂'; t = 'Courage !'")
sc=rep(sc,"`<span class=\"sc-b g\">✓ ${totOk}/${N} du 1er coup</span>","`<span class=\"sc-b g\">✓ ${firstTry(mainPath)}/${N} du 1er coup</span>")
sc+=r'''
function prettyFr(s){return s.replace(/(^|[^\w;(])(\d+)\/(\d+)(?![\w;])/g,'$1<span class="fr"><span>$2</span><span>$3</span></span>');}
function fixTable(){const p=curP;if(!p||p.phase!==3)return;
  for(let r=0;r<p.rows.length;r++)for(let c=0;c<p.cols.length;c++){const el=document.getElementById('tc_'+r+'_'+c);if(!el||el.classList.contains('ok'))continue;
    el.value=p.isUrn?p.cellsText[r][c]:p.cells[r][c];el.classList.remove('err');el.classList.add('fix');el.disabled=true;}}
function MAPV(){return {N,cur:curI,path:mainPath,rem:remPath,remI,inRem,finished:curI>=N,ok:totOk,ko:totKo,remCt};}
const MAPSTAT='mapSt';
function cloud(x,y,k,cl){return '<g class="'+(cl||'m-cloud')+'" transform="translate('+x+','+y+') scale('+k+')"><circle cx="-9" cy="2" r="7"/><circle cx="0" cy="-3" r="9"/><circle cx="10" cy="2" r="7"/><rect x="-16" y="2" width="33" height="7" rx="3.5"/></g>';}
const MAPT={
  remOff:{dx:30,dy:62},
  bg:L=>{let s='<rect width="'+L.W+'" height="'+L.H+'" class="m-sky"/><circle cx="'+(L.W-34)+'" cy="24" r="13" class="m-sun"/>';
    for(let i=0;i<14;i++){const x=(i*97)%L.W,y=(i*53)%(L.H-40)+8;s+='<circle cx="'+x+'" cy="'+y+'" r="1.1" class="m-star"/>';}
    for(let y=34;y<L.H-20;y+=92){s+=cloud(L.W*.5+(y%3)*20,y+34,.9);}
    s+='<path d="M0,'+(L.H-14)+' Q'+(L.W*.2)+','+(L.H-30)+' '+(L.W*.45)+','+(L.H-16)+' T'+L.W+','+(L.H-18)+' V'+L.H+' H0 Z" class="m-hill"/>';
    s+='<path d="M0,'+(L.H-6)+' Q'+(L.W*.3)+','+(L.H-18)+' '+(L.W*.6)+','+(L.H-8)+' T'+L.W+','+(L.H-10)+' V'+L.H+' H0 Z" class="m-hill2"/>';
    return s;},
  route:d=>'<path d="'+d+'" class="m-route"/>',
  trail:d=>'<path d="'+d+'" class="m-trail"/>',
  start:p=>'<g transform="translate('+(p.x+10)+','+(p.y-34)+')"><line x1="0" y1="0" x2="0" y2="24" class="m-pole"/><path d="M0,1 L16,4 L16,9 L0,12 Z" class="m-sock"/><path d="M5,2 L5,11 M10,3 L10,10" class="m-sockb"/></g>',
  end:(p,f)=>'<g transform="translate('+Math.max(22,Math.min(p.x,338))+','+(p.y+4)+')"><ellipse rx="17" ry="7" class="m-tg1"/><ellipse rx="10" ry="4" class="m-tg2"/><ellipse rx="3.5" ry="1.6" class="m-tg1"/><line x1="12" y1="0" x2="12" y2="-26" class="m-pole"/><path d="M12,-26 l13,4 l-13,4 Z" class="m-flag'+(f?' won':'')+'"/></g>',
  detour:(p,act,st,ri)=>{let s='<path d="M'+(p.x-8)+','+(p.y+14)+' C'+(p.x-40)+','+(p.y+46)+' '+(p.x+40)+','+(p.y+46)+' '+(p.x+8)+','+(p.y+14)+'" class="m-detour"/>';
    if(act){[-14,14].forEach((dx,j)=>{const c=st[j]==='success'?'st-ok':st[j]==='fail'?'st-fail':(j===ri?'st-cur':'st-pend');s+='<circle cx="'+(p.x+dx)+'" cy="'+(p.y+36)+'" r="7" class="'+c+'"/>';});}
    else s+='<text x="'+p.x+'" y="'+(p.y+36)+'" class="nlbl m-rtxt" font-size="11">↩</text>';
    return s;},
  station:(p,i,st)=>{const c=st==='cur'?'st-cur':st==='success'?'st-ok':st==='fail'?'st-fail':'st-pend';
    return cloud(p.x,p.y+4,1.25,'m-puff')+'<circle cx="'+p.x+'" cy="'+p.y+'" r="'+(st==='cur'?16:14)+'" class="'+c+'"/><text x="'+p.x+'" y="'+p.y+'" class="nlbl '+c+'-t">'+(st==='success'?'✓':i+1)+'</text>';},
  token:()=>'<g transform="translate(0,-8)"><path d="M0,-30 C15,-30 17,-14 6,-5 L3,-1 L-3,-1 L-6,-5 C-17,-14 -15,-30 0,-30 Z" class="m-bal"/><path d="M0,-30 C6,-28 6,-10 2,-1 L-2,-1 C-6,-10 -6,-28 0,-30 Z" class="m-bal2"/><path d="M-3,-1 L-3,4 M3,-1 L3,4" class="m-rope"/><rect x="-4.5" y="4" width="9" height="6" rx="1.5" class="m-basket"/></g>'
};
document.querySelectorAll('.opt').forEach(el=>el.addEventListener('click',()=>previewMap(document.getElementById('setupArt'),+el.dataset.n)));
previewMap(document.getElementById('setupArt'),7);
'''
fonts='https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap'
css='''
:root{--fh:'Fredoka',system-ui,sans-serif;--fhw:600;--fb:'Nunito',system-ui,sans-serif;
  --bg:#eaf4fb;--card:#ffffff;--card2:#f4f9fd;--ink:#1d2c44;--ink2:#5b6f8a;--line:#dbe8f3;--line2:#bdd3e6;
  --acc:#e0673f;--accink:#fff;--acc2:#b9472a;--accbg:#fde6dc;--ok:#2f8f4e;--okbg:#e0f3e5;--ko:#c33a2c;--kobg:#fbe2de;--warn:#c27a12;--warnbg:#fbedd3;
  --title:#24477a;--shadow:0 8px 22px rgba(36,71,122,.10);--rad:20px;
  --sky:#d7ecfa;--cloud:#ffffff;--puff:#ffffff;--hill:#b6dca0;--hill2:#93c77e;--sun:#ffd36b;--star:transparent;--route:#7fa6c9;--c1:#c33a2c;--c1bg:#fde5e1;--c2:#2563a8;--c2bg:#e1ecfa}
:root[data-theme="dark"]{--bg:#0f1628;--card:#18223a;--card2:#1d2945;--ink:#e6edf8;--ink2:#9fb0cc;--line:#26355a;--line2:#33466f;
  --acc:#ff8a5c;--accink:#1a0f08;--acc2:#ffb08f;--accbg:#3f2418;--ok:#6fd38c;--okbg:#173322;--ko:#ff8b7d;--kobg:#45221f;--warn:#f2b15a;--warnbg:#3c2b12;
  --title:#a9c6f5;--shadow:0 8px 22px rgba(0,0,0,.45);
  --sky:#16213d;--cloud:#2a3858;--puff:#2a3858;--hill:#1f3a2c;--hill2:#2a4a36;--sun:#e9e3c7;--star:#e9e3c7;--route:#6d86b5;--c1:#ff8b7d;--c1bg:#3e2020;--c2:#8db8ff;--c2bg:#1b2a4a}
body{background:linear-gradient(180deg,rgba(255,211,107,.18),transparent 280px),var(--bg)}
.m-sky{fill:var(--sky)}.m-sun{fill:var(--sun)}.m-star{fill:var(--star)}
.m-cloud{fill:var(--cloud);opacity:.85}.m-puff{fill:var(--puff)}
.m-hill{fill:var(--hill)}.m-hill2{fill:var(--hill2)}
.m-route{fill:none;stroke:var(--route);stroke-width:2.4;stroke-dasharray:1 7;stroke-linecap:round}
.m-trail{fill:none;stroke:var(--acc);stroke-width:3.5;stroke-linecap:round;stroke-dasharray:8 6}
.m-detour{fill:none;stroke:var(--warn);stroke-width:2.4;stroke-dasharray:4 4}
.m-rtxt{fill:var(--warn)}
.st-pend{fill:var(--card);stroke:var(--line2);stroke-width:2}.st-pend-t{fill:var(--ink2)}
.st-cur{fill:var(--acc);stroke:var(--acc2);stroke-width:3}.st-cur-t{fill:var(--accink)}
.st-ok{fill:var(--ok);stroke:var(--ok);stroke-width:2}.st-ok-t{fill:#fff}
.st-fail{fill:var(--kobg);stroke:var(--ko);stroke-width:2.5}.st-fail-t{fill:var(--ko)}
.m-pole{stroke:var(--ink2);stroke-width:2}.m-sock{fill:#ff7a45}.m-sockb{stroke:#fff;stroke-width:2.2}
.m-tg1{fill:none;stroke:var(--acc);stroke-width:2.5}.m-tg2{fill:none;stroke:var(--card);stroke-width:2.5}
.m-flag{fill:var(--ink2)}.m-flag.won{fill:var(--ok)}
.m-bal{fill:#f05a3c;stroke:#a32f18;stroke-width:1}.m-bal2{fill:#ffd36b}.m-rope{stroke:#6b4a2a;stroke-width:1}.m-basket{fill:#a86b35;stroke:#5c3612;stroke-width:1}
/* questions */
.q-context{background:var(--card2);border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px;font-size:.96rem;line-height:1.7}
.q-text{font-size:1rem;line-height:1.7;margin-bottom:12px}
.q-text strong{color:var(--title)}
.q-text em{color:var(--acc2);font-style:normal;font-weight:800}
.mcq{display:flex;flex-direction:column;gap:8px;margin-bottom:6px}
.mcq.nudge{animation:nudge .35s}
@keyframes nudge{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.mcq-opt{padding:12px 14px;border:2px solid var(--line2);border-radius:14px;cursor:pointer;background:var(--card);font-weight:700;min-height:48px;display:flex;align-items:center;transition:border-color .2s,background .2s}
.mcq-opt:hover{border-color:var(--acc)}
.mcq-opt.selected{border-color:var(--acc);background:var(--accbg)}
.mcq-opt.ok{border-color:var(--ok);background:var(--okbg);color:var(--ok)}
.mcq-opt.err{border-color:var(--ko);background:var(--kobg);color:var(--ko)}
.mcq-opt.disabled{pointer-events:none}
.ans-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px}
.ans-lbl{font-weight:800;color:var(--title);font-size:.95rem}
.ans-input{font-family:Georgia,'Times New Roman',serif;font-size:1.15rem;font-weight:600;padding:9px 12px;border:2px dashed var(--acc);border-radius:12px;background:var(--card);text-align:center;outline:none;width:130px;min-height:46px}
.ans-input:focus{border-style:solid;box-shadow:0 0 0 3px var(--accbg)}
.ans-input.ok,.prob-tbl td input.ok{border-color:var(--ok);border-style:solid;background:var(--okbg);color:var(--ok)}
.ans-input.err,.prob-tbl td input.err{border-color:var(--ko);border-style:solid;background:var(--kobg)}
.ans-input:disabled{opacity:.8}
.tbl-wrap{overflow-x:auto;margin:6px -4px 4px;padding:2px 4px}
.prob-tbl{border-collapse:separate;border-spacing:3px;margin:0 auto;font-size:.95rem}
.prob-tbl th,.prob-tbl td{border-radius:8px;text-align:center;min-width:44px;height:42px;padding:2px}
.prob-tbl th.corner{background:var(--card2);font-size:.66rem;line-height:1.2;color:var(--ink2);padding:3px 6px;min-width:70px}
.c-col,.c-row{display:block;white-space:nowrap}.c-col{text-align:right}.c-row{text-align:left}
.prob-tbl .ch{background:var(--c2bg);color:var(--c2);font-weight:800}
.prob-tbl .rh{background:var(--c1bg);color:var(--c1);font-weight:800;white-space:nowrap;padding:2px 8px}
.prob-tbl td.pre{background:var(--card2);font-weight:800;color:var(--ink2);font-size:.85rem}
.prob-tbl td input{width:52px;height:40px;text-align:center;border:2px dashed var(--line2);border-radius:8px;font-family:Georgia,serif;font-size:1rem;font-weight:600;outline:none;background:var(--card);color:var(--ink);padding:0}
.prob-tbl td input:focus{border-color:var(--acc);border-style:solid}
.prob-tbl td input.fix{border-style:solid;border-color:var(--warn);background:var(--warnbg);color:var(--warn);opacity:1}
.fb-corr{line-height:1.9}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-weight:700;margin:0 2px;line-height:1.1;font-size:.95em}
.fr span:first-child{border-bottom:1.5px solid currentColor;padding:0 3px}
@media(max-width:600px){.prob-tbl td input{width:42px;font-size:.92rem}.prob-tbl th,.prob-tbl td{min-width:38px}.prob-tbl{border-spacing:2px}.ans-input{width:110px}}
@media(max-width:380px){.prob-tbl td input{width:36px}}
'''
body='''<header class="top">
  <a class="pillb" href="index.html" aria-label="Retour au menu du site">🏠 <span class="t">Menu</span></a>
  <div class="ttl"><div class="kick">Voyage en montgolfière · 3e</div><h1>Parcours fléché — probabilités</h1></div>
  <button class="pillb icon" id="themeBtn" aria-label="Changer de thème">🌙</button>
</header>
<div class="container">
  <div class="panel recap">
    <div class="recap-tog" id="recTog"><span class="recap-tog-t">🎈 Rappel — probabilités</span><span class="recap-arr" id="recArr">▼</span></div>
    <div class="recap-body" id="recBody"><div class="recap-inner">
      <strong>P(A)</strong> = nombre d'issues qui réalisent A ÷ nombre total d'issues (quand les issues sont équiprobables).<br>
      Une probabilité est toujours comprise entre <strong>0</strong> et <strong>1</strong>.<br>
      • <strong>Expérience aléatoire</strong> : on ne peut pas prévoir le résultat.<br>
      • <strong>Issue</strong> : chaque résultat possible.<br>
      • <strong>Événement certain</strong> : probabilité = 1. <strong>Impossible</strong> : probabilité = 0.<br>
      • <strong>Événement contraire</strong> de A : P(Ā) = 1 − P(A).<br>
      • <strong>Tableau à double entrée</strong> : pour 2 épreuves, le 1er tirage en ligne, le 2e en colonne ; chaque case est une issue.
    </div></div>
  </div>
  <div id="setupScr" class="panel setup">
    <div class="setup-art" id="setupArt"></div>
    <div class="setup-in">
      <div class="setup-t">Prêt pour le décollage ?</div>
      <div class="setup-d">Chaque nuage est une étape : d'abord des calculs simples, puis le vocabulaire, enfin les tableaux à double entrée. Une erreur ? Petit détour par une zone de turbulences (2 exercices plus simples) avant de retenter le nuage.</div>
      <div class="opts"><button class="opt" data-n="5">5 nuages<small>baptême de l'air</small></button><button class="opt active" data-n="7">7 nuages<small>balade</small></button><button class="opt" data-n="10">10 nuages<small>grand voyage</small></button></div>
      <button class="go-btn" id="goBtn">Décoller →</button>
    </div>
  </div>
  <div class="panel map-w hidden" id="mapW"><div class="map-h"><span class="map-l">🎈 Ton vol</span><div class="map-st" id="mapSt"></div></div><div class="map-svg" id="mapSvg"></div><button class="map-back" onclick="backToSetup()">← Revenir au choix du parcours</button></div>
  <div class="panel ex hidden" id="exCard">
    <div class="ex-top"><span class="ex-num" id="exNum"></span><span class="badge" id="exBadge"></span></div>
    <div id="zone"></div>
    <div class="fb" id="fb"><div class="fb-t" id="fbT"></div><div class="fb-d" id="fbD"></div>
      <div class="fb-corr" id="fbC"></div>
      <button class="nxt" id="nxtBtn">Suite →</button>
    </div>
  </div>
  <div class="panel score" id="scoreCard"><span class="sc-e" id="scE"></span><div class="sc-t" id="scT"></div><div class="sc-s" id="scS"></div><div class="sc-m" id="scM"></div><div class="sc-bs" id="scB"></div><button class="restart" id="restBtn">🔄 Nouveau vol</button></div>
</div>'''
assemble(name,fonts,css,body,sc)
