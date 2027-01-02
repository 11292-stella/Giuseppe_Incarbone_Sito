// I livelli del gioco di Giuseppino.
// Per aggiungerne uno: mettete le immagini in public/gioco/<cartella>/ e copiate un blocco qui sotto.
export const LIVELLI = [
  {
    nome: 'La biblioteca',
    cartella: 'biblioteca',
    muro: 'scaffale',
    pavimento: 'pavimento',
    portaChiusa: 'porta_chiusa',
    portaAperta: 'porta_aperta',
    nemico: ['ombra_0', 'ombra_1', 'ombra_2', 'ombra_3'],
    // cosa c'e' da raccogliere (i nomi delle immagini)
    oggetti: ['zolletta', 'zolletta', 'zolletta', 'zolletta', 'sabbia', 'diario'],
    nomeOggetti: 'Oggetti',
    righe: 13, // DISPARI
    colonne: 17, // DISPARI
    righeTelefono: 15, // sul telefono in verticale (DISPARI)
    colonneTelefono: 11,
    scorciatoie: 14, // muri abbattuti in piu': piu' strade per seminare l'ombra
    passoNemico: 340, // millisecondi per casella: piu' e' alto, piu' l'ombra e' lenta
    distrazione: 0.2, // quante volte su 10 l'ombra sbaglia strada (0.2 = 2 su 10)
    luce: 3.8, // quanto e' grande la luce della candela (in caselle)
    intro: [
      'Giuseppino si è perso in biblioteca. Di nuovo.',
      "Raccogli le zollette di zucchero, il bicchiere di sabbia e il diario: solo così la porta si apre. E occhio all'ombra: lei non si perde mai.",
    ],
    vittoria: "Tutte le zollette, la sabbia e il diario. Le ha contate tre volte, ovviamente. Sbagliando.",
    sconfitta: "Giuseppino giura che stava andando dalla parte giusta. Non è vero.",
  },
]
