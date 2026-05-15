import { Routes, Route, Navigate, Link } from 'react-router-dom';
import ArticoliPage from './pages/ArticoliPage';
import OrdiniPage from './pages/OrdiniPage'

function App() {
  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar con link */}
      <nav className="bg-violet-800 text-white px-10 py-4 flex gap-6">
        <Link to="/articoli" className="ml-5 text-xl hover:underline">Articoli</Link>
        <Link to="/ordini" className="text-xl hover:underline">Ordini</Link>
      </nav>

      {/* Routes */}
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/articoli" />} />
          <Route path="/articoli" element={<ArticoliPage />} />
          <Route path="/ordini" element={<OrdiniPage />} />
        </Routes>
      </main>

    </div>
  );
}

export default App;
