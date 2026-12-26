import {monter} from './scene.js';import {EN,clip} from './recit.js';import {sons} from './sons.js';import {ouvrir,main,zoom,phrase,discussion} from './carnet.js';import {MOTS} from './mots.js';import {chapitres} from './chapitres.js';import {ANG} from './anglais.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),film=q.has('film'),montre=(i,v)=>{$(i).classList.toggle('off',!v);if(v&&/^(k7|num|carnet|phrase|tel|zoom|tri|roue|ruban|evac|retro)$/.test(i))$('lieu').classList.add('off')},lis=x=>x*x*(3-2*x),el=(b,c,x)=>{const e=document.createElement(b);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
// ce que l'histoire retient, gardé sur l'appareil
const CLE='faceb_partie',VIDE={classe:0,ch:1,part:0,ouvert:1,faits:{},mots:[],photo:null,manuel:false,voix:true,vx:'en',st:'fr',traits:3};let P={...VIDE};try{P={...VIDE,...JSON.parse(localStorage.getItem(CLE)||'{}')}}catch{}
P.vx='en';EN.voix=P.voix;EN.langue='en';EN.st=P.st;const tr=x=>P.st=='en'?ANG[x.replace(/\u00a0/g,' ')]||x:x;const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(P))}catch{}};
let t=0,u=0,fini=null,mode='accueil',rw=0,ch=0,noir=.3,obs=0,flash=0,hist=[],hd=0,evt=-1,partie=0,defi=null,ligne='',points=[],appui=0,tient=false,marque=0,recul=75,genre='appui',auto=0,base=0,arret=0,chaque=null,dite=null;
EN.c=clip([{cadre:'arrivee',d:1}]);
const S=await monter(x=>{document.querySelector('#bande s').style.width=Math.min(100,x*100)+'%'}).catch(e=>{$('etat').textContent="Cet appareil n'arrive pas à afficher la 3D.";throw e});
const stop=Symbol(),garde=p=>{const n=partie;return p.then(v=>{if(n!=partie)throw stop;return v})};
const joue=e=>garde(new Promise(r=>{EN.c=clip(e);t=0;mode='lecture';fini=r;hd=9}));
// rejouer la bande à l'envers, de l'instant présent jusqu'à l'instant i de l'histoire
const defile=(i,duree)=>garde(new Promise(r=>{defi={a:hist.length-1,b:Math.max(0,i),T:0,d:duree,r};mode='retour';sons.envers(1)}));
const voir=i=>{const h=hist[Math.max(0,Math.min(hist.length-1,Math.round(i)))];if(h){EN.c=h.c;t=h.t}};
const minuteries=[],attendre=s=>garde(new Promise(r=>film?minuteries.push([s,r]):setTimeout(r,s*1000)));
const parle=()=>mode=='lecture'?EN.c.L.find(l=>t>=l.de-.1&&t<=l.fin):null;
function pas(d){u+=d*(mode=='essai'||mode=='bande'?-7:1);chaque?.(d);for(const m of [...minuteries])if((m[0]-=d)<=0){minuteries.splice(minuteries.indexOf(m),1);m[1]()}
 {const l=mode=='lecture'?EN.c.L.find(l=>t>=l.de&&t<=l.fin)||null:null;if(l!==dite){dite=l;if(l?.son)sons.dire((EN.langue=='en'?'en|':'')+l.q+'|'+l.x);else sons.taire()}}
 if(mode=='lecture'){const a=t,l=parle();t+=d;let tenu=false;if((P.manuel||arret)&&l&&t>l.fin-.04){t=Math.max(a,l.fin-.04);tenu=true}for(const [z,n] of EN.c.sons)if(z>=a&&z<t)typeof n=='function'?n():sons.jouer({papier:'post-it'}[n]||n,.8);if(EN.c.evt!=null&&evt<0&&t>=EN.c.evt)evt=hist.length;
  hd+=d;if(hd>.1&&!tenu){hd=0;hist.push({c:EN.c,t})}
  if(t>=EN.c.duree){t=EN.c.duree;mode='attente';const f=fini;fini=null;f?.()}}
 else if(mode=='retour'&&defi){defi.T+=d;const k=Math.min(1,defi.T/defi.d);voir(defi.a+(defi.b-defi.a)*lis(k));if(k>=1){const f=defi;defi=null;hist.length=f.b+1;mode='attente';sons.envers(0);f.r()}}
 else if(mode=='appui'){appui=Math.min(auto||8.3,appui+d);const r=appui*15,ie=evt<0?0:evt;voir(r<=recul?hist.length-1-(hist.length-1-ie)*r/recul:ie*(1-(r-recul)/50));$('compteur').firstChild.textContent=appui.toFixed(1).replace('.',',');if(auto&&appui>=auto)lacher?.()}
 else if(mode=='essai'){appui=Math.min(8,appui+d);S.heure(base-appui*15);$('compteur').firstChild.textContent=appui.toFixed(1).replace('.',',')}
 const vers=(a,b,v)=>a+(b-a)*(1-Math.exp(-d*v));rw=vers(rw,/retour|appui|essai|bande/.test(mode)?1:0,10);if(rw<.004)rw=0;flash=flash<.01?0:vers(flash,0,5);ch=vers(ch,!$('choix').classList.contains('off')?1:0,3);obs=vers(obs,mode=='observe'?1:0,3);noir=vers(noir,mode=='accueil'?.3:mode=='fin'?.4:!$('carnet').classList.contains('off')||!$('tel').classList.contains('off')?.45:0,3)}
