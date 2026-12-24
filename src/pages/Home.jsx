import { Link } from 'react-router'
import { AUTORE, DEMO, LIBRO, TRAMA, etaAutore } from '../dati/sito'
import '../styles/Home.css'

/**
 * La pagina principale: il romanzo, dove comprarlo, la prova del lettore e l'autore.
 * Tutti i testi e i link vengono da dati/sito.js.
 */
export default function Home() {
  const eta = etaAutore()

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
        <h2>Ascolta il primo capitolo</h2>
        <p>
          Apri il libro e lascia che una voce te lo legga, una frase alla volta, con le immagini
          d'atmosfera che scorrono accanto. La prova comprende solo il primo capitolo,
          «{DEMO.sottotitolo}».
        </p>
        <Link to={`/libri/${DEMO.libroId}`} className="btn btn-leggi-grande" data-testid="home-apri-lettore">
          ❦ Apri il primo capitolo
        </Link>
        <p className="home-nota">
          Voce sintetica Riccardo (Piper). Funziona meglio con il volume acceso e da computer.
        </p>
      </section>

      {/* --- Il video del lettore completo --- */}
      <section className="pannello home-video" data-testid="home-video">
        <h2>Eco nel Silenzio, il lettore completo</h2>
        <p>
          Il lettore è un progetto di Stella Marucelli: carica un PDF, lo divide in pagine e frasi e lo fa
          leggere da una voce narrante, anche con le voci clonate dei lettori. Nel video, tutto quello che fa.
        </p>
        <video className="home-video-player" src={DEMO.video} poster="/video/poster.jpg" controls preload="metadata" playsInline>
          Il tuo browser non riesce a mostrare il video.
        </video>
      </section>

      {/* --- L'autore --- */}
      <section className="pannello home-autore" data-testid="home-autore">
        <img src={AUTORE.foto} alt={`Foto di ${AUTORE.nome}`} className="home-foto-autore" width="800" height="800" />
        <div>
          <h2>L'autore</h2>
          {AUTORE.bio.map((paragrafo) => (
            <p key={paragrafo.slice(0, 20)}>{paragrafo.replace('{ETA}', eta)}</p>
          ))}
        </div>
      </section>

      <footer className="home-piede">
        <p>
          © {new Date().getFullYear()} {AUTORE.nome} · «{LIBRO.titolo}» è pubblicato in autonomia su Amazon.
        </p>
        <p>
          Sito e lettore realizzati da Stella Marucelli ·{' '}
          <a href={DEMO.repository} target="_blank" rel="noopener noreferrer">il codice del progetto</a>
        </p>
      </footer>
    </div>
  )
}
