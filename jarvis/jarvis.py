"""Alles in einem: Ansage erzeugen, online stellen, anrufen.

1. liest ansage.txt und erzeugt audios/ansage.mp3 mit Fish Audio
2. committed und pusht die MP3 (GitHub Pages stellt sie online)
3. wartet, bis die neue MP3 im Internet erreichbar ist
4. ruft per Twilio an und spielt sie ab

Aufruf:  python jarvis.py           -> kompletter Ablauf
         python jarvis.py --test    -> nichts senden, nur anzeigen
"""
import argparse
import subprocess
import time
import urllib.error
import urllib.request

import anruf
import fish_audio
import konfig


def push_audio(*dateien) -> None:
    """Lädt die aktuelle Ansage und die Archiv-Kopie ins GitHub-Repo hoch."""
    repo = konfig.ORDNER.parent
    subprocess.run(["git", "add", *map(str, dateien)], cwd=repo, check=True)
    hat_aenderung = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=repo).returncode != 0
    if hat_aenderung:
        subprocess.run(["git", "commit", "-m", "Jarvis: neue Ansage"], cwd=repo, check=True)
    # falls die Trading-Seite inzwischen trades.txt geändert hat
    subprocess.run(["git", "pull", "--rebase", "--autostash"], cwd=repo, check=True)
    subprocess.run(["git", "push"], cwd=repo, check=True)


def warte_bis_online(url: str, groesse: int, max_sekunden: int = 300) -> bool:
    ende = time.time() + max_sekunden
    while time.time() < ende:
        try:
            anfrage = urllib.request.Request(url, method="HEAD")
            with urllib.request.urlopen(anfrage, context=konfig.ssl_kontext(), timeout=15) as a:
                if int(a.headers.get("Content-Length", -1)) == groesse:
                    return True
        except (urllib.error.URLError, ValueError):
            pass
        print("Warte, bis die Ansage online ist ...")
        time.sleep(10)
    return False


def main():
    p = argparse.ArgumentParser(description="Jarvis: Ansage erzeugen und anrufen")
    p.add_argument("--test", action="store_true", help="nichts senden, nur anzeigen")
    args = p.parse_args()

    text = konfig.lies_ansage()
    if args.test:
        print("Ansage:\n" + text)
        anruf.anrufen(anruf.audio_url(), test=True)
        return

    datei, archiv = fish_audio.erzeuge_audio(text)
    push_audio(datei, archiv)
    url = anruf.audio_url()
    if warte_bis_online(url, datei.stat().st_size):
        anruf.anrufen(url)
    else:
        print("Ansage nach 5 Minuten nicht online, rufe mit Ersatzstimme an.")
        anruf.anrufen(twiml_inhalt=anruf.twiml_sprechen(text))


if __name__ == "__main__":
    main()
