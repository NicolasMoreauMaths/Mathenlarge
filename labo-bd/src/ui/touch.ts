// Le doigt sur une page que le jeu a couchée lui-même : le navigateur, lui, fait défiler et glisser selon le bord du téléphone, donc de travers.
// Ici, on fait défiler les zones et avancer les curseurs dans le sens de la page. Dans tous les autres cas, le navigateur s'en charge.
interface Pan { id: number; x: number; y: number; axis: 0 | 1 | null; boxes: [HTMLElement[], HTMLElement[]]; upright: boolean; box: HTMLElement | null; from: number; trail: { t: number; v: number }[] }
let pan: Pan | null = null, glide = 0, swallow = 0;

/** Quelqu'un d'autre prend le doigt (un bloc qu'on attrape) : la zone ne défile plus. */
export function stopPan(): void { pan = null; }

const reach = (e: HTMLElement, k: 0 | 1): number => (k ? e.scrollHeight - e.clientHeight : e.scrollWidth - e.clientWidth);
const at = (e: HTMLElement, k: 0 | 1): number => (k ? e.scrollTop : e.scrollLeft);
const put = (e: HTMLElement, k: 0 | 1, v: number): void => { if (k) e.scrollTop = v; else e.scrollLeft = v; };

/** Ce que la feuille de style prévoit pour le doigt sur chaque élément. Page couchée, elle interdit tout au navigateur : on relit donc les règles d'origine. */
let plans: { selector: string; action: string }[] | null = null;
function wish(e: Element): string {
  if (!plans) { plans = []; const read = (rules: CSSRuleList) => { for (const r of rules) { if (r instanceof CSSStyleRule) { if (r.style.touchAction && !r.selectorText.includes(".couche")) plans!.push({ selector: r.selectorText, action: r.style.touchAction }); } else if ("cssRules" in r) read(r.cssRules as CSSRuleList); } }; for (const s of document.styleSheets) try { read(s.cssRules); } catch { /* Feuille d'un autre site. */ } }
  return plans.findLast((q) => e.matches(q.selector))?.action ?? "auto";
}

/** Les zones qui défilent sous le doigt, de la plus proche à la plus large, dans la largeur puis dans la hauteur. */
function under(t: Element): Pick<Pan, "boxes" | "upright"> {
  const boxes: Pan["boxes"] = [[], []], free = [true, true]; let upright = false;
  for (let e: Element | null = t; e && e !== document.body; e = e.parentElement) {
    const s = getComputedStyle(e), a = wish(e); if (a === "none") break;
    if (a.includes("pan-") && !(a.includes("pan-x") && a.includes("pan-y"))) { free[a.includes("pan-y") ? 0 : 1] = false; upright = a.includes("pan-y"); }
    if (e instanceof HTMLElement) for (const k of [0, 1] as const) if (free[k] && /auto|scroll/.test(k ? s.overflowY : s.overflowX) && reach(e, k) > 1) boxes[k].push(e);
  }
  return { boxes, upright };
}

/** Un curseur (volume, temps, miroir) suit le doigt. */
function slide(bar: HTMLInputElement, e: PointerEvent): void {
  let last = bar.value; const go = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; const r = bar.getBoundingClientRect(), pad = r.height / 3, q = Math.min(1, Math.max(0, (m.clientX - r.left - pad) / (r.width - pad * 2))), lo = Number(bar.min || 0), hi = Number(bar.max || 100); bar.value = String(lo + q * (hi - lo)); if (bar.value !== last) { last = bar.value; bar.dispatchEvent(new Event("input", { bubbles: true })); } };
  const end = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; removeEventListener("pointermove", go); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); bar.dispatchEvent(new Event("change", { bubbles: true })); };
  addEventListener("pointermove", go); addEventListener("pointerup", end); addEventListener("pointercancel", end); go(e);
}

export function handleTurned(turned: () => boolean): void {
  const slider = (e: Event) => (e.target instanceof HTMLInputElement && e.target.type === "range" ? e.target : null);
  document.addEventListener("touchstart", (e) => { if (turned() && slider(e) && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  document.addEventListener("touchmove", (e) => { if (turned() && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  addEventListener("pointerdown", (e) => {
    swallow = 0; if (!turned() || e.pointerType === "mouse" || !e.isPrimary) return;
    if (glide) { cancelAnimationFrame(glide); glide = 0; swallow = performance.now() + 600; } const bar = slider(e); if (bar) { pan = null; if (!bar.disabled) slide(bar, e); return; }
    pan = e.target instanceof Element ? { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null, box: null, from: 0, trail: [], ...under(e.target) } : null;
  }, true);
  addEventListener("pointermove", (e) => {
    if (!pan || e.pointerId !== pan.id) return; const d = [e.clientX - pan.x, e.clientY - pan.y] as const;
    if (pan.axis === null) {
      if (Math.hypot(...d) < 8) return; const k = Math.abs(d[1]) > Math.abs(d[0]) * (pan.upright ? 1.3 : 1) ? 1 : 0, list = pan.boxes[k];
      pan.axis = k; pan.box = list.find((b) => (d[k] > 0 ? at(b, k) > 0 : at(b, k) < reach(b, k) - 1)) ?? null; if (!pan.box) { pan = null; return; } pan.x = e.clientX; pan.y = e.clientY; pan.from = at(pan.box, k); return;
    }
    const v = d[pan.axis]; put(pan.box!, pan.axis, pan.from - v); pan.trail.push({ t: performance.now(), v }); if (pan.trail.length > 6) pan.trail.shift();
  });
  const end = (e: PointerEvent) => {
    if (!pan || e.pointerId !== pan.id) return; const { box, axis, trail } = pan; pan = null; if (!box || axis === null) return; swallow = performance.now() + 400;
    // L'élan : la zone continue un peu, puis ralentit.
    const now = performance.now(), a = trail.find((q) => now - q.t < 110), b = trail.at(-1); if (e.type !== "pointerup" || !a || !b || b.t - a.t < 8) return; let v = -(b.v - a.v) / (b.t - a.t), t = now, x = at(box, axis);
    const step = (n: number) => { const dt = Math.min(40, n - t); t = n; x += v * dt; v *= Math.exp(-dt / 320); put(box, axis, x); if (Math.abs(v) < 0.02 || !box.isConnected || x < 0 || x > reach(box, axis)) { glide = 0; return; } glide = requestAnimationFrame(step); }; if (Math.abs(v) > 0.08) glide = requestAnimationFrame(step);
  };
  addEventListener("pointerup", end); addEventListener("pointercancel", end);
  // Un doigt qui fait défiler n'appuie pas sur le bouton qu'il traverse.
  addEventListener("click", (e) => { if (performance.now() < swallow && e.isTrusted) { swallow = 0; e.stopPropagation(); e.preventDefault(); } }, true);
}
