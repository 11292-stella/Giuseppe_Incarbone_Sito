"""
Prova lunga della voce di Giuseppe: un brano del capitolo 2 (circa un minuto), letto frase per frase
e unito con le stesse pause dell'audiolibro.

Comandi (servizio voce di Eco_Nel_Silenzio acceso):
  python tools\\prova_lunga.py
  start audiolibro\\prova\\prova_lunga.mp3
"""
import sys
import subprocess
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import audiolibro_giuseppe as a  # noqa: E402  (stesse funzioni dell'audiolibro)

PARAGRAFI = [
    'Le dico che in questi ultimi giorni sto cercando di fare mente locale, e di ricordare anche i dettagli più sfumati.',
    'Lei gira per un attimo il volto, guardandomi con penetrante intensità; il mio cuore accelera i battiti per un secondo e riprende il suo naturale ritmo non appena distoglie lo sguardo.',
    '«Devo ricordare cosa ho fatto, per capire chi sono.»',
    'Momentaneo silenzio tra di noi.',
    'Nonostante i suoi occhi siano proiettati altrove, sento che mi sta guardando.',
    '«Mi servono anche i tuoi ricordi, il tuo punto di vista, così, se scopriamo che sono pazzo, puoi chiudermi in manicomio.»',
    'Si avvicina a me con flemmatica dolcezza.',
    "Sento la sua spalla sfiorare la mia e mi dà una delicata pacca punitiva sul petto. Sorride un secondo e sposta la sua mano dal petto al mio volto. Un'onda di calore si propaga dal mio viso lungo tutto il corpo. E con ostentata sicurezza risponde che sarei davvero pazzo a credere di esserlo.",
    'Le ombre si sono ormai poggiate in ogni dove, come una tovaglia di seta su un tavolo. E noi ci nascondiamo in esse, liberi dalle pastoie della vita materiale, sogniamo un futuro tutto nostro...',
]

cartella = a.USCITA / "prova" / "lunga"
cartella.mkdir(parents=True, exist_ok=True)
a.aspetta_giuseppe()

pezzi = []
for paragrafo in PARAGRAFI:
    frasi = a.frasi_di(paragrafo)
    pezzi += [(f, "paragrafo" if i == len(frasi) - 1 else "frase") for i, f in enumerate(frasi)]

elenco = []
for i, (testo, pausa) in enumerate(pezzi, 1):
    file = cartella / f"{i:02d}.mp3"
    if not file.exists():
        a.sintesi(testo, file)
        print(f"[{i}/{len(pezzi)}] {testo[:70]}")
    elenco += [a.uniforma(file), a.silenzio(a.PAUSA[pausa], cartella)]

lista = cartella / "lista.txt"
lista.write_text("".join(f"file '{f.as_posix()}'\n" for f in elenco), encoding="utf-8")
uscita = a.USCITA / "prova" / "prova_lunga.mp3"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lista),
                "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "64k", str(uscita)], check=True)
print(f"Fatto: {uscita} ({a.durata(uscita):.0f} secondi)")