const RE=new RegExp('('+MOTS.map(m=>m[0]).join('|')+')(?![a-zà-ÿ])','i');
function interface_(){const l=parle(),x=l?l.q+'|'+l.x:'';if(x!=ligne){ligne=x;const p=$('dit');p.className=l?.q=='pense'?'pense':l?.voix?'voix':'';p.textContent='';if(x){const [n,...r]=x.split('|');if(n!='pense')p.append(el('b','',tr(n)),' — ');const c=tr(r.join('|')),m=P.st=='en'?null:RE.exec(c);if(m){const i=MOTS.findIndex(o=>o[0].toLowerCase()==m[0].toLowerCase()),b=el('button','mot',m[0]);b.onclick=e=>{e.stopPropagation();definir(i)};p.append(c.slice(0,m.index),b,c.slice(m.index+m[0].length));if(!P.mots.includes(i))P.mots.push(i)}else p.append(c)}}
 montre('rw',/retour|appui|essai|bande/.test(mode));montre('suite',mode=='lecture'&&!muet);$('suite').classList.toggle('pret',mode=='lecture'&&P.manuel&&!!l&&t>=l.a);
 for(const p of points){const [x,y,ok]=S.ecran(...p.p);p.e.style.left=Math.max(6,Math.min(94,x*100))+'%';p.e.style.top=Math.max(12,Math.min(80,y*100))+'%';p.e.classList.toggle('gauche',x>.72);p.e.style.visibility=ok?'visible':'hidden'}}
