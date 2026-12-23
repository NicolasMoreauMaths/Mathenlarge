/* Premier salaire — les épisodes. Chaque étape : { qui, dit, titre, consigne, monte(z, suite) }.
   Les textes peuvent être des fonctions : les montants dépendent du personnage choisi. */
'use strict';
const PERSOS = {
  patron: ['Marc, ton patron', 'perso-male-b'], caisse: ['Jade, caissière', 'perso-employee'], banque: ['Mme Leroux, banquière', 'perso-female-d'],
  impots: ['M. Diallo, agent des impôts', 'perso-male-a'], maire: ['M. Morel, le maire', 'perso-male-d'], rapido: ['Rick, de Rapido-Crédit', 'perso-raider'],
  police: ['Brigadier Petit', 'perso-male-c'], voisine: ['Samia, ta voisine', 'perso-female-c']
};
const mensualite = (C, taux, n) => { const t = taux / 1200; return C * t / (1 - Math.pow(1 + t, -n)); };

const EPISODES = [
/* ─────────────────────────── 1. FICHE DE PAIE ─────────────────────────── */
{ id: 'paie', mois: 'Septembre', titre: 'Ta première paie', lieu: 'travail', nomLieu: 'Le travail', e: '💼', c: '#b9500f', cc: '#fff0e3',
  intro: () => `Premier mois de travail terminé ! Ton contrat dit <b class="nb">${eur(moi().brut)}</b> par mois. Mais ce n'est pas ce qui arrive sur ton compte.`,
  etapes: [
  { qui: 'patron', dit: () => `Salut ${moi().nom} ! Tiens, voilà ta fiche de paie. Avant de l'ouvrir… tu crois que tu vas toucher combien ?`,
    titre: 'Fais ton pari', consigne: () => `Le contrat annonce <b class="nb">${eur(moi().brut)} brut</b>. Déplace le curseur : combien vas-tu recevoir ? Il n'y a pas de mauvaise réponse, on vérifiera après.`,
    monte(z, suite) {
      const B = moi().brut; z.insertAdjacentHTML('beforeend', `<p class="gros" id="p-v"></p><input class="cur" type="range" min="${B / 2}" max="${B}" step="${B / 100}" value="${B}" aria-label="Mon pari"><div class="pied"><button class="btn" type="button">C'est mon pari</button></div>`);
      const i = $('input', z), m = () => { $('#p-v').textContent = eur(+i.value); i.setAttribute('aria-valuetext', eur(+i.value)); }; i.oninput = m; m(); $('.btn', z).onclick = () => { S.paris.net = +i.value; sauver(); suite(); };
    } },
  { qui: 'voisine', salle: 'courrier', dit: 'Mon fils avait de la fièvre, je l’ai emmené chez le médecin. La visite coûte 30 €. Heureusement, je ne paie presque rien !',
    titre: 'Chez le médecin : qui paie ?', consigne: 'La visite coûte <b>30 €</b>. La Sécurité sociale en paie <b>70 %</b>. Tranche la part de la Sécurité sociale. Chaque trait vaut 10 %.',
    monte(z, suite) {
      coupe(z, { total: 30, pas: 1, rep: 21, depart: 0, grad: 10, gauche: 'La Sécu paie', droite: 'Il reste', verif: () => 'Un trait, c’est 10 % de 30 €, donc 3 €. Combien faut-il de traits pour faire 70 % ?',
        bravo: tprop('Pourcentage (%)', [100, 10, 70], 'Prix (€)', [30, 3, 21]) + '<p>Il reste 9 €. C’est là que la mutuelle arrive : elle paie ce reste.</p><p>Pour une visite à 30 €, ça paraît peu. Mais une opération peut coûter des milliers d’euros ! Sans ce système, beaucoup de gens ne pourraient pas se soigner. Et l’argent de la Sécu et de la mutuelle vient… de ta fiche de paie.</p>', suite });
    } },
  { qui: 'patron', dit: 'Tu sais maintenant à quoi ça sert. Regarde ton salaire : je l’ai découpé en 100 cases. Une partie va dans le pot commun.',
    titre: 'Colorie les cotisations', consigne: () => `Ton salaire brut, <b class="nb">${eur(moi().brut)}</b>, est partagé en 100 cases : <b>une case, c'est 1 %</b>. Choisis une couleur, puis colorie en glissant sur les cases.`,
    monte(z, suite) {
      const L = [['Retraite', 'pour payer les pensions des retraités', 11, '#ff9d4d'], ['CSG', 'pour les soins, les familles, le chômage', 10, '#8b78f5'], ['Mutuelle', 'pour compléter la Sécu', 1, '#ff7fa5']];
      z.insertAdjacentHTML('beforeend', `<div class="paie"><div class="cent" aria-label="100 cases">${Array.from({ length: 100 }, (_, i) => `<button type="button" data-i="${i}" aria-label="case ${i + 1}"></button>`).join('')}</div>
        <div><div class="pots">${L.map((l, i) => `<button type="button" class="pot" data-p="${i}"><span class="coul" style="background:${l[3]}"></span><span><b>${l[0]} : ${l[2]} %</b><small>${l[1]}</small></span><span class="cpt"></span></button>`).join('')}</div>
        <div class="pied"><button class="btn valide" type="button">Vérifier</button><button class="btn clair petit gomme" type="button">Tout effacer</button></div></div></div>`);
      const g = $$('.cent button', z), P = $$('.pot', z), et = Array(100).fill(-1); let pot = 0, err = 0, mode = null, vu = -1;
      const maj = () => { g.forEach((b, i) => b.className = et[i] < 0 ? '' : 'p' + et[i]); P.forEach((p, i) => { const n = et.filter(x => x === i).length; $('.cpt', p).textContent = n + (n > 1 ? ' cases' : ' case'); p.classList.toggle('actif', i === pot); p.setAttribute('aria-pressed', i === pot); p.classList.toggle('bon', n === L[i][2]); }); };
      P.forEach((p, i) => p.onclick = () => { pot = i; maj(); });
      const peint = i => { if (i === vu) return; vu = i; if (mode === 'met') et[i] = pot; else if (et[i] === pot) et[i] = -1; maj(); };
      const G = $('.cent', z), sous = e => { const b = document.elementFromPoint(e.clientX, e.clientY); return b && b.dataset && b.dataset.i !== undefined ? +b.dataset.i : -1; };
      G.onpointerdown = e => { const i = sous(e); if (i < 0) return; e.preventDefault(); vu = -1; mode = et[i] === pot ? 'ote' : 'met'; peint(i); const mv = v => { const k = sous(v); if (k >= 0) peint(k); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); };
      g.forEach((b, i) => b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); et[i] = et[i] === pot ? -1 : pot; maj(); } });
      $('.gomme', z).onclick = () => { et.fill(-1); maj(); };
      $('.valide', z).onclick = () => { const k = L.findIndex((l, i) => et.filter(x => x === i).length !== l[2]); if (k < 0) { G.style.pointerEvents = 'none'; $('.gomme', z).remove(); retour(z, 'ok', 'Voilà ton salaire découpé !', '11 + 10 + 1 = 22 cases colorées. Il reste <b>78 cases vertes : c’est pour toi</b>.'); gagner(prime(err), 40, G); boutonSuite(z, suite); } else { err++; retour(z, 'ko', 'Compte encore', `« ${L[k][0]} », c'est ${L[k][2]} % : il faut ${L[k][2]} case${L[k][2] > 1 ? 's' : ''}.`); pot = k; maj(); } };
      maj();
    } },
  { qui: 'patron', dit: 'Voici ta fiche de paie officielle. L’imprimante a mangé les montants ! Tu m’aides à la remplir ?',
    titre: 'Remplis ta fiche de paie', consigne: () => `Glisse chaque montant à sa place. Pense aux 100 cases : combien d'euros vaut une seule case de ${eur(moi().brut)} ?`,
    monte(z, suite) {
      const B = moi().brut, u = B / 100, f = fiche(moi());
      z.insertAdjacentHTML('beforeend', `<div class="bulletin"><div class="tete"><span>Bulletin de paie · septembre</span><span>${moi().nom}, ${moi().metier}</span></div>
        <div class="l"><span>Salaire brut<small>100 cases</small></span><span class="val">${eur(B)}</span></div>
        <div class="l"><span>Valeur d'une case<small>1 % du brut</small></span><span class="trou" data-cible="u">?</span></div>
        <div class="l"><span>Retraite<small>11 % du brut</small></span><span class="trou" data-cible="r">?</span></div>
        <div class="l"><span>CSG<small>10 % du brut</small></span><span class="trou" data-cible="c">?</span></div>
        <div class="l"><span>Mutuelle<small>1 % du brut</small></span><span class="val">− ${eur(u)}</span></div>
        <div class="l net"><span>Salaire net<small>brut − cotisations</small></span><span class="trou" data-cible="n">?</span></div></div>`);
      etiquettes(z, { max: 60, cartes: [u, 11 * u, 10 * u, f.net, u / 10 * 11, B - 11 * u].map(eur), trous: {
        u: { rep: eur(u), aide: `1 %, c'est une case sur 100. Partage ${eur(B)} en 100.` }, r: { rep: eur(11 * u), aide: 'La retraite prend 11 cases. Tu connais la valeur d’une case.' },
        c: { rep: eur(10 * u), aide: '10 cases sur 100, c’est un dixième du salaire brut.' }, n: { rep: eur(f.net), aide: 'Enlève toutes les cotisations du brut : retraite, CSG et mutuelle.' } },
        fini: () => { const d = S.paris.net - f.net; retour(z, 'ok', `Ton salaire net : ${eur(f.net)}`, tprop('Pourcentage (%)', [100, 1, 78], 'Montant (€)', [nb(B), nb(u), nb(f.net)]) + (Math.abs(d) < u ? '<p>Ton pari était presque parfait, bravo !</p>' : `<p>Tu avais parié ${eur(S.paris.net)}, soit ${eur(Math.abs(d))} ${d > 0 ? 'de trop' : 'de moins'}. ${d > 0 ? 'Presque tout le monde se fait surprendre la première fois.' : ''}</p>`)); boutonSuite(z, suite); } });
    } },
  { qui: 'voisine', dit: 'Quoi, on te prend 22 % ? Attends, regarde où part cet argent. Tu connais sûrement ces gens…',
    titre: 'Qui en profite ?', consigne: 'Chaque cotisation aide quelqu’un, aujourd’hui. Glisse chaque situation vers la cotisation qui la paie.',
    monte(z, suite) {
      tri(z, { bacs: [{ t: 'Retraite', s: 'les personnes âgées' }, { t: 'CSG', s: 'soins, familles, chômage' }], items: melange([
        { html: img('perso-male-g') + 'Paul, 70 ans, reçoit sa pension', bac: 0, mini: '<span>Paul</span>', ko: 'Paul a fini de travailler : qui lui verse un revenu chaque mois ?' },
        { html: img('objet-ambulance') + 'Lina s’est cassé la jambe', bac: 1, mini: '<span>Lina</span>', ko: 'Un plâtre, l’hôpital : cela concerne la santé.' },
        { html: img('objet-box') + 'L’usine d’Hugo a fermé', bac: 1, mini: '<span>Hugo</span>', ko: 'Hugo est au chômage. Regarde ce que chaque cotisation finance.' },
        { html: img('perso-female-c') + 'Samia élève deux enfants', bac: 1, mini: '<span>Samia</span>', ko: 'Samia reçoit des allocations familiales. Regarde ce que chaque cotisation finance.' }]),
        fini: () => { const f = fiche(moi()); retour(z, 'ok', 'Un jour toi, un jour les autres', `C'est un système de solidarité : tu aides aujourd'hui, tu seras aidé demain. Il reste une dernière ligne sur ta fiche : l'impôt sur le revenu. Ce n'est pas une cotisation : il ne sert pas à la santé ou aux retraites, mais à l'école, à la police, aux routes… Le tien ce mois-ci : <b class="nb">${eur(f.mois)}</b>. Il reste <b class="nb">${eur(f.verse)}</b> sur ton compte. On verra en avril comment cet impôt se calcule !`); boutonSuite(z, suite); } });
    } }],
  retenir: ['<b>Brut</b> = écrit sur le contrat. <b>Net</b> = après les cotisations. L’écart est d’environ 22 %.', 'Les cotisations paient les retraites, la santé, le chômage et la famille.', 'Une fiche de paie se garde jusqu’à la retraite.'] },

