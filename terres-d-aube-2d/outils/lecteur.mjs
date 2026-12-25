// Lit toute l'histoire au hasard, des dizaines de fois, sans image : trouve les blocages et les répliques que personne ne verra jamais.
// Usage : node outils/lecteur.mjs [parties]
import fs from 'fs';import {Compiler} from 'inkjs/full';
const d=new URL('../contenu/',import.meta.url).pathname,L=fs.readFileSync(d+'histoire.ink','utf8').split('\n'),P=JSON.parse(fs.readFileSync(d+'partie.json','utf8')),N=+process.argv[2]||40;
const texte=l=>{const t=l.trim();if(!t||/^(\/\/|=|~|VAR|->|INCLUDE|#|\}|>>>)/.test(t))return false;const o=(t.match(/\{/g)||[]).length,f=(t.match(/\}/g)||[]).length;return o==f&&/\p{L}/u.test(t)&&!/^\{.*\}$/.test(t)&&!/^-.*:\s*$/.test(t)};
const src=L.map((l,i)=>texte(l)&&!/->/.test(l)?l+` #${i+1}`:l).join('\n');
const S=new Compiler(src,{errorHandler:(m)=>console.log(m)}).Compile(),vu=new Map(),noeuds=new Map(),bloc=[],ordres=new Set(),dits=new Map();
const vrai=(si,v)=>!si||si.some(c=>Object.entries(c).every(([k,x])=>{const y=v.$(k);return Array.isArray(x)?y>=x[0]&&y<=x[1]:y===x}));
const silence=new Set();let graine=1;const h=()=>(graine=(graine*1103515245+12345)%2147483648)/2147483648,un=a=>a[h()*a.length|0];
const K=new Set(L.map(l=>l.match(/^==+\s*(\w+)/)?.[1]));for(let p=0;p<N;p++){graine=p*7919+17;S.ResetState();const v=S.variablesState,fille=p%2==0,chance=[.95,.8,.6,.4][p%4];let zone=P.depart.zone,faits=new Map(),dernier=0,pas=0;v.$('fille',fille);
  const jouer=n=>{noeuds.set(n,(noeuds.get(n)||0)+1);const e0=v.$('etape');S.ChoosePathString(n);let g=0;while(S.canContinue){if(++g>900){console.log('BOUCLE',n,e0);break}const l=S.Continue().trim();for(const t of S.currentTags||[])vu.set(+t,(vu.get(+t)||0)+1);if(!l)continue;
      if(l.startsWith('>>>')){const[o,...a]=l.slice(3).trim().split(/\s+/);ordres.add(o+' '+(a[0]||''));
        if(['defi','combat','acheter'].includes(o))v.$('victoire',h()<chance);
        if(o=='proposer'||o=='proposer_revanche'){v.$('accepte',h()<Math.max(.6,chance));if(o=='proposer'&&!P.questions[a[0]])console.log('QUESTION ABSENTE',a[0])}
        if(o=='plan'&&a[0]!='jeu'&&!P.zones[zone].plans?.[a[0]])console.log('PLAN ABSENT',zone,n,a[0]);
        if((o=='donner'||o=='completer')&&!P.objets[a[0]])console.log('OBJET ABSENT',a[0]);
        if(o=='fin'&&!P.fins[a[0]])console.log('FIN ABSENTE',a[0]);
        if(o=='choisir_familier'){v.$('starter','Diablotin');v.$('adversaire','Manchot')}
        if(o=='voyager')zone=a[0];if(o=='rejoindre')v.$('captures',v.$('captures')+1)}
      else{const k=n+'|'+l;dits.set(k,(dits.get(k)||0)+1);if(/\{|\}|undefined|  | ,|\( /.test(l))console.log('TEXTE ?',n,l);if(new RegExp('^'+(fille?'':'')+'$').test(l))0}}
    if(v.$('etape')<e0)console.log('RECUL',n,e0,'→',v.$('etape'));if(v.$('etape')!=e0)dernier=pas};
  jouer('intro');
  for(pas=1;pas<9000;pas++){const Z=P.zones[zone],e=v.$('etape');if(e>=61&&pas-dernier>700)break;if(pas-dernier>2500){bloc.push([p,zone,e]);break}
    if(h()<.02)v.$('sauvages',v.$('sauvages')+1),v.$('captures',v.$('captures')+(h()<.4)),v.$('coffrets',Math.min(15,(v.$('coffrets')||0)+(h()<.4)));
    const D=(Z.declencheurs||[]).filter(x=>vrai(x.si,v)).map(x=>['n',x.noeud]),G=(Z.habitants||[]).filter(x=>vrai(x.si,v)).filter(x=>K.has(x.noeud||x.id)||!silence.has(x.id)&&silence.add(x.id)&&console.log("MUET",zone,x.id)).map(x=>['n',x.noeud||x.id]),W=(Z.passages||[]).filter(x=>vrai(x.si,v)).map(x=>['z',x.vers]);if(Z.dalles&&vrai(Z.dalles.si,v))G.push(['d',Z.dalles.noeud]);
    const T=[...D,...G,...W].map(a=>{const k=zone+a+e;return[a,(faits.get(k)||0)*(a[0]=='z'?1.5:1)+h()*1.2,k]}).sort((a,b)=>a[1]-b[1]);if(!T.length){bloc.push([p,zone,e,'vide']);break}
    const[a,,k]=T[0];faits.set(k,(faits.get(k)||0)+1);if(a[0]=='z')zone=a[1];else{if(a[0]=='d'){const q=h()<.6?un([[5,2],[2,4],[5,4]]):[h()*9|0,h()*9|0];v.$('dalle_x',q[0]);v.$('dalle_y',q[1])}jouer(a[1])}}}
for(const n of['herbes','epuise'])try{for(let i=0;i<40;i++){S.ResetState();S.variablesState.$('etape',i*1.5|0);S.ChoosePathString(n);while(S.canContinue){S.Continue();for(const t of S.currentTags||[])vu.set(+t,1)}}}catch(e){console.log(e.message)}
console.log('blocages',JSON.stringify(bloc));
const jamais=[];let nd='';L.forEach((l,i)=>{const m=l.match(/^==+\s*(\w+)/);if(m)nd=m[1];if(texte(l)&&!/->/.test(l)&&!vu.has(i+1))jamais.push(`${i+1} [${nd}] ${l.trim()}`)});
console.log('jamais dites :',jamais.length);console.log(jamais.join('\n'));
