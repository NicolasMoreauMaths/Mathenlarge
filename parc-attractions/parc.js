/* ══════════ LE PARC D'ATTRACTIONS ══════════
   Scène des feuilles 4eme_ch10_exercice1.html (jour : le chantier) et 4eme_ch10_exercice2.html (nuit : le parc s'allume).
   Images et places : plan.js (fabriqué par atelier/assemble.py). Mode d'emploi : LISEZMOI.md.

   const parc = new Parc('jour', PAS);       une scène ; PAS = l'étape du parc (0 à 18) après 0, 1, 2… questions réussies
   parc.vue(canvas, zone)                    dessine la scène dans un canvas ; zone = [x, y, largeur] ou rien pour tout le parc
   parc.etape(n)                             affiche l'étape n, sans animation
   parc.reussite(n)                          passe à l'étape n avec l'animation
   parc.part({vitesse, temps, fin})          le train fait un tour ; temps(t) est appelé avec les secondes du trajet
   parc.train(t)                             place le train à l'instant t                                                   */
class Parc {
  static D = 'parc-attractions/';
  static CIEL = 70;                                       // un peu de ciel au-dessus de l'image
  static calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  static images = {};
  static image(f){                                        // chaque image n'est chargée qu'une fois
    return Parc.images[f] ||= new Promise((ok, non) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => { delete Parc.images[f]; non(new Error(f)); }; i.src = Parc.D+f; });
  }
  static hauteur(t){                                      // hauteur du train (m) à l'instant t (s)
    const H = PLAN.hauteur, k = Math.max(0, Math.min(H.length-1, t*4)), i = Math.min(H.length-2, Math.floor(k)); return H[i]+(H[i+1]-H[i])*(k-i);
  }

  constructor(mode, pas = Array.from({length:19}, (_, i) => i)){
    Object.assign(this, {mode, pas, total:pas[pas.length-1], n:0, vues:[], pret:{}, k:0, gens:0, instant:null, course:null, anim:null, fond:null, fete:false, t0fete:0, feux:[], suite:Promise.resolve(), tirage:0});
    this.toile = document.createElement('canvas'); this.toile.width = PLAN.L; this.toile.height = PLAN.H+Parc.CIEL; this.c = this.toile.getContext('2d');
  }
  get nuit(){ return this.mode==='nuit'; }
  fichier(n){ return `${this.mode}-${String(n).padStart(2,'0')}.webp`; }
  charge(cle, f){ if(this.pret[cle]) return Promise.resolve(this.pret[cle]); return Parc.image(f).then(i => (this.pret[cle] = i, this.dessine(), i)); }

  /* ── ce qui est affiché ── */
  vue(canvas, zone){
    const v = {canvas, c:canvas.getContext('2d'), zone:Parc.cadre(zone), vers:null, visible:true}; this.vues.push(v);
    if('IntersectionObserver' in window) new IntersectionObserver(e => { v.visible = e[e.length-1].isIntersecting; if(v.visible) this.dessine(); }, {rootMargin:'80px'}).observe(canvas);
    this.dessine(); return v;
  }
  oublie(canvas){ this.vues = this.vues.filter(v => v.canvas!==canvas); }
  static cadre(z){ return z ? [z[0], z[1]+Parc.CIEL, z[2]] : [0, 0, PLAN.L]; }
  zoome(v, zone, duree = 900){ v.vers = {de:v.zone, a:Parc.cadre(zone), t0:performance.now(), duree:Parc.calme ? 1 : duree}; this.tourne(); }

  async prepare(){                                        // le train et la file, dès qu'on en a besoin
    const P = PLAN[this.mode], L = [];
    if(this.nuit || this.n>=13) L.push(this.charge('quai', P.quai.src));
    if(this.nuit || this.n>=this.total) L.push(this.charge('file', P.file.src));
    return Promise.all(L);
  }
  async pistes(){ const P = PLAN[this.mode]; return Promise.all(P.tour.src.map((f, i) => this.charge('tour'+i, f))); }
  async attractions(){ return this.charge('rondes', PLAN[this.mode].rondes.src); }

  suivante(n){ return this.pas[this.pas.indexOf(n)+1]; }     // l'étape d'après, à charger d'avance
  etape(n){
    this.tirage++; this.occupe = false; this.suite = Promise.resolve(); this.course = this.anim = this.fond = null; this.instant = null; this.fete = false; this.feux = [];
    this.n = n; this.k = n; this.gens = this.nuit ? 2*(n%3) : 0; this.prepare();
    const id = this.tirage; return this.charge('e'+n, this.fichier(n)).then(() => { if(id===this.tirage){ this.dessine(); if(n<this.total) Parc.image(this.fichier(this.suivante(n))).catch(() => {}); } }, () => {});
  }
  reussite(n){
    const veille = this.pas[this.pas.indexOf(n)-1];       // l'étape d'avant
    if(Parc.calme || veille!==this.n) { const p = this.etape(n); if(n===this.total) p.then(() => this.fini()); return p; }
    if(this.occupe) this.etape(veille);                      // l'élève va plus vite que l'animation : on rattrape
    const id = this.tirage, avant = this.n; this.n = n; this.occupe = true; this.prepare(); if(this.nuit && n%3===0 || n===this.total) this.pistes();
    const ici = () => id===this.tirage;
    return this.suite = this.suite.then(async () => {
      const image = await this.charge('e'+n, this.fichier(n)); if(!ici()) return;
      if(n<this.total) Parc.image(this.fichier(this.suivante(n))).catch(() => {});
      this.fond = {de:this.pret['e'+avant], a:image, t0:performance.now()}; this.tourne();
      if(this.nuit){                                      // deux ou quatre personnes quittent la file et montent dans le train
        await this.prepare(); if(!ici()) return;
        await new Promise(ok => { this.anim = {de:avant, a:n, t0:performance.now(), ok}; this.tourne(); }); if(!ici()) return;
        this.gens = 2*(n%3||3); this.dessine();
        if(n%3===0){ await Parc.attends(500); if(!ici()) return; await this.part({vitesse:2.6}); if(!ici()) return; this.gens = 0; }
      } else await Parc.attends(650);
      if(!ici()) return; this.occupe = false; if(n===this.total) this.fini();
    }).catch(() => { if(ici()) this.occupe = false; });
  }
  static attends(ms){ return new Promise(ok => setTimeout(ok, ms)); }

  /* ── le tour de train ── */
  async part({vitesse = 2, temps, fin} = {}){
    const id = this.tirage; await this.pistes(); if(id!==this.tirage) return;
    await new Promise(ok => { this.course = {t0:performance.now(), vitesse, temps, ok}; this.tourne(); });
    if(fin) fin();
  }
  train(t){ this.course = null; this.instant = t; this.pistes().then(() => this.dessine()); }
  async fini(){                                           // tout est réussi : le parc est en marche
    const id = this.tirage; if(Parc.calme) return this.dessine();
    await Promise.all([this.pistes(), this.attractions(), this.prepare()]).catch(() => {}); if(id!==this.tirage) return;
    this.fete = true; this.t0fete = performance.now(); this.tourne();
    while(id===this.tirage){ this.gens = 6; await Parc.attends(1200); if(id!==this.tirage) return; await this.part({vitesse:2.6}); await Parc.attends(1500); }
  }

  /* ── une image de l'animation ── */
  tourne(){ if(this.enCours) return; this.enCours = true; const pas = () => { const encore = this.avance(performance.now()); this.dessine(); if(encore) requestAnimationFrame(pas); else this.enCours = false; }; requestAnimationFrame(pas); }
  avance(t){
    let vif = this.fete;
    if(this.fond){ if(t-this.fond.t0>=700) this.fond = null; else vif = true; }
    if(this.anim){ const f = Math.min(1, (t-this.anim.t0)/(1500*(this.anim.a-this.anim.de))); this.k = this.anim.de+(this.anim.a-this.anim.de)*f; this.gens = Math.max(this.gens, 2*(Math.floor(this.k+1e-6)-3*Math.floor(this.anim.de/3))); if(f>=1){ const ok = this.anim.ok; this.anim = null; ok(); } else vif = true; }
    if(this.course){ const s = Math.min(PLAN.duree, (t-this.course.t0)/1000*this.course.vitesse), C = this.course; this.instant = s; if(C.temps) C.temps(s); if(s>=PLAN.duree){ this.course = null; this.instant = null; C.ok(); } else vif = true; }
    for(const v of this.vues) if(v.vers){ const f = Math.min(1, (t-v.vers.t0)/v.vers.duree), e = f*f*(3-2*f); v.zone = v.vers.a.map((a, i) => v.vers.de[i]+(a-v.vers.de[i])*e); if(f>=1) v.vers = null; else vif = true; }
    if(this.fete && this.nuit) this.artifice(t);
    return vif;
  }
  pose(image, f){ if(image && f && f[2]) this.c.drawImage(image, f[0], f[1], f[2], f[3], f[4], f[5]+Parc.CIEL, f[2], f[3]); }
  dessine(){
    if(!this.vues.some(v => v.visible)) return;
    const c = this.c, P = PLAN[this.mode], y0 = Parc.CIEL, t = performance.now(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, this.toile.width, this.toile.height);
    const f = this.fond, base = this.pret['e'+this.n] || this.dernier; if(this.pret['e'+this.n]) this.dernier = base;   // l'image suivante n'est pas encore arrivée : on garde celle d'avant
    if(f && f.de && f.a){ c.drawImage(f.de, 0, y0); c.globalAlpha = Math.min(1, (t-f.t0)/700); c.drawImage(f.a, 0, y0); c.globalAlpha = 1; } else if(base) c.drawImage(base, 0, y0);
    if(this.fete && this.pret.rondes) for(const a of ['roue','manege']){
      const R = P.rondes[a], i = Math.floor((t-this.t0fete)/(a==='roue' ? 150 : 95))%R.f.length, b = 3, x = R.x+b, y = R.y+y0+b, l = R.l-2*b, h = R.h-2*b;   // b : le bord, abîmé par la compression
      c.clearRect(x, y, l, h); c.drawImage(this.pret.rondes, R.f[i][0]+b, R.f[i][1]+b, l, h, x, y, l, h);
    }
    if(this.nuit || this.n>=13 || this.instant!==null){
      if(this.instant!==null && this.pret.tour0){ const i = this.trame(this.instant), F = P.tour.f[i]; this.pose(this.pret['tour'+F[6]], F); }
      else this.pose(this.pret.quai, P.quai.f[this.gens/2]);
    }
    if(this.pret.file && !this.sansFile) this.pose(this.pret.file, this.nuit ? P.file.f[Math.round(Math.min(18, this.k)*4)] : this.n>=this.total ? P.file.f[0] : null);
    if(this.feux.length) this.etincelles();
    for(const v of this.vues) if(v.visible){ const [x, y, l] = v.zone, W = v.canvas.width, H = v.canvas.height; v.c.clearRect(0, 0, W, H); v.c.drawImage(this.toile, x, y, l, l*H/W, 0, 0, W, H); }
  }
  trame(t){ const T = PLAN.instants; let a = 0, b = T.length-1; while(b-a>1){ const m = a+b>>1; if(T[m]<=t) a = m; else b = m; } return t-T[a]<T[b]-t ? a : b; }

  /* ── le feu d'artifice, derrière le parc ── */
  artifice(t){
    if(!this.prochain || t>this.prochain){ this.prochain = t+500+Math.random()*900; const C = ['#ffd21f','#ff6b8b','#6fd6ff','#9dffb0','#c9a2ff'], co = C[Math.floor(Math.random()*C.length)], x = 380+Math.random()*900, y = 60+Math.random()*150, r = 80+Math.random()*70;
      this.feux.push({x, y, t0:t, co, g:Array.from({length:46}, (_, i) => { const a = i*Math.PI*2/46, v = r*(i%2 ? 1 : .62)*(.92+Math.random()*.16); return [Math.cos(a)*v, Math.sin(a)*v]; })}); }
    this.feux = this.feux.filter(f => t-f.t0<1900);
  }
  etincelles(){
    const c = this.c, t = performance.now(); c.globalCompositeOperation = 'destination-over'; c.lineCap = 'round'; c.lineWidth = 4;
    for(const f of this.feux){ const s = (t-f.t0)/1900, e = 1-Math.pow(1-s, 3), q = Math.max(0, e-.12), g = 46*s*s; c.strokeStyle = f.co; c.globalAlpha = Math.max(0, 1-s*s*1.1); c.beginPath(); for(const [a, b] of f.g){ c.moveTo(f.x+a*q, f.y+b*q+g); c.lineTo(f.x+a*e, f.y+b*e+g); } c.stroke(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
}
