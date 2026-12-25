// Page ouverte par render.ts : expose les fabriques d'images.
import * as THREE from "three";
import { inked, trim, type Look } from "./ink.ts";
import { figure, type Dye } from "./cast.ts";
import { renderPlace } from "./places.ts";
import * as props from "./props.ts";
import { box, kitIndex, load } from "./kit.ts";

kitIndex.packs = (window as any).PACKS;
let format: [string, number] = ["image/png", 1];
export const png = (c: HTMLCanvasElement) => c.toDataURL(...format);
export function stageLights(scene: THREE.Scene, dir: [number, number, number] = [-3, 5, 6], power = 2.6, sky = 0.9, reach = 4) {
  const key = new THREE.DirectionalLight("white", power); key.position.set(...dir).multiplyScalar(3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: 60 });
  scene.add(key, new THREE.HemisphereLight("white", "white", sky));
}
const LOOK: Look = { shade: "#a79bc8", deep: "#4b3f78", dots: 5, line: 2.2 };
export const CAST_LOOK: Look = { shade: "#b3a1cf", deep: "#5a4a8c", lit: "#fffaf0", dots: 4.2, line: 2.6, saturation: 1.12, steps: [0.2, 0.62] };
async function portrait(who: string, costume: string, pose: string, ppm: number, dye?: Dye) {
  const f = await figure(who, costume, pose, dye), scene = new THREE.Scene(); scene.add(f.group); stageLights(scene, [-3.2, 5, 5], 2.3, 0.75, 2.2);
  const W = 3, H = 3.3, dist = 9, cam = new THREE.PerspectiveCamera(2 * THREE.MathUtils.radToDeg(Math.atan(H / 2 / dist)), W / H, 0.1, 40); cam.position.set(0, 1.45, dist); cam.lookAt(0, 1.45, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const c = inked(scene, cam, W * ppm, H * ppm, { ...CAST_LOOK, line: Math.max(1.3, CAST_LOOK.line! * ppm / 330), dots: Math.max(2.6, CAST_LOOK.dots! * ppm / 330) }), t = trim(c), at = (v: THREE.Vector3) => { const q = v.clone().project(cam); return [Math.round(((q.x + 1) / 2) * c.width - t.x), Math.round(((1 - q.y) / 2) * c.height - t.y)] as [number, number]; };
  return { canvas: t.canvas, foot: at(new THREE.Vector3(0, 0, 0)), mouth: at(f.mouth) };
}
/** Titre du jeu : lettres de Bangers épaissies, extrudées et tramées. */
function logo(): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = 1500; c.height = 900; const g = c.getContext("2d")!; g.textAlign = "center"; g.lineJoin = "round";
  const burst = new Path2D(); for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2, r = i % 2 ? 0.8 + 0.05 * Math.sin(i * 3) : 0.97 + 0.03 * Math.sin(i * 5); burst[i ? "lineTo" : "moveTo"](750 + Math.cos(a) * 735 * r, 440 + Math.sin(a) * 425 * r); } burst.closePath();
  g.save(); g.translate(14, 18); g.fillStyle = "#17121f"; g.fill(burst); g.restore(); g.fillStyle = "#E5337A"; g.fill(burst); g.save(); g.clip(burst); g.fillStyle = "#FF6BA3"; for (let y = 0; y < 60; y++) for (let x = 0; x < 100; x++) { const px = (x + (y % 2) / 2) * 16, py = y * 15, r = Math.max(0, 7.5 * (1 - Math.hypot(px - 750, (py - 440) * 1.5) / 720)); g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); } g.restore(); g.strokeStyle = "#17121f"; g.lineWidth = 16; g.stroke(burst);
  const line = (t: string, size: number, y: number, top: string, low: string, tilt: number) => { g.save(); g.translate(750, y); g.rotate(tilt); g.font = `${size}px Bangers`; g.fillStyle = g.strokeStyle = "#17121f"; g.lineWidth = size * 0.14; for (let d = 0; d <= 20; d += 2) { g.save(); g.translate(d * 0.7, d); g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore(); } g.lineWidth = size * 0.075; g.strokeStyle = "#fff"; g.strokeText(t, 0, 0); const q = g.createLinearGradient(0, -size * 0.75, 0, 0); q.addColorStop(0.35, top); q.addColorStop(0.75, low); g.fillStyle = q; g.fillText(t, 0, 0); g.lineWidth = size * 0.02; g.strokeStyle = "#17121f"; g.strokeText(t, 0, 0); g.restore(); };
  line("LABO BD", 380, 470, "#FFE14D", "#FF9F1C", -0.05); line("CODE-HÉROS", 215, 700, "#FFFFFF", "#7FE3FF", -0.05); return c;
}
async function appIcon(size: number, bleed: boolean): Promise<HTMLCanvasElement> {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d")!, k = size / 512, r = await portrait("croquis", "allumé", "victoire", 330);
  g.scale(k, k); g.beginPath(); g.roundRect(bleed ? 0 : 12, bleed ? 0 : 12, bleed ? 512 : 488, bleed ? 512 : 488, bleed ? 0 : 104); g.fillStyle = "#E5337A"; g.fill(); g.save(); g.clip(); g.translate(256, 300); g.fillStyle = "#FFC928"; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -520); g.lineTo(90, -520); g.fill(); } g.restore(); g.save(); g.clip(); const z = (bleed ? 330 : 400) / r.canvas.height; g.drawImage(r.canvas, 256 - (r.canvas.width * z) / 2, bleed ? 96 : 70, r.canvas.width * z, r.canvas.height * z); g.restore(); if (!bleed) { g.lineWidth = 22; g.strokeStyle = "#17121f"; g.stroke(); } return c;
}
Object.assign(window, {
  setFormat(type: string, quality: number) { format = [type, quality]; },
  logo: async () => { const t = trim(logo()); return { url: png(t.canvas), size: [t.canvas.width, t.canvas.height] }; },
  appIcon: async (size: number, bleed: boolean) => (await appIcon(size, bleed)).toDataURL("image/png"),
  async contact(names: string[], clip = "Idle", at = 0.2, size = 300, turn = 25) {
    const cols = 8, sheet = document.createElement("canvas"); sheet.width = cols * size; sheet.height = Math.ceil(names.length / cols) * (size + 18); const g = sheet.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, sheet.width, sheet.height); g.fillStyle = "#000"; g.font = "14px sans-serif";
    for (const [i, n] of names.entries()) {
      try {
        const m = await load(n), scene = new THREE.Scene(); scene.add(m.root); stageLights(scene);
        const c = m.clips.find((x) => x.name.split("|").pop()!.toLowerCase() === clip.toLowerCase()); if (c) { const mix = new THREE.AnimationMixer(m.root); mix.clipAction(c).play(); mix.setTime(at * c.duration); }
        const b = box(m.root), s = b.getSize(new THREE.Vector3()), mid = b.getCenter(new THREE.Vector3()), k = 2 / Math.max(s.x, s.y, s.z);
        const holder = new THREE.Group(); holder.scale.setScalar(k); holder.position.copy(mid).multiplyScalar(-k); holder.add(m.root); const spin = new THREE.Group(); spin.rotation.y = THREE.MathUtils.degToRad(turn); spin.add(holder); scene.add(spin);
        const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50); cam.position.set(0, 0.4, 6); cam.lookAt(0, 0, 0);
        g.drawImage(inked(scene, cam, size, size, LOOK), (i % cols) * size, Math.floor(i / cols) * (size + 18));
      } catch (e) { console.error(n, (e as Error).message); }
      g.fillText(n.split("/").pop()!, (i % cols) * size + 4, Math.floor(i / cols) * (size + 18) + size + 12);
    }
    return png(sheet);
  },
  async clips(n: string) { const m = await load(n), names: string[] = []; m.root.traverse((o) => { if ((o as any).isBone) names.push(o.name); }); const mats = new Set<string>(); m.root.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) for (const k of [x.material].flat() as any[]) mats.add(`${k.name} #${k.color?.getHexString()} ${k.map ? "map" : ""}`); }); return { clips: m.clips.map((c) => `${c.name} ${c.duration.toFixed(2)}`), bones: names, mats: [...mats], size: box(m.root).getSize(new THREE.Vector3()).toArray() }; },
  async skeleton(n: string) {
    const m = await load(n), r = m.root, b = box(r), k = 1.75 / (b.max.y - b.min.y), out: string[] = []; r.updateMatrixWorld(true);
    const f = (v: THREE.Vector3) => [v.x, v.y - b.min.y, v.z].map((x) => (x * k).toFixed(2)).join(" ");
    r.traverse((o) => { if ((o as any).isBone && !/_end|Ring|Middle|Index|Palm/.test(o.name)) out.push(`${o.name}<${o.parent!.name} : ${f(o.getWorldPosition(new THREE.Vector3()))}`); });
    r.traverse((o) => { const x = o as THREE.SkinnedMesh; if (!x.isMesh) return; const mats = [x.material].flat() as THREE.Material[], g = x.geometry, p = g.attributes.position!, v = new THREE.Vector3();
      for (const gr of g.groups.length ? g.groups : [{ start: 0, count: p.count, materialIndex: 0 }]) { const q = new THREE.Box3(); for (let i = gr.start; i < gr.start + gr.count; i++) { const id = g.index ? g.index.getX(i) : i; x.getVertexPosition(id, v); x.localToWorld(v); q.expandByPoint(v); } out.push(`${x.name} ${mats[gr.materialIndex ?? 0]!.name} : ${f(q.min)} → ${f(q.max)}`); } });
    return out.join("\n");
  },
  /** Un personnage posé, vu de face, à `ppm` pixels par mètre. */
  async cast(who: string, costume: string, pose: string, ppm: number, dye?: Dye) { const r = await portrait(who, costume, pose, ppm, dye); return { url: png(r.canvas), foot: r.foot, mouth: r.mouth }; },
  async castSheet(list: [string, string, string, Dye?][], ppm: number, cols: number, W: number, H: number) {
    const c = document.createElement("canvas"); c.width = cols * W; c.height = Math.ceil(list.length / cols) * H; const g = c.getContext("2d")!; g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000"; g.font = "13px sans-serif";
    for (const [i, [w, k, p, d]] of list.entries()) { const x = (i % cols) * W, y = Math.floor(i / cols) * H; try { const r = await portrait(w, k, p, ppm, d); g.drawImage(r.canvas, x + W / 2 - r.foot[0], y + H - 22 - r.foot[1]); } catch (e) { console.error(w, k, p, (e as Error).stack!.slice(0, 300)); } g.fillText(`${w} · ${k} · ${p}`, x + 4, y + H - 5); }
    return png(c);
  },
  async place(id: string, w: number, h: number) { return png(await renderPlace(id, w, h)); },
  /** Un objet dessiné par props.ts : image, puis cadre par rapport à son centre. */
  async prop(kind: keyof typeof props, ...args: unknown[]) { const r = await (props[kind] as (...a: unknown[]) => Promise<props.Shot>)(...args); return { url: png(r.canvas), box: [r.ox, r.oy, r.w, r.h].map((x) => Math.round(x * 1000) / 1000) }; },
  async propSheet(list: unknown[][], cols: number, size: number) {
    const c = document.createElement("canvas"); c.width = cols * size; c.height = Math.ceil(list.length / cols) * size; const g = c.getContext("2d")!; g.fillStyle = "#b9b3d0"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000"; g.font = "12px sans-serif";
    for (const [i, [kind, ...args]] of list.entries()) { const x = (i % cols) * size, y = Math.floor(i / cols) * size; try { const r = await (props[kind as keyof typeof props] as (...a: unknown[]) => Promise<props.Shot>)(...args), k = Math.min(1, (size - 24) / r.canvas.width, (size - 34) / r.canvas.height); g.drawImage(r.canvas, x + (size - r.canvas.width * k) / 2, y + (size - 20 - r.canvas.height * k) / 2, r.canvas.width * k, r.canvas.height * k); } catch (e) { console.error(String(args[0]), (e as Error).stack!.slice(0, 300)); } g.fillText(`${args.join(" ").slice(0, 46)}`, x + 3, y + size - 5); }
    return png(c);
  },
  studioReady: true,
});
