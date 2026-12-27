// Vérification complète du contenu : forme des fichiers (schémas), puis cohérence
// (identifiants cités, formules, barèmes, questions tirées au hasard). Aucun accès au
// disque ici : cette fonction sert au script de validation, aux tests et à la construction.
import type { z } from "zod";
import { creerContexte } from "../engine/contexte.ts";
import { formule, usageFormule, usageTexte } from "../engine/formule.ts";
import type { Env, Usage } from "../engine/formule.ts";
import { generateur } from "../engine/hasard.ts";
import { creerMoteur } from "../engine/moteur.ts";
import { Aide } from "../schemas/aide.ts";
import { Compagnons, Cordees, Meteos, Nombres, Paquets, Refuge, Rivaux } from "../schemas/cartes.ts";
import type { Regles } from "../schemas/cartes.ts";
import type { Condition, CritereNombre, Montant } from "../schemas/commun.ts";
import { Dessins } from "../schemas/dessins.ts";
import type { Personnage, Trace } from "../schemas/dessins.ts";
import { Audio, Credits, Decors, Effets } from "../schemas/habillage.ts";
import { Reglages, Sons } from "../schemas/reglages.ts";
import { Programme, Progression, Question } from "../schemas/savoir.ts";
import { Textes } from "../schemas/textes.ts";
import type { ArbreTextes, Contenu, ContenuBrut, Probleme, Rapport } from "./types.ts";

/** Tirages par question à chaque validation */
const TIRAGES = 400;
/** Bruitages et icônes que l'interface appelle par leur nom */
export const BRUITAGES = ["select", "deselect", "clic", "pose", "base", "carte", "coef", "fois", "neutre", "total", "gros", "victoire", "sommet", "defaite", "piece", "achat", "echange", "erreur", "indice", "bonne", "mauvaise", "debloque", "rival",
  "melange", "fenetre", "refuge", "envol", "choc", "pas", "montee", "drapeau", "tampon"];
/** Effets que l'interface appelle par leur nom */
export const GERBES = ["gain_pts", "gain_coef", "gain_fois", "gain_pieces", "arrivee_pts", "arrivee_coef", "arrivee_fois", "arrivee_jauge", "encordee", "total", "total_gros", "duel", "sommet", "tampon"];
export const COMETES = ["pts", "coef", "fois", "corde", "jauge", "jauge_gros"];
export const ICONES = ["piece", "carnet", "son", "muet", "menu", "paquet", "loupe", "corde", "echange", "fleche", "de", "fiche", "sommet", "drapeau", "indice", "question", "calendrier", "cadenas", "etoile", "trophee", "boussole", "duel", "tampon", "retour"];

/* Ce que le moteur fournit aux formules, selon l'endroit (voir LISEZMOI.md) */
const NOMBRES = ["est", "rang_dans"];
const COMPAGNON = [...NOMBRES, "cordee", "nb_cartes", "ns", "ordre", "somme", "diviseur", "niveau", "nb_jouees", "numero", "restantes", "nb_types_joues", "echanges_faits", "duel", "pieces",
  "nb_compagnons", "max_compagnons", "nb_de_rarete", "n", "rang", "amelioree", "x"];
const PROPOSITION = ["doublons", "ameliorees"];
const FIN_ETAPE = ["pieces", "interets", "echanges_restants", "x"];
const EVENEMENTS: Record<string, string[]> = {
  cordee: ["cordee", "types", "cartes", "total", "parfaite", "diviseur", "gain_ordre"], question: ["juste"], entrainement: ["note"], etape: ["indices"], victoire: ["difficulte", "indices"], rival: [], recrue: [], finition: [],
};
const DESSIN = ["fonce", "clair"];
const PERSONNAGE = [...DESSIN, "peau", "poil", "sourcil", "levres", "barbe_teinte", "chapeau_teinte", "teinte"];

