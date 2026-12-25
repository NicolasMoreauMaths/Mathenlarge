// Fichier fabriqué par atelier/extraire.ts : le correcteur de 3emelestarterfinal.html, tel quel. Ne pas le modifier ici.
function foldAccents(s){
  return String(s===undefined||s===null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function compactNorm(s){
  return foldAccents(s).trim().toLowerCase()
    .replace(/[−–—]/g,'-')
    .replace(/²/g,'^2').replace(/³/g,'^3')
    .replace(/\s+/g,'');
}
// Extrait tous les nombres d'une chaîne (pour comparer des réponses à
// plusieurs valeurs -- ex. un ratio -- indépendamment du séparateur utilisé).
function extractNumbers(s){
  const t = foldAccents(s).toLowerCase().replace(/[−–—]/g,'-');
  const m = t.match(/-?\d+(?:[.,]\d+)?/g) || [];
  return m.map(x=>parseFloat(x.replace(',','.')));
}
// Une "réponse-liste" est une réponse de référence composée uniquement de
// chiffres/séparateurs (aucune lettre) et contenant au moins 2 nombres.
function isNumberListRep(r){
  return !/[a-z]/i.test(r) && !/^\s*[-−]?\d+\s*\/\s*\d+\s*$/.test(r) && extractNumbers(r).length>=2;   // (une fraction n'est pas une liste : 5/3 n'est pas 3/5)
}
function numberBagsMatch(a,b){
  if(a.length===0 || a.length!==b.length) return false;
  const as=[...a].sort((x,y)=>x-y), bs=[...b].sort((x,y)=>x-y);
  return as.every((v,i)=>Math.abs(v-bs[i])<1e-9);
}
// Une "réponse-mot" est une réponse de référence composée uniquement de
// lettres (aucun chiffre/symbole) -- typiquement un mot ou une courte
// expression -- sur laquelle on tolère une petite faute d'orthographe.
function isWordRep(r){
  return /^[a-z]+$/.test(compactNorm(r));
}
function onlyLetters(s){ return foldAccents(s).toLowerCase().replace(/[^a-z]/g,''); }
function levenshtein(a,b){
  const m=a.length, n=b.length;
  if(m===0) return n; if(n===0) return m;
  let prev = Array.from({length:n+1}, (_,j)=>j);
  for(let i=1;i<=m;i++){
    const cur=[i];
    for(let j=1;j<=n;j++){
      cur[j] = a[i-1]===b[j-1] ? prev[j-1] : 1+Math.min(prev[j-1], prev[j], cur[j-1]);
    }
    prev=cur;
  }
  return prev[n];
}
// Tolérance à la faute de frappe/orthographe, proportionnelle à la longueur
// du mot -- volontairement stricte sur les mots courts pour ne jamais
// valider une réponse fausse (ex. "carre" ne doit pas valider "ronde").
function typoTolerance(len){
  if(len<=4) return 0;
  if(len<=8) return 1;
  return 2;
}
function isCorrectStrict(q, given){
  const normGiven = compactNorm(given);
  if(normGiven==='') return false;
  const reps = q.rep || [];

  // 1) Correspondance exacte (aux accents/casse/espaces/tirets près)
  if(reps.some(r=>compactNorm(r)===normGiven)) return true;

  // 2) Réponses à plusieurs nombres (ex. ratio) : mêmes valeurs, peu
  //    importe le séparateur utilisé (espace, virgule, point-virgule...)
  const givenNums = extractNumbers(given);
  if(givenNums.length>=2){
    for(const r of reps){
      if(isNumberListRep(r) && numberBagsMatch(givenNums, extractNumbers(r))) return true;
    }
  }

  // 3) Réponses-mots : tolérance à une petite faute d'orthographe
  if(/[a-z]/i.test(foldAccents(given))){
    const g = onlyLetters(given);
    for(const r of reps){
      if(!isWordRep(r)) continue;
      const rr = onlyLetters(r);
      const dist = levenshtein(g, rr);
      if(dist <= typoTolerance(Math.max(g.length, rr.length))) return true;
    }
  }
  return false;
}

/* ============================================================
   TOLÉRANCE DE SAISIE (v2) — s'ajoute au moteur ci-dessus.
   Principe : isCorrect() accepte tout ce qu'acceptait l'ancien
   moteur (isCorrectStrict) ET les écritures mathématiquement
   équivalentes : unités facultatives / écrites de plusieurs façons,
   x2 ou x² ou x^2, ordre des termes ou des facteurs, « x= » ou
   « f(x)= » devant le résultat, inégalités retournées, virgule ou
   point décimal, heures/minutes, articles devant un mot...
   Garde-fous : les consignes « Développer / Réduire / Factoriser »
   imposent toujours la bonne forme d'écriture.
   ============================================================ */
const TOL_FRAC_EQUIV = false;   // 42/63 accepté pour 2/3 ? (désactivé en 3e : « simplifier »)

/* ----- Normalisation ----- */
function lenBase(s){
  return foldAccents(s===undefined||s===null?'':s).toLowerCase()
    .replace(/[\s\u00a0\u202f\u2009]+/g,'')
    .replace(/[−–—‒]/g,'-')
    .replace(/[×·⋅∙]/g,'*').replace(/÷/g,'/')
    .replace(/\*\*|ˆ/g,'^')
    .replace(/²/g,'^2').replace(/³/g,'^3')
    .replace(/<=|=<|≤|⩽/g,'<=').replace(/>=|=>|≥|⩾/g,'>=')
    .replace(/[{}_]/g,'')
    .replace(/(\d),(\d)/g,'$1.$2')
    .replace(/[.!]+$/,'');
}
function lenCanon(s){
  let t = lenBase(s);
  t = t.replace(/([a-z])(\d)/g,'$1^$2');            // x2 -> x^2 ; cm2 -> cm^2
  t = t.replace(/([a-z\d)])\*([a-z(])/g,'$1$2');    // 3*x -> 3x
  return t;
}
function lenPlain(s){
  return foldAccents(String(s||'')).toLowerCase()
    .replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/g,' ').replace(/\\[a-z]+/g,' ').replace(/[{}$]/g,' ');
}
function lenExp(s){   // exposants : cm$^2$, cm<sup>2</sup>, cm² -> cm^2
  return String(s||'').replace(/<sup>\s*([23])\s*<\/sup>/g,'^$1').replace(/\$\^([23])\$/g,'^$1').replace(/\}\^([23])/g,'^$1').replace(/²/g,'^2').replace(/³/g,'^3');
}
function lenPlainU(s){ return lenPlain(lenExp(s)); }

