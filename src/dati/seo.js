// SEO: l'indirizzo del sito e titolo/descrizione di ogni pagina, come li vede Google.
// Li usano sia le pagine React (useMetaPagina) sia lo script scripts/prerender.mjs che, dopo il build,
// scrive una pagina HTML gia' piena di testo per ogni indirizzo (cosi' Google la legge subito).

// Se un giorno prendete un dominio vostro (es. https://www.giuseppeincarbone.it), cambiate solo questa riga
export const SITO_URL = 'https://giuseppeincarbonesito.vercel.app'

export const PAGINE = {
  '/': {
    titolo: 'Il silenzio verde acqua – romanzo di Giuseppe Incarbone | Primo capitolo gratis',
    descrizione:
      "Sicilia, 1992: un bambino che conta tutto, Maria dagli occhi verde acqua e qualcosa nel buio che vuole i suoi ricordi. Il romanzo d'esordio di Giuseppe Incarbone: ascolta gratis il primo capitolo e acquistalo su Amazon.",
  },
  '/autore': {
    titolo: 'Giuseppe Incarbone – l\'autore de «Il silenzio verde acqua»',
    descrizione:
      "Chi è Giuseppe Incarbone, autore siciliano del romanzo «Il silenzio verde acqua»: biografia, contatti e dove trovarlo su Goodreads, aNobii e Instagram.",
  },
  '/libri/1': {
    titolo: 'Ascolta gratis il primo capitolo – Il silenzio verde acqua | Giuseppe Incarbone',
    descrizione:
      "Il primo capitolo de «Il silenzio verde acqua», letto con la voce di Giuseppe Incarbone ricreata con l'intelligenza artificiale, in un libro antico che si sfoglia da solo.",
  },
  '/gioca': {
    titolo: 'Gioca con Giuseppino – il mini gioco de «Il silenzio verde acqua»',
    descrizione:
      "Aiuta Giuseppino a scappare dalla biblioteca buia e dalla spiaggia del sogno, poi a ritrovare Stella Maris nella notte: zollette di zucchero, conchiglie, ombre e una mano che esce dal mare. Il mini gioco gratuito di Giuseppe Incarbone, autore de «Il silenzio verde acqua».",
  },
}
