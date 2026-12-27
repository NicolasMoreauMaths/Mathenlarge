// joue une partie de l'essai et prend des photos : node t5.mjs <pc|tel|grand> <etape>
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
const [,,ecran='pc',etape='titre']=process.argv,S='/atelier/rendu/'+(process.env.V||'v5')+'/',T={pc:[1366,768],grand:[1920,1080],tel:[667,375]}[ecran];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const c=await b.newContext({viewport:{width:T[0],height:T[1]},hasTouch:ecran=='tel',isMobile:ecran=='tel',...(process.env.VIDEO?{recordVideo:{dir:process.env.VIDEO,size:{width:T[0],height:T[1]}}}:{})});/* VIDEO=dossier : la partie est filmée */const p=await c.newPage();p.setDefaultTimeout(9000);
const err=[];p.on('pageerror',e=>err.push('PAGE '+e.stack?.slice(0,400)));p.on('console',m=>{if(m.type()=='error'&&!(process.env.SANSP&&/404/.test(m.text())))err.push('CONSOLE '+m.text().slice(0,300))});p.on('response',r=>{if(r.status()>=400&&!(process.env.SANSP&&/portraits/.test(r.url())))err.push(r.status()+' '+r.url())});
let n=0;const photo=async t=>{await p.screenshot({path:`${S}${ecran}_${etape}_${String(n++).padStart(2,'0')}_${t}.jpg`,type:'jpeg',quality:80});};const dodo=ms=>p.waitForTimeout(ms);
// DISQUE=dossier : pas besoin de serveur, les fichiers du dossier sont servis tels quels sous http://jeu.local (BASE=http://jeu.local/terres-d-aube-5e pour jouer depuis le dépôt)
if(process.env.DISQUE){const fs=createRequire('/')('fs');await c.route('http://jeu.local/**',r=>{const f=process.env.DISQUE+decodeURIComponent(new URL(r.request().url()).pathname);return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.fulfill({status:404,body:''})})}
await p.goto((process.env.BASE||(process.env.DISQUE?'http://jeu.local':'http://localhost:8765'))+'/index.html');await p.waitForSelector('body.pret',{timeout:60000}).catch(()=>err.push('jamais prêt'));
const fini=async()=>{console.log(ecran,etape,n+' photos',err.length?err.slice(0,6).join('\n'):'sans erreur');await c.close();await b.close();process.exit()};setTimeout(async()=>{await photo('fin').catch(()=>{});console.log('TEMPS ÉCOULÉ');await fini()},+(process.env.COUPE||95)*1000);
const passer=async(max=40)=>{for(let i=0;i<max;i++){if(await p.evaluate(()=>document.querySelector('#dialogue').hidden))return i;await p.evaluate(()=>window.jeu?.UI?.suite?.());await dodo(40)}};
export const o={p,photo,dodo,passer,err,ecran,etape};
if(err.length)await fini();
await (await import('./e5_'+etape+'.mjs')).default(o);await fini();