/* ─────────────────────────── 2. COURRIER ─────────────────────────── */
{ id: 'courrier', mois: 'Octobre', titre: 'La pile de courrier', lieu: 'appart', nomLieu: 'Ton appartement', e: '✉️', c: '#1b7a55', cc: '#e4f7ee',
  intro: () => 'Tu as ton premier appartement ! Et ta première pile de courrier. Des factures, des papiers importants… et quelques pièges.',
  etapes: [
  { qui: 'police', dit: 'Bonjour ! En ce moment, il y a beaucoup de faux messages. Lis bien qui écrit et ce qu’on te demande.',
    titre: 'Trie ton courrier', consigne: 'Glisse chaque lettre au bon endroit. Attention : si c’est une arnaque, ne paie surtout pas !',
    monte(z, suite) {
      const h = moi(), u = h.brut / 100, L = (lg, exp, quoi, ti, tx) => `<div class="exp"><span class="lg">${lg}</span><span><b>${exp}</b>${quoi}</span></div><h3>${ti}</h3><p>${tx}</p>`;
      const PAYER = 0, GARDER = 1, FAUX = 2, sms = 'sms';
      const base = [
        { html: L('🏠', 'Agence du Pont', 'Avis d’échéance', 'Loyer d’octobre', `Merci de régler <b class="nb">${eur(h.loyer)}</b> <span data-indice="v">avant le 10 octobre</span>. Même numéro de contrat que sur ton bail.`), bac: PAYER, mini: '<span>loyer</span>', ok: 'Une somme, une date limite, un expéditeur que tu connais : c’est à payer.', ko: 'L’agence qui te loue l’appartement te demande une somme avant une date.' },
        { classe: sms, html: L('📱', '+44 7 58 21 90 13', 'SMS', 'Colis bloqué', `Votre colis est en attente. Payez <span data-indice="f">1,99 €</span> de frais ici : <span class="lien" data-indice="f">suivi-livraison-colis.top</span>`), bac: FAUX, mini: '<span>faux colis</span>', titreOk: 'Arnaque évitée !', ok: 'Numéro étranger, lien bizarre, petite somme. Le but n’est pas de prendre 1,99 € : c’est de voler ton numéro de carte. Transfère ce SMS au <b>33700</b>.', ko: 'As-tu commandé quelque chose ? Regarde le numéro et l’adresse du site.' },
        { html: L('📄', 'Marc, ton patron', 'Bulletin de paie', 'Salaire de septembre', `Net versé : <b class="nb">${eur(fiche(h).verse)}</b>. <span data-indice="v">Document à conserver</span> sans limite de durée.`), bac: GARDER, mini: '<span>paie</span>', ok: 'Elle servira à calculer ta retraite, dans très longtemps !', ko: 'Personne ne te demande d’argent ici. Mais ce papier te servira plus tard.' },
        { html: L('💶', 'Service des impôts', 'remboursement@impots-info.net', 'Vous avez droit à 284,60 €', `Pour recevoir votre remboursement, <span data-indice="f">indiquez votre numéro de carte bancaire</span> <span data-indice="f">sous 24 heures</span> : <span class="lien" data-indice="f">impots-info.net</span>`), bac: FAUX, mini: '<span>faux impôts</span>', titreOk: 'Arnaque évitée !', ok: 'Le vrai site finit par <b>.gouv.fr</b>. Les impôts ne demandent jamais ta carte par mail pour te rembourser.', ko: 'Pour te rembourser, a-t-on besoin de ton numéro de carte ? Lis bien l’adresse du site.' },
        { html: L('⚡', 'Électricité de Valclair', 'Facture n° 2041', 'Ta facture d’électricité', `Total : <b>85 €</b>, <span data-indice="v">à régler avant le 28 octobre</span>.`), bac: PAYER, mini: '<span>électricité</span>', ok: 'À payer… mais ce montant est bizarre. On va vérifier la facture juste après !', ko: 'C’est ton fournisseur, avec un montant et une date limite.' },
        { classe: sms, html: L('🏦', 'Ta banque', 'SMS du 07 44 12 66 08', 'Virement suspect de 800 €', `Pour l’annuler, appelle ce numéro et <span data-indice="f">donne le code que tu vas recevoir</span>. <span data-indice="f">Fais vite !</span>`), bac: FAUX, mini: '<span>faux conseiller</span>', titreOk: 'Arnaque évitée !', ok: 'Une vraie banque ne demande <b>jamais</b> un code. On te presse pour t’empêcher de réfléchir. Raccroche et appelle le numéro écrit au dos de ta carte.', ko: 'On te fait peur et on te presse. Ta banque te demanderait-elle un code secret ?' },
        { html: L('🛡️', 'Assurance Tranquille', 'Attestation', 'Assurance habitation', `Votre logement est assuré jusqu’au 30 septembre prochain. <span data-indice="v">Attestation à présenter en cas de besoin.</span>`), bac: GARDER, mini: '<span>assurance</span>', ok: 'En cas de fuite ou d’incendie, ce papier vaut de l’or. Un locataire doit être assuré.', ko: 'Pas de somme à payer ici. À quoi servirait ce papier après une fuite d’eau ?' },
        { classe: sms, html: L('💸', '@argent.facile', 'Message privé', 'Gagne 500 € par semaine !', `Rien à faire : tu reçois des virements <span data-indice="f">sur ton compte</span>, tu les renvoies et <span data-indice="f">tu gardes 10 %</span>.`), bac: FAUX, mini: '<span>argent facile</span>', titreOk: 'Tu as bien fait !', ok: 'Cet argent est volé. Prêter son compte s’appelle faire la « mule » : c’est un délit, même à 14 ans. Parles-en à un adulte.', ko: 'De l’argent sans travailler… D’où viennent ces virements, à ton avis ?' },
        { html: L('🌐', 'Ta box internet', '2ᵉ rappel, contrat n° 5518', 'Facture impayée : 29 €', `Sans paiement <span data-indice="v">avant le 20 octobre</span>, des frais de retard de 10 € seront ajoutés.`), bac: PAYER, mini: '<span>internet</span>', ok: 'Un oubli peut coûter cher. Si tu ne peux pas payer, appelle : on peut souvent étaler le paiement.', ko: 'C’est ton contrat, et c’est déjà le deuxième rappel…' }];
      tri(z, { un: true, max: 20, bacs: [{ t: '💳 À payer' }, { t: '🗂️ À garder' }, { t: '🚫 Arnaque' }], items: base, fini: suite });
    } },
  { qui: 'voisine', dit: '85 € d’électricité pour ton petit appartement ? Montre-moi ça, il y a une erreur, c’est sûr.',
    titre: 'Trouve la ligne fausse', consigne: 'Une seule ligne de cette facture est fausse. Touche-la !',
    monte(z, suite) {
      const l = ['Compteur au début du mois|4 210 kWh', 'Compteur à la fin du mois|4 460 kWh', 'Consommation|350 kWh', 'Prix d’un kWh|0,20 €', 'Abonnement|15 €', 'Total : 350 × 0,20 + 15|85 €']; let err = 0;
      z.insertAdjacentHTML('beforeend', `<div class="facture"><div class="tete"><span>⚡ Électricité de Valclair</span><span>octobre</span></div>${l.map((x, i) => `<button type="button" class="lf${i === 5 ? ' tot' : ''}" data-i="${i}"><span>${x.split('|')[0]}</span><b class="nb">${x.split('|')[1]}</b></button>`).join('')}</div>`);
      $$('.lf', z).forEach(b => b.onclick = () => { if (+b.dataset.i === 2) { $$('.lf', z).forEach(x => x.disabled = true); b.classList.add('faux'); retour(z, 'ok', 'Tu as l’œil !', 'Le compteur est passé de 4 210 à 4 460 : cela fait <b>250 kWh</b>, pas 350. On t’a compté 100 kWh de trop.'); gagner(prime(err), 40, b); boutonSuite(z, suite, 'Corriger la facture'); }
        else { err++; secoue(b); retour(z, 'ko', 'Cette ligne va bien', +b.dataset.i === 5 ? 'Avec les nombres écrits, le calcul du total est juste. L’erreur vient d’une ligne au-dessus.' : 'Compare les deux nombres du compteur : combien de kWh as-tu utilisés ?'); } });
    } },
  { qui: 'voisine', dit: 'Bien joué ! Maintenant, demande une nouvelle facture. Tu sais combien elle doit afficher ?',
    titre: 'Le vrai prix', consigne: 'Tu as utilisé <b>250 kWh</b> à <b>0,20 €</b> l’un, et l’abonnement coûte <b>15 €</b>. Fais glisser jusqu’au bon total.',
    monte(z, suite) {
      coupe(z, { total: 85, pas: 1, rep: 65, depart: 85, gauche: 'Vraie facture', droite: 'Tu économises', verif: v => v === 50 ? 'Tu as le prix de l’électricité. N’oublie pas l’abonnement !' : 'Calcule d’abord le prix de 250 kWh : 100 kWh coûtent 20 €. Ajoute ensuite l’abonnement.',
        bravo: tprop('Énergie (kWh)', [100, 50, 250], 'Prix (€)', [20, 10, 50]) + '<p>50 € d’énergie + 15 € d’abonnement = <b>65 €</b>. Lire une facture vient de te faire gagner 20 €.</p>', suite });
    } },
  { qui: 'voisine', dit: 'Moi, l’hiver, je baisse le chauffage de 1 °C. Tu veux essayer ?',
    titre: 'Fais baisser la facture', consigne: 'Tu veux payer <b>55 €</b> au total le mois prochain. Combien de kWh peux-tu utiliser ? (0,20 € le kWh et 15 € d’abonnement)',
    monte(z, suite) {
      let err = 0; z.insertAdjacentHTML('beforeend', `<p class="gros" id="k-v"></p><input class="cur" type="range" min="0" max="400" step="10" value="250" aria-label="Énergie utilisée en kWh"><div class="pied"><button class="btn" type="button">Vérifier</button></div>`);
      const i = $('input', z), m = () => { $('#k-v').textContent = nb(+i.value) + ' kWh'; }; i.oninput = m; m();
      $('.btn', z).onclick = () => { const v = +i.value, c = v * .2 + 15; if (v === 200) { i.disabled = true; retour(z, 'ok', 'Exactement 55 € !', '55 − 15 = 40 € pour l’énergie. 100 kWh coûtent 20 €, donc 40 € donnent <b>200 kWh</b>. Remarque : même sans rien allumer, tu paies 15 €. Le total n’est donc pas proportionnel à l’énergie.'); gagner(prime(err), 40, i); boutonSuite(z, suite); } else { err++; secoue(i); retour(z, 'ko', `Avec ${nb(v)} kWh, tu paierais ${eur(c)}`, 'L’abonnement prend 15 €. Combien reste-t-il pour l’énergie ?'); } };
    } }],
  retenir: ['Une facture a un montant, une date limite et un expéditeur connu. On la vérifie avant de payer.', 'On te presse, on te demande un code ou ta carte ? <b>C’est une arnaque.</b> SMS : 33700. Aide : 17cyber.gouv.fr.', 'Tu ne peux pas payer ? Appelle avant la date limite, ne laisse pas la lettre fermée.'] },

