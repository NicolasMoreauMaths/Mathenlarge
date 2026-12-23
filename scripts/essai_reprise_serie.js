/* Banc d'essai de reprise-serie.js.
   Joue au hasard dans chaque exerciseur, recharge la page, et vérifie que l'écran
   est identique (deux fois de suite).

     node scripts/essai_reprise_serie.js 4eme_ch13_exerciseur1.html [autres pages…]
     G=2 …          autre tirage au hasard        N=20 …        gestes par tour
     MOBILE2=1 …    reprise sur un téléphone      DBG=1 …       montre le 1er écart
   Il faut Playwright. ok = identique ; rien = aucune série commencée ;
   ABANDON = retour au menu ; DIFF = écart (souvent un chrono ou une animation).
   Les écrans différents sont gardés dans le dossier temporaire du système. */
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');
const R=path.dirname(__dirname),TMP=require('os').tmpdir();
const srv=http.createServer((q,s)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
 let b=fs.readFileSync(f);const e=path.extname(f);const ty={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.txt':'text/plain'}[e]||'application/octet-stream';
 if(e==='.html'&&!b.includes('src="reprise-serie.js"'))b=Buffer.from(b.toString().replace(/<head[^>]*>/i,m=>m+'\n<script src="reprise-serie.js"></script>'));
 if(process.env.DBG&&f.endsWith('reprise-serie.js')){let x=b.toString();const H='[...document.querySelectorAll("input")].map(x=>x.id+"="+x.value+(x.disabled?"d":"")).join()+" | "+document.body.innerText.replace(/\\s+/g," ").slice(0,1500)';x=x.replace('data.ev.push([type, h, i]','(data.dbg=data.dbg||[]).push('+H+');data.ev.push([type, h, i]').replace('await rejouerGeste(data.ev[i], i);','if(!window.__bad){const z='+H+';if(data.ev[i][0]!=="input"&&data.dbg&&data.dbg[i]!==z){window.__bad=1;sessionStorage.setItem("bad",i+" "+JSON.stringify(data.ev.slice(Math.max(0,i-3),i+1))+"\\nLIVE "+data.dbg[i]+"\\nREPL "+z)}}await rejouerGeste(data.ev[i], i);');b=Buffer.from(x)}
 s.writeHead(200,{'content-type':ty});s.end(b)});
const N=+process.env.N||16,PAR=+process.env.PAR||6,MOBILE2=!!process.env.MOBILE2;let graine=+process.env.G||1;
const pages=process.argv.slice(2);
function rng(s){return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}}
const photo=p=>p.evaluate(__TXT__=>{document.querySelectorAll('[data-cache]').forEach(x=>x.removeAttribute('data-cache'));[...document.body.querySelectorAll('*')].filter(x=>x instanceof HTMLElement&&!x.getClientRects().length&&!/^(BR|OPTION|SCRIPT|STYLE)$/.test(x.tagName)&&getComputedStyle(x).display!=='contents').forEach(x=>x.setAttribute('data-cache',1));const c=document.body.cloneNode(true);
 const src=[...document.body.querySelectorAll('input,textarea,select')],dst=[...c.querySelectorAll('input,textarea,select')];src.forEach((x,i)=>dst[i].setAttribute('valeur',x.type==='checkbox'||x.type==='radio'?x.checked:x.value));
 const cv=[...document.querySelectorAll('canvas')],dc=[...c.querySelectorAll('canvas')];cv.forEach((x,i)=>{if(!/conf/i.test(x.id+x.className)&&dc[i])dc[i].setAttribute('image',x.width+'x'+x.height)});
 c.querySelectorAll('[data-cache],script,style,.mel-save-ui,.mel-fx,[id^=mel-],#themeBtn,#confetti,.confetti,.conf').forEach(x=>x.remove());
 c.querySelectorAll('*').forEach(x=>{const L=[...x.attributes].map(a=>[a.name,a.value]).filter(a=>!(/^(style|class)$/.test(a[0])&&!a[1])).sort((a,b)=>a[0]<b[0]?-1:1);[...x.attributes].forEach(a=>x.removeAttribute(a.name));L.forEach(a=>{try{x.setAttribute(a[0],a[1])}catch(e){}})});
 const g=[...document.querySelectorAll('section,main>div')].filter(x=>x.getClientRects().length).map(x=>x.id).join();
 document.querySelectorAll('[data-cache]').forEach(x=>x.removeAttribute('data-cache'));
 if(__TXT__){const T=document.body.cloneNode(true);T.querySelectorAll('script,style,.mel-save-ui,.mel-fx,[id^=mel-],[class*=mel-suite],#themeBtn,#confetti,.confetti,.conf').forEach(x=>x.remove());return 'ECRANS '+g+'\n'+src.map(x=>x.id+'='+(x.type==='checkbox'||x.type==='radio'?x.checked:x.value)).join('\n')+'\n'+T.textContent.replace(/\b\d+:\d\d(\.\d)?\b/g,'CHRONO').replace(/\s+/g,' ').replace(/(.{80})/g,'$1\n')}
 return 'ECRANS '+g+'\n'+c.innerHTML.replace(/ style="[^"]*"/g,m=>m.replace(/-?\d+\.\d+/g,x=>(+x).toFixed(0))).replace(/<!--.*?-->/gs,'').replace(/(mel-suite[^>]*?) style="[^"]*"/g,'$1').replace(/data-id="bm[\w.]+"/g,'').replace(/rotate\([\d.]+deg\)/g,'').replace(/\s+/g,' ').replace(/> </g,'><').replace(/\b\d+:\d\d(\.\d)?\b/g,'CHRONO').replace(/></g,'>\n<').trim()},MOBILE2);
