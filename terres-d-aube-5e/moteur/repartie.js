// Le duel de répartie, en gros plan : les deux visages face à face, le décor flou derrière. Celui qui a le dessus avance et grandit, l'autre recule vers le bord.
// Au-dessus, une seule jauge partagée en deux couleurs, qu'ils se disputent. Elle va de −but (tout à l'adversaire) à +but (tout à Céleste). D.adversaire : { nom, visage } ; sans lui, c'est Théodule.
import {$,el,UI,attendre,hasard,melanger,typo,ico} from './interface.js';import {Sons} from './sons.js';import {Reglages} from './reglages.js';import {Ecran} from './ecran.js';
const remplir=(t,v)=>typo(t.replace(/\{(\w+)(:M)?\}/g,(m,k,M)=>{const x=String(v[k]??m);return M?x[0].toUpperCase()+x.slice(1):x}));
export async function duel(monde,D,{celeste,garde,sommeil}){
  const R=D.reglages,A=D.adversaire||{nom:'Théodule',visage:'garde'},V=p=>A.visage+'_'+p,[ox,oy]=R.ou,B=R.but,z=$('#repartie');let p=0,serie=0,piques=0,manches=0,passees=0;
  // --- l'habillage ---
  z.innerHTML=`<img class="grand moi" alt=""><img class="grand eux" alt=""><div class="bulle papier"><div class="nom">${A.nom}</div><p></p></div><div class="consigne"></div><div class="repliques"></div><div class="duo"><b class="n_moi">Céleste</b><div class="jauge"><i class="j_moi"></i><i class="j_eux"></i><span class="poing">${ico('chat-circle-text')}</span></div><b class="n_eux">${A.nom}</b></div><div class="souffle" hidden><i></i></div><button class="rond aide" aria-label="Un indice">${ico('question')}</button>`;
  const q=s=>z.querySelector(s),bulle=q('.bulle p'),nomB=q('.bulle .nom'),cons=q('.consigne'),reps=q('.repliques'),souffle=q('.souffle'),moi=q('.moi'),eux=q('.eux');
  const pose=(im,f)=>{f=`portraits/${f}.webp`;if(im.dataset.v!=f){im.dataset.v=f;im.src=f;im.classList.remove('saut');void im.offsetWidth;im.classList.add('saut')}};
  const parle=async(qui,t,ms)=>{q('.bulle').classList.toggle('a_moi',qui=='moi');nomB.textContent=qui=='moi'?'Céleste':A.nom;z.classList.toggle('moi_parle',qui=='moi');bulle.textContent='';const l=Reglages.lettre*.8;t=typo(t);let i=0,saute=false;const s=()=>saute=true;z.addEventListener('pointerdown',s,{once:true});while(i<t.length&&l&&!saute){i+=1;bulle.textContent=t.slice(0,i);await attendre(l)}bulle.textContent=t;z.removeEventListener('pointerdown',s);
    if(ms!==0)await Promise.race([attendre(ms||500+t.length*24),new Promise(r=>setTimeout(()=>z.addEventListener('pointerdown',r,{once:true}),120))])};
  const cadre=()=>monde.cadrer({x:ox,y:oy+R.vise,m:Ecran.telephone?6.4:8});
  // --- prendre le dessus, ou le perdre ---
  const montrer=()=>{z.style.setProperty('--p',(p/B).toFixed(3))};
  const bouger=async n=>{p=Math.max(-B,Math.min(B,p+n));if(n){Sons.bruit(n>0?'niveau':'rate',n>0?.4:.35);const[g,q_]=n>0?[moi,eux]:[eux,moi];z.classList.remove('gagne','perd');void z.offsetWidth;z.classList.add(n>0?'gagne':'perd');g.classList.remove('pousse');q_.classList.remove('recule');void g.offsetWidth;g.classList.add('pousse');q_.classList.add('recule')}montrer();await attendre(620);z.classList.remove('gagne','perd');moi.classList.remove('pousse','recule');eux.classList.remove('pousse','recule')};
  // --- le temps de répondre --- Rend {attendre une réponse, ou null si le temps est écoulé}
  const chrono=(promesse)=>{const s=manches<(R.sans_chrono??2)?0:Reglages.chrono;if(!s){souffle.hidden=true;return promesse}souffle.hidden=false;const i=souffle.firstElementChild;i.style.transition='none';i.style.transform='scaleX(1)';void i.offsetWidth;i.style.transition=`transform ${s}s linear`;i.style.transform='scaleX(0)';let t;return Promise.race([promesse,new Promise(r=>t=setTimeout(()=>r(null),s*1000))]).then(v=>{clearTimeout(t);souffle.hidden=true;return v})};
  let indice='';q('.aide').onclick=async()=>{if(!indice)return;Sons.bruit('page',.4);cons.innerHTML=`<b>Indice :</b> ${indice}`;cons.classList.add('aidee')};
  const consigne=t=>{cons.classList.remove('aidee');cons.innerHTML=t;cons.style.animation='none';void cons.offsetWidth;cons.style.animation=''};
  // Des boutons dans la phrase ; rend le numéro touché.
  const phrase=(dit,v)=>new Promise(r=>{nomB.textContent=A.nom;q('.bulle').classList.remove('a_moi');z.classList.remove('moi_parle');bulle.innerHTML='';let bon=-1,n=0;for(const m of dit.split(/(\[[^\]]+\][.,!?]?)/)){if(!m)continue;const x=/^\[(\*?)([^\]]+)\]([.,!?]?)$/.exec(m);if(!x){bulle.append(remplir(m,v));continue}if(x[1])bon=n;const k=n++,b=el(`<button class="bout">${remplir(x[2],v)}</button>`);b.onclick=()=>{bulle.querySelectorAll('.bout').forEach(c=>c.disabled=true);b.classList.add('pris');Sons.bruit('clic',.4);r({juste:k==bon,b})};bulle.append(b,x[3])}});
  const choisir=L=>new Promise(r=>{reps.innerHTML='';melanger(L).forEach((c,i)=>{const b=el(`<button class="simple replique" style="--i:${i}">${c.t}</button>`);b.onclick=()=>{reps.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x!==b)x.classList.add('efface')});Sons.bruit('clic',.4);setTimeout(()=>{reps.innerHTML='';r(c)},140)};reps.append(b)});reps.classList.add('neuf');setTimeout(()=>reps.classList.remove('neuf'),350)});
  // --- une phrase du garde ---
  const vues={},ordre=[D.phrases.filter(f=>f.premiere),melanger(D.phrases.filter(f=>!f.premiere))].flat();
  const suivante=()=>{if(!ordre.length)ordre.push(...melanger(D.phrases.filter(f=>f.variantes.length>1)));const f=ordre.shift(),k=vues[f.id]=(vues[f.id]??Math.floor(Math.random()*f.variantes.length)-1)+1;return[f,f.variantes[k%f.variantes.length]]};
  const plusTard=f=>{const i=Math.min(ordre.length,2+Math.floor(Math.random()*2));ordre.splice(i,0,f)}; // une phrase ratée revient, avec d'autres nombres
  const manche=async()=>{const[f,v]=suivante();pose(eux,V('calme'));pose(moi,'celeste_calme');indice=remplir(f.indice,v);reps.innerHTML='';z.classList.add('attente');
    const att=phrase(f.dit,v);consigne(`${ico('hand-pointing')} Touche le morceau qui est faux.`);const c=await chrono(att);manches++;z.classList.remove('attente');
    if(!c){serie=0;consigne('');await parle('eux',hasard(D.silence));await bouger(-1);return plusTard(f)}
    if(!c.juste){serie=0;c.b.classList.add('non');Sons.bruit('rate',.5);await attendre(320);consigne('');pose(eux,V('fier'));await parle('eux',remplir(f.rate_mot,v));await bouger(-1);return plusTard(f)}
    c.b.classList.add('oui');Sons.bruit('eclat',.5);pose(moi,'celeste_fiere');consigne(`${ico('chat-circle-text')} Qu'est-ce que tu réponds ?`);
    const L=Object.entries(f.repliques).map(([g,[t,ret,ex]])=>({g,t:remplir(t,v),ret:ret&&remplir(ret,v),ex:ex&&remplir(ex,v)}));const r=await chrono(choisir(L));consigne('');reps.innerHTML='';
    if(!r){serie=0;await parle('eux',hasard(D.silence));await bouger(-1);return plusTard(f)}
    await parle('moi',r.t,420);
    if(r.g=='juste'){serie++;const e=serie>=R.elan?2:1;pose(eux,V('surpris'));Sons.bruit('juste',.6);if(e==2)consigne(D.elan);await Promise.all([parle('eux',remplir(f.bravo,v)),bouger(e)]);if(e==2)serie=0}
    else if(r.g=='mechant'){piques++;serie=0;pose(eux,V('touche'));consigne('Il recule, mais il s\'en souviendra.');await Promise.all([parle('eux',hasard(D.pique)),bouger(2)])}
    else{serie=0;pose(eux,V('fier'));pose(moi,'celeste_touchee');await Promise.all([parle('eux',r.ret,r.ex?900:0),bouger(r.g=='faux'?-2:-1)]);if(r.ex){consigne(`<b>À retenir :</b> ${r.ex}`);await new Promise(o=>{const b=el('<button class="gros">Compris</button>');b.onclick=()=>{Sons.bruit('clic',.4);reps.innerHTML='';o()};reps.innerHTML='';reps.append(b)})}else await attendre(500);plusTard(f)}};
  // --- la botte : deux phrases qui se contredisent, puis la fraction du temps sans garde ---
  let som=sommeil;const botte=async()=>{const b=D.botte;consigne('');reps.innerHTML='';pose(moi,'celeste_fiere');pose(eux,V('surpris'));await parle('moi',b.debut||'Bon. Récapitulons tout ce que tu as dit, Théodule.');q('.bulle').hidden=true;indice='Cherche deux phrases qui parlent de la même chose.';consigne(b.consigne);
    const ok=await new Promise(r=>{reps.innerHTML='';reps.classList.add('liste');z.classList.add('bilan');const S=[],compte=()=>{const n=cons.querySelector('b.compte')||cons.appendChild(el('<b class="compte"></b>'));n.textContent=`${S.length} / 2`};compte();melanger(b.propos).forEach((c,i)=>{const e=el(`<button class="simple replique" style="--i:${i}"><i class="coche"></i>« ${remplir(c.t,{h:som[0]})} »</button>`);e.onclick=()=>{Sons.bruit('clic',.4);const k=S.findIndex(s=>s.e===e);if(k>=0){S.splice(k,1);e.classList.remove('pris');compte();return}S.push({e,c});e.classList.add('pris');compte();if(S.length==2){reps.querySelectorAll('button').forEach(x=>{x.disabled=true;if(!x.classList.contains('pris'))x.classList.add('efface')});setTimeout(()=>r(S.every(s=>s.c.p)),700)}};reps.append(e)})});
    reps.classList.remove('liste');z.classList.remove('bilan');reps.innerHTML='';q('.bulle').hidden=false;consigne('');
    if(!ok){pose(eux,V('fier'));Sons.bruit('rate',.5);await parle('eux',b.rate);await bouger(-2);return false}
    Sons.bruit('eclat',.5);await parle('moi',`${remplir(b.propos[0].t,{})} Et : ${remplir(b.propos[1].t,{h:som[0]}).toLowerCase().replace(/^j/,'j')}`);
    indice=remplir(b.indice_fraction,{h:som[0]});consigne(`${ico('chat-circle-text')} Complète la phrase de Céleste.`);nomB.textContent='Céleste';q('.bulle').classList.add('a_moi');z.classList.add('moi_parle');bulle.textContent=remplir(b.question,{h:som[0]});
    const r=await choisir(b.choix.map(t=>({t:t+b.suite,x:t})));consigne('');if(r.x!=som[1]){const n=R.sommeil[(R.sommeil.findIndex(s=>s[0]==som[0])+1)%R.sommeil.length];pose(eux,V('fier'));Sons.bruit('rate',.5);await parle('eux',remplir(b.rate_fraction,{h:som[0],x:r.x,h2:n[0]}));som=n;await bouger(-2);return false}
    Sons.bruit('juste',.6);pose(eux,V('touche'));await parle('eux',remplir(b.fin,{F:som[1][0].toUpperCase()+som[1].slice(1)}));return true};
  // --- déroulement ---
  z.hidden=false;document.body.classList.add('duel');cadre();const re=()=>cadre();addEventListener('resize',re);pose(moi,'celeste_calme');pose(eux,V('calme'));q('.bulle').hidden=true;montrer();celeste.visible=garde.visible=false;z.classList.add('entre');await attendre(1100);z.classList.remove('entre');q('.bulle').hidden=false;
  for(;;){if(p>=B){if(!D.botte||await botte())break;continue}
    if(p<=-B){pose(eux,V('fier'));await parle('eux',D.perdu[0]);z.hidden=true;await UI.dire('celeste:'+(D.perdu_pose||'calme'),D.perdu[1]);UI.fermerDialogue();z.hidden=false;p=0;serie=0;await bouger(0);passees++;continue}
    await manche()}
  removeEventListener('resize',re);z.hidden=true;z.innerHTML='';document.body.classList.remove('duel');celeste.visible=garde.visible=true;celeste.poser(ox-.75,oy);garde.poser(ox+.75,oy);celeste.vers(9,oy);garde.vers(-9,oy);return{piques,sommeil:som,passees};
}
