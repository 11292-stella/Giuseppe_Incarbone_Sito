"""
Rifa' gli mp3 del capitolo 1 con la voce clonata di Giuseppe (Chatterbox), usando il servizio voce
del progetto completo Eco_Nel_Silenzio che gira sul PC (serve la scheda video).

Come si usa:
  1. Avvia Eco_Nel_Silenzio come al solito: Docker di Chatterbox (porta 5051) e servizio voce (porta 8082).
     Controlla nel browser: http://localhost:8082/api/voce/voci  -> deve esserci "giuseppe".
  2. Dalla cartella Giuseppe_Incarbone_Sito:
       python tools\\voce_giuseppe.py
  3. Finito (circa 15-25 minuti), pubblica:
       git add .
       git commit -m "Capitolo 1 letto con la voce di Giuseppe"
       git push

Se si interrompe, rilancialo: le frasi gia' fatte non le rifa'.
Gli mp3 nuovi vanno prima in public/demo/audio-giuseppe; solo quando ci sono TUTTI vengono ripuliti
(come l'audiolibro) e sostituiscono quelli vecchi in public/demo/audio (cosi' non si mischiano le voci).
"""
import json
import shutil
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

SERVIZIO = "http://localhost:8082/api/voce/sintesi"
VOCE = "giuseppe"
CARTELLA = Path(__file__).resolve().parent.parent / "public" / "demo"
NUOVI = CARTELLA / "audio-giuseppe"
NUOVI.mkdir(exist_ok=True)

frasi = []
for pagina in sorted((CARTELLA / "pagine").glob("*.json"), key=lambda p: int(p.stem)):
    frasi += json.loads(pagina.read_text(encoding="utf-8"))["frasi"]


def frequenza(file):
    """La frequenza dell'audio: 24000 Hz se l'ha letta Giuseppe (Chatterbox), 16000 se Riccardo (Piper)."""
    import subprocess
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", str(file)],
                         capture_output=True, text=True).stdout.strip()
    return int(out) if out.isdigit() else 0


def tieni_solo_la_prima(file):
    """Di "No. No." tiene solo il primo "No.": taglia alla prima pausa."""
    import subprocess
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import audiolibro_giuseppe as a
    tratti = a.tratti_di_voce(file, minimo=0.12)
    if len(tratti) < 2:
        return
    fine = tratti[0][1] + 0.1
    corto = file.with_name(file.stem + "_corto.mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(file), "-t", f"{fine:.3f}",
                    "-codec:a", "libmp3lame", "-b:a", "64k", str(corto)], check=True)
    corto.replace(file)


def giuseppe_pronto():
    """True se il servizio voce vede la voce clonata di Giuseppe (cioe' Chatterbox e' acceso e pronto)."""
    try:
        with urllib.request.urlopen("http://localhost:8082/api/voce/voci", timeout=20) as r:
            voci = json.loads(r.read())["voci"]
        return any(v["nome"] == VOCE and v.get("clonata") for v in voci)
    except Exception:
        return False


# Se Chatterbox non e' pronto, il servizio voce leggerebbe con Riccardo: meglio aspettare
for attesa in range(30):
    if giuseppe_pronto():
        break
    print("Chatterbox non ancora pronto (la voce di Giuseppe non c'e'), riprovo tra 10 secondi...")
    time.sleep(10)
else:
    sys.exit("La voce di Giuseppe non e' disponibile: controlla che il container eco-chatterbox sia acceso.")

print(f"{len(frasi)} frasi da leggere con la voce di {VOCE}")
inizio = time.time()
for i, frase in enumerate(frasi, 1):
    file = NUOVI / frase["audio"]
    if file.exists() and file.stat().st_size > 1000 and frequenza(file) == 24000:
        continue
    testo = frase["testo"].replace("*", "")          # gli asterischi del corsivo non si leggono
    # Le frasi cortissime ("No.") Chatterbox non le sa leggere (va in errore e il servizio passa a Riccardo):
    # gliele faccio leggere ripetute ("No. No.") e poi tengo solo la prima, tagliando sulla pausa
    base = testo.rstrip(".!?…")
    varianti = [testo] if len(testo) >= 6 else [f"{testo} {testo}", f"{base}... {base}.", f"{base}, {base}, {base}."]
    for tentativo, variante in enumerate(varianti * 2):
        url = f"{SERVIZIO}?testo={urllib.parse.quote(variante)}&voce={VOCE}"
        try:
            with urllib.request.urlopen(url, timeout=300) as risposta:
                file.write_bytes(risposta.read())
        except Exception as errore:
            print(f"  frase {i}: errore ({errore}), riprovo...")
            time.sleep(5)
            continue
        if frequenza(file) == 24000:                 # 24000 Hz = Giuseppe; 16000 = Riccardo (Chatterbox in errore)
            if variante != testo:
                tieni_solo_la_prima(file)
            break
        print(f"  frase {i}: l'ha letta Riccardo, provo in un altro modo...")
        file.unlink(missing_ok=True)
        time.sleep(3)
    else:
        sys.exit(f"Frase {i} non riuscita con la voce di Giuseppe: Chatterbox e' acceso?")
    # ogni 20 frasi controllo che Chatterbox sia ancora acceso (altrimenti arriverebbe Riccardo)
    if i % 20 == 0 and not giuseppe_pronto():
        file.unlink(missing_ok=True)
        sys.exit("Chatterbox si e' spento: riaccendilo e rilancia lo script, riparte da qui.")
    minuti = (time.time() - inizio) / 60
    print(f"[{i}/{len(frasi)}] {minuti:.1f} min · {testo[:60]}")

# Tutte pronte: le ripulisco come l'audiolibro (via silenzi, fruscii e rumori in fondo),
# aggiungo una piccola pausa dopo ogni frase e prendono il posto di quelle vecchie
sys.path.insert(0, str(Path(__file__).resolve().parent))
import audiolibro_giuseppe as a  # noqa: E402
import subprocess  # noqa: E402

pausa = a.silenzio(0.4, NUOVI)
for frase in frasi:
    pulita = a.uniforma(NUOVI / frase["audio"])
    lista = NUOVI / "lista.txt"
    lista.write_text(f"file '{pulita.as_posix()}'\nfile '{pausa.as_posix()}'\n", encoding="utf-8")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lista),
                    "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "64k",
                    str(CARTELLA / "audio" / frase["audio"])], check=True)
print("Fatto! Ora il capitolo 1 lo legge Giuseppe con la voce nuova. Puoi cancellare la cartella public/demo/audio-giuseppe.")
