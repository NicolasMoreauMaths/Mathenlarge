/* planche.js : fabrique la planche d'images d'un thème (theme-5e/<nom>/planche.webp) et recopie ses coordonnées dans theme.js.
   node planche.js <nom>        lit <nom>.json, dans ce dossier.
   Dossier de travail : un serveur sur le port 8125 dont la racine contient « site » (le dépôt) et « kits » (les kits Kenney dézippés).
   <nom>.json : { "px": pixels par unité 3D, "images": { "canard": "shooting-gallery/…/duck.png",                      une image
                                                          "canard2": ["chemin.png", 120],                               … mise à 120 px de haut
                                                          "arbre": {"glb":"nature-kit/…/tree.glb","yaw":30,"pitch":10,"px":200,"parts":["nom"]} } }   un objet 3D vu de face (orthographique)
   Les kits : opengameart.org/content/<dossier> (CC0). */
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const nom = process.argv[2], D = JSON.parse(fs.readFileSync(path.join(__dirname, nom + '.json'), 'utf8')), U = 'http://localhost:8125/';
const dest = path.join(__dirname, '..', nom);
const PAGE = `<script type="importmap">{"imports":{"three":"${U}site/la-ronde/lib/three.module.min.js"}}</script><script type="module">
import * as T from 'three'; import {GLTFLoader} from '${U}site/guide-robot/lib/GLTFLoader.js';
const R = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}); R.outputColorSpace=T.SRGBColorSpace; R.toneMapping=T.NoToneMapping;
R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap;
const L = new GLTFLoader();
window.rendu = async (o, px0) => {
  const g = await L.loadAsync('${U}kits/'+o.glb.split('/').map(encodeURIComponent).join('/')), s = new T.Scene(), m = g.scene;
  if (o.parts) m.traverse(x => { if (x.isMesh) x.visible = o.parts.some(n => { let y = x; while (y) { if (y.name === n) return true; y = y.parent; } return false; }); });
  m.traverse(x => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; const c = x.material; if (c.map) c.map.anisotropy = 8; c.metalness = 0; c.roughness = .9; } });
  if (o.teinte) m.traverse(x => { if (x.isMesh && (!o.teinte.mat || x.material.name === o.teinte.mat)) { x.material = x.material.clone(); x.material.color.set(o.teinte.c || o.teinte); } });
  m.rotation.set((o.rx||0)*Math.PI/180, (o.yaw||0)*Math.PI/180, (o.rz||0)*Math.PI/180); s.add(m); m.updateMatrixWorld(true);
  const b = new T.Box3(); m.traverse(x => { if (x.isMesh && x.visible) b.expandByObject(x); }); const c = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length()/2 || 1;
  s.add(new T.HemisphereLight(0xffffff, 0xb9c4dd, 2.1)); const d = new T.DirectionalLight(0xfff4e2, 2.2); d.position.copy(c).add(new T.Vector3(-.7,1.3,1.1).multiplyScalar(r*3)); d.target.position.copy(c); d.castShadow = true;
  Object.assign(d.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.01,far:r*9}); d.shadow.mapSize.set(2048,2048); d.shadow.bias=-.0005; d.shadow.normalBias=r*.01; s.add(d, d.target);
  const p = (o.pitch||0)*Math.PI/180, k = new T.OrthographicCamera(-r,r,r,-r,.01,r*8); k.position.copy(c).add(new T.Vector3(0,Math.sin(p),Math.cos(p)).multiplyScalar(r*4)); if (Math.abs(p) > 1.56) k.up.set(0,0,-1); k.lookAt(c);
  const px = o.h ? 0 : (o.px || px0 || 100), z = px ? Math.ceil(2*r*px) : 1200; R.setPixelRatio(1); R.setSize(z*2,z*2); R.render(s,k);   // deux fois trop grand, puis réduit : bords propres
  const a = document.createElement('canvas'); a.width = a.height = z; const x = a.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(R.domElement,0,0,z,z); return rogne(a, o.h);
};
window.image = async (u, h) => { const i = new Image(); i.src = '${U}kits/'+u.split('/').map(encodeURIComponent).join('/'); await i.decode(); const a = document.createElement('canvas'); a.width=i.width; a.height=i.height; a.getContext('2d').drawImage(i,0,0); return h === undefined ? a.toDataURL() : rogne(a, h); };
function rogne(a, h) {
  const w = a.width, x = a.getContext('2d'), d = x.getImageData(0,0,w,a.height).data; let x0=w,x1=0,y0=a.height,y1=0;
  for (let j=0;j<a.height;j++) for (let i=0;i<w;i++) if (d[(j*w+i)*4+3]>8) { if(i<x0)x0=i; if(i>x1)x1=i; if(j<y0)y0=j; if(j>y1)y1=j; }
  const W=x1-x0+1,H=y1-y0+1,e=h?h/H:1,o=document.createElement('canvas'); o.width=Math.max(1,Math.round(W*e)); o.height=Math.max(1,Math.round(H*e)); const q=o.getContext('2d'); q.imageSmoothingQuality='high'; q.drawImage(a,x0,y0,W,H,0,0,o.width,o.height); return o.toDataURL();
}
window.assemble = async L => {                         // range les images par hauteur, en étagères
  const I = await Promise.all(Object.entries(L).map(async ([n,u]) => { const i = new Image(); i.src=u; await i.decode(); return [n,i]; })); I.sort((a,b)=>b[1].height-a[1].height);
  const W = Math.max(1024, ...I.map(i=>i[1].width+4)), C = {}; let x=2,y=2,h=0; for (const [n,i] of I) { if (x+i.width+2>W) { x=2; y+=h+2; h=0; } C[n]=[x,y,i.width,i.height]; x+=i.width+2; h=Math.max(h,i.height); }
  const c=document.createElement('canvas'); c.width=W; c.height=y+h+2; const q=c.getContext('2d'); for (const [n,i] of I) q.drawImage(i,C[n][0],C[n][1]); return [c.toDataURL('image/webp',.86),C,[c.width,c.height]];
};
window.pret = 1;</script>`;
(async () => {
  const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), p = await b.newPage(); p.on('pageerror', e => console.log('ERREUR', e.message));
  await p.route(U + 'vide.html', r => r.fulfill({contentType: 'text/html', body: PAGE})); await p.goto(U + 'vide.html'); await p.waitForFunction('window.pret');
  const L = {};
  for (const [n, o] of Object.entries(D.images)) {
    try { L[n] = typeof o === 'string' ? await p.evaluate(u => image(u, 0), o) : Array.isArray(o) ? await p.evaluate(([u, h]) => image(u, h), o) : await p.evaluate(([o, px]) => rendu(o, px), [o, D.px]); }
    catch (e) { console.log('MANQUE', n, String(e.message).split('\n')[0]); }
  }
  const [u, C, t] = await p.evaluate(L => assemble(L), L); fs.mkdirSync(dest, {recursive: true});
  const f = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(dest, 'planche.webp'), f);
  const js = path.join(dest, 'theme.js'), txt = JSON.stringify(C);
  if (fs.existsSync(js)) { const s = fs.readFileSync(js, 'utf8'); if (!/\/\*PLANCHE\*\/[\s\S]*?\/\*FIN\*\//.test(s)) console.log('theme.js : il manque le repère /*PLANCHE*/{}/*FIN*/'); fs.writeFileSync(js, s.replace(/\/\*PLANCHE\*\/[\s\S]*?\/\*FIN\*\//, () => '/*PLANCHE*/' + txt + '/*FIN*/')); }
  console.log(nom, Object.keys(L).length + ' images', t.join('×'), Math.round(f.length / 1024) + ' Ko'); console.log(txt); await b.close();
})();
