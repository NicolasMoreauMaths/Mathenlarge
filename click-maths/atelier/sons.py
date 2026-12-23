"""Prépare les sons du jeu à partir de vrais enregistrements libres de droits (CC0), trouvés sur opengameart.org.

    python3 sons.py [nom …]      → sons/<nom>.mp3   (il faut ffmpeg)

Chaque ligne : le nom dans le jeu, le fichier d'origine, le début et la fin gardés (en secondes).
Les sons sont ensuite mis au même niveau. Leur volume dans le jeu se règle dans src/data/sons.json.
"""
import os
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

SITE = "https://opengameart.org/sites/default/files/"
CACHE = os.environ.get("CACHE_SONS", os.path.join(tempfile.gettempdir(), "sons-clickmaths"))
SORTIE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sons")

CRAYON, GOMME, INTERFACE, JINGLES = "pencil.zip#flac/pencil_write.flac", "pencil.zip#flac/pencil_erase.flac", "kenney_interfaceSounds.zip#Audio/%s.ogg", "jingleSounds_Kenney.zip#OGG/jingles_STEEL/%s.ogg"
BRUITS = {
    # le crayon sur le papier, la gomme (« Pencil Sounds »)
    "crayon-1": (CRAYON, 0.06, 0.27), "crayon-2": (CRAYON, 0.34, 0.49), "crayon-3": (CRAYON, 0.64, 0.78), "crayon-4": (CRAYON, 0.82, 1.0), "crayon-5": (CRAYON, 0.96, 1.14),
    "gomme-1": (GOMME, 0.0, 0.32), "gomme-2": (GOMME, 0.68, 0.99),
    # la craie sur le tableau (« Drawing with chalk »)
    "craie-1": ("chalk_drawing_02.mp3", 0.05, 0.2), "craie-2": ("chalk_drawing_02.mp3", 0.54, 0.65), "craie-3": ("chalk_drawing_01.mp3", 0.14, 0.3), "craie-4": ("chalk_drawing_02.mp3", 0.24, 0.39),
    # le papier (« 10 Book Page Flips », « Various Paper Sound Effects »)
    "page-1": ("book_flips_-_starninjas.zip#book_flip.4.ogg", 0, 9), "page-2": ("book_flips_-_starninjas.zip#book_flip.8.ogg", 0, 9), "post-it": ("paper_ripped_-_1.mp3", 0, 9),
    # réponses et récompenses (« Correct Bell », « Interface Sounds » et « 85 Short music jingles » de Kenney, « Cozy Puzzle »)
    "bonne": ("bell.wav", 0, 1.6), "mauvaise": (INTERFACE % "question_002", 0, 9), "gagne": (JINGLES % "jingles_STEEL10", 0, 9), "succes": (INTERFACE % "confirmation_003", 0, 9), "etoile": (INTERFACE % "confirmation_002", 0, 9),
    "passage": ("ogg_cozy_puzzle_jingle_result.zip#ogg_Cozy Puzzle Jingle & Result/Cozy Puzzle Clear (Jingle).ogg", 0, 9),
    # le bureau
    "pose": (INTERFACE % "drop_002", 0, 9), "choix": (INTERFACE % "toggle_001", 0, 9), "lampe": (INTERFACE % "switch_002", 0, 9), "tableau": (INTERFACE % "open_002", 0, 9), "tableau-part": (INTERFACE % "close_002", 0, 9),
}
# Musiques qui tournent en boucle : « Cozy Puzzle » (jour), « lofi Compilation » (nuit)
MUSIQUES = {
    "musique-jour-1": "cozy_puzzle_in-game_1_bpm118_0.ogg", "musique-jour-2": "cozy_puzzle_in-game_3_bpm108_0.ogg", "musique-jour-3": "cozy_puzzle_stage_select_bpm100_0.ogg",
    "musique-nuit-1": "cozy_puzzle_in-game_2_bpm90_0.ogg", "musique-nuit-2": "Morning%20rain_0.mp3",
}


def trouver(source):
    """Télécharge le fichier (une seule fois) ; « archive.zip#chemin » : un fichier dans une archive"""
    os.makedirs(CACHE, exist_ok=True)
    nom, _, dedans = source.partition("#")
    f = os.path.join(CACHE, nom)
    if not os.path.exists(f):
        urllib.request.urlretrieve(SITE + nom, f)
    if not dedans:
        return f
    sortie = os.path.join(CACHE, os.path.basename(dedans))
    with zipfile.ZipFile(f) as z:
        entree = next(n for n in z.namelist() if n == dedans or n.endswith("/" + dedans))
        with z.open(entree) as a, open(sortie, "wb") as b:
            b.write(a.read())
    return sortie


def ffmpeg(*options):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-y", *options], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-800:])
    return r.stderr


def bruit(nom, source, debut, fin):
    f = trouver(source)
    duree = min(fin, float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)) - debut
    coupe = f"atrim={debut}:{debut + duree},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st={max(0, duree - 0.03):.3f}:d=0.03"
    crete = float(ffmpeg("-i", f, "-af", coupe + ",volumedetect", "-f", "null", "-").split("max_volume: ")[1].split(" ")[0])
    ffmpeg("-i", f, "-af", f"{coupe},volume={-1.5 - crete:.2f}dB", "-ac", "1", "-ar", "44100", "-b:a", "80k", "-map_metadata", "-1", os.path.join(SORTIE, nom + ".mp3"))


def musique(nom, source):
    f = trouver(source)
    ffmpeg("-i", f, "-af", "loudnorm=I=-19:TP=-2:LRA=9,aresample=44100,alimiter=limit=0.8:level=false,afade=t=in:d=1.2,areverse,afade=t=in:d=2.5,areverse", "-ar", "44100", "-b:a", "80k", "-map_metadata", "-1", os.path.join(SORTIE, nom + ".mp3"))


if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    for nom in sys.argv[1:] or [*BRUITS, *MUSIQUES]:
        bruit(nom, *BRUITS[nom]) if nom in BRUITS else musique(nom, MUSIQUES[nom])
        print(nom, os.path.getsize(os.path.join(SORTIE, nom + ".mp3")) // 1024, "Ko", flush=True)
