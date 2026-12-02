# Jarvis: Anruf bei gutem Trade

| Was | Wo |
|---|---|
| Text, den Jarvis sagt | `ansage.txt` |
| Erzeugte Fish-Audio-Ansagen | `audios/` (`ansage.mp3` = aktuelle, dazu Archiv mit Zeitstempel) |
| Bilder (z. B. Trading-Guru, Klick-Vorlagen) | `bilder/` |
| Ansage erzeugen | `fish_audio.py` |
| Anruf über Twilio | `anruf.py` |
| Alles in einem Schritt | `jarvis.py` |

## Einrichten (einmalig)

1. Python 3 installieren. Weitere Pakete sind nicht nötig.
2. `.env.example` zu `.env` kopieren und deine Schlüssel eintragen.
   Die `.env` bleibt nur auf deinem Rechner und wird nie hochgeladen.
   **Schlüssel nie in den Chat oder in andere Dateien schreiben.**
3. GitHub Pages muss für das Repo aktiv sein, denn Twilio holt die MP3 von dort.

## Benutzen

```bash
cd jarvis
python jarvis.py --test   # Probelauf, nichts wird gesendet
python jarvis.py          # Ansage erzeugen, hochladen, anrufen
```

Einzeln geht es auch: `python fish_audio.py` und danach `python anruf.py`.

Hinweis: Die MP3-Ansagen sind über GitHub Pages öffentlich abrufbar.
Schreib also nichts Privates in `ansage.txt`.
