// Le décor du guichet : le hall, les visiteurs et le bureau, dessinés par la
// carte graphique dans une seule toile. Le mouvement de caméra n'est pas un
// film : on replace en continu deux images voisines du trajet sur la table et
// le mur. Sans carte graphique, un simple fondu entre les deux vues.

/** Images du trajet : 0 au guichet, LAST au-dessus de la table. */
const LAST = 18;
/** Hauteur de la table et profondeur du mur, en mètres. */
export const TABLE = 0.79, WALL = 1.2, VISITOR = 1.75;
type Vec = [number, number, number];
type View = { W: number; H: number; F: number; a: number[]; b: number[] };
/** Les deux prises de vue : mêmes chiffres que pour le rendu des images. */
export const VIEWS: Record<"pc" | "tel", View> = {
  pc: { W: 2340, H: 900, F: 1307, a: [0, -1.35, 1.62, 11], b: [0, 0.2, 1.74, 90] },
  tel: { W: 1000, H: 2000, F: 1800, a: [-0.5, -1.5, 1.72, 20], b: [0, 0.2, 1.74, 90] },
};
/** Quelqu'un dans la file : `i` est l'image de sa marche. */
export type Walker = { id: string; x: number; y: number; i: number; walking: boolean; step: number; /** où il en est de sa danse, sinon null ; et de combien il s'abaisse en battant la mesure */ dance?: number | null; bob?: number };
/** La personne au guichet : colonne et rangée de son image, opacité, taille et décalage. */
export type Front = { id: string; col: number; row: number; op: number; sc: number; tx: number; ty: number; dance?: number | null };

type Source = HTMLCanvasElement | ImageBitmap | HTMLImageElement;
type Slot = { ready: Promise<void>; tex?: WebGLTexture; im?: Source; w: number; h: number };
type Program = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null };

const pose = (v: View, t: number) => {
  const p = v.a.map((x, i) => x + (v.b[i]! - x) * t);
  p[2]! += 0.1 * Math.sin(Math.PI * t);
  return p as [number, number, number, number];
};
/** droite, haut, devant */
const axes = (deg: number): [Vec, Vec, Vec] => { const a = (deg * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a); return [[1, 0, 0], [0, s, c], [0, c, -s]]; };

/** Une image prise du guichet (2340 × 900), posée sur un plan vertical à la profondeur `depth`. */
export function wallPlane(depth: number): number[][] {
  const v = VIEWS.pc, [x, y, z, p] = v.a as [number, number, number, number], [r, h, f] = axes(p);
  const D = [r.map((q) => q / v.F), h.map((q) => -q / v.F), [0, 1, 2].map((i) => f[i]! - (r[i]! * v.W) / 2 / v.F + (h[i]! * v.H) / 2 / v.F)];
  return D.map((d) => [x * d[1]! + d[0]! * (depth - y), y * d[1]! + d[1]! * (depth - y), z * d[1]! + d[2]! * (depth - y), d[1]!]);
}

/** L'heure : du matin (0) au soir (1), chaque plan prend sa lumière. */
const LIGHT: Record<string, [Vec, Vec, Vec]> = {
  sky: [[1, 1, 1], [1, 0.84, 0.62], [0.98, 0.6, 0.46]], hall: [[1, 1, 1], [1, 0.93, 0.8], [0.95, 0.75, 0.58]],
  people: [[1, 1, 1], [1, 0.96, 0.88], [0.97, 0.84, 0.72]], desk: [[1, 1, 1], [1, 0.97, 0.91], [0.95, 0.85, 0.74]],
};
function tint(what: string, hour: number): Vec {
  const l = LIGHT[what]!, h = hour * 2, i = Math.min(1, Math.floor(h)), f = h - i;
  return l[i]!.map((x, j) => x + (l[i + 1]![j]! - x) * f) as Vec;
}

