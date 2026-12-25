// tous les fichiers que le jeu demande vraiment, en jouant le titre puis le duel ou les archives : sert à ne rien oublier à l'envoi
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const S=new Set();
for(const tel of[0,1]){const c=await b.newContext({viewport:tel?{width:667,height:375}:{width:1366,height:768},isMobile:!!tel,hasTouch:!!tel});const p=await c.newPage();p.on('request',r=>S.add(new URL(r.url()).pathname.slice(1)));await p.goto('http://localhost:8765/index.html');await p.waitForSelector('body.pret');await p.waitForTimeout(1500);await c.close()}
await b.close();console.log([...S].sort().join('\n'))
