// Le téléphone : une mise en page à part (classe « tel », feuille phone.css), toujours couchée. L'ordinateur et la tablette n'en voient rien.
//   1. Au premier bouton touché, on demande le plein écran couché (Android l'accepte, l'iPhone refuse).
//   2. Tenu droit, le téléphone affiche « Tourne ton téléphone ».
//   3. Si la rotation est bloquée, le bouton de secours couche la page elle-même : le reste du jeu ne s'aperçoit de rien, car les mesures et les gestes sont traduits ici, et touch.ts fait défiler à la place du navigateur.
// Les claviers et les listes sont ceux du jeu (pad.ts) : ils restent dans le sens de la page.
import { castFigure } from "./art.ts";
import { button, h, icon, tidyText } from "./dom.ts";
import { handleTurned } from "./touch.ts";

const root = document.documentElement, view = { w: innerWidth, h: innerHeight };
export const phone = matchMedia("(pointer: coarse)").matches && Math.min(innerWidth, innerHeight) <= 600;
/** On joue au doigt : téléphone ou tablette. */
export const byFinger = matchMedia("(pointer: coarse)").matches;
/** Écran plus haut que large (tablette tenue droite, fenêtre étroite). Un téléphone est toujours couché. */
export const TALL = "(max-aspect-ratio: 1/1)";
export const tall = (): boolean => !phone && matchMedia(TALL).matches;
export const narrow = (): boolean => !phone && matchMedia("(max-width: 700px)").matches;

/** Fait défiler la bande des cases jusqu'à celle-ci, sans jamais bouger l'écran lui-même. */
export function slideTo(el: HTMLElement, now: boolean): void { const box = el.closest<HTMLElement>(".contenu"); if (!box) return; const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollTo({ left: box.scrollLeft + a.left - b.left - Math.max(6, (b.width - a.width) / 2), behavior: now ? "auto" : "smooth" }); }

