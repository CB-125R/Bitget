"""Gemeinsame Einstellungen: liest jarvis/.env und Umgebungsvariablen.

Schlüssel stehen NIE im Code, nur in .env (nicht im Git) oder in
Umgebungsvariablen des Rechners.
"""
import os
import ssl
from pathlib import Path

ORDNER = Path(__file__).resolve().parent
AUDIO_ORDNER = ORDNER / "audios"
BILDER_ORDNER = ORDNER / "bilder"
ANSAGE_DATEI = ORDNER / "ansage.txt"


def lade_env(datei: Path = ORDNER / ".env") -> None:
    """Liest einfache KEY=WERT-Zeilen. Bereits gesetzte Variablen gewinnen."""
    if not datei.exists():
        return
    for zeile in datei.read_text(encoding="utf-8").splitlines():
        zeile = zeile.strip()
        if not zeile or zeile.startswith("#") or "=" not in zeile:
            continue
        key, wert = zeile.split("=", 1)
        wert = wert.strip().strip('"').strip("'")
        if wert:
            os.environ.setdefault(key.strip(), wert)


def wert(name: str, pflicht: bool = True, standard: str = "") -> str:
    w = os.environ.get(name, "").strip() or standard
    if pflicht and not w:
        raise SystemExit(f"Fehlt: {name}. Bitte in jarvis/.env eintragen (Vorlage: .env.example).")
    return w


def ssl_kontext() -> ssl.SSLContext:
    """SSL-Prüfung bleibt immer AN. Nutzt certifi, falls installiert."""
    try:
        import certifi  # type: ignore
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


def lies_ansage(datei: Path = ANSAGE_DATEI) -> str:
    text = datei.read_text(encoding="utf-8").strip()
    if not text:
        raise SystemExit(f"{datei.name} ist leer. Schreib hinein, was Jarvis sagen soll.")
    return text


lade_env()
