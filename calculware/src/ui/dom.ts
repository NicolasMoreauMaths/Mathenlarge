// Petites aides pour fabriquer la page, sans bibliothèque.

type Kid = Node | string | null | undefined | false;
type Props = { class?: string; html?: string; style?: string; onclick?: (e: MouseEvent) => void; [attr: string]: unknown };

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") el.className = v as string;
    else if (k === "html") el.innerHTML = v as string;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v as EventListener);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const kid of kids) if (kid) el.append(kid);
  return el;
}

export const escapeHtml = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/** Relance une animation CSS portée par une classe. */
export function replay(el: Element, cls: string): void {
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

/** Bouton qui répond dès qu'on le relâche. Juste après un geste rapide, un téléphone n'envoie pas de « click » pour l'appui suivant. */
export function press<T extends HTMLElement>(el: T, act: () => void): T {
  let finger: number | null = null, done = false;
  el.addEventListener("pointerdown", (e) => { finger = e.button ? null : e.pointerId; done = false; });
  el.addEventListener("pointercancel", () => { finger = null; });
  el.addEventListener("pointerup", (e) => {
    if (e.pointerId !== finger) return;
    finger = null;
    if (el.contains(document.elementFromPoint(e.clientX, e.clientY))) { done = true; act(); }
  });
  // Clavier et aides à la navigation : il n'y a que le « click ».
  el.addEventListener("click", (e) => { if (done && e.detail) { done = false; return; } act(); });
  return el;
}
