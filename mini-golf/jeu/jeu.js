import { Scene } from './scene.js';
import { simuler, longueurVers, dist, coup, exact } from './physique.js';
import { Regle } from './regle.js';
import { PARCOURS, FINAL, creer, ENVOL, hasard, n } from './trous.js';
import { Son } from './son.js';
import { icone } from './icones.js';
import { CLASSES, HAUTS, lire, garder, effacer, crediter, possede, total, toutes, ouvert, cleJour, graineDe } from './etat.js';
import { RAYONS } from './vestiaire.js';
const $ = s => document.querySelector(s), MUSIQUE = { '6e': 'jardin', '5e': 'neige', '4e': 'plage', '3e': 'nuit' }, PAR = 2, MAX = 6, PUTT = 5;
const tex = s => s.replace(/ ([?!:;])/g, '\u00a0$1').replace(/(\d) m(?![\wé])/g, '$1\u00a0m').replace(/\$([^$]+)\$/g, (_, m) => katex.renderToString(m, { throwOnError: false, displayStyle: false }));
const pause = ms => new Promise(r => setTimeout(r, ms)), alea = () => Math.random() * 2 ** 31 | 0;
const tactile = matchMedia('(pointer: coarse)'), et = (k, m = 3) => `<span class="etoiles" role="img" aria-label="${k} étoile${k > 1 ? 's' : ''} sur ${m}">${[...Array(m)].map((_, i) => `<i class="${i < k ? 'oui' : ''}">${icone('etoile')}</i>`).join('')}</span>`;

const leTrou = o => o.i === 9 ? FINAL[o.c] : PARCOURS[o.c].trous[o.i];
class Jeu {
  async lancer() {
    this.x = lire(); this.son = new Son(this.x.reglages); this.scene = new Scene($('#toile')); this.scene.apres = () => this.etiquettes(); this.scene.tenue = this.x.tenue; this.scene.fx.trace = this.x.tenue.trace;
    $('#b-site').innerHTML = icone('maison') + '<span>mathenlarge</span>'; $('#b-retour').innerHTML = icone('gauche') + '<span>Parcours</span>'; $('#b-reglages').innerHTML = icone('reglages'); $('#b-dessus').innerHTML = icone('dessus'); $('#b-dessus').setAttribute('aria-label', 'Vue de dessus'); $('#b-dessus').title = 'Vue de dessus';
    const on = () => this.son.demarrer(); addEventListener('pointerdown', on, { capture: true }); addEventListener('keydown', on, { capture: true }); window.mlSonAuLancement?.(on);
    $('#b-retour').onclick = () => { this.clic(); this.accueil(); }; $('#b-reglages').onclick = () => { this.clic(); this.reglages(); }; $('#b-carte').onclick = () => { this.clic(); this.carte(); };
    $('#b-dessus').onclick = () => { this.clic(); this.scene.haut = !this.scene.haut; $('#b-dessus').setAttribute('aria-pressed', this.scene.haut); this.scene.cadrer(); };
    this.toucher(); addEventListener('resize', () => this.marges()); addEventListener('keydown', e => this.touche(e)); $('#fenetre').addEventListener('click', e => { if (e.target.id === 'fenetre') e.target.close(); });
    crediter(this.x); await Promise.all([this.scene.charger(k => { $('#charge i i').style.width = k * 100 + '%'; }), document.fonts.load('700 20px Outfit'), document.fonts.load('20px "Lilita One"')]);
    this.accueil(); $('#charge').classList.add('fini'); setTimeout(() => $('#charge').remove(), 700);
  }
  clic() { this.son.fx('clic', .7); }

  /* ── Accueil ── */
  accueil() {
    this.jeton = {}; this.P = null; this.phase = null; $('#vestiaire').hidden = true; this.scene.zoom = null; $('#pupitre').hidden = true; $('#titre').hidden = $('#b-carte').hidden = $('#b-dessus').hidden = $('#b-retour').hidden = true; $('#b-site').hidden = false; document.body.className = 'accueil'; $('#calque').innerHTML = ''; this.E = [];
    const x = this.x, c0 = x.suite?.classe || '6e'; this.fond(c0);
    const jour = cleJour(), A = $('#accueil'); A.hidden = false;
    A.innerHTML = `<h1>Mini-golf</h1><p class="chapeau">Calcule ton coup, recule ton club, et frappe au bon moment.</p><div class="parcours">${CLASSES.map(c => { const s = total(x, c), nb = x.etoiles[c].filter(Boolean).length; return `<article class="carte ${MUSIQUE[c]}"><button type="button" class="grand" data-c="${c}"><img src="images/${MUSIQUE[c]}.webp" alt="" width="720" height="450"><span class="classe">${c}</span><b>${PARCOURS[c].nom}</b><span class="avance"><i>${icone('etoile')}</i>${s} / 30</span><span class="go">${nb === 0 ? 'Jouer' : nb < 10 ? 'Continuer' : 'Rejouer'}${icone('suite')}</span></button><button type="button" class="jour" data-j="${c}">${icone('jour')}<span>Parcours du jour</span>${x.jours[jour + c] ? `<em>${x.jours[jour + c]} coups</em>` : ''}</button></article>`; }).join('')}</div><div class="outils"><button type="button" class="outil" id="b-golfeur"><img src="images/vestiaire/perso-${x.tenue.perso}.webp" alt="" width="128" height="128"><span>Mon golfeur</span>${this.neufs() ? `<em>${this.neufs()}</em>` : ''}</button><button type="button" class="outil" id="b-succes">${icone('medaille')}<span>Mes succès</span><small>${HAUTS.filter(h => x.succes.includes(h[0])).length} / ${HAUTS.length}</small></button><button type="button" class="duo" aria-pressed="${!!this.duo}">${icone('deux')}<span>${this.duo ? 'À deux sur cet appareil' : 'Jouer à deux sur cet appareil'}</span></button></div>`; $('#b-golfeur').onclick = () => { this.clic(); this.vestiaire(); }; $('#b-succes').onclick = () => { this.clic(); this.succes(); };
    A.querySelectorAll('.grand').forEach(b => { b.onclick = () => { this.clic(); this.partir(b.dataset.c, 'parcours'); }; b.onpointerenter = () => this.fond(b.dataset.c); }); A.querySelectorAll('.jour').forEach(b => { b.onclick = () => { this.clic(); this.partir(b.dataset.j, 'jour'); }; });
    const d = A.querySelector('.duo'); d.onclick = () => { this.clic(); this.duo = !this.duo; d.setAttribute('aria-pressed', this.duo); d.querySelector('span').textContent = this.duo ? 'À deux sur cet appareil' : 'Jouer à deux sur cet appareil'; };
  }
  fond(c) { if (this.fondC === c && !this.P) return; this.fondC = c; const S = this.scene; S.marges = { h: 0, b: 0, g: 0, d: 0 }; S.focus = null; S.libre = true; S.haut = false; S.installer(creer(c, { '6e': 7, '5e': 7, '4e': 7, '3e': 5 }[c], 12)); this.son.musique(MUSIQUE[c]); }
  partir(classe, mode) {
    const x = this.x; let L; if (mode === 'jour') { const k = cleJour() + classe, h = hasard(graineDe(k)), sac = CLASSES.slice(0, CLASSES.indexOf(classe) + 1).flatMap(c => [...Array(9)].map((_, i) => ({ c, i }))), pris = []; while (pris.length < 9) { const o = sac.splice(h.e(0, sac.length - 1), 1)[0]; pris.push(o); } L = pris.sort((a, b) => a.i - b.i || a.c.localeCompare(b.c)).map(o => ({ ...o, g: h.e(1, 1e9) })); }
    else L = [...Array(10)].map((_, i) => ({ c: classe, i }));
    this.P = { classe, mode, trous: L, scores: this.duo ? [[], []] : [[]], duo: !!this.duo, j: 0, k: 0 };
    if (mode === 'parcours' && !this.duo) { const s = x.suite?.classe === classe && x.suite; if (s) { this.P.k = s.k; this.P.scores = [s.scores]; } else { const i = [...Array(10).keys()].find(i => !x.etoiles[classe][i]); this.P.k = i ?? 0; } }
    $('#accueil').hidden = $('#vestiaire').hidden = true; document.body.className = 'jeu'; $('#b-retour').hidden = $('#b-carte').hidden = $('#b-dessus').hidden = $('#titre').hidden = false; $('#b-site').hidden = true; this.trou();
  }