/* ----- Rationnels ----- */
function qGcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a||1; }
function qMk(n,d){ if(d<0){ n=-n; d=-d; } const g=qGcd(n,d); return {n:n/g,d:d/g}; }
function qAdd(a,b){ return qMk(a.n*b.d+b.n*a.d, a.d*b.d); }
function qMul(a,b){ return qMk(a.n*b.n, a.d*b.d); }
function qEq(a,b){ return a.n===b.n && a.d===b.d; }
function ratFromStr(str){
  const m = /^([+-]?)(\d+)(?:\.(\d+))?(?:\/(\d+))?$/.exec(str);
  if(!m) return null;
  let n=parseInt(m[2],10), d=1;
  if(m[3]){ d=Math.pow(10,m[3].length); n=n*d+parseInt(m[3],10); }
  if(m[4]){ const dd=parseInt(m[4],10); if(dd===0) return null; d*=dd; }
  if(m[1]==='-') n=-n;
  return qMk(n,d);
}

/* ----- Polynômes (plusieurs variables, coefficients rationnels) ----- */
function pConst(r){ const p={}; if(r.n!==0) p['']=r; return p; }
function pVar(v){ const p={}; p[v+'1']=qMk(1,1); return p; }
function monoMul(k1,k2){
  const e={};
  [k1,k2].forEach(k=>{ const re=/([a-z])(\d+)/g; let m; while((m=re.exec(k))){ e[m[1]]=(e[m[1]]||0)+parseInt(m[2],10); } });
  return Object.keys(e).sort().map(l=>l+e[l]).join('');
}
function pAdd(p,q,sign){
  const r=Object.assign({},p);
  for(const k in q){ const v = sign<0 ? qMk(-q[k].n,q[k].d) : q[k]; r[k] = r[k] ? qAdd(r[k],v) : v; if(r[k].n===0) delete r[k]; }
  return r;
}
function pMul(p,q){
  const r={};
  for(const a in p) for(const b in q){ const k=monoMul(a,b); const v=qMul(p[a],q[b]); r[k]=r[k]?qAdd(r[k],v):v; if(r[k].n===0) delete r[k]; }
  return r;
}
function pPow(p,n){ let r=pConst(qMk(1,1)); for(let i=0;i<n;i++) r=pMul(r,p); return r; }
function pEq(p,q){ const ka=Object.keys(p), kb=Object.keys(q); return ka.length===kb.length && ka.every(k=>q[k] && qEq(p[k],q[k])); }
function pIsConst(p){ return Object.keys(p).every(k=>k===''); }
function pKey(p){ return Object.keys(p).sort().map(k=>k+':'+p[k].n+'/'+p[k].d).join('|'); }
function polyParse(s){
  let i=0; const n=s.length;
  function fail(){ throw new Error('poly'); }
  function expr(){ let r=term(); while(i<n && (s[i]==='+'||s[i]==='-')){ const sg=s[i++]; r=pAdd(r,term(),sg==='-'?-1:1); } return r; }
  function term(){
    let r=signed();
    while(i<n){
      const c=s[i];
      if(c==='*'){ i++; r=pMul(r,signed()); }
      else if(c==='/'){ i++; const d=signed(); if(!pIsConst(d)||!d['']) fail(); r=pMul(r,pConst(qMk(d[''].d,d[''].n))); }
      else if(/[a-z(\d]/.test(c)){ r=pMul(r,power()); }
      else break;
    }
    return r;
  }
  function signed(){
    if(s[i]==='-'){ i++; return pMul(pConst(qMk(-1,1)),signed()); }
    if(s[i]==='+'){ i++; return signed(); }
    return power();
  }
  function power(){
    let b=atom();
    while(s[i]==='^'){
      i++; const m=/^\d+/.exec(s.slice(i)); if(!m) fail();
      i+=m[0].length; const e=parseInt(m[0],10); if(e>8) fail(); b=pPow(b,e);
    }
    return b;
  }
  function atom(){
    const c=s[i];
    if(c==='('){ i++; const r=expr(); if(s[i]!==')') fail(); i++; return r; }
    if(c && /[a-z]/.test(c)){ i++; return pVar(c); }
    const m=/^\d+(?:\.\d+)?/.exec(s.slice(i)); if(!m) fail();
    i+=m[0].length; return pConst(ratFromStr(m[0]));
  }
  if(!n) fail();
  const r=expr(); if(i!==n) fail(); return r;
}
function polyOf(s){ try{ return polyParse(s); }catch(e){ return null; } }

/* Forme « réduite » : sans parenthèses, un seul terme par monôme */
function isReducedExpr(s){
  if(s.indexOf('(')>=0) return false;
  const terms=[]; let cur='';
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if((c==='+'||c==='-') && i>0 && '^*/'.indexOf(s[i-1])<0){ terms.push(cur); cur=c; } else cur+=c;
  }
  terms.push(cur);
  const seen={};
  for(const t of terms){
    const p=polyOf(t); if(!p) return false;
    const ks=Object.keys(p); if(ks.length>1) return false;
    const k=ks.length?ks[0]:'#0'; if(seen[k]) return false; seen[k]=1;
  }
  return true;
}
/* Clé d'une forme factorisée : scalaire + facteurs (ordre et signes indifférents) */
function factorKey(s){
  let i=0; const n=s.length;
  let scalar=qMk(1,1); const mono={}; const groups=[];
  function readExp(){ if(s[i]==='^'){ i++; const m=/^\d+/.exec(s.slice(i)); if(!m) return null; i+=m[0].length; return parseInt(m[0],10); } return 1; }
  while(i<n){
    if(s[i]==='*'){ i++; continue; }
    if(s[i]==='-'){ scalar=qMul(scalar,qMk(-1,1)); i++; continue; }
    if(s[i]==='('){
      let depth=0, j=i;
      for(;j<n;j++){ if(s[j]==='(') depth++; else if(s[j]===')'){ depth--; if(depth===0) break; } }
      if(j>=n) return null;
      const p=polyOf(s.slice(i+1,j)); if(!p) return null;
      i=j+1; const e=readExp(); if(e===null||e>8) return null;
      const ks=Object.keys(p);
      for(let t=0;t<e;t++){
        if(ks.length===1){                       // parenthèse à un seul terme : (5x)
          scalar=qMul(scalar,p[ks[0]]);
          const re=/([a-z])(\d+)/g; let m; while((m=re.exec(ks[0]))) mono[m[1]]=(mono[m[1]]||0)+parseInt(m[2],10);
        } else {
          let q=p; const lead=ks.sort()[ks.length-1];
          if(p[lead].n<0){ q=pMul(p,pConst(qMk(-1,1))); scalar=qMul(scalar,qMk(-1,1)); }
          groups.push(pKey(q));
        }
      }
      continue;
    }
    if(/[a-z]/.test(s[i])){ const v=s[i++]; const e=readExp(); if(e===null) return null; mono[v]=(mono[v]||0)+e; continue; }
    const m=/^\d+(?:\.\d+)?/.exec(s.slice(i));
    if(!m) return null;
    i+=m[0].length; const e=readExp(); if(e===null||e>8) return null;
    for(let t=0;t<e;t++) scalar=qMul(scalar,ratFromStr(m[0]));
  }
  if(!groups.length) return null;
  return scalar.n+'/'+scalar.d+'#'+Object.keys(mono).sort().map(l=>l+mono[l]).join('')+'#'+groups.sort().join('&');
}

