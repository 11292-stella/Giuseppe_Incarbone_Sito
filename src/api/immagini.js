// Versione del sito: il catalogo delle atmosfere e' in public/atmosfere, l'elenco in public/demo.
async function leggi(percorso) {
  const risposta = await fetch(percorso)
  if (!risposta.ok) throw new Error(`Errore ${risposta.status} nel caricare ${percorso}`)
  return risposta.json()
}

// Tutti i temi, in ordine: [{ nome, titolo, descrizione, idealePer, ordine, immagini }]
export function elencoTemi() {
  return leggi('/demo/temi.json')
}

// Le immagini di un tema: [{ nome, url }]
export function immaginiTema(tema) {
  return leggi(`/demo/tema-${encodeURIComponent(tema)}.json`)
}