  /* ── Un trou ── */
  trou(memes, neufs) {
    const P = this.P, o = P.trous[P.k], j = this.jeton = {}; this.coups = 0; this.aideVue = false; this.phase = 'calcul'; this.essai = 0; this.fantomes = []; this.actif = 0; this.v = 0; this.barres = 0; this.faux = 0; this.putts = 0; this.message = null; this.aide = false; this.fini = null; this.autres = !!neufs; this.pas3 = []; this.gains = null;
    const T = this.T = memes ? this.T : creer(o.c, o.i, o.g ? o.g + P.j * 7919 : alea()); this.pos = [...T.depart];
    if (T.etapes) this.annoncer(T.nom); this.son.musique(MUSIQUE[o.c]); const S = this.scene; S.focus = null; S.libre = false; S.haut = false; $('#b-dessus').setAttribute('aria-pressed', false); this.preparerEtiquettes(); this.dessiner(); this.marges(true); S.installer(T, P.duo ? (P.j ? (this.x.tenue.perso === 'e' ? 'f' : 'e') : this.x.tenue.perso) : null); S.poserBalle(P.j, T.depart); this.preparerEtiquettes(); this.viser();
    this.titre(); if (P.duo) this.annoncer(`Joueur ${P.j + 1}`, P.j ? 'bleu' : 'rouge'); return j;
  }
  /** Trou final : la machine emporte la balle, et une autre notion commence sur la piste suivante */
  async etape() {
    const S = this.scene, j = this.jeton, N = this.T.etapes[this.T.etape + 1]; this.phase = 'roule'; $('#pupitre').classList.add('attend'); $('#calque').innerHTML = ''; this.E = []; S.libre = true; S.haut = false;
    await S.transporter(N, (q, f = 1) => q === 'canon' ? (this.son.fx('mur', 1.6, .4), this.son.fx('eau', .6, .5)) : this.son.fx(q, f)); if (j !== this.jeton) return;
    this.T = N; this.phase = 'calcul'; this.fantomes = []; this.actif = 0; this.v = 0; this.barres = this.faux = this.putts = this.essai = 0; this.message = null; this.aide = false; this.fini = null; this.pos = [...N.depart]; this.jeton = {};
    S.libre = false; S.haut = false; this.dessiner(); this.marges(true); S.installer(N, S.duo, true); S.poserBalle(this.P.j, N.depart); this.preparerEtiquettes(); this.viser(); this.titre();
  }
  titre() { const P = this.P, T = this.T; $('#titre').innerHTML = `<b>${T.etapes ? 'Final' : `Trou ${P.k + 1}`}</b><span>${T.nom}</span>${T.etapes ? `<i class="pas" role="img" aria-label="Coup ${T.etape + 1} sur 3">${[0, 1, 2].map(i => `<i class="${i < T.etape ? 'fait' : i === T.etape ? 'ici' : ''}"></i>`).join('')}</i>` : ''}${P.duo ? `<em class="${P.j ? 'bleu' : 'rouge'}">Joueur ${P.j + 1}</em>` : ''}`; $('#b-carte').innerHTML = `${icone('golf')}<span>${this.coups} coup${this.coups > 1 ? 's' : ''}</span>`; $('#b-carte').setAttribute('aria-label', `${this.coups} coups. Voir la carte de score`); }
  marges(net) { if (!this.T || !this.P) return; const S = this.scene, p = $('#pupitre').getBoundingClientRect(), cote = innerWidth > innerHeight && innerWidth > 720; S.marges = cote ? { h: 74, b: 18, g: 18, d: p.width + 30 } : { h: 66, b: innerHeight - p.top + 8, g: 8, d: 8 }; if (S.T === this.T) S.cadrer(net === true); }
  annoncer(t, c = '') { const a = $('#annonce'); a.innerHTML = `<b class="${c}">${t}</b>`; a.classList.remove('on'); void a.offsetWidth; a.classList.add('on'); }

