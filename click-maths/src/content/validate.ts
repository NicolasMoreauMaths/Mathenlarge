// Vérification complète du contenu : forme des fichiers (schémas), cohérence (identifiants cités, formules, places),
// puis des centaines de questions tirées au hasard dans chaque modèle. Aucun accès au disque ici.
import type { z } from "zod";
import { mettreEnPageLigne } from "../engine/ecriture.ts";
import { lireFleches } from "../engine/fleches.ts";
import { formule, usageFormule, usageTexte } from "../engine/formule.ts";
import type { Usage } from "../engine/formule.ts";
import { generateur } from "../engine/hasard.ts";
import { creerMoteur } from "../engine/moteur.ts";
import { CLAVIERS } from "../schemas/jeu.ts";
import * as jeu from "../schemas/jeu.ts";
import { NIVEAUX } from "../engine/questions.ts";
import { Methodes, Questions } from "../schemas/savoir.ts";
import type { Etape } from "../schemas/savoir.ts";
import type { ArbreTextes, Contenu, ContenuBrut, Probleme, Rapport } from "./types.ts";

/** Tirages par question et par niveau à chaque validation */
const TIRAGES = 300;
/** Il faut au moins ce nombre de types de questions à chaque niveau d'un thème, sinon l'élève revoit toujours la même */
const TYPES_PAR_NIVEAU = 4;
const RESERVES = ["rng", "niveau"];

