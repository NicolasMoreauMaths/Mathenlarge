// Agrandir une figure : bouton loupe, clic sur la figure, ou touche Ctrl. La figure s'ouvre en grand par-dessus le jeu.
import { icone } from "./icones.ts";
const FIGURE = ".qc-fig,img,svg:not(svg svg),table";
let ouverte = false, rendre: HTMLElement | null = null;
/** Les figures d'une fiche, sans compter deux fois celles qui en contiennent d'autres. */
const figures = (f: HTMLElement): HTMLElement[] => [...f.querySelectorAll<HTMLElement>(FIGURE)].filter((e) => !e.closest(".katex,.agrandir,.arrow-row,.comparer") && !e.parentElement!.closest(".qc-fig,table") && (e.offsetParent !== null || e instanceof SVGElement && e.getBoundingClientRect().width > 0) && (e.getBoundingClientRect().height > 40 || e.matches("img,:has(img)")));
/** Pose le bouton loupe à côté de la figure de cette fiche, s'il y en a une. */
export function loupes(fiche: HTMLElement): void {
  fiche.querySelectorAll(".agrandir").forEach((b) => b.remove()); const l = figures(fiche); l.forEach((e) => { e.style.cursor = "zoom-in"; }); if (!l.length) return; const e = l[0]!, b = document.createElement("button"); b.type = "button"; b.className = "agrandir"; b.setAttribute("aria-label", "Agrandir la figure (touche Ctrl)"); b.title = "Agrandir la figure"; b.innerHTML = `${icone("loupe")}<kbd>Ctrl</kbd>`;
  const p = e.matches(".qc-fig") ? e : e.parentElement!; if (e.matches(".qc-fig") || getComputedStyle(p).display !== "inline") p.classList.add("a-loupe"); p.append(b);
}
/** Met le bouton dans un coin où il ne cache ni un mot de l'énoncé, ni une lettre de la figure. */
export function placerLoupe(fiche: HTMLElement, serre = false): void {
  const b = fiche.querySelector<HTMLElement>(".agrandir"); if (!b) return; b.style.cssText = "display:none"; const deborde = fiche.scrollHeight > fiche.clientHeight + 3; b.style.cssText = ""; const boite = b.parentElement!; if (!serre) { boite.style.paddingRight = ""; boite.style.paddingBottom = ""; }
  const mots: DOMRect[] = [...fiche.querySelectorAll("svg text,td,th,.sb,.scratch-block")].map((e) => e.getBoundingClientRect()), w = document.createTreeWalker(fiche, NodeFilter.SHOW_TEXT), r = document.createRange();
  while (w.nextNode()) { const e = w.currentNode.parentElement!; if (!w.currentNode.textContent!.trim() || e.closest("svg,table,.agrandir,.scratch,.scratch-wrap,.katex-mathml,style")) continue; r.selectNodeContents(w.currentNode); mots.push(...r.getClientRects()); }
  // Une droite graduée : ses traits comptent aussi.
  for (const v of fiche.querySelectorAll<SVGSVGElement>("svg")) if (!v.closest(".agrandir,.katex") && v.getBoundingClientRect().height < 110) mots.push(...[...v.querySelectorAll("line:not(.grid-line)")].map((e) => { const r = e.getBoundingClientRect(); return new DOMRect(r.x - 2, r.y - 2, r.width + 4, r.height + 4); }).filter((r) => r.width < 8 || r.height < 8));
  // Une courbe ou une flèche : la loupe ne se pose pas dessus.
  for (const t of fiche.querySelectorAll<SVGPathElement>("svg:not(.agrandir svg) path.trait")) { const M = t.getScreenCTM(), T = t.getTotalLength(), n = Math.min(160, Math.ceil(T / 7)); if (M) for (let i = 0; i <= n; i++) { const P = t.getPointAtLength((T * i) / n).matrixTransform(M); mots.push(new DOMRect(P.x - 1, P.y - 1, 2, 2)); } }
  const F = fiche.getBoundingClientRect(), cache = (): number => { const B = b.getBoundingClientRect(), dehors = Math.max(0, B.right - F.right, F.left - B.left, deborde ? 0 : B.bottom - F.bottom, F.top - B.top); return dehors * 40 + mots.reduce((s, m) => s + Math.max(0, Math.min(B.right, m.right) + 2 - Math.max(B.left, m.left)) * Math.max(0, Math.min(B.bottom, m.bottom) + 2 - Math.max(B.top, m.top)), 0); };
  let mieux = cache(), style = ""; for (const s of ["top:4px;right:0", "top:auto;bottom:0;right:0", "right:auto;left:0;top:0", "right:auto;left:0;top:auto;bottom:0", "top:50%;right:0;translate:0 -50%", "right:auto;left:0;top:50%;translate:0 -50%"]) { if (mieux <= 1) break; b.style.cssText = s; const c = cache(); if (c < mieux - 1) { mieux = c; style = s; } }
  b.style.cssText = style; if (mieux > 1 && !serre && boite.matches(".qc-fig") && boite.querySelector(":scope>svg,:scope>table.val-table")) { boite.style.paddingRight = `${b.offsetWidth + 6}px`; placerLoupe(fiche, true); }
  // Un tableau au milieu de l'énoncé, sans coin libre : la loupe passe dessous si la fiche a la place ; sinon elle s'efface, et toucher le tableau l'agrandit.
  if (mieux > 30 && !serre && boite.querySelector(":scope>table.val-table")) { boite.style.paddingBottom = `${b.offsetHeight + 2}px`; placerLoupe(fiche, true); if (fiche.scrollHeight > fiche.clientHeight + 3) { boite.style.paddingBottom = ""; b.style.cssText = "display:none"; } }
}
export const loupeOuverte = (): boolean => ouverte;
export function agrandir(fiche: HTMLElement | null = document.querySelector<HTMLElement>("#q-suite:not([hidden]) .fiche:has(.agrandir)") ?? document.querySelector<HTMLElement>("#question:not([hidden])>.fiche:not([hidden])")): boolean {
  if (ouverte || !fiche?.offsetParent && fiche !== null || !fiche) return false; const l = figures(fiche); if (!l.length) return false; const z = document.querySelector<HTMLElement>("#loupe")!, c = z.querySelector<HTMLElement>(".fiche")!; c.innerHTML = ""; rendre = document.activeElement as HTMLElement | null;
  for (const e of l) { const k = e.cloneNode(true) as HTMLElement; k.querySelectorAll(".agrandir").forEach((b) => b.remove()); k.querySelectorAll<HTMLElement>("[style*=max-height]").forEach((x) => { x.style.maxHeight = ""; }); if (k.style) { k.style.maxHeight = ""; k.style.cursor = ""; } if (e.matches(".qc-fig")) c.append(k); else { const d = document.createElement("div"); d.className = "qc-fig"; d.append(k); c.append(d); } }
  z.hidden = false; ouverte = true; const L = innerWidth * .94 - 90, H = innerHeight * .92 - 90, n = l.length, seul = n === 1 && c.querySelectorAll("svg:not(svg svg),img").length === 1 && !c.querySelector("table") ? c.querySelector<SVGSVGElement | HTMLImageElement>("svg,img") : null;
  // Une image seule prend toute la place ; un tableau ou un programme est grossi d'un bloc.
  // Un titre d'axe qui dépasse du cadre est compris dans l'image agrandie.
  if (seul instanceof SVGSVGElement && seul.viewBox.baseVal.width) { const v = seul.viewBox.baseVal, b = seul.getBBox(), x = Math.min(v.x, b.x - 6), y = Math.min(v.y, b.y - 6), X = Math.max(v.x + v.width, b.x + b.width + 6), Y = Math.max(v.y + v.height, b.y + b.height + 6); if (X - x < v.width * 1.6 && Y - y < v.height * 1.6) seul.setAttribute("viewBox", `${x} ${y} ${X - x} ${Y - y}`); }
  const vb = seul instanceof SVGSVGElement ? seul.viewBox.baseVal : null, ratio = vb && vb.width ? vb.width / vb.height : seul instanceof HTMLImageElement && seul.naturalWidth ? seul.naturalWidth / seul.naturalHeight : 0, texte = seul ? c.scrollHeight - seul.getBoundingClientRect().height : 0;
  if (seul && ratio) { const h = Math.max(120, H - Math.max(0, texte - 40)), w = Math.min(L, h * ratio, 1500); seul.style.cssText += `;width:${w}px!important;height:${w / ratio}px!important;max-width:none!important;max-height:none!important`; }
  else { for (const x of c.children) if (!x.querySelector("table,svg,img")) (x as HTMLElement).style.width = `${Math.min(500, innerWidth * .86)}px`; c.style.zoom = "1"; let l = 0, h = 0; for (const x of c.children) { const r = x.getBoundingClientRect(); l += r.width + 26; h = Math.max(h, r.height); } for (const x of c.children) { (x as HTMLElement).style.maxWidth = "none"; (x as HTMLElement).style.zoom = String(Math.max(.9, Math.min(2.6, L / l, H / h))); } }
  z.querySelector<HTMLElement>("button")!.focus({ preventScroll: true }); return true;
}
export function fermerLoupe(): boolean { if (!ouverte) return false; ouverte = false; document.querySelector<HTMLElement>("#loupe")!.hidden = true; rendre?.focus?.({ preventScroll: true }); return true; }
export function brancherLoupe(): void {
  document.querySelector("#question")!.addEventListener("click", (e) => { const c = e.target as Element, f = c.closest<HTMLElement>(".fiche"); if (f && (c.closest(".agrandir") || (c.closest(FIGURE) && !c.closest(".katex") && f.querySelector(".agrandir")))) { e.stopPropagation(); agrandir(f); } });
  document.querySelector("#loupe")!.addEventListener("click", () => fermerLoupe());
  // Ctrl tout seul, appuyé puis relâché : les raccourcis comme Ctrl+C continuent de marcher.
  let seul = false; addEventListener("keydown", (e) => { seul = e.key === "Control" && !e.repeat && !e.altKey && !e.shiftKey || (e.key === "Control" && seul); }, true); addEventListener("pointerdown", () => { seul = false; }, true); addEventListener("wheel", () => { seul = false; }, { capture: true, passive: true });
  addEventListener("keyup", (e) => { if (e.key !== "Control" || !seul) return; seul = false; if (!fermerLoupe()) agrandir(); });
}
