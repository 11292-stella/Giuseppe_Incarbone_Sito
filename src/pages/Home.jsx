import { Link } from 'react-router'
import { AUTORE, DEMO, LIBRO, TRAMA } from '../dati/sito'
import '../styles/Home.css'
import { useMetaPagina } from '../hooks/useMetaPagina'

/**
 * La pagina principale: il romanzo, dove comprarlo, la prova del lettore e l'autore.
 * Tutti i testi e i link vengono da dati/sito.js.
 */
export default function Home() {
  useMetaPagina('/')
  return (
    <div className="home" data-testid="home">
      {/* --- Il libro --- */}
      <section className="pannello home-libro" data-testid="home-libro">
        <img
          src={LIBRO.copertina}
          alt={`Copertina di «${LIBRO.titolo}» di ${LIBRO.autore}`}
          className="home-copertina"
          width="700"
          height="1120"
        />

        <div className="home-libro-testo">
          <p className="home-occhiello">Il romanzo d'esordio di {LIBRO.autore}</p>
          <h1 className="home-titolo">{LIBRO.titolo}</h1>
          <p className="home-citazione">{LIBRO.citazione}</p>

          {TRAMA.map((paragrafo) => (
            <p key={paragrafo.slice(0, 20)}>{paragrafo}</p>
          ))}

          <div className="home-acquisto" data-testid="home-acquisto">
            <a className="btn btn-amazon" href={LIBRO.linkCartaceo} target="_blank" rel="noopener noreferrer" data-testid="link-cartaceo">
              Copertina flessibile · {LIBRO.prezzoCartaceo}
            </a>
            <a className="btn btn-amazon" href={LIBRO.linkEbook} target="_blank" rel="noopener noreferrer" data-testid="link-ebook">
              eBook Kindle · {LIBRO.prezzoEbook}
            </a>
          </div>
          <p className="home-nota">
            Disponibile su Amazon · {LIBRO.pagine} pagine
            {LIBRO.inclusoKindleUnlimited && ' · eBook incluso in Kindle Unlimited'}
          </p>
        </div>
      </section>

      {/* --- La prova del lettore --- */}
      <section className="pannello home-prova" data-testid="home-prova">
        <h2>Prima di comprarlo, ascoltalo</h2>
        <p>
          Lo so, comprare un libro a scatola chiusa è come accettare la minestra calda ad agosto:
          un atto di fede. Allora facciamo così: il primo capitolo, «{DEMO.sottotitolo}», te lo regalo.
          E non devi nemmeno leggerlo: te lo leggo io, mentre le pagine girano da sole.
        </p>
        <Link to={`/libri/${DEMO.libroId}`} className="btn btn-leggi-grande" data-testid="home-apri-lettore">
          ❦ Apri il primo capitolo
        </Link>
        <p className="home-nota">
          Alza il volume. Si sente meglio da computer, ma anche dal telefono fa la sua figura.
        </p>
      </section>

      <footer className="home-piede">
        <p>
          © {new Date().getFullYear()} {AUTORE.nome} · «{LIBRO.titolo}» è disponibile su Amazon,
          in copertina flessibile ed eBook Kindle.
        </p>
      </footer>
    </div>
  )
}
