import type { Etape } from "./enigmes.ts";
import type { Joueur } from "./joueur.ts";
import type { Monde, NomEpreuve } from "./monde/monde.ts";
import { ou } from "./plan.ts";
import type { Reglages } from "./reglages.ts";
import type { Son } from "./son.ts";
import type { NomPapier } from "./textes.ts";

/** Le banc d'essai des effets d'écran (npm run banc) : il n'est jamais dans la page du jeu. */
interface Outils { monde: Monde; joueur: Joueur; son: Son; poser(e: Etape): void; dans(t: number, f: () => void): void; approcher(n: NomEpreuve): void; attraper(): void; finir(): void; reussirMessage(): void; reussirSortie(): void; frayeurDessin(n: "bougie"): void; effacer(b: "basse", n: number): void; violette(): void; lirePapier(n: NomPapier): void; trouver(l: NomPapier[]): void; sortirTelephone(): void; ranger(): void; vider(): void; forte(): boolean; reglages: Reglages; appliquer(): void; etat(): { mode: string; panneau: string | null; T: { cadenas: unknown } } }

const STYLE = `
#banc { position: fixed; z-index: 6; left: 50%; bottom: max(6px, env(safe-area-inset-bottom)); translate: -50% 0; display: flex; gap: 6px; align-items: center; background: rgba(8, 12, 13, .82); border-radius: 12px; padding: 4px; font: 500 14px/1.2 Rubik, sans-serif; color: #e6dfc8; pointer-events: auto; }
#banc button { min-height: 40px; padding: 0 .8em; border-radius: 9px; background: #22302f; white-space: nowrap; } #banc button:hover { background: #34464a; } #banc [aria-pressed=true] { background: #e6dfc8; color: #17191a; } #banc output { min-width: 5.6em; text-align: center; white-space: nowrap; padding-right: .4em; font-variant-numeric: tabular-nums; opacity: .85; }
#banc-scenes { position: fixed; z-index: 6; left: 50%; top: 50%; translate: -50% -50%; width: min(56rem, calc(100vw - 20px)); max-height: calc(100dvh - 20px); overflow-y: auto; background: rgba(8, 12, 13, .95); border-radius: 14px; padding: 12px 14px 14px; font: 400 15px/1.3 Rubik, sans-serif; color: #e6dfc8; } #banc-scenes header { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin-bottom: 10px; } #banc-scenes h2 { margin: 0 auto 0 0; font: 400 1.5rem/1 "Rubik Dirt", Rubik, sans-serif; } #banc-scenes label { display: inline-flex; gap: .45em; align-items: center; min-height: 40px; } #banc-scenes select { font: inherit; color: inherit; background: #22302f; border: 0; border-radius: 8px; min-height: 40px; padding: 0 .5em; }
#banc-scenes div { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 8px; } #banc-scenes div button { display: block; text-align: left; background: #1a2526; padding: .6em .8em; border-radius: 10px; font-weight: 400; } #banc-scenes div button:hover { background: #2c3d3f; } #banc-scenes b { display: block; font-weight: 700; } #banc-scenes small { font-size: .88em; opacity: .8; }
#banc-dit { position: fixed; z-index: 5; left: 50%; bottom: calc(max(6px, env(safe-area-inset-bottom)) + 54px); translate: -50% 0; max-width: min(34rem, 46vw); margin: 0; padding: .45em .9em; text-align: center; background: rgba(8, 12, 13, .72); border-radius: 10px; font: 500 14px/1.3 Rubik, sans-serif; color: #e6dfc8; pointer-events: none; }
.en-gros #hud #barre { bottom: 62px; } .a-l-accueil #banc { left: auto; right: 12px; translate: none; bottom: auto; top: 12px; }
@media (max-height: 480px) { #banc button { min-height: 34px; padding: 0 .65em; } #banc output { min-width: 4.4em; } #banc-dit { font-size: 12px; } #banc-scenes h2 { font-size: 1.1rem; } #banc-scenes header { gap: 4px 10px; font-size: 13px; margin-bottom: 6px; } #banc output { white-space: nowrap; } }`;