/* ─────────────────────────── 3. TVA ─────────────────────────── */
{ id: 'tva', mois: 'Novembre', titre: 'L’impôt caché du ticket', lieu: 'magasin', nomLieu: 'Le magasin', e: '🛒', c: '#0f7d74', cc: '#dcf7f4',
  intro: () => 'Tu fais tes courses. Sur le ticket de caisse, tout en bas, trois lettres : TVA. C’est l’impôt qui rapporte le plus d’argent à la France, et tu le paies depuis tout petit.',
  etapes: [
  { qui: 'caisse', dit: 'Salut ! Tu m’aides à étiqueter ? Chaque produit a son taux de TVA. Et il y a un piège !',
    titre: 'À chaque produit son taux', consigne: 'Glisse chaque produit dans le bon bac.',
    monte(z, suite) {
      const P = (i, n, bac, ko, ok) => ({ html: img('objet-' + i) + n, bac, mini: img('objet-' + i, n), ko, ok }), rest = 'Est-ce un besoin de base, un repas au restaurant ou un trajet, ou autre chose ?';
      tri(z, { max: 10, bacs: [{ t: '5,5 %', s: 'nourriture, livres' }, { t: '10 %', s: 'restaurant, transports' }, { t: '20 %', s: 'presque tout le reste' }], items: melange([
        P('loaf-baguette', 'Baguette', 0, 'Le pain, c’est de la nourriture de base.'), P('books', 'Livres', 0, 'Les livres ont un taux réduit, pour que tout le monde puisse lire.'), P('apple', 'Pomme', 0, 'Un fruit, c’est de la nourriture de base.'),
        P('plate-dinner', 'Plat au restaurant', 1, 'Manger au restaurant n’est pas taxé comme des courses.'), P('van', 'Trajet en bus', 1, rest),
        P('laptop', 'Ordinateur', 2, rest), P('clothing-rack', 'Vêtements', 2, 'Surprise : les vêtements n’ont pas de taux réduit.'), P('lollypop', 'Sucette', 2, 'C’est le piège ! Les bonbons ne sont pas vus comme un besoin de base…', 'Les bonbons sont à 20 %, pas à 5,5 % comme le reste de la nourriture. C’était le piège !')]),
        fini: () => { retour(z, 'ok', 'Étiquettes posées !', 'L’État choisit ces taux : plus un produit est jugé indispensable, moins il est taxé. On peut en débattre !'); boutonSuite(z, suite); } });
    } },
  { qui: 'caisse', dit: 'Cet ordinateur vaut 500 € hors taxes. À toi d’ajouter la TVA avant de le mettre en rayon.',
    titre: 'Ajoute la TVA', consigne: 'Le taux est de <b>20 %</b>. Combien faut-il ajouter à <b>500 €</b> ? Chaque trait vaut 10 % du prix.',
    monte(z, suite) {
      coupe(z, { total: 500, pas: 10, rep: 100, grad: 10, gauche: 'TVA à ajouter', droite: 'Reste du prix', verif: v => v === 20 ? '20 %, ce n’est pas 20 €. Cherche d’abord 10 % de 500 €.' : 'Cherche d’abord 10 % de 500 € : c’est un dixième. Et 20 %, c’est deux fois plus.',
        bravo: tprop('Pourcentage (%)', [100, 10, 20], 'Prix (€)', [500, 50, 100]) + '<p>500 + 100 = <b>600 €</b>. C’est le prix affiché, TTC : toutes taxes comprises.</p>', suite });
    } },
  { qui: 'caisse', dit: 'Plus dur ! Ce casque est affiché 120 €, TVA comprise. Quelle part est pour l’État ?',
    titre: 'Retrouve la TVA cachée', consigne: 'Le casque coûte <b>120 € TTC</b>. La TVA est de <b>20 % du prix hors taxes</b>. Tranche le prix en deux : la TVA d’un côté, le magasin de l’autre.',
    monte(z, suite) {
      coupe(z, { total: 120, pas: 1, rep: 20, depart: 60, gauche: 'TVA pour l’État', droite: 'Prix hors taxes', verif: v => v === 24 ? 'Tu as pris 20 % de 120 €. C’est l’erreur classique ! Les 20 % se calculent sur le prix <b>hors taxes</b>. Vérifie : 96 € + 20 % de 96 €, est-ce que ça fait 120 € ?' : `Vérifie : ${eur(120 - v)} hors taxes, plus 20 % de ${eur(120 - v)}. Est-ce que ça fait 120 € ?`,
        bravo: '<p>Le prix hors taxes représente 100 %, le prix TTC représente 120 %.</p>' + tprop('Pourcentage (%)', [120, 100, 20], 'Prix (€)', [120, 100, 20]) + '<p>100 € pour le magasin, <b>20 € pour l’État</b>. On vérifie : 100 + 20 = 120.</p>', suite });
    } },
  { qui: 'caisse', dit: 'Tout le monde paie la même TVA. Mais est-ce que ça pèse pareil sur tout le monde ?',
    titre: 'La même taxe, le même effort ?', consigne: 'Deux personnes achètent le même ordinateur à 600 €, dont <b>100 € de TVA</b>. Quelle part de leur revenu du mois part dans cette TVA ?',
    monte(z, suite) {
      z.insertAdjacentHTML('beforeend', `<div class="offres" style="grid-template-columns:1fr 1fr"><div class="offre">${img('perso-male-g').replace('<img', '<img style="height:110px;margin:auto"')}<span class="nom">Paul reçoit 1 000 €</span><span>La TVA prend</span><span class="trou" data-cible="a">?</span><span>de son mois</span></div><div class="offre">${img('perso-male-b').replace('<img', '<img style="height:110px;margin:auto"')}<span class="nom">Marc gagne 5 000 €</span><span>La TVA prend</span><span class="trou" data-cible="b">?</span><span>de son mois</span></div></div>`);
      etiquettes(z, { cartes: ['10 %', '2 %', '20 %', '5 %'], trous: { a: { rep: '10 %', aide: '100 € sur 1 000 €. Combien cela fait-il pour 100 € de revenu ?' }, b: { rep: '2 %', aide: '100 € sur 5 000 €. Combien cela fait-il pour 100 € de revenu ?' } },
        fini: () => { retour(z, 'ok', 'Même taxe, mais pas le même effort', 'La TVA est la même pour tous. Elle pèse donc plus lourd, en proportion, sur les petits revenus. C’est pour cela qu’il existe des taux réduits… et un autre impôt, calculé différemment. Rendez-vous en avril !'); boutonSuite(z, suite); } });
    } },
  { qui: 'caisse', dit: 'Au fait… toi, tu paies des impôts depuis quel âge ?',
    titre: 'Depuis quand paies-tu des impôts ?', consigne: 'Pense à tout ce que tu viens d’apprendre au magasin.',
    monte(z, suite) { choix(z, { suite, options: [{ t: 'Depuis mon premier salaire', r: 'C’est vrai pour l’impôt sur le revenu. Mais il y a d’autres impôts !' }, { t: 'Depuis mes 18 ans', r: 'Il n’y a pas d’âge pour payer des impôts. Regarde un ticket de caisse…' }, { t: 'Depuis mon premier bonbon acheté avec mon argent de poche', ok: true, r: 'Sur un paquet de bonbons à 1,20 €, il y a 20 centimes de TVA. Tu participes déjà !' }] }); } }],
  retenir: ['La TVA est comprise dans les prix. Taux principaux : 5,5 %, 10 % et 20 %.', 'Les 20 % se calculent sur le prix <b>hors taxes</b>, pas sur le prix affiché.', 'Tout le monde paie la TVA, même les enfants : c’est l’impôt qui rapporte le plus.'] },