/* ----- Unités ----- */
const TOL_UNITS = {
  km:'km',kilometre:'km',kilometres:'km', hm:'hm', m:'m',metre:'m',metres:'m', dm:'dm', cm:'cm',centimetre:'cm',centimetres:'cm',
  mm:'mm',millimetre:'mm',millimetres:'mm',
  'km^2':'km^2','m^2':'m^2','cm^2':'cm^2','mm^2':'mm^2','dm^2':'dm^2', ha:'ha',hectare:'ha',hectares:'ha',
  metrecarre:'m^2',metrescarres:'m^2',centimetrecarre:'cm^2',centimetrescarres:'cm^2',cmcarre:'cm^2',cmcarres:'cm^2',mcarre:'m^2',mcarres:'m^2',
  'm^3':'m^3','cm^3':'cm^3','dm^3':'dm^3', metrecube:'m^3',metrescubes:'m^3',centimetrecube:'cm^3',centimetrescubes:'cm^3',cmcube:'cm^3',cmcubes:'cm^3',
  l:'l',litre:'l',litres:'l', dl:'dl', cl:'cl', ml:'ml',
  kg:'kg',kilo:'kg',kilos:'kg',kilogramme:'kg',kilogrammes:'kg', g:'g',gramme:'g',grammes:'g', mg:'mg', t:'t',tonne:'t',tonnes:'t',
  h:'h',hr:'h',heure:'h',heures:'h', min:'min',mn:'min',minute:'min',minutes:'min', s:'s',sec:'s',seconde:'s',secondes:'s',
  j:'j',jour:'j',jours:'j', an:'an',ans:'an', mois:'mois',
  '€':'€',eur:'€',euro:'€',euros:'€', '°':'°',deg:'°',degre:'°',degres:'°','°c':'°', '%':'%',pourcent:'%',pourcents:'%',
  'km/h':'km/h',kmh:'km/h','km/heure':'km/h','km/heures':'km/h', 'm/s':'m/s'
};
function unitKey(u){
  if(!u) return '';
  if(u.charAt(0)==='°') return '°';
  if(Object.prototype.hasOwnProperty.call(TOL_UNITS,u)) return TOL_UNITS[u];
  if(/^[a-z]{4,}$/.test(u)) return u.replace(/s$/,'');          // mot libre : « élèves », « pommes »...
  return null;
}
function qtyParse(c){
  const m=/^([+-]?\d+(?:\.\d+)?(?:\/\d+)?)(.*)$/.exec(c);
  if(!m) return null;
  const v=ratFromStr(m[1]); if(!v) return null;
  const u=unitKey(m[2]); if(u===null) return null;
  return {v:v, u:u, slash:m[1].indexOf('/')>=0};
}
function isFreeUnit(u){ return !!u && !Object.prototype.hasOwnProperty.call(TOL_UNITS,u) && /^[a-z]{4,}$/.test(u); }
/* Unités « attendues » pour une question : celle qui suit la réponse en gras, sinon celles du texte */
function expectedUnitKeys(q){
  const set={};
  const a=String(q.a||'');
  const idx=a.lastIndexOf('\\boldsymbol{');
  if(idx>=0){
    let depth=0, j=idx+11;
    for(;j<a.length;j++){ if(a[j]==='{') depth++; else if(a[j]==='}'){ depth--; if(depth===0) break; } }
    let rest=lenExp(a.slice(j+1)).replace(/^(?:\s|\$|~|&[a-z]+;|\\[,;:!]|\\text\{|\\mathrm\{|\\mathit\{)+/,'');
    const m=/^[A-Za-zÀ-ÿ°€%]+(?:\^[23])?(?:\/[A-Za-z]+)?/.exec(rest);
    if(m){ const k=unitKey(lenCanon(m[0])); if(k) set[k]=1; }
  }
  if(!Object.keys(set).length){
    [lenPlainU(q.a), lenPlainU(q.e)].some(txt=>{
      const re=/(?:^|[^a-z])(km\/h|m\/s|(?:km|hm|dm|cm|mm|m)(?:\^[23])?|kg|mg|g|l|cl|dl|ml|min|h|s|euros?|degres?|pourcent)(?=[^a-z0-9]|$)/g;
      let m, found=false;
      while((m=re.exec(txt))){ const k=unitKey(m[1]); if(k){ set[k]=1; found=true; } }
      if(/€/.test(txt)){ set['€']=1; found=true; }
      if(/%/.test(txt)){ set['%']=1; found=true; }
      if(/°/.test(txt)){ set['°']=1; found=true; }
      return found;
    });
  }
  if(set['km/h']){ set['km']=1; set['h']=1; }
  if(set['m/s']){ set['m']=1; set['s']=1; }
  (lenPlain(q.a).match(/[a-z]{4,}/g)||[]).forEach(w=>{ set[w.replace(/s$/,'')]=1; });   // mots libres (élèves, pommes...)
  return set;
}
/* Si une réponse de référence du même nombre porte une unité (6m, 6cm²...), c'est elle qui fait foi */
function repUnitsForValue(q, v){
  const out={}; let any=false;
  (q.rep||[]).forEach(r=>{
    const x=qtyParse(lenCanon(r));
    if(x && x.u && !isFreeUnit(x.u) && qEq(x.v,v)){ out[unitKey(x.u)]=1; any=true; }
  });
  return any?out:null;
}
function wantsFraction(q){ return /fraction|irreductible/.test(lenPlain(q.e)); }
function constCompatible(q, gslash, rslash, rv){
  if(gslash && rslash) return TOL_FRAC_EQUIV;                       // fraction vs fraction
  if(rslash && !gslash) return !wantsFraction(q);                   // décimal accepté à la place d'une fraction
  if(gslash && !rslash) return rv.d!==1 && !/decimal/.test(lenPlain(q.e));   // 5/2 accepté pour 2.5 (mais pas 8/4 pour 2)
  return true;
}
function qtyMatch(q, qg, qr){
  if(!qEq(qg.v,qr.v)) return false;
  if(!constCompatible(q,qg.slash,qr.slash,qr.v)) return false;
  if(qr.u){
    if(!qg.u) return !isFreeUnit(qr.u);                              // « 32 » pour « 32 km » : accepté ; pour un mot libre, non
    return unitKey(qg.u)===unitKey(qr.u);
  }
  if(!qg.u) return true;
  const allowed = repUnitsForValue(q,qr.v) || expectedUnitKeys(q);
  return !!allowed[unitKey(qg.u)];
}

/* Durées : 2h22 = 2 h 22 min = 142 min = 2h22min */
function durationMin(raw){
  const t=lenBase(raw).replace(/heures?/g,'h').replace(/minutes?|mn/g,'min');
  let m=/^(\d+)h(\d+)(?:min)?$/.exec(t); if(m) return qMk(parseInt(m[1],10)*60+parseInt(m[2],10),1);
  m=/^(\d+(?:\.\d+)?)h$/.exec(t); if(m){ const v=ratFromStr(m[1]); return qMul(v,qMk(60,1)); }
  m=/^(\d+(?:\.\d+)?)min$/.exec(t); if(m) return ratFromStr(m[1]);
  return null;
}

/* ----- Inéquations ----- */
function ineqNorm(s){
  let m=/^([a-z])(<=|>=|<|>)(.+)$/.exec(s);
  if(m){ const p=polyOf(m[3]); return p?{v:m[1],op:m[2],p:p}:null; }
  m=/^(.+?)(<=|>=|<|>)([a-z])$/.exec(s);
  if(m){ const p=polyOf(m[1]); const flip={'<':'>','>':'<','<=':'>=','>=':'<='}; return p?{v:m[3],op:flip[m[2]],p:p}:null; }
  return null;
}

/* ----- Expressions et équations ----- */
function varInQuestion(q, l){ return new RegExp('(^|[^a-z])'+l+'([^a-z]|$)').test(lenPlain(q.e)); }
function formMode(q, rep){
  const e=lenPlain(q.e);
  if(/canonique/.test(e)) return 'strict';
  if(/factoris|forme d.un produit|produit de facteurs/.test(e)) return 'factored';
  if(/developp|reduire|reduis|reduit|simplifi/.test(e) && rep.indexOf('(')<0) return 'expanded';
  return 'free';
}
function exprEq(mode, a, b){
  if(mode==='strict') return false;
  const pa=polyOf(a), pb=polyOf(b);
  if(!pa||!pb) return false;
  if(pIsConst(pb)){                                        // résultat numérique : un nombre, pas un calcul à faire
    const na=ratFromStr(a), nb=ratFromStr(b);
    return !!(na && nb && qEq(na,nb) && constCompatible({e:'',a:''},a.indexOf('/')>=0,b.indexOf('/')>=0,nb));
  }
  if(!pEq(pa,pb)) return false;
  if(mode==='factored'){ const ka=factorKey(a), kb=factorKey(b); return !!ka && ka===kb; }
  if(mode==='expanded') return isReducedExpr(a);
  return true;
}
function algMatch(q, g, r){
  if(!/[\d+\-*\/^()=<>]/.test(r) || /[a-z]{4,}/.test(r)) return false;     // pas une expression
  const ir=ineqNorm(r);
  if(ir){ const ig=ineqNorm(g); return !!(ig && ig.v===ir.v && ig.op===ir.op && pEq(ig.p,ir.p)); }
  const mode=formMode(q, r);
  const eqR=r.split('=').length-1, eqG=g.split('=').length-1;
  if(eqR>1 || eqG>1) return false;
  const fnLhs=/^[a-z](?:\([a-z0-9.+\-]*\))?$/;
  if(eqR===1){
    const rl=r.split('=')[0], rr=r.split('=')[1];
    if(eqG===1){
      const gl=g.split('=')[0], gr=g.split('=')[1];
      const side=(x,y)=> (fnLhs.test(x)||fnLhs.test(y)) ? (x===y || exprEq(mode,x,y)) : exprEq('free',x,y);
      if(side(gl,rl) && exprEq(mode,gr,rr)) return true;
      if(side(gr,rl) && exprEq(mode,gl,rr)) return true;       // égalité retournée : 3x+1=y
      return false;
    }
    // résultat donné sans « x= » : accepté pour f(x)=... ou x=nombre
    const fnCall=/^[a-z]\([a-z0-9.+\-]*\)$/.test(rl);
    const asNumber=fnLhs.test(rl) && !!ratFromStr(rr) && !/droite|vertical|horizontal/.test(lenPlain(q.t)+' '+lenPlain(q.e));
    if(fnCall || asNumber) return exprEq(mode,g,rr);
    return false;
  }
  if(eqG===1){                                                  // « x=5 » ou « f(x)=3x+1 » donné pour la réponse « 5 » / « 3x+1 »
    const gl=g.split('=')[0], gr=g.split('=')[1];
    const pr=polyOf(r);
    const lhsOk = fnLhs.test(gl) && (varInQuestion(q, gl.charAt(0)) || (gl==='y' && !!pr && !pIsConst(pr)));
    if(lhsOk) return exprEq(mode,gr,r);
    return false;
  }
  return exprEq(mode,g,r);
}
/* Mots : « un carré » = « carré » */
function stripArticles(s){
  let t=foldAccents(String(s)).toLowerCase().trim().replace(/[.!?]+$/,'');
  let prev;
  do{ prev=t; t=t.replace(/^(?:le|la|les|un|une|des|du|de la|d'|l')\s*/,''); }while(t!==prev);
  return t;
}
function wordMatch(given, rep){
  if(!isWordRep(rep) || /\d/.test(given)) return false;
  const g=onlyLetters(stripArticles(given)), r=onlyLetters(stripArticles(rep));
  if(!g||!r) return false;
  return levenshtein(g,r) <= typoTolerance(Math.max(g.length,r.length));
}

/* ----- Point d'entrée ----- */
function tolerantMatch(q, given, rep){
  const g=lenCanon(given), r=lenCanon(rep);
  if(g===r) return true;
  const tg=durationMin(given), tr=durationMin(rep);
  if(tg && tr) return qEq(tg,tr);
  const qg=qtyParse(g), qr=qtyParse(r);
  if(qg && qr) return qtyMatch(q,qg,qr);
  if(algMatch(q,g,r)) return true;
  return wordMatch(given, rep);
}
function isCorrect(q, given){
  if(isCorrectStrict(q, given)) return true;
  const reps=(q&&q.rep)||[];
  if(String(given===undefined||given===null?'':given).trim()==='') return false;
  for(const r of reps){
    try{ if(tolerantMatch(q, given, r)) return true; }catch(e){}
  }
  return false;
}



export { isCorrect, compactNorm };
