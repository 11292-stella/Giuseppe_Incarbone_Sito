import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useMetaPagina } from '../hooks/useMetaPagina'
import { LIBRO } from '../dati/sito'
import { LIVELLI } from '../dati/livelli'
import { aggiungiScorciatoie, caselleLibere, distanze, generaLabirinto } from '../utils/labirinto'
import '../styles/Gioco.css'

// Lato di una casella nel disegno (poi il CSS rimpicciolisce tutto per il telefono)
const C = 48
const VITE = 3
const PASSO_MS = 170 // quanto ci mette Giuseppino a fare una casella
const DIREZIONI = {
  su: { riga: -1, colonna: 0 },
  giu: { riga: 1, colonna: 0 },
  sinistra: { riga: 0, colonna: -1 },
  destra: { riga: 0, colonna: 1 },
}
const TASTI = {
  ArrowUp: 'su', ArrowDown: 'giu', ArrowLeft: 'sinistra', ArrowRight: 'destra',
  w: 'su', s: 'giu', a: 'sinistra', d: 'destra',
}

// Tutti i nomi di immagine che servono a un livello
function nomiImmagini(livello) {
  const nomi = [livello.muro, livello.pavimento, livello.portaChiusa, livello.portaAperta, ...new Set(livello.oggetti)]
  livello.nemici.forEach((n) => nomi.push(...n.fotogrammi))
  if (livello.mare) nomi.push(livello.mare.muro, livello.mare.pavimento)
  if (livello.decorazioni) nomi.push(...livello.decorazioni.fotogrammi)
  return nomi
}

// Carica le immagini del livello (e quelle di Giuseppino)
function caricaImmagini(livello) {
  const nomi = {}
  for (const dir of Object.keys(DIREZIONI)) {
    nomi[`fermo_${dir}`] = `/gioco/giuseppino/fermo_${dir}.png`
    for (let i = 0; i < 3; i++) nomi[`cammina_${dir}_${i}`] = `/gioco/giuseppino/cammina_${dir}_${i}.png`
  }
  nomi.paura = '/gioco/giuseppino/paura.png'
  // un nome con la barra ("stella/stella_fermo_giu") prende l'immagine da un'altra cartella
  for (const n of nomiImmagini(livello)) nomi[n] = n.includes('/') ? `/gioco/${n}.png` : `/gioco/${livello.cartella}/${n}.png`
  return Promise.all(
    Object.entries(nomi).map(
      ([nome, src]) =>
        new Promise((ok) => {
          const img = new Image()
          img.onload = () => ok([nome, img])
          img.onerror = () => ok([nome, null])
          img.src = src
        }),
    ),
  ).then(Object.fromEntries)
}

// Sul telefono in verticale il labirinto si gira: piu' alto che largo
function misure(livello) {
  const verticale = typeof window !== 'undefined' && window.innerWidth < 700 && window.innerHeight > window.innerWidth
  return verticale ? { righe: livello.righeTelefono, colonne: livello.colonneTelefono } : { righe: livello.righe, colonne: livello.colonne }
}

// Il mare occupa l'angolo in basso a destra, il piu' lontano dall'ingresso
function nelMare(livello, righe, colonne, r, c) {
  if (!livello.mare) return false
  return r / (righe - 1) + c / (colonne - 1) > livello.mare.soglia
}

const stessa = (a, b) => a.riga === b.riga && a.colonna === b.colonna
const fermo = (p) => ({ da: { riga: p.riga, colonna: p.colonna }, a: { riga: p.riga, colonna: p.colonna }, t: 1 })