/* ─────────────────────────── 4. COMPTE EN BANQUE ─────────────────────────── */
{ id: 'compte', mois: 'Décembre', titre: 'Rester dans le vert', lieu: 'banque', nomLieu: 'La banque', e: '🏦', c: '#5b43d6', cc: '#efebff',
  intro: () => 'Décembre arrive, avec les cadeaux, les sorties et les prélèvements. Ton compte va-t-il tenir jusqu’au 31 ?',
  etapes: [
  { qui: 'banque', dit: 'Je regarde votre compte… Aïe. Si on ne change rien, vous passez dans le rouge. On arrange ça ensemble ?',
    titre: 'Organise ton mois', consigne: () => `Change les dates et choisis tes envies. Trois objectifs : <b>ne jamais passer sous 0 €</b>, garder <b>au moins deux envies</b>, et finir le mois avec <b>au moins 10 % de ton salaire net</b> (${eur(fiche(moi()).net)}).`,
    monte(z, suite) {
      const h = moi(), f = fiche(h), dep = 300; let err = 0;
      const O = [{ n: 'Paie', m: f.verse, j: 5, bloc: 1 }, { n: 'Loyer', m: -h.loyer, j: 2, max: 10, fixe: 1 }, { n: 'Assurance', m: -h.assur, j: 1, max: 15, fixe: 1 }, { n: 'Électricité', m: -65, j: 4, max: 28, fixe: 1 }, { n: 'Téléphone', m: -20, j: 3, max: 20, fixe: 1 }, { n: 'Courses, début', m: -h.courses / 2, j: 3, max: 9, fixe: 1 }, { n: 'Courses, fin', m: -h.courses / 2, j: 16, max: 24, fixe: 1 }, { n: 'Bus', m: -40, j: 8, max: 12, fixe: 1 },
        { n: 'Concert', m: -60, j: 12, max: 31, on: 1 }, { n: 'Baskets', m: -140, j: 14, max: 31, on: 1 }, { n: 'Cadeaux de Noël', m: -150, j: 20, max: 24, on: 1 }, { n: 'Week-end au ski', m: -380, j: 27, max: 31, on: 1 }, { n: 'Console', m: -450, j: 22, max: 31, on: 1 }];
      z.insertAdjacentHTML('beforeend', `<div class="suivi"><svg class="graphe" viewBox="0 0 720 250" role="img" aria-label="Le solde du compte jour après jour"></svg><div class="bilan-l"></div></div><div class="ops">${O.map((o, i) => `<div class="op ${o.fixe || o.bloc ? 'fixe' : ''}" data-i="${i}">${o.fixe || o.bloc ? '<span aria-hidden="true">' + (o.bloc ? '💼' : '🔒') + '</span>' : `<input type="checkbox" checked aria-label="Garder : ${o.n}">`}<span class="n">${o.n}</span><span class="mt${o.m > 0 ? ' plus' : ''}">${o.m > 0 ? '+' : ''}${eur(o.m)}</span>${o.bloc ? '<span></span>' : `<input type="range" min="1" max="${o.max}" value="${o.j}" aria-label="Date : ${o.n}">`}<span class="j"></span></div>`).join('')}</div><p style="margin-top:10px;font-size:.93rem">🔒 = obligatoire. Chaque curseur s’arrête à la date limite de paiement.</p><div class="pied"><button class="btn" type="button">Valider mon mois</button></div>`);
      const calc = () => { let s = dep, mini = s, jm = 1; const P = []; for (let j = 1; j <= 31; j++) { O.filter(o => o.j === j && (o.fixe || o.bloc || o.on)).sort((a, b) => b.m - a.m).forEach(o => s += o.m); if (s < mini) { mini = s; jm = j; } P.push(s); } return { P, fin: s, mini, jm }; };
      const maj = () => {
        const { P, fin, mini } = calc(), hi = Math.max(...P, dep) * 1.12, lo = Math.min(-250, mini * 1.2), X = j => 52 + (j - 1) * 656 / 31, Y = v => 12 + (hi - v) / (hi - lo) * 208; let d = `M${X(1)} ${Y(dep)}`; P.forEach((v, i) => d += ` L${X(i + 1)} ${Y(v)} L${X(i + 2)} ${Y(v)}`);
        const z0 = Y(0), air = d + ` L${X(32)} ${z0} L${X(1)} ${z0} Z`;
        $('.graphe', z).innerHTML = `<defs><clipPath id="hau"><rect x="0" y="0" width="720" height="${z0}"/></clipPath><clipPath id="bas"><rect x="0" y="${z0}" width="720" height="250"/></clipPath></defs><rect x="52" y="${z0}" width="656" height="${220 - z0}" fill="#ffeaec"/><g clip-path="url(#hau)"><path d="${air}" fill="#c9f0da"/><path d="${d}" fill="none" stroke="#13804f" stroke-width="4" stroke-linejoin="round"/></g><g clip-path="url(#bas)"><path d="${air}" fill="#ffb3bb"/><path d="${d}" fill="none" stroke="#c93340" stroke-width="4" stroke-linejoin="round"/></g><line x1="52" x2="708" y1="${z0}" y2="${z0}" stroke="#1d2545" stroke-width="2"/><text x="46" y="${z0 + 5}" text-anchor="end">0 €</text><text x="46" y="24" text-anchor="end">${nb(Math.round(hi / 100) * 100)}</text>${[1, 5, 10, 15, 20, 25, 31].map(j => `<text x="${X(j) + 10}" y="242" text-anchor="middle">${j}</text>`).join('')}`;
        $('.bilan-l', z).innerHTML = `<div class="puce ${mini < 0 ? 'mal' : 'bon'}">Solde le plus bas<b>${eur(mini)}</b></div><div class="puce">Solde le 31<b>${eur(fin)}</b></div><div class="puce ${O.filter(o => o.on).length >= 2 ? 'bon' : 'mal'}">Envies gardées<b>${O.filter(o => o.on).length}</b></div>`;
        $$('.op', z).forEach((e, i) => { $('.j', e).textContent = 'le ' + (O[i].j === 1 ? '1er' : O[i].j); e.classList.toggle('off', !O[i].fixe && !O[i].bloc && !O[i].on); });
      };
      $$('.op', z).forEach((e, i) => { const r = $('[type=range]', e), c = $('[type=checkbox]', e); if (r) r.oninput = () => { O[i].j = +r.value; maj(); }; if (c) c.onchange = () => { O[i].on = c.checked ? 1 : 0; maj(); }; }); maj();
      $('.pied .btn', z).onclick = () => {
        const { fin, mini, jm } = calc(), e = O.filter(o => o.on).length, but = f.net / 10;
        if (mini >= 0 && fin >= but && e >= 2) { $$('input', z).forEach(i => i.disabled = true); retour(z, 'ok', 'Mois réussi !', `10 % de ${eur(f.net)}, c'est ${eur(but)}. Il te reste ${eur(fin)}, et tu n'es jamais passé sous zéro. Payer les charges juste après la paie, c'est une vraie astuce.`); gagner(prime(err, 60), 60, $('.graphe', z)); return boutonSuite(z, suite); }
        err++; retour(z, 'ko', mini < 0 ? `Dans le rouge le ${jm === 1 ? '1er' : jm} : ${eur(mini)}` : fin < but ? 'Pas assez d’épargne' : 'Et le plaisir ?', mini < 0 ? 'Ton solde est négatif : tu es à découvert. La banque peut refuser un paiement et prendre jusqu’à 8 € de frais à chaque fois. Quelles dépenses peuvent attendre la paie du 5 ?' : fin < but ? `Il te reste ${eur(fin)}. Calcule 10 % de ${eur(f.net)} : quelles envies peuvent attendre ?` : 'Garde au moins deux envies : un bon budget prévoit aussi le plaisir.'); $('.retour', z).scrollIntoView({ block: 'center', behavior: 'smooth' });
      };
    } },
  { qui: 'banque', dit: 'Bravo ! Et si vous mettiez un peu d’argent de côté ? Il va travailler pour vous.',
    titre: 'L’argent qui dort… grandit', consigne: 'Tu places <b>1 000 €</b> sur un livret à <b>2 % par an</b>. Combien la banque ajoute-t-elle au bout d’un an ?',
    monte(z, suite) {
      coupe(z, { total: 100, pas: 1, rep: 20, depart: 0, gauche: 'Intérêts d’un an', droite: 'Sur le livret', sommeADroite: false, verif: () => '1 % de 1 000 €, c’est un centième de 1 000 €. Et 2 %, c’est deux fois plus.', bravo: tprop('Pourcentage (%)', [100, 1, 2], 'Montant (€)', ['1 000', 10, 20]) + '<p>Au bout d’un an, tu as <b>1 020 €</b>.</p>', suite });
      const b = $('.coupe-val .b .gd', z), i = $('input', z), m = () => b.textContent = eur(1000 + +i.value); i.addEventListener('input', m); $$('.reglage button', z).forEach(x => x.addEventListener('click', m)); m();
    } },
  { qui: 'banque', dit: 'Et si vous n’y touchez pas pendant dix ans ?',
    titre: 'La boule de neige', consigne: 'Toujours <b>1 000 €</b> à <b>2 %</b>, sans rien retirer. Après <b>10 ans</b>, combien auras-tu ?',
    monte(z, suite) {
      choix(z, { suite, options: [{ t: 'Exactement 1 200 €', r: 'Ce serait vrai si la banque ajoutait 20 € chaque année. Mais la 2ᵉ année, les 2 % se calculent sur 1 020 €, pas sur 1 000 €.' }, { t: 'Un peu plus de 1 200 €', ok: true, r: 'Environ <b>1 219 €</b>. Chaque année, les intérêts rapportent eux aussi des intérêts. Attention : si les prix montent plus vite que ton livret, tu peux acheter moins qu’avant. C’est l’inflation.' }, { t: '1 020 €', r: 'Ça, c’est après un an seulement.' }] });
    } }],
  retenir: ['Un compte sous 0 €, c’est un <b>découvert</b>. Cela peut coûter des frais.', 'Fais passer les prélèvements juste après la paie.', 'Mettre de côté au début du mois, même un peu, évite d’emprunter plus tard.'] },

