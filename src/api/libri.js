// Versione del sito: niente backend. Il primo capitolo e' gia' diviso in pagine e frasi
// in public/demo/pagine/N.json (creati con tools/prepara_capitolo.py), con un mp3 per frase.
import { DEMO } from '../dati/sito'
import { registraAudio } from './voce'

const BASE = '/demo'

// L'unico libro della demo, nella stessa forma del LibroDto del progetto completo
export async function elencoLibri() {
  return [{ id: DEMO.libroId, titolo: DEMO.titolo, nomeFile: 'capitolo-1', numeroPagine: 8, dataCaricamento: null }]
}

/**
 * Una pagina del capitolo: { libroId, numero, totalePagine, frasi: [{ numero, testo, audio }] }
 * La voce non serve: gli mp3 sono gia' pronti (voce Riccardo di Piper).
 */
export async function paginaLibro(id, numero) {
  const risposta = await fetch(`${BASE}/pagine/${numero}.json`)
  if (!risposta.ok) {
    throw new Error(`Pagina ${numero} non trovata: la prova comprende solo il primo capitolo`)
  }
  const pagina = await risposta.json()
  pagina.frasi.forEach((f) => registraAudio(f.testo, `${BASE}/audio/${f.audio}`))
  return pagina
}