const definir=i=>{arret=1;$('mot').textContent='';$('mot').append(el('h3','',MOTS[i][0]),el('p','',MOTS[i][1]),el('small','','Touche pour continuer'));montre('mot',1);sons.jouer('crayon-3')};
$('mot').onclick=()=>{montre('mot',0);arret=0};
let muet=false;const passer=()=>{if(muet)return;if(arret){$('mot').click();return}if(mode!='lecture'||!EN.c)return;const l=parle();if(l){if(t>l.de+.12)t=l.fin+.001}else{const n=EN.c.L.find(l=>l.de>t);if(n&&EN.c.evt==null)t=Math.max(t,n.de-.05)}};
$('toile').addEventListener('click',passer);$('dit').addEventListener('click',passer);$('suite').addEventListener('click',passer);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){S.souris.x=e.clientX/innerWidth*2-1;S.souris.y=1-e.clientY/innerHeight*2}});
addEventListener('keydown',e=>{if(e.target.closest?.('button')&&(e.key==' '||e.key=='Enter'))return;if((e.key==' '||e.key=='Enter'||e.key=='ArrowRight')&&mode=='lecture'){e.preventDefault();passer()}const k=e.key.toLowerCase();if(!$('choix').classList.contains('off')&&(k=='a'||k=='b'))$(k.toUpperCase()).click()});
// deux ou trois répliques au choix
const repondre=(o,doc)=>garde(new Promise(r=>{const D=$('reponses');D.textContent='';if(doc){const b=el('button','doc'),i=el('img');i.src=doc[0]+'.webp';i.alt=doc[1];b.append(i,el('span','','regarder'));b.onclick=()=>zoom(doc[0]+'.webp',doc[1]);D.append(b)}for(const [k,x] of o){const b=el('button','rep',x);b.onclick=()=>{montre('reponses',0);sons.jouer('crayon-1');r(k)};D.append(b)}montre('reponses',1)}));
// regarder autour de soi : des points écrits à la main sur l'image
const observer=L=>garde(new Promise(r=>{mode='observe';points=L.map(o=>{const b=el('button','pt'+(o.vu?' vu':''));b.append(el('i'),el('span','',o.t));b.onclick=()=>{o.vu=1;for(const p of points)p.e.remove();points=[];sons.jouer('crayon-3');r(o.id)};$('points').append(b);return {p:o.p,e:b}})}));
let lacher=null;const presser=e=>{e?.preventDefault?.();if(!lacher||tient)return;tient=true;appui=0;mode=genre;$('k7').classList.add('tient');sons.envers(1)};
$('appuyer').addEventListener('pointerdown',presser);addEventListener('pointerup',()=>lacher?.());addEventListener('pointercancel',()=>lacher?.());addEventListener('blur',()=>lacher?.());$('appuyer').addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.key==' '&&lacher&&!e.repeat)presser(e);else if(e.key==' '&&lacher)e.preventDefault()});addEventListener('keyup',e=>{if(e.key==' ')lacher?.()});
$('ind').onclick=()=>{$('indt').classList.toggle('off')};
const appuyer=async()=>{const s=await garde(new Promise(r=>{appui=0;lacher=()=>{if(!tient)return;tient=false;r(appui)}}));lacher=null;$('k7').classList.remove('tient');sons.envers(0);return s};
const zero=()=>{$('compteur').firstChild.textContent='0,0'};
$('plan').onclick=()=>{if(document.querySelector('#filplan .bout:not(.fini)'))return;const i=$('plan').querySelector('img');zoom(i.getAttribute('src'),i.alt)};
const papiers=(g,d,i)=>{for(const [n,x] of [['regle',g],['ecoute',d]]){$(n).textContent='';$(n).style.display=x?'':'none';if(typeof x=='string')$(n).innerHTML=x.replace(/ ([:?!;])/g,'\u00a0$1');else if(x)$(n).append(x)}$('ind').style.display=i?'':'none';$('indt').textContent=i||'';$('indt').classList.add('off');$('avis').textContent='';zero()};
// première fois : on garde le bouton appuyé, et le monde recule
async function reflexe(i,s){evt=i;recul=s*15;genre='appui';auto=s;papiers(null,null,null);montre('k7',1);const vue=EN.c;for(;;){const a=await appuyer();if(a>=s-.01)break;mode='attente';EN.c=vue;t=vue.duree;zero();$('avis').textContent='Encore. Garde le bouton appuyé.'}auto=0;montre('k7',0);sons.jouer('k7f',.6);hist.length=Math.max(1,i+1);evt=-1;mode='attente'}
// le baladeur : tenir le bouton la bonne durée. Il s'arrête à la seconde la plus proche.
async function baladeur({bon,tard,tot,gauche,droite,aide,mis}){const av=EN.c;recul=bon*15;genre='appui';auto=0;const poser=()=>joue([{cadre:'k7',d:.2,...mis}]);await poser();hist.splice(-3);sons.jouer('k7o',.6);papiers(gauche,droite,aide);montre('k7',1);
 const n=hist.length;for(;;){zero();const vue=EN.c,a=await appuyer(),s=Math.round(a);
  if(a<.5){mode='attente';EN.c=vue;t=vue.duree;zero();$('avis').textContent='Garde le bouton appuyé, puis relâche.';continue}
  sons.jouer('k7f',.6);montre('k7',0);if(s==bon){hist.length=Math.max(1,evt-12);evt=-1;return}
  EN.c=av;await joue(s<bon?tard:tot);hist.length=n;EN.c=av;await poser();hist.length=n;montre('k7',1);$('avis').textContent=`${s} s d'appui : je suis revenue de ${s*15} s. ${s<bon?'Il faut remonter plus loin.':"C'est trop."}`}}
