import { useEffect } from 'react'
import { PAGINE, SITO_URL } from '../dati/seo'

// Mette nella <head> titolo, descrizione e indirizzo "ufficiale" (canonical) della pagina:
// cambiando pagina dentro il sito, la scheda del browser e i link condivisi restano giusti.
function impostaMeta(selettore, crea, valore) {
  let elemento = document.head.querySelector(selettore)
  if (!elemento) {
    elemento = crea()
    document.head.appendChild(elemento)
  }
  elemento.setAttribute(elemento.tagName === 'LINK' ? 'href' : 'content', valore)
}

export function useMetaPagina(percorso) {
  useEffect(() => {
    const pagina = PAGINE[percorso]
    if (!pagina) return
    const url = SITO_URL + (percorso === '/' ? '/' : percorso)
    document.title = pagina.titolo
    const meta = (attributo, nome) => () => {
      const m = document.createElement('meta')
      m.setAttribute(attributo, nome)
      return m
    }
    impostaMeta('meta[name="description"]', meta('name', 'description'), pagina.descrizione)
    impostaMeta('meta[property="og:title"]', meta('property', 'og:title'), pagina.titolo)
    impostaMeta('meta[property="og:description"]', meta('property', 'og:description'), pagina.descrizione)
    impostaMeta('meta[property="og:url"]', meta('property', 'og:url'), url)
    impostaMeta('link[rel="canonical"]', () => {
      const l = document.createElement('link')
      l.setAttribute('rel', 'canonical')
      return l
    }, url)
  }, [percorso])
}
