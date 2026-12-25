// Les intercalaires du bas : compétences, erreurs à revoir, succès, code de sauvegarde.
import { mettreEnPage } from "../engine/ecriture.ts";
import { remplir } from "../engine/formule.ts";
import { depuisCode, versCode } from "../engine/sauvegarde.ts";
import { $, P, defis, R, blocMethode, contenu, illustrer, image, message, poser, reponseEcrite, t } from "./contexte.ts";
import { crediterSucces, surLeSite } from "./site.ts";
import { bruit } from "./sons.ts";
import { enregistrer } from "./stockage.ts";
import { rafraichir } from "./tableau.ts";

function afficherCompetences(): void {
  const libres = P.etoilesLibres();
  poser($("stl"), t("carnet.etoiles_a_depenser", { n: libres }));
  $("skt").innerHTML = illustrer(contenu.competences.map((c) => {
    const n = P.s.sk[c.place]!, texte = t("carnet.competence", { nom: c.nom, niveau: n, description: remplir(c.description, { valeur: c.valeur }) });
    const bouton = n < R.competences.niveauMax ? `<button class="btn" data-s="${c.place}" ${libres > n ? "" : "disabled"} >${t("carnet.competence_prix", { n: n + 1 })}</button>` : t("carnet.competence_max");
    return `<div class="cp"><span>${texte}</span> ${bouton}</div>`;
  }).join("") + `<small>${t("carnet.etoiles_aide")}</small>`);
}
function afficherSucces(): void {
  $("ach").textContent = t("carnet.succes_total", { n: P.s.ach.length, total: contenu.succes.length });
  $("achl").innerHTML = contenu.succes.map((x) => {
    const gagne = P.s.ach.includes(x.place);
    return `<div class="ach${gagne ? " on" : ""}"><img src="${image("medaille")}" alt="${t(gagne ? "carnet.succes_gagne" : "carnet.succes_cache")}" loading="lazy" width="320" height="320"><b>${x.nom}</b><small>${x.description}</small>${surLeSite() ? `<small><b>${t("carnet.succes_xp", { n: x.xpSite })}</b></small>` : ""}</div>`;
  }).join("");
}
export function afficherErreurs(): void {
  const refaire = new Set(defis.aRefaire());
  $("rev").innerHTML = P.s.mist.map((m, k) => {
    const phrase = /[a-zà-ÿ]{3}/i.test(m.q.replace(/<[^>]+>/g, "")), methode = blocMethode(m.m);
    return `<div>${m.t} : ${mettreEnPage(m.q)} ${phrase ? "→" : "="} <b>${reponseEcrite(m.a)}</b>${methode ? `<details><summary>${t("carnet.voir_methode")}</summary>${methode}</details>` : ""}${refaire.has(k) ? `<button class="btn" data-r="${k}">${t("carnet.refaire")}</button>` : ""}</div>`;
  }).join("") || t("carnet.aucune_erreur");
}
export function afficherCarnet(): void { afficherCompetences(); afficherSucces(); afficherErreurs(); }

/** Appelé en continu : annonce les succès qui viennent d'être obtenus */
export function surveillerSucces(): void {
  const avant = P.s.ach.length, { noms, etoiles } = P.verifierSucces();
  if (!noms.length && !etoiles) return;
  bruit("succes");
  const xp = crediterSucces(P.s.ach.slice(avant));
  message([noms.length ? t("message.succes", { noms: noms.join(", ") }) : "", etoiles ? t("message.etoiles", { n: etoiles }) : "", xp ? t("carnet.succes_xp", { n: xp }) : ""].filter(Boolean).join(" · "));
  afficherSucces(); afficherCompetences(); enregistrer();
}

export function brancherCarnet(options: { importee: () => void; refaire: (rang: number) => void }): void {
  $("rev").onclick = (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-r]"); if (b) options.refaire(+b.dataset.r!); };
  const code = $<HTMLTextAreaElement>("sv");
  $("skt").onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-s]");
    if (b && P.ameliorerCompetence(+b.dataset.s!)) { enregistrer(); afficherCompetences(); rafraichir(); }
  };
  $("ex").onclick = () => {
    enregistrer(); code.value = versCode(P.s); code.select();
    navigator.clipboard?.writeText(code.value).then(() => message(t("message.code_copie")), () => {});
  };
  $("im").onclick = () => {
    try { P.s = depuisCode(code.value, contenu, P.maintenant()); } catch { message(t("message.code_invalide")); return; }
    enregistrer(); options.importee(); message(t("message.importee"));
  };
}
