import { Navigate, Route, Routes } from 'react-router'
import Navbar from './components/Navbar'
import Autore from './pages/Autore'
import Home from './pages/Home'
import Lettura from './pages/Lettura'
import { DEMO } from './dati/sito'

function App() {
  return (
    <>
      {/* La navbar c'e' su tutte le pagine */}
      <Navbar />

      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/autore" element={<Autore />} />
          {/* La prova del lettore: c'e' solo il primo capitolo */}
          <Route path={`/libri/${DEMO.libroId}`} element={<Lettura />} />
          {/* Qualsiasi altro indirizzo torna alla pagina principale */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App
