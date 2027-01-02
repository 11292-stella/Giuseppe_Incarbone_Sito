// Dopo "vite build": scrive una pagina HTML gia' piena di testo per ogni indirizzo del sito,
// piu' sitemap.xml e robots.txt. Google cosi' legge subito titoli, trama, biografia e link,
// senza aspettare il JavaScript. Chi visita il sito non vede differenze: React poi prende il posto del testo.
//
//   npm run build      (lo lancia da solo, dopo vite build)
//   node scripts/prerender.mjs   (per rifarlo a mano su una dist gia' pronta)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { AUTORE, DEMO, LIBRO, SOCIAL, TRAMA, etaAutore } from '../src/dati/sito.js'
import { PAGINE, SITO_URL } from '../src/dati/seo.js'

const DIST = new URL('../dist/', import.meta.url)
const base = readFileSync(new URL('index.html', DIST), 'utf8')

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const assoluto = (p) => SITO_URL + p

// La "scheda" per Google (JSON-LD): il libro, le sue due edizioni e l'autore
const persona = {
  '@type': 'Person',
  name: AUTORE.nome,
  url: assoluto('/autore'),
  image: assoluto(AUTORE.foto),
  sameAs: SOCIAL.filter((s) => s.link).map((s) => s.link),
}
const libro = {
  '@context': 'https://schema.org',
  '@type': 'Book',
  name: LIBRO.titolo,
  author: persona,
  inLanguage: 'it',
  image: assoluto(LIBRO.copertina),
  url: assoluto('/'),
  description: TRAMA.join(' '),
  workExample: [
    {
      '@type': 'Book',
      bookFormat: 'https://schema.org/Paperback',
      isbn: '9798154265383',
      numberOfPages: LIBRO.pagine,
      url: LIBRO.linkCartaceo,
      offers: { '@type': 'Offer', price: '14.90', priceCurrency: 'EUR', url: LIBRO.linkCartaceo },
    },
    {
      '@type': 'Book',
      bookFormat: 'https://schema.org/EBook',
      url: LIBRO.linkEbook,
      offers: { '@type': 'Offer', price: '8.99', priceCurrency: 'EUR', url: LIBRO.linkEbook },
    },
  ],
}

const linkAmazon = `<p><a href="${LIBRO.linkCartaceo}">Copertina flessibile su Amazon (${esc(LIBRO.prezzoCartaceo)})</a> · <a href="${LIBRO.linkEbook}">eBook Kindle su Amazon (${esc(LIBRO.prezzoEbook)}), incluso in Kindle Unlimited</a></p>`
const menu = `<nav><a href="/">Il libro</a> · <a href="/autore">L'autore</a> · <a href="/libri/${DEMO.libroId}">Ascolta il capitolo 1</a> · <a href="/gioca">Gioca con Giuseppino</a></nav>`

// Il testo di ogni pagina (lo stesso che si vede sul sito, in HTML semplice)
const CONTENUTI = {
  '/': `${menu}
<h1>${esc(LIBRO.titolo)}</h1>
<p>Il romanzo d'esordio di ${esc(LIBRO.autore)}</p>
<p><em>${esc(LIBRO.citazione)}</em></p>
${TRAMA.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${linkAmazon}
<h2>Prima di comprarlo, ascoltalo</h2>
<p>Il primo capitolo, «${esc(DEMO.sottotitolo)}», si ascolta gratis, letto con la voce di Giuseppe: <a href="/libri/${DEMO.libroId}">apri il primo capitolo</a>.</p>`,
  '/autore': `${menu}
<h1>${esc(AUTORE.nome)}</h1>
<img src="${AUTORE.foto}" alt="Foto di ${esc(AUTORE.nome)}" width="800" height="800">
${AUTORE.bio.map((p) => `<p>${esc(p.replace('{ETA}', etaAutore()))}</p>`).join('\n')}
<h2>Dove trovarmi</h2>
<ul>${SOCIAL.filter((s) => s.link).map((s) => `<li><a href="${s.link}">${esc(s.nome)}</a></li>`).join('')}</ul>
<p><a href="/">Scopri «${esc(LIBRO.titolo)}»</a></p>`,
  '/libri/1': `${menu}
<h1>${esc(DEMO.titolo)}: ${esc(DEMO.sottotitolo)}</h1>
<p>Ascolta gratis il primo capitolo de «${esc(LIBRO.titolo)}» di ${esc(LIBRO.autore)}, letto con la sua voce ricreata con l'intelligenza artificiale, in un libro antico che si sfoglia da solo.</p>
${linkAmazon}`,
  '/gioca': `${menu}
<h1>Gioca con Giuseppino</h1>
<p>Giuseppino si è perso in biblioteca. Raccogli le zollette di zucchero, il bicchiere di sabbia e il diario per aprire la porta, e scappa dall'ombra. Poi la spiaggia: conchiglie, uomini deformi, la mano di Incubo e il vortice. Infine la notte sul mare, dove solo la stella di Stella Maris indica la strada. Un mini gioco gratuito di ${esc(LIBRO.autore)}, autore de «${esc(LIBRO.titolo)}».</p>
<p><a href="/">Scopri il libro</a></p>`,
}

function pagina(percorso) {
  const { titolo, descrizione } = PAGINE[percorso]
  const url = assoluto(percorso === '/' ? '/' : percorso)
  const head = `<title>${esc(titolo)}</title>
    <meta name="description" content="${esc(descrizione)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${esc(titolo)}" />
    <meta property="og:description" content="${esc(descrizione)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${assoluto(LIBRO.copertina)}" />
    <meta property="og:type" content="${percorso === '/autore' ? 'profile' : 'book'}" />
    <meta property="og:locale" content="it_IT" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(percorso === '/autore' ? { '@context': 'https://schema.org', ...persona } : libro)}</script>`
  return base
    .replace(/<title>[\s\S]*?<meta property="og:type"[^>]*>/, head)
    .replace('<div id="root"></div>', `<div id="root">${CONTENUTI[percorso]}</div>`)
}

// "/" -> index.html, "/autore" -> autore.html, "/libri/1" -> libri/1.html (Vercel li serve senza .html)
for (const percorso of Object.keys(PAGINE)) {
  const file = new URL(percorso === '/' ? 'index.html' : `${percorso.slice(1)}.html`, DIST)
  mkdirSync(dirname(file.pathname), { recursive: true })
  writeFileSync(file, pagina(percorso))
  console.log('pagina pronta:', percorso)
}

const oggi = new Date().toISOString().slice(0, 10)
writeFileSync(new URL('sitemap.xml', DIST), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(PAGINE).map((p) => `  <url><loc>${assoluto(p === '/' ? '/' : p)}</loc><lastmod>${oggi}</lastmod></url>`).join('\n')}
</urlset>
`)
writeFileSync(new URL('robots.txt', DIST), `User-agent: *
Allow: /
Disallow: /demo/

Sitemap: ${assoluto('/sitemap.xml')}
`)
console.log('sitemap.xml e robots.txt pronti')
