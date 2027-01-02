import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useMetaPagina } from '../hooks/useMetaPagina'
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

// Carica tutte le immagini di un livello (e quelle di Giuseppino)
function caricaImmagini(livello) {
  const nomi = {}
  for (const dir of Object.keys(DIREZIONI)) {
    nomi[`fermo_${dir}`] = `/gioco/giuseppino/fermo_${dir}.png`
    for (let i = 0; i < 3; i++) nomi[`cammina_${dir}_${i}`] = `/gioco/giuseppino/cammina_${dir}_${i}.png`
  }
  nomi.paura = '/gioco/giuseppino/paura.png'
  const cartella = `/gioco/${livello.cartella}`
  for (const n of [livello.muro, livello.pavimento, livello.portaChiusa, livello.portaAperta, ...livello.nemico, ...new Set(livello.oggetti)]) {
    nomi[n] = `${cartella}/${n}.png`
  }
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

// Prepara un livello nuovo: labirinto, porta, oggetti e nemico
// Sul telefono in verticale il labirinto si gira: piu' alto che largo
function misure(livello) {
  const verticale = typeof window !== 'undefined' && window.innerWidth < 700 && window.innerHeight > window.innerWidth
  return verticale ? { righe: livello.righeTelefono, colonne: livello.colonneTelefono } : { righe: livello.righe, colonne: livello.colonne }
}

function creaLivello(livello) {
  const { righe, colonne } = misure(livello)
  const mappa = aggiungiScorciatoie(generaLabirinto(righe, colonne), livello.scorciatoie)
  const ingresso = { riga: 1, colonna: 1 }
  const libere = caselleLibere(mappa, ingresso).sort((a, b) => b.distanza - a.distanza)

  // La porta: nel quarto di caselle piu' lontane dall'ingresso
  const lontane = libere.slice(0, Math.max(1, Math.floor(libere.length / 4)))
  const porta = lontane[Math.floor(Math.random() * lontane.length)]

  // Il nemico parte dall'angolo opposto
  const nemico = libere.find((l) => l.riga >= righe - 3 && l.colonna >= colonne - 3 && !(l.riga === porta.riga && l.colonna === porta.colonna)) || libere[1]

  // Gli oggetti: sparsi, lontani dall'ingresso e mai uno sopra l'altro
  const occupate = [porta, nemico]
  const candidate = libere.filter((l) => l.distanza >= 4).sort(() => Math.random() - 0.5)
  const oggetti = []
  for (const tipo of livello.oggetti) {
    const posto = candidate.find((p) => !occupate.some((o) => Math.abs(o.riga - p.riga) + Math.abs(o.colonna - p.colonna) < 3))
    if (!posto) break
    occupate.push(posto)
    oggetti.push({ tipo, riga: posto.riga, colonna: posto.colonna, preso: false })
  }

  return {
    righe,
    colonne,
    mappa,
    ingresso,
    porta: { riga: porta.riga, colonna: porta.colonna },
    oggetti,
    g: { da: { ...ingresso }, a: { ...ingresso }, t: 1, dir: 'giu' },
    n: { partenza: { riga: nemico.riga, colonna: nemico.colonna }, da: { riga: nemico.riga, colonna: nemico.colonna }, a: { riga: nemico.riga, colonna: nemico.colonna }, t: 1, attesa: 1500 },
  }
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

  const [numLivello, setNumLivello] = useState(0)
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

    function aggiorna(dt) {
      const s = statoRef.current
      if (!s || faseRef.current !== 'gioco') return

      // Giuseppino
      const g = s.g
      g.t += dt / PASSO_MS
      if (g.t >= 1) {
        g.da = { ...g.a }
        // arrivato in una casella: raccoglie, esce, o continua a camminare
        s.oggetti.forEach((o) => {
          if (!o.preso && o.riga === g.a.riga && o.colonna === g.a.colonna) {
            o.preso = true
            setRaccolti(s.oggetti.filter((x) => x.preso).length)
          }
        })
        if (g.a.riga === s.porta.riga && g.a.colonna === s.porta.colonna) {
          faseRef.current = 'vinto'
          setFase('vinto')
          return
        }
        const dir = premutoRef.current
        if (dir) {
          g.dir = dir
          const p = DIREZIONI[dir]
          const r = g.a.riga + p.riga
          const c = g.a.colonna + p.colonna
          if (libera(s, r, c)) {
            g.a = { riga: r, colonna: c }
            g.t = 0
          } else g.t = 1
        } else g.t = 1
      }

      // L'ombra: segue Giuseppino (ogni tanto si distrae)
      const n = s.n
      if (n.attesa > 0) {
        n.attesa -= dt
      } else {
        n.t += dt / livello.passoNemico
        if (n.t >= 1) {
          n.da = { ...n.a }
          const bersaglio = g.t < 1 ? g.a : g.da
          const dist = distanze(s.mappa, bersaglio, [s.porta])
          const vicine = Object.values(DIREZIONI)
            .map((p) => ({ riga: n.a.riga + p.riga, colonna: n.a.colonna + p.colonna }))
            .filter((v) => libera(s, v.riga, v.colonna, true))
          if (vicine.length) {
            let scelta
            if (Math.random() < livello.distrazione) scelta = vicine[Math.floor(Math.random() * vicine.length)]
            else scelta = vicine.sort((x, y) => dist[x.riga][x.colonna] - dist[y.riga][y.colonna])[0]
            n.a = scelta
            n.t = 0
          }
        }
      }

      // Preso?
      const pg = interpola(g)
      const pn = interpola(n)
      if (Math.abs(pg.riga - pn.riga) + Math.abs(pg.colonna - pn.colonna) < 0.7) {
        s.vite -= 1
        faseRef.current = s.vite <= 0 ? 'perso' : 'preso'
        setVite(s.vite)
        setFase(faseRef.current)
      }
    }

    function disegnaSprite(img, colonna, riga, altezza, alzata = 0) {
      if (!img) return
      const h = altezza
      const w = (img.width / img.height) * h
      ctx.drawImage(img, colonna * C + C / 2 - w / 2, riga * C + C - h + 2 - alzata, w, h)
    }

    function disegna(ora) {
      const s = statoRef.current
      const im = immaginiRef.current
      ctx.fillStyle = '#120c08'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      if (!s) return

      // Pavimento e muri
      s.mappa.forEach((riga, r) =>
        riga.forEach((cella, c) => {
          const img = cella === 1 ? im[livello.muro] : im[livello.pavimento]
          if (img) ctx.drawImage(img, c * C, r * C, C, C)
          else {
            ctx.fillStyle = cella === 1 ? '#4a2e16' : '#3a2a1c'
            ctx.fillRect(c * C, r * C, C, C)
          }
          // l'ombra che lo scaffale fa sul pavimento: da' profondita'
          if (cella === 0 && s.mappa[r - 1]?.[c] === 1) {
            const sf = ctx.createLinearGradient(0, r * C, 0, r * C + C * 0.35)
            sf.addColorStop(0, 'rgba(0,0,0,0.55)')
            sf.addColorStop(1, 'rgba(0,0,0,0)')
            ctx.fillStyle = sf
            ctx.fillRect(c * C, r * C, C, C * 0.35)
          }
        }),
      )

      const aperta = s.oggetti.every((o) => o.preso)


      // Giuseppino: cammina se si sta muovendo
      const g = s.g
      const pg = interpola(g)
      let img
      if (faseRef.current === 'preso' || faseRef.current === 'perso') img = im.paura
      else if (g.t < 1) img = im[`cammina_${g.dir}_${[0, 1, 2, 1][Math.floor(ora / 110) % 4]}`]
      else img = im[`fermo_${g.dir}`]

      // Il buio della biblioteca: si vede solo la luce della candela attorno a Giuseppino
      const cx = pg.colonna * C + C / 2
      const cy = pg.riga * C + C / 2
      const raggio = C * (livello.luce + Math.sin(ora / 180) * 0.12 + Math.sin(ora / 67) * 0.05)
      const pn = interpola(s.n)

      // chi e' piu' in basso si disegna dopo (sta davanti)
      const personaggi = [
        { y: pg.riga, fn: () => disegnaSprite(img, pg.colonna, pg.riga, C * 1.15) },
      ]
      personaggi.sort((a, b) => a.y - b.y).forEach((p) => p.fn())

      const buio = ctx.createRadialGradient(cx, cy, raggio * 0.35, cx, cy, raggio)
      buio.addColorStop(0, 'rgba(255,190,110,0.10)')
      buio.addColorStop(0.55, 'rgba(10,6,14,0.25)')
      buio.addColorStop(1, 'rgba(6,4,10,0.72)')
      ctx.fillStyle = buio
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // La porta chiusa, velata: si intravede da lontano
      if (!aperta) {
        ctx.globalAlpha = 0.75
        disegnaSprite(im[livello.portaChiusa], s.porta.colonna, s.porta.riga, C * 1.15)
        ctx.globalAlpha = 1
      }

      // Gli oggetti galleggiano e brillano un po' anche al buio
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

      // La porta aperta fa luce anche nel buio
      if (aperta) {
        const px = s.porta.colonna * C + C / 2
        const py = s.porta.riga * C + C / 2
        const luce = ctx.createRadialGradient(px, py, 2, px, py, C * 1.6)
        luce.addColorStop(0, 'rgba(80,240,210,0.55)')
        luce.addColorStop(1, 'rgba(80,240,210,0)')
        ctx.fillStyle = luce
        ctx.fillRect(px - C * 2, py - C * 2, C * 4, C * 4)
        disegnaSprite(im[livello.portaAperta], s.porta.colonna, s.porta.riga, C * 1.15)
      }

      // L'ombra si vede anche al buio (sono i suoi occhi che brillano)
      ctx.globalAlpha = 0.9
      const fotogramma = livello.nemico[Math.floor(ora / 160) % livello.nemico.length]
      disegnaSprite(im[fotogramma], pn.colonna, pn.riga, C * 1.2, 4 + Math.sin(ora / 250) * 3)
      ctx.globalAlpha = 1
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

  // Preso dall'ombra: un attimo di paura, poi si riparte dall'ingresso
  useEffect(() => {
    if (fase !== 'preso') return
    const t = setTimeout(() => {
      const s = statoRef.current
      s.g = { da: { ...s.ingresso }, a: { ...s.ingresso }, t: 1, dir: 'giu' }
      s.n.da = { ...s.n.partenza }
      s.n.a = { ...s.n.partenza }
      s.n.t = 1
      s.n.attesa = 1500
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
          {livello.nomeOggetti}: {raccolti}/{totale}
          {raccolti === totale && ' · la porta è aperta!'}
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
              {pronto ? 'Gioca' : 'Accendo le candele…'}
            </button>
          </div>
        )}

        {fase === 'vinto' && (
          <div className="gioco-velo" data-testid="gioco-vinto">
            <img src="/gioco/giuseppino/vittoria.png" alt="" className="gioco-velo-img" />
            <h2>Ce l'ha fatta!</h2>
            <p>{livello.vittoria}</p>
            {prossimo ? (
              <button type="button" className="btn gioco-btn" onClick={() => { setNumLivello(numLivello + 1); setFase('inizio') }}>
                Livello {numLivello + 2}: {prossimo.nome}
              </button>
            ) : (
              <p className="gioco-prossimo">Il prossimo livello è il mare. Giuseppino sta ancora imparando a nuotare: torna presto.</p>
            )}
            <button type="button" className="btn gioco-btn gioco-btn-secondario" onClick={inizia}>
              Rigioca
            </button>
          </div>
        )}

        {fase === 'perso' && (
          <div className="gioco-velo" data-testid="gioco-perso">
            <img src="/gioco/giuseppino/sconfitta.png" alt="" className="gioco-velo-img" />
            <h2>L'ombra l'ha preso</h2>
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
