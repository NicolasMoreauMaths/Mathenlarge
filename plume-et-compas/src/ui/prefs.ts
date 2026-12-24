// Réglages du joueur : la liste, les libellés et les valeurs par défaut
// viennent d'interface.json ; ici on lit, on enregistre (sur l'appareil) et
// on applique.

import type { Setting, SettingId } from "../schemas/interface.ts";
import { app } from "./app.ts";
import { motion } from "./dom.ts";
import { store } from "./store.ts";

let values = store.settings();

export function settingDef(id: SettingId): Setting | undefined {
  for (const g of app.content.ui.settings.groups) for (const it of g.items) if (it.id === id) return it;
  return undefined;
}

export function pref(id: SettingId): boolean | number | string {
  const def = settingDef(id);
  const v = values[id];
  if (def?.type === "toggle") return typeof v === "boolean" ? v : def.default;
  if (def?.type === "range") return typeof v === "number" ? Math.min(def.max, Math.max(def.min, v)) : def.default;
  if (def?.type === "choice") return def.options.some((o) => o.id === v) ? v! : def.default;
  return false;
}
export const on = (id: SettingId): boolean => pref(id) === true;
/** Valeur d'une réglette ramenée entre 0 et 1. */
export function fraction(id: SettingId): number {
  const def = settingDef(id);
  return def?.type === "range" ? (Number(pref(id)) - def.min) / (def.max - def.min) : 0;
}

const listeners: (() => void)[] = [];
export function onPrefsChange(cb: () => void): void { listeners.push(cb); }

export function applyPrefs(): void {
  motion.reduced = on("reduce_motion");
  document.documentElement.classList.toggle("calm", motion.reduced);
  for (const cb of listeners) cb();
}

export function setPref(id: SettingId, value: boolean | number | string): void {
  values = { ...values, [id]: value };
  store.saveSettings(values);
  applyPrefs();
}
