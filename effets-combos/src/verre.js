// La déformation de l'image : ondes de choc, air chaud qui tremble, cube qui se brise en éclats de verre.
import { defaultFilterVert, Filter, GlProgram, UniformGroup } from "pixi.js";

const fragment = `
in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uInputSize;
uniform vec4 uInputClamp;
uniform vec4 uOndes[4];
uniform vec2 uCentre;
uniform float uRayon;
uniform float uTemps;
uniform float uChaleur;
uniform float uBrise;
uniform float uGraine;

vec2 alea(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p + uGraine) * 43758.5453); }
vec4 lire(vec2 px) { return texture(uTexture, clamp(px * uInputSize.zw, uInputClamp.xy, uInputClamp.zw)); }

void main() {
  vec2 p = vTextureCoord * uInputSize.xy, d = vec2(0.0);
  float iris = 0.0, eclat = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 o = uOndes[i];
    if (o.w == 0.0) continue;
    vec2 v = p - o.xy;
    float l = length(v), x = (l - o.z) / (uRayon * 0.26), f = exp(-x * x) * o.w;
    d -= v / max(l, 1.0) * f * x * 1.6;
    d -= v / max(l, 1.0) * f * 0.5;
    iris += f * 0.16;
  }
  if (uChaleur > 0.0) {
    float haut = smoothstep(uRayon * 0.9, -uRayon * 1.3, p.y - uCentre.y);
    d.x += (sin(p.y * 0.055 + uTemps * 9.0) + sin(p.y * 0.021 - uTemps * 5.0 + p.x * 0.02)) * uChaleur * haut;
  }
  if (uBrise > 0.0) {
    vec2 v = p - uCentre;
    float l = length(v) / uRayon;
    vec2 q = vec2((atan(v.y, v.x) / 6.28318 + 0.5) * 9.0, log(l * 3.2 + 1.0) * 2.1);
    vec2 c = floor(q), meilleure = vec2(0.0);
    float a = 9.0, b = 9.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 n = c + vec2(float(x), float(y)), id = vec2(mod(n.x, 9.0), n.y), w = n + 0.04 + 0.92 * alea(id) - q;
      float e = dot(w, w);
      if (e < a) { b = a; a = e; meilleure = id; } else if (e < b) b = e;
    }
    float bord = sqrt(b) - sqrt(a), loin = smoothstep(2.3, 1.2, l);
    vec2 h = alea(meilleure + 3.7) - 0.5;
    d += (h * 0.2 + normalize(v + 0.01) * -0.05) * uRayon * uBrise * loin;
    eclat = smoothstep(0.052 / (0.6 + l), 0.0, bord) * loin * min(1.0, uBrise * 1.6);
    iris += 1.6 * uBrise * loin;
  }
  vec4 m = lire(p + d);
  if (iris > 0.05) {
    vec2 s = normalize(d + 0.001) * min(iris, 5.0);
    vec4 r = lire(p + d + s), g = lire(p + d - s);
    m = vec4(r.r, m.g, g.b, max(m.a, max(r.a, g.a)));
  }
  finalColor = m + vec4(0.8, 0.9, 1.0, 0.85) * eclat;
}`;

export class Verre {
  constructor(resolution) {
    this.u = new UniformGroup({
      uOndes: { value: new Float32Array(16), type: "vec4<f32>", size: 4 }, uCentre: { value: new Float32Array(2), type: "vec2<f32>" },
      uRayon: { value: 200, type: "f32" }, uTemps: { value: 0, type: "f32" }, uChaleur: { value: 0, type: "f32" }, uBrise: { value: 0, type: "f32" }, uGraine: { value: 0, type: "f32" },
    });
    this.filtre = new Filter({ glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment, name: "verre", preferredFragmentPrecision: "highp" }), resources: { verre: this.u }, resolution, padding: 0 });
    this.ondes = []; this.brise = 0; this.chaleur = 0;
  }
  onde(x, y, force, portee, duree) { if (this.ondes.length > 3) this.ondes.shift(); this.ondes.push({ x, y, force, portee, duree, age: 0 }); }
  briser() { this.brise = 0.001; this.u.uniforms.uGraine = Math.random() * 10; }
  /** cx, cy : le centre du cube dans la toile ; vrai s'il y a quelque chose à déformer */
  avancer(dt, cx, cy, rayon, chaleur) {
    const u = this.u.uniforms;
    this.chaleur += (chaleur - this.chaleur) * Math.min(1, dt * 3);
    u.uCentre[0] = cx; u.uCentre[1] = cy; u.uRayon = rayon; u.uTemps = (u.uTemps + dt) % 1000; u.uChaleur = this.chaleur < 0.05 ? 0 : this.chaleur;
    u.uOndes.fill(0);
    this.ondes = this.ondes.filter((o) => (o.age += dt / o.duree) < 1);
    this.ondes.forEach((o, i) => { const k = 1 - (1 - o.age) ** 2; u.uOndes.set([o.x, o.y, o.portee * k, o.force * (1 - o.age)], i * 4); });
    if (this.brise) { this.brise += dt / 0.62; if (this.brise >= 1) this.brise = 0; }
    // les éclats s'écartent d'un coup, tiennent un instant, puis se recollent
    const b = this.brise; u.uBrise = !b ? 0 : b < 0.1 ? b * 10 : b < 0.5 ? 1 : ((1 - b) * 2) ** 2;
    this.u.update();
    return this.ondes.length > 0 || b > 0 || u.uChaleur > 0;
  }
}
