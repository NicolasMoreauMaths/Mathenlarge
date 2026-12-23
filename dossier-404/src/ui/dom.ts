// Fabriquer des éléments de page.
type Child = Node | string | number | null | undefined | false | Child[];
type Props = Record<string, unknown>;

/** Typographie française : pas de retour à la ligne avant « : ? ! », ni entre un nombre et son unité */
export function nb(s: string): string {
  return s.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (?=\d{3}(?!\d)|(?:h|min|s|km|m|cm|mm|kg|g|L|cL|mL|kW|km\/h|parts?|photos?)(?![\p{L}])|[€%°×÷+−=])/gu, "$1\u00a0").replace(/(\d\u00a0h) (?=\d)/g, "$1\u00a0");
}
function add(el: Node, c: Child): void {
  if (Array.isArray(c)) for (const x of c) add(el, x);
  else if (c instanceof Node) el.appendChild(c);
  else if (c != null && c !== false) el.appendChild(document.createTextNode(typeof c === "string" ? nb(c) : String(c)));
}
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (typeof v === "function") el.addEventListener(k.slice(2), v as EventListener);
    else if (k === "value" && "value" in el) (el as HTMLInputElement).value = String(v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  add(el, children);
  return el;
}
export function fill(el: Element, ...children: Child[]): void { el.replaceChildren(); add(el, children); }
export const esc = (s: string) => nb(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Du dessin écrit par le jeu, jamais du texte du joueur : tout texte de données passe par esc() */
export function svg(markup: string, className = ""): HTMLElement { const el = h("span", { class: "svg " + className, "aria-hidden": "true" }); el.innerHTML = markup; return el; }
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/**
 * Glisser un élément jusqu'à une zone [data-drop] (souris, doigt ou stylet). Un simple clic reste un clic.
 */
export function draggable(el: HTMLElement, onDrop: (zone: HTMLElement) => void): void {
  el.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    const from = { x: e.clientX, y: e.clientY }, box = el.getBoundingClientRect();
    let ghost: HTMLElement | null = null, zone: HTMLElement | null = null;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      if (!ghost) {
        if (Math.hypot(m.clientX - from.x, m.clientY - from.y) < 7) return;
        ghost = el.cloneNode(true) as HTMLElement; ghost.classList.add("ghost"); ghost.removeAttribute("id");
        Object.assign(ghost.style, { width: box.width + "px", height: box.height + "px", left: box.left + "px", top: box.top + "px" });
        (el.closest("dialog") ?? document.body).append(ghost); el.classList.add("lifted");
      }
      ghost.style.transform = `translate(${m.clientX - from.x}px, ${m.clientY - from.y}px) rotate(2deg)`;
      const under = document.elementFromPoint(m.clientX, m.clientY)?.closest<HTMLElement>("[data-drop]") ?? null;
      if (under !== zone) { zone?.classList.remove("over"); under?.classList.add("over"); zone = under; }
    };
    const end = (u: PointerEvent) => {
      if (u.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end);
      if (!ghost) return;
      ghost.remove(); el.classList.remove("lifted"); zone?.classList.remove("over");
      // Le clic qui suit le glisser ne doit pas compter en plus
      const swallow = (c: Event) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener("click", swallow, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", swallow, true), 60);
      if (zone && u.type === "pointerup") onDrop(zone);
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
  });
  el.addEventListener("dragstart", (e) => e.preventDefault());
}
