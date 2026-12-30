"""
Prova veloce della voce di Giuseppe: 5 frasi del capitolo 2 (mai generate prima, quindi niente cache).

Comandi (servizio voce di Eco_Nel_Silenzio acceso, vedi audiolibro_giuseppe.py):
  python tools\\prova_voce.py            -> crea audiolibro\\prova\\prova_1.mp3 ... prova_5.mp3
  start audiolibro\\prova\\prova_1.mp3    -> la ascolti

Per rifarla con lo stesso campione, cambia le frasi qui sotto: il servizio voce tiene in cache
le frasi gia' lette, e con le stesse frasi ti ridarebbe l'audio di prima.
"""
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

SERVIZIO = "http://localhost:8082/api/voce"
FRASI = [
    "Quel weekend è ancora così vivido nella mia mente.",
    "Sarà colpa della vecchiaia che avanza. O forse ero troppo piccolo per ricordare ogni cosa.",
    "La minestra di mamma era così calda che mi ha quasi separato la testa dal corpo, ma le mie corde vocali sono intatte.",
    "«Devo ricordare cosa ho fatto, per capire chi sono.»",
    "Il mio non è un materasso: è un babà al rum.",
]

with urllib.request.urlopen(f"{SERVIZIO}/voci", timeout=20) as r:
    voci = json.loads(r.read())["voci"]
if not any(v["nome"] == "giuseppe" and v.get("clonata") for v in voci):
    sys.exit("La voce di Giuseppe non c'e' ancora: Chatterbox sta caricando, riprova tra un minuto.")

cartella = Path(__file__).resolve().parent.parent / "audiolibro" / "prova"
cartella.mkdir(parents=True, exist_ok=True)
for i, frase in enumerate(FRASI, 1):
    url = f"{SERVIZIO}/sintesi?testo={urllib.parse.quote(frase)}&voce=giuseppe"
    with urllib.request.urlopen(url, timeout=300) as risposta:
        (cartella / f"prova_{i}.mp3").write_bytes(risposta.read())
    print(f"prova_{i}.mp3 · {frase}")
print(f"Fatto: ascolta i file in {cartella}")
