/* Calculs sur les Familiers (multiplicateur, niveau, création) */
function mult(a,d){const r=CHART[a];return r&&d in r?r[d]:1}
function multStr(m){return m===.5?'½':String(m)}
/* Échelle des niveaux (du N1 au N65 environ). Jusqu'au N5, chaque niveau donne 3 PV. Au-delà, un palier tous les
   4 niveaux (N9, N13, N17... : (N - 5) multiple de 4) : les 3 niveaux d'entre deux donnent +1 PV chacun, le niveau
   du palier n'en donne pas mais c'est là qu'arrivent les autres progrès (ATQ et DÉF + 1 aux N17 et N29, attaques
   apprises aux N13 et N29, évolutions aux N25, N33, N45). vieuxNiv : le même niveau compté en paliers (sert à
   l'expérience gagnée et à l'argent). */
const vieuxNiv=l=>l<=5?l:5+(l-5)/4;
const pvNiv=l=>l<=5?3*(l-5):(l-5)-Math.floor((l-5)/4);   // PV gagnés depuis le N5
const pvGagne=l=>pvNiv(l)-pvNiv(l-1);                      // PV gagnés en passant au niveau l
// DÉF et ATQ gagnent 1 aux niveaux 17 et 29 ; la VIT ne change pas.
function defAt(b,l){return b.def+(l>=17?1:0)+(l>=29?1:0)}
function attAt(b,l){return (b.att||0)+(l>=17?1:0)+(l>=29?1:0)}
function makeFam(id,lvl){lvl=lvl||5;const b=FAM[id];const pvMax=Math.max(6,b.pv+pvNiv(lvl));const atk=b.atk.map(a=>({...a}));
  if(lvl>=LEARN_LVL&&LEARN[id])atk.push({...LEARN[id]});
  if(lvl>=LEARN2_LVL&&LEARN2[id])atk.push({...LEARN2[id],eff:{...LEARN2[id].eff}});
  return{id,name:b.name,type:b.type,lvl,xp:0,pvMax,pv:pvMax,def:defAt(b,lvl),att:attAt(b,lvl),vit:b.vit||5,atk}}
// Forme d'un Familier sauvage à ce niveau : déjà évolué s'il a dépassé son niveau d'évolution (pêche au niveau de l'équipe...).
function formeAuNiveau(id,lvl){while(FAM[id]&&FAM[id].evo&&lvl>=FAM[id].evo.niv)id=FAM[id].evo.en;return id}
// Statistique en combat : valeur de base + variation du combat (attaques de statistiques), jamais négative.
function st(f,k){return Math.max(0,(f[k]||0)+((f.mod&&f.mod[k])||0))}
// Dégâts d'une attaque (avant coup critique et Armure).
function damageOf(a,d,mv){const m=mult(mv.type,d.type),raw=(mv.pow+st(a,'att'))*m-st(d,'def');return{m,raw,dmg:m===0?0:Math.max(1,raw)}}
// Expérience pour passer au niveau suivant : 8 × N jusqu'au N5, puis 2 × le palier (10 du N5 au N9, 12 du N9 au N13...).
function xpNext(l){return l<5?8*l:2*(5+Math.floor((l-5)/4))}
/* Armure N (Familiers de Montrempart) : dégâts = N × q + r.
   - r = 0 (dégâts multiples de N) : l'Armure se brise, tous les dégâts passent ;
   - sinon seule la partie N × q passe, le reste r est absorbé (0 si les dégâts sont inférieurs à N).
   Dégâts entiers seulement (Défenses entières à Montrempart). */
// Après un coup qui ne brise pas l'Armure, elle s'use de 1 (jamais sous 1 : à 1, tout coup entier la brise).
function armorAfter(arm,ah){return ah.breaks?0:Math.max(1,arm-1)}
/* Jauge de coup critique : chaque attaque la remplit d'un cran ; pleine (CRIT_MAX crans), la prochaine attaque
   est un coup critique qui double les dégâts totaux, puis la jauge se vide. Pour les deux camps. */
const CRIT_MAX=4;
function armorHit(dmg,arm){if(!arm||dmg<=0)return{pass:dmg,breaks:false,q:0,r:0};
  const q=Math.floor(dmg/arm+1e-9),r=Math.round((dmg-arm*q)*100)/100;
  return r===0?{pass:dmg,breaks:true,q,r}:{pass:arm*q,breaks:false,q,r}}
/* Givre 1/n (Familiers du Palais de Givre, f.frost = n) : le givre absorbe 1/n des dégâts.
   Une attaque Flamme le fait fondre : tous les dégâts passent et le givre disparaît. */
function frostHit(dmg,n,type){if(!n||dmg<=0)return{pass:dmg,abs:0,melt:false};if(type==='Flamme')return{pass:dmg,abs:0,melt:true};
  const abs=Math.round(dmg/n*100)/100;return{pass:Math.round((dmg-abs)*100)/100,abs,melt:false}}
const FRAC={2:'½',3:'⅓',4:'¼'};
/* Marée +k (Port-Sablier, f.tide = k) : à chacun de ses tours, le bonus de dégâts du Familier suit la marée,
   qui monte puis redescend : +0, +k, +2k, +3k (marée haute), +2k, +k, +0, +k... (f.tideN = tours déjà joués). */
const TIDE_CYCLE=[0,1,2,3,2,1];
function tideBonus(f){return f&&f.tide?f.tide*TIDE_CYCLE[(f.tideN||0)%TIDE_CYCLE.length]:0}
