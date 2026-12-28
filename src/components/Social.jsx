import { Link } from 'react-router'
import { SOCIAL } from '../dati/sito'
import IconaSocial from './IconaSocial'
import '../styles/Social.css'

/**
 * Dove trovare Giuseppe. I profili senza link (non ancora creati) portano alla pagina principale
 * e hanno il cartellino "presto". I link si cambiano in dati/sito.js.
 */
export default function Social() {
  return (
    <section className="pannello social" data-testid="social">
      <h2>Dove trovarmi</h2>
      <p>Mi trovate anche qui. In alcuni posti non ci sono ancora: sto arrivando, ma con calma.</p>

      <ul className="social-elenco">
        {SOCIAL.map((s) => (
          <li key={s.nome}>
            {s.link ? (
              <a className="social-voce" href={s.link} target="_blank" rel="noopener noreferrer" data-testid={`social-${s.nome}`}>
                <IconaSocial nome={s.nome} />
                <strong>{s.nome}</strong>
                {s.descrizione && <small>{s.descrizione}</small>}
              </a>
            ) : (
              <Link className="social-voce social-presto" to="/" data-testid={`social-${s.nome}`}>
                <IconaSocial nome={s.nome} />
                <strong>{s.nome}</strong>
                <small>presto</small>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
