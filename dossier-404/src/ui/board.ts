// Le tableau de liens : des cartes épinglées, des fils de couleur que l'on tend et que l'on étiquette.
import { boardNodes, editLink, moveCard } from "../engine/board.ts";
import type { LinkColor } from "../engine/board.ts";
import { content, game, inv, T } from "./app.ts";
import { fill, h, svg } from "./dom.ts";
import { isTouch } from "./device.ts";
import { icon } from "./icons.ts";
import { portrait } from "./portrait.ts";

const COLORS: LinkColor[] = ["red", "green", "yellow"];
let color: LinkColor = "red", fit = false;
const help = () => (isTouch() ? "board.help_touch" : "board.help");

export function board(): HTMLElement[] {
  const nodes = boardNodes(inv());
  if (!nodes.length) return [h("p", { class: "empty" }, T("board.empty"))];
  const { case: c } = inv(), name = (id: string) => c.suspects.find((s) => s.id === id)?.name ?? inv().statements.get(id)?.statement.text ?? [...c.clues, ...c.items].find((e) => e.id === id)!.name;
  const cork = h("div", { class: "cork" }), threads = svg(`<svg><g></g><path class="pulling" visibility="hidden"/></svg>`, "threads"), labels = h("div", { class: "labels" }), tip = h("p", { class: "board-tip", role: "status" }, T(help()));
  const cards = new Map<string, HTMLElement>();
  let top = 0, from: string | null = null, editing: string | null = null;

  /** Le fil pend un peu entre les deux punaises */
  const pinOf = (id: string) => { const el = cards.get(id)!; return { x: el.offsetLeft, y: el.offsetTop - el.offsetHeight / 2 + 8 }; };
  const sag = (a: { x: number; y: number }, b: { x: number; y: number }) => { const d = Math.hypot(a.x - b.x, a.y - b.y), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + d * 0.16 }; return { d: `M${a.x} ${a.y}Q${m.x} ${m.y} ${b.x} ${b.y}`, mid: { x: (a.x + b.x) / 4 + m.x / 2, y: (a.y + b.y) / 4 + m.y / 2 } }; };
  const draw = () => {
    const links = inv().state.board.links.filter((l) => cards.has(l.from) && cards.has(l.to));
    threads.querySelector("g")!.innerHTML = links.map((l) => { const p = sag(pinOf(l.from), pinOf(l.to)).d; return `<path d="${p}" class="shade"/><path d="${p}" class="${l.color}"/>`; }).join("");
    fill(labels, links.map((l) => {
      const { mid } = sag(pinOf(l.from), pinOf(l.to)), at = `left:${mid.x}px;top:${mid.y}px`, title = T("board.link", { from: name(l.from), to: name(l.to) });
      if (editing !== l.id) return h("button", { type: "button", class: "thread-label " + l.color, style: at, title, "aria-label": title, onclick: () => { editing = l.id; draw(); labels.querySelector("input")?.focus(); } }, l.label || "•");
      const done = () => { editing = null; game.commit(); draw(); };
      return h("div", { class: "thread-edit", style: at }, h("input", { type: "text", maxlength: content.rules.board.max_label_length, value: l.label, "aria-label": T("board.label"), placeholder: T("board.label"), oninput: (e: Event) => editLink(inv(), content.rules, l.id, { label: (e.target as HTMLInputElement).value }), onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(); } } }),
        h("div", {}, COLORS.map((k) => h("button", { type: "button", class: "dot " + k, "aria-label": T(`board.${k}`), title: T(`board.${k}`), "aria-pressed": String(l.color === k), onclick: () => { editLink(inv(), content.rules, l.id, { color: k }); game.commit(); draw(); } })), h("button", { type: "button", class: "round", "aria-label": T("board.delete"), title: T("board.delete"), onclick: () => { editing = null; game.unlink(l.id); draw(); } }, icon("trash")), h("button", { type: "button", class: "round", "aria-label": T("common.close"), onclick: done }, icon("check"))));
    }));
  };
  const pull = (id: string | null) => { from = id; for (const [k, el] of cards) el.classList.toggle("pulled", k === id); fill(tip, T(id ? "board.second" : help())); };
  const tie = (a: string, b: string) => { pull(null); if (a === b) return; const l = game.link(a, b, color); if (l) { editing = l.id; draw(); labels.querySelector("input")?.focus(); } else fill(tip, T("board.refused")); };

  for (const n of nodes) {
    const s = n.kind === "suspect" ? c.suspects.find((x) => x.id === n.id)! : null, said = n.kind === "statement" ? inv().statements.get(n.id)! : null, e = !s && !said ? [...c.clues, ...c.items].find((x) => x.id === n.id)! : null;
    const pin = h("button", { type: "button", class: "pin", "aria-label": T("board.pin", { name: name(n.id) }) });
    const el = h("div", { class: "pinned " + n.kind, tabindex: "0", role: "group", "aria-label": name(n.id), "data-node": n.id, style: `left:${n.x * 100}%;top:${n.y * 100}%` }, pin, s && [portrait(s), h("b", {}, s.name)], said && [h("b", {}, T("board.says", { name: said.suspect.name })), h("q", {}, said.statement.text)], e && [icon(e.icon), h("b", {}, e.name)]);
    cards.set(n.id, el); cork.append(el);
    let dragged = false; // un fil lâché sur sa propre carte n'est pas un clic
    const place = (x: number, y: number) => { moveCard(inv(), n.id, x, y); const p = inv().state.board.positions[n.id]!; el.style.left = p.x * 100 + "%"; el.style.top = p.y * 100 + "%"; draw(); };
    el.addEventListener("keydown", (k) => {
      const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] }[k.key];
      if (!d || k.target !== el) return;
      k.preventDefault(); const p = boardNodes(inv()).find((q) => q.id === n.id)!; place(p.x + d[0]!, p.y + d[1]!); game.commit();
    });
    // Tirer depuis la punaise tend un fil ; tirer la carte la déplace
    el.addEventListener("pointerdown", (d) => {
      if (d.button) return;
      const wire = d.target === pin, box = cork.getBoundingClientRect(), start = { x: d.clientX, y: d.clientY }, rest = { x: el.offsetLeft / cork.offsetWidth, y: el.offsetTop / cork.offsetHeight }, line = threads.querySelector(".pulling")!;
      let moved = false; dragged = false;
      const move = (m: PointerEvent) => {
        if (!moved && Math.hypot(m.clientX - start.x, m.clientY - start.y) < 5) return;
        if (!moved) { moved = dragged = true; el.classList.add("held"); if (!wire) el.style.zIndex = String(++top); }
        if (wire) { line.setAttribute("visibility", "visible"); line.setAttribute("class", "pulling " + color); line.setAttribute("d", sag(pinOf(n.id), { x: (m.clientX - box.left) * cork.offsetWidth / box.width, y: (m.clientY - box.top) * cork.offsetHeight / box.height }).d); }
        else place(rest.x + (m.clientX - start.x) / box.width, rest.y + (m.clientY - start.y) / box.height);
      };
      const up = (u: PointerEvent) => {
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        el.classList.remove("held"); line.setAttribute("visibility", "hidden");
        if (!moved) return;
        if (!wire) { game.commit(); return; }
        const to = document.elementsFromPoint(u.clientX, u.clientY).map((x) => x.closest<HTMLElement>("[data-node]")).find((x) => x && x !== el);
        if (to) tie(n.id, to.dataset.node!);
      };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
    el.addEventListener("click", (k) => { if (from) tie(from, n.id); else if (k.target === pin && !dragged) pull(n.id); });
  }
  cork.prepend(threads); cork.append(labels);
  const legend = h("fieldset", { class: "legend" }, h("legend", {}, T("board.color")), COLORS.map((k) => h("label", {}, h("input", { type: "radio", name: "thread", checked: k === color, onchange: () => { color = k; } }), h("i", { class: "dot " + k }), T(`board.${k}`))));
  // Tout le tableau d'un coup d'œil, ou de près : utile dès que le liège dépasse de l'écran
  const scroll = h("div", { class: "cork-scroll" }, cork), scale = h("button", { type: "button", class: "btn small ghostly fit", onclick: () => { fit = !fit; view(); } });
  const view = () => { const k = Math.min(1, (scroll.clientWidth - 16) / cork.offsetWidth, (scroll.clientHeight - 16) / cork.offsetHeight); scale.hidden = k > 0.97; cork.style.transform = fit && k > 0 ? `scale(${k})` : ""; fill(scale, icon("zoom"), T(fit ? "board.close_up" : "board.fit")); };
  new ResizeObserver(() => { draw(); view(); }).observe(cork); new ResizeObserver(view).observe(scroll);
  return [h("div", { class: "board-top" }, tip, legend, scale), scroll];
}
