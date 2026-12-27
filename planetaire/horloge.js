/* L'horloge de la fiche n°2 : une pendule dont on voit le mécanisme. Un exercice = un organe, posé en quatre pièces. Voir atelier.js.
   1 le barillet · 2 la roue du centre · 3 l'échappement · 4 le balancier · 5 le cadran · 6 les aiguilles et la sonnerie */
import { T, roue } from './atelier.js';
const C = 2.5, TROIS = [.0,3.5], ECH = [0,4.12], ANCRE = 4.62, BAR = [.95,1.69];

/* l'anneau du cadran, avec ses chiffres romains */
function chiffres(){
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.translate(512,512); x.fillStyle = '#1b1b1b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 92px Georgia, "Times New Roman", serif';
  ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((t, i) => { x.save(); x.rotate(i*Math.PI/6); x.translate(0,-428); if(i>3 && i<9) x.rotate(Math.PI); x.scale(.78,1); x.fillText(t,0,4); x.restore(); });
  for(let i=0;i<60;i++){ x.save(); x.rotate(i*Math.PI/30); x.fillRect(-(i%5 ? 2 : 5),-500,i%5 ? 4 : 10,16); x.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* la roue d'échappement : des dents pointues et penchées */
function roueEchappement(r, n){
  const s = new T.Shape(); for(let i=0;i<n;i++){ const a = i/n*2*Math.PI, p = 2*Math.PI/n; s[i ? 'lineTo' : 'moveTo']((r-.1)*Math.cos(a),(r-.1)*Math.sin(a)); s.lineTo(r*Math.cos(a+p*.72),r*Math.sin(a+p*.72)); s.lineTo((r-.1)*Math.cos(a+p*.86),(r-.1)*Math.sin(a+p*.86)); }
  for(let i=0;i<4;i++){ const a = i*Math.PI/2, h = new T.Path(); h.absarc(0,0,r-.15,a,a+1.3,false); h.absarc(0,0,.09,a+1.2,a+.1,true); s.holes.push(h); }
  return new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:1});
}
export function horloge({S, pose, laiton, sombre, acier, bois, tour, cyl}){
  const groupe = (p, x=0, y=0, z=0) => { const g = new T.Group(); g.position.set(x,y,z); p.add(g); return g; };
  const met = (g, m, p, x=0, y=0, z=0) => { const o = pose(g,m,y,p); o.position.x = x; o.position.z = z; return o; };
  const debout = g => { g.rotateX(Math.PI/2); return g; }, axe = (r, l, n=20) => debout(new T.CylinderGeometry(r,r,l,n)), engrenage = (r, d) => debout(roue(r, Math.round(r*(d||44)), .13));
  const bleui = new T.MeshStandardMaterial({color:'#27407a',metalness:.9,roughness:.25}), rubis = new T.MeshStandardMaterial({color:'#b3122c',metalness:.2,roughness:.12});

  /* le bâti : présent dès le début */
  const boite = (l, h, p, r) => { const s = new T.Shape(), a = l/2-r, b = p/2-r; s.absarc(a,b,r,0,Math.PI/2); s.absarc(-a,b,r,Math.PI/2,Math.PI); s.absarc(-a,-b,r,Math.PI,1.5*Math.PI); s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI); const g = new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:8}); g.rotateX(-Math.PI/2); return g; };
  met(boite(4.1,.16,1.9,.25),bois,S,0,.03); met(boite(3.7,.1,1.55,.2),bois,S,0,.22); met(boite(3.5,.02,1.35,.16),laiton,S,0,.35);
  const arche = z => {
    const g = groupe(S,0,0,z), s = new T.Shape(), e = .13, P = [[1.72,.38],[1.78,1.5],[1.5,2.7],[.95,3.7],[.42,4.5],[.3,4.95]];
    const bord = (dx, inv) => { const L = P.map(([x, y]) => new T.Vector2(x+dx,y)); return new T.SplineCurve(inv ? L.reverse() : L).getPoints(30); };
    for(const c of [1,-1]){ const q = new T.Shape([...bord(0), ...bord(-e*1.3, true)].map(v => new T.Vector2(v.x*c,v.y))); met(new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),laiton,g); }
    for(const [y, l] of [[BAR[1],3.3],[C,2.95],[TROIS[1],1.95],[ECH[1],1.1],[4.9,.62]]) met(new T.BoxGeometry(l,.075,.05),laiton,g,0,y,.025);
    return g;
  };
  arche(-.5); arche(.26);
  for(const [x, y] of [[1.68,.8],[-1.68,.8],[1.36,2.85],[-1.36,2.85],[0,4.9]]){ met(axe(.055,.86),laiton,S,x,y,-.1); met(new T.SphereGeometry(.075,20,14),laiton,S,x,y,.36); }

  const parts = [], bloc = k => { const g = groupe(S); (parts[k] ??= []).push(g); return g; }, tourne = [];   // tourne : [groupe, vitesse]
  const mobile = (p, x, y, v) => { const g = groupe(p,x,y); tourne.push([g,v]); return g; };
  const tambour = c => { const x = -BAR[0]*c, y = BAR[1], v = .055*1.0;
    return [[p => met(engrenage(.7),laiton,p,0,0,-.2)], [p => { met(axe(.5,.3,48),sombre,p,0,0,-.02); met(axe(.54,.04,48),laiton,p,0,0,.14); }], [p => { met(axe(.05,.98),acier,p,0,0,-.05); met(new T.BoxGeometry(.1,.1,.16),acier,p,0,0,.46); }],
      [p => { met(debout(roue(.24,14,.13)),acier,p,0,0,.2); for(let i=0;i<6;i++) met(axe(.032,.03,12),bleui,p,.4*Math.cos(i*Math.PI/3),.4*Math.sin(i*Math.PI/3),.175); }]].map(([f]) => ({x, y, v:v*-.79, f})); };
  /* 1 le barillet, qui contient le ressort */
  tambour(1).forEach(({x, y, v, f}) => f(mobile(bloc(0),x,y,v)));
  const rBar = groupe(S,-BAR[0]-.35,BAR[1]-.2,.2);
  /* 2 la roue du centre */
  const vc = .055*.7/.55*.79, centre = f => f(mobile(bloc(1),0,C,vc));
  centre(p => met(engrenage(.55),laiton,p,0,0,-.2)); centre(p => met(engrenage(.17,70),acier,p,0,0,-.07)); centre(p => met(axe(.04,1.12),acier,p,0,0,.0)); centre(p => { met(axe(.1,.05,28),laiton,p,0,0,.33); met(axe(.06,.1,24),laiton,p,0,0,.38); });
  const rCentre = groupe(S,.3,C-.36,-.15);
  /* 3 l'échappement : une roue intermédiaire, la roue aux dents pointues, l'ancre et ses rubis */
  let b = bloc(2); const v3 = -vc*.55/.45*1.0; { const g = mobile(b,...TROIS,v3); met(engrenage(.45),sombre,g,0,0,-.2); met(axe(.035,.82),acier,g,0,0,-.08); }
  const ve = groupe(bloc(2),...ECH); met(roueEchappement(.36,15),laiton,ve,0,0,-.04); met(engrenage(.17,70),acier,ve,0,0,-.2); met(axe(.03,.82),acier,ve,0,0,-.08);
  const ancre = groupe(bloc(2),0,ANCRE); { const s = new T.Shape(); s.absarc(0,-.02,.36,Math.PI*1.17,Math.PI*1.83,false); s.lineTo(.3,-.3); s.absarc(0,-.05,.26,Math.PI*1.8,Math.PI*1.2,true); s.lineTo(-.3,-.3); const t = new T.Shape([[-.36,-.16],[-.31,-.36],[-.24,-.33],[-.25,-.2],[-.07,.05],[.07,.05],[.25,-.2],[.24,-.33],[.31,-.36],[.36,-.16],[.1,.14],[-.1,.14]].map(q => new T.Vector2(...q))); met(new T.ExtrudeGeometry(t,{depth:.04,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}),acier,ancre,0,0,-.045); for(const c of [1,-1]) met(new T.BoxGeometry(.06,.05,.055),rubis,ancre,.275*c,-.335,-.02); }
  { const g = bloc(2); met(axe(.035,.9),acier,g,0,ANCRE,-.1); met(new T.BoxGeometry(.5,.09,.05),laiton,g,0,ANCRE,.29); for(const x of [-.19,.19]) met(axe(.03,.03,12),bleui,g,x,ANCRE,.325); met(axe(.05,.03,20),rubis,g,0,ANCRE,.325); }
  const rEch = groupe(S,.3,ECH[1]+.02,0);
  /* 4 le balancier, accroché derrière */
  const LONG = ANCRE-.95, bal = [0,1,2,3].map(() => groupe(bloc(3),0,ANCRE,-.64));
  met(new T.BoxGeometry(.05,.4,.02),acier,bal[0],0,-.1); met(new T.BoxGeometry(.2,.1,.08),laiton,bal[0],0,-.28);
  met(cyl(.028,LONG-.2),acier,bal[1],0,-(LONG+.2)/2);
  { const l = new T.LatheGeometry([[0,-.075],[.2,-.066],[.34,-.03],[.36,0],[.34,.03],[.2,.066],[0,.075]].map(q => new T.Vector2(...q)),56); met(debout(l),laiton,bal[2],0,-LONG); met(debout(new T.TorusGeometry(.24,.012,8,56).rotateX(Math.PI/2)),sombre,bal[2],0,-LONG,.066); }
  met(cyl(.055,.07,8),laiton,bal[3],0,-LONG-.41); met(cyl(.028,.16),acier,bal[3],0,-LONG-.42);
  const rBal = groupe(bal[2],0,-LONG,.05);
  /* 5 le cadran */
  const anneau = (r1, r2, z, e) => { const s = new T.Shape(); s.absarc(0,0,r2,0,2*Math.PI); const h = new T.Path(); h.absarc(0,0,r1,0,2*Math.PI,true); s.holes.push(h); return new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:64}); };
  const email = new T.MeshPhysicalMaterial({color:'#f4f1e8',roughness:.3,clearcoat:.8,clearcoatRoughness:.12});
  met(anneau(.8,1.2,0,.03),email,bloc(4),0,C,.4); { const g = bloc(4); met(anneau(1.19,1.26,0,.07),laiton,g,0,C,.4); } met(anneau(.76,.81,0,.06),laiton,bloc(4),0,C,.4);
  { const g = bloc(4), m = new T.Mesh(new T.RingGeometry(.81,1.19,64), new T.MeshBasicMaterial({map:chiffres(),transparent:true,polygonOffset:true,polygonOffsetFactor:-2})); m.geometry.attributes.uv.array.forEach((v, i, A) => { A[i] = (v-.5)*1.19/1.19+.5; }); m.position.set(0,C,.447); g.add(m); }
  const rCad = groupe(S,Math.cos(.32)*1.12,C+Math.sin(.32)*1.12,.45);
  /* 6 les aiguilles, puis la sonnerie : le second barillet, le timbre et son marteau */
  const aiguille = (L, l, z) => { const g = groupe(bloc(5),0,C,z), s = new T.Shape(); s.moveTo(-l*.5,-.16); s.lineTo(l*.5,-.16); s.lineTo(l*.42,L*.55); s.quadraticCurveTo(l*2.6,L*.7,l*.3,L*.84); s.lineTo(0,L); s.lineTo(-l*.3,L*.84); s.quadraticCurveTo(-l*2.6,L*.7,-l*.42,L*.55); s.closePath(); const h = new T.Path(); h.ellipse(0,L*.7,l*.62,L*.075,0,2*Math.PI,true); s.holes.push(h); met(new T.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1}),bleui,g); met(axe(.075,.03,28),bleui,g); return g; };
  const heure = aiguille(.74,.055,.5), minute = aiguille(1.08,.042,.55);
  { const g = bloc(5); tambour(-1).forEach(({x, y, v, f}) => f(mobile(g,x,y,-v))); }
  let marteau; { const g = bloc(5); met(cyl(.04,.42),acier,g,0,5.1); { const d = []; for(let i=0;i<=18;i++){ const a = i/18*1.5; d.push([.45*Math.sin(a),.44*Math.cos(a)]); } met(tour([...d,[.47,-.005],[.5,-.035],[.47,-.04],...d.reverse().map(([x, y]) => [x*.93,y-.03])]),laiton,g,0,5.2); } met(new T.SphereGeometry(.06,20,14),laiton,g,0,5.69); marteau = groupe(g,.62,4.6,-.1); met(cyl(.022,.62),acier,marteau,0,.31); const m = met(cyl(.07,.17),acier,marteau,-.03,.62); m.rotation.z = Math.PI/2; met(new T.BoxGeometry(.5,.05,.05),laiton,g,.42,4.6,-.1); }
  const rAig = groupe(minute,0,.86,0), rSon = groupe(S,.3,5.42,.2), tout = parts;

  return {
    parts: tout, chute: 1.1, portee: () => 1,
    regle(t, elan){
      tourne.forEach(([g, v]) => { g.rotation.z = t*v*6; });
      const w = Math.PI/.8, o = Math.sin(t*w)*elan; bal.forEach(g => { g.rotation.z = o*.075; }); ancre.rotation.z = o*.11;
      const n = t/.8, cran = Math.floor(n)+Math.min(1,(n%1)*5); ve.rotation.z = -cran*Math.PI/15;             // la roue avance d'un cran à chaque battement
      const h = 10+10/60+t/24; minute.rotation.z = -h*2*Math.PI; heure.rotation.z = -h/12*2*Math.PI;           // 24 secondes de marche = une heure
      const q = (h%1)*24, s = q<.9 && t>1 ? Math.sin(q/.9*Math.PI) : 0; marteau.rotation.z = -.3+.42*s;        // à chaque heure, un coup sur le timbre
    },
    cadre(cam, a, port, fin){ const D = Math.max(6.05,(fin ? 4.6 : 4.4)/a)/2/Math.tan(cam.fov*Math.PI/360)+.6, el = .1, az = fin ? .2 : .3; cam.position.set(D*Math.sin(az)*Math.cos(el),2.85+D*Math.sin(el),D*Math.cos(az)*Math.cos(el)); cam.lookAt(.02,2.85,0); },
    reperes: ok => [[rBar,.1,0], [rCentre,.1,1], [rEch,.1,2], [rBal,.1,3], [rCad,.1,4], [rAig,.06,5], [rSon,.1,5]].map(([o, r, k]) => ok(k) ? [o, r] : null)
  };
}