/* ─────────────────────────── 5. CRÉDIT ─────────────────────────── */
{ id: 'credit', mois: 'Janvier', titre: 'Le vrai prix d’un crédit', lieu: 'banque', nomLieu: 'La banque', e: '🚗', c: '#b3264f', cc: '#ffe9ef',
  intro: () => 'Il te faut une voiture d’occasion pour aller travailler : <b class="nb">3 000 €</b>. Tu ne les as pas. Tu vas devoir emprunter… et bien choisir.',
  etapes: [
  { qui: 'rapido', dit: 'Hé ! Chez Rapido-Crédit, seulement 64 € par mois ! Pas besoin de réfléchir, signe ici !',
    titre: 'Laquelle coûte le moins cher ?', consigne: 'Pour chaque offre, retrouve ce que tu rembourseras <b>en tout</b> pour une voiture à 3 000 €.',
    monte(z, suite) {
      z.insertAdjacentHTML('beforeend', `<div class="offres"><div class="offre crie"><span class="nom">Rapido-Crédit</span><span class="mens">64 €</span><b>par mois !!!</b><span class="mini">pendant 72 mois, TAEG 15 %</span><span>Total</span><span class="trou" data-cible="r">?</span></div><div class="offre"><span class="nom">Banque, 3 ans</span><span class="mens">93 €</span><b>par mois</b><span class="mini">pendant 36 mois, TAEG 7 %</span><span>Total</span><span class="trou" data-cible="b">?</span></div><div class="offre"><span class="nom">Banque, 1 an</span><span class="mens">260 €</span><b>par mois</b><span class="mini">pendant 12 mois, TAEG 7 %</span><span>Total</span><span class="trou" data-cible="a">?</span></div></div>`);
      etiquettes(z, { max: 60, cartes: [4608, 3348, 3120, 3072, 3036].map(eur), trous: { r: { rep: eur(4608), aide: 'Chaque mois 64 €, et cela 72 fois.' }, b: { rep: eur(3348), aide: 'Chaque mois 93 €, et cela 36 fois.' }, a: { rep: eur(3120), aide: 'Chaque mois 260 €, et cela 12 fois.' } },
        fini: () => { retour(z, 'ok', 'La petite mensualité cachait le gros prix', 'Rapido-Crédit coûte <b class="nb">4 608 − 3 000 = 1 608 €</b> d’intérêts : plus de la moitié d’une deuxième voiture ! La banque sur 1 an ne coûte que 120 €, mais il faut pouvoir payer 260 € par mois.'); boutonSuite(z, suite); } });
    } },
  { qui: 'banque', dit: 'Avec votre budget, 130 € par mois, c’est le maximum raisonnable. Cherchons la bonne durée.',
    titre: 'Trouve la bonne durée', consigne: 'Tu empruntes 3 000 € à 7 %. Choisis la durée qui coûte <b>le moins d’intérêts</b>, sans dépasser <b>130 € par mois</b>.',
    monte(z, suite) {
      let err = 0; z.insertAdjacentHTML('beforeend', `<p class="gros" id="d-v"></p><input class="cur" type="range" min="6" max="72" step="1" value="60" aria-label="Durée en mois"><div class="reglage" style="grid-template-columns:44px 44px;justify-content:center"><button type="button" aria-label="Un mois de moins">−</button><button type="button" aria-label="Un mois de plus">+</button></div><div class="barres"></div><div class="pied"><button class="btn valide" type="button">Je signe cette durée</button></div>`);
      const i = $('input', z), maj = () => { const n = +i.value, m = mensualite(3000, 7, n), it = m * n - 3000; $('#d-v').textContent = n + ' mois'; $('.barres', z).innerHTML = `<div class="bb"><span>Chaque mois</span><div class="bv"><i style="width:${Math.min(100, m / 520 * 100)}%;background:${m > 130 ? 'var(--ko)' : 'var(--ok)'}">${eur(Math.ceil(m))}</i></div></div><div class="bb"><span>Intérêts en tout</span><div class="bv"><i style="width:${Math.max(16, it / 700 * 100)}%;background:var(--ep)">${eur(Math.round(it))}</i></div></div>`; };
      i.oninput = maj; maj(); const [a, b] = $$('.reglage button', z); a.onclick = () => { i.value = +i.value - 1; maj(); }; b.onclick = () => { i.value = +i.value + 1; maj(); };
      $('.valide', z).onclick = () => { const n = +i.value, m = mensualite(3000, 7, n); if (n === 25) { [i, a, b].forEach(x => x.disabled = true); retour(z, 'ok', 'Le meilleur équilibre !', '25 mois : tu paies 130 € par mois et environ 232 € d’intérêts en tout. Plus un crédit est long, plus la mensualité baisse… et plus il coûte cher au total.'.replace('232', nb(Math.round(m * n - 3000)))); gagner(prime(err), 40, i); boutonSuite(z, suite); } else { err++; retour(z, 'ko', m > 130 ? 'Trop cher chaque mois' : 'Tu peux payer moins d’intérêts', m > 130 ? `${eur(Math.ceil(m))} par mois, c'est plus que ton maximum. Allonge un peu la durée.` : 'Ta mensualité est encore en dessous de 130 €. Raccourcis un peu la durée.'); } };
    } },
  { qui: 'rapido', dit: 'Attends ! J’ai aussi une carte magique : 1 000 € tout de suite, et tu ne rembourses que 20 € par mois…',
    titre: 'La carte magique', consigne: 'C’est un <b>crédit renouvelable</b> à 21 % par an. Tu dépenses 1 000 €, puis tu rembourses 20 € par mois. À ton avis, au bout de combien de temps as-tu fini ?',
    monte(z, suite) {
      choix(z, { options: [{ t: 'Environ 4 ans', n: 1 }, { t: 'Environ 6 ans', n: 2 }, { t: 'Environ 10 ans', n: 3 }], pari: o => {
        const r = retour(z, 'info', 'Regardons mois par mois…', `<div class="barres"><div class="bb"><span id="r-m">Mois 0</span><div class="bv" style="height:46px"><i id="r-b" style="width:100%;background:var(--ko);transition:none">1 000 €</i></div></div><div class="bb"><span>Déjà payé</span><div class="bv"><i id="r-p" style="width:0;background:var(--ep);transition:none"></i></div></div></div>`);
        let d = 1000, m = 0, p = 0; const pas = () => { const it = d * .0175, v = Math.min(20, d + it); d = d + it - v; p += v; m++; };
        const aff = () => { $('#r-m').textContent = m < 24 ? `Mois ${m}` : `${Math.floor(m / 12)} ans`; $('#r-b').style.width = Math.max(0, d / 10) + '%'; $('#r-b').textContent = d > 120 ? eur(Math.round(d)) : ''; $('#r-p').style.width = p / 24 + '%'; $('#r-p').textContent = p > 200 ? eur(Math.round(p)) : ''; };
        const fin = () => { retour(z, o.n === 3 ? 'ok' : 'info', 'Dix ans ! Et presque 2 400 € payés pour 1 000 €', 'Le premier mois, les intérêts prennent déjà 17,50 € sur tes 20 €. Il ne reste que 2,50 € pour rembourser vraiment. La dette ne bouge presque pas : c’est comme ça que beaucoup de gens se retrouvent coincés.'); gagner(o.n === 3 ? 40 : 20, 40, r); boutonSuite(z, suite); };
        if (calme()) { while (d > .01) pas(); fin(); return; }
        const t = setInterval(() => { if (!r.isConnected) return clearInterval(t); if (d > .01) { pas(); aff(); } else { clearInterval(t); setTimeout(fin, 700); } }, 38);
      } });
    } },
  { qui: 'voisine', dit: 'J’ai connu ça… Rembourse plus chaque mois, et tu sortiras du piège beaucoup plus vite.',
    titre: 'Sors du piège', consigne: 'La dette est de <b>1 000 €</b>, à 21 % par an. Quelle est la <b>plus petite</b> somme à payer chaque mois pour avoir fini en <b>12 mois</b> ?',
    monte(z, suite) {
      let err = 0; z.insertAdjacentHTML('beforeend', `<p class="gros" id="s-v"></p><input class="cur" type="range" min="20" max="150" step="5" value="20" aria-label="Remboursement par mois"><div class="pied"><button class="btn" type="button">Tester</button></div>`);
      const i = $('input', z), m = () => { $('#s-v').textContent = eur(+i.value) + ' par mois'; }; i.oninput = m; m();
      const duree = v => { let d = 1000, n = 0, p = 0; while (d > .01) { const it = d * .0175, x = Math.min(v, d + it); d += it - x; p += x; n++; } return { n, p: Math.round(p) }; };
      $('.btn', z).onclick = () => { const v = +i.value, r = duree(v); if (v === 95) { i.disabled = true; retour(z, 'ok', 'Libre en 12 mois !', `Tu paies ${eur(r.p)} en tout, au lieu de presque 2 400 €. 1 000 € ÷ 12, c'est environ 83 € : il fallait un peu plus, à cause des intérêts.`); gagner(prime(err - 1), 40, i); boutonSuite(z, suite); } else { err++; retour(z, 'ko', `${nb(r.n)} mois, ${eur(r.p)} payés en tout`, v < 95 ? 'Trop long. Combien faudrait-il payer par mois pour rembourser 1 000 € en 12 fois, sans intérêts ? Il faudra un peu plus.' : 'C’est fini à temps, mais une somme un peu plus petite suffirait.'); } };
    } }],
  retenir: ['Regarde le <b>coût total</b> et le <b>TAEG</b>, jamais seulement la mensualité.', 'Plus un crédit est long, plus il coûte cher.', 'Un crédit engage et doit être remboursé. En difficulté ? Les <b>Points conseil budget</b> aident gratuitement.'] },

