// La réserve : quand la mémoire ordinaire du navigateur (localStorage, partagée par tout le site) est pleine, la partie va dans une base à part, bien plus grande.
// Elle n'existe que dans ce cas : dès que la mémoire ordinaire accepte de nouveau, la partie y revient et la réserve est vidée.
import { SAVE_KEY } from "../engine/storage.ts";
import type { Store } from "../engine/storage.ts";

/** Le même nom est dans sauvegarde-code.js, qui l'efface quand il remplace ou efface la partie de l'appareil */
const NAME = "espresso-reserve", SHELF = "partie";
const wait = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

async function openBase(): Promise<IDBDatabase> {
  const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => { r.result.createObjectStore(SHELF); };
  const base = await wait(r); base.onversionchange = () => base.close(); return base;
}
export async function openStore(): Promise<Store> {
  let base: IDBDatabase | null = null, kept: string | null = null, broken = false;
  const read = async () => { base = await openBase(); const v: unknown = await wait(base.transaction(SHELF).objectStore(SHELF).get(SAVE_KEY)); if (typeof v === "string") kept = v; };
  // Une base bloquée ou interdite ne doit jamais empêcher le jeu de s'ouvrir
  await Promise.race([read().catch(() => { broken = true; }), new Promise((ok) => setTimeout(ok, 1500))]);
  const write = (v: string | null) => {
    if (!base || broken) return false;
    try { const t = base.transaction(SHELF, "readwrite"), s = t.objectStore(SHELF); if (v == null) s.delete(SAVE_KEY); else s.put(v, SAVE_KEY); t.onabort = () => { broken = true; }; return true; } catch { broken = true; return false; }
  };
  const forget = () => { if (kept != null && write(null)) kept = null; };
  return {
    getItem: (k) => kept ?? localStorage.getItem(k),
    setItem(k, v) { try { localStorage.setItem(k, v); } catch (e) { if (!write(v)) throw e; kept = v; return; } forget(); },
    removeItem(k) { localStorage.removeItem(k); forget(); },
  };
}
