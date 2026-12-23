// Déroulement : choix du monstre, tours, fin. Aucun contenu ici, tout est dans donnees.json.
import { creerCombat } from "./moteur.js";
import { creerScene } from "./scene.js";

const $ = (id) => document.getElementById(id);
const phrase = (t, v = {}) => t.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const noeud = (balise, props = {}, ...enfants) => { const n = Object.assign(document.createElement(balise), props); n.append(...enfants); return n; };

let D, scene, combat, passer = null;

// Écrit lettre par lettre ; un toucher affiche tout de suite la phrase entière.
async function dire(texte, valeurs, pause = D.scene.durees.pause) {
  const t = phrase(texte, valeurs);
  let presse = false;
  passer = () => (presse = true);
  $("message").textContent = t;
  const lettres = [...t], debut = performance.now();
  $("message").setAttribute("aria-label", t);
  while (!presse) {
    const n = Math.floor((performance.now() - debut) / 1000 / D.regles.lettre);
    if (n >= lettres.length) break;
    // La fin de la phrase reste en place, invisible : le texte ne saute pas de ligne en s'écrivant.
    $("message").replaceChildren(noeud("span", {}, lettres.slice(0, n).join(""), noeud("span", { style: "opacity:0" }, lettres.slice(n).join(""))));
    await new Promise(requestAnimationFrame);
  }
  $("message").textContent = t;
  await scene.attendre(presse ? pause / 3 : pause);
  passer = null;
}