/* ─────────────────────────── 6. IMPÔT SUR LE REVENU ─────────────────────────── */
{ id: 'impots', mois: 'Avril', titre: 'L’escalier des impôts', lieu: 'impots', nomLieu: 'Le centre des impôts', e: '🧾', c: '#2f4fc4', cc: '#e6edff',
  intro: () => 'C’est la saison de la déclaration de revenus. Tout le monde a un avis sur l’impôt, mais peu de gens savent vraiment comment il se calcule. Toi, tu vas savoir.',
  etapes: [
  { qui: 'impots', dit: 'Une dame vient de refuser une augmentation « pour ne pas changer de tranche ». Qu’en pensez-vous ?',
    titre: 'Fais ton pari', consigne: 'Inès est au bord de la tranche à 30 %. Son patron l’augmente de 2 000 € par an : elle entre dans cette tranche. Que se passe-t-il ?',
    monte(z, suite) { choix(z, { options: [{ t: 'Elle paie 30 % sur tout ce qu’elle gagne : elle y perd !', v: 0 }, { t: 'Elle paie 30 % seulement sur la partie qui dépasse', v: 1 }, { t: 'Son impôt ne change pas', v: 2 }], pari: o => { S.paris.tranche = o.v; sauver(); retour(z, 'info', 'Pari noté !', 'On y reviendra à la fin. D’abord, voyons comment l’impôt fonctionne.'); boutonSuite(z, suite); } }); } },
  { qui: 'impots', dit: 'Imaginez trois bassins. Votre revenu remplit d’abord le premier, puis il déborde dans le suivant.',
    titre: 'Remplis les bassins', consigne: 'Karim, cuisinier, déclare <b>21 600 €</b> pour l’année. Verse son revenu et regarde où il va.',
    monte(z, suite) { cuves(z, 21600, () => {
      retour(z, 'info', 'Deux bassins remplis', 'Les premiers 11 600 € ne sont pas taxés du tout. Les <b class="nb">10 000 €</b> suivants sont dans le bassin à 11 %. Le bassin à 30 % reste vide.'); boutonSuite(z, suite, 'Calculer son impôt'); }, 'male-f'); } },
  { qui: 'impots', dit: 'Seul le deuxième bassin est taxé. À vous de couper la bonne part !',
    titre: 'L’impôt de Karim', consigne: 'Karim a <b>10 000 €</b> dans le bassin à <b>11 %</b>. Tranche la part de l’impôt.',
    monte(z, suite) { coupe(z, { total: 10000, pas: 100, rep: 1100, grad: 10, gauche: 'Impôt', droite: 'Karim garde', verif: v => v === 1000 ? 'Ça, c’est 10 %. Il manque encore 1 % !' : v === 2400 ? 'Tu as compté tout son revenu ! Les premiers 11 600 € ne sont pas taxés.' : '10 % de 10 000 €, c’est un dixième. Ajoute encore 1 %, un centième.',
      bravo: tprop('Pourcentage (%)', [100, 10, 1, 11], 'Montant (€)', ['10 000', '1 000', 100, '1 100']) + '<p>Karim gagne 21 600 € et paie 1 100 € : c’est environ <b>5 %</b> de son revenu, pas 11 % !</p>', suite }); } },
  { qui: 'impots', dit: 'Nadia est vétérinaire, elle gagne plus. Cette fois, je vous laisse tout faire.',
    titre: 'Les bassins de Nadia', consigne: 'Nadia déclare <b>49 600 €</b>. Verse son revenu, puis retrouve ce que contient chaque bassin.',
    monte(z, suite) { cuves(z, 49600, () => {
      const q = $$('.cuve .qte', z); ['a', 'b', 'c'].forEach((k, i) => { q[i].innerHTML = `<span class="trou" data-cible="${k}" style="min-width:0;width:100%">?</span>`; });
      etiquettes(z, { max: 40, cartes: [11600, 18000, 20000, 29600, 49600].map(eur), trous: { a: { rep: eur(11600), aide: 'Le premier bassin est plein. Lis ce qu’il peut contenir.' }, b: { rep: eur(18000), aide: 'Ce bassin va de 11 600 € à 29 600 €. Combien peut-il contenir ?' }, c: { rep: eur(20000), aide: 'Le reste ! Enlève à 49 600 € tout ce qui est dans les deux premiers bassins.' } },
        fini: () => { retour(z, 'ok', 'Parfait !', '11 600 + 18 000 + 20 000 = 49 600. Tout son revenu est bien là.'); boutonSuite(z, suite, 'Calculer son impôt'); } }); }, 'female-e', true); } },
  { qui: 'impots', dit: 'Il ne reste plus qu’à taxer chaque bassin, avec son propre taux.',
    titre: 'L’impôt de Nadia', consigne: 'Glisse l’impôt de chaque bassin, puis le total.',
    monte(z, suite) {
      z.insertAdjacentHTML('beforeend', `<div class="bulletin"><div class="tete"><span>Avis d’impôt</span><span>Nadia, 49 600 €</span></div><div class="l"><span>Bassin 1 : 11 600 €<small>taxé à 0 %</small></span><span class="trou" data-cible="a">?</span></div><div class="l"><span>Bassin 2 : 18 000 €<small>taxé à 11 %</small></span><span class="trou" data-cible="b">?</span></div><div class="l"><span>Bassin 3 : 20 000 €<small>taxé à 30 %</small></span><span class="trou" data-cible="c">?</span></div><div class="l net"><span>Impôt total</span><span class="trou" data-cible="t">?</span></div></div>`);
      etiquettes(z, { max: 60, cartes: [0, 1980, 6000, 7980, 14880, 5456].map(eur), trous: { a: { rep: eur(0), aide: 'Ce bassin est taxé à 0 %.' }, b: { rep: eur(1980), aide: v => v === eur(5456) ? 'Tu as pris 11 % de tout son revenu. Prends seulement les 18 000 € de ce bassin.' : '10 % de 18 000 €, puis encore 1 %.' }, c: { rep: eur(6000), aide: v => v === eur(14880) ? 'Tu as pris 30 % de tout son revenu ! Seuls les 20 000 € de ce bassin sont taxés à 30 %.' : '10 % de 20 000 €, puis trois fois plus.' }, t: { rep: eur(7980), aide: 'Additionne l’impôt des trois bassins.' } },
        fini: () => { retour(z, 'ok', 'Nadia paie 7 980 € d’impôt', 'Elle est « dans la tranche à 30 % », mais elle ne paie pas 30 % de son revenu ! 7 980 € sur 49 600 €, cela fait environ <b>16 %</b>. Souviens-toi : Karim, lui, payait 5 %. Quand le revenu monte, la part de l’impôt monte aussi : on dit que l’impôt est <b>progressif</b>.'); boutonSuite(z, suite); } });
    } },
  { qui: 'impots', dit: 'Revenons à Inès et à son augmentation. Vous avez maintenant tout ce qu’il faut.',
    titre: 'Faut-il refuser l’augmentation ?', consigne: 'Inès déclarait 29 600 € : ses deux premiers bassins étaient pleins. Ses <b>2 000 € de plus</b> tombent dans le bassin à <b>30 %</b>. Tranche la part de l’impôt.',
    monte(z, suite) { coupe(z, { total: 2000, pas: 50, rep: 600, grad: 10, gauche: 'Impôt en plus', droite: 'Inès garde', verif: () => '10 % de 2 000 €, c’est un dixième. Et 30 %, c’est trois fois plus.',
      get bravo() { return `Inès garde <b class="nb">1 400 €</b> de plus. Changer de tranche ne fait jamais perdre d'argent : <b>seule la partie qui dépasse est taxée à 30 %</b>. ${S.paris.tranche === 1 ? 'Ton pari du début était le bon, bravo !' : 'Ton pari du début était l’idée reçue la plus répandue. Maintenant, tu peux l’expliquer à la maison !'}`; }, suite }); } },
  { qui: 'impots', dit: () => { const f = fiche(moi()); return f.impot ? `Et vous, ${moi().nom} ? Voici votre avis d’impôt.` : `Et vous, ${moi().nom} ? Bonne nouvelle…`; },
    titre: 'Ton propre impôt', consigne: '', monte(z, suite) {
      const h = moi(), f = fiche(h); z.insertAdjacentHTML('beforeend', `<div class="bulletin"><div class="tete"><span>Avis d’impôt</span><span>${h.nom}, ${h.metier}</span></div><div class="l"><span>Net de l’année<small>12 × ${eur(f.net)}</small></span><span class="val">${eur(f.net * 12)}</span></div><div class="l"><span>Moins 10 %<small>pour les frais de travail : trajets, repas…</small></span><span class="val">${eur(f.imposable)}</span></div><div class="l"><span>Impôt des bassins<small>0 % puis 11 %</small></span><span class="val">${eur(f.impotBrut)}</span></div><div class="l"><span>Décote<small>une réduction pour les petits impôts</small></span><span class="val">− ${eur(f.decote)}</span></div><div class="l net"><span>À payer dans l’année</span><span class="val">${eur(f.impot)}</span></div></div>`);
      retour(z, 'info', f.impot ? `Soit ${eur(f.mois)} par mois` : 'Tu ne paies pas d’impôt sur le revenu cette année', f.impot ? 'C’est la dernière ligne de ta fiche de paie de septembre. Le compte est bon !' : 'Ton revenu est trop petit pour cela. Mais tu participes quand même : tu paies la TVA à chaque achat et des cotisations sur chaque paie.'); boutonSuite(z, suite);
    } }],
  retenir: ['L’impôt sur le revenu se calcule <b>par tranches</b> : 0 %, 11 %, 30 %, puis 41 % et 45 %.', 'Seule la partie qui dépasse un seuil est taxée au taux suivant. Gagner plus fait toujours gagner plus.', 'Tout le monde déclare ses revenus, même quand il n’y a rien à payer.'] },