  /* ── Pupitre ── */
  champ() { const T = this.T; if (T.vise === 'angle') return ['Angle', '°']; if (T.long !== 'calcul') return null; return T.unite === 'ressort' ? ['Réglage', ''] : [T.unite === 'force' ? 'Force' : 'Longueur', 'm']; }
  pret() { const T = this.T; return (T.vise !== 'image' || (T.pas || 1) === this.fantomes.filter(Boolean).length) && (!this.champ() || this.nombre() > 0); }
  nombre() { return this.v; }
  /** L'aide sous la jauge : elle ne parle que du geste, jamais du calcul */
  geste() { const T = this.T, k = T.pas || 1; if (T.vise === 'image' && this.fantomes.filter(Boolean).length < k) return ''; if (this.champ() && !this.v) return T.vise === 'angle' ? 'Fais glisser la jauge pour tourner le club.' : 'Tire le club en arrière depuis la balle, puis ajuste avec la jauge.'; return T.mobiles.length ? T.mobiles[0].type === 'barriere' ? 'Frappe quand la barrière te laissera passer.' : 'Frappe quand la voie sera libre.' : 'Touche la balle, ou le bouton, pour frapper.'; }
  dessiner() {
    const T = this.T, p = $('#pupitre'); p.hidden = false; p.className = this.phase + ((this.vuT === this.jeton && this.vuP === this.phase) ? ' calme' : ''); this.vuT = this.jeton; this.vuP = this.phase; if (this.phase === 'fini') return this.bilan();
    const k = T.pas || 1, tous = this.fantomes.filter(Boolean).length === k, etape = T.vise === 'image' && T.long === 'calcul', f = etape && !tous ? null : this.champ(); let h = '';   // au doigt : les fantômes d'abord, le calcul ensuite
    if (this.phase === 'putt') h = `${this.message ? `<div class="mot">${icone('attention')}<p>${tex(this.message)}</p></div>` : ''}<p class="consigne">${T.cache ? 'Le trou est toujours caché.' : 'Tire en arrière depuis la balle, puis relâche.'}</p><div class="bas"><button type="button" class="second" id="b-refaire">${icone('rejouer')}<span>Refaire le calcul</span></button></div>`;
    else {
      h = `${this.message ? `<div class="mot doux">${icone('attention')}<p>${this.message}</p></div>` : ''}${etape && tous ? '' : `<p class="notion">${T.notion}</p>`}<p class="texte">${tex(T.texte)}</p>`;
      if (T.donnees) h += `<p class="donnees">${T.donnees.map(d => `<span>${tex(d)}</span>`).join('')}</p>`;
      if (this.aide) h += `<div class="indice">${icone('indice')}<p>${tex(T.indice)}</p></div>`;
      if (T.vise === 'image') h += `<div class="fantomes">${[...Array(k)].map((_, i) => `<button type="button" data-f="${i}" aria-pressed="${i === this.actif}" class="${this.fantomes[i] ? 'pose' : ''}">${icone(this.fantomes[i] ? 'fait' : 'drapeau')}<span>${k > 1 ? (i ? '2e fantôme' : '1er fantôme') : T.nomImage || 'Fantôme'}</span></button>`).join('')}<small ${etape && tous ? 'hidden' : ''}>${this.fantomes[this.actif] ? 'Glisse-le si besoin.' : 'Touche un point du quadrillage.'}</small></div>`;
      if (f) h += '<div class="jauge"></div>'; h += `<p class="geste">${this.geste()}</p>`;
      h += `<div class="bas">${this.aide ? '' : `<button type="button" class="second rondin" id="b-indice" aria-label="Indice">${icone('indice')}<span>Indice</span></button>`}${T.rapporteur ? `<button type="button" class="second rondin" id="b-loupe" aria-label="Agrandir le rapporteur" title="Agrandir" aria-pressed="${!!this.scene.focus}">${icone('loupe')}</button>` : ''}<button type="button" class="frapper" id="b-frapper" ${this.pret() ? '' : 'disabled'}>${icone('golf')}<span>Frapper</span></button></div>`;
    }
    p.innerHTML = h; document.body.classList.toggle('avec-calc', !!T.calc && this.phase === 'calcul'); if (T.calc && !this.calcCharge) { this.calcCharge = true; const s = document.createElement('script'); s.src = '../calculatrice.js'; document.body.append(s); }
    p.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { this.actif = +b.dataset.f; this.clic(); this.dessiner(); this.montrerFantomes(); }; });
    const z = p.querySelector('.jauge'); this.regle = z && new Regle(z, { pas: T.vise === 'angle' ? 1 : .1, max: T.vise === 'angle' ? 180 : T.unite === 'ressort' ? 12 : 26, unite: f[1], nom: f[0] + (f[1] === 'm' ? ' en mètres' : f[1] ? ' en degrés' : ''), v: this.v, change: v => { this.v = v; this.maj(); }, son: gros => this.son.fx('clic', gros ? .5 : .16, gros ? 1 : 1.5) });
    const b = (id, f2) => { const e = $('#' + id); if (e) e.onclick = f2; };
    b('b-frapper', () => this.frapper()); b('b-indice', () => { this.clic(); this.aide = this.aideVue = true; this.dessiner(); this.marges(); }); b('b-refaire', () => { this.clic(); this.refaire(); });
    b('b-loupe', () => { this.clic(); const S = this.scene; if (S.focus) S.focus = null; else { const a = T.angle, c = [T.depart[0] + Math.cos(a) * 2.9, T.depart[1] + Math.sin(a) * 2.9]; S.focus = [c[0] - 1.35, c[1] - 1, c[0] + 1.35, c[1] + 1]; } S.cadrer(); this.dessiner(); });
  }
  maj() { const b = $('#b-frapper'), g = $('.geste'); if (b) b.disabled = !this.pret(); if (g) g.textContent = this.geste(); this.viser(); }
  /** Direction du coup, si l'élève la connaît déjà (null sinon : l'angle réglé ne se voit pas sur le terrain, ce serait donner la réponse) */
  direction() { const T = this.T; if (T.vise === 'angle') return null; if (T.vise === 'fixe') return T.angle; const G = this.fantomes[(T.pas || 1) - 1]; return G ? Math.atan2(G[1] - T.depart[1], G[0] - T.depart[0]) : null; }
  viser() { const T = this.T, S = this.scene; if (S.T !== T) return; if (this.phase !== 'calcul') return S.viser(); const a = this.direction(); S.armer(this.pos, a ?? 0, a == null ? null : T.long === 'calcul' ? Math.min(1, this.v / (T.unite === 'ressort' ? 8 : 20)) : .35); if (T.vise === 'image') { const G = this.fantomes[(T.pas || 1) - 1]; return S.viser(T.depart, G, 40); } if (T.vise === 'fixe' && !T.rayon) return S.viser(T.depart, [T.depart[0] + Math.cos(T.angle) * 2, T.depart[1] + Math.sin(T.angle) * 2]); S.viser(); }
  montrerFantomes() { for (let i = 0; i < (this.T.pas || 1); i++) this.scene.fantome(i, this.fantomes[i], i === this.actif); this.viser(); }

  /* ── Frapper ── */
  async frapper() {
    if (this.phase !== 'calcul' || !this.pret()) return; const T = this.T, S = this.scene, j = this.jeton, v = this.v, k = T.pas || 1; this.phase = 'roule'; $('#pupitre').classList.add('attend'); document.activeElement?.blur?.(); this.coups++; this.titre();
    let angle = T.angle, force = T.force, bon = true;
    if (T.vise === 'angle') { const juste = T.angle * 180 / Math.PI, e = v - juste; if (Math.abs(e) > T.tol) { bon = false; angle = (juste + Math.sign(e) * Math.max(Math.abs(e), Math.asin(.52 / T.force) * 180 / Math.PI)) * Math.PI / 180; } }   // un degré d'erreur se voit à peine : on montre la balle passer à côté
    if (T.vise === 'image') { bon = dist(this.fantomes[k - 1], T.images[k - 1]) < .01; if (!bon) { angle = this.direction(); force = Math.min(24, longueurVers(T, T.depart, angle) ?? dist(T.depart, this.fantomes[k - 1])); } }
    if (T.long === 'calcul') { bon &&= exact(T, v); if (!bon) force = (T.portee || (a => a))(v); }
    else if (T.portee) force = T.portee(T.force); if (bon && T.portee) force = T.portee(T.force);
    S.viser(); await S.elan(this.pos, angle, T.long === 'calcul' ? Math.min(1, v / 20) : .4); if (j !== this.jeton) return; this.son.fx('putt', .9); S.focus = null; S.libre = true; S.cadrer();
    if (force > ENVOL) { this.faux++; await S.envol(this.pos, angle); if (j !== this.jeton) return; return this.rate({ fin: 'eau', envol: true, p: T.depart }, v); }
    const R = coup(T, T.depart, angle, force, bon), fin = await S.jouer(R, force + (bon ? .5 : 0), (q, f = 1) => this.son.fx(q, f)); if (j !== this.jeton) return;
    if (fin === 'barre') return this.barre(); if (bon) return this.reussi(false); this.faux++; this.rate(R, v);
  }
  /** La balle a heurté ce qui bouge : le calcul n'est pas en cause, le réglage reste et on retente le geste. */
  async barre() {
    const S = this.scene, j = this.jeton, b = this.T.mobiles[0].type === 'barriere'; this.barres++; if (this.barres === 3) S.lent = .7; await pause(350); if (j !== this.jeton) return;
    this.phase = 'calcul'; this.message = `${b ? 'La barrière était baissée.' : 'La balle a été arrêtée en route.'} Ton réglage est gardé : attends le bon moment.`; this.pos = [...this.T.depart]; S.libre = false; S.poserBalle(this.P.j, this.pos); this.dessiner(); this.montrerFantomes(); this.marges();
  }
  raison(R, v) {
    const T = this.T, pres = (a, b) => Math.abs(a - b) <= Math.max(.06, Math.abs(b) * .006), k = T.pas || 1; if (R.envol) { const e = T.erreurs.find(e => pres(v, e.v)); return e ? e.m : 'La balle est partie hors du parcours. Ton résultat est beaucoup trop grand : compare-le aux longueurs du terrain.'; }
    if (T.vise === 'image') { const G = this.fantomes, juste = T.images.every((q, i) => dist(q, G[i]) < .01), f = (T.fauxImages || []).find(q => q.m && dist(q.p, G[k - 1]) < .01); if (f) return f.m; if (!juste && dist(G[k - 1], T.images[k - 1]) > .01) { if (k > 1 && dist(G[0], T.images[0]) > .01) return 'Le premier fantôme n\'est pas à sa place, et le deuxième en dépend. Reprends-le d\'abord.'; if (k > 1) return 'Le premier fantôme est bien placé. C\'est le deuxième qu\'il faut corriger.'; return T.pasBon ? T.pasBon : T.miroirs?.length ? 'Le fantôme n\'est pas le symétrique du trou. Vérifie deux choses : le trait qui les relie est-il perpendiculaire au mur bleu ? Sont-ils à la même distance du mur ?' : T.tunnels?.length ? 'Le fantôme n\'est pas à la bonne place. Il faut défaire le trajet du tunnel : partir du trou et suivre la flèche à l\'envers.' : 'Le fantôme n\'est pas à la bonne place. Vérifie sa distance au centre O, et l\'angle.'; } }
    const e = T.erreurs.find(e => pres(v, e.v)); if (e && !(T.vise === 'image' && T.long !== 'calcul')) return e.m; if (T.vise === 'angle') return v > 180 ? 'Un angle comme celui-ci mesure moins de 180°.' : `L'angle est trop ${v < T.angle * 180 / Math.PI ? 'petit' : 'grand'}.`;
    if (R.bord) return `Tout près, mais la balle reste au bord : elle a roulé un peu ${R.bord < 0 ? 'moins' : 'plus'} qu'il ne faut.${Math.abs(T.force * 10 - Math.round(T.force * 10)) > 1e-6 ? ' Vérifie ton arrondi au dixième.' : ' Il faut la valeur exacte.'}`; const vrai = T.portee ? T.portee(v) : v; return vrai < T.force * (T.portee ? 0 : 1) || (T.portee && v < T.force) ? 'Trop court : la balle s\'arrête avant le trou.' : 'Trop long : la balle passe au-dessus du trou sans tomber.';
  }
  async rate(R, v) {
    const S = this.scene, jt = this.jeton; if (S.focus && !S.vite) { await pause(900); if (jt !== this.jeton) return; } S.focus = null; S.cadrer(); this.son.fx('faux', .5); const m = this.raison(R, v); this.message = R.fin === 'eau' && !R.envol ? 'Dans l\'eau ! ' + m : m;
    if (this.faux + this.putts >= MAX) return this.ramasser(); if (R.fin === 'eau') { S.poserBalle(this.P.j, this.T.depart); this.pos = [...this.T.depart]; } else this.pos = [...R.p];
    this.phase = 'putt'; $('#pupitre').classList.remove('attend'); this.dessiner(); this.marges(); S.golfeur.decu(); if (!S.vite) { await pause(1500); if (jt !== this.jeton || this.phase !== 'putt' || this.tir) return; } if (!this.T.cache) this.pretAuPutt();
  }
  refaire() { const S = this.scene; this.phase = 'calcul'; this.pos = [...this.T.depart]; S.libre = false; S.poserBalle(this.P.j, this.pos); S.viser(); this.message = null; this.dessiner(); this.montrerFantomes(); this.marges(); }
  /** Le golfeur marche jusqu'à la balle et se place pour finir au putter */
  pretAuPutt() { const V = this.T.jumelle ? 0 : Math.atan2(this.T.trou[1] - this.pos[1], this.T.trou[0] - this.pos[0]); this.scene.armer(this.pos, this.tir?.a ?? V, this.tir ? .05 + this.tir.f / PUTT * .3 : .05); }
  async putter(angle, force) {
    const T = this.T, S = this.scene, j = this.jeton; this.phase = 'roule'; S.viser(); $('#pupitre').classList.add('attend'); this.coups++; this.putts++; this.titre(); await S.elan(this.pos, angle, .12 + force / PUTT * .3); if (j !== this.jeton) return; this.son.fx('putt', .7); const R = simuler(T, this.pos, angle, force), arret = await S.jouer(R, force, (q, f = 1) => this.son.fx(q, f)); if (j !== this.jeton) return; if (arret === 'barre') { R.fin = 'eau'; this.message = 'La balle a été arrêtée en route. Elle revient à sa place.'; await pause(300); if (j !== this.jeton) return; }
    if (R.fin === 'trou') return this.reussi(true); if (this.faux + this.putts >= MAX) return this.ramasser(); if (R.fin === 'eau') S.poserBalle(this.P.j, this.pos); else this.pos = [...R.p]; this.phase = 'putt'; $('#pupitre').classList.remove('attend'); this.dessiner(); if (!T.cache) this.pretAuPutt();
  }
  ramasser() { this.finir(0); }
  /** 3 étoiles : le bon réglage tout de suite, et un seul essai de plus pour le bon moment. 1 : fini au putter, ou après bien des essais. */
  reussi(putt) { this.finir(putt || this.faux > 2 ? 1 : !this.faux && this.barres < 2 ? 3 : 2); }
  async finir(e) {
    const jt = this.jeton, S = this.scene; S.reveler(); if (e && !S.vite) { await pause(900); if (jt !== this.jeton) return; } S.focus = null; S.cadrer();
    const P = this.P, x = this.x, o = P.trous[P.k], T = this.T, etapes = T.etapes; if (!e) S.golfeur.decu(); this.phase = 'fini'; this.fini = e; this.noter(e, o);
    if (etapes) { this.pas3[T.etape] = e; if (T.etape < 2) { this.garderGains(crediter(x)); garder(x); this.titre(); if (e >= 2) this.son.fx('bravo', .5); this.annoncer(e >= 2 ? 'Dans le mille !' : e ? 'Dans le trou' : 'Balle ramassée'); this.dessiner(); this.marges(); return; } this.fini = e = Math.max(1, Math.min(...this.pas3)); for (let i = 0; i < 4; i++) setTimeout(() => { if (jt === this.jeton) { S.confettis([T.machine.p[0] + (i - 1.5) * 2, T.machine.p[1]]); this.son.fx('trou', .5, .8 + i * .15); } }, 300 + i * 420); }
    P.scores[P.j][P.k] = this.coups; this.titre();
    if (!P.duo && P.mode === 'parcours') { x.etoiles[o.c][o.i] = Math.max(x.etoiles[o.c][o.i] || 0, e || 1); x.suite = P.k < P.trous.length - 1 ? { classe: P.classe, k: P.k + 1, scores: P.scores[0] } : null; }
    this.garderGains(crediter(x)); garder(x);
    if (e >= 2) this.son.fx('bravo', .6); this.annoncer(etapes ? `${T.nom} : réussi !` : this.coups === 1 && e ? 'Trou en un !' : e >= 2 ? 'Dans le mille !' : e ? 'Dans le trou' : 'Balle ramassée'); this.dessiner(); this.marges(); if (e && !S.vite) for (let i = 0; i < e; i++) setTimeout(() => { if (jt === this.jeton) this.son.fx('pose', .8, 1 + i * .22); }, 260 + i * 230);
  }
  /** Ce que ce coup apporte aux succès de la vitrine */
  noter(e, o) {
    const T = this.T, F = this.x.faits, net = e >= 2 && !this.faux, un = net && !this.barres, plus = k => { F[k] = (F[k] || 0) + 1; }, L = T.mobiles || []; if (un) { if (!T.etapes) plus('un'); if (L.length > 1 || L[0]?.type === 'rondes') plus('slalom'); if (L.some(m => m.type === 'barriere')) plus('barriere'); }
    if (T.long === 'calcul' && Math.abs(T.force - Math.round(T.force)) > 1e-6) F.dix = net ? (F.dix || 0) + 1 : (F.dix || 0) >= 3 ? F.dix : 0; if (net && T.vise === 'image') F.fantomes = (F.fantomes || 0) + (T.pas || 1); if (net && T.vise === 'angle') plus('angles'); if (e >= 2 && this.faux) plus('effort'); if (e >= 2 && this.autres) plus('encore');
    if (!T.etapes && !this.P.duo && this.P.mode === 'parcours' && e >= 2) { const l = F.sans[o.c] ??= []; if (!this.aide && !this.aideVue && !l.includes(o.i)) l.push(o.i); }
  }
  garderGains(g) { const a = this.gains ??= { succes: [], lots: [] }; a.succes.push(...g.succes); a.lots.push(...g.lots); }
  /** Dans le bilan : les succès obtenus à l'instant, et ce qu'ils permettent de porter */
  cadeaux() { const g = this.gains; if (!g || !(g.succes.length + g.lots.length)) return ''; return `<div class="gains">${g.succes.map(id => { const h = HAUTS.find(q => q[0] === id); return `<p class="gain">${icone(h[3])}<span><small>Succès</small>${h[1]}</span></p>`; }).join('')}${g.lots.map(([r, id]) => `<button type="button" class="gain lot" data-lot="${r}-${id}">${this.vignette(r, id)}<span><small>${RAYONS[r][0]} à porter</small>${RAYONS[r][1][id].nom}</span><b>Mettre</b></button>`).join('')}</div>`; }
  vignette(r, id) { return `<img src="images/vestiaire/${r}-${id}.webp" alt="" width="128" height="128">`; }
  neufs() { return this.x.gagnes.filter(k => !this.x.vus.includes(k)).length; }
  porter(r, id) { const x = this.x, S = this.scene; x.tenue[r] = id; if (!x.vus.includes(r + '-' + id)) x.vus.push(r + '-' + id); garder(x); S.fx.trace = x.tenue.trace; return r === 'perso' ? S.habit(id).then(t => S.golfeur?.habiller(t, S.A.nuit)) : Promise.resolve(); }

  /* ── Vestiaire et vitrine ── */
  async vestiaire(r = 'perso') {
    const x = this.x, S = this.scene, z = $('#vestiaire'), j = this.jeton = {}; this.fondC = null; $('#accueil').hidden = true; z.hidden = false; document.body.className = 'vestiaire'; $('#b-site').hidden = true; $('#b-retour').hidden = false; $('#b-retour').querySelector('span').textContent = 'Parcours';
    const cadre = () => { const cote = innerWidth > innerHeight && innerWidth > 720, b = z.getBoundingClientRect(); S.marges = cote ? { h: 70, b: 20, g: 20, d: innerWidth - b.left + 10 } : { h: 60, b: innerHeight - b.top + 6, g: 8, d: 8 }; };
    const monter = () => { cadre(); S.studio(x.suite?.classe || '6e', creer); };
    const rayon = () => { const A = RAYONS[r][1], T = toutes(x); z.innerHTML = `<div class="onglets" role="tablist">${Object.keys(RAYONS).map(k => `<button type="button" role="tab" aria-selected="${k === r}" data-r="${k}">${RAYONS[k][0]}${x.gagnes.some(g => g.startsWith(k + '-') && !x.vus.includes(g)) ? '<i></i>' : ''}</button>`).join('')}</div><div class="rayon">${Object.keys(A).filter(id => !A[id].cache).map(id => { const a = A[id], ok = possede(x, r, id), h = a.s && HAUTS.find(q => q[0] === a.s); return `<button type="button" class="tenue ${ok ? '' : 'ferme'}" data-t="${id}" aria-pressed="${x.tenue[r] === id}" ${ok ? '' : 'aria-disabled="true"'}>${this.vignette(r, id)}<b>${a.nom}</b>${ok ? '' : `<small>${a.e ? `${icone('etoile')}${T} / ${a.e}` : `${icone(h[3])}${h[1]}`}</small>`}</button>`; }).join('')}</div><p class="comment" role="status"></p>`;
      z.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { this.clic(); r = b.dataset.r; rayon(); }; });
      z.querySelectorAll('[data-t]').forEach(b => { b.onclick = async () => { const id = b.dataset.t, a = A[id]; if (!possede(x, r, id)) { this.son.fx('faux', .3); const h = a.s && HAUTS.find(q => q[0] === a.s); z.querySelector('.comment').textContent = a.e ? `Il te faut ${a.e} étoiles, tous parcours confondus. Tu en as ${T}.` : `${h[1]} : ${h[2]}`; return; } this.son.fx('pose', .8); const y = z.querySelector('.rayon').scrollTop; await this.porter(r, id); if (j !== this.jeton) return; rayon(); z.querySelector('.rayon').scrollTop = y; z.querySelector(`[data-t="${id}"]`).focus({ preventScroll: true }); if (r !== 'perso') monter(); S.essayer(r, (q, f = 1) => this.son.fx(q, f)); }; });
    };
    rayon(); x.gagnes.forEach(k => { if (!x.vus.includes(k)) x.vus.push(k); }); garder(x); monter();
  }
  succes() {
    const x = this.x, m = h => { const ok = x.succes.includes(h[0]), [a, b] = h[4](x), n = Math.min(a || 0, b), lot = Object.keys(RAYONS).flatMap(r => Object.keys(RAYONS[r][1]).filter(id => RAYONS[r][1][id].s === h[0]).map(id => [r, id])); return `<li class="${ok ? 'eu' : ''}"><i>${icone(h[3])}</i><div><b>${h[1]}</b><p>${h[2]}</p>${!ok && b > 1 ? `<span class="barre"><i style="width:${n / b * 100}%"></i></span><small>${n} / ${b}</small>` : ''}</div>${lot.length ? `<span class="lots">${lot.slice(0, 3).map(([r, id]) => this.vignette(r, id)).join('')}</span>` : ''}</li>`; };
    this.fenetre(`<h2>Mes succès</h2><ul class="vitrine">${HAUTS.slice(0, 13).map(m).join('')}</ul>${CLASSES.map(c => `<h3>${PARCOURS[c].nom}, ${c}</h3><ul class="vitrine trois">${HAUTS.filter(h => h[0].startsWith(c + '-')).map(m).join('')}</ul>`).join('')}`);
  }
  bilan() {
    const T = this.T, P = this.P, e = this.fini, p = $('#pupitre'), mi = T.etapes && T.etape < 2, fin = !mi && P.k === P.trous.length - 1 && (!P.duo || P.j === 1), coups = this.coups;
    p.innerHTML = `<div class="res">${et(e)}<b>${T.etapes && !mi ? `Trou final terminé en ${coups} coups` : mi ? (!e ? 'Six essais, la machine emporte la balle' : e === 3 ? 'Réglage juste tout de suite' : e === 2 ? 'Réglage trouvé' : 'Fini au putter') : this.coups === 1 ? 'Du premier coup' : !e ? 'Six essais, on ramasse la balle' : this.putts ? `Fini au putter, en ${this.coups} coups` : !this.faux ? `Réglage juste du premier coup, en ${this.coups} frappes` : `Réglage trouvé, en ${this.coups} coups`}</b></div>${this.cadeaux()}<section class="cahier"><h2>${icone('cahier')}Dans ton cahier</h2>${T.methode.map(l => `<p>${tex(l)}</p>`).join('')}</section><div class="bas"><button type="button" class="second" id="b-encore">${icone('rejouer')}<span>${P.mode === 'jour' || P.duo ? '' : 'Autres nombres'}</span></button><button type="button" class="frapper" id="b-suite"><span>${mi ? T.suite : fin ? 'Carte de score' : P.duo && !P.j ? 'Au joueur 2' : 'Trou suivant'}</span>${icone('suite')}</button></div>`;
    if (P.mode === 'jour' || P.duo || mi) $('#b-encore').remove(); else $('#b-encore').onclick = () => { this.clic(); this.trou(false, true); };
    p.querySelectorAll('[data-lot]').forEach(b => { b.onclick = async () => { const [r, id] = b.dataset.lot.split('-'); this.son.fx('pose', .8); b.classList.add('mis'); b.querySelector('b').textContent = 'Mis'; await this.porter(r, id); if (r === 'perso') this.scene.golfeur?.joie(); }; });
    $('#b-suite').onclick = () => { this.clic(); if (mi) return this.etape(); if (fin) return this.arrivee(); if (P.duo) { P.j ^= 1; if (!P.j) P.k++; } else P.k++; this.trou(); }; $('#b-suite').focus({ preventScroll: true }); document.body.classList.remove('avec-calc');
  }

  /* ── Carte de score ── */
  table() { const P = this.P, som = s => s.reduce((a, b) => a + (b || 0), 0); return `<table class="score"><thead><tr><th>Trou</th>${P.trous.map((_, i) => `<th>${i + 1}</th>`).join('')}<th>Total</th></tr></thead><tbody>${P.scores.map((s, j) => `<tr><th>${P.duo ? `<span class="${j ? 'bleu' : 'rouge'}">Joueur ${j + 1}</span>` : 'Coups'}</th>${P.trous.map((_, i) => `<td class="${s[i] === 1 ? 'un' : ''} ${i === P.k && j === P.j ? 'ici' : ''}">${s[i] || ''}</td>`).join('')}<td><b>${som(s) || ''}</b></td></tr>`).join('')}</tbody></table>`; }
  fenetre(h) { const f = $('#fenetre'); f.innerHTML = `<button type="button" class="rond ferme" aria-label="Fermer">${icone('fermer')}</button>${h}`; f.querySelector('.ferme').onclick = () => { this.clic(); f.close(); }; if (!f.open) f.showModal(); return f; }
  carte() {
    const P = this.P, x = this.x, libre = P.mode === 'parcours' && !P.duo; const f = this.fenetre(`<h2>${P.mode === 'jour' ? 'Parcours du jour' : PARCOURS[P.classe].nom}</h2>${this.table()}${libre ? `<div class="grille">${P.trous.map((o, i) => { const ok = ouvert(x, o.c, i); return `<button type="button" data-i="${i}" ${ok ? '' : 'disabled'} class="${i === P.k ? 'ici' : ''} ${i === 9 ? 'final' : ''}"><b>${i + 1}</b><span>${leTrou(o).nom}<small>${leTrou(o).notion}</small></span>${ok ? et(x.etoiles[o.c][i] || 0) : icone('verrou')}</button>`; }).join('')}</div>` : ''}`);
    f.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { this.clic(); f.close(); P.k = +b.dataset.i; this.trou(); }; });
  }
  arrivee() {
    const P = this.P, x = this.x, S = P.scores.map(s => s.reduce((a, b) => a + (b || 0), 0)), plein = P.scores.every(s => s.filter(Boolean).length === P.trous.length), N = P.trous.length; let t, d = '';
    if (P.duo) t = S[0] === S[1] ? 'Égalité !' : `Le joueur ${S[0] < S[1] ? 1 : 2} gagne !`; else { const un = P.scores[0].filter(s => s === 1).length; t = !plein ? 'Parcours terminé' : S[0] <= 2 * N ? 'Beau parcours !' : 'Parcours terminé'; if (un) d = `${un} trou${un > 1 ? 's' : ''} en un.`; if (plein) { const k = P.mode === 'jour' ? null : P.classe + (N === 10 ? '-10' : ''); if (k) { const r = x.record[k]; if (r && S[0] < r) d += ` Nouveau record : ${S[0]} coups, contre ${r} avant.`; x.record[k] = Math.min(r || 99, S[0]); } else { const j = cleJour() + P.classe; x.jours = { ...Object.fromEntries(Object.entries(x.jours).slice(-20)), [j]: Math.min(x.jours[j] || 99, S[0]) }; const J = cleJour(); if (!x.faits.jours.includes(J)) x.faits.jours.push(J); } garder(x); } }
    if (P.duo && plein) x.faits.deux = 1; this.gains = null; this.garderGains(crediter(x)); garder(x); const cad = this.cadeaux();
    this.son.fx('bravo'); this.scene.confettis(this.T.trou); this.scene.golfeur?.joie(); const f = this.fenetre(`<div class="coupe">${icone('trophee')}</div><h2>${t}</h2>${d ? `<p>${d}</p>` : ''}${cad}${this.table()}<div class="bas"><button type="button" class="second" id="b-re">${icone('rejouer')}<span>Rejouer</span></button><button type="button" class="frapper" id="b-ac"><span>Autre parcours</span>${icone('suite')}</button></div>`);
    f.querySelectorAll('[data-lot]').forEach(b => { b.onclick = () => { const [r, id] = b.dataset.lot.split('-'); this.son.fx('pose', .8); b.querySelector('b').textContent = 'Mis'; b.classList.add('mis'); this.porter(r, id); }; });
    f.querySelector('#b-re').onclick = () => { this.clic(); f.close(); const q = this.P; x.suite = null; this.P = { ...q, k: 0, j: 0, scores: q.duo ? [[], []] : [[]] }; this.trou(); }; f.querySelector('#b-ac').onclick = () => { this.clic(); f.close(); this.accueil(); };
  }
  reglages() {
    const r = this.x.reglages, f = this.fenetre(`<h2>Réglages</h2><label class="glisse">${icone('musique')}<span>Musique</span><input type="range" min="0" max="1" step=".05" value="${r.musique}" data-r="musique"></label><label class="glisse">${icone('bruit')}<span>Bruitages</span><input type="range" min="0" max="1" step=".05" value="${r.bruits}" data-r="bruits"></label><button type="button" class="second" id="b-zero">${icone('rejouer')}<span>Recommencer à zéro</span></button>`);
    f.querySelectorAll('[data-r]').forEach(i => { i.oninput = () => { r[i.dataset.r] = +i.value; this.son.volumes(); garder(this.x); }; i.onchange = () => this.clic(); });
    const z = f.querySelector('#b-zero'); z.onclick = () => { this.clic(); if (!z.dataset.s) { z.dataset.s = 1; z.classList.add('sur'); z.querySelector('span').textContent = 'Effacer mes étoiles ? Touche encore pour confirmer'; return; } effacer(this.x); f.close(); this.accueil(); };
  }

  /* ── Toucher le terrain ── */
  toucher() {
    const c = $('#toile'); let prise = null;
    const poser = e => { const T = this.T, p = this.scene.pointSol(e.clientX, e.clientY); if (!p) return; const z = this.scene.zone, b = this.scene.B, q = [Math.round(p[0]), Math.round(p[1])], [x0, y0, x1, y1] = z || b; if (q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1) return; this.placer(q); };
    c.addEventListener('pointerdown', e => {
      if (!this.P) return; const T = this.T, r0 = c.getBoundingClientRect(), pb = this.scene.projeter(this.pos, .2), pres = Math.hypot(pb[0] - e.clientX + r0.left, pb[1] - e.clientY + r0.top), a = this.phase === 'calcul' ? this.direction() : null;
      if (this.phase === 'calcul' && a != null && (pres < 46 || T.vise === 'fixe') && this.fantomes.filter(Boolean).length === (T.vise === 'image' ? T.pas || 1 : 0)) {   // reculer le club : un cran par mètre ; toucher la balle : frapper
        const q = this.scene.projeter([this.pos[0] + Math.cos(a), this.pos[1] + Math.sin(a)], .2), l = Math.hypot(q[0] - pb[0], q[1] - pb[1]) || 1; prise = { u: [(q[0] - pb[0]) / l, (q[1] - pb[1]) / l], x: e.clientX, y: e.clientY, pres: pres < 46, loin: false }; c.setPointerCapture(e.pointerId);
      } else if (this.phase === 'calcul' && this.T.vise === 'image') { prise = 'f'; c.setPointerCapture(e.pointerId); poser(e); }
      else if (this.phase === 'putt' && !this.T.cache) { const b = this.scene.projeter(this.pos, .2), r = c.getBoundingClientRect(); prise = 'p'; this.tir = null; c.setPointerCapture(e.pointerId); if (Math.hypot(b[0] - e.clientX + r.left, b[1] - e.clientY + r.top) > 130) { prise = null; } }
    });
    c.addEventListener('pointermove', e => { if (prise?.u) { const d = -((e.clientX - prise.x) * prise.u[0] + (e.clientY - prise.y) * prise.u[1]); if (Math.hypot(e.clientX - prise.x, e.clientY - prise.y) > 9) prise.loin = true; if (prise.loin && this.regle && this.T.vise !== 'angle') { const v = Math.max(0, Math.min(24, Math.round((d - 6) / (this.T.unite === 'ressort' ? 30 : 15)))); if (v !== Math.round(this.v * 10) / 10) this.regle.poser(v); } } else if (prise === 'f') poser(e); else if (prise === 'p') { const p = this.scene.pointSol(e.clientX, e.clientY); if (!p) return; const L = dist(p, this.pos); if (L < .35) { this.tir = null; return this.scene.viser(); } this.tir = { a: Math.atan2(this.pos[1] - p[1], this.pos[0] - p[0]), f: Math.min(PUTT, L * 1.5) }; this.montrerTir(); } });
    const fin = () => { if (prise?.u) { const q = prise; prise = null; if (!q.loin && q.pres) this.frapper(); } else if (prise === 'f') { prise = null; if (this.fantomes[this.actif] && this.actif < (this.T.pas || 1) - 1 && !this.fantomes[this.actif + 1]) this.actif++; this.dessiner(); this.montrerFantomes(); if (tactile.matches && this.T.long === 'calcul') this.marges(); } else if (prise === 'p') { prise = null; if (this.tir) { const t = this.tir; this.tir = null; this.putter(t.a, t.f); } } };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', () => { prise = null; this.tir = null; if (this.phase === 'putt') { this.scene.viser(); this.pretAuPutt(); } });
  }
  montrerTir() { const t = this.tir; this.scene.viser(this.pos, [this.pos[0] + Math.cos(t.a) * t.f, this.pos[1] + Math.sin(t.a) * t.f], 9); this.pretAuPutt(); }
  placer(q) { const a = this.fantomes[this.actif]; if (a && a[0] === q[0] && a[1] === q[1]) return; this.fantomes[this.actif] = q; this.son.fx('pose', .7); this.montrerFantomes(); this.maj(); }
  touche(e) {
    if ($('#fenetre').open || !this.P) return; if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON') { if (this.phase === 'calcul') { e.preventDefault(); this.frapper(); } else if (this.phase === 'putt' && this.tir) { const t = this.tir; this.tir = null; this.putter(t.a, t.f); } return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
    if (this.phase === 'calcul' && this.T.vise !== 'image' && this.regle) { e.preventDefault(); return this.regle.plus(d[0] + d[1] * 10); }
    if (this.phase === 'calcul' && this.T.vise === 'image') { e.preventDefault(); const u = this.scene.debout ? [d[1], -d[0]] : d, p = this.fantomes[this.actif] || (this.T.nomImage ? this.T.depart : this.T.trou).map(Math.round), z = this.scene.zone; this.placer([Math.max(z[0], Math.min(z[2], p[0] + u[0])), Math.max(z[1], Math.min(z[3], p[1] + u[1]))]); const b = document.querySelector(`[data-f="${this.actif}"]`); b?.classList.add('pose'); }
    else if (this.phase === 'putt' && !this.T.cache) { e.preventDefault(); const t = this.tir ??= { a: this.T.jumelle ? 0 : Math.atan2(this.T.trou[1] - this.pos[1], this.T.trou[0] - this.pos[0]), f: 1.5 }; t.a -= d[0] * .035; t.f = Math.max(.3, Math.min(PUTT, t.f + d[1] * .2)); this.montrerTir(); }
  }

  /* ── Étiquettes posées sur le terrain ── */
  preparerEtiquettes() {
    const T = this.T, C = $('#calque'); C.innerHTML = ''; this.E = []; const add = (p, t, c, h = .1) => { const d = document.createElement('span'); d.className = c; d.innerHTML = tex(t); C.append(d); this.E.push({ d, p, h }); };
    (T.cotes || []).forEach(k => { const L = dist(k.a, k.b), u = [-(k.b[1] - k.a[1]) / L * k.d, (k.b[0] - k.a[0]) / L * k.d]; add([(k.a[0] + k.b[0]) / 2 + u[0], (k.a[1] + k.b[1]) / 2 + u[1]], k.t, 'cote', .3); });
    (T.points || []).forEach(q => add([q.p[0] + (q.d?.[0] || 0), q.p[1] + (q.d?.[1] || 0)], q.t, q.c || (T.cache && T.classe !== '3e' ? 'point encre' : 'point'), .3)); (T.plateaux || []).forEach(q => add([q.c[0] + .32, q.c[1] + .32], 'O', 'point')); (T.arcs || []).forEach((a, i) => { const m = (a.de + a.a) / 2 * Math.PI / 180, r = a.r ? a.r + .62 : 2.35 + i * .35, o = a.c || T.depart; add([o[0] + Math.cos(m) * r, o[1] + Math.sin(m) * r], a.t, a.t === '?' ? 'point quoi' : 'cote'); });
    (T.planches || []).forEach(p => { let x = p.de; p.seg.forEach((L, i) => { add([x + L / 2, p.y + (p.y > 3 ? .5 : 0)], p.t[i] === 'x' ? '$x$' : p.t[i], p.t[i] === 'x' ? 'inconnue' : 'cote'); x += L; }); }); 
    if (T.jumelle) add([T.jumelle[0], T.jumelle[1]], 'O', 'cote centre', .8); if (T.repere) { const [ox, oy] = T.repere, [x0, y0, x1, y1] = [0, 0, ...T.salle[2]]; add([ox - .4, oy - .42], '0', 'grad axe'); for (let x = x0 + 1; x < x1; x++) if (x !== ox && !((x - ox) & 1)) add([x, oy - .42], n(x - ox), 'grad axe'); for (let y = y0 + 1; y < y1; y++) if (y !== oy && !((y - oy) & 1)) add([ox - .45, y], n(y - oy), 'grad axe'); }
  }
  etiquettes() { for (const e of this.E || []) { const [x, y] = this.scene.projeter(e.p, e.h); e.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
}
const jeu = new Jeu(); if (new URLSearchParams(location.search).has('essai')) { window.jeu = jeu; window.creer = creer; } jeu.lancer().catch(e => { console.error(e); $('#charge div').innerHTML = '<b>Mini-golf</b><p>Le jeu ne peut pas démarrer sur ce navigateur. Essaie avec une version plus récente.</p><a href="../index.html">Retour au site</a>'; });
