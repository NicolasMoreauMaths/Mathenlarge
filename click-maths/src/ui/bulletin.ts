// Le bulletin et le conseil de classe. Rien ne quitte l'appareil : pas d'envoi, pas de vue pour le professeur.
import type { Theme } from "../engine/bulletin.ts";
import { $, P, R, bulletin, contenu, deuxFois, echapper, illustrer, image, nomClasse, poser, t, textes } from "./contexte.ts";
import { fermer, ouvrir } from "./fenetres.ts";
import { enregistrer } from "./stockage.ts";

const mentions = contenu.bulletin.mentions;
const nom = () => P.s.nom.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 30);
const date = (s: string) => echapper(s.slice(0, 10).split("-").reverse().join("/"));
const nomMention = (l: number) => { const m = P.s.men[l] ?? 0; return m ? mentions[Math.min(m, mentions.length) - 1]!.nom : ""; };

function ligne(x: Theme): string {
  const a = P.A[x.place]!, l = [...x.dernieres], justes = l.filter((c) => c === "1").length;
  return `<div class="bu-row" data-a="${x.echelon}"><img class="bu-e" src="${image(a.id)}" alt="" width="320" height="320"><div class="bu-c"><div class="bu-l1"><b>${a.notion}</b><span class="bu-ap">${bulletin.appreciation(x)}</span></div>`
    + (l.length ? `<div class="bu-rc"><span class="bu-sq" aria-hidden="true">${l.map((c) => `<i${c === "1" ? ' class="k"' : ""}></i>`).join("")}</span><span>${t("bulletin.dernieres", { n: l.length, justes })}</span></div>` : "")
    + (x.reponses ? `<small>${t("bulletin.depuis_le_debut", { n: x.reponses, justes: x.justes })}${x.niveau >= 0 ? t("bulletin.niveau", { niveau: textes.liste("bulletin.niveaux")[x.niveau]! }) : ""}</small>` : "") + "</div></div>";
}
function partClasse(l: number): string {
  const enCours = l === P.s.lvl, themes = bulletin.themesDe(l).filter((x) => enCours || x.reponses), mention = nomMention(l);
  if (!themes.length) return "";
  return `<h3>${nomClasse(l)}${enCours ? ` <small>${t(P.s.rd ? "bulletin.classe_redoublee" : "bulletin.classe_en_cours")}</small>` : ""}${mention ? ` <small class="h-men">${mention}</small>` : ""}${P.s.or[l] ? ` <small class="h-or">${t("bulletin.redoublant_or")}</small>` : ""}</h3>`
    + themes.map(ligne).join("");
}
function avis(): string {
  const a = bulletin.avis(P.s.lvl!), notion = (x: Theme) => ({ notion: P.A[x.place]!.notion }), l: string[] = [];
  if (a.vide) l.push(t("bulletin.avis_aucune"));
  else {
    if (a.fort) l.push(t("bulletin.avis_fort", notion(a.fort)));
    if (a.revoir) l.push(t("bulletin.avis_revoir", notion(a.revoir)));
    if (a.reste) l.push(t("bulletin.avis_reste", { n: a.reste }));
    if (!a.revoir && !a.reste) l.push(t(a.toutTresBien ? "bulletin.avis_tous_tres_bien" : "bulletin.avis_tous_bien"));
  }
  return `<div class="bu-av"><b>${t("bulletin.avis_titre")}</b>${l.map((x) => `<p>${x}</p>`).join("")}</div>`;
}
function diplome(): string {
  if (!P.s.dip) return "";
  const env = { nom: echapper(nom()), date: date(P.s.dip) };
  return `<div class="dip"><div class="dip-t">${t("bulletin.diplome")}</div><p>${t(env.nom ? "bulletin.diplome_decerne" : "bulletin.diplome_obtenu", env)}</p><p>`
    + contenu.classes.map((c, l) => (nomMention(l) ? `<span>${t("bulletin.diplome_classe", { classe: c.nom, mention: nomMention(l) })}${P.s.or[l] ? t("bulletin.medaille") : ""}</span>` : "")).join("") + "</p></div>";
}
function feuille(): string {
  const s = P.s, n = s.ok + s.ko, qui = { nom: echapper(nom()), classe: nomClasse(s.lvl), date: date(P.aujourdhui()) };
  const resume = (n ? t("bulletin.questions", { n, bonnes: s.ok, pourcent: Math.round((100 * s.ok) / n) }) : t("bulletin.aucune_reponse")) + (s.nd ? t("bulletin.jours", { n: s.nd, date: date(s.d1) }) : "")
    + (s.stars ? t("bulletin.etoiles", { n: s.stars }) : "") + (s.passed ? t("bulletin.classes_reussies", { n: s.passed }) : "");
  const carre = (juste: boolean) => `<span class="bu-sq" aria-hidden="true"><i${juste ? ' class="k"' : ""}></i></span>`;
  return `${diplome()}<div class="bu-hd"><div class="bu-ti">${t("bulletin.entete")}</div><div class="bu-who">${t(qui.nom ? "bulletin.eleve" : "bulletin.eleve_sans_nom", qui)}</div><p class="bu-sum">${resume}</p></div>`
    + partClasse(s.lvl!) + avis() + contenu.classes.map((_, l) => (l === s.lvl ? "" : partClasse(l))).join("")
    + `<p class="bu-lg">${t("bulletin.legende_debut")} ${carre(true)} ${t("bulletin.legende_juste")}, ${carre(false)} ${t("bulletin.legende_erreur")}.</p>`;
}

