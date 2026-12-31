"""
Audiolibro completo di «Il silenzio verde acqua» con la voce clonata di Giuseppe (Chatterbox).
Legge i capitoli revisionati, li fa leggere frase per frase al servizio voce di Eco_Nel_Silenzio
e alla fine unisce tutto in UN mp3 per capitolo, con le pause giuste.

Il testo NON esce dal PC: online andranno solo gli mp3 e i tempi delle pagine (file .json senza frasi).

Come si usa:
  1. Avvia Eco_Nel_Silenzio come al solito:
       docker start eco-chatterbox eco-piper eco-rabbitmq
       cd "C:\\Users\\stell\\Desktop\\ultimi progetti\\Eco_Nel_Silenzio\\voce"
       ./mvnw spring-boot:run
     Controlla: curl.exe http://localhost:8082/api/voce/voci  -> deve esserci "giuseppe" con "clonata":true
  2. Dalla cartella Giuseppe_Incarbone_Sito:
       python tools\\audiolibro_giuseppe.py          (tutti i capitoli dal 2 al 13)
       python tools\\audiolibro_giuseppe.py 2        (solo il capitolo 2)
       python tools\\audiolibro_giuseppe.py 2 3 4    (i capitoli 2, 3 e 4)
  3. Se si interrompe, rilancialo con gli stessi numeri: le frasi gia' fatte non le rifa'.

Risultato in audiolibro\\ (NON va su GitHub, e' nel .gitignore):
  capitolo-02.mp3   l'audio completo del capitolo
  capitolo-02.json  numero, titolo, durata e i secondi in cui inizia ogni foglio (per far girare le pagine)
  _frasi\\02\\       gli mp3 di ogni frase (servono per riprendere; si possono cancellare alla fine)

Serve ffmpeg nel PATH (lo stesso che usa il servizio voce).
Tempo: circa 1,5-2 ore per capitolo sulla RTX 2050.
"""
import json
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

CAPITOLI = Path(r"C:\Users\stell\Desktop\documenti\LIBRO PUH\Libro-finale\Capitoli_revisionati")
USCITA = Path(__file__).resolve().parent.parent / "audiolibro"
SERVIZIO = "http://localhost:8082/api/voce"
VOCE = "giuseppe"

CARATTERI_PER_FOGLIO = 650          # come nel lettore del sito: un foglio = ~650 caratteri
PAUSA = {"frase": 0.35, "paragrafo": 0.8, "scena": 1.8, "titolo": 1.5}   # secondi di silenzio dopo


# ---------------------------------------------------------------- testo -> frasi
def frasi_di(riga):
    """Spezza un paragrafo in frasi, dopo . ! ? … » seguiti da spazio e maiuscola."""
    parti = re.split(r'(?<=[.!?…»])\s+(?=[«A-ZÀÈÉÌÒÙ(])', riga)
    frasi = []
    for p in (p.strip() for p in parti):
        if not p:
            continue
        # pezzi senza lettere (es. "2.") Chatterbox non li sa leggere: li attacco alla frase prima
        if frasi and len(re.sub(r"[^A-Za-zÀ-ÿ]", "", p)) < 3:
            frasi[-1] += " " + p
        else:
            frasi.append(p)
    return frasi


def leggi_capitolo(numero):
    """[(testo da leggere, pausa dopo)], titolo del capitolo."""
    righe = (CAPITOLI / f"Capitolo_{numero:02d}_revisionato.txt").read_text(encoding="utf-8").splitlines()
    righe = [r.strip() for r in righe]
    titolo = righe[1]
    pezzi = [(f"Capitolo {numero}. {titolo}.", "titolo")]
    for riga in righe[2:]:
        if not riga or riga.startswith("¹ "):          # righe vuote e note a pie' di pagina: non si leggono
            continue
        if riga.replace(" ", "") == "***":              # cambio di scena
            if pezzi:
                pezzi[-1] = (pezzi[-1][0], "scena")
            continue
        riga = riga.replace("*", "").replace("¹", "")   # corsivi e richiami alle note
        frasi = frasi_di(riga)
        for i, f in enumerate(frasi):
            pezzi.append((f, "paragrafo" if i == len(frasi) - 1 else "frase"))
    return pezzi, titolo


# ---------------------------------------------------------------- servizio voce
def giuseppe_pronto():
    try:
        with urllib.request.urlopen(f"{SERVIZIO}/voci", timeout=20) as r:
            return any(v["nome"] == VOCE and v.get("clonata") for v in json.loads(r.read())["voci"])
    except Exception:
        return False


