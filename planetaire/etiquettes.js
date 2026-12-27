/* Les étiquettes de la machine terminée : chacune cherche la place libre la plus proche de son astre, puis le suit en douceur quand la machine tourne.
   const suivi = etiquettes(scene, noms, cotes)   à donner à machine.vue(canvas, suivi). noms : dans l'ordre des repères de la machine ;
   cotes (facultatif) : -1 ou 1 pour chaque nom, quand les étiquettes se rangent à gauche et à droite au lieu de suivre les astres */
const NS = 'http://www.w3.org/2000/svg';
const CHOIX = [13, 27, 44, 64].flatMap(d => Array.from({length:16}, (_, k) => [d, (k+.5)/16*2*Math.PI]));

export function etiquettes(scene, noms, cotes){
  const z = document.createElement('div'), svg = document.createElementNS(NS, 'svg');
  z.className = 'etiquettes'; svg.setAttribute('aria-hidden', true); z.append(svg); scene.querySelector('.vue').after(z);
  const E = noms.map((nom, i) => {
    const e = document.createElement('span'), t = document.createElementNS(NS, 'line'); e.textContent = nom;
    for(const o of [e, t]) o.style.transitionDelay = i*.09+'s';
    z.append(e); svg.append(t); return {e, t};
  });
  let image = 0, A = [], W = 0, H = 0;

  function coupe(x1, y1, x2, y2, p){   // le segment traverse-t-il le rectangle p ?
    for(let s = 0; s<=1; s += .1) if(Math.abs(x1+s*(x2-x1)-p.x) < p.w/2+2 && Math.abs(y1+s*(y2-y1)-p.y) < p.h/2+2) return true;
    return false;
  }
  /* ce que coûte une place : loin de l'astre, hors du cadre, sur une autre étiquette ou sur un astre */
  function cout(x, y, w, h, a, i, pris){
    let k = 40*Math.max(0, w/2+5-x, x+w/2+5-W, h/2+5-y, y+h/2+5-H);
    for(const p of pris){
      if(Math.abs(p.x-x) < (p.w+w)/2+5 && Math.abs(p.y-y) < (p.h+h)/2+4) k += 900;
      if(coupe(a.x, a.y, x, y, p) || coupe(p.a.x, p.a.y, p.x, p.y, {x, y, w, h})) k += 220;      // un trait ne passe pas derrière une étiquette
    }
    const S = A[0]; if(i){ if((a.x-S.x)*(x-a.x) < -4*Math.abs(a.x-S.x)) k += 34; }                 // plutôt vers l'extérieur
    if(Math.abs(x-S.x) < w/2+S.r*1.6 && y > S.y) k += 70;                                          // le mécanisme reste visible
    A.forEach((b, j) => {
      if(!b) return;
      if(Math.hypot(Math.max(0, Math.abs(b.x-x)-w/2), Math.max(0, Math.abs(b.y-y)-h/2)) < b.r+3) k += 260;
      if(j===i) return;
      const dx = x-a.x, dy = y-a.y, u = Math.max(0, Math.min(1, ((b.x-a.x)*dx+(b.y-a.y)*dy)/(dx*dx+dy*dy)));   // le trait ne passe pas sur un autre astre
      if(Math.hypot(a.x+u*dx-b.x, a.y+u*dy-b.y) < b.r) k += 60;
    });
    return k;
  }
  function place(){
    const pris = []; let bouge = false;
    E.forEach((o, i) => { for(const n of [o.e, o.t]) n.classList.toggle('la', !!A[i]); if(!A[i]) o.x = undefined; });
    if(cotes){
      const h = E[0].e.offsetHeight;
      for(const s of [-1, 1]){
        let bas = 0; const L = E.map((o, i) => i).filter(i => A[i] && cotes[i]===s).sort((i, j) => A[i].y-A[j].y);
        for(const i of L){
          const o = E[i], a = A[i], w = o.w ||= o.e.offsetWidth, x = W/2+s*Math.min(W/2-5-w/2, H*.37+w/2); if(o.y===undefined || o.x===undefined) o.y = Math.max(a.y, bas+h/2+7, h/2+6); o.x = x; bas = o.y+h/2;   // la place est choisie une fois pour toutes
          o.e.style.transform = `translate(${x-w/2}px,${o.y-h/2}px)`; const t = {x1:x-s*w/2, y1:o.y, x2:a.x, y2:a.y}; for(const n in t) o.t.setAttribute(n, t[n]);
        }
      }
      return false;
    }
    const ordre = E.map((o, i) => i).filter(i => A[i]).sort((i, j) => A[j].y-A[i].y);
    for(const i of ordre){
      const o = E[i], a = A[i], w = o.w ||= o.e.offsetWidth, h = o.h ||= o.e.offsetHeight; let mieux = Infinity, X = 0, Y = 0, garde = 0;
      CHOIX.forEach(([d, t], c) => {
        const x = a.x+Math.cos(t)*(a.r+d+w/2), y = a.y+Math.sin(t)*(a.r+d+h/2), k = d*1.2+(Math.sin(t)>0 ? 16 : 0)-(c===o.c ? 16 : 0)+cout(x, y, w, h, a, i, pris);
        if(k < mieux){ mieux = k; X = x; Y = y; garde = c; }
      });
      o.c = garde; pris.push({x:X, y:Y, w, h, a});
      if(o.x===undefined){ o.x = X; o.y = Y; }
      o.x += (X-o.x)*.16; o.y += (Y-o.y)*.16;
      if(Math.hypot(X-o.x, Y-o.y) > .4) bouge = true; else { o.x = X; o.y = Y; }
      o.e.style.transform = `translate(${o.x-w/2}px,${o.y-h/2}px)`;
      const bx = Math.max(o.x-w/2, Math.min(o.x+w/2, a.x)), by = Math.max(o.y-h/2, Math.min(o.y+h/2, a.y)), L = Math.hypot(bx-a.x, by-a.y) || 1, f = Math.min(1, a.r/L);
      o.t.setAttribute('x1', a.x+(bx-a.x)*f); o.t.setAttribute('y1', a.y+(by-a.y)*f); o.t.setAttribute('x2', bx); o.t.setAttribute('y2', by);
    }
    return bouge;
  }
  const encore = () => { image = 0; if(z.offsetWidth && place()) image = requestAnimationFrame(encore); };
  return (P, w, h) => {
    if(w!==W || h!==H) E.forEach(o => { o.x = undefined; o.w = o.h = 0; });
    A = P.slice(1).some(Boolean) ? P : []; W = w; H = h;
    if(!image) image = requestAnimationFrame(encore);
  };
}