const ETAT=p=>p.evaluate(()=>({...__melSerie}));
async function jouer(p,n,r,jrn){
 for(let k=0;k<n;k++){const go=p.locator('#startBtn:enabled:visible, #goGame:enabled:visible').first();if(k>1&&await go.count()&&await go.isVisible()&&r()<.8){await go.click({timeout:1500}).catch(()=>{});jrn.push('START');await p.waitForTimeout(500);continue}

  const c=await p.evaluate(()=>{const vus=[];const add=(x,g)=>{const b=x.getBoundingClientRect();if(b.width<4||b.height<4)return;x.scrollIntoView({block:'center',behavior:'instant'});const q=x.getBoundingClientRect(),X=q.left+q.width/2,Y=q.top+q.height/2;const h=document.elementFromPoint(X,Y);if(!h||!(x.contains(h)||h.contains(x)))return;vus.push([g,X,Y,(x.id||x.className||x.tagName)+':'+(x.textContent||'').trim().slice(0,18),scrollY])};
   const NON=/theme|back|quit|menu|home|accueil|mel-|other|close|help|cours|aide/i;const menu=['home','S_home','sHome','scrHome','S_menu','sMenu','menu'].map(i=>document.getElementById(i)).find(m=>m&&m.tagName!=='BUTTON'&&m.getClientRects().length);
   const racine=menu||document.body;
   racine.querySelectorAll('button:not(:disabled),[role=button],[data-m],[data-mode],input:not(:disabled):not([type=hidden]),textarea,select,svg [tabindex],svg .hit,[data-id]:not(input),[onclick],.lane,.lvl,.zone,svg .handle,svg circle,.chip,.card-d,.tile,[draggable=true],.piece,canvas,svg').forEach(x=>{const s=(x.id||'')+' '+(x.getAttribute('class')||'')+' '+(x.getAttribute('aria-label')||'');if(x.closest('.mel-save-ui,a[href]'))return;if(!menu&&NON.test(s)||/themeBtn|help|carnet|guide|codeBtn|cours|aide|memo|recall|rappel/i.test(s))return;const st=getComputedStyle(x);const t=x.tagName;
     if(t==='INPUT'&&!/checkbox|radio|range|button/.test(x.type)||t==='TEXTAREA')add(x,'champ');else if(t==='SELECT')return;else if(/^(svg|CANVAS)$/.test(t)){if(x.getBoundingClientRect().width>120&&st.touchAction!=='auto')add(x,'tire')}else if(t==='circle'||/grab|move/.test(st.cursor)||st.touchAction==='none')add(x,'tire');else add(x,'clic')});
   return {menu:!!menu,vus}});
  if(!c.vus.length)break;
  let L=c.vus; const tire=L.filter(x=>x[0]==='tire'),ch=L.filter(x=>x[0]==='champ');
  let x; const u=r(); if(ch.length&&u<.35)x=ch[Math.floor(r()*ch.length)];else if(tire.length&&u<.6)x=tire[Math.floor(r()*tire.length)];else x=L[Math.floor(r()*L.length)];
  await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),x[4]);
  jrn.push(x[0]+' '+x[3]);
  if(x[0]==='tire'&&r()<.75){const o=r()<.7&&L.length>1?L[Math.floor(r()*L.length)]:null;const tx=o?o[1]:x[1]+(r()-.5)*160,ty=o?o[2]+x[4]*0:x[2]+(r()-.5)*160;
   await p.mouse.move(x[1],x[2]);await p.mouse.down();for(let i=1;i<=5;i++){await p.mouse.move(x[1]+(tx-x[1])*i/5,x[2]+(ty-x[2])*i/5);await p.waitForTimeout(25)}await p.mouse.up()}
  else{await p.mouse.click(x[1],x[2],{delay:30});if(x[0]==='champ'){await p.waitForTimeout(40);await p.keyboard.type(String(1+Math.floor(r()*20)),{delay:25});if(r()<.6)await p.keyboard.press('Enter')}}
  await p.waitForTimeout(150+Math.floor(r()*250));
 }}
