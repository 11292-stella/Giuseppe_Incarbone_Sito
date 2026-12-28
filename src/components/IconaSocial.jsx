// Iconcine disegnate a tratto, una per ogni profilo di "Dove trovarmi" (il nome è quello usato in dati/sito.js).
const DISEGNI = {
  // Libro aperto
  Goodreads: <path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5v13" />,
  // Libri sullo scaffale
  aNobii: <path d="M4 4h4v15H4zM8 6.5h4V19H8zM13 7l3.7-1 3.6 12.5-3.7 1zM2.5 21.5h19" />,
  // Fotografia
  Instagram: (
    <>
      <path d="M3 7.5h4L8.8 5h6.4L17 7.5h4V19H3z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  // Nota musicale
  TikTok: (
    <>
      <path d="M9 17.5V5.5l10-2v12" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <circle cx="16.5" cy="15.5" r="2.5" />
    </>
  ),
  // Persone
  Facebook: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-4 2.500-6.500 6.500-6.500s6.500 2.500 6.500 6.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14c2.200.9 3.500 3 3.500 6" />
    </>
  ),
  // Cuffie: i capitoli da ascoltare
  YouTube: <path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14h3.500v6H4zM16.500 14H20v6h-3.500z" />,
  // Valigetta da lavoro
  LinkedIn: <path d="M3 8h18v11.500H3zM8.500 8V5h7v3M3 13h18" />,
}

export default function IconaSocial({ nome }) {
  if (!DISEGNI[nome]) return null
  return (
    <svg className="social-icona" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {DISEGNI[nome]}
    </svg>
  )
}