export function banc(j: Outils): void {
  const M = j.monde, E = M.effets!, J = j.joueur, $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!, o = M.ombre; let approche: Approche = null, jeton = 0; type Approche = { d: number; cap: number; vu: number; attend: number } | null;
  const place = (x: number, z: number, cap: number, haut = 0) => { J.placer(x, z, cap); J.haut = haut; }, courant = () => { M.allumer(["c1", "c2", "c3", "c4", "h1", "h2", "h3"], true, true); };
  const S: { n: string; t: string; dit: string; f: () => void }[] = [
    { n: "La torche", t: "le couloir dans le noir : halo, brume, poussière", dit: "Promène la lampe sur les casiers et vers le fond du couloir.", f: () => { j.poser("couloir"); place(0, 1.5, 0); } },
    { n: "Elle approche dans ton dos", t: "la scène à essayer en premier", dit: "Ne bouge pas : l'image change peu à peu, et le noir vient de son côté. Puis retourne-toi.", f: () => { j.poser("couloir"); place(0, -13.5, 0); approche = { d: 13, cap: 0, vu: 0, attend: 1.5 }; } },
    { n: "Des yeux au fond du couloir", t: "les yeux blancs qui débordent, puis le noir", dit: "Avance vers elle. Quand tout s'éteint, ses yeux restent imprimés dans les tiens.", f: () => { j.poser("couloir"); place(0, -6, 0); o.poser(.2, -17.5); approche = { d: -1, cap: 0, vu: 0, attend: 0 }; } },
    { n: "Les néons rallumés", t: "le hall après les disjoncteurs", dit: "Regarde les tubes au plafond et l'enseigne verte dans le couloir.", f: () => { j.poser("hall"); courant(); place(0, -21, 0); } },
    { n: "La lampe violette", t: "le mur du CDI et sa poussière fluorescente", dit: "Le message du mur doit rester facile à lire. Touche F, ou le bouton, pour changer de lampe.", f: () => { j.poser("symboles"); j.trouver(["main", "cle", "bougie", "crane"]); place(16.5, -29.4, -1.57, .05); M.violette = true; } },
    { n: "Le CDI", t: "elle avance quand tu ne la regardes pas", dit: "Entre et cherche-la. Le noir te dit de quel côté elle est.", f: () => { j.poser("cdi"); place(8.6, -31.3, -1.57); } },
    { n: "La coupure de courant", t: "tout s'éteint, puis le retour dans le noir", dit: "Regarde les lampes mourir. Ensuite, avance tout droit sans te retourner.", f: () => { j.poser("cdi"); place(17.3, -31.3, 1.3); M.allumer(["cdi", "cdi2"], true, true); j.dans(2.2, j.reussirMessage); } },
    { n: "Ne te retourne pas", t: "elle marche juste derrière toi", dit: "Va jusqu'à la porte, tout droit. L'image est au plus mal, mais on doit toujours voir où aller.", f: () => { j.poser("retour"); } },
    { n: "La fausse charge", t: "elle court droit sur toi, et tout s'éteint", dit: "Attends, face au couloir.", f: () => { j.poser("symboles"); M.violette = false; place(0, -5, 0); j.dans(.6, () => j.frayeurDessin("bougie")); } },
    { n: "L'alarme rouge", t: "le bon code, la porte, la sirène", dit: "La porte s'ouvre, puis la sirène se déclenche.", f: () => { j.poser("symboles"); place(.6, -34.6, -.1); M.violette = false; j.dans(1, j.reussirSortie); } },
    { n: "La poursuite", t: "cours : Maj au clavier, pouce à fond sur le téléphone", dit: "Cours jusqu'à la porte verte. Retourne-toi une fois pour la voir, si tu oses.", f: () => { j.poser("fuite"); } },
    { n: "La capture", t: "elle t'attrape", dit: "Avec « Peur : moins forte », cette scène n'existe pas dans le jeu.", f: () => { j.poser("couloir"); place(0, -9, 0); j.dans(1.2, () => j.attraper()); } },
    { n: "La sortie dans la cour", t: "la lumière du matin, le soulagement", dit: "", f: () => { j.poser("fuite"); j.finir(); } },
    { n: "Une énigme en gros plan", t: "les effets s'effacent : tout doit se lire", dit: "Compare Avant et Après : les chiffres doivent être aussi lisibles.", f: () => { j.poser("classe"); j.trouver(["tableau", "ligne"]); place(-3.7, -2.6, -1.57); j.dans(1.2, () => j.approcher("cadenas")); } },
    { n: "Le tableau de la classe", t: "la craie doit rester lisible", dit: "Lis le tableau de loin, puis de près.", f: () => { j.poser("classe"); place(-7.6, .6, .12, .02); } },
    { n: "Le téléphone dans la main", t: "l'écran doit être net, avant comme après", dit: "", f: () => { j.poser("couloir"); place(0, -4, 0); j.dans(1, () => j.sortirTelephone()); } },
  ];
  const st = document.createElement("style"); st.textContent = STYLE; document.head.append(st);
  const b = document.createElement("div"); b.id = "banc"; b.innerHTML = `<button type="button" data-v="0">Avant</button><button type="button" data-v="1">Après</button><button type="button" data-s>Scènes</button><output></output>`;
  const l = document.createElement("section"); l.id = "banc-scenes"; l.hidden = true; l.innerHTML = `<header><h2>Choisis une scène</h2><label>Peur <select data-r="peur"><option value="forte">forte</option><option value="douce">moins forte</option></select></label><label>Mouvements <select data-r="reduit"><option value="non">normaux</option><option value="oui">réduits</option></select></label><label>Image <select data-r="image"><option value="auto">auto</option><option value="fine">fine</option><option value="legere">rapide</option></select></label><button type="button">Fermer</button></header><div>${S.map((s, i) => `<button type="button" data-i="${i}"><b>${s.n}</b><small>${s.t}</small></button>`).join("")}</div>`;
  const dit = document.createElement("p"); dit.id = "banc-dit"; dit.hidden = true; document.body.append(b, dit, l);
  const montrer = (oui: boolean) => { if (oui && document.pointerLockElement) document.exitPointerLock(); l.hidden = !oui; for (const s of l.querySelectorAll<HTMLSelectElement>("select")) { const v = j.reglages[s.dataset.r as "peur"] as unknown; s.value = v === true ? "oui" : v === false ? "non" : `${v as string}`; } };
  const basculer = (oui: boolean) => { E.actif = oui; for (const x of b.querySelectorAll<HTMLElement>("[data-v]")) x.setAttribute("aria-pressed", String((x.dataset.v === "1") === oui)); mesures.length = 0; };
  const aller = (i: number) => {
    const s = S[i]!, n = ++jeton; approche = null; montrer(false); if (j.etat().panneau === "telephone") j.ranger(); if (!$("#accueil").hidden) { $("#b-jouer").click(); $("#noir").classList.add("plein"); } j.son.demarrer();
    setTimeout(() => { if (n !== jeton) return; for (const c of ["en-scene", "en-gros", "danger", "jour"]) document.body.classList.remove(c); $("#papier").hidden = $("#bilan").hidden = true; $("#noir").classList.remove("sec", "plein"); s.f(); j.vider(); dit.textContent = s.dit; dit.hidden = !s.dit; const m = n; setTimeout(() => { if (m === jeton) dit.hidden = true; }, 9000); }, $("#accueil").hidden ? 60 : 1000);
  };
  b.addEventListener("click", (e) => { const t = (e.target as HTMLElement).closest("button"); if (!t) return; if (t.dataset.v) basculer(t.dataset.v === "1"); else montrer(!!l.hidden); t.blur(); });
  l.addEventListener("click", (e) => { const t = (e.target as HTMLElement).closest("button"); if (!t) return; if (t.dataset.i) aller(Number(t.dataset.i)); else montrer(false); });
  l.addEventListener("change", (e) => { const s = e.target as HTMLSelectElement; Object.assign(j.reglages, { [s.dataset.r!]: s.dataset.r === "reduit" ? s.value === "oui" : s.value }); j.appliquer(); });
  addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === "KeyB") basculer(!E.actif); if (e.code === "KeyN") montrer(!!l.hidden); });
  const NIVEAUX = ["sans", "rapide", "moyen", "complet"], mesures: number[] = []; let avant = 0;
  const image = (t: number) => {
    requestAnimationFrame(image); const dt = Math.min(.1, (t - avant) / 1000); mesures.push(t - avant); avant = t; if (mesures.length > 60) mesures.shift(); if (mesures.length === 60 && Math.floor(t / 500) !== Math.floor((t - mesures[59]!) / 500)) { const m = [...mesures].sort((x, y) => x - y)[30]!; b.querySelector("output")!.textContent = `${Math.round(1000 / m)} im/s · ${NIVEAUX[E.marche ? E.niveau : 0]}`; }
    const a = approche, e = j.etat(); if (!a || e.mode !== "marche" || e.panneau) return; if (a.attend > 0) { a.attend -= dt; return; } const l = o.vue(M.camera, M.lieu.solides, .8);
    if (a.d > 0) { if (!l) a.d = Math.max(1.8, a.d - dt * 1.15); const z = Math.min(6.4, J.p.z + a.d); o.poser(J.p.x * .4, z); } o.regarder(J.p); o.marcher(a.d > 1.8 && !l ? 1.2 : 0); const q = o.p.distanceTo(J.p); if (l) a.vu += dt; if (l && (a.d > 0 ? a.vu > 1.1 : q < 5)) { j.effacer("basse", 1.3); const d = a.d; approche = null; const n = jeton; setTimeout(() => { if (n === jeton && ou(J.p.x, J.p.z) === "couloir") approche = d > 0 ? { d: 13, cap: 0, vu: 0, attend: 2 } : null; }, 4000); }
  };
  basculer(true); requestAnimationFrame(image); (window as unknown as { __banc: unknown }).__banc = { aller, basculer, scenes: S.map((s) => s.n) };
}