export function verifierContenu(brut: ContenuBrut): Rapport {
  const problemes: Probleme[] = [];
  const signaler = (niveau: Probleme["niveau"]) => (fichier: string, ou: string, message: string) => { problemes.push({ niveau, fichier, ou, message }); };
  const erreur = signaler("erreur"), avertir = signaler("avertissement");
  function lire<T extends z.ZodType>(schema: T, donnees: unknown, fichier: string): z.infer<T> | null {
    const r = schema.safeParse(donnees);
    if (r.success) return r.data;
    for (const i of r.error.issues) erreur(fichier, i.path.join(".") || "(fichier)", i.message);
    return null;
  }

  /* 1. La forme de chaque fichier */
  const reglages = lire(Reglages, brut.reglages, "reglages.json"), nombres = lire(Nombres, brut.nombres, "nombres.json"), cordees = lire(Cordees, brut.cordees, "cordees.json");
  const compagnons = lire(Compagnons, brut.compagnons, "compagnons.json"), rivaux = lire(Rivaux, brut.rivaux, "rivaux.json"), meteos = lire(Meteos, brut.meteos, "meteos.json");
  const paquets = lire(Paquets, brut.paquets, "paquets.json"), refuge = lire(Refuge, brut.refuge, "refuge.json"), aide = lire(Aide, brut.aide, "aide.json");
  const programme = lire(Programme, brut.programme, "programme.json"), progression = lire(Progression, brut.progression, "progression.json");
  const textes = lire(Textes, brut.textes, "textes.json"), sons = lire(Sons, brut.sons, "sons.json");
  const decors = lire(Decors, brut.decors, "decors.json"), effets = lire(Effets, brut.effets, "effets.json"), audio = lire(Audio, brut.audio, "audio.json"), credits = lire(Credits, brut.credits, "credits.json");
  const questions = brut.questions.map((q) => lire(Question, q.donnees, q.fichier));
  const dessins = lire(Dessins, Object.fromEntries(brut.dessins.map((d) => [d.fichier.replace(/^.*\/|\.json$/g, ""), d.donnees])), "dessins");
  if (problemes.length || !reglages || !nombres || !cordees || !compagnons || !rivaux || !meteos || !paquets || !refuge || !aide || !programme || !progression || !textes || !sons || !dessins || !decors || !effets || !audio || !credits)
    return { ok: false, problemes, contenu: null, bilan: {} };
  const contenu: Contenu = { reglages, nombres, cordees, compagnons, ...rivaux, meteos, paquets, refuge, aide, programme, progression, questions: questions.filter((q) => q != null), textes, sons, dessins, decors, effets, audio, credits };

  /* 2. La cohérence de l'ensemble */
  const essayer = (fichier: string, ou: string, f: () => void) => { try { f(); } catch (e) { erreur(fichier, ou, (e as Error).message); } };
  const ids = (l: { id: string }[]) => new Set(l.map((x) => x.id));
  const unique = (fichier: string, l: { id: string }[]) => { l.forEach((x, i) => { if (l.findIndex((y) => y.id === x.id) !== i) erreur(fichier, x.id, "identifiant en double"); }); };
  const connu = (dans: Set<string>, quoi: string) => (fichier: string, ou: string, id: string | undefined) => { if (id != null && !dans.has(id)) erreur(fichier, ou, `${quoi} « ${id} » introuvable`); };
  const { etapes, massifs, objectifs, arrondis } = reglages.parcours;
  const icone = connu(new Set(Object.keys(dessins.icones)), "icône"), famille = connu(ids(nombres.familles), "famille de nombres"), cordee = connu(ids(cordees), "cordée");
  const compagnon = connu(ids(compagnons), "compagnon"), rival = connu(ids(rivaux.rivaux), "rival"), rarete = connu(ids(refuge.raretes), "rareté"), bonus = connu(ids(refuge.bonusCartes), "bonus de carte");
  const finition = connu(ids(refuge.finitions), "finition"), notion = connu(ids(programme.notions), "notion"), classe = connu(ids(programme.classes), "classe"), paquet = connu(ids(paquets), "paquet");
  const difficulte = connu(ids(reglages.difficultes), "niveau de difficulté"), discipline = connu(ids(rivaux.disciplines), "discipline");
  for (const [fichier, l] of Object.entries({
    "nombres.json": nombres.familles, "cordees.json": cordees, "compagnons.json": compagnons, "rivaux.json": rivaux.rivaux, "meteos.json": meteos, "paquets.json": paquets, "questions": contenu.questions,
    "reglages.json": reglages.difficultes, "refuge.json": refuge.outils,
  })) unique(fichier, l);
  unique("programme.json", programme.notions); unique("programme.json", programme.classes); unique("progression.json", progression.succes); unique("progression.json", progression.quetes.types);
  unique("refuge.json", refuge.bonusCartes); unique("refuge.json", refuge.finitions); unique("reglages.json", etapes);

  /** Une formule n'utilise que des nombres fournis par le jeu à cet endroit. */
  function usage(u: () => Usage, permis: Iterable<string>, fichier: string, ou: string): void {
    essayer(fichier, ou, () => {
      const { noms, appels } = u(), ok = new Set(permis);
      for (const n of [...noms, ...appels]) if (!ok.has(n)) erreur(fichier, ou, `« ${n} » n'existe pas à cet endroit (voir la liste dans LISEZMOI.md)`);
    });
  }
  const verifFormule = (f: string | undefined, permis: Iterable<string>, fichier: string, ou: string) => { if (f != null) usage(() => usageFormule(f), permis, fichier, ou); };
  const verifTexte = (t: string | undefined, permis: Iterable<string>, fichier: string, ou: string) => { if (t != null) usage(() => usageTexte(t), permis, fichier, ou); };
  const verifMontant = (m: Montant | undefined, permis: Iterable<string>, fichier: string, ou: string) => { if (typeof m === "string") verifFormule(m, permis, fichier, ou); };
  const verifNombre = (c: CritereNombre | undefined, fichier: string, ou: string) => { if (typeof c === "string") famille(fichier, ou, c); };
  function verifCondition(c: Condition | undefined, permis: string[], fichier: string, ou: string): void {
    if (!c) return;
    verifNombre(c.nombre, fichier, ou);
    for (const x of [c.cordee ?? []].flat()) cordee(fichier, ou, x);
    verifFormule(c.formule, permis, fichier, ou);
  }

  // Nombres du jeu, utilisables dans tous les textes
  const ctx = creerContexte(contenu), GLOBALES = Object.keys(ctx.globales), INTERFACE = [...GLOBALES, "nb", "icone", "piece"];

  // Familles de nombres : la liste écrite et la formule doivent dire la même chose
  const { de, a } = reglages.partie.cartes, cartes = Array.from({ length: a - de + 1 }, (_, i) => de + i);
  for (const f of nombres.familles) {
    verifFormule(f.formule, ["x"], "nombres.json", f.id);
    if (f.valeurs && f.formule) essayer("nombres.json", f.id, () => {
      const calculees = cartes.filter((x) => formule(f.formule!)({ x })), ecrites = f.valeurs!.filter((x) => x <= a);
      if (calculees.join() !== ecrites.join()) erreur("nombres.json", f.id, `la liste (${ecrites.join(", ")}) ne correspond pas à la formule (${calculees.join(", ")})`);
    });
  }
  for (const p of [...nombres.fiche.proprietes, ...nombres.reperes]) { verifFormule(p.si, [...GLOBALES, "n"], "nombres.json", p.texte); verifTexte(p.texte, ["n"], "nombres.json", p.texte); }
  verifTexte(nombres.fiche.decomposition, ["n"], "nombres.json", "fiche.decomposition");

  // Cordées
  if (cordees.filter((c) => c.repli).length !== 1) erreur("cordees.json", "repli", "il faut exactement une cordée de secours (« repli »)");
  const classees = ids(programme.cordees);
  for (const c of cordees) {
    const noms = [...NOMBRES, "ns", "k"];
    for (const [nom, f] of Object.entries(c.valeurs ?? {})) { verifFormule(f, noms, "cordees.json", `${c.id}.${nom}`); noms.push(nom); }
    verifFormule(c.condition, noms, "cordees.json", `${c.id}.condition`);
    verifTexte(c.nomPrecis, Object.keys(c.valeurs ?? {}), "cordees.json", `${c.id}.nomPrecis`);
    verifTexte(c.explication, noms, "cordees.json", `${c.id}.explication`);
    verifTexte(c.enBref, noms, "cordees.json", `${c.id}.enBref`);
    if (!c.enBref && !c.repli) avertir("cordees.json", c.id, "« enBref » manque : la double cordée affichera l'explication entière");
    for (const i of c.implique ?? []) cordee("cordees.json", `${c.id}.implique`, i);
    if (c.coefDepuis && !c.valeurs?.[c.coefDepuis]) erreur("cordees.json", c.id, `« coefDepuis » cite « ${c.coefDepuis} », absent des valeurs`);
    c.bareme.forEach((b, i) => {
      const avant = c.bareme[i - 1];
      if (b.cartes > reglages.partie.maxJouees) erreur("cordees.json", c.id, `barème pour ${b.cartes} cartes, mais on ne peut en jouer que ${reglages.partie.maxJouees}`);
      if (avant && (b.cartes <= avant.cartes || b.points < avant.points || b.coef < avant.coef)) avertir("cordees.json", c.id, "le barème devrait grandir avec le nombre de cartes");
    });
    if (!c.repli && !classees.has(c.id)) erreur("programme.json", "cordees", `la cordée « ${c.id} » n'a pas de classe`);
  }

  // Compagnons, rivaux, météo, paquets
  const regles = (r: Regles, fichier: string, ou: string) => verifCondition(r.neutralise, [...GLOBALES, "n", "cordees_jouees"], fichier, ou);
  for (const c of compagnons) {
    const f = "compagnons.json", cite = (t: Montant | undefined) => typeof t === "string" && usageFormule(t).noms.includes("x");
    rarete(f, c.id, c.rarete);
    if (!c.effets && !c.passif && !c.copie) erreur(f, c.id, "ce compagnon ne fait rien");
    for (const e of c.effets ?? []) {
      const permis = e.quand === "finEtape" ? FIN_ETAPE : COMPAGNON;
      if (e.quand === "finEtape") { bonus(f, c.id, e.ameliore); verifTexte(e.note, ["n"], f, c.id); verifMontant(e.pieces, permis, f, c.id); if (cite(e.pieces) && !c.compteur) erreur(f, c.id, "« x » demande un compteur"); continue; }
      verifCondition(e.si, permis, f, c.id);
      for (const m of [e.points, e.coef, e.fois, e.pieces]) { verifMontant(m, permis, f, c.id); if (cite(m) && !c.compteur) erreur(f, c.id, "« x » demande un compteur"); }
      if (e.quand === "carte" && e.rejoue && (e.points ?? e.coef ?? e.fois ?? e.pieces) != null) erreur(f, c.id, "un effet « rejoue » ne peut rien rapporter d'autre : fais-en deux effets");
    }
    verifTexte(c.compteur?.affichage, ["x"], f, c.id);
    verifFormule(c.proposeSi, PROPOSITION, f, c.id);
    if (!dessins.personnages.personnages[c.id]) erreur("dessins/personnages.json", c.id, "ce compagnon n'est pas dessiné");
    if (c.notion && !programme.classes.some((k) => k.conseils.includes(c.id))) avertir("programme.json", "conseils", `${c.nom} fait travailler une notion mais n'est conseillé dans aucune classe`);
  }
  for (const d of rivaux.disciplines) icone("rivaux.json", d.id, d.icone);
  for (const r of rivaux.rivaux) {
    discipline("rivaux.json", r.id, r.discipline);
    regles(r.regles, "rivaux.json", r.id);
    verifFormule(r.note?.si, ["cordees_jouees", "taille_main", "derniere_cordee"], "rivaux.json", r.id);
    verifTexte(r.note?.texte, [...GLOBALES, "cordees_jouees", "taille_main", "derniere_cordee"], "rivaux.json", r.id);
    if (!dessins.personnages.personnages[r.id]) erreur("dessins/personnages.json", r.id, "ce rival n'est pas dessiné");
  }
  for (const m of meteos) { icone("meteos.json", m.id, m.icone); regles(m.regles, "meteos.json", m.id); }
  for (const p of paquets) {
    famille("paquets.json", p.id, p.depart?.copies?.nombre); rarete("paquets.json", p.id, p.depart?.compagnon);
    for (const b of p.depart?.ameliorees ?? []) bonus("paquets.json", p.id, b);
    verifFormule(p.deblocage?.si, ["etapes", "victoires", "rivaux", "compagnons", "jouees"], "paquets.json", p.id);
    if (p.vitrine.icone) icone("paquets.json", p.id, p.vitrine.icone); for (const c of p.vitrine.cartes) if (typeof c !== "number") bonus("paquets.json", p.id, c.bonus);
  }

  // Refuge
  for (const x of refuge.tirageRaretes) rarete("refuge.json", "tirageRaretes", x.id);
  for (const x of refuge.tirageFinitions) finition("refuge.json", "tirageFinitions", x.id);
  if (refuge.tirageRaretes.at(-1)?.chance != null) erreur("refuge.json", "tirageRaretes", "la dernière rareté ne doit pas avoir de « chance » : elle prend tout le reste");
  for (const x of [...refuge.bonusCartes, ...refuge.finitions]) { icone("refuge.json", x.id, x.icone); verifTexte(x.effet, ["points", "coef", "fois", "pieces"].filter((k) => k in x), "refuge.json", x.id); }
  for (const o of refuge.outils) {
    icone("refuge.json", o.id, o.id); bonus("refuge.json", o.id, o.bonus);
    if ((o.action === "ameliorer") !== (o.bonus != null)) erreur("refuge.json", o.id, "« bonus » va avec l'action « ameliorer », et seulement avec elle");
    if (o.surCompagnon) { finition("refuge.json", o.id, o.bonus); if (!o.effetCompagnon) erreur("refuge.json", o.id, "il manque « effetCompagnon »"); }
    for (const t of [o.effet, o.effetCompagnon]) verifTexte(t, ["carte", "compagnon", "fois_prix"], "refuge.json", o.id);
  }

  // Réglages
  if (objectifs.length !== massifs.length * etapes.length) erreur("reglages.json", "parcours.objectifs", `il faut un objectif par étape : ${massifs.length} massifs × ${etapes.length} étapes = ${massifs.length * etapes.length}, or il y en a ${objectifs.length}`);
  objectifs.forEach((o, i) => { if (i && o <= objectifs[i - 1]!) avertir("reglages.json", `parcours.objectifs.${i}`, "l'objectif devrait dépasser le précédent"); });
  if (arrondis.at(-1)?.sous != null) erreur("reglages.json", "parcours.arrondis", "le dernier arrondi ne doit pas avoir de « sous » : il sert à tous les grands nombres");
  for (const g of [...massifs.map((m) => m.rival), ...reglages.parcours.sansFin.rivaux]) if (rivaux.rivaux.filter((r) => r.groupe === g).length < massifs.filter((m) => m.rival === g).length || !rivaux.rivaux.some((r) => r.groupe === g)) erreur("rivaux.json", g, "pas assez de rivaux dans ce groupe");
  if (reglages.partie.maxJouees > reglages.partie.tailleMain) erreur("reglages.json", "partie", "on ne peut pas jouer plus de cartes qu'on en a en main");
  for (const d of reglages.difficultes) { icone("reglages.json", d.id, d.icone); if (!(d.id in progression.altitude.etape)) erreur("progression.json", "altitude.etape", `il manque le niveau « ${d.id} »`); }
  for (const x of [reglages.parDefaut, reglages.defiDuJour]) { difficulte("reglages.json", "départ", x.difficulte); paquet("reglages.json", "départ", x.paquet); }
  for (const x of [reglages.parDefaut.paquet, reglages.defiDuJour.paquet]) if (paquets.find((p) => p.id === x)?.deblocage) erreur("reglages.json", "départ", `le paquet « ${x} » doit être disponible dès le début`);
  for (const c of programme.classes) if (!(c.id in reglages.defiDuJour.objectifX)) erreur("reglages.json", "defiDuJour.objectifX", `il manque la classe « ${c.id} »`);
  for (const c of reglages.conseilsDeFin) verifFormule(c.si, ["cordees", "parfaites", "indices_prevus", "compagnons", "etapes"], "reglages.json", "conseilsDeFin");
  if (reglages.entrainement.bien > reglages.entrainement.tresBien || reglages.entrainement.tresBien > reglages.entrainement.questions) erreur("reglages.json", "entrainement", "il faut bien ≤ tresBien ≤ questions");

  // Programme et questions
  const modeles = ids(contenu.questions);
  for (const n of programme.notions) { classe("programme.json", n.id, n.classe); if (!modeles.has(n.id)) erreur("questions", n.id, "cette notion n'a pas de fichier de questions"); }
  for (const c of programme.cordees) { cordee("programme.json", "cordees", c.id); classe("programme.json", c.id, c.classe); }
  for (const c of programme.classes) { c.revisions.forEach((x) => notion("programme.json", c.id, x)); c.conseils.forEach((x) => compagnon("programme.json", c.id, x)); }
  for (const q of contenu.questions) {
    const f = `questions/${q.id}.json`, noms = [...NOMBRES];
    notion(f, "id", q.id);
    if (q.massif >= massifs.length) erreur(f, "massif", `il n'y a que ${massifs.length} massifs (numérotés à partir de 0)`);
    for (const v of q.tirage) { verifFormule(v.vaut, noms, f, v.nom); noms.push(v.nom); }
    verifFormule(q.bonne, noms, f, "bonne");
    verifFormule(q.pieges, [...noms, "bonne"], f, "pieges"); verifFormule(q.piegeObligatoire, [...noms, "bonne"], f, "piegeObligatoire");
    verifTexte(q.enonce, [...GLOBALES, ...noms, "bonne", "pieges"], f, "enonce"); verifTexte(q.correction, [...GLOBALES, ...noms, "bonne", "pieges"], f, "correction");
  }

  // Progression
  const { quetes, succes, categoriesSucces, rangs, etoiles } = progression;
  const typeQuete = connu(ids(quetes.types), "type de quête"), categorie = connu(ids(categoriesSucces), "catégorie");
  for (const c of categoriesSucces) icone("progression.json", c.id, c.icone);
  for (const q of quetes.types) {
    const permis = [...GLOBALES, ...EVENEMENTS[q.quand]!, "param", "cible"];
    verifFormule(q.si, permis, "progression.json", q.id); verifFormule(q.atteint, permis, "progression.json", q.id); verifTexte(q.texte, [...GLOBALES, "cible", "nom_cordee"], "progression.json", q.id);
  }
  for (const x of quetes.tirages) if ("parmi" in x) x.parmi.forEach((p) => typeQuete("progression.json", "tirages", p.type)); else typeQuete("progression.json", "tirages", "cordee");
  for (const s of succes) {
    categorie("progression.json", s.id, s.categorie); verifTexte(s.desc, GLOBALES, "progression.json", s.id);
    verifFormule(s.si, [...GLOBALES, "profil", ...(s.quand ? EVENEMENTS[s.quand]! : [])], "progression.json", s.id);
  }
  const { mentions, tampons, anciens, paliers } = progression.passeport, relevees = ["indices", "questions", "bonnes", "cordees", "parfaites", "retours"];
  for (const l of [mentions, [...tampons, ...anciens], paliers]) unique("progression.json", l);
  for (const m of mentions) { verifFormule(m.si, [...GLOBALES, ...relevees], "progression.json", `passeport.${m.id}`); verifTexte(m.valeur, [...GLOBALES, ...relevees], "progression.json", `passeport.${m.id}`); verifTexte(m.desc, GLOBALES, "progression.json", `passeport.${m.id}`); }
  if (tampons.length !== mentions.length + 1 || tampons.some((x, i) => x.mentions !== i)) erreur("progression.json", "passeport.tampons", `il faut un tampon par nombre de mentions, de 0 à ${mentions.length}, dans l'ordre`);
  anciens.forEach((x, i) => { if (i && x.etapes <= anciens[i - 1]!.etapes) erreur("progression.json", `passeport.${x.id}`, "les tampons vont du plus bas au plus haut"); });
  for (const p of paliers) if (!succes.some((s) => s.id === p.id)) erreur("progression.json", `passeport.${p.id}`, "il faut un succès du même nom : c'est lui qui donne le nom, l'explication et l'XP du tampon spécial");
  rangs.forEach((r, i) => { if (i ? r.xp <= rangs[i - 1]!.xp : r.xp !== 0) erreur("progression.json", r.nom, "les rangs commencent à 0 et montent"); });
  etoiles.forEach((e, i) => { if (i && e.etoiles >= etoiles[i - 1]!.etoiles) erreur("progression.json", "etoiles", "les étoiles vont de la plus exigeante à la plus facile"); });

  // Aide, textes, sons, dessins
  const { tutoriel } = aide;
  for (const p of tutoriel.pages) for (const b of p.blocs) {
    if ("texte" in b) verifTexte(b.texte, INTERFACE, "aide.json", p.titre);
    else if ("compagnons" in b) b.compagnons.forEach((x) => compagnon("aide.json", p.titre, x));
    else if ("rivaux" in b) b.rivaux.forEach((x) => rival("aide.json", p.titre, x));
    else if ("cartes" in b) b.cartes.forEach((n) => { if (n < de || n > a) erreur("aide.json", p.titre, `la carte ${n} n'existe pas`); });
  }
  for (const r of aide.regles) verifTexte(r.texte, INTERFACE, "aide.json", r.titre);
  for (const x of aide.astuces) verifTexte(x, INTERFACE, "aide.json", "astuces");
  parcourirTextes(textes, (cle, texte) => { for (const m of texte.matchAll(/icone\('([^']*)'\)/g)) icone("textes.json", cle, m[1]); });
  for (const n of BRUITAGES) if (!sons.bruitages[n] && !audio.moments[n]) erreur("audio.json", n, "ce moment du jeu n'a ni bruitage (audio.json) ni notes (sons.json)");
  verifierHabillage();
  const notes = [...Object.keys(sons.notes), "gamme"];
  for (const [nom, l] of Object.entries(sons.bruitages)) for (const v of l) {
    if (!["voix", "souffle"].includes(v.timbre) && !sons.timbres[v.timbre]) erreur("sons.json", nom, `timbre « ${v.timbre} » introuvable`);
    for (const f of v.notes ?? [v.f!]) if (typeof f === "string") verifFormule(f, notes, "sons.json", nom);
  }
  for (const n of ICONES) icone("dessins/icones.json", "interface", n);
  verifierDessins(dessins);

  /** Décors, effets, sons et crédits se citent les uns les autres */
  function verifierHabillage(): void {
    const { decors: d, effets: f, audio: a, credits: c } = contenu, scene = connu(ids(d.scenes), "scène"), image = connu(new Set(f.images), "image d'effet"), bruitage = connu(ids(a.bruitages), "bruitage");
    const musique = connu(ids(a.musiques), "musique"), source = connu(ids(c.sources), "source"), vues = new Set<string>(f.trainee);
    const voir = (fichier: string, ou: string, id: string) => { image(fichier, ou, id); vues.add(id); };
    unique("decors.json", d.scenes); unique("decors.json", d.cartes.familles); unique("audio.json", a.bruitages); unique("audio.json", a.musiques); unique("credits.json", c.sources);
    for (const m of [...massifs, reglages!.parcours.sansFin]) scene("reglages.json", m.nom, m.decor);
    scene("decors.json", "titre", d.titre.scene);
    for (const s of d.scenes) {
      voir("decors.json", s.id, s.ambiance.image);
      if (s.chemin.filter((x) => x.camp).length !== etapes.length - 1) erreur("decors.json", s.id, `il faut ${etapes.length - 1} camps sur le chemin : un entre deux étapes`);
      if (s.chemin[0]!.par) erreur("decors.json", s.id, "le chemin commence en marchant");
    }
    const pose = connu(ids(d.personnages.poses), "pose"), utiles = new Set(Object.values(d.personnages.animations).flatMap((x) => x.poses));
    unique("decors.json", d.personnages.poses);
    for (const [nom, x] of Object.entries(d.personnages.animations)) for (const p of x.poses) pose("decors.json", `animations.${nom}`, p);
    for (const p of d.personnages.poses) if (!utiles.has(p.id)) avertir("decors.json", p.id, "pose jamais utilisée");
    d.cartes.familles.forEach((x, i, l) => {
      if ((x.jusqua == null) !== (i === l.length - 1)) erreur("decors.json", x.id, "« jusqua » est demandé partout, sauf pour la dernière famille");
      if (i && x.jusqua != null && x.jusqua <= l[i - 1]!.jusqua!) erreur("decors.json", x.id, "les familles doivent être rangées dans l'ordre croissant");
    });
    for (const n of GERBES) if (!f.gerbes[n]) erreur("effets.json", n, "cette gerbe est utilisée par le jeu");
    for (const n of COMETES) if (!f.cometes[n]) erreur("effets.json", n, "cette comète est utilisée par le jeu");
    for (const [n, g] of Object.entries(f.gerbes)) { g.eclat.images.forEach((x) => voir("effets.json", n, x)); g.ondes.forEach((x) => voir("effets.json", n, x.image)); }
    f.trainee.forEach((x) => image("effets.json", "trainee", x)); voir("effets.json", "poussiere", f.poussiere.image);
    for (const x of f.images) if (!vues.has(x)) avertir("effets.json", x, "image jamais utilisée");
    for (const [m, b] of Object.entries(a.moments)) { bruitage("audio.json", m, b); if (!BRUITAGES.includes(m)) erreur("audio.json", m, "ce moment n'existe pas dans le jeu"); }
    for (const b of a.bruitages) if (!Object.values(a.moments).includes(b.id)) avertir("audio.json", b.id, "bruitage jamais joué");
    for (const m of a.musiques) if (!a.ambiances.some((x) => x.musique === m.id)) avertir("audio.json", m.id, "musique jamais jouée");
    for (const x of a.ambiances) { musique("audio.json", x.ecran, x.musique ?? undefined); scene("audio.json", x.ecran, x.decor); }
    for (const x of [...a.bruitages, ...a.musiques]) source("audio.json", x.id, x.source);
    for (const x of c.sources) if ((x.pour === "musiques" || x.pour === "bruitages") && ![...a.bruitages, ...a.musiques].some((b) => b.source === x.id)) avertir("credits.json", x.id, "source jamais utilisée");
    const max = a.volumes.niveaux.length - 1;
    if (a.volumes.musique > max || a.volumes.bruitages > max) erreur("audio.json", "volumes", `les niveaux vont de 0 à ${max}`);
  }

  function verifierDessins(d: Dessins): void {
    const { palettes, personnages, gardien } = d.personnages, champs = new Set([...PERSONNAGE, ...Object.values(personnages).flatMap((p) => Object.keys(p)), ...Object.keys(gardien), "chapeau", "barbe", "yeux", "regard", "sourcils", "sourire", "femme", "accessoire", "objet", ...Object.keys(OPTIONS_PERSONNAGE)]);
    const verifTrace = (t: Trace | undefined, permis: Iterable<string>, fichier: string, ou: string): void => {
      if (typeof t === "string") verifTexte(t, permis, fichier, ou);
      else t?.forEach((m) => { if (typeof m === "string") verifTexte(m, permis, fichier, ou); else { verifFormule(m.si, permis, fichier, ou); verifTrace(m.alors, permis, fichier, ou); verifTrace(m.sinon, permis, fichier, ou); } });
    };
    for (const [nom, t] of Object.entries(d.visage)) verifTrace(t, champs, "dessins/visage.json", nom);
    for (const k of ["coiffures", "tenues", "chapeaux"] as const) for (const [nom, p] of Object.entries(d[k])) { verifTrace(p.dos, champs, `dessins/${k}.json`, nom); verifTrace(p.devant, champs, `dessins/${k}.json`, nom); }
    for (const [nom, b] of Object.entries(d.barbes)) verifTrace(b.trace, champs, "dessins/barbes.json", nom);
    for (const k of ["accessoires", "objets"] as const) for (const [nom, t] of Object.entries(d[k])) verifTrace(t, champs, `dessins/${k}.json`, nom);
    for (const [id, p] of [...Object.entries(personnages), ["gardien", gardien]] as [string, Personnage][]) {
      const cite = (dans: object, quoi: string, nom: string | undefined) => { if (nom != null && nom !== "aucune" && !(nom in dans)) erreur("dessins/personnages.json", id, `${quoi} « ${nom} » introuvable`); };
      cite(palettes.peaux, "peau", p.peau); cite(palettes.poils, "couleur de poil", p.poil); cite(palettes.poils, "couleur de poil", p.poilBarbe); cite(d.coiffures, "coiffure", p.coiffure);
      cite(d.tenues, "tenue", p.tenue); cite(d.barbes, "barbe", p.barbe); cite(d.chapeaux, "chapeau", p.chapeau); cite(d.accessoires, "accessoire", p.accessoire); cite(d.objets, "objet", p.objet);
      if (id !== "gardien" && !compagnons!.some((c) => c.id === id) && !rivaux!.rivaux.some((c) => c.id === id)) avertir("dessins/personnages.json", id, "ce portrait ne sert à personne");
    }
  }

  const bilan: Record<string, number> = {
    cartes: cartes.length, cordées: cordees.length, compagnons: compagnons.length, rivaux: rivaux.rivaux.length, météos: meteos.length, paquets: paquets.length, "modèles de questions": contenu.questions.length,
    succès: succes.length, "types de quêtes": quetes.types.length, bruitages: Object.keys(sons.bruitages).length, portraits: Object.keys(dessins.personnages.personnages).length, icônes: Object.keys(dessins.icones).length,
    paysages: decors.scenes.length, "bruitages enregistrés": audio.bruitages.length, musiques: audio.musiques.length,
  };

  /* 3. À l'usage : on fabrique des questions et on compte leurs réponses */
  if (!problemes.some((p) => p.niveau === "erreur")) {
    const M = creerMoteur(contenu), rng = generateur(2026), enonces = new Set<string>();
    for (const c of cordees) essayer("cordees.json", c.id, () => {
      const max = Math.max(...c.bareme.map((b) => b.cartes)), ok = M.detecter(c.exemple.map((n, i) => ({ uid: i + 1, n, bonus: null }))).some((x) => x.combo === c.id && x.cartes.length === c.exemple.length);
      if (!ok || c.exemple.length > max) erreur("cordees.json", c.id, `l'exemple (${c.exemple.join(", ")}) n'est pas une cordée « ${c.nom} »`);
    });
    for (const q of contenu.questions) for (let i = 0; i < TIRAGES; i++) {
      const f = `questions/${q.id}.json`;
      let vu = true;
      essayer(f, "tirage", () => {
        const x = M.questionLibre(q.id, rng, null), textesPoses = [x.enonce, x.explication, ...x.choix].join(" ");
        enonces.add(x.enonce);
        if (x.choix.length !== 4 || new Set(x.choix).size !== 4 || x.bonne < 0) { vu = false; erreur(f, "tirage", `« ${x.enonce} » : il faut quatre réponses différentes (${x.choix.join(" ; ")})`); }
        if (/undefined|NaN|Infinity|null|\[object/.test(textesPoses)) { vu = false; erreur(f, "tirage", `« ${x.enonce} » : un calcul n'a pas de résultat`); }
      });
      if (!vu) break;
    }
    bilan["questions essayées"] = contenu.questions.length * TIRAGES;
    bilan["énoncés différents"] = enonces.size;
  }
  const ok = !problemes.some((p) => p.niveau === "erreur");
  return { ok, problemes, contenu: ok ? contenu : null, bilan };
}
const OPTIONS_PERSONNAGE = Object.fromEntries(Object.keys((Dessins.shape.personnages.shape.gardien as { shape: Env }).shape).map((k) => [k, true]));

export function parcourirTextes(arbre: ArbreTextes, f: (cle: string, texte: string) => void, avant = ""): void {
  for (const [k, v] of Object.entries(arbre)) {
    if (typeof v === "string") f(avant + k, v);
    else if (Array.isArray(v)) v.forEach((x) => f(avant + k, x));
    else parcourirTextes(v, f, avant + k + ".");
  }
}
