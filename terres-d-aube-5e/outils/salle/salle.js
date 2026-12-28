// La salle d'essai : une liste de tous les mini-jeux ; chacun s'ouvre tout de suite, l'histoire d'avant passe en accéléré.
// Elle n'est PAS sur mathenlarge.fr (les élèves ne doivent pas pouvoir sauter dans l'histoire) : outils/paquet.py l'ajoute au paquet d'essai (option « salle »).
// Rien n'est écrit dans la partie gardée. La liste est dans liste.js, l'allure dans salle.css.
(()=>{
const $=s=>document.querySelector(s),el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild},vrai=window.setTimeout.bind(window),dodo=ms=>new Promise(r=>vrai(r,ms)),SEP='salle_essai';
const TOUS=SALLE.flatMap(([ch,nom,L])=>L.map(([id,etape,titre,sujet,o={}])=>({ch,nom,id,etape,titre,sujet,...o})));
const lire=(m,k)=>{try{return JSON.parse(m.getItem(k))}catch{return null}},ecrire=(m,k,v)=>{try{m.setItem(k,JSON.stringify(v))}catch{}};
let notes=lire(localStorage,SEP+'_notes')||{};const vus=new Set(lire(localStorage,SEP+'_vus')||[]);
const noter=(id,t)=>{if(t.trim())notes[id]=t;else delete notes[id];ecrire(localStorage,SEP+'_notes',notes)};
let demande=null,lance=false;try{demande=sessionStorage.getItem(SEP);sessionStorage.removeItem(SEP)}catch{}
const partir=id=>{try{sessionStorage.setItem(SEP,id||'liste')}catch{}location.reload()};
// --- la liste ---
const vignettes=fetch('salle/vignettes.json').then(r=>r.json()).catch(()=>({}));
function menu(){document.body.classList.add('salle_ouverte');const z=el(`<div id="salle"><header><div><h1>La salle d'essai</h1><p>Les ${TOUS.length} mini-jeux du Dernier Matin. Touche une image pour jouer tout de suite.</p></div><div class="outils"><button class="s_copier" hidden>Copier mes remarques</button><button class="s_jeu">Jouer l'histoire</button></div></header><nav></nav><main></main></div>`),m=z.querySelector('main'),nav=z.querySelector('nav');
  for(const[ch,nom]of SALLE){const s=el(`<section id="s${ch}"><h2>Chapitre ${ch} <small>${nom}</small></h2><div class="grille"></div></section>`),b=el(`<button>${ch}</button>`);b.setAttribute('aria-label','Chapitre '+ch);b.onclick=()=>s.scrollIntoView({behavior:'smooth'});nav.append(b);
    for(const T of TOUS.filter(t=>t.ch==ch)){const c=el(`<button class="jeu_e${vus.has(T.id)?' vu':''}" data-id="${T.id}"><img alt="" loading="lazy"><b>${T.titre}</b><small>${T.sujet}</small>${notes[T.id]?'<em></em>':''}</button>`);if(notes[T.id])c.querySelector('em').textContent=notes[T.id];vignettes.then(V=>{if(V[T.id])c.querySelector('img').src=V[T.id];else c.classList.add('sans')});c.onclick=()=>{ecrire(localStorage,SEP+'_haut',z.scrollTop);z.remove();document.body.classList.remove('salle_ouverte');jouer(T)};s.lastElementChild.append(c)}m.append(s)}
  const cp=z.querySelector('.s_copier');cp.hidden=!Object.keys(notes).length;cp.onclick=async()=>{const t=TOUS.filter(T=>notes[T.id]).map(T=>`Chapitre ${T.ch}, ${T.titre} : ${notes[T.id]}`).join('\n');try{await navigator.clipboard.writeText(t);cp.textContent='Copié'}catch{const a=el('<textarea class="s_texte" readonly></textarea>');a.value=t;z.querySelector('header').after(a);a.focus();a.select()}};
  z.querySelector('.s_jeu').onclick=()=>{z.remove();document.body.classList.remove('salle_ouverte')};document.body.append(z);z.scrollTop=lire(localStorage,SEP+'_haut')||0}
// --- jouer un mini-jeu ---
async function jouer(T){lance=true;const jeu=window.jeu,{J,M,UI}=jeu,S=J.S;let vite=true,rang=0,commence=false,fini=false;const dits=[],aides=[];
  J.garder=()=>{};J.garderPoint=()=>{};vus.add(T.id);ecrire(localStorage,SEP+'_vus',[...vus]);
  const veil=el(`<div id="s_veil"><b>${T.titre}</b><span>On prépare…</span></div>`);document.body.append(veil);barre();
  // le temps passe plus vite : minuteries, horloge ; les dialogues, les questions et les notes sont passés
  const horloge=performance.now.bind(performance);let plus=0,av=horloge();performance.now=()=>{const t=horloge();if(vite)plus+=(t-av)*9;av=t;return t+plus};
  window.setTimeout=(f,ms,...a)=>vrai(f,vite?Math.min(ms||0,12):ms,...a);
  const dire=UI.dire,conf=UI.confirmer,note=UI.note,obj=UI.objectif,marcher=M.marcher;let objectif='';
  UI.dire=function(q,t,...a){if(fini)return new Promise(()=>{});if(vite){dits.push([q,t]);return Promise.resolve()}if(commence&&!T.fin&&typeof T.quand!='number'&&T.quand!=null&&!panneau()){finir();return new Promise(()=>{})}return dire.call(this,q,t,...a)};
  UI.confirmer=function(h,L){if(fini)return new Promise(()=>{});if(!vite)return conf.call(this,h,L);const r=/<ol class="regles">.*?<\/ol>/s.exec(h);if(r)aides.push(['Les règles',r[0]]);return Promise.resolve((L.find(b=>b[2])||L[0])[1])};
  UI.note=function(i,t,x,...a){if(/boussole/i.test(t))return;if(vite){aides.push([t,x||'']);return}return note.call(this,i,t,x,...a)};
  UI.objectif=function(t){objectif=t;return obj.call(this,t)};
  M.marcher=function(a,L,...r){if(!vite)return marcher.call(this,a,L,...r);const p=L[L.length-1];if(p){a.route=null;a.poser(p[0],p[1]);a.px=a.x;a.py=a.y}return Promise.resolve()};
  const panneau=()=>{const o=$('#outil'),r=$('#repartie');return!!(o&&!o.hidden&&o.firstElementChild&&!o.querySelector('.cadeau')||r&&!r.hidden)};
  const debuter=()=>{if(commence)return;commence=true;vite=false;jeu.presse=jeu.sauter=false;document.body.classList.remove('noir');veil.classList.add('part');vrai(()=>veil.remove(),400);window.salle.etat='joue';window.salle.dits=dits.slice(-8);window.salle.aides=aides.slice(-3);
    for(const[t,x]of aides.slice(-2))if(t!='Les règles')note.call(UI,'question',t,x,7000)};
  // les mini-jeux appelés par mini() (chapitres 1 à 8, voyage 3)
  const veut=T.quand==null?0:typeof T.quand=='number'?T.quand:-1;
  jeu.essai=async(f,a,def)=>{if(fini)return new Promise(()=>{});if(commence){finir();return new Promise(()=>{})}const k=rang++;if(k!=veut){if(T.passer=='mini')jeu.sauter=false;return def}debuter();let r;do r=await f(...a);while(T.tant&&!r);await dodo(350);finir();return new Promise(()=>{})};
  const finir=()=>{if(fini)return;fini=true;window.salle.etat='fini';try{jeu.jouer(false)}catch{}J.pilote=null;UI.fermerDialogue();bilan()};
  // les autres : on regarde ce qui se passe, et on fait à la place de l'élève ce qui n'est pas le jeu
  const point=q=>q?.texte&&(typeof T.quand.point=='function'?T.quand.point(q.texte):T.quand.point.test(q.texte));let depuis=0,pris=null,t0=Date.now();
  const tour=setInterval(()=>{if(fini)return clearInterval(tour);if(commence){let f=false;try{f=T.fin?.()}catch{}if(f)finir();return}
    try{T.avant?.()}catch{}const Q=T.quand,L=jeu.points;
    if(Q=='panneau'&&panneau())return debuter();if(Q=='pilote'&&J.pilote&&jeu.libre)return debuter();if(Q=='libre'&&jeu.libre)return debuter();if(Q=='libre0'){if(jeu.libre&&!L.length){if(++depuis>5)return debuter()}else depuis=0}
    if(Q?.objectif&&objectif&&objectif==J.PA.objectifs[Q.objectif])return debuter();if(Q?.point&&jeu.libre&&L.some(point))return debuter();
    if(jeu.libre&&L.length&&L[0]!==pris){const o=L[0];pris=o;const x=o.a?.x??o.x,y=o.a?.y??o.y,h=M.heros;if(o.lieu==M.ici&&h&&!J.pilote){h.poser(x+(o.a?1.1:0),y-(o.a?.4:0));h.px=h.x;h.py=h.y}vrai(()=>{if(!fini)(o.agir?o.agir():o.fait(o))},30)}
    if(Date.now()-t0>45000&&!veil.classList.contains('coince')){veil.classList.add('coince');veil.querySelector('span').textContent='Ce mini-jeu ne démarre pas. Dis-le-moi, et passe au suivant avec le bouton à gauche.';window.salle.etat='coince'}},40);
  // la partie : comme si l'on avait joué jusque-là
  for(const k in S)delete S[k];Object.assign(S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:T.ch,...structuredClone(T.S||{})});jeu.presse=true;jeu.sauter=!!T.passer;window.salle.etat='prepare';
  jeu.lancer(()=>jeu['C'+T.ch].suite(T.etape)).catch(e=>{console.error(e);window.salle.erreur=String(e&&e.stack||e)});
  // --- le bouton à gauche, et le panneau de fin ---
  function boutons(){const i=TOUS.indexOf(T),n=TOUS[i+1],r=el(`<div class="s_rangee"><button class="s_re">Recommencer</button>${n?'<button class="s_suiv">Suivant</button>':''}<button class="s_liste">La liste</button></div>`);r.querySelector('.s_re').onclick=()=>partir(T.id);if(n)r.querySelector('.s_suiv').onclick=()=>partir(n.id);r.querySelector('.s_liste').onclick=()=>partir();return r}
  function remarque(){const a=el('<label class="s_note"><span>Une remarque ?</span><textarea rows="2" placeholder="Ce qui coince, ce qui n\'est pas clair…"></textarea></label>'),x=a.lastElementChild;x.value=notes[T.id]||'';x.oninput=()=>noter(T.id,x.value);x.onkeydown=e=>e.stopPropagation();x.onkeyup=e=>e.stopPropagation();return a}
  function barre(){const b=el('<button id="s_bouton">Essai</button>');b.onclick=()=>{const deja=$('#s_volet');if(deja)return deja.remove();const v=el(`<div id="s_volet"><h2>${T.titre}</h2><p>Chapitre ${T.ch}. ${T.sujet}.</p></div>`);
      const A=window.salle.aides||[],D=window.salle.dits||[];if(A.length||D.length){const d=el('<details><summary>Ce qui est dit juste avant</summary></details>');for(const[q,t]of D){const p=document.createElement('p'),n=UI.nom?.(q.split(':')[0])||UI.noms?.[q.split(':')[0]]||'';p.textContent=(n?n+' : ':'')+t;d.append(p)}for(const[t,x]of A)d.append(el(`<div class="s_aide"><b>${t}</b> ${x}</div>`));v.append(d)}
      v.append(remarque(),boutons());const f=el('<button class="s_fermer">Reprendre le jeu</button>');f.onclick=()=>v.remove();if(!fini)v.append(f);document.body.append(v)};document.body.append(b)}
  function bilan(){$('#s_volet')?.remove();$('#s_bouton')?.remove();const v=el(`<div id="s_volet" class="s_fin"><h2>C'est fini : ${T.titre}</h2></div>`);v.append(remarque(),boutons());document.body.append(v)}}
window.salle={TOUS,etat:'menu',jouer:id=>{$('#salle')?.remove();document.body.classList.remove('salle_ouverte');jouer(TOUS.find(t=>t.id==id))}};
const pret=setInterval(()=>{if(!window.jeu||!document.body.classList.contains('pret'))return;clearInterval(pret);if(lance)return;const T=TOUS.find(t=>t.id==demande);if(T)jouer(T);else menu()},60);
})();
