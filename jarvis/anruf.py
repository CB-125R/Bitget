"""Ruft per Twilio an und spielt audios/ansage.mp3 ab.

Twilio muss die MP3 aus dem Internet laden können. Deshalb liegt sie im Repo
und wird über GitHub Pages ausgeliefert (AUDIO_BASE_URL).

Aufruf:  python anruf.py           -> echter Anruf
         python anruf.py --test    -> zeigt nur, was an Twilio ginge
"""
import argparse
import base64
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from xml.sax.saxutils import escape

import konfig


def audio_url(dateiname: str = "ansage.mp3") -> str:
    basis = konfig.wert("AUDIO_BASE_URL", standard="https://cb-125r.github.io/Bitget/jarvis/audios")
    # Zeitstempel verhindert, dass Twilio eine alte, zwischengespeicherte Version spielt
    return f"{basis.rstrip('/')}/{dateiname}?v={int(time.time())}"


def twiml(url: str) -> str:
    return f"<Response><Play>{escape(url)}</Play></Response>"


def twiml_sprechen(text: str) -> str:
    """Notlösung mit Twilio-Computerstimme, falls die MP3 nicht online ist."""
    return f'<Response><Say language="de-DE">{escape(text)}</Say></Response>'



def anrufen(url: str = "", test: bool = False, twiml_inhalt: str = "") -> dict:
    sid = konfig.wert("TWILIO_ACCOUNT_SID")
    von = konfig.wert("TWILIO_FROM")
    an = konfig.wert("TWILIO_TO")
    api_key = konfig.wert("TWILIO_API_KEY", pflicht=False)
    geheim = (konfig.wert("TWILIO_SECRET", pflicht=False)
              or konfig.wert("TWILIO_API_SECRET", pflicht=False)
              or konfig.wert("TWILIO_AUTH_TOKEN", pflicht=False))
    if not geheim:
        raise SystemExit("Fehlt: TWILIO_SECRET (API-Secret oder Auth Token).")
    benutzer, passwort = (api_key, geheim) if api_key else (sid, geheim)

    felder = {"To": an, "From": von, "Twiml": twiml_inhalt or twiml(url)}
    if test:
        print("Würde an Twilio senden:", json.dumps(felder, indent=2, ensure_ascii=False))
        return {}

    anfrage = urllib.request.Request(
        f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Calls.json",
        data=urllib.parse.urlencode(felder).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": "Basic " + base64.b64encode(f"{benutzer}:{passwort}".encode()).decode(),
            "Content-Type": "application/x-www-form-urlencoded",
        },
    )
    try:
        with urllib.request.urlopen(anfrage, context=konfig.ssl_kontext(), timeout=30) as antwort:
            ergebnis = json.loads(antwort.read().decode("utf-8"))
    except urllib.error.HTTPError as f:
        raise SystemExit(f"Twilio Fehler {f.code}: {f.read().decode('utf-8', 'replace')[:500]}")
    print(f"Anruf gestartet: {ergebnis.get('sid')} Status: {ergebnis.get('status')}")
    return ergebnis


def main():
    p = argparse.ArgumentParser(description="Jarvis-Anruf über Twilio")
    p.add_argument("--test", action="store_true", help="nichts senden, nur anzeigen")
    p.add_argument("--datei", default="ansage.mp3", help="MP3 in jarvis/audios")
    args = p.parse_args()
    anrufen(audio_url(args.datei), test=args.test)


if __name__ == "__main__":
    main()