/* ─────────────────────────── 7. MAIRIE ─────────────────────────── */
{ id: 'mairie', mois: 'Juin', titre: 'À toi de décider', lieu: 'mairie', nomLieu: 'La mairie', e: '🏛️', c: '#8a5a00', cc: '#fff3d3',
  intro: () => 'Tu as payé des cotisations, de la TVA, peut-être un impôt. Mais où va tout cet argent ? Le maire de Valclair t’invite à passer de l’autre côté : c’est toi qui vas tenir le budget.',
  etapes: [
  { qui: 'maire', dit: 'Voici 1 000 € d’argent public, en pièces de 50 €. À votre avis, comment la France les dépense-t-elle ?',
    titre: 'Où vont 1 000 € ?', consigne: 'Répartis les 20 pièces comme tu crois que cela se passe <b>en vrai</b>. On comparera ensuite avec les chiffres officiels.',
    monte(z, suite) {
      const v = Array(8).fill(0); z.insertAdjacentHTML('beforeend', `<div class="tas" aria-hidden="true"></div><div class="postes">${POSTES.map((p, i) => `<div class="poste"><span class="e">${p[1]}</span><span class="n">${p[0]}</span><span class="v"></span><span class="pm"><button type="button" aria-label="Retirer 50 € : ${p[0]}">−</button><button type="button" aria-label="Ajouter 50 € : ${p[0]}">+</button></span></div>`).join('')}</div><div class="pied"><button class="btn" type="button">Comparer avec la réalité</button></div>`);
      const maj = () => { const r = 20 - v.reduce((a, b) => a + b, 0); $('.tas', z).innerHTML = img('objet-piece').repeat(r) || '<b>Toutes les pièces sont placées !</b>'; $$('.poste', z).forEach((e, i) => { $('.v', e).textContent = eur(v[i] * 50); const [m, p] = $$('button', e); m.disabled = !v[i]; p.disabled = !r; }); $('.pied .btn', z).disabled = r > 0; };
      $$('.poste', z).forEach((e, i) => { const [m, p] = $$('button', e); m.onclick = () => { v[i]--; maj(); }; p.onclick = () => { v[i]++; bip(700); maj(); }; }); maj();
      $('.pied .btn', z).onclick = () => {
        const ecart = POSTES.reduce((s, p, i) => s + Math.abs(p[2] - v[i] * 50), 0) / 2, pts = ecart <= 200 ? 40 : ecart <= 350 ? 30 : 20; const k = POSTES.map((p, i) => i).sort((a, b) => POSTES[b][2] - POSTES[a][2]);
        $('.tas', z).remove(); $('.postes', z).outerHTML = `<div class="bilan-l"><div class="puce" style="background:#d3cbff">Ton idée</div><div class="puce" style="background:var(--or)">La réalité</div></div><div class="compare">${k.map(i => `<div class="r"><span>${POSTES[i][1]} ${POSTES[i][0]}</span><div class="d"><i class="toi" style="width:${v[i] * 50 / 5}%">${eur(v[i] * 50)}</i><i class="vrai" style="width:${POSTES[i][2] / 5}%">${eur(POSTES[i][2])}</i></div></div>`).join('')}</div>`;
        const g = POSTES.map((p, i) => ({ n: p[0], d: v[i] * 50 - p[2] })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
        retour(z, 'info', 'Les retraites et la santé arrivent en tête', `À elles deux : 253 + 201 = <b class="nb">454 €</b> sur 1 000 €, presque la moitié ! Ta plus grosse surprise : « ${g.n} », où tu avais mis ${eur(Math.abs(g.d))} ${g.d > 0 ? 'de trop' : 'de moins'}.`); gagner(pts, 40, $('.compare', z)); boutonSuite(z, suite);
      };
    } },
  { qui: 'maire', dit: 'On croit souvent que l’école est gratuite. Elle est gratuite pour les familles, mais elle a un coût !',
    titre: 'Le prix d’une année de collège', consigne: 'À ton avis, combien coûte <b>une année de collège pour un seul élève</b> ? Professeurs, bâtiments, chauffage, cantine…',
    monte(z, suite) {
      z.insertAdjacentHTML('beforeend', `<p class="gros" id="c-v"></p><input class="cur" type="range" min="0" max="20000" step="250" value="1000" aria-label="Mon estimation"><div class="pied"><button class="btn" type="button">C'est mon estimation</button></div>`);
      const i = $('input', z), m = () => $('#c-v').textContent = eur(+i.value); i.oninput = m; m();
      $('.btn', z).onclick = () => { i.disabled = true; const v = +i.value, d = Math.abs(v - 10450); retour(z, d <= 2000 ? 'ok' : 'info', 'Environ 10 450 € par élève et par an', `Tu avais dit ${eur(v)}. Sur les quatre années de collège, cela fait environ <b class="nb">4 × 10 450 = 41 800 €</b> pour toi. Cet argent vient surtout des impôts de tous, même de ceux qui n’ont pas d’enfant.`); gagner(d <= 2000 ? 40 : d <= 5000 ? 30 : 20, 40, i); boutonSuite(z, suite); };
    } },
  { qui: 'maire', dit: 'Valclair compte 5 000 habitants. Chacun paie le même impôt à la ville, pour simplifier. Une dernière question avant de vous donner les clés…',
    titre: 'Dix euros de plus', consigne: 'Si chaque habitant paie <b>10 € de plus</b> dans l’année, combien la ville reçoit-elle en plus ?',
    monte(z, suite) { choix(z, { suite, txt: 'Prendre les clés de la mairie', options: [{ t: '5 000 €', r: 'Ce serait 1 € par habitant.' }, { t: '50 000 €', ok: true, r: 'Et 100 € de plus par habitant donnent dix fois plus : 500 000 €. Retiens ce nombre, il va te servir !' }, { t: '500 000 €', r: 'Ce serait 100 € par habitant.' }] }); } },
  { ville: true }],
  retenir: ['Les services publics semblent gratuits, mais nous les payons ensemble : impôts, TVA, cotisations.', 'Un budget, c’est choisir : plus de services, moins d’impôts ou moins de dette. On ne peut pas tout avoir.', 'Une dette publique se rembourse plus tard, avec des intérêts. Elle peut être utile pour construire ce qui durera.'] }
];