const heureT=s=>`${Math.floor(s/3600)} h ${String(Math.floor(s/60)%60).padStart(2,'0')} min ${String(s%60).padStart(2,'0')} s`;
// au vide-grenier : essayer, lire le réveil avant et après, remplir son tableau
async function essais(depart){genre='essai';auto=0;base=depart;S.heure(base);const faits=[];const table=()=>{const T=el('table');for(const [n,k] of [["J'appuie (s)",0],['Je recule (s)',1]]){const r=el('tr');r.append(el('th','',n));for(let i=0;i<3;i++)r.append(el('td','',faits[i]?.[k]??''));T.append(r)}const D=document.createDocumentFragment();D.append(el('h3','','Mes essais'),T);return D};
 papiers(table(),"<h3>Le test</h3><p>Je garde Retour appuyé, je relâche quand je veux, et je regarde le réveil.</p><p>Il me faut trois essais, avec trois durées différentes.</p>",null);montre('k7',1);
 while(faits.length<3){zero();const a=await appuyer(),s=Math.max(1,Math.round(a));mode='attente';sons.jouer('k7f',.6);
  if(a<.4){S.heure(base);$('avis').textContent='Garde le bouton appuyé, puis relâche.';continue}
  $('compteur').firstChild.textContent=s;S.heure(base-s*15);if(faits.some(f=>f[0]==s)){$('avis').textContent=`${s} s, je l'ai déjà essayé. Je prends une autre durée.`;await attendre(1.6);S.heure(base);continue}
  $('avis').textContent='';const D=$('ecoute');D.textContent='';D.style.display='';const c=el('span','case'),l=el('p','grand');const e=el('span','insec');e.append(c,' s.');l.append(`En appuyant ${s} s, j'ai reculé de `,e);const av=el('p','avis');D.append(el('h3','','Le réveil'),el('p','',`Avant : ${heureT(base)}`),el('p','',`Après : ${heureT(base-s*15)}`),l,av);$('k7').classList.add('note');
  await garde(ouvrir([{e:c,bon:s*15,non:{[s*15-60]:'Regarde aussi les minutes.',[60-s*15]:'De quelle heure à quelle heure ? Compte le temps qui passe entre les deux.',[s*15+40]:'Une minute, c’est 60 secondes, pas 100.',[s]:'Ça, c’est la durée d’appui.'},sinon:'Combien de secondes entre ces deux heures ?'}],D,av));$('k7').classList.remove('note');faits.push([s,s*15]);$('regle').textContent='';$('regle').append(table());D.style.display='none';S.heure(base);mode='attente'}
 montre('k7',0);return table()}