const attendre=async p=>{try{await p.waitForFunction(()=>window.__melSerie&&/ok|abandon|pret|modifiee/.test(__melSerie.phase),null,{timeout:16000})}catch(e){}};
function diff(a,b){a=a.split('\n');b=b.split('\n');const o=[];for(let i=0;i<Math.max(a.length,b.length)&&o.length<3;i++)if(a[i]!==b[i])o.push('   - '+(a[i]||'').slice(0,170)+'\n   + '+(b[i]||'').slice(0,170));return o.join('\n')}
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://localhost:'+srv.address().port+'/';
 const b=await chromium.launch();const q=[...pages],res={};
 await Promise.all(Array.from({length:PAR},async()=>{for(let f;f=q.shift();){const jrn=[],err=[];let verdict='?',det='';
  try{const c=await b.newContext({viewport:{width:1000,height:800},reducedMotion:process.env.RM?'reduce':'no-preference'});await c.route(u=>!u.href.startsWith(B),r=>r.abort());
   const p=await c.newPage();p.on('pageerror',e=>err.push(e.message.slice(0,100)));const r=rng(graine*7919+f.length*31+[...f].reduce((a,x)=>a+x.charCodeAt(0),0));
   await p.goto(B+f);await attendre(p);await p.waitForTimeout(200);
   const v=[];
   for(let tour=0;tour<2;tour++){await jouer(p,N,r,jrn);await p.waitForTimeout(3000);
    const av=await photo(p);await p.evaluate(()=>dispatchEvent(new Event('pagehide')));
    const cle=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('mel-serie:'));if(!k)return null;const o=JSON.parse(localStorage[k]);return{n:o.ev.length,t:localStorage[k].length,dur:o.dur}});
    if(!cle){v.push('rien');det+=' ['+av.split('\n')[0]+']';continue}
    let q2=p; const t=Date.now();
    if(MOBILE2){const st=await p.evaluate(()=>({...localStorage}));const c2=await b.newContext({viewport:{width:390,height:844}});await c2.route(u=>!u.href.startsWith(B),r=>r.abort());q2=await c2.newPage();await q2.goto(B+'robots.txt');await q2.evaluate(s=>{for(const k in s)localStorage[k]=s[k]},st)}
    if(MOBILE2)await q2.goto(B+f);else await p.reload();await attendre(q2);
    const e=await ETAT(q2);const ab=await q2.evaluate(()=>{const x=sessionStorage.getItem('mel-serie-abandon');sessionStorage.removeItem('mel-serie-abandon');return x});
    if(ab){if(process.env.DBG)det+='\nBAD '+await q2.evaluate(()=>sessionStorage.getItem('bad'))+'\n';v.push('ABANDON');det+=' '+ab;break}
    if(process.env.DBG){const z=await q2.evaluate(()=>sessionStorage.getItem('bad'));if(z)det+='\nBAD '+z;}await q2.waitForTimeout(300);const ap=await photo(q2);
    if(av===ap){v.push('ok('+cle.n+'g '+(cle.t/1000|0)+'k '+(Date.now()-t)+'ms)')}else{v.push('DIFF');det+='\n'+diff(av,ap);fs.writeFileSync(TMP+'/d_'+f+'.a',av);fs.writeFileSync(TMP+'/d_'+f+'.b',ap);break}
    if(MOBILE2)break;}
   verdict=v.join(' ');await c.close();
  }catch(e){verdict='ERREUR';det=e.message.slice(0,200)}
  console.log(f.replace('.html','').padEnd(24),verdict,det,err.length?' ERR:'+[...new Set(err)].slice(0,2):'',process.env.J?'\n   '+jrn.join(' | '):'');}}));
 await b.close();srv.close()})();
