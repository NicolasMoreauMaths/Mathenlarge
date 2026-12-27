"""Fabrique les bruitages des personnages, des monstres, des objets et des lieux, à partir de sons du domaine public (CC0).

    python3 src/assets/sons/sons.py DOSSIER_DES_PACKS [NOM…]     (il faut ffmpeg ; sans nom : tous)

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
    "boss-devoirs": [*[n("swish/swishes/swish-9.wav", i * 0.14, 0.9 - i * 0.06, 0.5) for i in range(5)], *[n(RPG + "book_0%d.ogg" % (1 + i % 4), 0.42 + i * 0.14, 1.05 - i * 0.05, 0.9) for i in range(5)], n(D1 + "slam_03.ogg", 1.12, 0.7, 1), n("kenney/OGG/bookPlace1.ogg", 1.15, 0.8, 0.9)],
    "boss-sable": [n(D2 + "air_02.ogg", 0, 0.7, 0.8), n(CASSE + "rock_falling_04.ogg", 0.1, 0.9, 0.7), n(CASSE + "rock_falling_06.ogg", 0.6, 0.6, 1), n(D1 + "slam_03.ogg", 0.95, 0.6, 0.9), n(CASSE + "falling_04.ogg", 1.1, 0.8, 0.5)],
    "boss-tornade": [n(D2 + "air_01.ogg", 0, 1.3, 1, (0, 2.4)), n("swish/swishes/swish-13.wav", 0.2, 0.6, 0.8), n("swish/swishes/swish-13.wav", 0.65, 0.7, 0.8), n("swish/swishes/swish-13.wav", 1.05, 0.85, 0.8), n(D1 + "slam_02.ogg", 1.5, 0.7, 1)],
    # Le Combo Précision : trois notes, puis la page s'embrase
    "combo-monte": [*cloche([(0, 1), (0.08, 1.26), (0.16, 1.498)], 0.5), n("swish/swishes/swish-8.wav", 0, 0.7, 0.4)],
    "combo-max": [*cloche([(0, 1), (0.07, 1.26), (0.14, 1.498), (0.21, 2)], 0.5), n(RPG + "spell_fire_04.ogg", 0.05, 1, 2.6), n(D1 + "slam_02.ogg", 0.05, 0.8, 0.5)],
    # Les attaques des monstres, une famille de gestes par son
    "attaque-morsure-1": [n("swish/swishes/swish-9.wav", 0, 0.8, 0.4), n(RPG + "wood_02.ogg", 0.2, 1.1, 0.9), n(CASSE + "hit_04.ogg", 0.21, 1.2, 0.6)],
    "attaque-morsure-2": [n("swish/swishes/swish-9.wav", 0, 0.8, 0.4), n(RPG + "wood_03.ogg", 0.2, 1, 0.9), n(D1 + "hit_02.ogg", 0.21, 1.1, 0.6)],
    "attaque-jet-1": [n("swish/swishes/swish-7.wav", 0, 1, 0.8), n(D1 + "plop_01.ogg", 0.2, 0.9, 0.6)],
    "attaque-jet-2": [n("swish/swishes/swish-8.wav", 0, 1.1, 0.8), n(D1 + "plop_02.ogg", 0.2, 1, 0.6, (0.08, 0.4))],
    "attaque-coup-1": [n("swish/swishes/swish-9.wav", 0, 0.9, 0.7), n(CASSE + "hit_07.ogg", 0.16, 0.9, 1)],
    "attaque-coup-2": [n("swish/swishes/swish-7.wav", 0, 0.8, 0.7), n(CASSE + "hit_10.ogg", 0.16, 0.9, 1)],
    "attaque-saut": [n(D1 + "spring_05.ogg", 0.05, 1, 0.8), n(D1 + "slam_02.ogg", 0.4, 0.8, 0.9)],
    "attaque-roule": [n(CASSE + "rock_falling_03.ogg", 0, 1.4, 0.7, (0, 0.6)), n(CASSE + "hit_06.ogg", 0.38, 0.9, 0.9)],
    "attaque-glisse": [n("swish/swishes/swish-13.wav", 0, 0.9, 0.9), n(D1 + "hit_03.ogg", 0.28, 1, 0.6)],
    "attaque-chute": [n("swish/swishes/swish-9.wav", 0, 0.5, 0.6), n(CASSE + "falling_02.ogg", 0.2, 1, 1)],
    "attaque-fouet": [n("swish/swishes/swish-3.wav", 0, 0.9, 0.9), n(D2 + "wood_hit_01.ogg", 0.24, 1.6, 0.9)],
    "attaque-lame": [n(RPG + "blade_01.ogg", 0, 1.1, 0.9), n("swish/swishes/swish-7.wav", 0, 1.2, 0.6)],
    "attaque-rayon": [n(RPG + "spell_01.ogg", 0, 1.3, 1, (0, 0.7)), n(D1 + "weird_03.ogg", 0.15, 1.5, 0.4, (0, 0.5))],
    "attaque-nuage": [n(D2 + "air_02.ogg", 0, 1, 1, (0, 0.8)), n(EAU + "bubble_02.ogg", 0.1, 0.9, 0.3)],
    "attaque-onde": [n(D1 + "bell_01.ogg", 0, 1.2, 0.8, (0, 0.5)), n(D1 + "bell_01.ogg", 0.1, 1.2, 0.6, (0, 0.5)), n(D1 + "bell_01.ogg", 0.2, 1.2, 0.5, (0, 0.6))],
    "attaque-vide": [n(D2 + "air_01.ogg", 0, 2.4, 1, (0, 1.2), True), n(D1 + "slam_03.ogg", 0.42, 0.7, 0.7)],
    "attaque-boum": [n(BANG + "cannon_01.ogg", 0, 0.8, 1), n(BANG + "bang_03.ogg", 0, 0.7, 0.7), n(CASSE + "rock_falling_02.ogg", 0.3, 0.9, 0.4)],
    "attaque-eclair": [n(BANG + "bang_01.ogg", 0, 1.6, 0.6, (0, 0.3)), n(D1 + "noise_01.ogg", 0, 1.8, 0.5, (0, 0.35))],
    # Les élites : une entrée brève, un coup qui pèse
    "elite-entree": [n(D1 + "gong_01.ogg", 0.05, 0.9, 0.7, (0, 1.6)), n(D1 + "slam_03.ogg", 0.1, 0.9, 0.7)],
    "elite-coup": [n("swish/swishes/swish-9.wav", 0, 0.45, 0.8), n(D1 + "slam_03.ogg", 0.42, 0.8, 1), n(CASSE + "breaking_02.ogg", 0.44, 0.9, 0.5)],
    "elite-cloche": [n("swish/swishes/swish-9.wav", 0, 0.45, 0.6), n(D1 + "gong_02.ogg", 0.4, 1.1, 1)],
    "elite-telephone": [*[n(D1 + "noise_02.ogg", i * 0.16, 0.5, 0.45, (0, 0.09)) for i in range(3)], *[n(D1 + "bell_02.ogg", 0.02 + i * 0.07, 1.5, 0.4, (0, 0.2)) for i in range(7)], n(D1 + "slam_02.ogg", 0.5, 0.9, 1), n(D2 + "glass_02.ogg", 0.52, 1.1, 0.5)],
    "elite-caddie": [n(CASSE + "metal_falling_02.ogg", 0, 1.5, 0.5, (0, 0.6)), n("kenney/OGG/metalPot3.ogg", 0.05, 1.3, 0.5), n(D1 + "slam_03.ogg", 0.42, 0.9, 1), n(CASSE + "metal_hit_04.ogg", 0.43, 0.8, 0.9), n("kenney/OGG/handleCoins.ogg", 0.6, 1, 0.8)],
    "elite-train": [n(D2 + "air_03.ogg", 0, 1.6, 0.8), n(D1 + "bell_01.ogg", 0, 1.9, 0.9, (0, 0.5)), n(D1 + "bell_01.ogg", 0.02, 1.5, 0.8, (0, 0.5)), *[n(D1 + "noise_01.ogg", 0.12 + i * 0.09, 0.8, 0.35, (0, 0.05)) for i in range(4)], n(D1 + "slam_03.ogg", 0.5, 0.7, 1), n(BANG + "cannon_04.ogg", 0.5, 0.8, 0.6)],
    # Les objets à usage unique
    "objet-antiseche": [n("papier/WAV/Paper Sound - 1.wav", 0, 1.3, 1, (0, 0.5)), n("papier/WAV/Paper Sound - 2.wav", 0.22, 1.5, 0.8, (0, 0.4))],
    "objet-stylo": [n("kenney/OGG/metalClick.ogg", 0, 1.4, 0.8), n(ECRIT, 0.12, 1.4, 1, (0.7, 1.35)), n(D1 + "plop_01.ogg", 0.62, 1.4, 0.5)],
    "objet-croque": [n(RPG + "wood_05.ogg", 0.28, 1.4, 0.8), n(D2 + "stones_01.ogg", 0.42, 1.6, 0.7, (0, 0.2)), n(D2 + "stones_02.ogg", 0.56, 1.6, 0.7, (0, 0.2))],
    "objet-boire": [n(EAU + "bubble_01.ogg", 0.2, 1.2, 0.8), n(EAU + "bubble_03.ogg", 0.4, 1.2, 0.8), *cloche([(0.65, 0.8), (0.75, 1)], 0.35)],
    "objet-parapluie": [n("kenney/OGG/cloth3.ogg", 0.2, 1.2, 1), n("kenney/OGG/clothBelt.ogg", 0.28, 1.3, 1), n(EAU + "loop_rain.ogg", 0.3, 1.1, 0.35, (0, 0.8))],
    "objet-craie": [n("swish/swishes/swish-7.wav", 0.25, 0.9, 0.9), n(CASSE + "rock_hit_01.ogg", 0.62, 1.7, 0.9), n(D2 + "air_03.ogg", 0.64, 1.2, 0.4)],
    "objet-ballon": [n("swish/swishes/swish-9.wav", 0.25, 0.6, 0.6), n(BANG + "bang_05.ogg", 0.62, 1.8, 0.4, (0, 0.2)), n(EAU + "splash_01.ogg", 0.62, 1, 1), n(EAU + "splash_11.ogg", 0.75, 1.1, 0.6)],
    "objet-fiches": [n("kenney/OGG/bookFlip1.ogg", 0.15, 1.2, 1), n("kenney/OGG/bookFlip2.ogg", 0.32, 1.3, 1), n("kenney/OGG/bookFlip3.ogg", 0.46, 1.4, 1)],
    "objet-banane": [n("swish/swishes/swish-8.wav", 0.2, 0.8, 0.6), n(D1 + "spring_03.ogg", 0.62, 1.1, 0.8), n(D1 + "slam_02.ogg", 0.9, 1.1, 0.7)],
    "objet-loupe": [n(D1 + "glass_04.ogg", 0.3, 1.2, 0.6), *cloche([(0.35, 1.26), (0.5, 1.68)], 0.4)],
    "objet-savon": [n(EAU + "loop_bubbles_1.ogg", 0.2, 1.3, 0.9, (0, 0.9)), n(FROTTE, 0.25, 1.3, 0.5, (0, 0.6))],
    "objet-seau": [n("kenney/OGG/metalPot2.ogg", 0.2, 1.1, 0.6), n(EAU + "splash_09.ogg", 0.55, 0.7, 1), n(EAU + "slime_09.ogg", 0.75, 0.9, 0.7)],
    # Les objets gardés, les cartes, les lieux
    "relique": [*cloche([(0, 1.498), (0.07, 2)], 0.4), n("swish/swishes/swish-8.wav", 0, 1.2, 0.3)],
    "carte-retourne-1": [n("kenney/OGG/bookFlip1.ogg", 0, 1.5, 1, (0, 0.4))],
    "carte-retourne-2": [n("kenney/OGG/bookFlip3.ogg", 0, 1.5, 1, (0, 0.4))],
    "carte-rare": [n("kenney/OGG/bookFlip1.ogg", 0, 1.4, 0.8, (0, 0.4)), *cloche([(0.1, 1), (0.18, 1.26), (0.26, 1.498), (0.36, 2)], 0.45)],
    "carte-legende": [n(D2 + "air_01.ogg", 0, 1.8, 0.8, (0, 1.6), True), n(D1 + "gong_02.ogg", 0.85, 1, 0.5), *cloche([(0.9, 1), (1.0, 1.26), (1.1, 1.498), (1.2, 2), (1.35, 2.52)], 0.5)],
    "carte-ecrit": [n(ECRIT, 0.1, 1.05, 1), *cloche([(0.95, 1.26), (1.05, 1.68), (1.15, 2)], 0.45)],
    "carte-double": [n("kenney/OGG/bookFlip2.ogg", 0.2, 1.2, 1), *cloche([(0.42, 1.498), (0.52, 1.498)], 0.5)],
    "carte-froisse": [n("papier/WAV/Paper Crushed - 1.wav", 0.15, 1.1, 1.2, (0, 0.9)), n("kenney/OGG/metalPot1.ogg", 1.05, 1.5, 0.5)],
    "chemin": [n(ECRIT, 0, 1.5, 1, (0.2, 0.9)), n(D1 + "plop_01.ogg", 0.42, 0.9, 0.6)],
    "cadenas-ouvre": [n("kenney/OGG/metalLatch.ogg", 0, 0.9, 1), n(RPG + "lock_02.ogg", 0.12, 1, 0.8), *cloche([(0.28, 1), (0.36, 1.26), (0.44, 1.498), (0.54, 2)], 0.45)],
    "cadenas-resiste": [n(RPG + "chain_02.ogg", 0, 1.1, 0.9, (0, 0.5)), n("kenney/OGG/metalClick.ogg", 0.2, 0.8, 0.8)],
    # Le carnet de tampons : le tampon encreur claque sur le papier ; le cachet de cire s'écrase, puis tinte
    "tampon-encre": [n("swish/swishes/swish-9.wav", 0, 0.9, 0.5), n(RPG + "wood_04.ogg", 0.17, 0.85, 1), n(D1 + "slam_03.ogg", 0.17, 1.25, 0.45), n("papier/WAV/Paper Crushed - 2.wav", 0.24, 1.3, 0.3, (0, 0.35))],
    "tampon-cire": [n("swish/swishes/swish-9.wav", 0, 0.6, 0.5), n(D1 + "slam_03.ogg", 0.26, 0.9, 0.8), n(RPG + "wood_04.ogg", 0.27, 0.6, 0.8), *cloche([(0.34, 1), (0.44, 1.26), (0.54, 1.498), (0.68, 2)], 0.45)],
    "encre-monte": [n(EAU + "splash_08.ogg", 0.2, 0.7, 0.8), n(EAU + "loop_water_01.ogg", 0.3, 0.8, 0.7, (0, 1.1)), n(EAU + "bubble_02.ogg", 0.7, 0.7, 0.6)],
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

choix = sys.argv[2:] or list(SONS)
with ThreadPoolExecutor(4) as e: list(e.map(faire, choix))
print(len(choix), "sons")
