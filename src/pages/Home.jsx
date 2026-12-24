import { Link } from 'react-router'
import { AUTORE, DEMO, LIBRO, TRAMA, etaAutore } from '../dati/sito'
import ScriviAGiuseppe from '../components/ScriviAGiuseppe'
import Social from '../components/Social'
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

      {/* --- Il video del lettore completo --- */}
      <section className="pannello home-video" data-testid="home-video">
        <h2>Ti secca leggere? Ti capisco.</h2>
        <p>
          Trecentosettantotto pagine non sono uno scherzo, lo dico io che le ho scritte.
          Se ti secca leggerle puoi sfruttare un'intelligenza artificiale e fartele leggere:
          tu ti sdrai, lei si stanca. Sceglie la voce, gira le pagine, accende pure la luce giusta
          (luna, pioggia, bosco o mare, decidi tu). Nel video vedi come funziona.
        </p>
        <p>
          Io nel frattempo vado a mangiare questa finestra. Volevo dire minestra.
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

      {/* --- Scrivere a Giuseppe su WhatsApp (solo se c'e' il numero in dati/sito.js) --- */}
      <ScriviAGiuseppe />

      {/* --- I profili di Giuseppe --- */}
      <Social />

      <footer className="home-piede">
        <p>
          © {new Date().getFullYear()} {AUTORE.nome} · «{LIBRO.titolo}» è disponibile su Amazon,
          in copertina flessibile ed eBook Kindle.
        </p>
      </footer>
    </div>
  )
}
