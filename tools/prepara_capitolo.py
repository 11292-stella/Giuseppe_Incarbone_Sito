"""Divide il capitolo 1 in pagine e frasi e genera un mp3 per frase con Piper (voce Riccardo)."""
import json, re, subprocess, sys, wave, hashlib
from pathlib import Path
from piper import PiperVoice
from piper.config import SynthesisConfig

testo_file, modello, uscita = map(Path, sys.argv[1:4])
CARATTERI_PAGINA = 1800
righe = [r.strip() for r in testo_file.read_text(encoding="utf-8").splitlines() if r.strip()]
righe = righe[2:]  # via "CAPITOLO 1" e il titolo: li mostra la copertina della demo

def frasi_di(riga):
    # spezza dopo . ! ? … seguiti da spazio e maiuscola/«, senza spezzare dentro le parentesi
    parti = re.split(r'(?<=[.!?…»])\s+(?=[«A-ZÀÈÉÌÒÙ(])', riga)
    return [p.strip() for p in parti if p.strip()]

pagine, corrente, lung = [], [], 0
for riga in righe:
    for f in frasi_di(riga):
        if corrente and lung + len(f) > CARATTERI_PAGINA:
            pagine.append(corrente); corrente, lung = [], 0
        corrente.append(f); lung += len(f) + 1
if corrente: pagine.append(corrente)

voce = PiperVoice.load(str(modello))
cfg = SynthesisConfig(length_scale=1.1, noise_scale=0.5)
(uscita / "audio").mkdir(parents=True, exist_ok=True)
(uscita / "pagine").mkdir(parents=True, exist_ok=True)
freq = voce.config.sample_rate
for n, frasi in enumerate(pagine, 1):
    dto = {"libroId": 1, "numero": n, "totalePagine": len(pagine), "frasi": []}
    for i, f in enumerate(frasi, 1):
        nome = hashlib.sha1(f.encode()).hexdigest()[:12] + ".mp3"
        mp3 = uscita / "audio" / nome
        if not mp3.exists():
            wav = Path("/tmp/frase.wav")
            with wave.open(str(wav), "wb") as w:
                voce.synthesize_wav(f.replace("«", "").replace("»", ""), w, syn_config=cfg)
            filtro = f"asetrate={int(freq*0.92)},aresample={freq}"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", filtro,
                            "-codec:a", "libmp3lame", "-q:a", "4", str(mp3)], check=True)
        dto["frasi"].append({"numero": i, "testo": f, "audio": nome})
    (uscita / "pagine" / f"{n}.json").write_text(json.dumps(dto, ensure_ascii=False), encoding="utf-8")
    print("pagina", n, len(frasi), "frasi")