/* Sur 1 000 € de dépenses publiques (source : ministère de l’Économie, données relayées par MoneyVox ; regroupements faits pour l’activité) */
const POSTES = [['Retraites', '👵', 253], ['Santé', '🏥', 201], ['École et université', '🎓', 88], ['Familles, chômage, aides', '🤝', 107], ['Police, justice, armée', '👮', 61], ['Intérêts de la dette', '🏦', 31], ['Administrations', '🗂️', 66], ['Transports, culture, recherche, environnement…', '🚆', 193]];

/* Les trois bassins de l’impôt : on verse, ça déborde */
function cuves(z, rev, fini, perso, muet) {
  const cap = [11600, 18000, 40000], T = [['0 %', 'jusqu’à 11 600 €'], ['11 %', 'de 11 600 à 29 600 €'], ['30 %', 'au-delà de 29 600 €']];
  z.insertAdjacentHTML('beforeend', `<div class="robinet">${img('perso-' + perso)}<div><div class="reste">${eur(rev)}</div><button class="btn or verse" type="button">Verser le revenu</button></div></div><div class="escalier">${T.map(t => `<div class="cuve"><div class="verre"><div class="qte"></div><div class="eau"></div></div><div class="taux">${t[0]}</div><small>${t[1]}</small></div>`).join('')}</div>`);
  const E = $$('.eau', z), Q = $$('.qte', z), R = $('.reste', z), b = $('.verse', z);
  const aff = x => { let r = x; cap.forEach((c, i) => { const q = Math.min(r, c); r -= q; E[i].style.height = q / c * (i < 2 ? 100 : 92) + '%'; Q[i].textContent = !muet && q ? eur(Math.round(q)) : ''; }); R.textContent = 'Reste à verser : ' + eur(Math.round(rev - x)); };
  b.onclick = () => { b.disabled = true; if (calme()) { aff(rev); b.remove(); return fini(); } const t0 = performance.now(), D = 2600; const f = t => { if (!b.isConnected) return; const k = Math.min(1, (t - t0) / D); aff(rev * k); if (k < 1) requestAnimationFrame(f); else { b.remove(); bip(520, 660); setTimeout(fini, 250); } }; requestAnimationFrame(f); };
}

/* Le grand vrai ou faux */
const VRAIFAUX = [
  ['Si tu changes de tranche d’impôt, tu peux gagner moins qu’avant.', false, 'Seule la partie qui dépasse est taxée plus fort.'],
  ['Un élève de 4e paie déjà un impôt.', true, 'La TVA, à chaque achat.'],
  ['Le crédit avec la plus petite mensualité est le moins cher.', false, 'Il dure souvent plus longtemps, donc il coûte plus d’intérêts.'],
  ['Ta banque peut te demander un code secret par téléphone.', false, 'Jamais. C’est toujours une arnaque.'],
  ['Le salaire net est plus petit que le salaire brut.', true, 'On a retiré les cotisations.'],
  ['Sur un article à 120 € TTC, avec une TVA à 20 %, l’État reçoit 24 €.', false, 'Il reçoit 20 € : les 20 % se calculent sur le prix hors taxes, 100 €.'],
  ['En France, l’armée est la plus grosse dépense publique.', false, 'Ce sont les retraites, puis la santé.'],
  ['Une fiche de paie peut être jetée au bout d’un an.', false, 'On la garde jusqu’à la retraite.'],
  ['Prêter son compte bancaire pour faire passer de l’argent est un délit.', true, 'On risque une condamnation, même mineur.'],
  ['Un pays qui dépense plus qu’il ne reçoit doit emprunter.', true, 'C’est le déficit. Il fait grandir la dette publique.']
];