function conseil(): string {
  const classe = nomClasse(P.s.lvl), suivante = P.classeSuivante(), or = !!P.s.rd, redoubler = P.peutRedoubler(), env = { classe: nomClasse(suivante) };
  return `<div class="cc-hd">${t("conseil.fin_annee", { classe })}${or ? ` <small>${t("conseil.redoublement")}</small>` : ""}</div><div class="cc-tp"><span class="tamp">${mentions[P.rangMention() - 1]!.nom}</span>${or ? `<span class="tamp or">${t("conseil.tampon_or")}</span>` : ""}</div>`
    + `<p>${t("conseil.brevet", { bonnes: P.s.cons!.g })}</p><p>${t("conseil.decision", { accord: suivante != null ? t("conseil.accord_passage", env) : t("conseil.accord_diplome") })}</p>`
    + `<div class="cc-ch np"><button class="btn p" id="cpass">${suivante != null ? t("conseil.passer", env) : t("conseil.recevoir_diplome")} <small>${t("conseil.gain", { n: or ? R.brevet.etoilesRedoublement : R.brevet.etoiles })}</small></button>`
    + (redoubler ? `<button class="btn" id="cred"><span>${t("conseil.redoubler", { classe })}</span> <small>${t("conseil.redoubler_aide")}</small></button>` : "") + "</div>"
    + (redoubler ? `<p class="bu-lg np">${t("conseil.redoubler_note")}</p>` : "");
}

export function ouvrirBulletin(): void {
  $("bcons").hidden = true; $("bcons").innerHTML = "";
  montrer("bulletin.titre", "bulletin.fermer", $("bbtn"));
  $("bcls").classList.add("p"); $("bcls").focus({ preventScroll: true });
}
export function ouvrirConseil(options: { passer: () => void; redoubler: () => void }): void {
  $("bcons").hidden = false; $("bcons").innerHTML = illustrer(conseil());
  montrer("bulletin.titre_conseil", "bulletin.decider_plus_tard", $("pre"));
  $("bcls").classList.remove("p");
  $("cpass").onclick = () => { fermer("bul"); options.passer(); };
  const r = document.getElementById("cred");
  if (r) deuxFois(r, r.querySelector("span")!, t("conseil.redoubler", { classe: nomClasse(P.s.lvl) }), t("conseil.redoubler_confirmer"), () => { fermer("bul"); options.redoubler(); });
  $("cpass").focus({ preventScroll: true });
}
function montrer(titre: string, fermeture: string, depuis: HTMLElement): void {
  poser($("bult"), t(titre)); poser($("bcls"), t(fermeture));
  $<HTMLInputElement>("bnom").value = nom();
  $("bsheet").innerHTML = illustrer(feuille());
  ouvrir("bul", depuis);
}
export function brancherBulletin(): void {
  const champ = $<HTMLInputElement>("bnom");
  champ.oninput = () => { P.s.nom = champ.value.slice(0, 30); $("bsheet").innerHTML = illustrer(feuille()); };
  champ.onchange = enregistrer;
  $("bcls").onclick = () => fermer("bul");
  $("bprt").onclick = () => window.print();
}
