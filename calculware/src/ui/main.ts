import raw from "virtual:content";
import { validateContent } from "../content/validate.ts";
import { AudioEngine, followFocus } from "../engine/audio/audio-engine.ts";
import { ProfileStorage, browserStore } from "../engine/storage.ts";
import { App } from "./app.ts";
import { h } from "./dom.ts";
import { titleScreen } from "./screens/title.ts";
import { creditSite } from "./site.ts";

const { content } = validateContent(raw);
if (!content) throw new Error("contenu invalide");
const storage = new ProfileStorage(content, browserStore());
const { profile, status } = storage.load();
const { music_volume, sfx_volume, muted } = profile.settings;
const audio = new AudioEngine(content.audio, { music_volume, sfx_volume, muted });
followFocus(audio);
const app = new App(content, storage, profile, audio);
if (status !== "loaded") storage.save(profile);
creditSite(content.achievements.filter((a) => profile.achievements.includes(a.id))); // les succès déjà gagnés comptent aussi
app.go(() => titleScreen(app), { wipe: false });
if (status === "replaced") app.dialog(h("p", { class: "pause-box" }, app.t("set.replaced")));

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
