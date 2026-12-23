import { audio, game, T, toast } from "./app.ts";
import { h } from "./dom.ts";
import { icon } from "./icons.ts";
import { listenOffice } from "./screens/office.ts";
import { applySettings, listen } from "./screens/play.ts";
import { applyVoice, watchVoice } from "./voice.ts";
import { showTitle } from "./screens/title.ts";
import { listenWalk } from "./world/walk.ts";

audio.setVolumes(game.settings);
game.on((e) => {
  if (e.type === "cue") audio.play(e.cue);
  if (e.type === "settings") { audio.setVolumes(e.settings); applySettings(); applyVoice(); }
  if (e.type === "rank") toast("won", h("span", { class: "medal" }, icon("star")), h("p", {}, h("small", {}, T("career.promoted")), h("b", {}, e.name)));
  if (e.type === "achievement") toast("won", h("span", { class: "medal" }, icon(e.achievement.icon)), h("p", {}, h("small", {}, T("achievements.unlocked")), h("b", {}, e.achievement.name)));
});
// Les navigateurs n'autorisent le son qu'après un premier geste
for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, () => audio.start(), { capture: true });
audio.watch(window); watchVoice();
document.addEventListener("click", (e) => { if ((e.target as Element).closest("button, a")) game.cue("click"); });
listen(); listenOffice(); listenWalk(); applySettings(); showTitle();
