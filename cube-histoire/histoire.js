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
/* les étages du haut (chapitres 4 à 8) */
function jaune(P){ return P.c.indexOf(JAUNE)>=0; }
var areteJ=function(P){ return P.s.length===2&&jaune(P); }, coinJ=function(P){ return P.s.length===3&&jaune(P); }, milieu=function(P){ return P.s.length===2&&!jaune(P)&&!P.blanc; };
function auCiel(P){ return P.s.some(function(e){ return e.c===JAUNE&&e.n[1]===1; }); }
function aSaPlace(P,C){ return maison(P,C).join()===P.p.join(); }
/* la figure des lampions jaunes, vus du ciel */
function figure(st){ var L=pieces(st).filter(function(P){ return P.s.length===2&&P.p[1]===1&&auCiel(P); }); return L.length===4?'croix':L.length<2?'point':L[0].p[0]===-L[1].p[0]&&L[0].p[2]===-L[1].p[2]?'ligne':'L'; }
/* combien de branches de la croix peut-on mettre devant leur gardien en tournant la terrasse ? et en ce moment ? */
function branches(st){ var max=0, C=centres(st), cote=false; ['','U',"U'",'U2'].forEach(function(u){ var L=pieces(u?jouer(copie(st),u):st).filter(areteJ).filter(function(P){ return chezLui(P,C); }); if(L.length>max) max=L.length; if(L.length===2) cote=L[0].p[0]!==-L[1].p[0]||L[0].p[2]!==-L[1].p[2]; });
  return {max:max,cote:cote,ici:pieces(st).filter(areteJ).filter(function(P){ return chezLui(P,C); }).length}; }
/* jusqu'où l'immeuble est-il rangé ? palier 0 : pas de croix blanche ; 1 : croix ; 2 : rez-de-chaussée ; 3 : deux étages */
function avancement(st){ var C=centres(st), T=pieces(st), n=function(f){ return T.filter(f).filter(function(P){ return chezLui(P,C); }).length; }, a=n(arete), c=n(coin), m=n(milieu), o;
  if(a<4) return {palier:0,note:a*10+T.filter(arete).filter(auSec).length*3};
  if(c<4) return {palier:1,note:50+c*10}; if(m<4) return {palier:2,note:100+m*10};
  a=T.filter(areteJ).filter(auCiel).length; if(a<4) return {palier:3,note:200+a*10+(figure(st)==='ligne'?5:0)};
  o=branches(st); if(o.max<4) return {palier:3,note:300+o.max*10};
  var best=0; ['','U',"U'",'U2'].forEach(function(u){ var s2=u?jouer(copie(st),u):st; if(pieces(s2).filter(areteJ).every(function(P){ return chezLui(P,C); })) best=pieces(s2).filter(coinJ).filter(function(P){ return aSaPlace(P,C); }).length; });
  if(best<4) return {palier:3,note:400+best*10}; return {palier:3,note:500+T.filter(coinJ).filter(auCiel).length*10}; }

