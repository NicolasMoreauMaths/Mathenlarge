// Une bulle d'aide, posée dans l'écran en cours. Elle s'en va dès que le joueur a fait ce qu'elle dit.
import type { Place } from "../schemas/guide.ts";
import { game, reader, T } from "./app.ts";
import { fill, h, nb } from "./dom.ts";
import { isTouch } from "./device.ts";
import { icon } from "./icons.ts";
import { listenTo, speak } from "./voice.ts";

export function coach(place: Place): { el: HTMLElement; update: () => void } {
  const el = h("div", { class: "coach", role: "status", hidden: true });
  let shown = "", text = "";
  const update = () => {
    const s = game.guideStep(place), key = s ? s.id + isTouch() : "";
    if (key === shown) return;
    shown = key; el.hidden = !s;
    if (text && reader.reading === text) reader.stop();
    text = s ? (isTouch() && s.text_touch) || s.text : "";
    if (!s) { fill(el); return; }
    fill(el, icon("bulb"), h("p", {}, nb(text)), h("div", { class: "coach-foot" }, listenTo(text),
      h("button", { type: "button", onclick: () => { game.guideSeen(s.id); update(); } }, T("guide.ok")),
      h("button", { type: "button", onclick: () => { game.guideOff(); update(); } }, T("guide.off"))));
    speak(text);
  };
  return { el, update };
}
