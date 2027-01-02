import { Link, NavLink } from 'react-router'
import logo from '../assets/logo.png'
import '../styles/Navbar.css'
import { LIBRO } from '../dati/sito'

// NavLink aggiunge da solo "active" (e aria-current="page") quando l'indirizzo corrisponde
function classeLink({ isActive }) {
  return isActive ? 'nav-link active' : 'nav-link'
}

/**
 * Barra in alto: logo, nome del progetto e link alle sezioni.
 * Base: navbar responsive di Bootstrap 5.3, stile in styles/Navbar.css.
 * I link usano React Router: si cambia pagina senza ricaricare l'app.
 */
export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-eco" data-testid="navbar">
      <div className="container">
        {/* Logo e nome: riportano alla libreria */}
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <img src={logo} alt="Logo di Eco nel Silenzio" className="logo-eco" />
          Giuseppe Incarbone
        </Link>

        {/* Pulsante "hamburger": compare solo sugli schermi piccoli */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menuPrincipale"
          aria-controls="menuPrincipale"
          aria-expanded="false"
          aria-label="Apri il menu"
        >
          <span className="navbar-toggler-icon" />
        </button>

        {/* I link: su schermi piccoli si aprono con il pulsante */}
        <div className="collapse navbar-collapse" id="menuPrincipale">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              {/* end: attivo solo su "/" esatto */}
              <NavLink to="/" end className={classeLink} data-testid="nav-libro">
                Il libro
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/autore" className={classeLink} data-testid="nav-autore">
                L'autore
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/libri/1" className={classeLink} data-testid="nav-prova">
                Ascolta il capitolo 1
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/gioca" className={classeLink} data-testid="nav-gioco">
                Gioca con Giuseppino
              </NavLink>
            </li>
            <li className="nav-item">
              <a className="nav-link" href={LIBRO.linkCartaceo} target="_blank" rel="noopener noreferrer" data-testid="nav-amazon">
                Compra su Amazon
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}