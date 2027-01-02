/**
 * Il labirinto del gioco di Giuseppino.
 * La mappa e' una griglia di 1 (muro) e 0 (corridoio).
 * righe e colonne devono essere DISPARI: le caselle dispari sono le stanze.
 */

// Scava un labirinto a caso con l'algoritmo "della talpa" (ricerca in profondita')
export function generaLabirinto(righe, colonne) {
  const mappa = Array.from({ length: righe }, () => Array(colonne).fill(1))
  mappa[1][1] = 0
  const pila = [{ riga: 1, colonna: 1 }]

  while (pila.length > 0) {
    const attuale = pila[pila.length - 1]
    const vicine = [
      { riga: attuale.riga - 2, colonna: attuale.colonna },
      { riga: attuale.riga + 2, colonna: attuale.colonna },
      { riga: attuale.riga, colonna: attuale.colonna - 2 },
      { riga: attuale.riga, colonna: attuale.colonna + 2 },
    ].filter(
      (v) =>
        v.riga > 0 && v.riga < righe - 1 && v.colonna > 0 && v.colonna < colonne - 1 &&
        mappa[v.riga][v.colonna] === 1,
    )
    if (vicine.length === 0) {
      pila.pop()
      continue
    }
    const scelta = vicine[Math.floor(Math.random() * vicine.length)]
    mappa[(attuale.riga + scelta.riga) / 2][(attuale.colonna + scelta.colonna) / 2] = 0
    mappa[scelta.riga][scelta.colonna] = 0
    pila.push(scelta)
  }
  return mappa
}

// Abbatte qualche muro in piu': cosi' ci sono piu' strade e l'ombra si puo' seminare
export function aggiungiScorciatoie(mappa, quante) {
  const righe = mappa.length
  const colonne = mappa[0].length
  let fatte = 0
  let tentativi = 0
  while (fatte < quante && tentativi < 500) {
    tentativi++
    const r = 1 + Math.floor(Math.random() * (righe - 2))
    const c = 1 + Math.floor(Math.random() * (colonne - 2))
    if (mappa[r][c] !== 1) continue
    // Solo i muri tra due stanze (in orizzontale o in verticale)
    const orizzontale = mappa[r][c - 1] === 0 && mappa[r][c + 1] === 0 && mappa[r - 1][c] === 1 && mappa[r + 1][c] === 1
    const verticale = mappa[r - 1][c] === 0 && mappa[r + 1][c] === 0 && mappa[r][c - 1] === 1 && mappa[r][c + 1] === 1
    if (orizzontale || verticale) {
      mappa[r][c] = 0
      fatte++
    }
  }
  return mappa
}

// Quanti passi servono, camminando, da "da" a ogni casella (-1 = non si arriva)
export function distanze(mappa, da, bloccate = []) {
  const righe = mappa.length
  const colonne = mappa[0].length
  const dist = Array.from({ length: righe }, () => Array(colonne).fill(-1))
  const chiusa = (r, c) => bloccate.some((b) => b.riga === r && b.colonna === c)
  dist[da.riga][da.colonna] = 0
  const coda = [da]
  while (coda.length > 0) {
    const { riga, colonna } = coda.shift()
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const r = riga + dr
      const c = colonna + dc
      if (mappa[r]?.[c] === 0 && dist[r][c] === -1 && !chiusa(r, c)) {
        dist[r][c] = dist[riga][colonna] + 1
        coda.push({ riga: r, colonna: c })
      }
    }
  }
  return dist
}

// Tutte le caselle libere, con la loro distanza (in passi) da "da"
export function caselleLibere(mappa, da) {
  const dist = distanze(mappa, da)
  const libere = []
  dist.forEach((riga, r) => riga.forEach((d, c) => d > 0 && libere.push({ riga: r, colonna: c, distanza: d })))
  return libere
}
