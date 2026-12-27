/* ══════════════════════════════════════════════════════════════
   L'IMMEUBLE QUI TOURNE — le moteur du mode histoire du Cube
   Chargé après le script de jeu_cube.html, dont il utilise le cube
   (vue, coup, annuler…), le solveur (resoudre) et les parties
   « hors-série » (Hors). Les textes et les niveaux sont dans niveaux.js.
   La progression est rangée avec celle du Cube : memo.histoire.
   ══════════════════════════════════════════════════════════════ */
var Histoire=(function(){
'use strict';
var DOS='cube-histoire/images/', NOMS_P={lou:'Lou',sacha:'Sacha',diallo:'Madame Diallo',berger:'Monsieur Berger',basile:'Basile'};
var HUM={neutre:0,sourire:1,joie:2,inquiet:3,surpris:4,gene:5}, NOMC=['blanc','jaune','vert','bleu','rouge','orange'];
var PLATS=[]; HISTOIRE.chapitres.forEach(function(C){ C.niveaux.forEach(function(N){ N.ch=C; PLATS.push(N); }); });
var M=memo.histoire=memo.histoire||{n:0,intro:false}; if(!M.vus) M.vus={};
var H={N:null,m:null,i:0,k:0,actif:false};

/* ── lire le cube ── */
function base(){ return jouer(cubeNeuf(),'z2'); }
function pieces(st){ var o={}, L=[]; st.forEach(function(e){ var k=e.p.join(); if(!o[k]){ o[k]={p:e.p,s:[]}; L.push(o[k]); } o[k].s.push(e); });
  L.forEach(function(P){ P.c=P.s.map(function(e){ return e.c; }).sort(); P.id=P.c.join(''); P.blanc=P.c.indexOf(BLANC)>=0; }); return L; }
function centres(st){ var o={}; st.forEach(function(e){ if(e.p.join()===e.n.join()) o[e.n.join()]=e.c; }); return o; }
function chezLui(P,C){ return P.s.every(function(e){ return C[e.n.join()]===e.c; }); }
function auSec(P){ return P.s.length===2&&P.s.some(function(e){ return e.c===BLANC&&e.n[1]===1; }); }
function blancDessous(P){ return P.s.some(function(e){ return e.c===BLANC&&e.n[1]===-1; }); }
var arete=function(P){ return P.s.length===2&&P.blanc; }, coin=function(P){ return P.s.length===3&&P.blanc; };
/* la case de l'immeuble où une pièce doit rentrer */
function maison(P,C){ var p=[0,0,0]; Object.keys(C).forEach(function(n){ if(P.c.indexOf(C[n])>=0) n.split(',').forEach(function(x,i){ p[i]+=+x; }); }); return p; }
var IDS={WG:[0,2],WO:[0,5],WB:[0,3],WR:[0,4]};
function choisis(st,qui){ var L=pieces(st), C=centres(st);
  if(qui==='aretesBlanches') return L.filter(arete);
  if(qui==='coinsBlancs') return L.filter(coin);
  if(qui==='rdc') return L.filter(function(P){ return arete(P)||coin(P); });
  if(qui==='malRanges') return L.filter(function(P){ return arete(P)&&!chezLui(P,C); });
  if(qui==='coin') return L.filter(function(P){ return coin(P)&&!chezLui(P,C); });
  return L.filter(function(P){ return qui.split(' ').some(function(q){ return P.id===IDS[q].slice().sort().join(''); }); }); }

/* ── les départs ── */
function hasardBas(){ var st, L; do{ st=jouer(base(),melange(22)); L=pieces(st).filter(arete); var C=centres(st); }
  while(L.some(function(P){ return chezLui(P,C); })||L.filter(auSec).length>1); return st; }
/* un cube au hasard, résolu jusqu'à l'étape « e » (non comprise) */
function jusqua(e,ok){ for(var g=0;g<200;g++){ var st=jouer(base(),melange(22)), P; try{ P=resoudre(st,1); }catch(x){ continue; }
    for(var i=0;i<P.length&&P[i].e<e;i++){ var m=mvt(P[i].m); tourner(st,m.a,m.l,m.d); }
    if(!ok||ok(st)) return st; } return st; }
function croixFaite(st){ var C=centres(st); return pieces(st).filter(arete).every(function(P){ return chezLui(P,C); }); }
function rdcFait(st){ var C=centres(st); return croixFaite(st)&&pieces(st).filter(coin).every(function(P){ return chezLui(P,C); }); }
/* un rez-de-chaussée complet, d'où un seul coin est sorti : il faudra « k » formules pour le rentrer */
function sortCoin(k,avant,apres){ var s=[]; for(var i=0;i<k;i++) s.push("U R U' R'"); /* la formule à l'envers */
  var t=['','y',"y'",'y2'][Math.floor(Math.random()*4)]; return jouer(jusqua(4,rdcFait),[t].concat(s,[avant||'',apres||'']).join(' ').replace(/ +/g,' ').trim()); }
var DEPARTS={
  melangeBas:hasardBas,
  marguerite:function(){ return jusqua(2,function(st){ var C=centres(st), L=pieces(st).filter(arete);
    /* les quatre en haut, dans un ordre qui oblige à les traiter un par un */
    if(L.filter(auSec).length<4) return false; var max=0; ['','U',"U'",'U2'].forEach(function(u){ var s2=jouer(copie(st),u), n=pieces(s2).filter(arete).filter(function(P){ return P.s.some(function(e){ return e.c!==BLANC&&C[e.n.join()]===e.c; }); }).length; max=Math.max(max,n); if(u==='') st.z=n; });
    return max<4&&st.z===0; }); },
  imposteurs:function(){ return jouer(jusqua(3,croixFaite),['','y',"y'",'y2'][Math.floor(Math.random()*4)]+" F2 U' R2 U F2 "+['','y',"y'"][Math.floor(Math.random()*3)]); },
  croix:function(){ return jusqua(3,function(st){ if(!croixFaite(st)) return false; var C=centres(st), L=pieces(st).filter(coin); return L.filter(function(P){ return P.p[1]===1; }).length>=3&&!L.some(function(P){ return chezLui(P,C); }); }); },
  coin1:function(){ return sortCoin(1); }, coin3:function(){ return sortCoin(3); }, coin5:function(){ return sortCoin(5); },
  coinU:function(){ return sortCoin(Math.random()<.5?1:3,Math.random()<.5?'U':'U2'); },
  coinUY:function(){ return sortCoin(1,Math.random()<.5?"U'":'U2',Math.random()<.5?'y':'y2'); },
  coinTordu:function(){ return sortCoin(2,'',Math.random()<.5?'y':''); },
  coinsMeles:function(){ return jusqua(3,function(st){ if(!croixFaite(st)) return false; var C=centres(st), L=pieces(st).filter(coin); return L.filter(function(P){ return P.p[1]===-1&&!chezLui(P,C); }).length===1&&!L.some(function(P){ return chezLui(P,C); }); }); }
};
function depart(e){ return DEPARTS[e]?DEPARTS[e]():jouer(base(),e); }

/* ── où en est l'élève : les voisins suivis (H.ids), ceux dont la fenêtre est allumée ── */
function suivis(){ return pieces(vue.etat).filter(function(P){ return H.ids.indexOf(P.id)>=0; }); }
function range(P,C,but){ if(but==='terrasse') return auSec(P); if(but==='unEnBas') return P.p[1]===-1&&blancDessous(P); return chezLui(P,C); }
function bilan(){ var m=H.m, C=centres(vue.etat), tous=pieces(vue.etat), ok=suivis().filter(function(P){ return range(P,C,m.but); }).length;
  var croix=tous.filter(arete).filter(function(P){ return chezLui(P,C); }).length, demi=m.but==='terrasse'?0:tous.filter(arete).filter(auSec).length;
  return {ok:ok,croix:croix,note:ok*10+(m.but==='terrasse'?0:croix*3+demi)}; }
function eclaire(){ var m=H.m, C=centres(vue.etat); if(!m) return;
  var croix=m.croix||m.t==='formule'||m.t==='casse', noir=m.noir||m.t==='trouver', franc=m.t==='trouver'||m.t==='adresse';
  pieces(vue.etat).forEach(function(P){ var suivi=H.ids.indexOf(P.id)>=0, lit=!noir&&(suivi||croix&&P.blanc)&&(m.but==='terrasse'?auSec(P):m.but==='unEnBas'?false:chezLui(P,C)||(m.but==='maison'||m.but==='rdc')&&auSec(P)&&H.N.epreuve);
    var centre=P.s.length===1; P.s.forEach(function(e){ e.lit=lit||centre; e.terne=!centre&&!suivi&&!franc&&!(croix&&P.blanc); }); }); }

/* ── l'habit de l'immeuble : une fenêtre sur chaque case, une porte pour les gardiens ── */
function habille(Q,ax,s,a1,a2,e,L){ var c=this.c, n=unite(ax,s), haut=ax===1?[0,0,-s]:[0,1,0], dr=vectoriel(haut,n);
  var G1=[(Q[1][0]-Q[0][0])/2,(Q[1][1]-Q[0][1])/2], G2=[(Q[3][0]-Q[0][0])/2,(Q[3][1]-Q[0][1])/2];
  var R=[dr[a1]*G1[0]+dr[a2]*G2[0],dr[a1]*G1[1]+dr[a2]*G2[1]], U=[haut[a1]*G1[0]+haut[a2]*G2[0],haut[a1]*G1[1]+haut[a2]*G2[1]];
  var gris=e.terne?.42:1, k=L; function g(r,v,b){ return 'rgb('+Math.round(r*k)+','+Math.round(v*k)+','+Math.round(b*k)+')'; }
  c.save(); c.transform(R[0]/50,R[1]/50,-U[0]/50,-U[1]/50,(Q[0][0]+Q[2][0])/2,(Q[0][1]+Q[2][1])/2);
  var centre=e.p.join()===e.n.join(), i, j;
  if(ax===1){ /* la terrasse et le jardin : une dalle, sans fenêtre */
    c.lineWidth=3; c.strokeStyle='rgba(60,40,10,'+(.3*gris)+')'; c.strokeRect(-29,-29,58,58);
    if(centre){ c.beginPath(); c.arc(0,0,13,0,6.2832); c.fillStyle='rgba(90,55,20,.55)'; c.fill(); }
    else if(e.lit){ c.fillStyle='rgba(255,170,50,.95)'; c.beginPath(); c.arc(0,0,14,0,6.2832); c.fill(); c.fillStyle='#fff3cf'; c.beginPath(); c.arc(0,0,7,0,6.2832); c.fill(); } }
  else if(centre){ c.fillStyle=g(255,248,234); c.fillRect(-22,-26,44,68); c.fillStyle=g(138,84,52); c.fillRect(-16,-6,32,46); c.fillStyle='#ffd27a'; c.fillRect(-16,-20,32,11); c.beginPath(); c.arc(9,18,3.4,0,6.2832); c.fill(); }
  else { if(e.lit){ c.fillStyle='rgba(255,205,110,.3)'; c.fillRect(-42,-42,84,84); c.fillStyle='rgba(255,215,130,.4)'; c.fillRect(-35,-36,70,68); }
    c.fillStyle=g(255,248,234); c.fillRect(-28,-29,56,54);
    c.fillStyle=e.lit?'#ffcf70':g(38,48,78); for(i=0;i<2;i++) for(j=0;j<2;j++) c.fillRect(-23+i*25,-24+j*24,21,20);
    c.fillStyle=g(255,248,234); c.fillRect(-34,24,68,7); }
  c.restore(); }

/* ── le meilleur geste suivant : une recherche courte sur les seules arêtes blanches ── */
var TESTS=['R',"R'",'L',"L'",'F',"F'",'U',"U'",'D',"D'",'B',"B'",'R2','L2','F2','U2','D2','B2'];
function cherche(but){ var C=centres(vue.etat), ids=H.ids, dep=[]; pieces(vue.etat).forEach(function(P){ if(arete(P)&&ids.indexOf(P.id)>=0) dep=dep.concat(P.s); });
  function note(st){ var n=0; for(var i=0;i<st.length;i+=2){ var a=st[i].c===BLANC?st[i]:st[i+1], b=a===st[i]?st[i+1]:st[i];
      if(but==='terrasse') n+=a.n[1]===1?1:0; else n+=a.n[1]===-1&&C[b.n.join()]===b.c?2:a.n[1]===1?1:0; } return n; }
  var n0=note(dep), file=[{s:dep,c:[]}], mieux=null, vus={};
  function cle(st){ return st.map(function(e){ return e.p.join('')+e.n.join(''); }).join('|'); }
  for(var pr=0;pr<5&&!mieux;pr++){ var suite=[]; for(var i=0;i<file.length;i++) for(var t=0;t<TESTS.length;t++){ var T=TESTS[t], der=file[i].c[file[i].c.length-1]; if(der&&der.charAt(0)===T.charAt(0)) continue;
        var st=jouer(copie(file[i].s),T), c=file[i].c.concat(T); if(note(st)>n0){ if(!mieux||(/B/.test(mieux.join())&&!/B/.test(c.join()))) mieux=c; } else if(pr<4){ var k=cle(st); if(!vus[k]){ vus[k]=1; suite.push({s:st,c:c}); } } }
    file=suite; }
  return mieux; }

/* ══════════ L'ÉCRAN : scènes, plan de l'immeuble, carnet ══════════ */
var E=document.createElement('div'); E.id='histoire'; E.className='hi'; E.hidden=true; E.setAttribute('role','dialog'); E.setAttribute('aria-modal','true'); E.setAttribute('aria-label','L\'immeuble qui tourne'); document.body.appendChild(E);
function tete(qui,hum,cl){ return '<span class="hi-tete '+(cl||'')+'" role="img" aria-label="'+NOMS_P[qui]+'"><i style="background-image:url('+DOS+qui+'.webp);background-position:'+(HUM[hum]||0)*20+'% 0"></i></span>'; }
function montre(html,cl,fond){ E.className='hi '+cl; E.innerHTML='<div class="hi-fond" style="background-image:url('+DOS+fond+'.webp)"></div>'+typo(html); E.hidden=false; accueil.inert=true; jeu.inert=true; }
function cache(){ E.hidden=true; E.innerHTML=''; accueil.inert=false; jeu.inert=false; suite=null; }
var suite=null;
/* une suite de scènes : on touche l'écran pour avancer */
function scenes(S,fin){ var L=[], i=-1; S.forEach(function(s){ s.l.forEach(function(r){ L.push([s.fond,r]); }); });
  if(!L.length){ fin(); return; } var fondVu='';
  function va(){ i++; if(i>=L.length){ cache(); fin(); return; } var f=L[i][0], r=L[i][1], nar=!r[0];
    if(f!==fondVu){ montre('<button class="hi-passe" data-h="passe">Passer la scène</button><button class="hi-boite" data-h="avance"></button>','hi-scene',f); fondVu=f; if(f==='orage'&&!Fx.calme) E.classList.add('eclair'); }
    var b=E.querySelector('.hi-boite'); b.className='hi-boite'+(nar?' recit':''); b.innerHTML=typo((nar?'':tete(r[0],r[1]))+'<span class="hi-texte">'+(nar?'':'<b class="hi-nom">'+NOMS_P[r[0]]+'</b>')+'<span>'+r[2]+'</span></span><span class="hi-suite" aria-hidden="true"></span>');
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if(i) Son.tic(); b.focus({preventScroll:true}); }
  suite={avance:va,passe:function(){ cache(); fin(); }}; va(); suite={avance:va,passe:function(){ cache(); fin(); }}; }

function fait(N){ return PLATS.indexOf(N)<M.n; }
function finiCh(C){ return C.niveaux.every(fait); }
function plan(){ if(Hors.type==='histoire') quitteNiveau(); if(enJeu) versAccueil(); Son.init();
  var suivant=PLATS[M.n], h='<header class="hi-haut"><button class="rond" data-h="sortir" aria-label="Retour au menu du Cube"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h2>L\'immeuble qui tourne</h2><button class="bt" data-h="carnet">Mon carnet</button></header><div class="hi-plan">';
  h+='<div class="hi-cta"><p>'+(M.n===0?'Une nuit d\'orage, un immeuble en forme de cube se met à pivoter. Aide Lou à ramener chaque voisin chez lui, et apprends <b>pour de vrai</b> à résoudre le Rubik\'s Cube.':suivant?'Prochain niveau : <b>'+suivant.nom+'</b>'+(M.cours&&M.cours.id===suivant.id?' <small>(épreuve commencée)</small>':''):'Tu sais ranger tout le rez-de-chaussée d\'un cube mélangé. La suite de l\'histoire arrive bientôt !')+'</p>';
  h+=suivant?'<button class="bt plein large" data-h="continue">'+(M.n===0?'Commencer l\'histoire':'Continuer')+'</button>':'<button class="bt plein large" data-h="refaire">Refaire l\'épreuve du rez-de-chaussée</button>';
  if(!memo.tuto&&M.n===0) h+='<button class="lien" data-h="tuto">Jamais touché au Cube ? Fais d\'abord le tutoriel (3 minutes)</button>';
  h+='</div><ol class="hi-etages"><li class="ferme"><b>Dernier étage</b><span>Chapitres 5 à 8, bientôt</span></li><li class="ferme"><b>Premier étage</b><span>Chapitre 4, bientôt</span></li>';
  HISTOIRE.chapitres.slice().reverse().forEach(function(C){ var ouvert=suivant&&suivant.ch===C||fait(C.niveaux[0]), fini=finiCh(C);
    h+='<li class="'+(fini?'fini':ouvert?'ouvert':'ferme')+'"><b><small>Chapitre '+C.id+'</small>'+C.nom+'</b><span>'+C.but+'</span><div class="hi-fen">'+C.niveaux.map(function(N){ var f=fait(N), s=N===suivant; return '<button data-niveau="'+N.id+'" class="'+(f?'lit':s?'ici':'')+(N.epreuve?' ep':'')+'"'+(f||s?'':' disabled')+' aria-label="'+N.nom.replace(/"/g,'')+(f?' (réussi)':s?'':' (pas encore ouvert)')+'" title="'+N.nom+'"></button>'; }).join('')+'</div></li>'; });
  h+='</ol><p class="hi-credits">Décors : kits 3D de Kenney (CC0). Personnages : « Adventurer » de Lisa Wischofsky, par DiceBear (CC BY 4.0).</p></div>';
  montre(h,'plan',M.n===0?'orage':finiCh(HISTOIRE.chapitres[2])?'soir':M.n<5?'inonde':'jardin'); var b=E.querySelector('.plein'); if(b) b.focus({preventScroll:true}); }
function dessinCarnet(m){ return '<div class="dessin">'+dessin(m)+'</div>'; }
function carnet(retour){ var ferme=H.actif&&H.N&&H.N.epreuve, h='<div class="hi-carnet"><header><h2>Le carnet de Lou</h2><button class="bt" data-h="'+(retour?'fermeCarnet':'plan')+'">Fermer</button></header>';
  if(ferme) h+='<p>Pendant une épreuve, le carnet reste fermé : tout est déjà dans ta tête.</p><p>Tu bloques ? Quitte l\'épreuve et refais un niveau du chapitre. Ta partie t\'attendra.</p>';
  else { h+='<section><h3>Les règles de l\'immeuble</h3><ul><li>Les <b>gardiens</b> sont au centre de chaque façade. Ils ne changent jamais de place entre eux.</li><li>Un <b>voisin</b> a deux façades, ou trois s\'il habite un angle. Ses couleurs sont son adresse.</li><li><b>Jaune</b> : la terrasse, en haut. <b>Blanc</b> : le jardin, en bas.</li></ul></section>';
    var n=0; HISTOIRE.chapitres.forEach(function(C){ var K=C.carnet, vu=finiCh(C)||(C.id===3&&fait(C.niveaux[2])); if(!vu) return; n++;
      h+='<section><h3>'+K.t+'</h3><div class="hi-deux">'+'<div>'+dessinCarnet(K.dessin)+'<small>'+(K.legende||'vu du ciel')+'</small></div><ul>'+K.x.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul></div>'+(K.formule?'<div class="formule"><div class="nom"><span>La formule des coins</span></div><div class="puces">'+pucesDe(K.formule)+'</div></div>':'')+'</section>'; });
    if(!n) h+='<p>Les autres pages sont encore blanches. Lou y écrira ce que tu découvres, chapitre après chapitre.</p>'; }
  montre(h+'</div>','carnet',M.n<5?'loge':'loge'); E.querySelector('.bt').focus(); }

/* ══════════ UN NIVEAU ══════════ */
var peauAvant=null;
function joue(N){ var C=N.ch, premier=N===C.niveaux[0], S=[];
  if(N===PLATS[0]&&!M.intro) S=S.concat(HISTOIRE.prologue);
  if(premier&&!M.vus['o'+C.id]) S=S.concat(C.ouverture);
  if(!(M.cours&&M.cours.id===N.id)) S.push({fond:'loge',l:N.intro});
  scenes(S,function(){ M.intro=true; M.vus['o'+C.id]=1; sauver(); entre(N); }); }
function entre(N){ Hors.entre('histoire','libre'); H.actif=true; H.N=N; H.i=0; peauAvant=peauAvant||PEAU; PEAU=PEAUX[0]; vue.habille=habille; vue.ressort=true; vue.lacet=LACET0; vue.tangage=TANG0;
  document.querySelector('.jeu .scene').style.setProperty('--rue','url('+new URL(DOS+'rue-'+N.ch.fond+'.webp',location.href)+')');
  $('hiTitre').innerHTML=typo('<small>Chapitre '+N.ch.id+'</small>'+N.nom); manche(0); }
function quitteNiveau(){ if(!H.actif) return; gardeCours(); H.actif=false; H.m=null; H.fini=false; clearTimeout(H.t); vue.habille=null; if(peauAvant){ PEAU=peauAvant; peauAvant=null; } $('blocHistoire').innerHTML=''; }
function gardeCours(){ if(!H.actif||!H.N||!H.N.epreuve||H.fini) return; if(!coups&&!M.cours) return; M.cours={id:H.N.id,c:coups,e:vue.etat.map(function(e){ return e.p.concat(e.n,[e.c]); })}; sauver(); }
function manche(i,garde){ var N=H.N, m=N.manches[i]; clearTimeout(H.t); H.i=i; H.m=m; H.fini=false; H.k=0; H.pas=0; H.err=0; H.rates=0; H.vus={}; H.ouvert=0; H.trouves=[]; H.dit=null;
  vue.vider(); vue.sel=null; bloque=false; coups=0;
  if(M.cours&&M.cours.id===N.id&&!garde){ vue.etat=M.cours.e.map(function(q){ return {p:q.slice(0,3),n:q.slice(3,6),c:q[6]}; }); coups=M.cours.c||0; }
  else if(garde==='meme') vue.etat=copie(H.debut); else if(m.etat) vue.etat=depart(m.etat);
  hist=[]; H.chemin=null; Guide.replanifie(); H.debut=copie(vue.etat); H.ids=ids(m); H.croix=0;
  if(m.t==='gardien'||m.t==='adresse') H.ordre=melangeListe(H.ids.slice());
  if(m.t==='formule'||m.t==='casse') H.P=aplatir(m.seq||'');
  eclaire(); H.b=bilan(); H.sur={note:H.b.note,e:copie(vue.etat)}; note();
  affiche(); repere(); majPad(); document.querySelector('.panneau').scrollTop=0; }
function ids(m){ var q=m.qui||(m.t==='gardien'?'aretesBlanches':m.t==='adresse'?null:'coin');
  if(!q) return pieces(vue.etat).filter(function(P){ return coin(P)&&P.p[1]===1; }).map(function(P){ return P.id; });
  return choisis(vue.etat,q).map(function(P){ return P.id; }); }
function melangeListe(L){ for(var i=L.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=L[i]; L[i]=L[j]; L[j]=t; } return L; }
function cible(){ return H.m.t==='gardien'||H.m.t==='adresse'?H.ordre[H.k]:null; }
function piece(id){ return pieces(vue.etat).filter(function(P){ return P.id===id; })[0]; }
/* les contours : la pièce dont on parle, et selon l'aide demandée, sa maison puis la flèche du geste */
function repere(){ var m=H.m, v=[], b=null, I; if(!m||H.fini){ vue.indice=null; return; } var C=centres(vue.etat);
  if(m.t==='trouver') v=H.trouves.map(function(id){ return piece(id).p; });
  else if(cible()) v=[piece(cible()).p];
  else if(m.t==='formule'||m.t==='casse'||H.ids.length===1) v=suivis().map(function(P){ return P.p; });
  I={a:0,l:[],d:1,sansFleche:true,v:v.length?v:null,b:null};
  if(m.t==='formule'&&(m.mode==='fleches')){ var g=mvt(H.P[H.pas]||'U'); I={a:g.a,l:g.l,d:g.d,coul:TEINTE[GESTES[H.P[H.pas]||'U'][2]],sombre:true,v:v,b:null}; }
  if(m.t==='gestes'&&H.pas>=2){ var A=conseil(); if(A){ I.v=A.v; I.b=A.b; if(H.pas>=3){ var q=mvt(A.m); I.a=q.a; I.l=q.l; I.d=q.d; I.coul=TEINTE[GESTES[A.m][2]]; I.sansFleche=false; I.sombre=true; } } }
  vue.indice=I.v||I.b||!I.sansFleche?I:null; }
/* quel voisin déplacer maintenant, et avec quel geste ? Le chemin trouvé est gardé tant que l'élève le suit :
   au milieu d'un demi-tour, on ne lui conseille donc jamais de revenir en arrière. */
function conseil(){ var m=H.m, C=centres(vue.etat), P, L, av, ap, nom;
  if(m.but==='coins'||m.but==='rdc'){ var x=Guide.plan[0]; return x?{m:x.m,v:x.v,b:m.croix?x.b:null,deux:x.paire===1}:null; }
  if(!H.chemin||!H.chemin.g.length){ L=cherche(m.but==='terrasse'?'terrasse':'maison'); if(!L) return null;
    av=suivis().filter(function(q){ return range(q,C,m.but); }).map(function(q){ return q.id; }); ap=pieces(jouer(copie(vue.etat),L.join(' ')));
    P=ap.filter(function(q){ return H.ids.indexOf(q.id)>=0&&range(q,C,m.but)&&av.indexOf(q.id)<0; })[0]||suivis().filter(function(q){ return av.indexOf(q.id)<0; })[0];
    H.chemin={g:aplatir(L.join(' ')),id:P?P.id:null}; }
  L=H.chemin.g; P=H.chemin.id?piece(H.chemin.id):null; nom=L[0]; if(nom.charAt(0)==='B') nom='y';
  return {m:nom,deux:nom===L[0]&&L[1]===nom,v:P?[P.p]:null,b:P&&m.but!=='terrasse'?[maison(P,C)]:null}; }
/* l'élève a joué « nom » : il suit le chemin, il tourne l'immeuble, ou il fait autre chose (on cherchera de nouveau) */
function avance(nom){ var K=H.chemin, g=K&&K.g; if(!g||!g.length) return;
  if(nom.charAt(0)==='y'){ var r=mvt(nom); K.g=g.map(function(x){ var q=mvt(x), p=quart(unite(q.a,q.l[0]),r.a,r.d), w=quart(unite(q.a,q.d),r.a,r.d), a=p[0]?0:p[1]?1:2; return nomDe(a,[p[a]],w[a]); }); }
  else if(g[0]===nom) g.shift(); else if(g[1]===g[0]&&nom===inverse(g[0])){ g.shift(); g[0]=nom; } else H.chemin=null; }
/* le geste, avec les mots de l'histoire */
function enMots(nom){ var t=GESTES[nom][3].replace('le cube entier','l\'immeuble entier').replace(/la face avant/,'la façade de devant').replace(/la face d/,'la façade d').replace('l\'étage du haut','la terrasse'); return t.charAt(0).toLowerCase()+t.slice(1); }

/* ── le panneau ── */
function compte(){ var m=H.m; if(m.t==='trouver') return [H.trouves.length,m.n]; if(m.t==='gardien'||m.t==='adresse') return [H.k,m.tours]; if(m.t==='gestes') return [Math.min(H.b.ok,m.sur),m.sur]; return null; }
function affiche(){ var N=H.N, m=H.m, c=compte(), i, h='<div class="etiquette">'+(N.epreuve?'Épreuve, sans aide':N.manches.length>1?'Mission '+(H.i+1)+' sur '+N.manches.length:'Mission')+'</div>';
  if(m.t==='formule'){ var P=H.P, mem=m.mode==='memoire';
    h+='<p class="hi-consigne">'+(m.mode==='fleches'?(m.dire?m.dire[H.pas]||'':''):mem?'<b>De mémoire.</b> Joue les quatre gestes de la formule, dans l\'ordre.':'Joue la formule en lisant la notice : une lettre pour la façade, une flèche pour le sens.')+'</p>';
    h+='<div class="puces hi-formule">'+P.map(function(g,k){ var vu=k<H.pas, cacheG=mem&&!vu&&!(k===H.pas&&H.rates>=2); return cacheG?'<span class="puce hi-x'+(k===H.pas?' ici':'')+'">?</span>':puce(g,1,k===H.pas?'suivant':vu?'hi-vu':''); }).join('')+'</div>'; }
  else h+='<p class="hi-consigne">'+m.consigne+'</p>';
  if(c){ h+='<div class="hi-compte"><span>'+m.compteur+' : <b>'+c[0]+' / '+c[1]+'</b></span><span class="hi-lum" aria-hidden="true">'; for(i=0;i<c[1];i++) h+='<i class="'+(i<c[0]?'lit':'')+'"></i>'; h+='</span></div>'; }
  if(H.dit) h+='<div class="hi-bulle'+(H.dit[3]?' faux':'')+'" role="status">'+tete(H.dit[0],H.dit[1],'mini')+'<p>'+H.dit[2]+'</p></div>';
  h+='<div class="rangee hi-boutons">';
  if(m.t!=='formule'&&!N.epreuve) h+='<button class="bt" data-j="indice">'+(H.pas===0?'Un indice':m.t==='gestes'&&H.pas<3?'Un autre indice':'Revoir l\'indice')+'</button>';
  if(m.t==='gestes'){ h+='<button class="bt" data-j="annule">Annuler</button>'; if(H.b.note<H.sur.note) h+='<button class="bt" data-j="sur">Dernier moment sûr</button>'; }
  if(m.t==='gestes') h+='<button class="bt" data-j="recommence">Recommencer</button>';
  h+='<button class="bt" data-j="carnet">Carnet</button></div>';
  $('blocHistoire').innerHTML=typo(h); }
function dis(qui,hum,t,faux){ H.dit=[qui,hum,t,faux]; affiche(); if(faux){ var b=document.querySelector('.hi-bulle'); if(b){ b.classList.add('pop'); if(b.scrollIntoView) b.scrollIntoView({block:'nearest'}); } } }
function erreur(cle){ var n=coups; if(H.vus[cle]!=null&&n-H.vus[cle]<6) return; H.vus[cle]=n; dis('sacha',cle==='tordu'?'neutre':'gene',HISTOIRE.erreurs[cle],true); vibre(30); }
function refuse(cle,nom){ hist.pop(); if(!Fx.calme) vue.rougeur=.35; dis('sacha','neutre',HISTOIRE.erreurs[cle],true); coup(inverse(nom),{annule:true,duree:150}); }

/* ── un geste vient d'être joué ── */
function suit(nom,o){ if(!H.actif||!H.m) return; var m=H.m, rot=estRotation(nom), f=nom.charAt(0); if(H.fini){ return; }
  if(!o.annule){ if(f==='x'||f==='z'){ refuse('couche',nom); return; } if('MES'.indexOf(f)>=0){ refuse('gardien',nom); return; }
    if(!rot&&(m.t==='trouver'||m.t==='gardien'||m.t==='adresse')){ refuse('regarde',nom); return; } }
  avance(nom); eclaire();
  if(m.t==='formule'){ if(!o.annule) formule(nom,rot); repere(); return; }
  if(m.t==='casse'){ if(!rot&&!o.annule){ H.b=bilan(); var bien=H.b.ok>=1&&H.b.croix===4; if(bien||(H.b.croix<4&&!formuleEnCours())) finManche(bien?'reussi':'rate'); } repere(); affiche(); return; }
  if(m.t!=='gestes'){ repere(); return; }
  var av=H.b, b=H.b=bilan(); if(!rot&&!o.annule) H.dit=null; if(H.pas>1) H.pas=1;
  if(b.note>H.sur.note||(b.note===H.sur.note&&(b.croix===4||m.but==='terrasse'))) H.sur={note:b.note,e:copie(vue.etat)};
  if(b.ok>=m.sur){ finManche(m.but==='unEnBas'?(suivis().some(function(P){ return chezLui(P,centres(vue.etat)); })?'reussi':'rate'):''); return; }
  affiche(); repere(); if(!rot&&!o.annule) classique(av,b,nom); if(H.N.epreuve&&coups%5===0) gardeCours(); }
/* pour « Par la force » : on ne crie pas à la casse si l'élève joue déjà la formule */
function formuleEnCours(){ var F=['R','U',"R'","U'"], g=hist.filter(function(n){ return !estRotation(n); }); return g.length<4&&g.every(function(n,i){ return n===F[i]; })&&g.length>0; }
function formule(nom,rot){ var m=H.m, att=H.P[H.pas];
  if(nom===att){ H.pas++; H.rates=0; H.dit=null; Fx.coup('98,224,138',.6); if(H.pas>=H.P.length){ affiche(); finManche(''); return; } affiche(); return; }
  H.rates++; hist.pop(); if(!Fx.calme) vue.rougeur=.35; var G=GESTES[nom];
  dis('sacha','neutre',rot?'Là, c\'est tout l\'immeuble qui a tourné. Glisse bien <b>sur une fenêtre</b>.':nom===inverse(att)?'C\'est la bonne rangée, mais <b>dans l\'autre sens</b>.':'Ça, c\'était « '+G[0]+' '+G[1]+' ». '+(m.mode==='memoire'?(H.rates>=2?'Je te montre celui-ci.':'Repense à ce que fait chaque geste : ouvrir, faire entrer, refermer, remettre.'):'Regarde bien la lettre et la flèche.'),true);
  coup(inverse(nom),{annule:true,duree:150}); }
function classique(av,b,nom){ var m=H.m, C=centres(vue.etat), L=suivis(), P, moins=b.ok<av.ok, u=nom.charAt(0)==='U', prec=hist[hist.length-2];
  if(m.but==='terrasse'){ if(change(H.lits,L.filter(auSec))) erreur('chasse');
    else if(!u&&L.some(function(q){ return q.p[1]===1&&!auSec(q)&&H.hauts.indexOf(q.id)<0; })) erreur('envers'); }
  else if(m.but==='maison'){ P=L.filter(function(q){ return q.p[1]===-1&&blancDessous(q)&&!chezLui(q,C)&&H.bas.indexOf(q.id)<0; })[0]; if(P&&nom.charAt(0)!=='D') erreur('facade'); else if(moins&&nom.charAt(0)!=='D'&&prec===nom) erreur('deloge'); }
  else { if(b.croix===4){ H.ouvert=0; var q=L.filter(coin).filter(function(x){ return x.p[1]===-1&&!chezLui(x,C)&&H.bas.indexOf(x.id)<0; })[0];
      if(q){ if(maison(q,C).join()===q.p.join()) erreur('tordu'); else erreur('angle'); } }
    else if(m.croix&&++H.ouvert===4) erreur('croix'); }
  note(); }
function note(){ var L=suivis(), f=function(k){ return L.filter(k).map(function(P){ return P.id; }).join(' '); }; H.lits=f(auSec); H.hauts=f(function(P){ return P.p[1]===1; });
  if(H.m.but!=='coins'&&H.m.but!=='rdc'||bilan().croix===4) H.bas=f(function(P){ return P.p[1]===-1; }); }
function change(avant,L){ return (avant||'').split(' ').some(function(id){ return id&&!L.some(function(P){ return P.id===id; }); }); }

/* ── l'élève touche une case ── */
function touche(e){ var m=H.m; if(!m||H.fini||!e) return false; var P=pieces(vue.etat).filter(function(q){ return q.p.join()===e.p.join(); })[0], id;
  if(m.t==='trouver'){ if(H.trouves.indexOf(P.id)>=0) return true; Son.tic();
    if(H.ids.indexOf(P.id)>=0){ H.trouves.push(P.id); H.dit=null; Fx.coup('255,214,120',.5); affiche(); repere(); if(H.trouves.length>=m.n) finManche(''); return true; }
    var t=P.s.length===1?'Celui-là, c\'est un <b>gardien</b> : il est tout seul au centre de sa façade.':P.s.length===3?'Un voisin d\'<b>angle</b> : il a trois façades. On cherche ceux qui en ont deux.':!P.blanc?'Il a bien deux façades, <b>'+NOMC[P.s[0].c]+'</b> et <b>'+NOMC[P.s[1].c]+'</b>, mais aucune n\'est blanche.':'Lui, il est bien chez lui : sa couleur est la même que celle du gardien au-dessus.';
    dis('sacha','neutre',t,true); return true; }
  if(m.t==='gardien'){ Son.tic(); id=piece(cible()); var c=id.s.filter(function(x){ return x.c!==BLANC; })[0].c;
    if(P.s.length>1) dis('sacha','neutre','Touche un <b>gardien</b> : la porte, au centre d\'une façade.',true); else if(P.c[0]===c) bon(); else dis('sacha','neutre','Ce gardien est <b>'+NOMC[P.c[0]]+'</b>. Le voisin entouré a-t-il cette couleur, à part le blanc ?',true); return true; }
  if(m.t==='adresse'){ Son.tic(); id=piece(cible()); var C=centres(vue.etat);
    if(P.p.join()===maison(id,C).join()) bon();
    else if(P.s.length!==3) dis('sacha','neutre','Un voisin à trois façades habite forcément dans un <b>angle</b>.',true);
    else if(P.p[1]!==-1) dis('sacha','neutre','Son blanc dit « côté jardin » : sa maison est <b>tout en bas</b>, au rez-de-chaussée.',true);
    else { var g=P.s.filter(function(x){ return x.n[1]===0; }).map(function(x){ return NOMC[C[x.n.join()]]; }); dis('sacha','neutre','Cet angle est entre les gardiens <b>'+g[0]+'</b> et <b>'+g[1]+'</b>. Compare avec les couleurs du voisin entouré.',true); } return true; }
  return false; }
function bon(){ H.k++; H.dit=null; H.pas=0; Fx.coup('255,214,120',.6); if(H.k>=H.m.tours){ affiche(); finManche(''); } else { affiche(); repere(); } }

/* ── fin d'une mission, puis du niveau ── */
function finManche(res){ var N=H.N; H.fini=true; H.res=res; vue.indice=null; vue.sel=null; affiche(); $('blocHistoire').classList.add('gagne'); setTimeout(function(){ $('blocHistoire').classList.remove('gagne'); },900);
  var der=H.i===N.manches.length-1, rate=res==='rate'; if(!rate){ Son.fanfare(); vue.punch=.7; if(!Fx.calme) vue.confetti(der?70:25); vibre(30); }
  document.querySelectorAll('.hi-boutons button').forEach(function(b){ b.disabled=true; });
  if(!der){ bulle('Mission réussie !',1300); H.t=setTimeout(function(){ if(H.actif&&H.N===N) manche(H.i+1); },1500); return; }
  if(!rate) bulle(N.epreuve?'Épreuve réussie !':'Bravo !',1600);
  if(N.epreuve) M.cours=null; var i=PLATS.indexOf(N), nouveau=i>=M.n; if(nouveau) M.n=i+1; sauver(); Succes.verifie(); majTuile();
  H.t=setTimeout(function(){ if(!H.actif||H.N!==N) return; var C=N.ch, S=[], L=typeof N.fin==='string'?HISTOIRE.fins[N.fin][res||'reussi']:N.fin; if(L.length) S.push({fond:'loge',l:L}); var dernier=N===C.niveaux[C.niveaux.length-1]; if(dernier) S=S.concat(C.fermeture);
    scenes(S,function(){ if(dernier) bilanCh(C); else if(nouveau) joue(PLATS[i+1]); else plan(); }); },rate?1100:1700); }
function bilanCh(C){ var suiv=HISTOIRE.chapitres[C.id]; montre('<div class="hi-carte"><p class="etiquette">Chapitre '+C.id+' terminé</p><h2>'+C.nom+'</h2><p>Une nouvelle page est écrite dans ton carnet : <b>'+C.carnet.t+'</b>.</p>'+(suiv?'':'<p>Prends un vrai cube, mets le centre jaune en haut, et essaie : tu sais ranger tout un étage. Les chapitres suivants arrivent bientôt.</p>')+'<div class="rangee">'+(suiv?'<button class="bt plein large" data-h="continue">Chapitre '+suiv.id+' : '+suiv.nom+'</button>':'')+'<button class="bt'+(suiv?'':' plein')+' large" data-h="plan">Le plan de l\'immeuble</button></div></div>','fin',C.id===1?'terrasse':C.fond);
  E.querySelector('.plein').focus(); }

/* ── les boutons ── */
E.addEventListener('click',function(ev){ var b=ev.target.closest('button'); if(!b){ if(suite&&E.classList.contains('hi-scene')) suite.avance(); return; } var a=b.dataset.h;
  if(b.dataset.niveau){ var N=PLATS.filter(function(x){ return x.id===b.dataset.niveau; })[0]; cache(); joue(N); return; }
  if(a==='avance'&&suite) suite.avance(); else if(a==='passe'&&suite) suite.passe();
  else if(a==='sortir') cache(); else if(a==='continue'){ cache(); if(PLATS[M.n]) joue(PLATS[M.n]); else plan(); }
  else if(a==='refaire'){ cache(); joue(PLATS[PLATS.length-1]); } else if(a==='tuto'){ cache(); Tuto.lance(); }
  else if(a==='plan') plan(); else if(a==='carnet') carnet(false); else if(a==='fermeCarnet') cache(); });
document.addEventListener('keydown',function(e){ if(E.hidden) return; if(e.key==='Escape'){ e.preventDefault(); if(suite&&E.classList.contains('hi-scene')) suite.passe(); else if(E.classList.contains('carnet')){ if(H.actif) cache(); else plan(); } else if(E.classList.contains('plan')) cache(); }
  else if(e.key==='ArrowRight'&&suite){ e.preventDefault(); suite.avance(); } e.stopPropagation(); },true);
$('blocHistoire').addEventListener('click',function(ev){ var b=ev.target.closest('[data-j]'); if(!b||H.fini||!H.m) return; var a=b.dataset.j; Son.init();
  if(a==='carnet'){ carnet(true); return; } if(vue.occupe()) return;
  if(a==='annule') annuler();
  else if(a==='recommence'){ if(H.N.epreuve&&coups>8&&!b.dataset.sur){ b.dataset.sur='1'; b.textContent='Sûr ? Tout refaire'; return; } M.cours=null; manche(H.i,H.N.epreuve?'neuf':'meme'); }
  else if(a==='sur'){ vue.etat=copie(H.sur.e); hist=[]; H.chemin=null; Guide.replanifie(); H.b=bilan(); H.ouvert=0; H.dit=['sacha','sourire','On est revenus avant le problème. Regarde bien, et réessaie.']; H.pas=0; eclaire(); affiche(); repere(); note(); }
  else if(a==='indice'){ var m=H.m; H.pas=Math.min(3,H.pas+1); if(m.t!=='gestes'||H.pas===1||(m.but==='unEnBas')) { H.pas=1; H.dit=['sacha','sourire',m.aide]; if(m.t==='gestes'&&m.but!=='unEnBas') H.pas=1; }
    else { var A=conseil(); if(!A) H.dit=['sacha','sourire',m.aide]; else if(H.pas===2) H.dit=['sacha','sourire','Occupe-toi du voisin <b>entouré en blanc</b>.'+(A.b?' Sa maison est en pointillés dorés.':'')]; else H.dit=['sacha','sourire','Prochain geste : '+enMots(A.m)+(A.deux?', <b>deux fois</b>':'')+'.']; }
    affiche(); repere(); } });
$('btMenu').addEventListener('click',function(e){ if(!H.actif) return; e.stopImmediatePropagation(); if(bloque) return; plan(); },true);
addEventListener('pagehide',gardeCours);
function majTuile(){ var t=$('hiEtat'), s=PLATS[M.n]; if(t) t.textContent=M.n===0?'Commencer l\'histoire':s?'Chapitre '+s.ch.id+' · '+s.nom:'Rez-de-chaussée terminé'; }
$('btHistoire').addEventListener('click',plan); majTuile();
return {suit:suit,touche:touche,quitte:quitteNiveau,plan:plan,joue:joue,entre:entre,manche:manche,H:H,PLATS:PLATS,M:M,DEPARTS:DEPARTS,pieces:pieces,centres:centres,chezLui:chezLui,maison:maison,cherche:cherche,conseil:conseil,avance:avance,cache:cache,scenes:scenes,carnet:carnet,bilan:bilan};
})();