const PLANE_V = "attribute vec2 a;uniform mat3 M;uniform vec4 R,U;uniform vec2 E;varying vec2 v;void main(){vec3 q=M*vec3(R.xy+a*R.zw,1.);v=U.xy+a*U.zw;gl_Position=vec4(2.*q.x/E.x-q.z,q.z-2.*q.y/E.y,0.,q.z);}";
const PLANE_F = "precision mediump float;varying vec2 v;uniform sampler2D T;uniform vec4 K;void main(){gl_FragColor=texture2D(T,v)*K;}";
const VIEW_V = "attribute vec2 a;varying vec2 v;uniform vec2 E;void main(){v=a*E;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}";
// Pour chaque pixel : quel point de la table (ou du mur) voit-on ? Puis on va lire ce point dans les deux images voisines.
const VIEW_F = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float m,g,F;uniform vec3 N;uniform vec2 O,W,Z;uniform vec3 C,h,f,Ca,ha,fa,Cb,hb,fb;
vec4 lit(sampler2D T,vec3 P,vec3 c,vec3 u,vec3 d){vec3 q=P-c;float z=max(dot(q,d),.001);return texture2D(T,vec2(.5+F*q.x/z/W.x,.5-F*dot(q,u)/z/W.y));}
void main(){vec2 s=(v-O)/g;vec3 d=vec3(s.x,0.,0.)-h*s.y+f;float a=d.z<-.0001?(Z.x-C.z)/d.z:1e4,b=d.y>.0001?(Z.y-C.y)/d.y:1e4;vec3 P=C+d*min(min(a,b),1e4);vec4 x=lit(A,P,Ca,ha,fa);x=m>0.?mix(x,lit(B,P,Cb,hb,fb),m):x;gl_FragColor=vec4(x.rgb*N,x.a);}`;

const frameName = (view: string, i: number) => `${view}-${String(i).padStart(2, "0")}`;
const smallScreen = "(prefers-reduced-motion: reduce)";

export class Decor {
  /** 0 au guichet, 1 penché sur la table */
  t = 0;
  hour = 0;
  dirty = true;
  queue: Walker[] = [];
  front: Front | null = null;
  view: View = VIEWS.pc;
  name: "pc" | "tel" = "pc";
  /** échelle de l'image à l'écran, et décalage pour garder le guichet visible */
  S = 1;
  shift = 0;
  /** sur un téléphone, le visiteur se tient plus à droite, au milieu de la vitre */
  get stand(): number { return this.name === "tel" ? 138 : 0; }
  w = 1;
  h = 1;
  canvas = document.createElement("canvas");
  mode: "gl" | "2d" = "2d";
  private slots = new Map<string, Slot>();
  /** les images fabriquées, gardées pour les redonner si la carte graphique lâche */
  private made = new Map<string, HTMLCanvasElement>();
  private gl: WebGLRenderingContext | null = null;
  private c2: CanvasRenderingContext2D | null = null;
  private plane!: Program;
  private room!: Program;
  private fine = 1;

  constructor() {
    this.canvas.className = "decor";
    // depuis un fichier ouvert sans serveur, la carte graphique n'a pas le droit de lire les images
    if (location.protocol !== "file:" && this.openGL()) {
      this.mode = "gl";
      const o = document.createElement("canvas"), x = o.getContext("2d")!;
      o.width = 64; o.height = 16;
      x.scale(1, 0.25);
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "#1d140caa"); g.addColorStop(0.7, "#1d140c00");
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      this.slots.set("shadow", { ready: Promise.resolve(), tex: this.texture(o), w: 64, h: 16 });
    } else this.open2D();
  }

  /** Un point du monde (x, y, z, w) → l'écran (x·w, y·w, w). */
  project(t: number): (X: number[]) => Vec {
    const { view, S, shift, w, h } = this, [x, y, z, p] = pose(view, t), [r, u, f] = axes(p), C = [x, y, z], g = S * view.F, mx = w / 2 + shift * (1 - t), my = h / 2;
    return (X) => {
      const q = [0, 1, 2].map((i) => X[i]! - C[i]! * X[3]!), d = (v: Vec) => v[0] * q[0]! + v[1] * q[1]! + v[2] * q[2]!;
      return [g * d(r) + mx * d(f), -g * d(u) + my * d(f), d(f)];
    };
  }
  /** Un point de la pièce à l'écran ; `w` : sa distance. */
  point(x: number, y: number, z: number, t: number): { x: number; y: number; w: number } { const [a, b, w] = this.project(t)([x, y, z, 1]); return { x: a / w, y: b / w, w }; }
  /** Où tombe à l'écran le point (u, v) de l'image du guichet, à une profondeur donnée. */
  onWall(depth: number, u: number, v: number, t: number): { x: number; y: number } {
    const c = wallPlane(depth).map(this.project(t)), q = [0, 1, 2].map((i) => c[0]![i]! * u + c[1]![i]! * v + c[2]![i]!);
    return { x: q[0]! / q[2]!, y: q[1]! / q[2]! };
  }

  // ── les images ──
  /** Charge une image une seule fois ; avec la carte graphique, elle y reste et la mémoire est rendue. */
  take(name: string): Promise<void> {
    const known = this.slots.get(name);
    if (known) return known.ready;
    const slot: Slot = { ready: Promise.resolve(), w: 0, h: 0 };
    this.slots.set(name, slot);
    slot.ready = loadImage(name).then((im) => { if (im && this.slots.get(name) === slot) this.fillSlot(slot, im); });
    return slot.ready;
  }
  drop(name: string): void {
    const s = this.slots.get(name);
    if (s?.tex) this.gl?.deleteTexture(s.tex);
    this.slots.delete(name);
  }
  /** Une image fabriquée par le jeu : le fleuve vu par les fenêtres du hall. */
  put(name: string, im: HTMLCanvasElement): void {
    this.made.set(name, im);
    this.drop(name);
    const slot: Slot = { ready: Promise.resolve(), w: 0, h: 0 };
    this.slots.set(name, slot);
    this.fillSlot(slot, im);
  }
  private fillSlot(slot: Slot, im: Source): void {
    slot.w = im.width; slot.h = im.height;
    if (this.gl) { slot.tex = this.texture(im); if ("close" in im) im.close(); } else slot.im = im;
    this.dirty = true;
  }
  private frames(view: string): string[] { return (this.mode === "gl" ? Array.from({ length: LAST + 1 }, (_, i) => i) : [0, LAST]).map((i) => frameName(view, i)); }
  /** Tout ce qu'il faut pour une vue ; l'autre vue rend sa mémoire. */
  async load(step: (part: number) => void = () => {}): Promise<void> {
    const view = this.name, list = ["hall", ...this.frames(view)];
    let n = 0;
    await Promise.all(list.map((q) => this.take(q).then(() => step(++n / list.length))));
    if (this.name === view) for (const q of this.frames(view === "pc" ? "tel" : "pc")) if (this.slots.has(q)) this.drop(q);
  }

  // ── la carte graphique ──
  private texture(im: Source): WebGLTexture {
    const gl = this.gl!, t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    return t;
  }
  private program(vertex: string, fragment: string): Program {
    const gl = this.gl!, p = gl.createProgram()!, known: Record<string, WebGLUniformLocation | null> = {};
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "programme");
    return { p, u: (name) => (name in known ? known[name]! : (known[name] = gl.getUniformLocation(p, name))) };
  }
  private openGL(): boolean {
    const forced = !!(window as { FORCE_GL?: boolean }).FORCE_GL;
    const gl = this.gl = this.canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !forced });
    if (!gl) return false;
    try { this.plane = this.program(PLANE_V, PLANE_F); this.room = this.program(VIEW_V, VIEW_F); } catch { this.gl = null; return false; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); void this.simple(); });
    return true;
  }
  private open2D(): void {
    this.mode = "2d";
    this.gl = null;
    const fresh = this.canvas.cloneNode() as HTMLCanvasElement;
    this.canvas.replaceWith(fresh);
    this.canvas = fresh;
    this.c2 = fresh.getContext("2d", { alpha: false });
    this.fine = Math.min(this.fine, 0.8);
  }
  /** On abandonne la carte graphique (absente, perdue ou trop lente). `onSimple` : tout est prêt pour le dessin simple. */
  onSimple: () => void = () => {};
  async simple(): Promise<void> {
    if (this.mode === "2d") return;
    const names = [...this.slots.keys()].filter((q) => !/-(0[1-9]|1[0-7])$/.test(q) && q !== "shadow" && !this.made.has(q));
    this.slots.clear();
    this.open2D();
    this.resize();
    for (const [name, im] of this.made) this.put(name, im);
    await Promise.all(names.map((q) => this.take(q)));
    this.onSimple();
    this.dirty = true;
  }
  resize(): void {
    const d = Math.min(window.devicePixelRatio || 1, 2), max = Math.min(1, Math.sqrt(2.6e6 / (this.w * this.h * d * d))) * this.fine;
    this.canvas.width = Math.round(this.w * d * max);
    this.canvas.height = Math.round(this.h * d * max);
    this.dirty = true;
  }

  // ── le dessin ──
  /** Ce qu'on voit derrière le guichet, du fond vers l'avant. */
  /** Une planche de danse : deux rangées de huit images, un peu plus large que la planche habituelle. */
  private step(name: string, turn: number | null | undefined): number[] | null {
    if (turn == null || !this.slots.get(name)?.w) return null;
    const i = Math.floor(turn * 16) % 16;
    return [(i % 8) / 8 + 0.0002, Math.floor(i / 8) / 2 + 0.0004, 1 / 8 - 0.0004, 1 / 2 - 0.0008];
  }
  private behind() {
    type Item = { name: string; light: string; depth: number; r: number[]; u: number[]; k?: number; o?: number };
    const l: Item[] = [
      { name: "river", light: "sky", depth: 7, r: [0, 0, 1263, 306], u: [0, 0, 1, 1] }, { name: "hall", light: "hall", depth: 7, r: [0, 0, 2340, 900], u: [0, 0, 1, 1] },
    ];
    for (const q of this.queue) {
      l.push({ name: "shadow", light: "people", depth: VISITOR, r: [q.x + 27, q.y + 317, 141, 31], u: [0, 0, 1, 1] });
      const moves = this.step(`danse-${q.id}-pied`, q.walking ? null : q.dance), low = q.walking ? 0 : (q.bob ?? 0);
      if (moves) { l.push({ name: `danse-${q.id}-pied`, light: "people", depth: VISITOR, r: [q.x - 17, q.y, 229, 345], u: moves, k: 0.93 }); continue; }
      const wide = (this.slots.get(`${q.id}-pied`)?.w ?? 0) / 170 || 10;
      l.push({ name: `${q.id}-pied`, light: "people", depth: VISITOR, r: [q.x, q.y + low, 195, 345 - low], u: [q.i / wide, 0, 1 / wide, 1], k: 0.93 });
    }
    const v = this.front;
    if (v && v.op > 0.004) {
      const moves = this.step(`danse-${v.id}`, v.dance), w = (moves ? 674 : 620) * v.sc, h = 700 * v.sc;
      l.push({ name: moves ? `danse-${v.id}` : v.id, light: "people", depth: VISITOR, r: [455 + this.stand + (620 - w) / 2 + v.tx * 620, -58 + (700 - h) / 2 + v.ty * 700, w, h], u: moves ?? [v.col / 8 + 0.0002, v.row / 3 + 0.0004, 1 / 8 - 0.0004, 1 / 3 - 0.0008], o: v.op });
    }
    return l;
  }
  private paintGL(t: number): void {
    const gl = this.gl!, { view, S, shift, w, h, name } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0.17, 0.1, 0.06, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);
    if (t < 0.62) {
      const { p, u } = this.plane, M: Record<number, number[]> = {};
      gl.useProgram(p);
      gl.uniform2f(u("E"), w, h);
      for (const q of this.behind()) {
        const tex = this.slots.get(q.name)?.tex;
        if (!tex) continue;
        gl.uniformMatrix3fv(u("M"), false, (M[q.depth] ??= wallPlane(q.depth).map(this.project(t)).flat()));
        gl.uniform4fv(u("R"), q.r);
        gl.uniform4fv(u("U"), q.u);
        const o = q.o ?? 1, k = (q.k ?? 1) * o, c = tint(q.light, this.hour);
        gl.uniform4f(u("K"), k * c[0], k * c[1], k * c[2], o);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    const s = Math.min(LAST, Math.max(0, t * LAST)), i = Math.min(LAST - 1, Math.floor(s)), A = this.slots.get(frameName(name, i))?.tex, B = this.slots.get(frameName(name, i + 1))?.tex;
    if (!A || !B) return;
    const { p, u } = this.room;
    const put = (x: number, c: string) => { const q = pose(view, x), [, H, f] = axes(q[3]); gl.uniform3f(u("C" + c), q[0], q[1], q[2]); gl.uniform3f(u("h" + c), ...H); gl.uniform3f(u("f" + c), ...f); };
    gl.useProgram(p);
    gl.uniform2f(u("E"), w, h);
    gl.uniform2f(u("O"), w / 2 + shift * (1 - t), h / 2);
    gl.uniform2f(u("W"), view.W, view.H);
    gl.uniform2f(u("Z"), TABLE, WALL);
    gl.uniform3f(u("N"), ...tint("desk", this.hour));
    gl.uniform1f(u("g"), S * view.F);
    gl.uniform1f(u("F"), view.F);
    gl.uniform1f(u("m"), s - i);
    put(t, ""); put(i / LAST, "a"); put((i + 1) / LAST, "b");
    gl.uniform1i(u("A"), 0);
    gl.uniform1i(u("B"), 1);
    gl.bindTexture(gl.TEXTURE_2D, A);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, B);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.activeTexture(gl.TEXTURE0);
  }
  /** Sans carte graphique : le guichet, la table, et un fondu entre les deux. */
  private paint2D(t: number): void {
    const c = this.c2!, { view, S, shift, w, h, name } = this, d = this.canvas.width / w;
    const frame = (i: number, o: number) => {
      const im = this.slots.get(frameName(name, i))?.im;
      if (!im) return;
      c.globalAlpha = o;
      c.setTransform(d, 0, 0, d, 0, 0);
      c.drawImage(im, w / 2 + (i ? 0 : shift) - (view.W * S) / 2, h / 2 - (view.H * S) / 2, view.W * S, view.H * S);
    };
    c.globalAlpha = 1;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#cfe3ea";
    c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    if (t < 1) {
      for (const q of this.behind()) {
        const s = this.slots.get(q.name), im = s?.im;
        if (!im) continue;
        const [x, y, rw, rh] = q.r as [number, number, number, number], A = this.onWall(q.depth, x, y, 0), B = this.onWall(q.depth, x + rw, y, 0), C = this.onWall(q.depth, x, y + rh, 0);
        c.globalAlpha = q.o ?? 1;
        c.setTransform((d * (B.x - A.x)) / rw, (d * (B.y - A.y)) / rw, (d * (C.x - A.x)) / rh, (d * (C.y - A.y)) / rh, d * A.x, d * A.y);
        c.drawImage(im, q.u[0]! * s!.w, q.u[1]! * s!.h, q.u[2]! * s!.w, q.u[3]! * s!.h, 0, 0, rw, rh);
      }
      frame(0, 1);
    }
    if (t > 0) frame(LAST, t);
    c.globalAlpha = 1;
    if (this.hour > 0.02) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "multiply";
      c.fillStyle = `rgb(${tint("desk", this.hour).map((x) => Math.round(x * 255)).join(" ")})`;
      c.fillRect(0, 0, this.canvas.width, this.canvas.height);
      c.globalCompositeOperation = "source-over";
    }
  }
  paint(): void {
    if (!this.dirty) return;
    this.dirty = false;
    if (this.mode === "gl") this.paintGL(this.t); else if (this.c2) this.paint2D(this.t);
  }
  /** Essai à blanc, caché par l'écran d'ouverture : si la machine peine, on baisse la finesse, puis on passe au dessin simple. */
  async rehearse(): Promise<void> {
    if (this.mode !== "gl" || window.matchMedia(smallScreen).matches) return;
    const gl = this.gl!, px = new Uint8Array(4), t = this.t;
    const lap = () => {
      const start = performance.now();
      for (let i = 0; i < 6; i++) { this.paintGL(0.08 + i * 0.16); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      return (performance.now() - start) / 6;
    };
    lap();
    let ms = lap();
    for (const f of [0.75, 0.55]) if (ms > 11) { this.fine = f; this.resize(); ms = lap(); }
    if (ms > 26 && !(window as { FORCE_GL?: boolean }).FORCE_GL) await this.simple();
    this.t = t;
    this.dirty = true;
  }
}

/** Une image du dossier images/, ou null si elle manque. */
export async function loadImage(name: string): Promise<ImageBitmap | HTMLImageElement | null> {
  const url = picture(name);
  try {
    if (location.protocol === "file:") throw new Error("pas de lecture directe");
    const r = await fetch(url);
    if (!r.ok) return null;
    return await createImageBitmap(await r.blob(), { premultiplyAlpha: "premultiply" });
  } catch {
    const im = new Image();
    im.src = url;
    await im.decode().catch(() => {});
    return im.width ? im : null;
  }
}
export const picture = (name: string): string => `images/${name}.webp`;
