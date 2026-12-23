// Règles du combat. Aucun nom de monstre, d'attaque ou de type ici : tout vient de donnees.json.
// Chaque tour renvoie une liste d'événements ; l'affichage (scene.js, jeu.js) ne fait que les jouer.

const borne = (x, [min, max]) => Math.min(max, Math.max(min, x));

export function creerCombat(D, joueur, adversaire, hasard = Math.random) {
  const R = D.regles;
  const creer = (slug) => {
    const m = D.monstres[slug], k = m.niveau + R.coef;
    const stats = Object.fromEntries(Object.entries(m.stats).map(([s, v]) => [s, v * k]));
    const max = Math.round(stats.hp * R.facteur_pv);
    return { slug, ...m, stats, max, pv: max, etat: null, attente: {} };
  };
  const C = { joueur: creer(joueur), adversaire: creer(adversaire), fini: null };
  const autre = (c) => (c === "joueur" ? "adversaire" : "joueur");

  const multiplicateur = (attaque, cible) => borne(
    attaque.types.flatMap((a) => cible.types.map((t) => D.types[a].contre[t] ?? 1)).reduce((x, y) => x * y, 1), R.bornes);

  const degats = (attaque, de, vers) => {
    const [force, garde] = R.portees[attaque.portee];
    const f = (force === "level" ? 1 : de.stats[force]) * (R.coef + de.niveau);
    const g = garde === "resist" ? 1 : Math.max(1, vers.stats[garde]);
    return Math.floor((f * attaque.puissance * multiplicateur(attaque, vers)) / g);
  };

  // Un effet = une fonction. Pour gérer un effet Tuxemon de plus, il suffit de l'ajouter ici.
  const EFFETS = {
    appear() {},
    damage(x) {
      if (!x.touche) return;
      frapper(x, degats(x.attaque, x.de, x.vers));
    },
    multiattack(x, [fois]) {
      let n = 0, total = 0;
      while (n < +fois && x.attaque.precision >= hasard()) { n++; total += degats(x.attaque, x.de, x.vers); }
      x.touche = n > 0;
      if (n) { frapper(x, total); x.dire("coups", { n }); }
    },
    give(x, [etat, qui]) {
      if (!x.touche || x.attaque.chance < hasard()) return;
      const camp = qui === "own_monster" ? x.camp : autre(x.camp), m = C[camp];
      if (m.pv <= 0 || m.etat === etat) return;
      m.etat = etat;
      x.evts.push({ type: "etat", camp, etat, texte: D.etats[etat].debut, valeurs: { target: m.nom } });
    },
  };
  const EFFETS_ETAT = {
    burnt: (m, [diviseur], e) => -Math.floor((m.max / diviseur) * Math.min(1, ...facteurs(e, m)) ),
    poisoned: (...a) => EFFETS_ETAT.burnt(...a),
    recover: (m, [diviseur]) => Math.min(Math.floor(m.max / diviseur), m.max - m.pv),
  };
  const facteurs = (e, m) => e.modificateurs.filter((f) => f.values.some((v) => m.types.includes(v))).map((f) => f.multiplier);

  for (const [slug, a] of [...Object.entries(D.attaques), ...Object.entries(D.etats)])
    for (const e of a.effets) if (!EFFETS[e.type] && !EFFETS_ETAT[e.type]) throw new Error(`Effet « ${e.type} » (${slug}) pas encore géré`);

  function frapper(x, d) {
    const camp = autre(x.camp), mult = multiplicateur(x.attaque, x.vers);
    x.vers.pv = Math.max(0, x.vers.pv - d);
    x.evts.push({ type: "degats", camp, valeur: d, pv: x.vers.pv, texte: R.efficacite[mult.toFixed(1)], valeurs: { target: x.vers.nom } });
  }

  const libres = (camp) => C[camp].attaques.filter((a) => !C[camp].attente[a]);

  function agir(camp, slug, evts) {
    const de = C[camp], vers = C[autre(camp)], attaque = D.attaques[slug];
    const x = { camp, de, vers, attaque, evts, touche: attaque.precision >= hasard(),
      dire: (cle, valeurs) => evts.push({ type: "texte", texte: D.textes[cle], valeurs }) };
    de.attente[slug] = attaque.recharge;
    evts.push({ type: "attaque", camp, slug, texte: D.textes.utilise, valeurs: { user: de.nom, name: attaque.nom } });
    for (const e of attaque.effets) EFFETS[e.type](x, e.parametres);
    // L'affichage doit savoir dès l'annonce si le coup porte.
    evts.find((e) => e.type === "attaque" && e.camp === camp && e.slug === slug).touche = x.touche;
    if (!x.touche) x.dire("rate");
  }

  function finDeTour(camp, evts) {
    const m = C[camp];
    for (const a in m.attente) if (--m.attente[a] <= 0) delete m.attente[a];
    if (!m.etat || C.fini) return;
    const e = D.etats[m.etat];
    for (const { type, parametres } of e.effets) {
      const d = EFFETS_ETAT[type](m, parametres, e);
      if (!d) continue;
      m.pv = borne(m.pv + d, [0, m.max]);
      evts.push({ type: d > 0 ? "soin" : "degats", camp, valeur: Math.abs(d), pv: m.pv, etat: m.etat, texte: d > 0 ? D.textes.regen : D.textes.degats_etat, valeurs: { name: m.nom, status: e.nom } });
    }
  }

  function ko(evts) {
    const camp = ["adversaire", "joueur"].find((c) => C[c].pv <= 0);
    if (!camp || C.fini) return !!C.fini;
    C.fini = camp === "adversaire" ? "gagne" : "perdu";
    evts.push({ type: "ko", camp, texte: D.textes.ko, valeurs: { name: C[camp].nom } });
    evts.push({ type: "fin", resultat: C.fini, texte: D.textes[C.fini], valeurs: { name: C.joueur.nom } });
    return true;
  }

  // L'adversaire vise le plus gros dégât probable, avec une part de hasard, et pense à se soigner.
  function choisir(camp = "adversaire") {
    const moi = C[camp], lui = C[autre(camp)], choix = libres(camp);
    if (!choix.length) return R.attaque_de_secours;
    const utile = choix.filter((s) => !D.attaques[s].sur_soi || (moi.pv < moi.max * D.adversaire.soin_sous && !D.attaques[s].effets.every((e) => e.parametres[0] === moi.etat)));
    const liste = utile.length ? utile : choix;
    if (hasard() < D.adversaire.part_de_hasard) return liste[Math.floor(hasard() * liste.length)];
    const soin = liste.find((s) => D.attaques[s].sur_soi);
    if (soin) return soin;
    const note = (s) => { const a = D.attaques[s], n = a.effets.find((e) => e.type === "multiattack"); return degats(a, moi, lui) * a.precision * (n ? +n.parametres[0] : 1); };
    return liste.reduce((a, b) => (note(b) > note(a) ? b : a));
  }

  const rapidite = (camp, slug) => C[camp].stats.speed * (1 + D.attaques[slug].vitesse * R.vitesse) + C[camp].stats.dodge * R.esquive;

  function tour(slug) {
    if (C.fini) return [];
    const evts = [], coups = { joueur: slug, adversaire: choisir() };
    const ordre = ["joueur", "adversaire"].sort((a, b) => rapidite(b, coups[b]) - rapidite(a, coups[a]) || hasard() - 0.5);
    for (const camp of ordre) { agir(camp, coups[camp], evts); if (ko(evts)) return evts; }
    for (const camp of ordre) { finDeTour(camp, evts); if (ko(evts)) return evts; }
    return evts;
  }

  return Object.assign(C, { tour, libres, choisir, multiplicateur });
}
