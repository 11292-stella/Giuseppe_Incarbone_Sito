// I dati del sito in un posto solo: per cambiare un link o un testo basta modificare questo file.

export const LIBRO = {
  titolo: 'Il silenzio verde acqua',
  autore: 'Giuseppe Incarbone',
  citazione: '«Faccio sempre il pagliaccio perché dentro sono troppo serio.»',
  copertina: '/img/copertina.jpg',
  pagine: 378,
  // Copertina flessibile: la pagina del libro su Amazon
  linkCartaceo: 'https://www.amazon.it/dp/B0HX5VYWZN',
  prezzoCartaceo: '14,90 €',
  // eBook Kindle: la pagina dell'ebook su Amazon
  linkEbook: 'https://www.amazon.it/dp/B0HX6N7HSB',
  prezzoEbook: '8,99 €',
  inclusoKindleUnlimited: true,
}

// La trama: un paragrafo per elemento (dalla descrizione Amazon)
export const TRAMA = [
  "Un'isola del Sud, 2005. Giuseppe ricorda il 1992, i suoi dodici anni. Frantuma zollette di zucchero tra i denti e conta ogni cosa (gradini, capelli, baci, persino le zollette). Mentre tiene tra le mani quello che crede un bicchiere di sabbia del Nilo, viene sommerso dal verde acqua degli occhi di una bambina sorridente. Maria. Colei che non parla, ma che ama ascoltarlo. La sua Stella Maris.",
  "Quell'anno, nei suoi sogni, incontra una voce che sale da un vortice d'acqua e un'ombra emersa da un pozzo, che lo costringeranno a fare cose che nessuno può comprendere: rubare, rompere, non fare nulla quando bisognerebbe fare tutto. Senza saperne il motivo, dovrà obbedire.",
  "E come se non bastasse, qualcosa che lo osserva da sempre abbandona il buio da cui proviene per eclissare la sua luce. Vuole divorare il suo passato e bere la sua paura. Giuseppe può fare solo una cosa: ricordare.",
  'Il diario di lui è la spada, il romanzo di lei lo scudo.',
]

export const AUTORE = {
  nome: 'Giuseppe Incarbone',
  foto: '/img/giuseppe.jpg',
  // Data di nascita, per calcolare l'età da sola ogni anno (anno-mese-giorno)
  nascita: '1985-01-05',
  bio: [
    "Giuseppe Incarbone è nato su un'isola del Sud Italia, a cinque ore di volo dall'equatore. Da piccolo era un bambino quasi muto; ha iniziato a parlare a scuola, quando è stato costretto dagli insegnanti a rispondere all'appello. Per anni ha soddisfatto il volere di alcuni dèi pagani, ha contato tutto quello che gli passava per la testa, ha viaggiato dentro buchi neri uscendone indenne e, alla fine, in età adulta, ha smesso di nuovo di parlare per iniziare a scrivere. Questo è il suo primo romanzo.",
    // {ETA} viene sostituito con l'età calcolata dalla data di nascita
    "Forse tutto questo è vero. O forse l'ho sognato stanotte e mi sono confuso. Di sicuro c'è solo una cosa: mi chiamo Giuseppe, ho {ETA} anni (maledizione, speravo meno) e sono del Capricorno.",
  ],
}

export const WHATSAPP = {
  // Il numero di Giuseppe con il prefisso, solo cifre, senza + e senza spazi (es. '393331234567').
  // Finché è vuoto, il riquadro WhatsApp non compare sul sito.
  numero: '393283588371',
  // Il messaggio già scritto che trova chi apre la chat
  messaggio: 'Ciao Giuseppe, ho ascoltato il primo capitolo de «Il silenzio verde acqua» e ',
}

// I profili di Giuseppe. Con il link vuoto ('') il pulsante porta alla pagina principale e mostra "presto".
export const SOCIAL = [
  { nome: 'Goodreads', descrizione: 'aggiungi il libro alla tua lista', link: 'https://www.goodreads.com/author/show/75181507.Giuseppe_Incarbone' },
  { nome: 'aNobii', descrizione: 'la libreria dei lettori italiani', link: 'https://www.anobii.com/it/013c4cd5e3b7437059/profile/activity' },
  { nome: 'Instagram', descrizione: 'foto, storie e novità sul libro', link: 'https://www.instagram.com/giuseppe_incarbone_aeterno/' },
  { nome: 'TikTok', descrizione: 'brevi video dal romanzo', link: '' },
  { nome: 'Facebook', descrizione: 'notizie e due chiacchiere', link: '' },
  { nome: 'YouTube', descrizione: 'i capitoli letti ad alta voce', link: '' },
  { nome: 'LinkedIn', descrizione: 'il mio lato serio', link: '' },
]

export const DEMO = {
  // Il libro della prova: solo il primo capitolo
  libroId: 1,
  titolo: 'Il silenzio verde acqua · Capitolo 1',
  sottotitolo: 'La sabbia del Nilo',
}

// L'età di oggi dalla data di nascita
export function etaAutore(oggi = new Date()) {
  const [a, m, g] = AUTORE.nascita.split('-').map(Number)
  let eta = oggi.getFullYear() - a
  const compleannoPassato = oggi.getMonth() + 1 > m || (oggi.getMonth() + 1 === m && oggi.getDate() >= g)
  if (!compleannoPassato) eta--
  return eta
}