/* la case de l'immeuble où une pièce doit rentrer */
function maison(P,C){ var p=[0,0,0]; Object.keys(C).forEach(function(n){ if(P.c.indexOf(C[n])>=0) n.split(',').forEach(function(x,i){ p[i]+=+x; }); }); return p; }
var IDS={WG:[0,2],WO:[0,5],WB:[0,3],WR:[0,4]};
function choisis(st,qui){ var L=pieces(st), C=centres(st);
  if(qui==='aretesBlanches') return L.filter(arete);
  if(qui==='coinsBlancs') return L.filter(coin);
  if(qui==='rdc') return L.filter(function(P){ return arete(P)||coin(P); });
  if(qui==='milieu') return L.filter(milieu);
  if(qui==='milieuEnHaut') return L.filter(function(P){ return milieu(P)&&P.p[1]===1; });
  if(qui==='milieuPerdu') return L.filter(function(P){ return milieu(P)&&!chezLui(P,C); });
  if(qui==='deux') return L.filter(function(P){ return P.s.length>1&&!jaune(P); });
  if(qui==='aretesJaunes') return L.filter(areteJ);
  if(qui==='coinsJaunes') return L.filter(coinJ);
  if(qui==='tout') return L.filter(function(P){ return P.s.length>1; });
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
/* les deux premiers étages rangés, le dernier mélangé par les formules « F » : on tire jusqu'à ce que « ok » soit vrai */
var YY=['','y',"y'",'y2'], UU=['','U',"U'",'U2']; function pris(L){ return L[Math.floor(Math.random()*L.length)]; }
function dessus(F,ok,n){ for(var g=0;g<400;g++){ var st=base(); for(var i=0;i<(n||7);i++) jouer(st,(pris(UU)+' '+pris(YY)+' '+pris(F)).trim().replace(/ +/g,' ')); jouer(st,pris(YY)); if(ok(st)) return st; } return st; }
var TOUT_H=[FORM.croix[1],FORM.croixL[1],FORM.aretes[1],FORM.trois[1]];
function deuxFaits(st){ return avancement(st).palier===3; }
function fig(f,ok){ return dessus(TOUT_H,function(st){ return figure(st)===f&&deuxFaits(st)&&(!ok||ok(st)); }); }
function lampion(st,p){ return pieces(st).some(function(P){ return P.p.join()===p&&auCiel(P); }); }
function chezEux(st){ var C=centres(st); return pieces(st).filter(areteJ).filter(function(P){ return chezLui(P,C); }); }
/* la croix jaune faite, ses branches mélangées */
function branchesMelees(ok){ return dessus([FORM.aretes[1],FORM.trois[1]],function(st){ return figure(st)==='croix'&&ok(st,branches(st)); }); }
/* les branches rangées, les coins mélangés : la ronde, jouée depuis plusieurs côtés */
function coinsRonde(n,ok){ for(var g=0;g<400;g++){ var st=base(); for(var i=0;i<5;i++) jouer(st,(pris(YY)+' '+FORM.trois[1]).trim()); st=jouer(tord(st,[0,2,4]),pris(YY)); var C=centres(st), L=pieces(st).filter(coinJ).filter(function(P){ return aSaPlace(P,C); }); if(L.length===n&&(!ok||ok(st,L))) return st; } return st; }
/* redresse ou tord les quatre coins du haut sans rien changer d'autre (le total est un multiple de 6 formules) */
function tord(st,choix,n){ var k; do{ k=[0,1,2,3].map(function(){ return pris(choix); }); }while((k[0]+k[1]+k[2]+k[3])%6||(n&&k.filter(function(x){ return x; }).length!==n));
  k.forEach(function(x){ for(var i=0;i<x;i++) jouer(st,FORM.tourne[1]); jouer(st,'U'); }); return st; }
function sortMilieu(F,avant,ok){ for(var g=0;g<200;g++){ var st=dessus(TOUT_H,deuxFaits,4); jouer(st,aplatir(F).reverse().map(inverse).join(' ')); if(avant) jouer(st,avant()); if(!ok||ok(st)) return st; } return st; }
function perdus(st){ var C=centres(st); return pieces(st).filter(function(P){ return milieu(P)&&!chezLui(P,C); }); }
function auHasard(){ return (pris(['U',"U'",'U2'])+' '+pris(YY)).trim(); }
var DEPARTS={
  range:function(){ return jouer(base(),pris(YY)); },
  milieuHaut:function(){ return jusqua(4,function(st){ if(!rdcFait(st)) return false; var C=centres(st), L=pieces(st).filter(milieu); return L.filter(function(P){ return P.p[1]===1; }).length>=3&&!L.some(function(P){ return chezLui(P,C); }); }); },
  milieuD:function(){ return sortMilieu(FORM.areteD[1]); }, milieuG:function(){ return sortMilieu(FORM.areteG[1]); },
  milieu1:function(){ return sortMilieu(pris([FORM.areteD[1],FORM.areteG[1]]),auHasard); },
  milieu2:function(){ return sortMilieu(FORM.areteD[1],function(){ return (pris(['y',"y'",'y2'])+' '+pris(UU)+' '+aplatir(FORM.areteG[1]).reverse().map(inverse).join(' ')+' '+auHasard()).replace(/ +/g,' '); },function(st){ var L=perdus(st); return L.length===2&&L.every(function(P){ return P.p[1]===1; }); }); },
  milieuRetourne:function(){ return sortMilieu(FORM.areteD[1],function(){ return (pris(UU)+' y '+FORM.areteG[1]+' '+pris(YY)).trim(); },function(st){ var L=perdus(st), C=centres(st); return L.length===1&&aSaPlace(L[0],C)&&croixFaite(st)&&rdcFait(st); }); },
  figures:function(){ var f=pris(['point','L','ligne','croix']); return fig(f,function(st){ var n=pieces(st).filter(function(P){ return P.s.length===3&&P.p[1]===1&&auCiel(P); }).length; return n>=1&&n<4; }); },
  lignePrete:function(){ return fig('ligne',function(st){ return lampion(st,'1,1,0'); }); }, ligneTournee:function(){ return fig('ligne',function(st){ return lampion(st,'0,1,1'); }); },
  LPret:function(){ return fig('L',function(st){ return lampion(st,'-1,1,0')&&lampion(st,'0,1,-1'); }); }, LTourne:function(){ return fig('L',function(st){ return !(lampion(st,'-1,1,0')&&lampion(st,'0,1,-1')); }); },
  point:function(){ return fig('point'); }, hautMele:function(){ return fig(pris(['point','L']),function(st){ return true; }); },
  aretesV:function(){ return branchesMelees(function(st,b){ return b.max===2&&b.cote&&b.ici<2; }); }, aretesO:function(){ return branchesMelees(function(st,b){ return b.max===2&&!b.cote; }); },
  aretesPretes:function(){ return branchesMelees(function(st,b){ return b.max===2&&b.cote&&b.ici===2&&chezEux(st).every(function(P){ return P.p.join()==='1,1,0'||P.p.join()==='0,1,-1'; }); }); },
  ronde1:function(){ return coinsRonde(1); }, ronde0:function(){ return coinsRonde(0); }, rondePrete:function(){ return coinsRonde(1,function(st,L){ return L[0].p.join()==='1,1,1'; }); },
  tordus2:function(){ return jouer(tord(base(),[0,2,4],2),pris(YY)); }, tordus3:function(){ return jouer(tord(base(),[0,2,4],3),pris(YY)); },
  torduPret:function(){ for(;;){ var st=jouer(tord(base(),[0,2,4],3),pris(YY)), s2=jouer(copie(st),FORM.tourne[1]+' '+FORM.tourne[1]), h=function(x){ return pieces(x).some(function(P){ return P.p.join()==='1,1,1'&&auCiel(P); }); }; if(!h(st)&&h(s2)) return st; } },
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
function range(P,C,but){ if(but==='terrasse') return auSec(P); if(but==='croixJaune'||but==='resolu') return auCiel(P); if(but==='coinsPlace') return aSaPlace(P,C); if(but==='unEnBas') return P.p[1]===-1&&blancDessous(P); return chezLui(P,C); }
var HAUTS=['milieu','deux','croixJaune','aretesPlace','coinsPlace','resolu','tout'];
function enHaut(){ return HAUTS.indexOf(H.m.but)>=0; }
/* le but est-il atteint ? en haut, il ne suffit pas d'avoir placé les voisins demandés : les étages du dessous doivent être refermés */
function atteint(b){ var m=H.m; if(b.ok<m.sur) return false; if(!enHaut()) return true; if(m.but==='resolu'||m.but==='tout') return estResolu(vue.etat);
  if(m.but==='milieu'||m.but==='deux') return b.palier===3; if(b.palier<3) return false; return m.but!=='coinsPlace'||chezEux(vue.etat).length===4; }
function bilan(){ var m=H.m, C=centres(vue.etat), tous=pieces(vue.etat), ok=suivis().filter(function(P){ return range(P,C,m.but); }).length;
  var croix=tous.filter(arete).filter(function(P){ return chezLui(P,C); }).length, demi=m.but==='terrasse'?0:tous.filter(arete).filter(auSec).length;
  if(HAUTS.indexOf(m.but)>=0){ var A=avancement(vue.etat); return {ok:ok,croix:croix,palier:A.palier,note:A.note}; }
  return {ok:ok,croix:croix,note:ok*10+(m.but==='terrasse'?0:croix*3+demi)}; }
function eclaire(){ var m=H.m, C=centres(vue.etat); if(!m) return; if(m.t==='guide'){ eclaireGuide(); return; }
  var croix=m.croix||m.t==='formule'||m.t==='casse', noir=m.noir||m.t==='trouver', franc=m.t==='trouver'||m.t==='adresse';
  if(H.N.ch.id>3){ var deux=H.N.ch.id>4; if(m.t==='serie'&&m.q==='place'||m.t==='trouver'||m.t==='adresse'||m.t==='manege') noir=true;
    pieces(vue.etat).forEach(function(P){ var centre=P.s.length===1, suivi=H.ids.indexOf(P.id)>=0, socle=!centre&&(P.blanc||deux&&!jaune(P)), lit;
      lit=m.t==='cycle'?chezLui(P,C):socle?chezLui(P,C)&&(!noir||m.t==='serie'||m.t==='manege'):suivi&&!noir&&m.q!=='figure'&&(H.N.ch.id===5?auCiel(P):H.N.ch.id===8&&m.but!=='tout'?auCiel(P)&&(P.s.length===2?chezLui(P,C):true):m.but==='coinsPlace'?aSaPlace(P,C):chezLui(P,C));
      P.s.forEach(function(e){ e.lit=lit||centre; e.terne=!centre&&!suivi&&!socle&&m.t!=='trouver'&&m.t!=='adresse'&&!(m.q==='figure'&&P.p[1]===1); }); }); return; }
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
  var pu=.5+.5*Math.sin(performance.now()*.005);
  if(e.nuit){ c.fillStyle='rgba(16,10,38,.5)'; c.fillRect(-45,-45,90,90); }
  if(e.rang){ c.globalAlpha=.2+.26*pu; c.fillStyle=e.rang; c.fillRect(-45,-45,90,90); c.globalAlpha=1; c.lineWidth=6; c.strokeStyle=e.rang; c.strokeRect(-42,-42,84,84); }
  if(e.arr&&!vue.anim){ c.fillStyle='rgba(255,205,90,'+(.3+.35*pu)+')'; c.fillRect(-44,-44,88,88); c.lineWidth=17; c.strokeStyle='rgba(20,12,40,.85)'; c.strokeRect(-37,-37,74,74); c.setLineDash([20,12]); c.lineWidth=10; c.strokeStyle='#ffd257'; c.strokeRect(-37,-37,74,74); c.setLineDash([]); }
  if(e.vif){ c.fillStyle='rgba(255,255,255,'+(.08+.24*pu)+')'; c.fillRect(-44,-44,88,88); c.lineWidth=20; c.strokeStyle='rgba(20,12,40,.9)'; c.strokeRect(-38,-38,76,76); c.lineWidth=11+4*pu; c.strokeStyle='#fff'; c.strokeRect(-38,-38,76,76); }
  c.restore(); }

/* ── par-dessus le cube : les étiquettes « Terrasse » et « Jardin », et la main qui montre le glissement ── */
var MAIN=window.Path2D?new Path2D('M-5 2a5 5 0 0 1 10 0v15l3-1a4.500 4.500 0 0 1 5 2l3-.4a4.500 4.500 0 0 1 5 3l2 0a4.500 4.500 0 0 1 4 4.500v12c0 9-6 15-15 15h-4c-6 0-9-2-12-6l-13-17a4.600 4.600 0 0 1 6.500-6.500l5.500 4z'):null;
function parDessus(c,t){ if(!H.actif||!H.m) return; var me=this, k, hB=1e4, bB=-1e4;
  if(H.N.ch.id<4||H.m.t==='guide'){ for(k=0;k<8;k++){ var q=this.proj([k&1?1.5:-1.5,k&2?1.5:-1.5,k&4?1.5:-1.5]); hB=Math.min(hB,q[1]); bB=Math.max(bB,q[1]); }
    var et=function(txt,y,coul){ c.save(); c.font='700 13px "DM Sans",system-ui,sans-serif'; var w=c.measureText(txt).width+38, x=me.w/2; y=Math.max(13,Math.min(me.h-13,y)); c.fillStyle='rgba(20,14,46,.88)'; c.beginPath(); c.moveTo(x-w/2+12,y-12); c.arcTo(x+w/2,y-12,x+w/2,y+12,12); c.arcTo(x+w/2,y+12,x-w/2,y+12,12); c.arcTo(x-w/2,y+12,x-w/2,y-12,12); c.arcTo(x-w/2,y-12,x+w/2,y-12,12); c.fill(); c.fillStyle=coul; c.fillRect(x-w/2+11,y-5,10,10); c.fillStyle='#fff'; c.textBaseline='middle'; c.fillText(txt,x-w/2+27,y+1); c.restore(); };
    et('Terrasse (en haut)',hB-17,'#ffd23c'); if(!(H.montre&&H.montre.l.length===3)) et('Jardin (en bas)',bB+17,'#fff'); }
  /* le voisin à déplacer est de l'autre côté : la ligne sous le cube le dit */
  if(H.m.t==='gestes'&&!this.anim&&!H.fini&&this.zones.length){ var il=this.etat.some(function(e){ return e.vif; }), cache=il&&!this.zones.some(function(z){ return z.e.vif; }); if(cache!==!!H.cache){ H.cache=cache; ditCache(cache); } }
  var g=H.montre; if(!g||this.anim||this.glisse||!MAIN) return; var a, b;
  if(g.l.length===3){ var y=Math.min(this.h-46,bB-(bB-hB)*.1), x0=this.w/2, d=mvt('y').d===g.d?-1:1; var L=Math.min(this.w*.3,150); y=Math.min(this.h-34,bB+14); a=[x0-d*L,y]; b=[x0+d*L,y]; c.save(); c.lineCap='round'; c.lineJoin='round'; [['#140f26',20],[g.coul,11]].forEach(function(s){ c.strokeStyle=s[0]; c.lineWidth=s[1]; c.beginPath(); c.moveTo(a[0],y); c.lineTo(b[0],y); c.moveTo(b[0]-d*20,y-17); c.lineTo(b[0],y); c.lineTo(b[0]-d*20,y+17); c.stroke(); }); c.restore(); }
  else { var B=bandeDe(g); if(!B) return; a=this.proj([0,1,2].map(function(i){ return B.c[i]-B.d[i]*.75; })); b=this.proj([0,1,2].map(function(i){ return B.c[i]+B.d[i]*.75; })); }
  var f=(t%1900)/1900, u=f<.18?0:f>.75?1:(f-.18)/.57; u=u*u*(3-2*u); var x=a[0]+(b[0]-a[0])*u, yy=a[1]+(b[1]-a[1])*u, z=Math.max(.8,Math.min(1.25,Math.min(this.w,this.h)/420));
  c.save(); c.globalAlpha=f<.1?f*10:f>.86?Math.max(0,(1-f)/.14):1; c.translate(x,yy); if(f>.14&&f<.8){ c.beginPath(); c.arc(0,2,17*z,0,6.2832); c.fillStyle='rgba(255,255,255,.4)'; c.fill(); } c.scale(z,z); c.rotate(-.22); c.lineJoin='round'; c.lineWidth=5; c.strokeStyle='#1b1238'; c.stroke(MAIN); c.fillStyle='#fff6e4'; c.fill(MAIN); c.restore(); }
function ditCache(oui){ var l=document.querySelector('.jeu .legende'); if(!l) return; if(!l.dataset.mot) l.dataset.mot=l.innerHTML; l.innerHTML=oui?typo('Le voisin au contour blanc est <b>caché</b>. Glisse <b>à côté</b> du cube pour faire le tour.'):l.dataset.mot; l.classList.toggle('hi-cache',!!oui); }
/* la bande de la rangée « g » que l'on voit le mieux : c'est là qu'on pose le doigt */
function bandeDe(g){ var o=vue.oeil, w=unite(g.a,g.d), sb=0, B=null; [(g.a+1)%3,(g.a+2)%3].forEach(function(x){ [1,-1].forEach(function(s){ var n=unite(x,s), c=unite(x,1.5*s); c[g.a]=g.l[0]; var v=(o[0]-c[0])*n[0]+(o[1]-c[1])*n[1]+(o[2]-c[2])*n[2]>0?o[0]*n[0]+o[1]*n[1]+o[2]*n[2]:-1; if(v>0&&g.face&&n.join()===g.face.join()) v=9; if(v>sb){ sb=v; B={c:c,n:n,d:vectoriel(w,n)}; } }); }); return B; }

/* ══════════ LES LEÇONS GUIDÉES ══════════
   Une carte par étape (guides.js). Pendant la leçon, le panneau et les touches se cachent : il ne reste que le cube et la carte. */
var pop=document.createElement('div'); pop.className='hi-pop'; pop.id='hiPop'; pop.hidden=true; pop.setAttribute('role','region'); pop.setAttribute('aria-label','Leçon guidée');
var fil=document.createElementNS('http://www.w3.org/2000/svg','svg'); fil.setAttribute('class','hi-fil'); fil.setAttribute('aria-hidden','true'); fil.innerHTML='<path/><path/><circle r="6"/>';
document.querySelector('.jeu .scene').appendChild(fil); document.querySelector('.jeu .scene').appendChild(pop);
var CLE={W:0,Y:1,G:2,B:3,R:4,O:5}, CAM={dessous:[LACET0,-.62],arriere:[LACET0-Math.PI/2,TANG0],gauche:[LACET0+Math.PI,TANG0],coin:[-LACET0,TANG0],ciel:[-.3,1.12]};
function vise(sel,P,e){ var k=sel.split('/'), q=k[0], n=P.s.length;
  if(k[1]==='cote'){ if(e.n[1]) return false; } else if(k[1]&&e.c!==CLE[k[1]]) return false;
  if(q==='haut') return e.n[1]===1; if(q==='bas') return e.n[1]===-1; if(q.slice(0,5)==='etage') return P.p[1]===+q.slice(5);
  if(q==='gardiens') return n===1; if(q==='coins') return n===3; if(q==='aretes') return n===2; if(q==='croix') return n===2&&P.p[1]===1; if(q==='coinsHaut') return n===3&&P.p[1]===1; if(q==='lampions') return n===2&&P.p[1]===1&&auCiel(P);
  if(q.slice(0,3)==='en:') return P.p.join()===q.slice(3); return P.id===q.split('').map(function(x){ return CLE[x]; }).sort().join(''); }
function eclaireGuide(){ var S=H.S, m=H.m, C=centres(vue.etat), G0=H.montre; if(!S) return;
  pieces(vue.etat).forEach(function(P){ var lit=P.s.length===1||(H.N.ch.id===1?auSec(P):chezLui(P,C)&&(P.blanc||H.N.ch.id>3)); P.s.forEach(function(e){
    e.vif=(S.vise||[]).some(function(v){ return vise(v,P,e); }); e.arr=!e.vif&&!vue.anim&&(S.but||[]).some(function(v){ return vise(v,P,e); });
    e.rang=G0&&G0.l.length<3&&G0.l.indexOf(e.p[G0.a])>=0?G0.coul:null; if(e.rang&&e.arr) e.rang=null;
    e.lit=lit; e.terne=false; e.nuit=!e.vif&&!e.arr&&!e.rang&&!!(S.vise||S.but||G0&&G0.l.length<3); }); }); }
function efface(){ vue.etat.forEach(function(e){ e.vif=e.arr=e.nuit=false; e.rang=null; }); }
/* le côté de devant s'attrape toujours par le bord de la terrasse, comme le disent les textes */
function facePrise(g){ return g.a===2&&g.l.length===1?[0,1,0]:null; }
function montreGeste(nom){ var g=nom&&mvt(nom); H.montre=g?{a:g.a,l:g.l,d:g.d,coul:TEINTE[GESTES[nom][2]],face:facePrise(g)}:null;
  vue.indice=g?{a:g.a,l:g.l,d:g.d,coul:H.montre.coul,face:H.montre.face,sansFleche:g.l.length===3,sombre:false,bande:true,v:null,b:null}:{a:0,l:[],d:1,sansFleche:true,v:null,b:null}; }
function etape(i){ var m=H.m, S=m.etapes[i], jeton=H.jeton=(H.jeton||0)+1; H.e=i; H.S=S; H.pas=0; H.dit=null; H.pret=!S.geste&&!S.touche&&!S.pivot&&!S.demo; H.P=S.geste?aplatir(S.geste):[]; clearTimeout(H.t); bloque=false;
  if(S.etat){ vue.vider(); vue.etat=depart(S.etat); hist=[]; }
  vue.ressort=!S.cam; vue.rappel=false; montreGeste(S.pivot?"y'":H.P[0]); eclaireGuide(); carte();
  if(S.demo){ bloque=true; var L=aplatir(S.demo), joue=function(){ if(H.jeton!==jeton||!H.actif) return; if(!L.length){ H.t=setTimeout(function(){ if(H.jeton!==jeton) return; bloque=false; H.pret=true; montreGeste(null); eclaireGuide(); carte(); },350); return; }
      var g=L.shift(); montreGeste(g); eclaireGuide(); H.t=setTimeout(function(){ if(H.jeton!==jeton||!H.actif) return; vue.jouer(mvt(g),{duree:620,fin:function(){ if(H.jeton!==jeton) return; montreGeste(null); eclaireGuide(); H.t=setTimeout(joue,220); }}); },450); };
    H.t=setTimeout(joue,1100); } }
function etapeSuivante(){ var m=H.m; H.jeton++; if(H.e+1<m.etapes.length){ if(H.e+1) Son.tic(); etape(H.e+1); } else { efface(); H.montre=null; manche(H.i+1); } }
/* la carte affichée pendant une leçon, ou pendant une formule jouée flèche après flèche */
function carte(){ var m=H.m, S=H.S, der=m.t==='guide'&&H.e===m.etapes.length-1, h='', n, i, av=pop.dataset.cle, cle;
  if(m.t==='guide'){ n=m.etapes.length; cle=H.i+'.'+H.e; h='<div class="hi-pop-haut"><span>Leçon guidée</span><i>'+(H.e+1)+' / '+n+'</i></div><h3>'+S.t+'</h3><p>'+S.x+'</p>';
    if(S.c) h+='<div class="hi-quoi c"><b>'+(H.pret?'À faire':'À toi')+'</b><p>'+S.c+'</p></div>'; /* une remarque prend la place du « pourquoi » : la carte ne grandit pas */ if(S.p&&!H.dit) h+='<div class="hi-quoi p"><b>Pourquoi</b><p>'+S.p+'</p></div>'; }
  else { n=H.P.length; cle=H.i+'.f'; h='<div class="hi-pop-haut"><span>La formule, pas à pas</span><i>'+Math.min(n,H.pas+1)+' / '+n+'</i></div><p class="grand">'+((m.dire||[])[H.pas]||'')+'</p>'; if(H.P[H.pas]) h+='<div class="hi-quoi c"><b>À toi</b><p>'+commentGlisser(H.P[H.pas])+'</p></div>'; }
  if(H.P.length>1&&!(m.t==='guide'&&!S.geste)) h+='<div class="puces hi-formule longue">'+H.P.map(function(g,k){ return puce(g,1,k===H.pas?'suivant':k<H.pas?'hi-vu':''); }).join('')+'</div>';
  if(H.dit) h+='<div class="hi-bulle pop" role="status">'+tete(H.dit[0],H.dit[1],'mini')+'<p>'+H.dit[2]+'</p></div>';
  if(m.t==='guide'){ h+='<div class="hi-pop-bas">'+(fait(H.N)?'<button class="lien" data-g="passe">Passer la leçon</button>':'<span></span>')+(H.pret?'<button class="bt plein" data-g="suite">'+(der?'À moi de jouer':'Suivant')+'</button>':S.demo?'<em>Regarde…</em>':'')+'</div>'; }
  pop.innerHTML=typo(h); pop.hidden=false; fil.style.display=''; jeu.dataset.guide='oui'; if(cle!==av){ pop.dataset.cle=cle; pop.classList.remove('entre'); void pop.offsetWidth; pop.classList.add('entre'); pop.scrollTop=0; } else if(H.dit) pop.scrollTop=1e4;
  var b=pop.querySelector('.plein'); if(b) b.focus({preventScroll:true}); if(!H.boucle) { H.boucle=true; requestAnimationFrame(tient); } }
function rangeCarte(){ pop.hidden=true; pop.dataset.cle=''; fil.style.display='none'; delete jeu.dataset.guide; H.montre=null; }
/* chaque image : le point de vue glisse vers celui de l'étape, et le fil suit ce qui brille */
function tient(){ if(!H.actif||pop.hidden){ H.boucle=false; return; } requestAnimationFrame(tient); var S=H.m&&H.m.t==='guide'?H.S:null, K=S&&S.cam?CAM[S.cam]:[LACET0,TANG0];
  if(!vue.glisse){ vue.lacet+=(K[0]-vue.lacet)*.09; vue.tangage+=(K[1]-vue.tangage)*.09; if(Math.abs(K[0]-vue.lacet)+Math.abs(K[1]-vue.tangage)<.003){ vue.lacet=K[0]; vue.tangage=K[1]; } }
  var x=0, y=0, n=0, r=vue.cv.getBoundingClientRect(), s=fil.getBoundingClientRect(), q=pop.getBoundingClientRect(), mieux=null;
  if(!vue.anim&&!H.montre&&(q.left>r.right-60)) ['vif','rang'].forEach(function(cle){ if(n) return; vue.zones.forEach(function(z){ if(!z.e[cle]) return; for(var k=0;k<4;k++){ var A=z.q[k], B=z.q[(k+1)%4], cx=(A[0]+B[0])/2+r.left, cy=(A[1]+B[1])/2+r.top, d=Math.abs(cx-q.left)+Math.abs(cy-(q.top+Math.min(60,q.height/2))); n++; if(!mieux||d<mieux[2]) mieux=[cx,cy,d]; } }); });
  fil.style.opacity=mieux?1:0; if(!mieux) return; x=mieux[0]-s.left; y=mieux[1]-s.top; var cote=q.left>mieux[0], px=cote?q.left-s.left:Math.max(q.left+30,Math.min(q.right-30,mieux[0]))-s.left, py=cote?Math.max(q.top+40,Math.min(q.bottom-40,mieux[1]))-s.top:q.top-s.top, d='M'+px+' '+py+' L'+x+' '+y;
  fil.children[0].setAttribute('d',d); fil.children[1].setAttribute('d',d); fil.children[2].setAttribute('cx',x); fil.children[2].setAttribute('cy',y); }
/* où poser le doigt, et dans quel sens */
function commentGlisser(nom){ var f=nom.charAt(0), p=/'/.test(nom); return f==='F'?'Attrape <b>le bord de la terrasse</b>, tout devant, et glisse vers la <b>'+(p?'gauche':'droite')+'</b>.':'Sur la rangée colorée, glisse '+({R:p?'vers le <b>bas</b>':'vers le <b>haut</b>',L:p?'vers le <b>haut</b>':'vers le <b>bas</b>',U:p?'vers la <b>droite</b>':'vers la <b>gauche</b>',D:p?'vers la <b>gauche</b>':'vers la <b>droite</b>'}[f])+'.'; }
function guideSuit(nom,o){ var S=H.S, rot=estRotation(nom), att=H.P[H.pas]; if(o.annule){ eclaireGuide(); return; }
  if(S.pivot&&nom.charAt(0)==='y'){ vue.punch=.3; Fx.coup('255,214,120',.4); H.jeton++; H.S={}; montreGeste(null); eclaireGuide(); var j0=H.jeton; bloque=true;
    /* on remet le vert devant : la suite de la visite en parle */
    H.t=setTimeout(function(){ if(H.jeton!==j0||!H.actif) return; hist.pop(); vue.jouer(mvt(inverse(nom)),{duree:650,fin:function(){ if(H.jeton===j0&&H.actif){ bloque=false; etapeSuivante(); } }}); },900); return; }
  if(att&&nom===att){ H.pas++; H.dit=null; Fx.coup('255,214,120',.5);
    if(H.pas<H.P.length){ montreGeste(H.P[H.pas]); eclaireGuide(); carte(); } else { vue.punch=.4; montreGeste(null); eclaireGuide(); carte(); var j=H.jeton; H.t=setTimeout(function(){ if(H.actif&&H.jeton===j) etapeSuivante(); },650); } return; }
  hist.pop(); if(!Fx.calme) vue.rougeur=.3;
  H.dit=[G(),'neutre',S.pivot?'Là, tu as tourné une seule rangée. Pose ton doigt <b>à côté</b> du cube, dans le vide.':!att?(S.touche?'Ici, on ne tourne rien : <b>touche</b> simplement.':'Lis d\'abord la carte, puis touche « Suivant ».'):rot?'C\'est tout l\'immeuble qui a tourné. Pose ton doigt <b>sur la rangée colorée</b>.':estRotation(att)?'Pas sur le cube : glisse <b>à côté</b>, dans le vide.':nom===inverse(att)?'La bonne rangée, mais <b>dans l\'autre sens</b>. Regarde la main.':'Ce n\'est pas cette rangée-là. Cherche celle qui est <b>colorée</b>.'];
  coup(inverse(nom),{annule:true,duree:150}); eclaireGuide(); carte(); }
function guideTouche(P){ var S=H.S; if(!S.touche||H.pret) return; Son.tic(); if(P.s.some(function(e){ return vise(S.touche,P,e); })){ Fx.coup('255,214,120',.6); H.dit=null; etapeSuivante(); } else { H.dit=[G(),'neutre',S.non]; carte(); } }
pop.addEventListener('click',function(ev){ var b=ev.target.closest('[data-g]'); if(!b||!H.actif||H.m.t!=='guide') return; Son.init(); if(b.dataset.g==='passe'){ H.jeton++; vue.vider(); bloque=false; efface(); manche(H.i+1); } else if(H.pret&&!vue.occupe()) etapeSuivante(); });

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
  h+='<div class="hi-cta"><p>'+(M.n===0?'Une nuit d\'orage, un immeuble en forme de cube se met à pivoter. Aide Lou à ramener chaque voisin chez lui, et apprends <b>pour de vrai</b> à résoudre le Rubik\'s Cube.':suivant?'Prochain niveau : <b>'+suivant.nom+'</b>'+(M.cours&&M.cours.id===suivant.id?' <small>(épreuve commencée)</small>':''):'Tout le monde est rentré, et tu sais résoudre un Rubik\'s Cube entier. Recommence avec un nouveau mélange quand tu veux : c\'est comme ça que les gestes deviennent rapides.')+'</p>';
  h+=suivant?'<button class="bt plein large" data-h="continue">'+(M.n===0?'Commencer l\'histoire':'Continuer')+'</button>':'<button class="bt plein large" data-h="refaire">Refaire le grand retour</button>';
  if(!memo.tuto&&M.n===0) h+='<button class="lien" data-h="tuto">Jamais touché au Cube ? Fais d\'abord le tutoriel (3 minutes)</button>';
  h+='</div><ol class="hi-etages">'; var ETAGE={5:'Dernier étage',4:'Étage du milieu',1:'Rez-de-chaussée'};
  HISTOIRE.chapitres.slice().reverse().forEach(function(C){ var ouvert=suivant&&suivant.ch===C||fait(C.niveaux[0]), fini=finiCh(C), et=C.id===8?ETAGE[5]:C.id===4?ETAGE[4]:C.id===3?ETAGE[1]:'';
    if(et) h+='<li class="hi-palier">'+et+'</li>';
    h+='<li class="'+(fini?'fini':ouvert?'ouvert':'ferme')+'"><b><small>Chapitre '+C.id+'</small>'+C.nom+'</b><span>'+C.but+'</span><div class="hi-fen">'+C.niveaux.map(function(N){ var f=fait(N), s=N===suivant; return '<button data-niveau="'+N.id+'" class="'+(f?'lit':s?'ici':'')+(N.epreuve?' ep':'')+'"'+(f||s?'':' disabled')+' aria-label="'+N.nom.replace(/"/g,'')+(f?' (réussi)':s?'':' (pas encore ouvert)')+'" title="'+N.nom+'"></button>'; }).join('')+'</div></li>'; });
  h+='</ol><p class="hi-credits">Décors : kits 3D de Kenney (CC0). Personnages : « Adventurer » de Lisa Wischofsky, par DiceBear (CC BY 4.0).</p></div>';
  montre(h,'plan',M.n===0?'orage':suivant?suivant.ch.fond:'fete'); var b=E.querySelector('.plein'); if(b) b.focus({preventScroll:true}); }
function dessinCarnet(m){ return '<div class="dessin">'+dessin(m)+'</div>'; }
function carnet(retour){ var ferme=H.actif&&!H.fini&&H.N&&H.N.epreuve, h='<div class="hi-carnet"><header><h2>Le carnet de Lou</h2><button class="bt" data-h="'+(retour?'fermeCarnet':'plan')+'">Fermer</button></header>';
  if(ferme) h+='<p>Pendant une épreuve, le carnet reste fermé : tout est déjà dans ta tête.</p><p>Tu bloques ? Quitte l\'épreuve et refais un niveau du chapitre. Ta partie t\'attendra.</p>';
  else { h+='<section><h3>Les règles de l\'immeuble</h3><ul><li>Les <b>gardiens</b> sont au centre de chaque côté. Ils ne changent jamais de place entre eux.</li><li>Un <b>voisin</b> a deux fenêtres, ou trois s\'il habite un angle. Ses couleurs sont son adresse.</li><li><b>Jaune</b> : la terrasse, en haut. <b>Blanc</b> : le jardin, en bas.</li></ul></section>';
    var n=0; HISTOIRE.chapitres.forEach(function(C){ var K=C.carnet, F=K.formules||(K.formule?[['La formule des coins',K.formule]]:[]);
      /* une page s'écrit à la fin du chapitre ; ses formules, dès que l'élève les a jouées */
      var vues=F.filter(function(f){ return C.niveaux.some(function(N){ return fait(N)&&N.manches.some(function(m){ return (m.seq||'').indexOf(f[1])===0; }); }); }); if(!finiCh(C)&&!vues.length) return; n++;
      h+='<section><h3>'+K.t+'</h3><div class="hi-deux"><div>'+(K.figures||[[K.dessin,K.legende||'vu du ciel']]).map(function(f){ return dessinCarnet(f[0])+'<small>'+f[1]+'</small>'; }).join('')+'</div><ul>'+K.x.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul></div>'+vues.map(function(f){ return '<div class="formule"><div class="nom"><span>'+f[0]+'</span></div><div class="puces">'+pucesDe(f[1])+'</div></div>'; }).join('')+'</section>'; });
    if(!n) h+='<p>Les autres pages sont encore blanches. Lou y écrira ce que tu découvres, chapitre après chapitre.</p>'; }
  montre(h+'</div>','carnet',M.n<5?'loge':'loge'); E.querySelector('.bt').focus(); }

/* ══════════ UN NIVEAU ══════════ */
var peauAvant=null;
function joue(N){ var C=N.ch, premier=N===C.niveaux[0], S=[];
  if(N===PLATS[0]&&!M.intro) S=S.concat(HISTOIRE.prologue);
  if(premier&&!M.vus['o'+C.id]) S=S.concat(C.ouverture);
  if(!(M.cours&&M.cours.id===N.id)) S.push({fond:'loge',l:N.intro});
  scenes(S,function(){ M.intro=true; M.vus['o'+C.id]=1; sauver(); entre(N); }); }
function entre(N){ Hors.entre('histoire','libre'); H.actif=true; H.N=N; H.i=0; peauAvant=peauAvant||PEAU; PEAU=PEAUX[0]; vue.habille=habille; vue.apres=parDessus; vue.ressort=true; vue.lacet=LACET0; vue.tangage=TANG0;
  document.querySelector('.jeu .scene').style.setProperty('--rue','url('+new URL(DOS+'rue-'+N.ch.fond+'.webp',location.href)+')');
  $('hiTitre').innerHTML=typo('<small>Chapitre '+N.ch.id+'</small>'+N.nom); manche(0); }
function quitteNiveau(){ if(!H.actif) return; gardeCours(); H.actif=false; H.m=null; H.fini=false; clearTimeout(H.t); if(H.cache){ H.cache=false; ditCache(false); } H.jeton=(H.jeton||0)+1; efface(); rangeCarte(); vue.habille=null; vue.apres=null; if(peauAvant){ PEAU=peauAvant; peauAvant=null; } $('blocHistoire').innerHTML=''; }
/* un cube, en peu de place */
function serre(st){ return st.map(function(e){ return e.p.concat(e.n,[e.c]); }); }
function desserre(L){ return L.map(function(q){ return {p:q.slice(0,3),n:q.slice(3,6),c:q[6]}; }); }
function gardeCours(){ if(!H.actif||!H.N||!H.N.epreuve||H.fini) return; if(!coups&&!M.cours) return; M.cours={id:H.N.id,c:coups,e:serre(vue.etat),s:serre(H.sur.e)}; sauver(); }
function manche(i,garde){ var N=H.N, m=N.manches[i]; clearTimeout(H.t); H.juge=null; H.attend=false; H.repris=false; H.quest=false; H.brule=false; H.demo=false; H.cy=0; H.plan=null; H.stable=null; H.i=i; H.m=m; H.fini=false; H.k=0; H.pas=0; H.err=0; H.rates=0; H.vus={}; H.ouvert=0; H.trouves=[]; H.dit=null;
  if(H.cache){ H.cache=false; ditCache(false); }
  H.jeton=(H.jeton||0)+1; H.S=null; H.foc=null; H.montre=null; vue.vider(); vue.sel=null; bloque=false; coups=0; vue.ressort=true; if(m.t!=='guide'&&!(m.t==='formule'&&m.mode==='fleches')){ if(!pop.hidden) vue.rappel=true; rangeCarte(); }
  if(M.cours&&M.cours.id===N.id&&!garde){ vue.etat=desserre(M.cours.e); coups=M.cours.c||0; H.repris=true; }
  else if(garde==='meme') vue.etat=copie(H.debut); else if(m.etat) vue.etat=depart(m.etat);
  hist=[]; H.chemin=null; H.debut=copie(vue.etat); H.ids=ids(m); H.croix=0;
  if(m.t==='gardien'||m.t==='adresse') H.ordre=melangeListe(H.ids.slice());
  if(m.t==='formule'||m.t==='casse'||m.t==='cycle') H.P=aplatir(m.seq||'');
  if(m.t==='puzzle'){ H.P=aplatir(m.seq); do{ H.tas=melangeListe(H.P.map(function(g,k){ return {g:g,k:k}; })); }while(H.tas.every(function(t,k){ return t.g===H.P[k]; })); H.mis=[]; }
  if(m.t==='intrus') truque();
  if(m.t==='guide'){ H.P=[]; H.b={ok:0}; H.sur={note:0,e:copie(vue.etat)}; majPad(); $('blocHistoire').innerHTML=''; etape(0); return; }
  eclaire(); H.b=bilan(); H.sur={note:H.b.note,e:copie(vue.etat)}; if(enHaut()){ if(H.repris&&M.cours.s){ var ici=vue.etat; vue.etat=desserre(M.cours.s); H.sur={note:bilan().note,e:vue.etat}; vue.etat=ici; } stabilise(); } else stabiliseCoins(H.b); note();
  affiche(); repere(); majPad(); document.querySelector('.panneau').scrollTop=0; }
function suivante(){ H.brule=false; H.dit=null; H.trouves=[]; vue.etat=depart(H.m.etat); H.debut=copie(vue.etat); H.ids=ids(H.m); hist=[]; eclaire(); affiche(); repere(); }
function ids(m){ var q=m.qui||(m.t==='gardien'?'aretesBlanches':m.t==='adresse'?null:'coin');
  if(!q) return pieces(vue.etat).filter(function(P){ return coin(P)&&P.p[1]===1; }).map(function(P){ return P.id; });
  return choisis(vue.etat,q).map(function(P){ return P.id; }); }
function melangeListe(L){ for(var i=L.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=L[i]; L[i]=L[j]; L[j]=t; } return L; }
function cible(){ return H.m.t==='gardien'||H.m.t==='adresse'?H.ordre[H.k]:null; }
function piece(id){ return pieces(vue.etat).filter(function(P){ return P.id===id; })[0]; }
/* les contours : la pièce dont on parle, et selon l'aide demandée, sa maison puis la flèche du geste */
function repere(){ var m=H.m, v=[], b=null, I; if(!m) return; if(m.t==='guide'){ eclaireGuide(); return; } efface(); if(H.fini){ vue.indice=null; H.montre=null; return; } var C=centres(vue.etat), auto=m.t==='gestes'&&!H.N.epreuve&&H.N.ch.id<5&&m.but!=='unEnBas', A;
  if(m.entoure) v=m.entoure==='ici'?[[1,1,1]]:pieces(vue.etat).filter(function(P){ return coinJ(P)&&aSaPlace(P,C); }).slice(0,H.pas&&m.t==='formule'?0:1).map(function(P){ return P.p; });
  else if(m.t==='trouver'||m.t==='manege') v=H.trouves.map(function(id){ return piece(id).p; });
  else if(cible()) v=[piece(cible()).p];
  else if(m.t==='serie'||m.t==='puzzle'||m.t==='cycle') v=[];
  else if((m.t==='formule'||m.t==='casse')&&H.ids.length<3||H.ids.length===1) v=suivis().map(function(P){ return P.p; });
  I={a:0,l:[],d:1,sansFleche:true,v:v.length?v:null,b:null};
  if(m.t==='formule'&&(m.mode==='fleches')){ montreGeste(H.P[H.pas]); I=vue.indice; I.v=v; }
  if(auto&&H.pas<2){ A=conseil(); if(A&&A.v&&A.v.length&&A.v.length<3) H.foc=pieces(vue.etat).filter(function(P){ return dansListe(A.v,P.p)&&P.s.length>1; }).map(function(P){ return P.id; });
    if(H.foc&&H.foc.length){ I.v=H.foc.map(function(id){ return piece(id).p; }); if(m.montre) I.b=A&&A.b||arrivee(H.foc[0],C); } }
  if(m.t==='casse') I.b=[maison(suivis()[0],C)];
  if(m.t==='gestes'&&H.pas>=2){ A=conseil(); if(A){ if(A.v&&A.v.length) I.v=A.v; I.b=A.b||(m.but==='terrasse'&&H.chemin?arrivee(H.chemin.id,C):null); if(H.pas>=3){ var q=mvt(A.m); I.a=q.a; I.l=q.l; I.d=q.d; I.coul=TEINTE[GESTES[A.m][2]]; I.sansFleche=false; I.bande=true; I.face=facePrise(q); I.sansFleche=q.l.length===3; H.montre={a:q.a,l:q.l,d:q.d,coul:I.coul,face:I.face}; } } }
  if(m.t!=='formule'&&!(H.pas>=3&&A)) H.montre=null;
  /* le contour, la place d'arrivée et la rangée qui tourne sont peints sur les fenêtres elles-mêmes (habille) */
  var R=H.montre; vue.etat.forEach(function(e){ var centre=e.p.join()===e.n.join(); e.vif=!!I.v&&dansListe(I.v,e.p)&&!centre; e.arr=!e.vif&&!!I.b&&dansListe(I.b,e.p)&&!centre; e.rang=R&&R.l.length<3&&R.l.indexOf(e.p[R.a])>=0&&!e.vif&&!e.arr?R.coul:null; });
  var plein=I.v||I.b||!I.sansFleche; I.v=null; I.b=null; vue.indice=plein?I:null; }
/* où ce voisin va-t-il arriver, si on suit le bon chemin ? */
function arrivee(id,C){ var m=H.m; if(m.but!=='terrasse') return [maison(piece(id),C)]; if(!H.chemin||H.chemin.id!==id) return null; var P=pieces(jouer(copie(vue.etat),H.chemin.g.join(' '))).filter(function(q){ return q.id===id; })[0]; return P?[P.p]:null; }
/* quel voisin déplacer maintenant, et avec quel geste ? Le chemin trouvé est gardé tant que l'élève le suit :
   au milieu d'un demi-tour, on ne lui conseille donc jamais de revenir en arrière. */
function conseil(){ var m=H.m, C=centres(vue.etat), P, L, av, ap, nom;
  if(m.but==='resolu') return conseilFin();
  if(m.but==='coins'||m.but==='rdc'||enHaut()){ var F=finirFormule(), x; if(F) return {m:F,v:null,b:null};
    if(!H.plan){ try{ H.plan=resoudre(vue.etat,1); }catch(e){ H.plan=[]; } } x=H.plan[0]; return x?{m:x.m,v:x.v,b:m.croix||m.but==='milieu'?x.b:null,deux:x.paire===1}:null; }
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
/* ── les formules : où l'élève en est-il ? H.stable = le dernier moment où les étages du dessous étaient refermés ── */
var DUBUT={coins:['coins'],rdc:['coins'],milieu:['areteD','areteG'],croixJaune:['croix'],aretesPlace:['aretes'],coinsPlace:['trois']};
function stabilise(){ if(hist.length>300) hist.splice(0,hist.length-60); var A=avancement(vue.etat); H.stable={n:hist.length,palier:Math.max(A.palier,H.stable?H.stable.palier:0),note:A.note,fig:A.palier===3?figure(vue.etat):null,br:A.palier===3&&A.note>=300?branches(vue.etat):null,e:copie(vue.etat)}; }
function depuis(){ return H.stable?hist.slice(H.stable.n):[]; }
function finirFormule(){ var g=depuis(), r=null; if(!g.length) return null; (DUBUT[H.m.but]||[]).forEach(function(f){ var F=aplatir(FORM[f][1]); [F,F.slice(1)].forEach(function(Q,k){ if(k&&f!=='trois') return; if(!r&&g.length<Q.length&&g.every(function(x,i){ return x===Q[i]; })) r=Q[g.length]; }); }); return r; }
/* les derniers coins : on relit les gestes joués depuis que le bas s'est ouvert */
var TQ=["R'","D'","R","D"];
function coinDevant(st){ return pieces(st).some(function(P){ return P.p.join()==='1,1,1'&&auCiel(P); }); }
function relis(){ var g=depuis(), st=copie(H.stable.e), pos=0, err=null; for(var i=0;i<g.length&&!err;i++){ var x=g[i]; if(x===TQ[pos]) pos=(pos+1)%4; else if(x.charAt(0)==='y') err='pivot'; else if(pos===0&&x.charAt(0)==='U') err=coinDevant(st)?null:'lache'; else err='derape'; var q=mvt(x); tourner(st,q.a,q.l,q.d); } return {pos:pos,err:err}; }
function conseilFin(){ var R=relis(), ok, U; if(R.err) return null; if(R.pos) return {m:TQ[R.pos],v:[[1,1,1]],b:null}; if(!coinDevant(vue.etat)) return {m:"R'",v:[[1,1,1]],b:null};
  ok=function(u){ var s2=jouer(copie(vue.etat),u); return bilan().ok===4?estResolu(s2):!coinDevant(s2); }; U=ok('U')?'U':ok("U'")?"U'":'U2'; return {m:U.length>1&&U!=="U'"?'U':U,deux:U==='U2',v:null,b:null}; }
function suitPlan(nom){ var P=H.plan; if(!P||!P.length){ H.plan=null; return; } if(P[0].m===nom) P.shift(); else H.plan=null; }

/* le geste, avec les mots de l'histoire */
function enMots(nom){ var t=GESTES[nom][3].replace('le cube entier','l\'immeuble entier').replace(/la face avant/,'le côté de devant').replace(/la face de droite/,'le côté droit').replace(/la face de gauche/,'le côté gauche').replace(/la face d/,'le côté d').replace('l\'étage du haut','la terrasse').replace('l\'étage du bas','le jardin'); return t.charAt(0).toLowerCase()+t.slice(1); }

/* ── le panneau ── */
function compte(){ var m=H.m; if(m.t==='trouver') return [H.trouves.length,m.n]; if(m.tours) return [H.k,m.tours]; if(m.t==='gestes') return [Math.min(H.b.ok,m.sur),m.sur]; return null; }
function affiche(){ if(H.m.t==='guide'){ return; } if(H.m.t==='formule'&&H.m.mode==='fleches'){ $('blocHistoire').innerHTML=''; if(H.fini) rangeCarte(); else carte(); return; }
  var N=H.N, m=H.m, c=compte(), i, V=N.manches.filter(function(x){ return x.t!=='guide'; }), h='<div class="etiquette">'+(N.epreuve?'Épreuve, sans aide':V.length>1?'Mission '+(V.indexOf(m)+1)+' sur '+V.length:'Mission')+'</div>';
  if(m.t==='formule'){ var P=H.P, mem=m.mode==='memoire', mir=m.mode==='miroir', NB=['zéro','un','deux','trois','quatre','cinq','six','sept','huit'];
    h+='<p class="hi-consigne">'+(m.mode==='fleches'?(m.dire?m.dire[H.pas]||'':''):m.consigne?m.consigne:mem?'<b>De mémoire.</b> Joue les '+NB[P.length]+' gestes de la formule, dans l\'ordre.':'Joue la formule en lisant la notice : une lettre pour la façade, une flèche pour le sens.')+'</p>';
    h+='<div class="puces hi-formule'+(P.length>4?' longue':'')+(mir?' miroir':'')+'">'+P.map(function(g,k){ var vu=k<H.pas, cacheG=mem&&!vu&&!(k===H.pas&&H.rates>=2)&&(m.montre||[]).indexOf(k)<0; return cacheG?'<span class="puce hi-x'+(k===H.pas?' ici':'')+'">?</span>':puce(mir?reflet(g):g,1,k===H.pas?'suivant':vu?'hi-vu':''); }).join('')+'</div>';
    if(mir) h+='<div class="hi-reflet"><span>Ton reflet</span><div class="puces hi-formule longue">'+P.map(function(g,k){ return k<H.pas?puce(g,1,''):'<span class="puce hi-x'+(k===H.pas?' ici':'')+'">?</span>'; }).join('')+'</div></div>'; }
  else if(m.t==='puzzle') h+='<p class="hi-consigne">'+m.consigne+'</p><div class="puces hi-formule longue">'+H.P.map(function(g,k){ return k<H.mis.length?puce(H.mis[k].g,1,''):'<span class="puce hi-x'+(k===H.mis.length?' ici':'')+'">?</span>'; }).join('')+'</div><div class="hi-morceaux">'+H.tas.map(function(t,k){ return H.mis.indexOf(t)>=0?'':'<button data-morceau="'+k+'" style="rotate:'+((k*37)%9-4)+'deg">'+puce(t.g)+'</button>'; }).join('')+'</div>';
  else if(m.t==='intrus') h+='<p class="hi-consigne">'+m.consigne+'</p><div class="puces hi-formule longue hi-touche">'+H.faux.L.map(function(g,k){ return '<button data-intrus="'+k+'">'+puce(g)+'</button>'; }).join('')+'</div>';
  else if(m.t==='cycle') h+='<p class="hi-consigne">'+(H.quest?'Toutes les fenêtres sont rallumées ! <b>Combien de fois</b> as-tu joué la formule en entier ?':m.consigne)+'</p>'+(H.quest?'<div class="hi-nombres">'+[3,4,5,6,7,8].map(function(n){ return '<button class="bt" data-nombre="'+n+'">'+n+'</button>'; }).join('')+'</div>':'<div class="puces hi-formule">'+H.P.map(function(g,k){ return puce(g,1,k===H.cy%4?'suivant':''); }).join('')+'</div>'+(H.demo?'<p class="hi-consigne">Formules entières : <b>'+Math.floor(H.cy/4)+'</b></p>':''));
  else h+='<p class="hi-consigne">'+m.consigne+'</p>';
  if(c){ h+='<div class="hi-compte"><span>'+m.compteur+' : <b>'+c[0]+' / '+c[1]+'</b></span><span class="hi-lum" aria-hidden="true">'; if(c[1]>8) h+='<b class="hi-barre"><b style="width:'+Math.round(100*c[0]/c[1])+'%"></b></b>'; else for(i=0;i<c[1];i++) h+='<i class="'+(i<c[0]?'lit':'')+'"></i>'; h+='</span></div>'; }
  if(m.q==='figure') h+='<div class="hi-figures">'+[['point','????Y????'],['L','?Y?YY????'],['ligne','???YYY???'],['croix','?Y?YYY?Y?']].map(function(f){ return '<button data-figure="'+f[0]+'" aria-label="'+f[0]+'">'+dessin(f[1])+'<span>'+(f[0]==='L'?'un L':f[0]==='point'?'un point':'une '+f[0])+'</span></button>'; }).join('')+'</div>';
  if(H.dit) h+='<div class="hi-bulle'+(H.dit[3]?' faux':'')+'" role="status">'+tete(H.dit[0],H.dit[1],'mini')+'<p>'+H.dit[2]+'</p></div>';
  h+='<div class="rangee hi-boutons">';
  if(m.t!=='formule'&&m.t!=='cycle'&&!N.epreuve) h+='<button class="bt" data-j="indice">'+(H.pas===0?'Un indice':m.t==='gestes'&&H.pas<3?'Un autre indice':'Revoir l\'indice')+'</button>';
  if(m.t==='gestes'){ h+='<button class="bt" data-j="annule">Annuler</button>'; if(H.b.note<H.sur.note&&m.but!=='resolu'||N.epreuve&&H.b.note<H.sur.note) h+='<button class="bt" data-j="sur">Dernier moment sûr</button>'; }
  if(m.t==='gestes') h+='<button class="bt" data-j="recommence">Recommencer</button>';
  if(!N.epreuve&&N.manches.slice(0,H.i).some(function(x){ return x.t==='guide'; })) h+='<button class="bt" data-j="lecon">Revoir la leçon</button>';
  h+='<button class="bt" data-j="carnet">Carnet</button></div>';
  $('blocHistoire').innerHTML=typo(h); }
function dis(qui,hum,t,faux){ H.dit=[qui,hum,t,faux]; affiche(); if(faux){ var b=document.querySelector('.hi-bulle'); if(b){ b.classList.add('pop'); if(b.scrollIntoView) b.scrollIntoView({block:'nearest'}); } } }
/* celui qui aide : Sacha, sauf quand il n'est pas là */
function G(){ return H.N.ch.guide||'sacha'; }
function erreur(cle){ var n=coups; if(H.vus[cle]!=null&&n-H.vus[cle]<6) return; H.vus[cle]=n; dis(G(),cle==='tordu'?'neutre':'gene',HISTOIRE.erreurs[cle],true); vibre(30); }
function refuse(cle,nom){ hist.pop(); if(!Fx.calme) vue.rougeur=.35; dis(G(),'neutre',HISTOIRE.erreurs[cle],true); coup(inverse(nom),{annule:true,duree:150}); }

/* ── un geste vient d'être joué ── */
function suit(nom,o){ if(!H.actif||!H.m) return; if(H.m.t==='guide'){ guideSuit(nom,o); return; } var m=H.m, rot=estRotation(nom), f=nom.charAt(0); if(H.fini){ return; }
  if(!o.annule){ if(f==='x'||f==='z'){ refuse('couche',nom); return; } if('MES'.indexOf(f)>=0){ refuse('gardien',nom); return; }
    if(!rot&&(m.t==='trouver'||m.t==='gardien'||m.t==='adresse')){ refuse('regarde',nom); return; } }
  if(!o.annule&&!rot&&['serie','intrus','puzzle'].indexOf(m.t)>=0){ refuse('regarde',nom); return; }
  if(m.t==='manege'){ if(!o.annule&&!rot&&f!=='U'){ refuse('manege',nom); return; } if(!rot&&!o.annule){ H.trouves=[]; H.dit=null; } eclaire(); affiche(); repere(); return; }
  if(m.t==='cycle'){ cycle(nom,o,rot); return; }
  avance(nom); suitPlan(nom); eclaire();
  if(m.but==='resolu'&&!H.repris&&!H.N.epreuve&&!o.annule){ var R=relis(); if(R.err){ refuse(R.err,nom); return; } }
  if(m.t==='formule'){ if(!o.annule) formule(nom,rot); repere(); return; }
  if(m.t==='casse'){ if(!rot&&!o.annule){ H.b=bilan(); var bien=H.b.ok>=1&&H.b.croix===4; if(bien||(H.b.croix<4&&!formuleEnCours())) finManche(bien?'reussi':'rate'); } repere(); affiche(); return; }
  if(m.t!=='gestes'){ repere(); return; }
  var av=H.b, b=H.b=bilan(); if(!rot&&!o.annule) H.dit=null; if(H.pas>1) H.pas=1;
  if((m.but==='coins'||m.but==='rdc')&&(b.croix===4||!H.stable||!H.stable.palier||hist.length<=H.stable.n)) stabiliseCoins(b);
  if(b.note>H.sur.note||(b.note===H.sur.note&&(b.croix===4||m.but==='terrasse'))) H.sur={note:b.note,e:copie(vue.etat)};
  if(enHaut()){ hautSuit(b,nom,o,rot); return; }
  if(atteint(b)){ finManche(m.but==='unEnBas'?(suivis().some(function(P){ return chezLui(P,centres(vue.etat)); })?'reussi':'rate'):''); return; }
  affiche(); repere(); if(!rot&&!o.annule) classique(av,b,nom); if(H.N.epreuve&&coups%5===0) gardeCours(); }
function stabiliseCoins(b){ H.stable={n:hist.length,palier:b.croix===4?1:0,note:b.note,e:copie(vue.etat)}; }
/* chapitres 4 à 8 : les formules ouvrent puis referment les étages du dessous */
function hautSuit(b,nom,o,rot){ var m=H.m, S=H.stable, av=S, g=depuis().filter(function(x){ return !estRotation(x); });
  if(b.note>=H.sur.note) H.sur={note:b.note,e:copie(vue.etat)};
  var ferme=b.palier>=S.palier||hist.length<=S.n; if(ferme){ if(hist.length<S.n) S.palier=b.palier; stabilise(); H.repris=false; }
  if(atteint(b)){ if(estResolu(vue.etat)) feu(); finManche(''); return; }
  if(m.but==='resolu'&&b.ok===4&&b.palier===3) H.dit=[G(),'joie','Tous les jaunes regardent le ciel. Il ne manque plus qu\'<b>un tour de terrasse</b> !'];
  affiche(); repere(); if(!rot&&!o.annule) fautes(av,b,g,ferme,nom); if(H.N.epreuve&&coups%5===0) gardeCours(); }
/* les coins à leur place, une fois la terrasse remise en face des gardiens */
function places(st){ var C=centres(st), r=[]; ['','U',"U'",'U2'].forEach(function(u){ var T=pieces(u?jouer(copie(st),u):st); if(T.filter(areteJ).every(function(P){ return chezLui(P,C); })) r=T.filter(coinJ).filter(function(P){ return aSaPlace(P,C); }).map(function(P){ return P.id; }); }); return r; }
/* les erreurs classiques des étages du haut, repérées quand une formule vient de se refermer */
function fautes(av,b,g,ferme,nom){ var C=centres(vue.etat), C0=centres(av.e), T0=pieces(av.e), T=pieces(vue.etat);
  if(!ferme){ if(av.note>=500){ if(H.repris) return; var R=relis(); if(R.err) erreur(R.err); } else if(av.palier>1&&g.length===11) erreur('ouvert'); return; }
  if(g.length<5) return;
  if(av.palier===2){ var perdu=T0.filter(function(P){ return milieu(P)&&chezLui(P,C0); }).filter(function(P){ return !chezLui(piece(P.id),C); })[0]; if(perdu){ erreur('delogeMilieu'); return; }
    var occupants=T0.filter(function(P){ return milieu(P)&&P.p[1]===0&&!chezLui(P,C0); }), entre=T.filter(function(P){ return P.s.length===2&&P.p[1]===0&&!chezLui(P,C)&&!T0.some(function(Q){ return Q.id===P.id&&Q.p[1]===0; }); })[0];
    /* faire ressortir quelqu'un qui était mal rangé, ce n'est pas une erreur, quel que soit celui qui le remplace */
    if(!entre||occupants.some(function(Q){ return piece(Q.id).p[1]===1; })) return; erreur(jaune(entre)?'jauneMilieu':aSaPlace(entre,C)?'retourne':'palier'); return; }
  if(av.palier<3) return; var f=figure(vue.etat);
  if(av.note<300){ if(av.fig==='ligne'&&f!=='croix') erreur('ligneDebout'); else if(av.fig==='L'&&f!=='ligne'&&f!=='croix') erreur('mauvaisL'); }
  else if(av.note<400){ if(av.br&&av.br.cote&&av.br.max===2&&branches(vue.etat).max<4) erreur('voisinesMal'); }
  else if(av.note<500){ var place=places(av.e); if(place.length===1&&places(vue.etat).indexOf(place[0])<0) erreur('rondeMal'); } }
/* l'image d'un geste dans un miroir : la gauche et la droite s'échangent, le haut reste en haut */
function reflet(g){ return inverse(({R:'L',L:'R'}[g.charAt(0)]||g.charAt(0))+g.slice(1)); }
/* répéter une formule jusqu'au retour */
function cycle(nom,o,rot){ var m=H.m; if(o.annule) return; if(H.quest){ refuse('regarde',nom); return; }
  if(nom!==H.P[H.cy%4]){ hist.pop(); if(!Fx.calme) vue.rougeur=.35; dis(G(),'neutre',rot?'On ne tourne pas l\'immeuble pendant une formule.':'Ce n\'est pas le bon geste. Je l\'annule : reprends la formule <b>là où tu en étais</b>.',true); coup(inverse(nom),{annule:true,duree:150}); return; }
  H.cy++; H.dit=null; eclaire(); if(estResolu(vue.etat)){ if(H.demo){ affiche(); H.dit=[G(),'sourire','Tu vois : <b>'+m.rep+' fois</b>.']; affiche(); finManche(''); return; } H.quest=true; vue.confetti(Fx.calme?0:25); } affiche(); repere(); if(H.demo) coup(H.P[H.cy%4],{duree:110}); }
/* Basile change un geste de la ronde */
function truque(){ var P=aplatir(H.m.seq), k; do{ k=Math.floor(Math.random()*P.length); }while(H.faux&&H.faux.k===k); var g=P[k], L=P.slice(), autre=g.charAt(0)!=='U'&&Math.random()<.5; L[k]=autre?reflet(g):inverse(g); H.faux={L:L,k:k,autre:autre}; }
/* pour « Par la force » : on ne crie pas à la casse si l'élève joue déjà la formule */
function formuleEnCours(){ var F=['R','U',"R'","U'"], g=hist.filter(function(n){ return !estRotation(n); }); return g.length<4&&g.every(function(n,i){ return n===F[i]; })&&g.length>0; }
function formule(nom,rot){ var m=H.m, att=H.P[H.pas];
  if(nom===att){ H.pas++; H.rates=0; H.dit=null; Fx.coup('98,224,138',.6); if(H.pas>=H.P.length){ affiche(); finManche(''); return; } affiche(); return; }
  H.rates++; hist.pop(); if(!Fx.calme) vue.rougeur=.35; var mots=GESTES[nom];
  if(m.mode==='miroir'&&!rot){ dis(G(),'neutre',nom===reflet(att)?'Ça, c\'est la formule d\'origine. Dans un miroir, ce qui est à droite passe <b>à gauche</b>, et une flèche vers la gauche part <b>vers la droite</b>.':nom===inverse(att)&&'RL'.indexOf(nom.charAt(0))>=0?'La bonne façade, mais un miroir n\'échange pas le haut et le bas : ce qui monte <b>monte toujours</b>.':'Regarde le geste entouré, et imagine un miroir posé à côté : que devient-il ?',true); coup(inverse(nom),{annule:true,duree:150}); return; }
  dis(G(),'neutre',rot?'Là, c\'est tout l\'immeuble qui a tourné. Glisse bien <b>sur une fenêtre</b>.':nom===inverse(att)?'C\'est la bonne rangée, mais <b>dans l\'autre sens</b>.':'Ça, c\'était « '+mots[0]+' '+mots[1]+' ». '+(m.mode==='memoire'?(H.rates>=2?'Je te montre celui-ci.':(m.dire||H.P.length===4?'Repense à ce que fait chaque geste : ouvrir, faire entrer, refermer, remettre.':'Repense à l\'histoire que raconte la formule, depuis le début.')):'Regarde bien la lettre et la flèche.'),true);
  coup(inverse(nom),{annule:true,duree:150}); }
function classique(av,b,nom){ var m=H.m, C=centres(vue.etat), L=suivis(), P, moins=b.ok<av.ok, u=nom.charAt(0)==='U', prec=hist[hist.length-2];
  if(m.but==='terrasse'){ if(change(H.lits,L.filter(auSec))) erreur('chasse');
    else if(!u&&L.some(function(q){ return q.p[1]===1&&!auSec(q)&&H.hauts.indexOf(q.id)<0; })) erreur('envers'); }
  else if(m.but==='maison'){ P=L.filter(function(q){ return q.p[1]===-1&&blancDessous(q)&&!chezLui(q,C)&&H.bas.indexOf(q.id)<0; })[0]; if(P&&nom.charAt(0)!=='D') erreur('facade'); else if(moins&&nom.charAt(0)!=='D'&&prec===nom) erreur('deloge'); }
  else { if(b.croix===4){ H.ouvert=0; var q=L.filter(coin).filter(function(x){ return x.p[1]===-1&&!chezLui(x,C)&&H.bas.indexOf(x.id)<0; })[0];
      /* pendant la formule des coins, le voisin passe en bas de travers : c'est normal, il faut la répéter. On ne juge que si l'élève n'enchaîne pas (geste suivant autre que R) */
      if(!q&&H.juge&&!(H.finie=!H.finie&&nom==="U'")){ q=piece(H.juge); if(q.p[1]!==-1||chezLui(q,C)) q=null; H.juge=null; }
      else if(q&&nom==="R'"){ H.juge=q.id; H.finie=false; q=null; } else if(q) H.juge=null;
      if(q){ if(maison(q,C).join()===q.p.join()) erreur('tordu'); else erreur('angle'); } }
    else { if(nom==='R'&&H.finie) H.juge=null; if(m.croix&&++H.ouvert===4) erreur('croix'); } }
  note(); }
function note(){ var L=suivis(), f=function(k){ return L.filter(k).map(function(P){ return P.id; }).join(' '); }; H.lits=f(auSec); H.hauts=f(function(P){ return P.p[1]===1; });
  if(H.m.but!=='coins'&&H.m.but!=='rdc'||bilan().croix===4) H.bas=f(function(P){ return P.p[1]===-1; }); }
function change(avant,L){ return (avant||'').split(' ').some(function(id){ return id&&!L.some(function(P){ return P.id===id; }); }); }

/* ── l'élève touche une case ── */
function touche(e){ var m=H.m; if(!m||H.fini||!e) return !!m&&m.t==='guide'; var P=pieces(vue.etat).filter(function(q){ return q.p.join()===e.p.join(); })[0], id; if(m.t==='guide'){ guideTouche(P); return true; }
  if(m.t==='serie'&&m.q==='place'){ Son.tic(); var C1=centres(vue.etat);
    if(coinJ(P)&&aSaPlace(P,C1)) serie(true); else if(P.s.length!==3||P.p[1]!==1) dis(G(),'neutre','On cherche un voisin d\'<b>angle</b>, sur la terrasse : il a trois fenêtres.',true);
    else { var ic=pieces(vue.etat).filter(function(q){ return q.s.length===1&&q.p[1]===0&&(q.p[0]&&q.p[0]===P.p[0]||q.p[2]&&q.p[2]===P.p[2]); }).map(function(q){ return NOMC[q.c[0]]; }), lu=P.c.filter(function(c){ return c!==JAUNE; }).map(function(c){ return NOMC[c]; }); serie(false,'Ce coin est <b>'+lu[0]+'</b> et <b>'+lu[1]+'</b> (et jaune), mais il se trouve entre les gardiens <b>'+ic[0]+'</b> et <b>'+ic[1]+'</b>. Il n\'est pas chez lui.'); } return true; }
  if(m.t==='manege'){ Son.tic(); var C2=centres(vue.etat); if(!areteJ(P)){ dis(G(),'neutre','Touche un voisin de la terrasse qui a <b>deux fenêtres</b>.',true); return true; } if(H.trouves.indexOf(P.id)>=0) return true;
    if(chezLui(P,C2)){ if(branches(vue.etat).ici<2){ dis(G(),'neutre','Lui, il est bien devant son gardien. Mais il est <b>le seul</b> dans cette position. Tourne encore la terrasse.',true); return true; } H.trouves.push(P.id); H.dit=null; Fx.coup('255,214,120',.5); affiche(); repere();
        if(H.trouves.length>=m.n){ H.k++; if(H.k>=m.tours){ affiche(); finManche(''); } else { bulle('Trouvés ! Encore une fois.',1300); H.t=setTimeout(function(){ if(H.actif&&H.m===m) suivante(); },900); } } }
    else { var co=P.s.filter(function(e){ return e.c!==JAUNE; })[0]; dis(G(),'neutre','Sur le côté, il est <b>'+NOMC[co.c]+'</b>, et le gardien en dessous est <b>'+NOMC[C2[co.n.join()]]+'</b>.',true); } return true; }
  if(m.t==='trouver'&&m.qui==='milieu'){ if(H.trouves.indexOf(P.id)>=0) return true; if(!milieu(P)){ Son.tic(); dis(G(),'neutre',P.s.length===1?'Celui-là, c\'est un <b>gardien</b>. Il est déjà à sa place.':P.s.length===3?'Un voisin d\'<b>angle</b> : il a trois fenêtres. On cherche ceux qui en ont deux.':P.blanc?'Il a du <b>blanc</b> : il habite côté jardin, et il est déjà rentré.':'Il a du <b>jaune</b> : il habite sous la terrasse, au dernier étage. Regarde bien ses deux couleurs.',true); return true; } }
  if(m.t==='trouver'){ if(H.trouves.indexOf(P.id)>=0) return true; Son.tic();
    if(H.ids.indexOf(P.id)>=0){ H.trouves.push(P.id); H.dit=null; Fx.coup('255,214,120',.5); affiche(); repere(); if(H.trouves.length>=m.n) finManche(''); return true; }
    var t=P.s.length===1?'Celui-là, c\'est un <b>gardien</b> : il est tout seul au centre de son côté.':P.s.length===3?'Un voisin d\'<b>angle</b> : il a trois fenêtres. On cherche ceux qui en ont deux.':!P.blanc?'Il a bien deux fenêtres, <b>'+NOMC[P.s[0].c]+'</b> et <b>'+NOMC[P.s[1].c]+'</b>, mais aucune n\'est blanche.':'Lui, il est bien chez lui : sa couleur est la même que celle du gardien au-dessus.';
    dis(G(),'neutre',t,true); return true; }
  if(m.t==='gardien'){ Son.tic(); id=piece(cible()); var c=id.s.filter(function(x){ return x.c!==BLANC; })[0].c;
    if(P.s.length>1) dis(G(),'neutre','Touche un <b>gardien</b> : la porte, au centre d\'un côté.',true); else if(P.c[0]===c) bon(); else dis(G(),'neutre','Ce gardien est <b>'+NOMC[P.c[0]]+'</b>. Le voisin entouré a-t-il cette couleur, à part le blanc ?',true); return true; }
  if(m.t==='adresse'){ Son.tic(); id=piece(cible()); var C=centres(vue.etat);
    if(P.p.join()===maison(id,C).join()) bon();
    else if(id.s.length===2){ if(P.s.length!==2) dis(G(),'neutre','Un voisin à deux fenêtres habite <b>entre deux gardiens</b>, jamais au centre, ni dans un angle.',true); else if(P.p[1]!==0) dis(G(),'neutre','Il n\'a ni jaune, ni blanc : il habite à <b>l\'étage du milieu</b>.',true);
      else { var g2=P.s.map(function(x){ return NOMC[C[x.n.join()]]; }); dis(G(),'neutre','Cet endroit est entre les gardiens <b>'+g2[0]+'</b> et <b>'+g2[1]+'</b>. Compare avec les deux couleurs du voisin entouré.',true); } }
    else if(P.s.length!==3) dis(G(),'neutre','Un voisin à trois fenêtres habite forcément dans un <b>angle</b>.',true);
    else if(P.p[1]!==-1) dis(G(),'neutre','Son blanc dit « côté jardin » : sa maison est <b>tout en bas</b>, au rez-de-chaussée.',true);
    else { var g=P.s.filter(function(x){ return x.n[1]===0; }).map(function(x){ return NOMC[C[x.n.join()]]; }); dis(G(),'neutre','Cet angle est entre les gardiens <b>'+g[0]+'</b> et <b>'+g[1]+'</b>. Compare avec les couleurs du voisin entouré.',true); } return true; }
  return false; }
/* les séries : il en faut plusieurs justes à la suite, pour que le hasard ne suffise pas */
function serie(juste,pourquoi){ var m=H.m; if(!juste){ H.k=0; H.brule=true; dis(G(),'neutre',pourquoi+' <b>La série repart de zéro</b>, mais trouve d\'abord celui-ci.',true); vibre(30); return; }
  if(!H.brule) H.k++; H.dit=null; Fx.coup('255,214,120',.6); affiche(); if(H.k>=m.tours){ finManche(''); return; } bulle(H.brule?'Voilà ! On repart.':'Exact !',900); H.attend=true; H.t=setTimeout(function(){ H.attend=false; if(H.actif&&H.m===m){ if(m.t==='intrus'){ H.brule=false; truque(); affiche(); } else suivante(); } },750); }
function repond(b){ var m=H.m, d=b.dataset, k, f, n; if(H.attend) return; Son.tic();
  if(d.figure){ f=figure(vue.etat); n={point:0,L:2,ligne:2,croix:4}[f]; if(d.figure===f) serie(true); else serie(false,f==='point'?'Aucun des quatre voisins à deux fenêtres n\'a son jaune vers le ciel. Le jaune que tu vois est sur des <b>coins</b>.':f==='croix'?'Les <b>quatre</b> voisins à deux fenêtres ont leur jaune vers le ciel.':'Ici, deux voisins à deux fenêtres sont jaunes, et ils sont <b>'+(f==='L'?'côte à côte':'face à face')+'</b>. Les coins ne comptent pas.'); }
  else if(d.intrus){ k=+d.intrus; if(k===H.faux.k) serie(true); else { var U=H.faux.L[k].charAt(0)==='U'; serie(false,U?'La terrasse va à gauche, à droite, à gauche, à droite. Ce geste-là est <b>à sa place</b>.':'Les façades vont droite, gauche, droite, gauche, et montent, montent, descendent, descendent. Ce geste-là est <b>bien le bon</b>.'); } }
  else if(d.morceau){ k=H.tas[+d.morceau]; if(k.g===H.P[H.mis.length]){ H.mis.push(k); H.dit=null; affiche(); if(H.mis.length===H.P.length) finManche(''); } else { n=H.mis.length; H.mis=[]; dis(G(),'neutre',(n%2?'Après la façade, c\'est toujours <b>la terrasse</b> qui bouge, et toujours vers la gauche. Combien de fois, ici ?':n===6?'La terrasse a tourné deux fois. Maintenant, la façade doit <b>redescendre</b>.':k.g==='U'?'On commence par la façade, et on ne tourne pas la terrasse une fois de trop.':'Monte, descend, monte, descend : la façade ne fait jamais deux fois de suite la même chose.')+' Les morceaux se sont envolés : recommence.',true); vibre(30); } }
  else if(d.nombre){ if(+d.nombre===m.rep){ H.dit=null; affiche(); finManche(''); } else { H.quest=false; H.demo=true; H.cy=0; hist=[]; dis(G(),'sourire','Pas tout à fait. Regarde, je la rejoue vite, et <b>je compte</b>.'); coup(H.P[0],{duree:110}); } } }
function bon(){ H.k++; H.dit=null; H.pas=0; Fx.coup('255,214,120',.6); if(H.k>=H.m.tours){ affiche(); finManche(''); } else { affiche(); repere(); } }

/* ── fin d'une mission, puis du niveau ── */
function finManche(res){ var N=H.N; H.fini=true; H.res=res; vue.indice=null; vue.sel=null; affiche(); $('blocHistoire').classList.add('gagne'); setTimeout(function(){ $('blocHistoire').classList.remove('gagne'); },900);
  var der=H.i===N.manches.length-1, rate=res==='rate'; if(!rate){ Son.fanfare(); vue.punch=.7; if(!Fx.calme) vue.confetti(der?70:25); vibre(30); }
  document.querySelectorAll('#blocHistoire button').forEach(function(b){ b.disabled=true; });
  if(!der){ bulle('Mission réussie !',1300); H.t=setTimeout(function(){ if(H.actif&&H.N===N) manche(H.i+1); },1500); return; }
  if(!rate) bulle(N.epreuve?'Épreuve réussie !':'Bravo !',1600);
  if(N.epreuve) M.cours=null; var i=PLATS.indexOf(N), nouveau=i>=M.n; if(nouveau) M.n=i+1; sauver(); Succes.verifie(); majTuile();
  H.t=setTimeout(function(){ if(!H.actif||H.N!==N) return; var C=N.ch, S=[], L=typeof N.fin==='string'?HISTOIRE.fins[N.fin][res||'reussi']:N.fin; if(L.length) S.push({fond:'loge',l:L}); var dernier=N===C.niveaux[C.niveaux.length-1]; if(dernier) S=S.concat(C.fermeture);
    scenes(S,function(){ if(dernier) bilanCh(C); else if(nouveau) joue(PLATS[i+1]); else plan(); }); },rate?1100:1700); }
function bilanCh(C){ var suiv=HISTOIRE.chapitres[C.id]; montre('<div class="hi-carte"><p class="etiquette">'+(suiv?'Chapitre '+C.id+' terminé':'Fin de l\'histoire')+'</p><h2>'+(suiv?C.nom:'Tu sais résoudre le Rubik\'s Cube')+'</h2>'+(suiv?'<p>Une nouvelle page est écrite dans ton carnet : <b>'+C.carnet.t+'</b>.</p>'+(C.id===3?'<p>Tu as un vrai cube ? Mets le centre jaune en haut, et essaie : tu sais déjà ranger tout un étage.</p>':''):'<p>Ton carnet est complet : les huit étapes, et toutes leurs formules. Elles marchent sur <b>n\'importe quel</b> cube, celui de l\'écran comme un vrai.</p><p>Envie d\'aller plus vite ? Le mode libre a un chronomètre, et le mode guidé connaît des raccourcis (niveaux Confirmé et Expert).</p>')+'<div class="rangee">'+(suiv?'<button class="bt plein large" data-h="continue">Chapitre '+suiv.id+' : '+suiv.nom+'</button>':'<button class="bt plein large" data-h="carnet">Relire mon carnet</button>')+'<button class="bt large" data-h="plan">Le plan de l\'immeuble</button></div></div>','fin',C.id===1?'terrasse':suiv?C.fond:'fete');
  E.querySelector('.plein').focus(); }

/* ── les boutons ── */
addEventListener('visibilitychange',function(){ if(document.hidden) gardeCours(); });
E.addEventListener('click',function(ev){ var b=ev.target.closest('button'); if(!b){ if(suite&&E.classList.contains('hi-scene')) suite.avance(); return; } var a=b.dataset.h;
  if(b.dataset.niveau){ var N=PLATS.filter(function(x){ return x.id===b.dataset.niveau; })[0]; cache(); joue(N); return; }
  if(a==='avance'&&suite) suite.avance(); else if(a==='passe'&&suite) suite.passe();
  else if(a==='sortir') cache(); else if(a==='continue'){ cache(); if(PLATS[M.n]) joue(PLATS[M.n]); else plan(); }
  else if(a==='refaire'){ cache(); joue(PLATS[PLATS.length-1]); } else if(a==='tuto'){ cache(); Tuto.lance(); }
  else if(a==='plan') plan(); else if(a==='carnet') carnet(false); else if(a==='fermeCarnet') cache(); });
document.addEventListener('keydown',function(e){ if(E.hidden) return; if(e.key==='Escape'){ e.preventDefault(); if(suite&&E.classList.contains('hi-scene')) suite.passe(); else if(E.classList.contains('carnet')){ if(H.actif) cache(); else plan(); } else if(E.classList.contains('plan')) cache(); }
  else if(e.key==='ArrowRight'&&suite){ e.preventDefault(); suite.avance(); } e.stopPropagation(); },true);
$('blocHistoire').addEventListener('click',function(ev){ var rp=ev.target.closest('[data-figure],[data-intrus],[data-morceau],[data-nombre]'); if(rp&&!H.fini&&H.m){ Son.init(); repond(rp); return; }
   var b=ev.target.closest('[data-j]'); if(!b||H.fini||!H.m) return; var a=b.dataset.j; Son.init();
  if(a==='carnet'){ carnet(true); return; } if(vue.occupe()) return;
  if(a==='annule') annuler();
  else if(a==='lecon'){ for(var g=H.i-1;g>=0&&H.N.manches[g].t!=='guide';) g--; manche(g); }
  else if(a==='recommence'){ if(H.N.epreuve&&coups>8&&!b.dataset.sur){ b.dataset.sur='1'; b.textContent='Sûr ? Tout refaire'; return; } M.cours=null; manche(H.i,H.N.epreuve?'neuf':'meme'); }
  else if(a==='sur'){ vue.etat=copie(H.sur.e); hist=[]; H.chemin=null; H.plan=null; H.stable=null; H.b=bilan(); if(enHaut()) stabilise(); else stabiliseCoins(H.b); H.ouvert=0; H.dit=[G(),'sourire','On est revenus avant le problème. Regarde bien, et réessaie.']; H.pas=0; eclaire(); affiche(); repere(); note(); }
  else if(a==='indice'){ var m=H.m; H.pas=Math.min(3,H.pas+1); if(m.t!=='gestes'||H.pas===1||(m.but==='unEnBas')) { H.pas=1; H.dit=[G(),'sourire',m.aide]; if(m.t==='gestes'&&m.but!=='unEnBas') H.pas=1; }
    else { var A=conseil(); if(!A) H.dit=[G(),'sourire',m.aide]; else if(H.pas===2) H.dit=[G(),'sourire',(!A.v||!A.v.length||m.but!=='milieu'&&enHaut()?m.but==='resolu'?'Regarde le coin <b>devant à droite</b> : son jaune est-il vers le ciel ?':'Regarde bien les pièces entourées, et la place qu\'elles doivent occuper avant la formule.':'Occupe-toi du voisin <b>au contour blanc</b>.')+(A.b||m.but==='terrasse'&&!H.N.epreuve?' Sa place est en doré.':'')]; else H.dit=[G(),'sourire','Prochain geste : '+enMots(A.m)+(A.deux?', <b>deux fois</b>':'')+'.']; }
    affiche(); repere(); } });
$('btMenu').addEventListener('click',function(e){ if(!H.actif) return; e.stopImmediatePropagation(); if(H.m&&H.m.t==='guide'){ H.jeton++; clearTimeout(H.t); vue.vider(); bloque=false; } if(bloque) return; plan(); },true);
addEventListener('pagehide',gardeCours);
function majTuile(){ var t=$('hiEtat'), s=PLATS[M.n]; if(t) t.textContent=M.n===0?'Commencer l\'histoire':s?'Chapitre '+s.ch.id+' · '+s.nom:'Histoire terminée'; }
$('btHistoire').addEventListener('click',plan); majTuile();
return {suit:suit,touche:touche,quitte:quitteNiveau,plan:plan,joue:joue,entre:entre,manche:manche,H:H,PLATS:PLATS,M:M,DEPARTS:DEPARTS,pieces:pieces,centres:centres,chezLui:chezLui,maison:maison,cherche:cherche,conseil:conseil,avance:avance,cache:cache,scenes:scenes,carnet:carnet,bilan:bilan,etape:etape,vise:vise,bandeDe:bandeDe,figure:figure,avancement:avancement,branches:branches,aSaPlace:aSaPlace,repond:repond,reflet:reflet};
})();
