"""Erzeugt aus ansage.txt eine MP3 mit der Jarvis-Stimme von Fish Audio.

Aufruf:  python fish_audio.py            -> audios/ansage.mp3 (+ Kopie mit Zeitstempel)
         python fish_audio.py --test     -> zeigt nur, was gesendet würde
"""
import argparse
import json
import shutil
import urllib.error
import urllib.request
from datetime import datetime

import konfig

FISH_URL = "https://api.fish.audio/v1/tts"


def erzeuge_audio(text: str, dateiname: str = "ansage.mp3"):
    schluessel = konfig.wert("FISH_API_KEY")
    stimme = konfig.wert("FISH_VOICE_ID", standard="d96cff1afc00435ab68576a05f9b8f58")
    daten = json.dumps({
        "text": text,
        "reference_id": stimme,
        "format": "mp3",
    }).encode("utf-8")
    anfrage = urllib.request.Request(
        FISH_URL,
        data=daten,
        method="POST",
        headers={
            "Authorization": f"Bearer {schluessel}",
            "Content-Type": "application/json",
            "model": konfig.wert("FISH_MODEL", pflicht=False, standard="s2.1-pro-free"),
        },
    )
    try:
        with urllib.request.urlopen(anfrage, context=konfig.ssl_kontext(), timeout=120) as antwort:
            audio = antwort.read()
    except urllib.error.HTTPError as f:
        raise SystemExit(f"Fish Audio Fehler {f.code}: {f.read().decode('utf-8', 'replace')[:500]}")

    konfig.AUDIO_ORDNER.mkdir(exist_ok=True)
    ziel = konfig.AUDIO_ORDNER / dateiname
    ziel.write_bytes(audio)
    archiv = konfig.AUDIO_ORDNER / f"ansage_{datetime.now():%Y-%m-%d_%H-%M-%S}.mp3"
    shutil.copyfile(ziel, archiv)
    print(f"Audio gespeichert: {ziel} ({len(audio)} Bytes), Archiv: {archiv.name}")
    return ziel, archiv


def main():
    p = argparse.ArgumentParser(description="Ansage mit Fish Audio erzeugen")
    p.add_argument("--test", action="store_true", help="nichts senden, nur anzeigen")
    args = p.parse_args()
    text = konfig.lies_ansage()
    if args.test:
        print("Würde an Fish Audio senden:\n" + text)
        return
    erzeuge_audio(text)


if __name__ == "__main__":
    main()