$('main');
// un grand choix : on peut voir les deux faces, puis en garder une
async function trancher(a,b,suite){sons.musique('choix');marque=hist.length-1;const vu={};const mettre=(i,x)=>{const s=$(i).lastElementChild;s.textContent='';x.split('|').forEach((y,k)=>{if(k)s.append(el('br'));s.append(y)})};mettre('A',a);mettre('B',b);
 for(;;){for(const z of 'AB')$(z).classList.toggle('vu',!!vu[z]);montre('choix',1);const c=await garde(new Promise(r=>{$('A').onclick=()=>r('A');$('B').onclick=()=>r('B')}));vu[c]=1;montre('choix',0);sons.jouer('k7f',.7);await suite(c);mode='fin';montre('decision',1);const g=await garde(new Promise(r=>{$('rembo').onclick=()=>r(0);$('garder').onclick=()=>r(1)}));montre('decision',0);if(g){mode='attente';return c}await defile(marque,2.4);sons.musique('choix')}}
// fin de chapitre : ce qu'on a choisi, rien d'autre
const bilan=(titre,L,suite)=>garde(new Promise(r=>{mode='fin';const D=$('bilan');D.textContent='';D.append(el('h3','',titre));for(const x of L)D.append(el('p','',x));$('suivant').style.display=suite?'':'none';if(suite)$('suivant').firstChild.textContent=suite;$('apres').style.display=suite?'none':'';montre('fin',1);$('suivant').onclick=()=>r('suite');$('menu2').onclick=()=>r('menu')}));
const J={P,S,$,el,q,montre,joue,defile,attendre,repondre,observer,reflexe,baladeur,essais,trancher,bilan,garde,garder,sons,zoom:(...a)=>garde(zoom(...a)),phrase:o=>garde(phrase(o)),main:(...a)=>garde(main(...a)),discussion:(...a)=>garde(discussion(...a,attendre)),h:()=>hist.length,couper:n=>{hist.length=n},evt:n=>{if(n!=null)evt=n;return evt},faux:c=>{for(let i=0;i<60;i++)hist.push({c,t:0})},repos:()=>{mode='attente'},silence:v=>{muet=v},mode:m=>{mode=m},chaque:f=>{chaque=f},
 lieu:async(n,x)=>{$('lieu').textContent=x||'';montre('charge',1);await garde(S.aller(n));montre('charge',0);hist=[];evt=-1;EN.c=clip([{cadre:'arrivee',d:.01}],null);t=0;if(x){montre('lieu',1);setTimeout(()=>montre('lieu',0),4200)}},photo:()=>{image();P.photo=S.photo();flash=1;garder()}};
const CH=chapitres(J);if(P.faits.c2&&P.ch==2&&!P.part&&P.ouvert==2){P.ouvert=P.ch=3}if(P.faits.c4&&P.ch==4&&!P.part&&P.ouvert==4){P.ouvert=P.ch=5}
const net=()=>{for(const i of ['reponses','choix','fin','k7','num','carnet','zoom','main','phrase','tel','decision','mot','charge','lieu','liste','tri','roue','lancer','ruban','evac','retro'])montre(i,0);$('noir2').classList.remove('on');chaque=null;S.roue.feu=0;$('releve').classList.remove('vide','tape');$('points').textContent='';points=[];minuteries.length=0;defi=null;fini=null;lacher=null;tient=false;auto=0;arret=0;muet=false;hist=[];evt=-1;ligne='';$('dit').textContent='';$('k7').classList.remove('tient','note');sons.envers(0)};
async function jouer(n,part){partie++;net();montre('accueil',0);montre('menu',1);for(;;){const C=CH[n];P.ch=n;if(P.voix&&!film)sons.preparer(P.vx=='en'?'en'+n:n);for(let i=part;i<C.parts.length;i++){P.part=i;garder();await C.parts[i](i==part)}
  P.ouvert=Math.max(P.ouvert,Math.min(Object.keys(CH).length,n+1));P.part=0;const s=CH[n+1];P.ch=s?n+1:1;garder();const r=await bilan(`${C.jour}. ${C.titre}`,C.bilan(),s?`${s.jour} : ${s.titre}`:'');montre('fin',0);if(r=='menu'||!s){accueil();return}n++;part=0;net()}}