def aspetta_giuseppe():
    for _ in range(90):                                # fino a 15 minuti
        if giuseppe_pronto():
            return
        print("Chatterbox non ancora pronto (la voce di Giuseppe non c'e'), riprovo tra 10 secondi...")
        time.sleep(10)
    sys.exit("La voce di Giuseppe non e' disponibile: controlla che il container eco-chatterbox sia acceso.")


def frequenza(file):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", str(file)],
                         capture_output=True, text=True).stdout.strip()
    return int(out) if out.isdigit() else 0


def sintesi(testo, file):
    """Fa leggere la frase a Giuseppe. Se Chatterbox si e' spento, il servizio voce risponde con Riccardo
    (Piper, 16000 Hz invece di 24000): quel file lo butto, aspetto che Chatterbox torni e riprovo."""
    base = testo.rstrip(".!?…»")
    da_provare = [testo] * 5
    while da_provare:
        variante = da_provare.pop(0)
        url = f"{SERVIZIO}/sintesi?testo={urllib.parse.quote(variante)}&voce={VOCE}"
        try:
            with urllib.request.urlopen(url, timeout=600) as risposta:
                file.write_bytes(risposta.read())
        except Exception as errore:
            print(f"  errore ({errore}), riprovo tra 5 secondi...")
            time.sleep(5)
            continue
        if frequenza(file) == 24000:
            if variante != testo:
                tieni_solo_la_prima(file)
            return
        file.unlink(missing_ok=True)
        if giuseppe_pronto() and len(testo) < 12 and variante == testo:
            # Chatterbox e' acceso ma non sa leggere una frase cosi' corta: la ripeto e poi taglio
            print("  frase troppo corta per Chatterbox: la faccio leggere ripetuta e tengo la prima")
            da_provare = [f"{testo} {testo}", f"{base}... {base}.", f"{base}, {base}, {base}."] * 2
        elif not giuseppe_pronto():
            print("  questa frase l'ha letta Riccardo: Chatterbox non risponde. Aspetto che torni...")
            aspetta_giuseppe()
    sys.exit("Una frase non e' riuscita: il servizio voce e Chatterbox sono accesi? Rilancia lo script, riparte da qui.")


# ---------------------------------------------------------------- audio
def durata(file):
    """Durata vera, decodificando l'audio (la stima veloce di ffprobe sugli mp3 a volte sbaglia)."""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(file), "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ore, minuti, secondi = re.findall(r"time=(\d+):(\d+):([\d.]+)", err)[-1]
    return int(ore) * 3600 + int(minuti) * 60 + float(secondi)


def silenzio(secondi, cartella):
    file = cartella / f"silenzio_{secondi}.mp3"
    if not file.exists():
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                        "-t", str(secondi), "-codec:a", "libmp3lame", "-b:a", "64k", str(file)], check=True)
    return file


def tratti_di_voce(file, soglia=-40, minimo=0.15):
    """[(inizio, fine)] dei pezzi in cui si sente qualcosa, dal silencedetect di ffmpeg."""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(file), "-af",
                          f"silencedetect=n={soglia}dB:d={minimo}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    totale = durata(file)
    silenzi = []
    for riga in err.splitlines():
        if "silence_start" in riga:
            silenzi.append([float(riga.split("silence_start: ")[1]), totale])
        elif "silence_end" in riga and silenzi:
            silenzi[-1][1] = float(riga.split("silence_end: ")[1].split()[0])
    tratti, t = [], 0.0
    for inizio, fine in silenzi:
        if inizio > t:
            tratti.append((t, inizio))
        t = fine
    if t < totale:
        tratti.append((t, totale))
    return tratti


