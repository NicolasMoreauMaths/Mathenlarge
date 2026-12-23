/* Premier salaire — la mairie : quatre budgets annuels à tenir. Montants en milliers d'euros.
   Ville modèle réduit de 5 000 habitants qui gère tout, comme un petit pays : ce n'est pas le vrai budget d'une commune. */
'use strict';
const HAB = 5000, AIDE = 1000, MAIRIE_FIXE = 700, TAUX = 5, NIV = [0, .6, 1], EFFET = [-.5, .65, 1];
const mille = k => eur(k * 1000);
const SERVICES = [['ecole', 'École', 900], ['sante', 'Centre de santé', 400], ['routes', 'Routes et éclairage', 600], ['pompiers', 'Pompiers', 300], ['bus', 'Bus', 500], ['mediatheque', 'Médiathèque', 300], ['piscine', 'Piscine', 600], ['parc', 'Parc', 200]];
/* Quatre habitants, quatre avis : ce que chacun utilise (total 100) et ce qu'il ressent quand l'impôt monte */
const HABITANTS = [
  { n: 'Samia', d: 'mère de deux enfants', l: 'ecole', img: 'perso-female-c', imp: 13, w: { ecole: 35, sante: 20, parc: 15, piscine: 15, pompiers: 15 } },
  { n: 'Paul', d: 'retraité', l: 'sante', img: 'perso-male-g', imp: 13, w: { sante: 35, bus: 20, mediatheque: 15, routes: 15, pompiers: 15 } },
  { n: 'Marc', d: 'chef d’entreprise', l: 'magasin', img: 'perso-male-b', imp: 18, w: { routes: 35, ecole: 20, pompiers: 20, sante: 15, bus: 10 } },
  { n: 'Lina', d: 'élève de 4e', l: 'piscine', img: 'perso-female-b', imp: 8, w: { ecole: 25, piscine: 25, mediatheque: 20, bus: 20, parc: 10 } }];
const PLAINTE = { ecole: 'L’école manque de moyens !', sante: 'Il faut attendre des mois pour voir un médecin.', routes: 'Il y a des trous partout sur la route.', pompiers: 'Et s’il y a un incendie ?', bus: 'Sans bus, je suis coincé ici.', mediatheque: 'Plus de médiathèque… quel dommage.', piscine: 'On ne peut plus nager !', parc: 'Le parc est à l’abandon.' };

function anneeVille(st) { /* st : {impot, niv, an, attente, toit, dette, usine} → recettes, dépenses, humeurs */
  const rec = [['Impôts des habitants', st.impot * HAB / 1000], ['Aide de l’État', AIDE]]; if (st.usine) rec.push(['Usine fermée', -300]);
  const dep = [['La mairie elle-même', MAIRIE_FIXE], ...SERVICES.map(([k, n, c]) => [n, Math.round(c * NIV[st.niv[k]])])];
  const int = Math.round(Math.max(0, st.dette) * TAUX / 100); if (int) dep.push(['Intérêts de la dette', int]);
  if (st.travaux) dep.push(st.travaux);
  const R = rec.reduce((s, x) => s + x[1], 0), D = dep.reduce((s, x) => s + x[1], 0);
  const hum = HABITANTS.map(h => { let v = 0, pire = null, m = 0; for (const k in h.w) { v += h.w[k] * EFFET[st.niv[k]]; const p = h.w[k] * (1 - EFFET[st.niv[k]]); if (p > m) { m = p; pire = k; } }
    const t = (st.impot - 600) / 100 * h.imp; v -= t > 0 ? t : t / 2; if (st.fuite && h.w.ecole) { v -= 25; if (m < 25) { m = 25; pire = 'fuite'; } }
    return { v: Math.max(0, Math.min(100, Math.round(v))), mot: v >= 80 ? 'On vit bien ici !' : t > m && t > 8 ? 'Les impôts sont trop lourds !' : pire === 'fuite' ? 'Il pleut dans les salles de classe !' : pire === 'ecole' && !st.niv.ecole ? 'L’école est fermée, c’est grave !' : m >= 5 ? PLAINTE[pire] : 'On vit bien ici !' }; });
  return { rec, dep, R, D, solde: R - D, int, hum, avis: Math.round(hum.reduce((s, h) => s + h.v, 0) / 4) };
}
const EVTS = [
  { t: 'Vous héritez d’un déficit', i: 'perso-male-d', x: 'Avant toi, tout était ouvert… mais la ville dépensait plus qu’elle ne recevait. À toi de choisir !' },
  { t: 'Le toit de l’école fuit', i: 'objet-books', x: 'Le réparer coûte <b class="nb">800 000 €</b>, une seule fois. Si tu attends, il coûtera <b class="nb">1 100 000 €</b> l’an prochain.', choix: true },
  { t: 'L’usine de carton ferme', i: 'objet-box', x: 'Elle payait des impôts à la ville. Chaque année, tu reçois <b class="nb">300 000 €</b> de moins.' },
  { t: 'Une inondation', i: 'objet-firetruck', x: '' }];

