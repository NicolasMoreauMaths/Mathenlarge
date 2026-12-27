/* Le planétaire de la fiche n°1 : un socle, un Soleil, et une planète par exercice (rouage, bras, tige, planète). Voir atelier.js.
   Les planètes tournent aux bonnes vitesses les unes par rapport aux autres (JOURS : durée d'un tour du Soleil). */
import { T, roue } from './atelier.js';
import TERRE from './continents.js';
const ORB = [1.0,1.5,2.08,2.68,3.42,4.3], TAILLE = [.17,.25,.27,.22,.46,.38], JOURS = [88,225,365,687,4333,10759], DEPART = [2.5,.35,-.75,3.7,5.05,2.0];
const SOLEIL = 2.45, BRAS = k => 1.95-.13*k, ROUE = k => .98-.13*k;

function peinture(k){
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); let g = 7*k+3; const h = () => (g = (g*16807)%2147483647)/2147483647; for(let i=0;i<9;i++) h();
  const fond = f => { x.fillStyle = f; x.fillRect(0,0,512,256); }, taches = (n, cols, a, b) => { for(let i=0;i<n;i++){ x.globalAlpha = .1+.18*h(); x.fillStyle = cols[i%cols.length]; x.beginPath(); x.ellipse(h()*512, 30+h()*196, a+h()*b, (a+h()*b)*.5, 0, 0, 7); x.fill(); } x.globalAlpha = 1; };
  const bandes = L => { let y = 0; L.forEach(([e, f]) => { x.fillStyle = f; x.beginPath(); x.moveTo(0,y-3); for(let i=0;i<=512;i+=8) x.lineTo(i, y+2.4*Math.sin(i*Math.PI/32+y)); x.lineTo(512,256); x.lineTo(0,256); x.fill(); y += e; }); };
  if(k===0){ fond('#9b948c'); taches(90,['#6f6963','#c4bdb4'],4,16); }
  if(k===1){ fond('#e3c078'); taches(40,['#f4e0ad','#c4934a'],30,60); }
  if(k===2){ fond('#2368a8'); x.fillStyle = '#5b9a4b'; for(const p of TERRE){ x.beginPath(); for(let i=0;i<p.length;i+=2) x.lineTo((p[i]+180)/360*512, (90-p[i+1])/180*256); x.fill(); } x.fillStyle = '#fff'; x.fillRect(0,0,512,13); x.fillRect(0,232,512,24); }
  if(k===3){ fond('#c0552b'); taches(60,['#8b3a1e','#dd7f4c'],8,34); x.fillStyle = '#f3ebe4'; x.fillRect(0,0,512,14); }
  if(k===4){ bandes([[34,'#b98d67'],[26,'#e6d3b5'],[20,'#c08a5c'],[24,'#efe2c8'],[14,'#d9b48a'],[26,'#efe2c8'],[24,'#a8683f'],[24,'#e6d3b5'],[64,'#b5906e']]); x.fillStyle = '#b4472a'; x.beginPath(); x.ellipse(350,160,24,12,0,0,7); x.fill(); }
  if(k===5) bandes([[50,'#c9ac74'],[34,'#e8d5a4'],[30,'#d9be86'],[40,'#efdfb5'],[30,'#d6b97f'],[72,'#c2a36b']]);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function planetaire({S, pose, tour, cyl, laiton, sombre, acier, bois}){
  pose(tour([[0,0],[1.75,0],[1.78,.05],[1.7,.12],[1.6,.15],[1.62,.2],[1.55,.24],[0,.24]]),bois); pose(tour([[1.36,.24],[1.42,.24],[1.42,.27],[1.36,.27]]),laiton);
  pose(cyl(.045,2.1),acier,1.3); pose(tour([[.2,.24],[.17,.27],[.09,.3],[.09,.33]]),laiton); pose(cyl(.035,.95),acier,.7).position.x = 1.18; pose(tour([[0,1.14],[.05,1.16],[.06,1.2],[.03,1.24],[0,1.25]]),laiton).position.x = 1.18;
  const lampe = pose(new T.SphereGeometry(.36,40,28), new T.MeshStandardMaterial({color:'#f2b632',metalness:.9,roughness:.16,emissive:'#d07a10',emissiveIntensity:.45}), SOLEIL);
  const P = ORB.map((r, k) => {
    const y = BRAS(k), g = new T.Group(), h = SOLEIL-y, r1 = .46+.075*k, r2 = 1.18-r1, parts = []; S.add(g);
    const bloc = () => { const b = new T.Group(); g.add(b); parts.push(b); return b; };
    let b = bloc(); pose(roue(r1, Math.round(r1*44), .13), k%2 ? sombre : laiton, ROUE(k), b); const petite = new T.Mesh(roue(r2, Math.round(r2*44), .1), k%2 ? laiton : sombre); petite.position.set(1.18,ROUE(k),0); petite.castShadow = petite.receiveShadow = true; S.add(petite);
    b = bloc(); pose(new T.CylinderGeometry(.13,.13,.085,28),laiton,y,b); const f = r-.16; const bras = pose(new T.CylinderGeometry(.032,.04,f,12),laiton,y,b); bras.rotation.z = -Math.PI/2; bras.position.x = f/2; const q = pose(new T.SphereGeometry(.055,16,12),laiton,y,b); q.position.x = -.2; const cb = pose(cyl(.025,.2,10),laiton,y,b); cb.rotation.z = Math.PI/2; cb.position.x = -.12;
    b = bloc(); const ar = .16, c = new T.CatmullRomCurve3([[f,y],[f+ar*.7,y+ar*.3],[r,y+ar],[r,SOLEIL-TAILLE[k]+.02]].map(p => new T.Vector3(p[0],p[1],0)),false,'catmullrom',.2); const tige = new T.Mesh(new T.TubeGeometry(c,24,.026,10),laiton); tige.castShadow = true; b.add(tige);
    b = bloc(); const a = new T.Group(); a.position.set(r,SOLEIL,0); b.add(a); const bo = pose(new T.SphereGeometry(TAILLE[k],48,32), new T.MeshPhysicalMaterial({map:peinture(k),roughness:.42,clearcoat:.7,clearcoatRoughness:.18}),0,a);
    if(k===2){ const lu = new T.Group(); a.add(lu); const an = new T.Mesh(new T.TorusGeometry(.44,.011,8,60),laiton); an.rotation.x = Math.PI/2; lu.add(an); const m = pose(new T.SphereGeometry(.085,24,18), new T.MeshStandardMaterial({color:'#d8d6d0',roughness:.6}),0,lu); m.position.x = .44; a.lune = lu; }
    if(k===5){ const an = pose(tour([[.5,-.008],[.74,-.008],[.74,.008],[.5,.008],[.5,-.008]]), new T.MeshStandardMaterial({color:'#d8bd84',metalness:.55,roughness:.38}),0,a); an.rotation.set(.42,0,.12); bo.rotation.set(.42,0,.12); }
    petite.visible = false; return {g, parts, petite, a, bo, r1, r2};
  });
  return {
    parts: P.map(p => p.parts), suite: (k, n) => { P[k].petite.visible = n>0; },
    portee: monte => P.reduce((m, p, k) => monte(p.parts[1]) ? Math.max(m, ORB[k]+TAILLE[k]+(k===5 ? .3 : .1)) : m, 2.05),   // la caméra recule à mesure que la machine grandit
    regle(secondes){ const temps = secondes/5; P.forEach((p, k) => { const a = DEPART[k]+temps*88/JOURS[k]*2*Math.PI; p.g.rotation.y = a; p.petite.rotation.y = -a*p.r1/p.r2+.07; p.bo.rotation.y = a*3; if(p.a.lune) p.a.lune.rotation.y = temps*88/27.3*2*Math.PI*.5+1; }); lampe.rotation.y = temps; },
    cadre(cam, a, port, fin){ const el = a<1.7 ? .5 : .27, larg = 2*port/a, haut = 2.9*Math.cos(el)+1.55*port*Math.sin(el)+.25, D = Math.max(larg,haut)/2/Math.tan(cam.fov*Math.PI/360)+.25*port; cam.position.set(0,1.45+D*Math.sin(el),D*Math.cos(el)); cam.lookAt(0,fin ? 1.6 : 1.35,0); },
    reperes: complet => [[lampe,.36], ...P.map((p, k) => complet(k) ? [p.a, TAILLE[k]*(k===5 ? 1.35 : k===2 ? 1.3 : 1)] : null)]
  };
}