def toni_bassi_meno_alti(file, inizio, fine):
    """Quanto i toni bassi (sotto 1000 Hz) superano gli alti (sopra 3000 Hz), in dB.
    La voce ha i bassi molto piu' forti (10-17 dB); un fruscio no (sotto 6 dB, spesso negativo)."""
    def media(filtro):
        err = subprocess.run(["ffmpeg", "-hide_banner", "-ss", f"{inizio:.3f}", "-to", f"{fine:.3f}", "-i", str(file),
                              "-af", f"{filtro},volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
        trovato = re.search(r"mean_volume: (-?[\d.]+) dB", err)
        return float(trovato.group(1)) if trovato else -99.0
    return media("lowpass=f=1000") - media("highpass=f=3000")


def tieni_solo_la_prima(file):
    """Di "No. No." tiene solo il primo "No.": taglia alla prima pausa."""
    tratti = tratti_di_voce(file, minimo=0.12)
    if len(tratti) < 2:
        return
    corto = file.with_name(file.stem + "_corto.mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(file), "-t", f"{tratti[0][1] + 0.1:.3f}",
                    "-codec:a", "libmp3lame", "-b:a", "64k", str(corto)], check=True)
    corto.replace(file)


def uniforma(file):
    """Ripulisce una frase e la porta a 24000 Hz mono (se una l'ha letta Riccardo e' a 16000 Hz).
    - toglie il silenzio prima e dopo (le pause giuste le mettiamo noi);
    - toglie i "rumori" che Chatterbox a volte lascia in fondo: pezzetti corti e staccati dopo la fine
      della frase (fruscii, respiri, mezze sillabe);
    - accorcia le pause lunghe in mezzo alla frase (piu' di 0,7 s diventano 0,5 s).
    """
    pulita = file.with_name(file.stem + "_pulita.mp3")
    if pulita.exists():
        return pulita
    tratti = tratti_di_voce(file)
    if not tratti:
        tratti = [(0.0, durata(file))]
    # in fondo: via i pezzi che non sono voce. Sono rumore se:
    #   - durano meno di 0,2 s, oppure meno di 0,8 s e sono staccati da una pausa di almeno 0,45 s;
    #   - oppure (fino a 1,5 s) sono un fruscio: pochi toni bassi rispetto agli alti
    while len(tratti) > 1:
        inizio, fine = tratti[-1]
        corto = fine - inizio
        if (corto < 0.2 or (corto < 0.8 and inizio - tratti[-2][1] >= 0.45)
                or (corto < 1.5 and toni_bassi_meno_alti(file, inizio, fine) < 6)):
            tratti.pop()
        else:
            break
    inizio = max(0.0, tratti[0][0] - 0.05)
    fine = tratti[-1][1] + 0.12
    filtro = (f"afade=t=out:st={max(0.0, fine - inizio - 0.08):.3f}:d=0.08,"
              "silenceremove=stop_periods=-1:stop_duration=0.7:stop_threshold=-42dB:stop_silence=0.5")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{inizio:.3f}", "-to", f"{fine:.3f}",
                    "-i", str(file), "-af", filtro, "-ac", "1", "-ar", "24000",
                    "-codec:a", "libmp3lame", "-b:a", "64k", str(pulita)], check=True)
    return pulita


def fai_capitolo(numero):
    pezzi, titolo = leggi_capitolo(numero)
    cartella = USCITA / "_frasi" / f"{numero:02d}"
    cartella.mkdir(parents=True, exist_ok=True)
    print(f"\n=== Capitolo {numero}: {titolo} ({len(pezzi)} frasi) ===")

    inizio = time.time()
    for i, (testo, _) in enumerate(pezzi, 1):
        file = cartella / f"{i:04d}.mp3"
        if file.exists() and file.stat().st_size > 1000 and frequenza(file) == 24000:
            continue
        sintesi(testo, file)
        print(f"[{numero:02d} · {i}/{len(pezzi)}] {(time.time() - inizio) / 60:.1f} min · {testo[:60]}")

    # unisco frasi e pause in un solo mp3, e segno dove inizia ogni foglio
    elenco, fogli, tempo, caratteri = [], [0.0], 0.0, 0
    for i, (testo, pausa) in enumerate(pezzi, 1):
        if caratteri > 0 and caratteri + len(testo) > CARATTERI_PER_FOGLIO:
            fogli.append(round(tempo, 2))
            caratteri = 0
        caratteri += len(testo) + 1
        frase = uniforma(cartella / f"{i:04d}.mp3")
        pausa_file = silenzio(PAUSA[pausa], cartella)
        elenco += [frase, pausa_file]
        tempo += durata(frase) + PAUSA[pausa]

    lista = cartella / "lista.txt"
    lista.write_text("".join(f"file '{f.as_posix()}'\n" for f in elenco), encoding="utf-8")
    mp3 = USCITA / f"capitolo-{numero:02d}.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lista),
                    "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "64k", str(mp3)], check=True)

    # le durate dei singoli mp3 sono un po' approssimate: riporto i tempi dei fogli alla durata vera
    totale = durata(mp3)
    fogli = [round(t * totale / tempo, 2) for t in fogli]
    info = {"numero": numero, "titolo": titolo, "durata": round(totale, 2), "fogli": fogli}
    (USCITA / f"capitolo-{numero:02d}.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Capitolo {numero} pronto: {mp3.name}, {info['durata'] / 60:.0f} minuti, {len(fogli)} fogli")


if __name__ == "__main__":
    numeri = [int(n) for n in sys.argv[1:]] or list(range(2, 14))
    USCITA.mkdir(exist_ok=True)
    aspetta_giuseppe()
    for n in numeri:
        fai_capitolo(n)
    print("\nFatto! Gli mp3 sono nella cartella audiolibro.")
