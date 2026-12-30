import { Link } from 'react-router'
import ScriviAGiuseppe from '../components/ScriviAGiuseppe'
import Social from '../components/Social'
import { AUTORE, LIBRO, etaAutore } from '../dati/sito'
import '../styles/Home.css'
import { useMetaPagina } from '../hooks/useMetaPagina'

/**
 * La pagina dell'autore: /autore
 * Foto, biografia (l'eta' si aggiorna da sola), il pulsante per scrivergli e i suoi profili.
 */
export default function Autore() {
  useMetaPagina('/autore')
  const eta = etaAutore()

  return (
    <div className="home" data-testid="pagina-autore">
      <section className="pannello autore-pagina">
        <img src={AUTORE.foto} alt={`Foto di ${AUTORE.nome}`} className="autore-foto-grande" width="800" height="800" />
        <h1 className="home-titolo">{AUTORE.nome}</h1>
        <p className="home-occhiello">Autore de «{LIBRO.titolo}»</p>

        <div className="autore-bio">
          {AUTORE.bio.map((paragrafo) => (
            <p key={paragrafo.slice(0, 20)}>{paragrafo.replace('{ETA}', eta)}</p>
          ))}
        </div>

        <Link to="/" className="btn btn-leggi-grande" data-testid="autore-libro">
          ❦ Scopri il libro
        </Link>
      </section>

      <ScriviAGiuseppe />

      <Social />
    </div>
  )
}