let turned = false, rescue = false;
/** Fait croire au jeu que la page couchée à la main est droite. */
function translate(): void {
  const raw = (o: object, k: string) => Object.getOwnPropertyDescriptor(o, k)!, X = raw(MouseEvent.prototype, "clientX").get!, Y = raw(MouseEvent.prototype, "clientY").get!, W = raw(window, "innerWidth").get!, H = raw(window, "innerHeight").get!, rect = Element.prototype.getBoundingClientRect, at = document.elementFromPoint.bind(document);
  Object.defineProperty(MouseEvent.prototype, "clientX", { configurable: true, get(this: MouseEvent) { return turned ? Y.call(this) : X.call(this); } });
  Object.defineProperty(MouseEvent.prototype, "clientY", { configurable: true, get(this: MouseEvent) { return turned ? W.call(window) - X.call(this) : Y.call(this); } });
  Object.defineProperty(window, "innerWidth", { configurable: true, get: () => (turned ? H : W).call(window) });
  Object.defineProperty(window, "innerHeight", { configurable: true, get: () => (turned ? W : H).call(window) });
  Element.prototype.getBoundingClientRect = function () { const r = rect.call(this); return turned ? new DOMRect(r.top, W.call(window) - r.right, r.height, r.width) : r; };
  document.elementFromPoint = (x, y) => (turned ? at(W.call(window) - y, x) : at(x, y));
  measure = () => {
    const w = W.call(window) as number, k = H.call(window) as number, typing = document.activeElement instanceof HTMLInputElement && !document.activeElement.readOnly && document.activeElement.type === "text";
    // Clavier ouvert : la fenêtre a rétréci, mais le téléphone n'a pas tourné.
    if (typing && w === view.w && k < view.h) return;
    view.w = w; view.h = k; const upright = k > w; turned = upright && rescue; root.classList.toggle("couche", turned); root.classList.toggle("debout", upright && !turned);
    root.style.setProperty("--vw", `${(turned ? k : w) / 100}px`); root.style.setProperty("--vh", `${(turned ? w : k) / 100}px`);
  };
}
let measure = (): void => {};
/** Plein écran couché : à demander dans un geste du joueur. */
async function lieDown(): Promise<void> { try { if (!document.fullscreenElement) await root.requestFullscreen({ navigationUI: "hide" }); await (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock("landscape"); } catch { /* L'iPhone refuse : l'écran « Tourne » prend le relais. */ } }

export function startPhone(): void {
  if (!phone) return; root.classList.add("tel"); translate(); measure(); handleTurned(() => turned);
  // Un appui long n'ouvre pas le menu du téléphone : il couperait le geste en cours.
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("resize", measure); addEventListener("orientationchange", () => setTimeout(measure, 250)); document.addEventListener("focusout", () => setTimeout(measure, 250));
  let asked = false; addEventListener("click", () => { if (asked) return; asked = true; void lieDown(); }, true);
  const f = castFigure("croquis", "allumé", "pointe");
  document.body.append(h("div", { id: "tourne", role: "alert" }, h("i", { class: "rayons" }), h("img", { class: "guide", src: f.src, alt: "" }), h("div", { class: "carton" }, h("span", { class: "pivote" }, icon("device-mobile")), h("h2", null, "Tourne ton téléphone"), h("p", null, tidyText("Ici, on joue couché : les cases sont plus grandes et tes blocs aussi.")),
    button("Mon écran ne tourne pas", () => { void lieDown().then(() => { setTimeout(() => { if (view.h > view.w) { rescue = true; measure(); } }, 300); }); }, { look: "jaune", icon: "arrow-clockwise" }))));
}
/** Rétrécit un mécanisme tant qu'il dépasse de sa fiche, puis recommence quand ses images arrivent. */
export function fitGesture(area: HTMLElement): void {
  const spills = (): boolean => { const z = area.getBoundingClientRect(), t = 5 * (z.width / area.offsetWidth); for (const el of area.querySelectorAll<HTMLElement>("*")) { if (el instanceof SVGElement || el.closest(".main-outil, .loupe-tenue, .microbes, .cache, .morceau, .graduations, .cadran-coffre")) continue; const r = el.getBoundingClientRect(); if (r.width && (r.left < z.left - t || r.right > z.right + t || r.top < z.top - t || r.bottom > z.bottom + t) && !el.parentElement!.closest(".frotte, .poursuite, .haut-parleur, .case-jeu, .fenetre")) return true; if (el.matches(".frotte, .haut-parleur, .etq") && el.scrollHeight > el.clientHeight + 2) return true; } return false; };
  const fit = () => { if (!area.isConnected) return; let k = 1; area.style.setProperty("--g", "1"); while (k > 0.6 && spills()) { k -= 0.05; area.style.setProperty("--g", k.toFixed(2)); } };
  fit(); area.addEventListener("load", fit, true); area.closest(".examen")?.addEventListener("animationend", fit, { once: true });
}

/** Rétrécit le texte d'une page jusqu'à ce que son dernier bouton soit entier. */
export function fitPage(page: HTMLElement): void { let k = 1; page.style.setProperty("--t", "1"); while (k > 0.76 && page.scrollHeight > page.clientHeight + 1) { k -= 0.03; page.style.setProperty("--t", k.toFixed(2)); } }

/** Rétrécit le texte d'un encadré tant qu'il ne tient pas dedans. À la taille minimale, `text` défile, et un fondu le montre. */
export function fitText(box: HTMLElement, text: HTMLElement): void {
  if (!phone) return;
  const spills = () => text.scrollHeight > text.clientHeight + 1;
  const fit = () => { if (!box.isConnected || !box.clientHeight) return; let k = 1; box.style.setProperty("--t", "1"); while (k > 0.88 && spills()) { k -= 0.04; box.style.setProperty("--t", k.toFixed(2)); } text.classList.toggle("defile", spills()); };
  fit(); new ResizeObserver(fit).observe(box.parentElement!); text.addEventListener("scroll", () => text.classList.toggle("defile", text.scrollTop + text.clientHeight < text.scrollHeight - 4));
}
