"""Fabrique les bruitages des personnages et des boss, à partir de sons du domaine public (CC0).

    python3 src/assets/sons/sons.py DOSSIER_DES_PACKS     (il faut ffmpeg)

Chaque son est un petit mélange : (fichier, départ en s, vitesse, volume, [début, fin] gardés, à l'envers).
Une vitesse sous 1 rend le son plus grave et plus long. Les packs et leurs auteurs sont dans audio.json (sources).
"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "..", "..", "..", "audio")
D1, D2, RPG, EAU, CASSE, BANG = "duck1/", "duck2/sfx100v2_", "duckrpg/", "duckeau/", "duckcasse/bfh1_", "duckbang/"
ECRIT, FROTTE = "pencil/ogg/pencil_write.ogg", "pencil/ogg/pencil_erase.ogg"

def n(f, t=0, v=1, g=1, garde=None, envers=False): return (f, t, v, g, garde, envers)
def cloche(notes, g=0.5): return [n("cloche/bell_ding2.wav", t, v, g) for t, v in notes]

SONS = {
    # La Plume : elle gratte le papier
    "plume-gratte-1": [n(ECRIT, 0, 1.5, 1, (0.85, 1.3)), n("swish/swishes/swish-7.wav", 0, 0.8, 0.5)],
    "plume-gratte-2": [n(ECRIT, 0, 1.25, 1, (0.9, 1.3)), n("swish/swishes/swish-8.wav", 0, 0.7, 0.5)],
    "plume-gratte-3": [n(ECRIT, 0, 1.8, 1, (0.8, 1.3)), n("swish/swishes/swish-9.wav", 0, 0.75, 0.5)],
    # Le Compas : la pointe qui claque, le métal qui renvoie
    "compas-claque-1": [n("kenney/OGG/metalLatch.ogg", 0, 1.1, 0.9, (0.04, 0.3)), n("ding/ding.4.ogg", 0.02, 1.5, 0.35)],
    "compas-claque-2": [n(D1 + "metal_02.ogg", 0, 1.1, 0.8), n("ding/ding.4.ogg", 0.02, 1.68, 0.35)],
    "compas-renvoi": [n("ding/ding.4.ogg", 0, 0.9, 0.9), n("swish/swishes/swish-9.wav", 0, 0.6, 0.6), n(RPG + "metal_03.ogg", 0.05, 1, 0.5)],
    "compas-garde": [n(RPG + "metal_01.ogg", 0, 1.1, 0.7, (0.12, 0.6)), n("ding/ding.2.ogg", 0.03, 1.2, 0.3, (0, 0.7))],
    # L'Encrier : ça coule
    "encre-jet-1": [n(EAU + "splash_09.ogg", 0, 0.9, 1), n(EAU + "slime_01.ogg", 0.05, 0.9, 0.5)],
    "encre-jet-2": [n(EAU + "splash_10.ogg", 0, 0.8, 1), n(EAU + "slime_04.ogg", 0.06, 0.9, 0.5)],
    "encre-jet-3": [n(EAU + "splash_14.ogg", 0, 0.9, 0.8), n(D1 + "plop_01.ogg", 0.05, 0.8, 0.6)],
    "encre-goutte-1": [n(D1 + "plop_01.ogg", 0, 1.1, 0.8)],
    "encre-goutte-2": [n(D1 + "plop_02.ogg", 0, 1.3, 0.8, (0.08, 0.4))],
    "encre-fond": [n(EAU + "slime_09.ogg", 0, 0.8, 0.9), n(EAU + "bubble_01.ogg", 0.25, 0.8, 0.8)],
    # La Gomme : elle frotte, puis ça rebondit
    "gomme-frotte-1": [n(FROTTE, 0, 1.5, 1, (0, 0.62))],
    "gomme-frotte-2": [n(FROTTE, 0, 1.6, 1, (0.45, 1.1))],
    "balle-rebond": [n(D1 + "spring_05.ogg", 0.2, 1.1, 0.7), n(D1 + "hit_01.ogg", 0.2, 0.9, 0.6), n("swish/swishes/swish-8.wav", 0, 0.8, 0.4)],
    # Les légendaires
    "legende-licorne": [*cloche([(0, 1), (0.13, 1.26), (0.26, 1.498), (0.39, 2), (0.9, 1.498), (1.03, 2), (1.16, 2.52)]), n(D2 + "air_02.ogg", 0.1, 0.7, 0.35), n(D1 + "glass_04.ogg", 1.0, 1.4, 0.15)],
    "legende-dragon": [n(RPG + "creature_roar_03.ogg", 0.2, 0.72, 1), n(RPG + "spell_fire_03.ogg", 0.75, 0.9, 3.2), n(D1 + "slam_02.ogg", 0.15, 0.7, 0.6)],
    "legende-kraken": [n(EAU + "bubble_02.ogg", 0, 0.6, 1), n(RPG + "creature_roar_01.ogg", 0.35, 0.55, 1), n(EAU + "splash_01.ogg", 0.7, 0.7, 0.8), n(EAU + "splash_11.ogg", 1.2, 0.8, 0.6)],
    "legende-phenix": [n("feu/fire_sound_effect_0.mp3", 0.3, 1.1, 0.9, (0, 2)), n(RPG + "spell_fire_04.ogg", 0.35, 1.1, 2.5), *cloche([(0.45, 1), (0.57, 1.335), (0.69, 1.68), (0.81, 2)], 0.4)],
    # Les boss : une entrée grave, commune ; chacun son coup spécial ; une chute
    "boss-entree": [n(D1 + "gong_02.ogg", 0.05, 0.6, 0.9), n(D1 + "slam_03.ogg", 0, 0.6, 1), n(CASSE + "rock_falling_01.ogg", 0.35, 0.8, 0.5)],
    "boss-chute": [n(CASSE + "rock_breaking_01.ogg", 0, 0.7, 0.9), n(BANG + "cannon_04.ogg", 0.15, 0.6, 0.9), n(D1 + "gong_02.ogg", 0.4, 0.8, 0.5)],
    "boss-gribouillis": [n(ECRIT, 0, 0.8, 1, (0, 1.35)), n(ECRIT, 0.15, 1.1, 0.8), n(ECRIT, 0.5, 0.65, 0.9, (0.7, 1.35)), n(D2 + "air_02.ogg", 0, 0.6, 0.4)],
    "boss-balance": [n("kenney/OGG/creak2.ogg", 0, 0.6, 1.4), n("kenney/OGG/metalPot1.ogg", 0.75, 0.6, 0.9), n(D1 + "slam_02.ogg", 0.8, 0.7, 0.9)],
    "boss-neant": [n(D2 + "air_01.ogg", 0, 1.6, 1, (0, 2.2), True), n(D1 + "slam_03.ogg", 1.25, 0.5, 0.9)],
    "boss-cartable": [n("zip/zipper-1.wav", 0, 1, 1.4), n("kenney/OGG/clothBelt.ogg", 0.45, 0.9, 0.8), n(D1 + "wooden_01.ogg", 0.75, 1, 0.6), n(D1 + "wooden_03.ogg", 0.9, 1, 0.6), n(RPG + "book_02.ogg", 1.0, 1, 0.7)],
    "boss-corrige": [n("papier/WAV/Paper Ripped - 1.wav", 0, 0.8, 1.3), n(ECRIT, 0.25, 0.7, 1.2, (0.75, 1.35)), n(ECRIT, 0.75, 0.7, 1.2, (0.75, 1.35)), n(D1 + "slam_06.ogg", 0.7, 0.8, 0.4)],
    "boss-horloge": [n("kenney/OGG/metalClick.ogg", 0, 1.2, 1.2), n("kenney/OGG/metalClick.ogg", 0.3, 1.0, 1.2), n("kenney/OGG/metalClick.ogg", 0.6, 1.2, 1.2), *[n(D1 + "bell_02.ogg", 0.9 + i * 0.075, 1.0, 0.5) for i in range(9)]],
    "boss-tonnerre": [n(D2 + "thunder_01.ogg", 0, 1.25, 1, (0.6, 3.4)), n(BANG + "cannon_03.ogg", 0, 0.8, 0.6)],
    "boss-tampon": [n("swish/swishes/swish-9.wav", 0, 0.4, 0.8), n(D1 + "slam_03.ogg", 0.35, 0.8, 1), n(RPG + "wood_04.ogg", 0.36, 0.6, 0.7), n("papier/WAV/Paper Crushed - 2.wav", 0.5, 1, 0.4)],
    "boss-eruption": [n(CASSE + "rock_falling_01.ogg", 0, 0.5, 0.6), n(BANG + "cannon_02.ogg", 0.55, 0.55, 1), n("feu/fire_sound_effect_0.mp3", 0.6, 0.8, 0.9, (0, 1.9)), n(CASSE + "rock_falling_03.ogg", 1.1, 0.7, 0.5)],
}

def faire(nom):
    couches = SONS[nom]; entrees, filtres = [], []
    for i, (f, t, v, g, garde, envers) in enumerate(couches):
        entrees += ["-i", os.path.join(sys.argv[1], f)]
        x = [f"atrim={garde[0]}:{garde[1]}", "asetpts=PTS-STARTPTS"] if garde else []
        x += ["aresample=44100", "aformat=channel_layouts=mono", f"asetrate={int(44100 * v)}", "aresample=44100"] + (["areverse"] if envers else [])
        x += ["afade=t=in:d=0.004", f"volume={g}", f"adelay={int(t * 1000)}"]
        filtres.append(f"[{i}:a]" + ",".join(x) + f"[c{i}]")
    mix = "".join(f"[c{i}]" for i in range(len(couches))) + f"amix=inputs={len(couches)}:normalize=0:duration=longest"
    brut = f"/tmp/son-{os.getpid()}-{nom}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *entrees, "-filter_complex", ";".join(filtres) + ";" + mix + ",areverse,silenceremove=start_periods=1:start_threshold=-44dB,areverse,afade=t=in:d=0.003[s]", "-map", "[s]", "-c:a", "pcm_f32le", brut], check=True)
    crete = subprocess.run(["ffmpeg", "-i", brut, "-af", "astats=measure_perchannel=none", "-f", "null", "-"], capture_output=True, text=True).stderr
    db = float(crete.split("Peak level dB:")[1].split()[0])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", brut, "-af", f"volume={-1.5 - db}dB", "-ac", "1", "-b:a", "72k", os.path.join(SORTIE, nom + ".mp3")], check=True)
    os.remove(brut)

with ThreadPoolExecutor(4) as e: list(e.map(faire, SONS))
print(len(SONS), "sons")
