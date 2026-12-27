/* L'atelier : ce qui est commun aux deux machines en laiton (planetaire.js et horloge.js). La fiche les monte pièce par pièce.
   const m = Atelier(machine, deFace)   machine(outils) construit les pièces et rend { parts, regle, cadre, portee, reperes } :
     parts[k]             les 4 pièces de l'exercice k+1, dans l'ordre du montage ; suite(k, n) si autre chose doit suivre
     regle(temps, elan)   place les pièces mobiles (temps en secondes de marche, elan de 0 à 1)
     cadre(cam, a, port, fin)   place la caméra (a : largeur/hauteur de l'image) ; portee(monte) : la place à montrer
     reperes(complet)     ce que les étiquettes de la fin désignent : [objet, rayon] ou null
   m.vue(canvas, suivi)  ajoute une image de la machine (suivi reçoit à chaque image la place des repères)
   m.monte([n0..n5], anime)  nombre de pièces posées pour chaque exercice ; m.tourne(secondes, voulu) (voulu : l'élève l'a demandé) ; m.arrete()
   Rien ne se calcule quand la machine est immobile ou hors de l'écran. Sans 3D, Atelier rend null. */
import * as T from '../face-b/lib/three.module.min.js';
export { T };
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;

export function roue(r, dents, trou){
  const s = new T.Shape(), n = dents*4, d = .055; for(let i=0;i<n;i++){ const a = i/n*2*Math.PI, q = i%4<2 ? r+d/2 : r-d/2; s[i ? 'lineTo' : 'moveTo'](q*Math.cos(a), q*Math.sin(a)); }
  if(r>.4) for(let i=0;i<5;i++){ const a = i/5*2*Math.PI, b = 2*Math.PI/5-.34, h = new T.Path(); h.absarc(0,0,r-.13,a,a+b,false); h.absarc(0,0,trou,a+b-.12,a+.12,true); s.holes.push(h); }
  const g = new T.ExtrudeGeometry(s, {depth:.05, bevelEnabled:true, bevelSize:.008, bevelThickness:.008, bevelSegments:1, curveSegments:10}); g.rotateX(Math.PI/2); g.translate(0,.025,0); return g;
}
export function Atelier(machine, deFace){
  let R; try{ R = new T.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); }catch(e){ return null; }
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(20,1,.1,80);
  /* des panneaux lumineux autour de la machine, pour les reflets du laiton */
  const E = new T.Scene(); E.background = new T.Color('#5a625c'); const pan = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i), side:2})); m.position.set(x,y,z); m.lookAt(0,0,0); E.add(m); };
  pan('#fff1d8',9,-6,5,4,3,5); pan('#dfeeff',5,7,3,3,2,6); pan('#ffffff',5,0,8,0,6,3); pan('#ffd9a0',2.5,2,1,-8,8,2); pan('#7a5a3a',1.2,0,-6,0,20,20);
  if(deFace){ pan('#f3dfba',3,3,2.5,9,11,9); pan('#ffffff',2.6,-3.5,4.5,8,3.5,2.5); }     // des plaques vues de face : il leur faut de la lumière devant
  S.environment = new T.PMREMGenerator(R).fromScene(E,.03).texture;
  const L = new T.DirectionalLight('#fff2dd',1.7); L.position.set(-4,8,5); L.castShadow = true; L.shadow.mapSize.set(1024,1024); Object.assign(L.shadow.camera,{left:-5.5,right:5.5,top:5.5,bottom:-5.5,near:1,far:22}); L.shadow.radius = 5; L.shadow.normalBias = .02; S.add(L);
  const laiton = new T.MeshStandardMaterial({color:'#d9a441',metalness:1,roughness:.24}), sombre = new T.MeshStandardMaterial({color:'#a8742c',metalness:1,roughness:.36}), acier = new T.MeshStandardMaterial({color:'#c9ced1',metalness:1,roughness:.28}), bois = new T.MeshStandardMaterial({color:'#4a2413',roughness:.38});
  const pose = (g, m, y=0, p=S) => { const o = new T.Mesh(g,m); o.position.y = y; o.castShadow = o.receiveShadow = true; p.add(o); return o; }, tour = P => new T.LatheGeometry(P.map(p => new T.Vector2(...p)),56), cyl = (r,h,n=20) => new T.CylinderGeometry(r,r,h,n);
  const sol = new T.Mesh(new T.CircleGeometry(9,48), new T.ShadowMaterial({opacity:.42})); sol.rotation.x = -Math.PI/2; sol.receiveShadow = true; S.add(sol);
  const X = machine({S, pose, tour, cyl, laiton, sombre, acier, bois}); X.parts.flat().forEach(o => { o.visible = false; });
  let temps = 0, fin = 0, elan = 0, avant = 0, idee = 0, chutes = [], port = X.portee(() => false); const V = [];
  const monte = o => o.visible || chutes.some(c => c.o===o);
  const visible = c => { if(!c.offsetWidth) return false; const r = c.getBoundingClientRect(); return r.bottom>-40 && r.top<innerHeight+40; };
  function image(v){
    const w = v.clientWidth, h = v.clientHeight, d = Math.min(devicePixelRatio||1,2), a = w/h; if(!w) return; if(v.width!==Math.round(w*d) || v.height!==Math.round(h*d)){ v.width = Math.round(w*d); v.height = Math.round(h*d); }
    R.setPixelRatio(1); R.setSize(v.width,v.height,false); cam.aspect = a;
    X.cadre(cam, a, port, !!v.suivi); cam.updateProjectionMatrix();
    R.render(S,cam); const x = v.getContext('2d'); x.clearRect(0,0,v.width,v.height); x.drawImage(R.domElement,0,0); v.fait = true;
    if(v.suivi){
      cam.updateMatrixWorld(); const ech = h/2/Math.tan(cam.fov*Math.PI/360), ou = (o, r) => { const q = o.getWorldPosition(new T.Vector3()), loin = q.distanceTo(cam.position); q.project(cam); return {x:(q.x+1)/2*w, y:(1-q.y)/2*h, r:r*ech/loin}; };
      v.suivi(X.reperes(k => X.parts[k].every(o => o.visible) && !chutes.some(c => X.parts[k].includes(c.o))).map(q => q && ou(...q)), w, h);
    }
  }
  const dessine = () => { X.regle(temps, elan); V.forEach(v => { if(visible(v)) image(v); else v.fait = false; }); };
  function pas(t){
    idee = 0; const dt = Math.min(.05,(t-avant)/1000||0); avant = t; const but = t<fin ? 1 : 0; elan += (but-elan)*Math.min(1,dt*2.2); if(!but && elan<.012) elan = 0; temps += dt*elan;
    const pr = X.portee(monte); port += (pr-port)*Math.min(1,dt*4); const recule = Math.abs(pr-port)>.01; if(!recule) port = pr;
    chutes = chutes.filter(c => { const f = Math.min(1,Math.max(0,(t-c.t)/650)), e = 1-Math.pow(1-f,3); c.o.visible = t>=c.t; c.o.position.y = (1-e)*(X.chute || 1.5); return f<1; });
    dessine(); if(elan || but || chutes.length || recule) idee = requestAnimationFrame(pas);
  }
  const lance = () => { if(!idee){ avant = performance.now(); idee = requestAnimationFrame(pas); } };
  const m = {
    vue(c, suivi){ c.suivi = suivi; V.push(c); }, dessine,
    monte(N, anime){ let q = performance.now()+80; N.forEach((n, k) => { X.parts[k].forEach((o, i) => { const oui = i<n; if(oui===o.visible && !chutes.some(c => c.o===o)) return; chutes = chutes.filter(c => c.o!==o); o.position.y = 0; if(oui && anime && !calme){ chutes.push({o, t:q}); q += 260; } else o.visible = oui; }); if(X.suite) X.suite(k, n); }); if(chutes.length || (anime && !calme)) lance(); else { port = X.portee(monte); dessine(); } },
    tourne(s, voulu){ if(calme && !voulu) return; fin = performance.now()+s*1000; lance(); }, arrete(){ fin = 0; }, get marche(){ return performance.now()<fin; }
  };
  const paresse = () => { if(!idee) V.forEach(v => { if(!v.fait && visible(v)) image(v); }); }; addEventListener('scroll',paresse,{passive:true}); addEventListener('resize',() => { if(!idee) dessine(); });
  return m;
}