// Prepara un livello nuovo: labirinto, porta, oggetti e nemici
function creaLivello(livello) {
  const { righe, colonne } = misure(livello)
  const mappa = aggiungiScorciatoie(generaLabirinto(righe, colonne), livello.scorciatoie)
  const ingresso = { riga: 1, colonna: 1 }
  const libere = caselleLibere(mappa, ingresso).sort((a, b) => b.distanza - a.distanza)
  const mare = (p) => nelMare(livello, righe, colonne, p.riga, p.colonna)

  // La porta: nel mare (se c'e') o nel quarto di caselle piu' lontane dall'ingresso
  const nelleOnde = libere.filter(mare)
  const lontane = nelleOnde.length ? nelleOnde.slice(0, 3) : libere.slice(0, Math.max(1, Math.floor(libere.length / 4)))
  const porta = lontane[Math.floor(Math.random() * lontane.length)]

  // I nemici: il primo parte dall'angolo opposto, gli altri sparsi lontano da Giuseppino
  const partenze = []
  const angolo = libere.find((l) => l.riga >= righe - 3 && l.colonna >= colonne - 3 && !stessa(l, porta)) || libere[1]
  partenze.push(angolo)
  const lontaniDaLui = libere.filter((l) => l.distanza > libere[0].distanza / 2 && !stessa(l, porta)).sort(() => Math.random() - 0.5)
  for (let i = 1; i < livello.nemici.length; i++) {
    const posto = lontaniDaLui.find((p) => !partenze.some((o) => Math.abs(o.riga - p.riga) + Math.abs(o.colonna - p.colonna) < 4)) || lontaniDaLui[i]
    partenze.push(posto)
  }
  const nemici = livello.nemici.map((tipo, i) => ({
    tipo,
    partenza: { riga: partenze[i].riga, colonna: partenze[i].colonna },
    ...fermo(partenze[i]),
    attesa: tipo.attesa,
    verso: 1,
  }))

  // Gli oggetti: sparsi, lontani dall'ingresso, mai in mare e mai uno sopra l'altro
  const occupate = [porta, ...partenze]
  const candidate = libere.filter((l) => l.distanza >= 4 && !mare(l)).sort(() => Math.random() - 0.5)
  const oggetti = []
  for (const tipo of livello.oggetti) {
    const posto = candidate.find((p) => !occupate.some((o) => Math.abs(o.riga - p.riga) + Math.abs(o.colonna - p.colonna) < 3))
    if (!posto) break
    occupate.push(posto)
    oggetti.push({ tipo, riga: posto.riga, colonna: posto.colonna, preso: false })
  }

  // I gabbiani (solo decorazione): volano attraverso lo schermo
  const decorazioni = livello.decorazioni
    ? Array.from({ length: livello.decorazioni.quanti }, (_, i) => ({
        x: Math.random() * colonne * C,
        y: (i + 0.5) * ((righe * C) / livello.decorazioni.quanti),
        v: 0.03 + Math.random() * 0.03,
        fase: Math.random() * 1000,
      }))
    : []

  // Le stelle riflesse sul mare (solo nei livelli di notte)
  const stelle = livello.stelle
    ? Array.from({ length: livello.stelle }, () => ({ x: Math.random() * colonne * C, y: Math.random() * righe * C, fase: Math.random() * 6 }))
    : []

  return {
    righe,
    colonne,
    stelle,
    mappa,
    ingresso,
    porta: { riga: porta.riga, colonna: porta.colonna },
    oggetti,
    nemici,
    decorazioni,
    g: { ...fermo(ingresso), dir: 'giu' },
  }
}

// Disegna una stellina a cinque punte
function stellina(ctx, x, y, r, colore) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const raggio = i % 2 === 0 ? r : r * 0.45
    const angolo = -Math.PI / 2 + (i * Math.PI) / 5
    ctx.lineTo(x + Math.cos(angolo) * raggio, y + Math.sin(angolo) * raggio)
  }
  ctx.closePath()
  ctx.fillStyle = colore
  ctx.fill()
}

const interpola = (m) => ({
  riga: m.da.riga + (m.a.riga - m.da.riga) * Math.min(m.t, 1),
  colonna: m.da.colonna + (m.a.colonna - m.da.colonna) * Math.min(m.t, 1),
})

