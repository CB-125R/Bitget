# Jarvis: Anruf bei gutem Trade

| Was | Wo |
|---|---|
| Text, den Jarvis sagt | `ansage.txt` |
| Erzeugte Fish-Audio-Ansagen (alle als MP3 im Repo) | `audios/` (`ansage.mp3` = aktuelle, dazu jede Ansage mit Zeitstempel) |
| Bilder (z. B. Trading-Guru, Klick-Vorlagen) | `bilder/` |
| Ansage erzeugen | `fish_audio.py` |
| Anruf über Twilio | `anruf.py` |
| Alles in einem Schritt | `jarvis.py` |

## Einrichten über die Trading-Seite (empfohlen)

1. GitHub-Schlüssel erweitern: Er braucht neben „Contents: Read and write“
   auch „Secrets: Read and write“ und „Actions: Read and write“.
2. In der Trading-Seite unter Sync den Kasten **Jarvis-Anruf** ausfüllen und
   **In GitHub-Secrets speichern** drücken. Die Schlüssel werden verschlüsselt
   als GitHub-Secrets abgelegt und bleiben nicht auf dem Gerät.
3. **Testanruf starten** drücken. Der Anruf läuft als GitHub Action
   (`.github/workflows/jarvis.yml`) in der Cloud, dein Gerät kann aus sein.

**Schlüssel nie in den Chat, in `ansage.txt` oder in den Code schreiben.**

## Auf dem eigenen PC (optional)

1. Python 3 installieren. Weitere Pakete sind nicht nötig.
2. `.env.example` zu `.env` kopieren und deine Schlüssel eintragen.
   Die `.env` bleibt nur auf deinem Rechner und wird nie hochgeladen.
3. GitHub Pages muss für das Repo aktiv sein, denn Twilio holt die MP3 von dort.
   Ist die MP3 nach 5 Minuten nicht online, kommt der Anruf mit Twilio-Ersatzstimme.

```bash
cd jarvis
python jarvis.py --test   # Probelauf, nichts wird gesendet
python jarvis.py          # Ansage erzeugen, hochladen, anrufen
```

Einzeln geht es auch: `python fish_audio.py` und danach `python anruf.py`.

Hinweis: Die MP3-Ansagen sind über GitHub Pages öffentlich abrufbar.
Schreib also nichts Privates in `ansage.txt`.
