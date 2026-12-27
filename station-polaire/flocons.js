/* Fiche n°3 : chaque question réussie fait pousser un flocon à six branches sur sa lame de verre.
   Le flocon est tiré au hasard ; sa graine est mémorisée, donc l'élève retrouve toujours les siens. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
function hasard(graine){                                      // suite de nombres toujours identique pour une même graine
  let s = graine;
  return () => { s = (s+0x6D2B79F5)|0; let t = Math.imul(s^s>>>15, 1|s); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
}
function flocon(graine){
  const r = hasard(graine), n = 5+Math.floor(r()*4), B = [];
  for(let i=1; i<=n; i++) B.push({p: i/(n+.6), l: (.12+.3*r())*(1-.55*i/n)+.03, s: r()<.5});
  return {B, c: .08+.12*r(), double: r()<.5, e: .8+.5*r(), perle: r()<.5};
}
function trace(x, cx, cy, R, f, k){                           // k : de 0 (rien) à 1 (flocon entier)
  x.save(); x.translate(cx, cy); x.strokeStyle = '#f2faff'; x.lineCap = x.lineJoin = 'round';
  for(let b=0; b<6; b++){
    x.save(); x.rotate(b*Math.PI/3); x.lineWidth = R*.034*f.e; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R*Math.min(1, k*1.25)); x.stroke();
    for(const o of f.B){
      const m = Math.max(0, Math.min(1, (k*1.25-o.p)*4)); if(!m) continue;
      const y = -R*o.p, l = R*o.l*m; x.lineWidth = R*.024*f.e;
      for(const s of [-1, 1]){ x.beginPath(); x.moveTo(0, y); x.lineTo(s*l*.866, y-l*.5); if(o.s){ x.moveTo(s*l*.5, y-l*.29); x.lineTo(s*l*.5, y-l*.75); } x.stroke(); }
    }
    if(f.perle && k>.9){ x.fillStyle = '#f2faff'; x.beginPath(); x.arc(0, -R, R*.045, 0, 7); x.fill(); }
    x.restore();
  }
  x.fillStyle = 'rgba(225,243,255,.5)'; x.lineWidth = R*.022;
  for(const [r, d] of f.double ? [[f.c, 0], [f.c*2.1, Math.PI/6]] : [[f.c, 0]]){
    x.beginPath(); for(let b=0; b<6; b++){ const a = b*Math.PI/3+d; x.lineTo(R*r*k*1.3*Math.sin(a), -R*r*k*1.3*Math.cos(a)); } x.closePath(); x.fill(); x.stroke();
  }
  x.restore();
}
const dessine = (c, g, k = 1) => { const x = c.getContext('2d'), w = c.width; x.clearRect(0, 0, w, w); if(g) trace(x, w/2, w/2, w*.43, flocon(g), k); };
const lame = q => q.querySelector('.lame'), oculaire = $('#oculaire'), tire = () => 1+Math.floor(Math.random()*2e9);
let numero = 0, G = {};                                       // G : les graines, { "q1-1": 123456, … }
function pousse(q, g){
  const moi = ++numero; let t0;
  if(calme){ dessine(lame(q), g); dessine(oculaire, g); return; }
  const pas = t => {
    if(G[q.id]!==g) return;                                   // question annulée ou fiche recommencée entre-temps
    t0 = t0 || t; const k = Math.min(1, (t-t0)/1900); dessine(lame(q), g, k); if(moi===numero) dessine(oculaire, g, k);
    if(k<1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
function collection(){                                        // l'image finale, à enregistrer
  const c = $('#collection'), x = c.getContext('2d');
  x.fillStyle = '#17376b'; x.fillRect(0, 0, c.width, c.height);
  $$('.question').map(q => G[q.id]).filter(Boolean).forEach((g, i) => trace(x, 130+(i%5)*235, 130+Math.floor(i/5)*235, 98, flocon(g), 1));
}
const jalon = q => dessine($('#n-'+q.id+' canvas'), G[q.id]);
Station({
  cle: 'station-polaire-3',
  mot: () => 'Un nouveau flocon se forme sur ta lame.',
  gagne: (q, garde) => { G[q.id] = tire(); garde.dernier = q.id; jalon(q); pousse(q, G[q.id]); collection(); },
  perd: (q, garde) => { delete G[q.id]; jalon(q); dessine(lame(q)); if(garde.dernier===q.id){ numero++; dessine(oculaire); } collection(); },
  depart: (ok, garde) => {
    G = garde.flocons = garde.flocons || {}; numero++;
    $$('.question').forEach(q => {
      const j = $('#n-'+q.id); if(!j.firstChild) j.innerHTML = '<canvas width="60" height="60"></canvas>';
      if(!ok.includes(q)) delete G[q.id]; else if(!G[q.id]) G[q.id] = tire();
      jalon(q); dessine(lame(q), G[q.id]);
    });
    dessine(oculaire, G[garde.dernier]); collection();
  },
  fin: {titre: 'Ta collection est complète !', texte: 'Quinze calculs réussis, quinze flocons. Personne d\'autre n\'a les mêmes que toi.'},
  reste: k => `Il manque ${k===1 ? 'un flocon' : k+' flocons'} à ta collection. Refais les questions marquées « À revoir » quand tu veux.`
});
$('#enregistre').addEventListener('click', () => $('#collection').toBlob(b => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mes-flocons.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}));
})();
