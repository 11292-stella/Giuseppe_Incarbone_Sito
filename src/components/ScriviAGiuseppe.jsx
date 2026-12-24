import { AUTORE, WHATSAPP } from '../dati/sito'
import '../styles/ScriviAGiuseppe.css'

/**
 * Un riquadro in stile chat: cliccando si apre WhatsApp (app o web) con il messaggio già scritto.
 * Niente API: e' un link wa.me. Se nei dati manca il numero, il riquadro non c'e'.
 */
export default function ScriviAGiuseppe() {
  if (!WHATSAPP.numero) return null

  const link = `https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(WHATSAPP.messaggio)}`

  return (
    <section className="pannello scrivi" data-testid="scrivi-a-giuseppe">
      <h2>Scrivimi</h2>
      <p>
        Ti è piaciuto? Ti ha fatto arrabbiare? Hai capito chi è Maria prima di me?
        Dimmelo pure, rispondo io. Di solito. Se non sto mangiando la minestra.
      </p>

      <div className="scrivi-chat" aria-hidden="true">
        <div className="scrivi-testata">
          <img src={AUTORE.foto} alt="" className="scrivi-avatar" />
          <div>
            <strong>{AUTORE.nome}</strong>
            <small>di solito risponde</small>
          </div>
        </div>
        <div className="scrivi-messaggi">
          <p className="scrivi-fumetto scrivi-fumetto-suo">
            Ciao! Hai ascoltato il primo capitolo? Raccontami tutto.
          </p>
          <p className="scrivi-fumetto scrivi-fumetto-tuo">{WHATSAPP.messaggio}…</p>
        </div>
      </div>

      <a className="btn btn-whatsapp" href={link} target="_blank" rel="noopener noreferrer" data-testid="link-whatsapp">
        Scrivi a Giuseppe su WhatsApp
      </a>
    </section>
  )
}
