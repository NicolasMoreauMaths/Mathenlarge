// Affichage du combat avec Phaser. Positions, durées, couleurs, images et sons : donnees.json.
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function creerScene(Phaser, D, parent, progression) {
  const S = D.scene, [vx, vy, vl, vh] = S.vue, K = S.echelle, T = S.durees;
  const X = (x) => (x - vx) * K, Y = (y) => (y - vy) * K;
  let sc, muet = false, enCours = null;

  const jouer = (config) => new Promise((ok) => sc.tweens.add({ ...config, onComplete: ok }));
  const attendre = (ms) => new Promise((ok) => sc.time.delayedCall(ms, ok));
  const bruit = (cle, volume = 1) => cle && sc.cache.audio.exists(cle) && sc.sound.play(cle, { volume: D.volumes.bruitages * volume });

  class Combat extends Phaser.Scene {
    preload() {
      this.load.on("progress", progression);
      const planches = {};
      for (const a of Object.values(D.animations)) planches[a.image] = { frameWidth: a.l, frameHeight: a.h };
      for (const m of Object.values(D.monstres)) planches[m.image] = { frameWidth: 64, frameHeight: 64 };
      for (const [cle, url] of Object.entries(D.images)) planches[cle] ? this.load.spritesheet(cle, url, planches[cle]) : this.load.image(cle, url);
      for (const [cle, url] of Object.entries(D.sons)) this.load.audio(cle, url);
    }
    create() {
      sc = this;
      for (const [cle, a] of Object.entries(D.animations))
        this.anims.create({ key: cle, frames: this.anims.generateFrameNumbers(a.image), frameRate: 1 / a.duree });
      this.add.image(X(0), Y(0), D.decor.fond).setOrigin(0).setScale(K);
      const L = S.lucioles;
      if (!calme) this.add.particles(0, 0, D.animations[L.image].image, {
        frame: L.vues, x: { min: 0, max: vl * K }, y: { min: 0, max: vh * K }, speed: { min: 8, max: 26 }, lifespan: { min: 2500, max: 5000 },
        frequency: 4000 / L.nombre, scale: L.taille * K, alpha: { onUpdate: (p, k, t) => Math.sin(t * Math.PI) }, advance: 4000,
      }).setDepth(1);
      pret();
    }
  }

  let pret;
  const chargee = new Promise((ok) => (pret = ok));
  const jeu = new Phaser.Game({
    type: Phaser.AUTO, parent, width: vl * K, height: vh * K, scene: Combat, pixelArt: true, banner: false,
    scale: { mode: Phaser.Scale.FIT }, audio: { disableWebAudio: false }, input: { keyboard: false },
  });

  let camps = {}, objets = [];

  function cadre(camp, m) {
    const P = S[camp], [cx, cy] = P.cadre, c = sc.add.container(X(cx), Y(cy)).setDepth(2);
    const texte = (t, [x, y], taille, origine = 0) => sc.add.text(x * K, y * K, t, { fontFamily: "Pizel", fontSize: taille * K, color: S.couleurs.encre }).setOrigin(origine, 0);
    const [bx, by] = P.pv, [ix, iy, il, ih] = S.barre.interieur;
    c.add(sc.add.image(0, 0, D.decor[`cadre_${camp}`]).setOrigin(0).setScale(K));
    c.add(texte(m.nom, P.nom, 9));
    c.add(texte(D.textes.niveau.replace("{n}", m.niveau), P.niveau, 7, 1));
    c.add(sc.add.image(bx * K, by * K, D.decor.barre).setOrigin(0).setScale(K));
    const vide = sc.add.rectangle((bx + ix + il) * K, (by + iy) * K, il * K, ih * K, Phaser.Display.Color.HexStringToColor(S.barre.vide).color).setOrigin(1, 0);
    vide.scaleX = 0;
    const chiffres = P.chiffres && texte(`${m.pv}/${m.max}`, P.chiffres, 6, 1);
    const etat = sc.add.image(P.etat[0] * K, P.etat[1] * K, "__DEFAULT").setOrigin(0).setScale(K).setVisible(false);
    c.add([vide, etat, ...(chiffres ? [chiffres] : [])]);
    return { boite: c, vide, chiffres, etat };
  }

  function vider() {
    objets.forEach((o) => { sc.tweens.killTweensOf(o); o.destroy(); });
    camps = {};
    objets = [];
  }

  const respirer = (image, decalage) => calme || sc.tweens.add({ targets: image, scaleY: K * 1.025, duration: 900 + decalage, yoyo: true, repeat: -1, ease: "Sine.inOut" });

  // Écran d'accueil : les monstres du duel, de face, chacun sur sa clairière.
  let vedettes = {};
  function vitrine() {
    vider();
    vedettes = {};
    enCours?.destroy();
    enCours = null;
    D.combattants.forEach((s, i) => {
      const [px, py] = S[i ? "adversaire" : "joueur"].pieds;
      const image = sc.add.sprite(X(px), Y(py), D.monstres[s].image, 0).setOrigin(0.5, 1).setScale(K).setFlipX(!i);
      image.y -= i ? 0 : 4 * K;
      respirer(image, i * 170);
      vedettes[s] = image;
      objets.push(image);
    });
  }
  function saluer(s) {
    const o = vedettes[s];
    if (!o?.active || o.saute) return;
    bruit(D.monstres[s].cri, 0.6);
    if (calme) return;
    o.saute = true;
    sc.tweens.add({ targets: o, y: o.y - 7 * K, duration: 150, yoyo: true, repeat: 1, ease: "Quad.out", onComplete: () => (o.saute = false) });
  }

  function placer(combat) {
    vider();
    for (const camp of ["adversaire", "joueur"]) {
      const m = combat[camp], [px, py] = S[camp].pieds;
      const image = sc.add.sprite(X(px), Y(py), m.image, camp === "joueur" ? 1 : 0).setOrigin(0.5, 1).setScale(K);
      camps[camp] = { m, image, pv: m.pv, x: X(px), y: Y(py), sens: camp === "joueur" ? 1 : -1, ...cadre(camp, m) };
    }
    objets = Object.values(camps).flatMap((c) => [c.image, c.boite]);
  }

  async function entree(camp) {
    const c = camps[camp], dehors = c.sens * vl * K;
    c.image.x = c.x - dehors; c.boite.x += dehors;
    c.image.visible = c.boite.visible = true;
    bruit(c.m.cri);
    await Promise.all([
      jouer({ targets: c.image, x: c.x, duration: calme ? 1 : T.entree, ease: "Cubic.out" }),
      jouer({ targets: c.boite, x: X(S[camp].cadre[0]), duration: calme ? 1 : T.entree, ease: "Cubic.out" }),
    ]);
    respirer(c.image, 150 * c.sens);
  }

  function flotter(camp, texte, couleur) {
    const c = camps[camp];
    const t = sc.add.text(c.x, c.y - 44 * K, texte, { fontFamily: "Pizel", fontSize: 14 * K, color: couleur, stroke: S.couleurs.contour, strokeThickness: 2 * K }).setOrigin(0.5).setDepth(3);
    sc.tweens.add({ targets: t, y: t.y - 14 * K, alpha: { from: 1, to: 0, ease: "Cubic.in" }, duration: 1100, onComplete: () => t.destroy() });
  }

  async function attaque({ camp, slug, touche }) {
    const a = D.attaques[slug], de = camps[camp], vers = a.sur_soi ? de : camps[camp === "joueur" ? "adversaire" : "joueur"];
    if (!a.sur_soi && !calme) {
      const pas = S.elan * K * (S.portees_au_contact.includes(a.portee) ? 2 : 1);
      await jouer({ targets: de.image, x: de.x + de.sens * pas, y: de.y - (de.sens * pas) / 3, duration: T.elan, yoyo: true, ease: "Quad.out" });
    }
    bruit(a.son);
    if (!touche) {
      if (!calme) await jouer({ targets: vers.image, x: vers.x - vers.sens * S.elan * K, duration: T.elan, yoyo: true });
      return;
    }
    if (!a.animation) return;
    const s = sc.add.sprite(vers.x, vers.y - 32 * K, D.animations[a.animation].image).setScale(K);
    if (camp === "adversaire") s.setFlip(a.miroir.includes("x"), a.miroir.includes("y"));
    await new Promise((ok) => s.once("animationcomplete", ok).play(a.animation));
    s.destroy();
  }

  async function barre(camp, pv) {
    const c = camps[camp], de = { pv: c.pv };
    c.pv = pv;
    await jouer({ targets: de, pv, duration: calme ? 1 : T.barre, onUpdate: () => {
      // Tant qu'il reste des PV, la barre garde un pixel plein.
      c.vide.scaleX = pv > 0 ? Math.min(1 - 1 / S.barre.interieur[2], 1 - de.pv / c.m.max) : 1 - de.pv / c.m.max;
      c.chiffres?.setText(`${Math.round(de.pv)}/${c.m.max}`);
    } });
  }

  async function degats({ camp, valeur, pv, etat }) {
    const c = camps[camp];
    if (etat) bruit(D.etats[etat].son);
    flotter(camp, `-${valeur}`, S.couleurs.degats);
    if (!calme) {
      const fort = Math.min(1, valeur / c.m.max / 0.3);
      sc.cameras.main.shake(T.impact + 160 * fort, 0.004 + 0.01 * fort);
      if (!etat && fort > 0.6) sc.cameras.main.flash(120, 255, 240, 200);
      sc.tweens.add({ targets: c.image, alpha: 0.15, duration: T.impact, yoyo: true, repeat: 2, onComplete: () => (c.image.alpha = 1) });
    }
    await barre(camp, pv);
  }

  async function soin({ camp, valeur, pv }) {
    flotter(camp, `+${valeur}`, S.couleurs.soin);
    await barre(camp, pv);
  }

  function etat({ camp, etat }) {
    camps[camp].etat.setTexture(D.etats[etat].icone).setVisible(true);
    bruit(D.etats[etat].son);
  }

  // Le monstre s'enfonce dans le sol : on rogne l'image par le bas pendant qu'elle descend.
  async function ko({ camp }) {
    const c = camps[camp], p = { t: 0 };
    sc.tweens.killTweensOf(c.image);
    c.image.setScale(K).setAlpha(1);
    bruit(c.m.cri_ko);
    await jouer({ targets: p, t: 64, duration: calme ? 1 : T.ko, ease: "Quad.in", onUpdate: () => {
      c.image.y = c.y + p.t * K;
      c.image.setCrop(0, 0, 64, 64 - p.t);
    } });
    c.image.visible = false;
  }

  function musique(cle) {
    enCours?.destroy();
    enCours = null;
    const son = D.decor.musiques[cle];
    if (!son) return;
    enCours = sc.sound.add(son, { loop: cle === "combat", volume: D.volumes.musique });
    enCours.play();
  }

  return {
    chargee, vitrine, saluer, bruit, placer, entree, attaque, degats, soin, etat, ko, musique, attendre,
    cacher() { for (const c of Object.values(camps)) c.image.visible = c.boite.visible = false; },
    eclair() { if (!calme) sc.cameras.main.flash(500, 255, 255, 255); },
    muet(v) { muet = v; jeu.sound.mute = muet; },
  };
}