export default function Gioco() {
  useMetaPagina('/gioca')

  const canvasRef = useRef(null)
  const statoRef = useRef(null) // lo stato del gioco che cambia 60 volte al secondo (non fa ridisegnare React)
  const premutoRef = useRef(null) // la direzione tenuta premuta (tastiera o pulsanti)
  const immaginiRef = useRef({})

  // /gioca?livello=2 apre direttamente il secondo livello (comodo per provarlo)
  const [numLivello, setNumLivello] = useState(() => {
    const n = Number(new URLSearchParams(window.location.search).get('livello')) - 1
    return n >= 0 && n < LIVELLI.length ? n : 0
  })
  const [fase, setFase] = useState('inizio') // inizio | gioco | preso | vinto | perso
  const [vite, setVite] = useState(VITE)
  const [raccolti, setRaccolti] = useState(0)
  const [dim, setDim] = useState(() => misure(LIVELLI[0])) // righe e colonne del labirinto in corso
  const [caricato, setCaricato] = useState(-1) // quale livello ha le immagini pronte

  const livello = LIVELLI[numLivello]
  const totale = livello.oggetti.length
  const pronto = caricato === numLivello
  const faseRef = useRef(fase)
  useEffect(() => {
    faseRef.current = fase
  }, [fase])

  // Le immagini del livello
  useEffect(() => {
    caricaImmagini(livello).then((imgs) => {
      immaginiRef.current = imgs
      setCaricato(numLivello)
    })
  }, [livello, numLivello])

  const inizia = useCallback(() => {
    const nuovo = creaLivello(livello)
    statoRef.current = { ...nuovo, vite: VITE }
    setDim({ righe: nuovo.righe, colonne: nuovo.colonne })
    premutoRef.current = null
    setRaccolti(0)
    setVite(VITE)
    faseRef.current = 'gioco'
    setFase('gioco')
  }, [livello])

  // Tastiera: frecce o WASD, si puo' tenere premuto
  useEffect(() => {
    function giu(e) {
      const dir = TASTI[e.key] || TASTI[e.key?.toLowerCase()]
      if (!dir) return
      if (faseRef.current === 'gioco') e.preventDefault()
      premutoRef.current = dir
    }
    function su(e) {
      const dir = TASTI[e.key] || TASTI[e.key?.toLowerCase()]
      if (dir && premutoRef.current === dir) premutoRef.current = null
    }
    window.addEventListener('keydown', giu)
    window.addEventListener('keyup', su)
    return () => {
      window.removeEventListener('keydown', giu)
      window.removeEventListener('keyup', su)
    }
  }, [])

  // Il ciclo del gioco: muove, controlla, disegna
  useEffect(() => {
    if (!pronto) return
    let vivo = true
    let prima = performance.now()
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    function libera(s, r, c, perNemico = false) {
      if (s.mappa[r]?.[c] !== 0) return false
      const suPorta = r === s.porta.riga && c === s.porta.colonna
      const aperta = s.oggetti.every((o) => o.preso)
      if (suPorta && (perNemico || !aperta)) return false
      return true
    }

    function muoviNemico(s, n, dt, bersaglio) {
      if (n.attesa > 0) {
        n.attesa -= dt
        return
      }
      n.t += dt / n.tipo.passo
      if (n.t < 1) return
      n.da = { ...n.a }
      const dist = distanze(s.mappa, bersaglio, [s.porta])
      const vicine = Object.values(DIREZIONI)
        .map((p) => ({ riga: n.a.riga + p.riga, colonna: n.a.colonna + p.colonna }))
        .filter((v) => libera(s, v.riga, v.colonna, true))
      if (!vicine.length) return
      const scelta =
        Math.random() < n.tipo.distrazione
          ? vicine[Math.floor(Math.random() * vicine.length)]
          : vicine.sort((x, y) => dist[x.riga][x.colonna] - dist[y.riga][y.colonna])[0]
      if (scelta.colonna < n.a.colonna) n.verso = -1
      if (scelta.colonna > n.a.colonna) n.verso = 1
      n.a = scelta
      n.t = 0
    }

    function aggiorna(dt) {
      const s = statoRef.current
      if (!s) return
      // i gabbiani volano sempre, anche a gioco fermo
      s.decorazioni.forEach((d) => {
        d.x += d.v * dt
        if (d.x > s.colonne * C + C) d.x = -C
      })
      if (faseRef.current !== 'gioco') return

      // Giuseppino
      const g = s.g
      g.t += dt / PASSO_MS
      if (g.t >= 1) {
        g.da = { ...g.a }
        // arrivato in una casella: raccoglie, esce, o continua a camminare
        s.oggetti.forEach((o) => {
          if (!o.preso && stessa(o, g.a)) {
            o.preso = true
            setRaccolti(s.oggetti.filter((x) => x.preso).length)
          }
        })
        if (stessa(g.a, s.porta)) {
          faseRef.current = 'vinto'
          setFase('vinto')
          return
        }
        const dir = premutoRef.current
        g.t = 1
        if (dir) {
          g.dir = dir
          const p = DIREZIONI[dir]
          const r = g.a.riga + p.riga
          const c = g.a.colonna + p.colonna
          if (libera(s, r, c)) {
            g.a = { riga: r, colonna: c }
            g.t = 0
          }
        }
      }

      // I nemici lo inseguono (ognuno con la sua velocita' e la sua distrazione)
      const bersaglio = g.t < 1 ? g.a : g.da
      s.nemici.forEach((n) => muoviNemico(s, n, dt, bersaglio))

      // Preso?
      const pg = interpola(g)
      const preso = s.nemici.some((n) => {
        const pn = interpola(n)
        return n.attesa <= 0 && Math.abs(pg.riga - pn.riga) + Math.abs(pg.colonna - pn.colonna) < 0.7
      })
      if (preso) {
        s.vite -= 1
        faseRef.current = s.vite <= 0 ? 'perso' : 'preso'
        setVite(s.vite)
        setFase(faseRef.current)
      }
    }

    function disegnaSprite(img, colonna, riga, altezza, alzata = 0, verso = 1) {
      if (!img) return
      const h = altezza
      const w = (img.width / img.height) * h
      const x = colonna * C + C / 2
      const y = riga * C + C + 2 - alzata
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(verso, 1)
      ctx.drawImage(img, -w / 2, -h, w, h)
      ctx.restore()
    }

    function disegnaNemico(n, ora) {
      const fot = n.tipo.fotogrammi
      const pn = interpola(n)
      // mentre aspetta di uscire (la mano dal mare) si vede appena
      ctx.globalAlpha = n.attesa > 0 ? 0.35 : 0.95
      const img = immaginiRef.current[fot[Math.floor(ora / n.tipo.ritmo) % fot.length]]
      disegnaSprite(img, pn.colonna, pn.riga, C * n.tipo.altezza, n.tipo.galleggia ? 4 + Math.sin(ora / 250) * 3 : 0, n.tipo.specchia ? n.verso : 1)
      ctx.globalAlpha = 1
    }

    function disegna(ora) {
      const s = statoRef.current
      const im = immaginiRef.current
      ctx.fillStyle = '#120c08'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      if (!s) return

      // Pavimento e muri (nel mare: acqua e ghiaccio)
      s.mappa.forEach((riga, r) =>
        riga.forEach((cella, c) => {
          const acqua = nelMare(livello, s.righe, s.colonne, r, c)
          const nome = cella === 1 ? (acqua ? livello.mare.muro : livello.muro) : acqua ? livello.mare.pavimento : livello.pavimento
          const img = im[nome]
          if (img) ctx.drawImage(img, c * C, r * C, C, C)
          else {
            ctx.fillStyle = cella === 1 ? '#4a2e16' : '#3a2a1c'
            ctx.fillRect(c * C, r * C, C, C)
          }
          // l'ombra che il muro fa sul pavimento: da' profondita'
          if (cella === 0 && s.mappa[r - 1]?.[c] === 1 && !acqua) {
            const sf = ctx.createLinearGradient(0, r * C, 0, r * C + C * 0.35)
            sf.addColorStop(0, 'rgba(0,0,0,0.5)')
            sf.addColorStop(1, 'rgba(0,0,0,0)')
            ctx.fillStyle = sf
            ctx.fillRect(c * C, r * C, C, C * 0.35)
          }
        }),
      )

      // Il cielo grigio (solo nei livelli all'aperto)
      if (livello.cielo) {
        ctx.fillStyle = livello.cielo
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      const aperta = s.oggetti.every((o) => o.preso)
      const px = s.porta.colonna * C + C / 2
      const py = s.porta.riga * C + C / 2

      // La porta o il vortice: il vortice gira su se stesso, piu' veloce quando e' aperto
      function disegnaPorta(alfa) {
        ctx.globalAlpha = alfa
        const img = im[aperta ? livello.portaAperta : livello.portaChiusa]
        if (livello.vortice && img) {
          const lato = C * 1.6
          ctx.save()
          ctx.translate(px, py)
          ctx.rotate(ora / (aperta ? 700 : 1800))
          ctx.drawImage(img, -lato / 2, -lato / 2, lato, lato)
          ctx.restore()
        } else disegnaSprite(img, s.porta.colonna, s.porta.riga, C * 1.15)
        ctx.globalAlpha = 1
      }

      // Giuseppino: cammina se si sta muovendo
      const g = s.g
      const pg = interpola(g)
      let img
      if (faseRef.current === 'preso' || faseRef.current === 'perso') img = im.paura
      else if (g.t < 1) img = im[`cammina_${g.dir}_${[0, 1, 2, 1][Math.floor(ora / 110) % 4]}`]
      else img = im[`fermo_${g.dir}`]
      const disegnaGiuseppino = () => disegnaSprite(img, pg.colonna, pg.riga, C * 1.15)

      if (livello.vortice) disegnaPorta(1)

      if (livello.buio) {
        // Il buio della biblioteca: si vede solo la luce della candela attorno a Giuseppino
        disegnaGiuseppino()
        const cx = pg.colonna * C + C / 2
        const cy = pg.riga * C + C / 2
        let forza = 1
        if (livello.buio.spegne) {
          // le ombre spengono la luce: piu' sono vicine, piu' si fa buio
          const vicino = Math.min(...s.nemici.map((n) => {
            const pn = interpola(n)
            return Math.hypot(pn.riga - pg.riga, pn.colonna - pg.colonna)
          }))
          forza = 0.55 + 0.45 * Math.min(1, vicino / 4)
        }
        const raggio = C * forza * (livello.buio.luce + Math.sin(ora / 180) * 0.12 + Math.sin(ora / 67) * 0.05)
        const buio = ctx.createRadialGradient(cx, cy, raggio * 0.35, cx, cy, raggio)
        buio.addColorStop(0, 'rgba(255,190,110,0.10)')
        buio.addColorStop(0.55, 'rgba(10,6,14,0.25)')
        buio.addColorStop(1, 'rgba(6,4,10,0.72)')
        ctx.fillStyle = buio
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      // Le stelle riflesse sull'acqua brillano anche al buio
      s.stelle.forEach((st) => {
        ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(ora / 600 + st.fase))
        stellina(ctx, st.x, st.y, 2.5, '#e8f4ff')
      })
      ctx.globalAlpha = 1

      // La guida (Stella Maris) fa una grande luce che si vede da lontano
      if (livello.guida) {
        const alone = ctx.createRadialGradient(px, py, 4, px, py, C * 2.6)
        alone.addColorStop(0, 'rgba(255,240,190,0.45)')
        alone.addColorStop(0.5, 'rgba(90,230,210,0.18)')
        alone.addColorStop(1, 'rgba(90,230,210,0)')
        ctx.fillStyle = alone
        ctx.fillRect(px - C * 3, py - C * 3, C * 6, C * 6)
      }

      // La porta (velata se chiusa, con la sua luce se aperta)
      if (!livello.vortice) disegnaPorta(aperta ? 1 : 0.75)
      if (livello.guida) {
        // la stella sopra la sua testa
        const r = 7 + Math.sin(ora / 300) * 1.5
        stellina(ctx, px, py - C * 0.95, r, '#fff3b0')
      }
      if (aperta) {
        const luce = ctx.createRadialGradient(px, py, 2, px, py, C * 1.6)
        luce.addColorStop(0, 'rgba(80,240,210,0.5)')
        luce.addColorStop(1, 'rgba(80,240,210,0)')
        ctx.fillStyle = luce
        ctx.fillRect(px - C * 2, py - C * 2, C * 4, C * 4)
      }

      // Gli oggetti galleggiano e brillano un po'
      s.oggetti.forEach((o, i) => {
        if (o.preso) return
        const su = Math.sin(ora / 300 + i) * 3
        const ox = o.colonna * C + C / 2
        const oy = o.riga * C + C / 2 - 6
        const alone = ctx.createRadialGradient(ox, oy, 1, ox, oy, C * 0.6)
        alone.addColorStop(0, 'rgba(255,225,150,0.35)')
        alone.addColorStop(1, 'rgba(255,225,150,0)')
        ctx.fillStyle = alone
        ctx.fillRect(ox - C, oy - C, C * 2, C * 2)
        disegnaSprite(im[o.tipo], o.colonna, o.riga, C * 0.62, 8 + su)
      })

      if (livello.buio) {
        // al buio si vedono comunque i nemici (gli occhi che brillano)
        s.nemici.forEach((n) => disegnaNemico(n, ora))
      } else {
        // all'aperto: chi e' piu' in basso sta davanti
        const tutti = [
          { y: pg.riga, fn: disegnaGiuseppino },
          ...s.nemici.map((n) => ({ y: interpola(n).riga, fn: () => disegnaNemico(n, ora) })),
        ]
        tutti.sort((a, b) => a.y - b.y).forEach((p) => p.fn())
      }

      // La stella polare: gira attorno a Giuseppino e indica dove si trova Stella Maris
      if (livello.guida && faseRef.current === 'gioco') {
        const gx = pg.colonna * C + C / 2
        const gy = pg.riga * C + C / 2 - 8
        const ang = Math.atan2(py - gy, px - gx)
        const d = C * 0.85
        ctx.globalAlpha = 0.75 + 0.25 * Math.sin(ora / 200)
        stellina(ctx, gx + Math.cos(ang) * d, gy + Math.sin(ang) * d, 6, '#fff3b0')
        ctx.globalAlpha = 1
      }

      // I gabbiani sopra a tutto
      if (livello.decorazioni) {
        const fot = livello.decorazioni.fotogrammi
        s.decorazioni.forEach((d) => {
          const gab = im[fot[Math.floor((ora + d.fase) / 140) % fot.length]]
          if (!gab) return
          const h = C * 0.75
          const w = (gab.width / gab.height) * h
          ctx.save()
          ctx.translate(d.x, d.y + Math.sin((ora + d.fase) / 500) * 8)
          ctx.rotate(Math.PI / 2) // volano verso destra
          ctx.globalAlpha = 0.9
          ctx.drawImage(gab, -w / 2, -h / 2, w, h)
          ctx.restore()
          ctx.globalAlpha = 1
        })
      }
    }

    function ciclo(ora) {
      if (!vivo) return
      const dt = Math.min(50, ora - prima)
      prima = ora
      aggiorna(dt)
      disegna(ora)
      requestAnimationFrame(ciclo)
    }
    requestAnimationFrame(ciclo)
    return () => {
      vivo = false
    }
  }, [pronto, livello])

  // Preso: un attimo di paura, poi si riparte dall'ingresso
  useEffect(() => {
    if (fase !== 'preso') return
    const t = setTimeout(() => {
      const s = statoRef.current
      s.g = { ...fermo(s.ingresso), dir: 'giu' }
      s.nemici.forEach((n) => {
        Object.assign(n, fermo(n.partenza))
        n.attesa = Math.max(1500, n.tipo.attesa)
      })
      premutoRef.current = null
      faseRef.current = 'gioco'
      setFase('gioco')
    }, 1200)
    return () => clearTimeout(t)
  }, [fase])

  // I pulsanti sul telefono: si tengono premuti come le frecce
  const pulsante = (dir, simbolo, etichetta) => (
    <button
      type="button"
      className={`gioco-freccia gioco-freccia-${dir}`}
      aria-label={etichetta}
      onPointerDown={(e) => {
        e.preventDefault()
        premutoRef.current = dir
      }}
      onPointerUp={() => premutoRef.current === dir && (premutoRef.current = null)}
      onPointerLeave={() => premutoRef.current === dir && (premutoRef.current = null)}
      onPointerCancel={() => premutoRef.current === dir && (premutoRef.current = null)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {simbolo}
    </button>
  )

  const prossimo = LIVELLI[numLivello + 1]
  const vaiAlLivello = (i) => {
    setNumLivello(i)
    setFase('inizio')
  }

  return (
    <section className="gioco" data-testid="pagina-gioco">
      <header className="gioco-testa">
        <h1>Gioca con Giuseppino</h1>
        <p className="gioco-livello">
          Livello {numLivello + 1}: {livello.nome}
        </p>
      </header>

      <div className="gioco-hud" aria-live="polite">
        <span title="Vite">{'❤️'.repeat(Math.max(0, vite))}{'🖤'.repeat(VITE - Math.max(0, vite))}</span>
        <span className="gioco-raccolti">
          {totale > 0 ? `${livello.nomeOggetti}: ${raccolti}/${totale}` : ''}
          {raccolti === totale && `${totale > 0 ? ' · ' : ''}${livello.apertaTesto}`}
        </span>
      </div>

      <div className="gioco-schermo">
        <canvas
          ref={canvasRef}
          width={dim.colonne * C}
          height={dim.righe * C}
          className="gioco-canvas"
          data-testid="gioco-canvas"
        />

        {fase === 'inizio' && (
          <div className="gioco-velo" data-testid="gioco-inizio">
            <img src="/gioco/giuseppino/fermo_giu.png" alt="" className="gioco-velo-img" />
            {livello.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="gioco-comandi">Frecce o WASD sul computer, i pulsanti sul telefono.</p>
            <button type="button" className="btn gioco-btn" onClick={inizia} disabled={!pronto}>
              {pronto ? 'Gioca' : 'Preparo il livello…'}
            </button>
            {numLivello > 0 && (
              <button type="button" className="btn gioco-btn gioco-btn-secondario" onClick={() => vaiAlLivello(0)}>
                Torna al livello 1
              </button>
            )}
          </div>
        )}

        {fase === 'vinto' && (
          <div className="gioco-velo" data-testid="gioco-vinto">
            <img src="/gioco/giuseppino/vittoria.png" alt="" className="gioco-velo-img" />
            <h2>Ce l'ha fatta!</h2>
            <p>{livello.vittoria}</p>
            {prossimo ? (
              <button type="button" className="btn gioco-btn" onClick={() => vaiAlLivello(numLivello + 1)}>
                Livello {numLivello + 2}: {prossimo.nome}
              </button>
            ) : (
              <>
                <p className="gioco-prossimo">{livello.finale}</p>
                <a className="btn gioco-btn" href={LIBRO.linkCartaceo} target="_blank" rel="noopener noreferrer">
                  Scoprilo nel libro
                </a>
              </>
            )}
            <button type="button" className="btn gioco-btn gioco-btn-secondario" onClick={inizia}>
              Rigioca questo livello
            </button>
          </div>
        )}

        {fase === 'perso' && (
          <div className="gioco-velo" data-testid="gioco-perso">
            <img src="/gioco/giuseppino/sconfitta.png" alt="" className="gioco-velo-img" />
            <h2>{livello.presoTitolo}</h2>
            <p>{livello.sconfitta}</p>
            <button type="button" className="btn gioco-btn" onClick={inizia}>
              Riprova
            </button>
          </div>
        )}
      </div>

      <div className="gioco-pulsanti" aria-label="Comandi">
        {pulsante('su', '▲', 'Su')}
        {pulsante('sinistra', '◀', 'Sinistra')}
        {pulsante('destra', '▶', 'Destra')}
        {pulsante('giu', '▼', 'Giù')}
      </div>

      <p className="gioco-piede">
        Giuseppino è la versione tascabile di Giuseppe: più basso, stesso senso dell'orientamento.{' '}
        <Link to="/">Scopri il libro</Link> · <Link to="/libri/1">Ascolta il capitolo 1</Link>
      </p>
    </section>
  )
}
