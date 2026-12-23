// PC ou téléphone : la mise en page dépend de la taille de l'écran, les commandes dépendent de ce que l'on utilise vraiment.
const small = matchMedia("(max-width: 820px), (max-height: 480px)"); // la même limite que dans styles/phone.css
export const isPhone = () => small.matches;
const root = document.documentElement;
export const isTouch = () => root.dataset.touch === "true";
const set = (v: boolean) => { root.dataset.touch = String(v); };
set(matchMedia("(hover: none) and (pointer: coarse)").matches);
window.addEventListener("pointerdown", (e) => set(e.pointerType !== "mouse"), { capture: true });
window.addEventListener("keydown", (e) => { if (/^(Key|Arrow|Digit)/.test(e.code) && !(e.target as Element).closest?.("input, textarea")) set(false); }, { capture: true });
export function buzz(ms = 12): void { if (isTouch()) navigator.vibrate?.(ms); }

/**
 * Le doigt sur le plan : toucher désigne un endroit, glisser fait marcher comme avec un joystick, pincer change le zoom.
 */
export function touchStage(stage: HTMLElement, stick: HTMLElement, on: { tap: (x: number, y: number) => void; steer: (x: number, y: number) => void; pinch: (ratio: number) => void }): void {
  const REACH = 52, fingers = new Map<number, { x: number; y: number }>();
  let start: { id: number; x: number; y: number } | null = null, moving = false, gap = 0;
  const local = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a!.x - b!.x, a!.y - b!.y); };
  const rest = () => { moving = false; stick.hidden = true; on.steer(0, 0); };
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    stage.setPointerCapture(e.pointerId); fingers.set(e.pointerId, local(e));
    if (fingers.size === 2) { rest(); start = null; gap = spread(); } else if (fingers.size === 1) start = { id: e.pointerId, ...local(e) };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, local(e));
    if (fingers.size === 2) { const d = spread(); on.pinch(d / gap); gap = d; return; }
    if (!start || start.id !== e.pointerId) return;
    const p = local(e), dx = p.x - start.x, dy = p.y - start.y, d = Math.hypot(dx, dy);
    if (!moving && d < 10) return;
    if (!moving) { moving = true; stick.hidden = false; }
    const k = Math.min(1, REACH / d);
    // Le socle suit le doigt quand il s'éloigne trop : on ne perd jamais la direction
    if (d > REACH * 1.5) { start.x = p.x - dx / d * REACH * 1.5; start.y = p.y - dy / d * REACH * 1.5; }
    stick.style.transform = `translate(${start.x}px, ${start.y}px)`; stick.style.setProperty("--dx", dx * k + "px"); stick.style.setProperty("--dy", dy * k + "px");
    const force = Math.min(1, Math.max(0.45, d / REACH)); on.steer(dx / d * force, dy / d * force);
  });
  const end = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId) || start?.id !== e.pointerId) return;
    if (!moving && e.type === "pointerup") on.tap(start.x, start.y);
    start = null; rest();
  };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
}