const lancer=(n,p)=>jouer(n,p).catch(e=>{if(e!==stop)throw e});
// l'accueil
function accueil(){partie++;net();mode='accueil';montre('accueil',1);montre('menu',0);sons.musique('guitare');const neuf=P.ch==1&&P.part==0&&P.ouvert==1;$('classes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',P.classe==b.dataset.c));$('manuel').setAttribute('aria-pressed',P.manuel);$('manuel').textContent=P.manuel?"J'avance moi-même":'Elles avancent seules';$('voix').setAttribute('aria-pressed',P.voix);$('voix').textContent=P.voix?'en anglais':'non';$('st').textContent=P.st=='en'?'en anglais':'en français';
 $('jouer').disabled=!P.classe;$('etat').textContent=!P.classe?'Choisis ta classe':neuf?'Commencer':`${P.part?'Reprendre':'Jouer'} : ${CH[P.ch].jour.toLowerCase()}`;const L=$('chapitres');L.textContent='';if(!neuf&&P.classe)for(const n in CH){const o=n<=P.ouvert,b=el('button','chap',`${CH[n].jour} : ${CH[n].titre}`);b.disabled=!o;b.onclick=()=>{sons.demarrer();lancer(+n,0)};L.append(b)}}
$('classes').onclick=e=>{const c=e.target.closest('button')?.dataset.c;if(c){P.classe=+c;garder();accueil()}};$('manuel').onclick=()=>{P.manuel=!P.manuel;garder();accueil()};$('voix').onclick=()=>{EN.voix=P.voix=!P.voix;garder();accueil()};$('st').onclick=()=>{EN.st=P.st=P.st=='en'?'fr':'en';garder();accueil()};
$('jouer').onclick=()=>{sons.demarrer();lancer(P.ch,P.part)};$('menu').onclick=()=>accueil();$('son').onclick=()=>{$('son').classList.toggle('muet',sons.couper())};
$('mots').onclick=()=>{const o=$('liste').classList.contains('off');if(o){$('liste').textContent='';$('liste').append(el('h3','','Les mots du carnet'));const L=P.mots.map(i=>MOTS[i]);if(!L.length)$('liste').append(el('p','','Les mots soulignés dans les répliques se rangent ici.'));for(const [m,d] of L){const p=el('p');p.append(el('b','',m),' : '+d);$('liste').append(p)}arret=1}else arret=0;montre('liste',o)};$('liste').onclick=()=>$('mots').click();
let q_=1,D=+q.get('d')||Math.min(devicePixelRatio,1080/innerHeight*1);const place=()=>S.taille(innerWidth,innerHeight,Math.max(.4*!q.get('d'),D*q_));place();addEventListener('resize',()=>{if(!q.get('d'))D=Math.min(devicePixelRatio,1080/innerHeight);place()});
montre('bande',0);montre('reglages',1);accueil();
function image(){S.dessiner(t,u,{rw,ch,noir,obs,flash});interface_()}
if(film){document.body.classList.add('film');window.J={P,S,lancer,pas:async(s,p=1/24,sec=0)=>{for(let i=0;i<s/p;i++){pas(p);if(i%6==0)await 0;interface_()}if(!sec)image()},etat:()=>({t,mode,plan:EN.plan,hist:hist.length,evt,ligne,appui,part:P.part}),parle,presser,lacher:()=>lacher?.()};image();document.title='pret'}
else{let av=performance.now(),mo=0,n=0,chg=0;const b=m=>{const d=Math.min(.1,(m-av)/1000);av=m;pas(d);image();
  // si l'ordinateur peine, l'image devient plus légère plutôt que saccadée
  if(d<.1){mo+=d;n++}if(n==45){const f=mo/n;if(f>.03&&q_>.45&&chg<6){q_*=.8;chg++;place()}mo=n=0}requestAnimationFrame(b)};requestAnimationFrame(b)}