// CREDITS.md sans ses signes de mise en forme.
const sansBalises = (t) => t.replace(/\[([^\]]+)\]\((\S+?)\)/g, "$1 ($2)").replace(/\*\*|`|^#+ |[<>]/gm, "").replace(/^[*-] /gm, "• ");

const icone = (cle) => noeud("img", { src: D.images[cle], alt: "" });
const typesDe = (types) => noeud("span", { className: "types" }, ...types.map((t) => noeud("span", {}, icone(`type-${t}`), D.types[t].nom)));

function banniere(texte, classe = "") {
  $("banniere").className = classe;
  $("banniere").hidden = true;
  if (texte) requestAnimationFrame(() => { $("banniere").textContent = texte; $("banniere").hidden = false; });
}

function boutons(liste) {
  return new Promise((ok) => {
    $("choix").replaceChildren(...liste.map(({ valeur, bloque, classe, contenu, survol }) => {
      const b = noeud("button", { type: "button", disabled: !!bloque, className: classe }, ...contenu);
      b.onpointerenter = (e) => { if (e.pointerType === "mouse" && !bloque) { scene.bruit(D.interface.sons.survol, 0.5); survol?.(); } };
      b.onclick = () => { scene.bruit(D.interface.sons.valider); $("choix").replaceChildren(); ok(valeur); };
      return b;
    }));
  });
}

function choisirMonstre() {
  $("message").textContent = D.textes.accroche;
  banniere(D.titre, "accueil");
  scene.vitrine();
  return boutons(D.combattants.map((s) => {
    const m = D.monstres[s], p = noeud("span", { className: "portrait" });
    p.style.backgroundImage = `url(${D.images[m.image]})`;
    return { valeur: s, classe: "carte", survol: () => scene.saluer(s), contenu: [p, noeud("b", {}, m.nom), typesDe(m.types)] };
  }));
}

function choisirAttaque() {
  const moi = combat.joueur, libres = combat.libres("joueur");
  if (!libres.length) return D.regles.attaque_de_secours;
  return boutons(moi.attaques.map((s) => {
    const a = D.attaques[s], n = moi.attente[s], x = combat.multiplicateur(a, combat.adversaire);
    const avis = n || !a.puissance || x === 1 ? [] : [noeud("i", { className: x > 1 ? "" : "faible" }, x > 1 ? D.textes.efficace : D.textes.inefficace)];
    const fois = a.effets.find((e) => e.type === "multiattack")?.parametres[0];
    const etats = a.effets.filter((e) => e.type === "give").map((e) => D.etats[e.parametres[0]].nom + (a.chance < 1 ? ` ${Math.round(a.chance * 100)} %` : ""));
    const detail = n ? [phrase(n > 1 ? D.textes.recharges : D.textes.recharge, { n })]
      : [a.puissance ? `${D.textes.puissance} ${Math.round(a.puissance * 40)}${fois ? ` × ${fois}` : ""}` : D.textes.puissance_nulle,
         ...(a.precision < 1 || a.puissance ? [`${D.textes.precision} ${Math.round(a.precision * 100)} %`] : []), ...etats];
    return { valeur: s, bloque: n, classe: "attaque", contenu: [icone(`type-${a.types[0]}`), noeud("b", {}, a.nom), noeud("small", {}, ...detail.flatMap((d, i) => [noeud("span", {}, d + (i < detail.length - 1 ? "," : "")), " "])), ...avis] };
  }));
}

const JOUER = {
  async attaque(e) { await dire(e.texte, e.valeurs, 100); await scene.attaque(e); },
  async degats(e) {
    if (e.etat) await dire(e.texte, e.valeurs, 100);
    await scene.degats(e);
    if (!e.etat && e.texte) await dire(e.texte, e.valeurs);
  },
  async soin(e) { await dire(e.texte, e.valeurs, 100); await scene.soin(e); },
  async etat(e) { scene.etat(e); await dire(e.texte, e.valeurs); },
  async ko(e) { await scene.ko(e); await dire(e.texte, e.valeurs); },
  async fin(e) { scene.musique(e.resultat); banniere(D.textes[e.resultat === "gagne" ? "victoire" : "defaite"]); await dire(e.texte, e.valeurs, 0); },
  texte: (e) => dire(e.texte, e.valeurs),
};

async function unCombat(moi) {
  const lui = D.combattants.find((s) => s !== moi);
  combat = creerCombat(D, moi, lui);
  banniere();
  scene.placer(combat);
  scene.cacher();
  scene.eclair();
  scene.musique("combat");
  await Promise.all([scene.entree("adversaire"), dire(D.textes.apparition, { name: combat.adversaire.nom })]);
  await Promise.all([scene.entree("joueur"), dire(D.textes.envoi, { name: combat.joueur.nom })]);
  while (!combat.fini) {
    $("message").textContent = phrase(D.textes.choix, { name: combat.joueur.nom });
    for (const e of combat.tour(await choisirAttaque())) await JOUER[e.type](e);
  }
  return boutons([["revanche", moi], ["changer", null]].map(([t, valeur]) => ({ valeur, classe: "bouton", contenu: [D.textes[t]] })));
}

function reglerSon() {
  let muet = false;
  try { muet = localStorage.getItem("duel-muet") === "1"; } catch {}
  const appliquer = () => { scene.muet(muet); $("son").textContent = muet ? D.textes.son_off : D.textes.son_on; $("son").setAttribute("aria-pressed", !muet); };
  $("son").onclick = () => { muet = !muet; try { localStorage.setItem("duel-muet", muet ? "1" : "0"); } catch {} appliquer(); };
  $("son").hidden = false;
  appliquer();
}

addEventListener("pointerdown", (e) => { if (!e.target.closest("button, a")) passer?.(); });
addEventListener("keydown", (e) => {
  if ($("fiche").open || e.ctrlKey || e.metaKey || e.altKey) return;
  const b = /^[1-9]$/.test(e.key) && $("choix").children[e.key - 1];
  if (b) b.click();
  else if ((e.key === " " || e.key === "Enter") && !e.target.closest("button, a")) passer?.();
});

try {
  D = await (await fetch("donnees.json")).json();
  document.title = D.titre;
  await document.fonts.load("20px Pizel").catch(() => {});
  scene = creerScene(window.Phaser, D, $("scene"), (p) => ($("message").textContent = `${D.textes.charge} ${Math.round(p * 100)} %`));
  await scene.chargee;
  reglerSon();
  $("credits").textContent = D.textes.credits;
  $("fermer").textContent = D.textes.fermer;
  $("credits").onclick = async () => { $("texte-credits").textContent ||= sansBalises(await (await fetch("CREDITS.md")).text()); $("fiche").showModal(); };
  $("credits").hidden = false;
  let moi = null;
  for (;;) moi = await unCombat(moi ?? (await choisirMonstre()));
} catch (err) {
  console.error(err);
  $("message").textContent = D?.textes.erreur ?? "Le jeu n'a pas pu se charger. Recharge la page.";
}
