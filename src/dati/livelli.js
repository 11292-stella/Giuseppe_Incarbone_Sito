// I livelli del gioco di Giuseppino.
// Per aggiungerne uno: mettete le immagini in public/gioco/<cartella>/ e copiate un blocco qui sotto.
// righe e colonne devono essere DISPARI.
export const LIVELLI = [
  {
    nome: 'La biblioteca',
    cartella: 'biblioteca',
    muro: 'scaffale',
    pavimento: 'pavimento',
    portaChiusa: 'porta_chiusa',
    portaAperta: 'porta_aperta',
    // i nemici: passo = millisecondi per casella (piu' alto = piu' lento),
    // distrazione = quante volte su 10 sbaglia strada (0.2 = 2 su 10), attesa = quanto aspetta prima di partire
    nemici: [
      { fotogrammi: ['ombra_0', 'ombra_1', 'ombra_2', 'ombra_3'], passo: 340, distrazione: 0.2, attesa: 1500, altezza: 1.2, ritmo: 160, galleggia: true },
    ],
    oggetti: ['zolletta', 'zolletta', 'zolletta', 'zolletta', 'sabbia', 'diario'],
    nomeOggetti: 'Oggetti',
    apertaTesto: 'la porta è aperta!',
    righe: 13,
    colonne: 17,
    righeTelefono: 15, // sul telefono in verticale
    colonneTelefono: 11,
    scorciatoie: 14, // muri abbattuti in piu': piu' strade per seminare i nemici
    buio: { luce: 3.8 }, // la luce della candela attorno a Giuseppino (in caselle)
    intro: [
      'Giuseppino si è perso in biblioteca. Di nuovo.',
      "Raccogli le zollette di zucchero, il bicchiere di sabbia e il diario: solo così la porta si apre. E occhio all'ombra: lei non si perde mai.",
    ],
    vittoria: 'Tutte le zollette, la sabbia e il diario. Le ha contate tre volte, ovviamente. Sbagliando.',
    presoTitolo: "L'ombra l'ha preso",
    sconfitta: 'Giuseppino giura che stava andando dalla parte giusta. Non è vero.',
  },
  {
    nome: 'La spiaggia',
    cartella: 'spiaggia',
    muro: 'muretto',
    pavimento: 'sabbia',
    portaChiusa: 'vortice_chiuso',
    portaAperta: 'vortice_aperto',
    vortice: true, // la porta e' il vortice: gira su se stesso
    // l'angolo in basso a destra e' mare: i muri diventano onde, i corridoi ghiaccio
    mare: { soglia: 1.45, muro: 'mare', pavimento: 'ghiaccio' },
    nemici: [
      { fotogrammi: ['mano_0', 'mano_1', 'mano_2', 'mano_3'], passo: 300, distrazione: 0.15, attesa: 4000, altezza: 1.5, ritmo: 220 },
      { fotogrammi: ['deforme_0', 'deforme_1', 'deforme_2', 'deforme_3'], passo: 560, distrazione: 0.45, attesa: 2000, altezza: 1.15, ritmo: 200, specchia: true },
      { fotogrammi: ['deforme_0', 'deforme_1', 'deforme_2', 'deforme_3'], passo: 600, distrazione: 0.5, attesa: 2500, altezza: 1.15, ritmo: 210, specchia: true },
    ],
    oggetti: ['conchiglia_spirale', 'conchiglia_ventaglio', 'conchiglia_madreperla', 'conchiglia_spirale', 'conchiglia_ventaglio', 'conchiglia_madreperla'],
    nomeOggetti: 'Conchiglie',
    apertaTesto: 'il vortice si è aperto!',
    righe: 13,
    colonne: 17,
    righeTelefono: 15,
    colonneTelefono: 11,
    scorciatoie: 16,
    cielo: 'rgba(70, 85, 100, 0.22)', // il cielo grigio sopra la spiaggia
    decorazioni: { fotogrammi: ['gabbiano_0', 'gabbiano_1', 'gabbiano_2', 'gabbiano_3'], quanti: 3 },
    intro: [
      'La spiaggia abbandonata, il cielo grigio, i gabbiani. E una mano enorme che esce dal mare.',
      'Raccogli le conchiglie: appoggiate all\'orecchio fanno sentire il mare. Poi corri sul ghiaccio fino al vortice. Gli uomini deformi sono lenti, la mano no.',
    ],
    vittoria: 'Giuseppino si è buttato nel vortice. Ha chiuso gli occhi, ovviamente. E ha contato fino a tre, sbagliando.',
    presoTitolo: 'Preso!',
    sconfitta: 'Giuseppino dice che la sabbia lo rallentava. Anche la paura, un pochino.',
  },
  {
    nome: 'La notte di Stella Maris',
    cartella: 'spiaggia',
    muro: 'mare', // di notte tutto e' mare: si cammina solo sul ghiaccio
    pavimento: 'ghiaccio',
    portaChiusa: 'stella/stella_fermo_giu', // l'uscita e' lei
    portaAperta: 'stella/stella_fermo_giu',
    guida: true, // la sua luce si vede da lontano e la stellina accanto a Giuseppino indica dov'e'
    nemici: [
      { fotogrammi: ['biblioteca/ombra_0', 'biblioteca/ombra_1', 'biblioteca/ombra_2', 'biblioteca/ombra_3'], passo: 360, distrazione: 0.25, attesa: 2000, altezza: 1.2, ritmo: 160, galleggia: true },
      { fotogrammi: ['biblioteca/ombra_0', 'biblioteca/ombra_1', 'biblioteca/ombra_2', 'biblioteca/ombra_3'], passo: 420, distrazione: 0.35, attesa: 3500, altezza: 1.2, ritmo: 170, galleggia: true },
    ],
    oggetti: [], // niente da raccogliere: basta raggiungerla
    nomeOggetti: '',
    apertaTesto: 'Segui la stella fino a Stella Maris',
    righe: 13,
    colonne: 17,
    righeTelefono: 15,
    colonneTelefono: 11,
    scorciatoie: 18,
    cielo: 'rgba(10, 25, 60, 0.35)', // la notte blu
    buio: { luce: 2.9, spegne: true }, // le ombre, avvicinandosi, spengono la luce
    stelle: 60, // le stelle riflesse sul mare
    intro: [
      'Dopo il vortice, la notte. Giuseppino è sul mare ghiacciato e non vede quasi niente.',
      'Ma da qualche parte c\'è Stella Maris, la stella che guida i naviganti. Segui la stellina: ti indica dov\'è lei. E stai lontano dalle ombre: quando si avvicinano, la luce si spegne.',
    ],
    vittoria: 'Stella Maris l\'ha ritrovato. Come sempre. Giuseppino giura che si era fermato solo un attimo a contare le stelle.',
    presoTitolo: 'Buio pesto',
    sconfitta: 'Le ombre hanno spento la luce. Giuseppino dice che stava andando verso la stella sbagliata. Ce n\'era solo una.',
    finale: 'Il resto della storia? Giuseppe lo sa. Tu lo scopri nel libro.',
  },
]
