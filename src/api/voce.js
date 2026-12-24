// Versione del sito: la voce di Riccardo (Piper) e' gia' generata, un mp3 per frase in public/demo/audio.
// Le voci clonate (Chatterbox) e la registrazione della propria voce restano nel progetto completo:
// online servirebbe una scheda video.

const audioDelleFrasi = new Map()

// Lo chiama api/libri.js quando arriva una pagina: testo della frase → indirizzo del suo mp3
export function registraAudio(testo, url) {
  audioDelleFrasi.set(testo, url)
}

// L'indirizzo dell'mp3 di una frase (la voce non conta: c'e' solo Riccardo)
export function urlVoce(testo) {
  return audioDelleFrasi.get(testo) ?? '/demo/audio/non-trovato.mp3'
}

// Solo Riccardo: il selettore delle voci non compare
export async function elencoVoci() {
  return { voci: [{ nome: 'riccardo', titolo: 'Riccardo', clonata: false }], predefinita: 'riccardo' }
}
