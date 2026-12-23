/* Objectif passeport — « J'ai un code » : retrouver son passeport sur un autre ordinateur (voir compte-eleve.js). */
'use strict';
window.CODE = (() => {
  const TXT = { ok: ['☁️', 'Enregistré'], attente: ['…', 'Enregistrement'], envoi: ['…', 'Enregistrement'], panne: ['⚠️', 'Pas enregistré en ligne'], ailleurs: ['…', 'Ouvert ailleurs'], ferme: ['⚠️', 'Code changé'] };
  const PB = {
    forme: ['Ce code n’est pas complet', 'Il ressemble à RENARD-1234-AB : un animal, quatre chiffres et deux lettres.'],
    inconnu: ['Ce code n’existe pas', 'Vérifie chaque lettre et chaque chiffre. Si tu ne trouves pas l’erreur, demande ton code à ton professeur.'],
    refus: ['Les codes ne sont pas encore ouverts ici', 'Préviens ton professeur. En attendant, tu peux jouer sans code.'],
    reseau: ['Internet ne répond pas', 'Réessaie dans un instant. Si cela continue, préviens ton professeur. Tu peux aussi commencer sans code, et l’ajouter plus tard.']
  };
  const puce = $('#b-code'); let suite = null;
  function etat(e) {
    const c = COMPTE.code(); puce.hidden = !c; if (!c) return; const [i, t] = TXT[e] || TXT.ok;
    puce.innerHTML = `<span aria-hidden="true">${i}</span><b>${t}</b>`; puce.classList.toggle('alerte', e === 'panne'); puce.setAttribute('aria-label', `${t}. Ton code : ${c}. Ouvrir`);
    $$('[data-etat-code]').forEach(z => z.dataset.etatCode = e); if (suite) suite(e);
    if (e === 'ailleurs') return ailleurs(); if (e === 'ferme') return ferme();
  }
  /* La même partie a avancé sur un autre ordinateur : on reprend la plus récente */
  async function ailleurs() {
    let d; try { d = (await COMPTE.ouvrir(COMPTE.code())).d; } catch (e) { return void setTimeout(ailleurs, 8000); }
    prendre(d); hubOuAccueil(); fenetre('Ton passeport est ouvert ailleurs', '<p>Tu as continué sur un autre ordinateur, ou dans une autre fenêtre. Voici ton passeport le plus récent. Garde une seule page ouverte.</p>');
  }
  async function ferme() { await COMPTE.quitter(true); prendre(surPlace()); etat('ok'); accueil(); fenetre('Ton code a changé', '<p>Ton professeur t’a donné un nouveau code. Ton travail est gardé : entre avec ton nouveau code.</p>'); }
  /* Le prénom et la signature ne sont jamais en ligne : on garde ceux de cet ordinateur si c'est la même personne */
  function prendre(d, memes) { S = etatPropre(d && memes ? { nom: S.nom, sig: S.sig, ...d } : d); majCagnotte(); badge(); }
  const hubOuAccueil = () => S.heros ? hub() : accueil();

  const formulaire = () => `<form class="code-f" novalidate><label for="code-e">Ton code <small>(le même que pour Mission CV)</small></label><div><input id="code-e" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="RENARD-1234-AB"><button class="btn or" type="submit">Entrer →</button></div></form>`;
  function brancher(z) {
    const f = $('.code-f', z); if (!f) return;
    f.onsubmit = async ev => {
      ev.preventDefault(); const i = $('input', f), b = $('button', f); if (b.disabled) return; b.disabled = true; const t = b.textContent; b.textContent = 'Je cherche…'; $$('.retour', f).forEach(x => x.remove());
      try {
        const ici = S.heros && !COMPTE.code() ? S : null, { d } = await COMPTE.ouvrir(i.value); $('#modale').innerHTML = ''; bip(660, 880);
        if (d || !ici) { prendre(d); etat(COMPTE.etat()); return accueil(); }
        /* Code neuf, mais une partie sans code est déjà sur cet ordinateur : elle est peut-être à quelqu'un d'autre */
        prendre(null); etat('ok'); accueil();
        const { boite, ferme } = fenetre('Est-ce ta partie ?', `<p>Une partie est déjà commencée sur cet ordinateur${propre(ici.nom).trim() ? `, au prénom de <b>${propre(ici.nom).trim()}</b>` : ''}.</p><div class="pied"><button class="btn" type="button" data-a="oui">Oui, je la garde avec mon code</button><button class="btn clair" type="button" data-a="non">Non, je commence la mienne</button></div>`);
        $('[data-a=non]', boite).onclick = ferme; $('[data-a=oui]', boite).onclick = () => { ferme(); S = ici; sauver(); COMPTE.maintenant(); try { localStorage.removeItem(CLE); } catch (e) {} majCagnotte(); badge(); hub(); };
      } catch (e) { if (!b.isConnected) return; b.disabled = false; b.textContent = t; const [x, y] = PB[e.type] || PB.reseau; if (!PB[e.type]) console.error(e); retour(f, 'info', x, y); i.focus(); }
    };
  }
  async function sortir() {
    if (await COMPTE.quitter()) { prendre(surPlace()); etat('ok'); accueil(); return; }
    const { boite, ferme } = fenetre('Ton travail n’est pas encore en ligne', '<p>Internet ne répond pas. Si tu pars maintenant, tes derniers progrès resteront sur <b>cet ordinateur seulement</b>. Tu les retrouveras ici, avec ton code.</p><div class="pied"><button class="btn" type="button" data-a="re">Réessayer</button><button class="btn clair" type="button" data-a="part">Partir quand même</button></div>');
    $('[data-a=re]', boite).onclick = () => { ferme(); sortir(); }; $('[data-a=part]', boite).onclick = async () => { ferme(); await COMPTE.quitter(true); prendre(surPlace()); etat('ok'); accueil(); };
  }
  puce.onclick = () => {
    const c = COMPTE.code(); if (!c) return; const e = COMPTE.etat();
    const { boite, ferme } = fenetre('Ton code', `<p class="code-g">${c}</p><p>${e === 'panne' ? 'Internet ne répond pas. Ton travail est gardé sur cet ordinateur. Il partira en ligne dès que possible : ne ferme pas la page.' : 'Ton passeport est enregistré avec ce code. Tape-le sur un autre ordinateur pour continuer. Ne le donne à personne.'}</p><div class="pied">${e === 'panne' ? '<button class="btn" type="button" data-a="re">Réessayer</button>' : ''}<button class="btn clair" type="button" data-a="sortir">J’ai fini : fermer mon passeport</button></div>`);
    $('[data-a=sortir]', boite).onclick = () => { ferme(); sortir(); }; if ($('[data-a=re]', boite)) $('[data-a=re]', boite).onclick = () => { ferme(); COMPTE.maintenant(); };
  };
  /* Page rechargée avec un code ouvert : on vérifie en ligne qu'il n'y a pas plus récent */
  async function reprise() {
    if (!COMPTE.code()) return; etat(COMPTE.etat());
    try { const { d, local } = await COMPTE.ouvrir(COMPTE.code()); if (!local) { prendre(d, true); hubOuAccueil(); } } catch (e) { if (e.type === 'inconnu') ferme(); else if (!S.heros) { fenetre(...(PB[e.type] || PB.reseau)); } }
  }
  return { etat, formulaire, brancher, reprise, suivre: f => { suite = f; } };
})();