export function verifierContenu(brut: ContenuBrut): Rapport {
  const problemes: Probleme[] = [];
  const signaler = (niveau: Probleme["niveau"]) => (fichier: string, ou: string, message: string) => { problemes.push({ niveau, fichier, ou, message }); };
  const erreur = signaler("erreur"), avertir = signaler("avertissement");
  function lire<T extends z.ZodType>(schema: T, donnees: unknown, fichier: string): z.infer<T> | null {
    const r = schema.safeParse(donnees);
    if (r.success) return r.data;
    for (const i of r.error.issues) erreur(fichier, situer(donnees, i.path), i.message);
    return null;
  }

  /* 1. La forme de chaque fichier */
  const classes = lire(jeu.Classes, brut.classes, "classes.json"), ameliorations = lire(jeu.Ameliorations, brut.ameliorations, "ameliorations.json"), reglages = lire(jeu.Reglages, brut.reglages, "reglages.json");
  const methodes = lire(Methodes, brut.methodes, "methodes.json"), listes = lire(jeu.Listes, brut.listes, "listes.json"), reponses = lire(jeu.Reponses, brut.reponses, "reponses.json");
  const competences = lire(jeu.Competences, brut.competences, "competences.json"), succes = lire(jeu.ListeSucces, brut.succes, "succes.json"), bulletin = lire(jeu.Bulletin, brut.bulletin, "bulletin.json");
  const sons = lire(jeu.Sons, brut.sons, "sons.json"), textes = lire(jeu.Textes, brut.textes, "textes.json"), images = lire(jeu.Images, brut.images, "images.json"), scenes = lire(jeu.Scenes, brut.scenes, "scenes.json"), personnalisation = lire(jeu.Personnalisation, brut.personnalisation, "personnalisation.json");
  const questions = brut.questions.map((q) => lire(Questions, q.donnees, q.fichier)).filter((q) => q != null);
  if (problemes.length || !classes || !ameliorations || !reglages || !methodes || !listes || !reponses || !competences || !succes || !bulletin || !sons || !textes || !images || !scenes || !personnalisation) return { problemes, contenu: null, bilan: {} };
  const contenu: Contenu = { classes, ameliorations, reglages, methodes, listes, reponses, competences, succes, bulletin, sons, images, scenes, personnalisation, textes, questions };

  /* 2. La cohérence de l'ensemble */
  const essayer = (fichier: string, ou: string, f: () => void) => { try { f(); } catch (e) { erreur(fichier, ou, (e as Error).message); } };
  function unique(fichier: string, l: string[]): void { l.forEach((x, i) => { if (l.indexOf(x) !== i) erreur(fichier, x, "identifiant en double"); }); }
  /** Les places vont de 0 au nombre d'éléments, sans trou ni double : les sauvegardes des élèves en dépendent */
  function places(fichier: string, l: { place: number; nom: string }[]): void {
    const vues = new Map<number, string>();
    for (const x of l) {
      const avant = vues.get(x.place);
      if (avant) erreur(fichier, x.nom, `la place ${x.place} est déjà prise par « ${avant} »`);
      vues.set(x.place, x.nom);
    }
    for (let i = 0; i < l.length; i++) if (!vues.has(i)) erreur(fichier, "place", `aucun élément à la place ${i} : il ne faut ni en supprimer, ni sauter de numéro (les sauvegardes des élèves en dépendent)`);
  }
  /** Une formule n'utilise que des valeurs fournies à cet endroit. */
  function usage(u: () => Usage, permis: Iterable<string>, fichier: string, ou: string): void {
    essayer(fichier, ou, () => { const { noms, appels } = u(), ok = new Set(permis); for (const n of [...noms, ...appels]) if (!ok.has(n)) erreur(fichier, ou, `« ${n} » n'existe pas à cet endroit (voir la liste dans LISEZMOI.md)`); });
  }
  const verifFormule = (f: string | undefined, permis: Iterable<string>, fichier: string, ou: string) => { if (f != null) usage(() => usageFormule(f), permis, fichier, ou); };
  const verifTexte = (t: string | undefined, permis: Iterable<string>, fichier: string, ou: string) => { if (t != null) usage(() => usageTexte(t), permis, fichier, ou); };

  // Classes et améliorations
  unique("classes.json", classes.map((c) => c.id)); unique("ameliorations.json", ameliorations.map((a) => a.id)); unique("questions", questions.map((q) => q.id));
  places("ameliorations.json", ameliorations); places("competences.json", competences); places("succes.json", succes);
  for (const a of ameliorations) {
    if (!classes.some((c) => c.id === a.classe)) erreur("ameliorations.json", a.id, `classe « ${a.classe} » introuvable`);
    if (!questions.some((q) => q.id === a.id)) erreur("ameliorations.json", a.id, `il manque le fichier questions/${a.id}.json`);
  }
  for (const c of classes) { const n = ameliorations.filter((a) => a.classe === c.id && !a.production).length; if (n !== 1) erreur("ameliorations.json", c.nom, `il faut une seule amélioration de production 0 (la puissance de clic) par classe, or il y en a ${n}`); }
  for (const c of classes) if (!ameliorations.some((a) => a.classe === c.id && a.prix <= 50)) avertir("ameliorations.json", c.nom, "aucune amélioration bon marché : le début de l'année sera long");

  // Décors : un bureau par classe, une place sur le bureau pour chaque amélioration
  for (const c of classes) {
    const decor = scenes.decors.find((d) => d.classe === c.id), objets = decor?.objets;
    if (!decor || !objets) { erreur("scenes.json", c.nom, "aucun décor pour cette classe (voir atelier/decors.py)"); continue; }
    for (const a of ameliorations) if (a.classe === c.id && !objets.some((o) => o.id === a.id)) erreur("scenes.json", a.id, "cet objet n'a pas de place sur le bureau (voir PLACES dans atelier/decors.py)");
    for (const x of personnalisation.crayons) if (!decor.crayons[x.id]) erreur("personnalisation.json", x.nom, `ce crayon n'a pas été dessiné pour la pièce de ${c.nom} (voir atelier/perso.py)`);
    for (const x of personnalisation.cahiers) if (!decor.cahiers[x.id]) erreur("personnalisation.json", x.nom, `ce cahier n'a pas été dessiné pour la pièce de ${c.nom} (voir atelier/perso.py)`);
    for (const x of personnalisation.tableaux) if (!decor.tableaux[x.id]) erreur("personnalisation.json", x.nom, `ce tableau n'a pas été dessiné pour la pièce de ${c.nom} (voir atelier/pupitre.py)`);
    if (!personnalisation.cahiers.some((x) => x.id === personnalisation.cahierParClasse[c.id] && !x.si)) erreur("personnalisation.json", "cahierParClasse", `il faut un cahier sans condition pour la ${c.nom}`);
  }
  for (const [nom, l] of Object.entries({ crayons: personnalisation.crayons, cahiers: personnalisation.cahiers, bureaux: personnalisation.bureaux, tableaux: personnalisation.tableaux, claviers: personnalisation.claviers, moments: personnalisation.moments })) {
    unique("personnalisation.json", l.map((x) => x.id));
    if (l[0]!.si) erreur("personnalisation.json", nom, "le premier de la liste est celui du départ : il ne doit pas avoir de condition");
    for (const x of l) if (!x.si !== !x.condition) erreur("personnalisation.json", x.nom, "« si » et « condition » vont ensemble : la règle, et la même chose en français");
  }

  // Réglages
  for (const [nom, x] of Object.entries({ defiDuJour: reglages.defiDuJour, brevet: reglages.brevet })) if (x.reussites > x.questions) erreur("reglages.json", nom, "on demande plus de bonnes réponses qu'il n'y a de questions");
  for (const [nom, [a, b]] of Object.entries({ "maitrise.exemplaires": reglages.maitrise.exemplaires, "maitrise.exemplairesClic": reglages.maitrise.exemplairesClic, "styloDore.attente": reglages.styloDore.attente })) if (a >= b) erreur("reglages.json", nom, "le deuxième nombre doit être plus grand que le premier");
  bulletin.appreciations.forEach((a, i, l) => { if (i ? a.reussite <= l[i - 1]!.reussite : a.reussite !== 0) erreur("bulletin.json", a.nom, "les appréciations commencent à 0 et montent"); });
  bulletin.mentions.forEach((m, i, l) => { if (i ? m.points <= l[i - 1]!.points : m.points !== 0) erreur("bulletin.json", m.nom, "les mentions commencent à 0 et montent"); });
  for (const t of CLAVIERS) for (const k of reponses.claviers[t].join("")) if (!/\d/.test(k) && !reponses.nomsDesTouches[k]) erreur("reponses.json", `claviers.${t}`, `la touche « ${k} » n'a pas de nom`);

  // Méthodes
  const parId = new Map(methodes.map((m) => [m.id, m])), servies = new Set<string>();
  unique("methodes.json", methodes.map((m) => m.id));
  function verifEtapes(etapes: Etape[], noms: string[], fichier: string, ou: string): void {
    for (const e of etapes) {
      if (typeof e === "string") { verifTexte(e, noms, fichier, ou); continue; }
      if ("cas" in e) {
        e.cas.forEach((c, i) => { verifFormule(c.si, noms, fichier, ou); if (c.si == null && i < e.cas.length - 1) erreur(fichier, ou, "un cas sans condition doit être le dernier"); verifEtapes(c.etapes, noms, fichier, ou); });
        continue;
      }
      verifFormule(e.si, noms, fichier, ou);
      if ("texte" in e) { verifTexte(e.texte, noms, fichier, ou); continue; }
      if ("fleches" in e) { for (const x of [...e.fleches.eq, ...e.fleches.ops]) verifTexte(x, noms, fichier, ou); continue; }
      const m = parId.get(e.methode);
      servies.add(e.methode);
      if (!m) { erreur(fichier, ou, `méthode « ${e.methode} » introuvable dans methodes.json`); continue; }
      for (const p of Object.keys(e.avec ?? {})) if (!m.parametres.includes(p)) erreur(fichier, ou, `la méthode « ${m.id} » n'a pas de paramètre « ${p} »`);
      for (const p of m.parametres) if (e.avec?.[p] != null) verifFormule(e.avec[p], noms, fichier, ou); else if (!noms.includes(p)) erreur(fichier, ou, `la méthode « ${m.id} » attend « ${p} »`);
    }
  }
  function verifCalculs(calculs: Record<string, string> | undefined, noms: string[], fichier: string, ou: string): string[] {
    const l = noms.slice();
    for (const [nom, f] of Object.entries(calculs ?? {})) {
      if (RESERVES.includes(nom) || nom in listes!) erreur(fichier, `${ou}.${nom}`, "ce nom est réservé, choisis-en un autre");
      verifFormule(f, l, fichier, `${ou}.${nom}`); l.push(nom);
    }
    return l;
  }
  for (const m of methodes) verifEtapes(m.etapes, verifCalculs(m.calculs, m.parametres, "methodes.json", m.id), "methodes.json", m.id);

  // Questions
  for (const t of questions) {
    const f = `questions/${t.id}.json`;
    if (!ameliorations.some((a) => a.id === t.id)) erreur(f, "id", "aucune amélioration ne porte cet identifiant");
    unique(f, t.questions.map((q) => q.id));
    for (const n of NIVEAUX) if (!t.questions.some((q) => !q.niveaux || q.niveaux.includes(n))) erreur(f, "niveaux", `aucune question de niveau « ${n} »`);
    for (const q of t.questions) {
      const noms = verifCalculs(q.tirage, [...Object.keys(listes), "niveau"], f, q.id);
      verifFormule(q.seulementSi, noms, f, q.id); verifFormule(q.variante, noms, f, q.id); verifFormule(q.reponse, noms, f, q.id);
      verifTexte(q.enonce, noms, f, q.id); verifTexte(q.indice, noms, f, q.id); verifEtapes(q.methode, noms, f, q.id);
    }
  }
  for (const m of methodes) if (!servies.has(m.id)) avertir("methodes.json", m.id, "méthode jamais utilisée");

  // Compétences, succès, textes
  for (const c of competences) verifTexte(c.description, ["valeur"], "competences.json", c.nom);
  parcourirTextes(textes, (cle, texte) => essayer("textes.json", cle, () => {
    usageTexte(texte);
    for (const m of texte.matchAll(/\b(reglages|bulletin)((?:\.[A-Za-z]+)+)/g)) if (formule(m[0])({ reglages, bulletin }) === undefined) erreur("textes.json", cle, `« ${m[0]} » n'existe pas dans ${m[1]}.json`);
  }));

  const nbQuestions = questions.reduce((s, t) => s + t.questions.length, 0);
  const bilan: Record<string, number> = { classes: classes.length, "améliorations": ameliorations.length, "types de questions": nbQuestions, "méthodes partagées": methodes.length, "succès": succes.length };

  /* 3. À l'usage : on fabrique des questions et on y répond */
  if (!problemes.some((p) => p.niveau === "erreur")) {
    const rng = generateur(2026), M = creerMoteur(contenu, { rng }), enonces = new Set<string>();
    let essais = 0;
    const faits = Object.keys(M.partie.faits());
    for (const s of succes) verifFormule(s.si, faits, "succes.json", s.nom);
    for (const x of [...personnalisation.crayons, ...personnalisation.cahiers, ...personnalisation.bureaux, ...personnalisation.tableaux, ...personnalisation.claviers, ...personnalisation.moments]) verifFormule(x.si, faits, "personnalisation.json", x.nom);
    for (const t of questions) for (const [niveau, nom] of NIVEAUX.entries()) {
      const n = M.questions.questionsDe(t.id, niveau).length;
      if (n < TYPES_PAR_NIVEAU) erreur(`questions/${t.id}.json`, nom, `${n} type(s) de questions seulement : il en faut au moins ${TYPES_PAR_NIVEAU} pour varier`);
    }
    for (const t of questions) for (const [niveau, nom] of NIVEAUX.entries()) for (const q of M.questions.questionsDe(t.id, niveau)) {
      const f = `questions/${t.id}.json`, ou = `${q.id} (${nom})`;
      let bon = true;
      const non = (message: string) => { bon = false; erreur(f, ou, message); };
      for (let i = 0; i < TIRAGES && bon; i++) try {
        const x = M.questions.poser(q, niveau, rng), tout = [x.enonce, x.reponse, x.indice, ...x.methode].join(" ");
        essais++; enonces.add(x.enonce);
        if (/undefined|NaN|Infinity|null|\[object|true|false/.test(tout)) non(`« ${x.enonce} » : un calcul n'a pas de résultat`);
        else if (/\d\.\d/.test([x.enonce, ...x.methode].join(" "))) non(`« ${x.enonce} » : un nombre est écrit avec un point au lieu d'une virgule (utiliser nb(…))`);
        else if (M.juger(x.reponse.startsWith("facto:") ? formule("joindre(facteurs(n), '×')")({ n: +x.reponse.slice(6) }) : x.reponse.startsWith("pow:") ? x.reponse.slice(4).replace(":", "^") : x.reponse, x.reponse, x.enonce) !== true) non(`« ${x.enonce} » : la réponse « ${x.reponse} » n'est pas acceptée par le jeu`);
        else if (!x.methode.length) non(`« ${x.enonce} » : la méthode est vide`);
        else if (/des deux côtés/.test(x.methode.join(" "))) non(`« ${x.enonce} » : une équation s'explique avec la méthode des flèches, pas « des deux côtés »`);
        else if (x.methode.some((l) => lireFleches(l)?.some((r) => r.egalite.length !== 2))) non(`« ${x.enonce} » : chaque ligne de la méthode des flèches doit avoir un seul signe =`);
        else if (!conclut(x.methode, x.reponse)) non(`« ${x.enonce} » : la méthode n'aboutit pas à la réponse « ${x.reponse} »`);
      } catch (e) { non((e as Error).message); }
    }
    bilan["questions essayées"] = essais; bilan["énoncés différents"] = enonces.size;
  }
  return { problemes, contenu: problemes.some((p) => p.niveau === "erreur") ? null : contenu, bilan };

  /** La réponse figure-t-elle bien dans les deux dernières lignes de la méthode ? */
  function conclut(methode: string[], reponse: string): boolean {
    const brut = (s: string) => s.replace(/<sup>/g, "^").replace(/<[^>]+>/g, "").replace(/[\s\u00a0\u202f]/g, "").replace(/−/g, "-").replace(/,/g, ".");
    const fin = brut(methode.slice(-2).map(mettreEnPageLigne).join(" "));
    const [genre, b, e] = reponse.split(":");
    const attendu = genre === "facto" ? (formule("joindre(facteurs(n), '×')")({ n: +b! }) as string) : genre === "pow" ? `${b}^${e}` : /e\d/.test(reponse) ? reponse.replace("e", "×10^") : reponse;
    return new RegExp(`(^|[^\\d.])${attendu.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(?!\\.?\\d)`).test(fin);
  }
}

/** Où se trouve le problème : « questions.2 (developper).reponse » plutôt qu'un numéro seul */
function situer(donnees: unknown, chemin: PropertyKey[]): string {
  let x: any = donnees;
  const ou = chemin.map((k) => { x = x?.[k]; const nom = x && typeof x === "object" ? (x.id ?? x.nom) : null; return String(k) + (typeof k === "number" && typeof nom === "string" ? ` (${nom})` : ""); });
  return ou.join(".") || "(fichier)";
}

export function parcourirTextes(arbre: ArbreTextes, f: (cle: string, texte: string) => void, avant = ""): void {
  for (const [k, v] of Object.entries(arbre)) {
    if (typeof v === "string") f(avant + k, v);
    else if (Array.isArray(v)) v.forEach((x) => f(avant + k, x));
    else parcourirTextes(v, f, avant + k + ".");
  }
}
