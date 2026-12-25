// Le visage du joueur, dans son rond de couleur ; et le tampon du défi du jour.

import type { Stamp } from "../engine/stamps.ts";
import { stampArt } from "../engine/stamps.ts";
import type { Avatar } from "../schemas/avatars.ts";
import type { App } from "./app.ts";
import { icon } from "./art.ts";
import { h } from "./dom.ts";

/** Un avatar pas encore gagné se montre en ombre. */
export const avatarPic = (app: App, a: Avatar, owned = true): HTMLElement =>
  h("span", { class: `avatar ${owned ? "" : "shadow"}`, "aria-hidden": "true", style: `--bg:${a.color}` }, a.picture.type === "drawing" ? icon(a.picture.art) : app.bust(a.picture.character_id, "joie").el);

export const myAvatar = (app: App): Avatar => app.content.avatars.find((a) => a.id === app.profile.avatar) ?? app.content.avatars[0]!;

/** L'empreinte du jour : son dessin change chaque jour, son encre suit la réussite. */
export const stampMark = (app: App, day: string, grade: Stamp, label = true): HTMLElement => {
  const tilt = (Number(day.slice(8)) * 7) % 25 - 12;
  return h("span", { class: "seal", "data-grade": grade.id, "aria-hidden": "true", style: `--ink-of:${app.content.scenes.stamps.inks[grade.id]};--tilt:${tilt}deg` }, icon(stampArt(app.content, day)), label ? h("b", {}, grade.label) : null);
};
