# Il silenzio verde acqua · sito di Giuseppe Incarbone

<!--
Comandi da terminale (dalla cartella del progetto):

  npm install            # la prima volta
  npm run dev            # sito in locale: http://localhost:5173
  npm run build          # crea la cartella dist (quella che pubblica Vercel)
  npm run preview        # prova la build in locale: http://localhost:4173
  npm run lint           # controllo del codice

Rigenerare il capitolo 1 (solo se cambia il testo), con Python:
  pip install piper-tts
  python tools/prepara_capitolo.py tools/Capitolo_01.txt tools/modello/it_IT-riccardo-x_low.onnx public/demo
-->

Sito promozionale del romanzo *Il silenzio verde acqua* di Giuseppe Incarbone, nato come copia
leggera di **Eco nel Silenzio**, il lettore a microservizi di Stella Marucelli.

## Cosa c'è

- **Pagina del libro** (`/`): copertina, trama, link Amazon (copertina flessibile ed eBook Kindle),
  biografia e foto dell'autore, video del lettore completo.
- **Prova del lettore** (`/libri/1`): il primo capitolo letto dalla voce Riccardo (Piper),
  con le frasi evidenziate, le pagine che girano e le atmosfere.

## Com'è fatto

È solo frontend (React 19 + Vite + Bootstrap), senza backend:

| Nel progetto completo                 | Qui                                                  |
|---------------------------------------|------------------------------------------------------|
| servizio libri (PDF → pagine e frasi) | `public/demo/pagine/N.json`, già divise              |
| servizio voce (Piper al volo + cache) | `public/demo/audio/*.mp3`, generati prima con Piper  |
| servizio immagini (catalogo temi)     | `public/atmosfere/` e `public/demo/temi.json`        |
| voci clonate (Chatterbox, GPU)        | non incluse: si vedono nel video                     |

Le chiamate restano in `src/api/` con le stesse funzioni del progetto completo, così i componenti
del lettore sono quasi identici. Testi e link del sito sono tutti in `src/dati/sito.js`.

Solo il primo capitolo è pubblico: l'eBook è in KDP Select, che permette di mostrare al massimo il 10% del libro.