function jeuVille(scene, fini) {
  const st = { an: 0, impot: 600, niv: Object.fromEntries(SERVICES.map(s => [s[0], 2])), dette: 0, usine: false, fuite: false, travaux: null, toit: null }, hist = [];
  const debut = () => {
    st.travaux = null; if (st.an === 2) st.usine = true;
    if (st.an === 1) { st.toit = 'fait'; } if (st.an === 2) { st.fuite = false; if (st.toit === 'attend') st.travaux = ['Toit de l’école', 1100]; }
    if (st.an === 3) { const c = st.niv.pompiers ? 400 : 800; st.travaux = ['Réparer les dégâts', c]; EVTS[3].x = `La rivière déborde. ${st.niv.pompiers ? 'Les pompiers sont intervenus vite' : 'Sans pompiers, les secours ont mis des heures'} : les réparations coûtent <b class="nb">${mille(c)}</b>.`; }
    dessine();
  };
  const dessine = () => {
    const e = EVTS[st.an];
    scene.innerHTML = `<div class="mairie"><div class="vue"><div class="annees">${[1, 2, 3, 4].map(a => `<span class="${a === st.an + 1 ? 'ici' : ''}">Année ${a}</span>`).join('')}</div><div class="ville">${villeHTML()}${HABITANTS.map((h, i) => `<span class="humeur" data-h="${i}" style="left:${LIEUX[h.l].g + LIEUX[h.l].l / 2}%;top:${LIEUX[h.l].h + 1}%"></span>`).join('')}</div>
      <div class="avis">${HABITANTS.map((h, i) => `<div class="hab" data-h="${i}">${img(h.img)}<div><b>${h.n}</b><small>${h.d}</small><span class="mot"></span></div></div>`).join('')}</div></div>
      <div class="panneau"><div class="evt">${img(e.i)}<div><h2>${e.t}</h2><p>${e.x}${st.an === 2 && st.toit === 'attend' ? ' Et le toit de l’école ne peut plus attendre.' : ''}</p>${e.choix ? '<div class="tri3 toit"><button type="button" data-t="fait">Réparer cette année</button><button type="button" data-t="attend">Attendre un an</button></div>' : ''}</div></div>
      <div class="carte regie"><h2>Le budget de l’année ${st.an + 1}</h2>${st.an ? '' : '<p class="consigne"><b>Ta mission sur 4 ans :</b> des habitants contents (70 sur 100 ou plus) et une dette d’au plus <b class="nb">200 € par habitant</b> à la fin.</p>'}
        <div class="suivi"><div class="balance"></div><p class="solde"></p></div>
        <label class="imp"><span>Impôt par habitant : <b class="gd"></b> par an</span><input class="cur" type="range" min="400" max="900" step="10" value="${st.impot}"></label><p class="petit-c"></p>
        <div class="services">${SERVICES.map(([k, n, c]) => `<div class="serv"><span class="n">${n}<br><small></small></span><span class="tri3" role="group" aria-label="${n}">${['Fermé', 'Réduit', 'Complet'].map((t, i) => `<button type="button" class="${i ? '' : 'f'}" data-k="${k}" data-i="${i}">${t}</button>`).join('')}</span></div>`).join('')}</div>
        <div class="pied"><button class="btn voter" type="button">Voter ce budget</button></div></div></div></div>`;
    $('.imp input', scene).oninput = v => { st.impot = +v.target.value; maj(); };
    $$('.serv button', scene).forEach(b => b.onclick = () => { st.niv[b.dataset.k] = +b.dataset.i; maj(); });
    $$('.toit button', scene).forEach(b => b.onclick = () => { st.toit = b.dataset.t; maj(); });
    $('.voter', scene).onclick = vote; maj();
  };
  const maj = () => {
    if (st.an === 1) { st.travaux = st.toit === 'fait' ? ['Toit de l’école', 800] : null; st.fuite = st.toit === 'attend'; $$('.toit button', scene).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === st.toit)); }
    const a = anneeVille(st), M = Math.max(a.R, a.D, 5200);
    $('.balance', scene).innerHTML = `<div class="bb"><span>Recettes</span><div class="bv"><i style="width:${a.R / M * 100}%;background:#13804f">${mille(a.R)}</i></div></div><div class="bb"><span>Dépenses</span><div class="bv"><i style="width:${a.D / M * 100}%;background:#b9500f">${mille(a.D)}</i></div></div>`;
    const s = $('.solde', scene); s.className = 'solde puce ' + (a.solde < 0 ? 'mal' : 'bon'); s.innerHTML = (a.solde < 0 ? `Déficit : il faut emprunter <b>${mille(-a.solde)}</b>` : a.solde > 0 ? `Excédent : la ville met de côté <b>${mille(a.solde)}</b>` : 'Budget équilibré <b>0 €</b>') + `<span>${st.dette > 0 ? `Dette déjà là : ${mille(st.dette)} (intérêts : ${mille(a.int)})` : st.dette < 0 ? `Réserve : ${mille(-st.dette)}` : 'Aucune dette pour l’instant'}${st.travaux ? `. Travaux : ${mille(st.travaux[1])}` : ''}</span>`;
    $('.imp .gd', scene).textContent = eur(st.impot); $('.petit-c', scene).textContent = `${nb(HAB)} habitants × ${eur(st.impot)} = ${mille(st.impot * 5)}`;
    SERVICES.forEach(([k, , c], j) => { const r = $$('.serv', scene)[j]; $('small', r).textContent = mille(c * NIV[st.niv[k]]); $$('button', r).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === st.niv[k])); const L = $(`.lieu[data-lieu=${k}]`, scene); L.classList.toggle('ferme', !st.niv[k]); L.classList.toggle('reduit', st.niv[k] === 1); });
    a.hum.forEach((h, i) => { const f = h.v >= 80 ? '😄' : h.v >= 60 ? '🙂' : h.v >= 40 ? '😐' : '😠'; $(`.humeur[data-h="${i}"]`, scene).textContent = f; const H = $(`.hab[data-h="${i}"]`, scene); $('.mot', H).textContent = `${f} ${h.mot}`; });
  };
  const vote = () => {
    const a = anneeVille(st), avant = st.dette; st.dette -= a.solde; hist.push({ avis: a.avis, dette: st.dette, impot: st.impot }); bip(520, 660, 880);
    const p = $('.regie', scene), der = st.an === 3; $$('button,input', $('.panneau', scene)).forEach(b => b.disabled = true);
    p.innerHTML = `<h2>Bilan de l’année ${st.an + 1}</h2><div class="bilan-l"><div class="puce ${a.avis >= 70 ? 'bon' : 'mal'}">Avis des habitants<b>${a.avis} sur 100</b></div><div class="puce ${st.dette > 1000 ? 'mal' : 'bon'}">${st.dette < 0 ? 'Réserve' : 'Dette'} par habitant<b>${eur(Math.abs(st.dette) * 1000 / HAB)}</b></div></div>
      <p>${a.solde < 0 ? `Il manquait ${mille(-a.solde)} : la ville a emprunté.` : a.solde > 0 ? `Il restait ${mille(a.solde)}${avant > 0 ? ' : la ville a remboursé une partie de sa dette.' : ' : la ville les garde de côté.'}` : 'Recettes et dépenses sont égales : la ville n’a rien emprunté.'}</p>${st.dette > 0 && !der ? `<p>L’an prochain, il faudra payer 5 % d’intérêts sur ${mille(st.dette)} : <b class="nb">${mille(Math.round(st.dette * .05))}</b>. 10 % d’abord, puis la moitié !</p>` : ''}`;
    boutonSuite(p, der ? bilan : () => { st.an++; debut(); scrollTo(0, 0); }, der ? 'Voir le bilan des 4 ans' : `Passer à l’année ${st.an + 2}`);
  };
  const bilan = () => {
    const avis = Math.round(hist.reduce((s, h) => s + h.avis, 0) / 4), dh = st.dette * 1000 / HAB, a = avis >= 70 ? 50 : avis >= 60 ? 35 : 20, d = dh <= 200 ? 50 : dh <= 400 ? 35 : 20;
    scene.innerHTML = `<div class="fin"><div class="diplome"><h1>${a + d === 100 ? 'Mission réussie !' : a === 50 ? 'Une ville heureuse, mais endettée' : d === 50 ? 'Une ville sans grosse dette, mais des habitants fâchés' : 'Pas facile, d’être maire !'}</h1>
      <div class="bilan-l"><div class="puce ${avis >= 70 ? 'bon' : 'mal'}">Avis moyen sur 4 ans<b>${avis} sur 100</b></div><div class="puce ${dh <= 200 ? 'bon' : 'mal'}">${dh < 0 ? 'Réserve' : 'Dette'} par habitant<b>${eur(Math.abs(dh))}</b></div><div class="puce">Impôt la dernière année<b>${eur(st.impot)}</b></div></div>
      <p>${dh > 0 ? `Les habitants des prochaines années devront rembourser ${mille(st.dette)}, plus les intérêts.` : 'Tu ne laisses aucune dette aux prochains habitants.'} ${st.toit === 'attend' ? 'Attendre pour le toit a coûté 300 000 € de plus : parfois, emprunter pour réparer tout de suite revient moins cher.' : 'Tu as réparé le toit tout de suite : c’était moins cher que d’attendre.'}</p>
      <div class="retour vu info"><b class="t">Et en vrai ?</b><div>La France aussi dépense plus qu’elle ne reçoit. Mi-2026, sa dette publique dépasse <b class="nb">3 500 milliards d’euros</b> : plus de <b>50 000 € par habitant</b>. Emprunter n’est ni bien ni mal : tout dépend de ce qu’on construit avec, et de ce qu’on laisse à rembourser. Il n’y a pas une seule bonne réponse, c’est pour cela que l’on vote.</div></div></div></div>`;
    gagner(a + d, 100, $('.diplome', scene)); boutonSuite($('.diplome', scene), fini, 'Terminer l’épisode');
  };
  debut();
}
