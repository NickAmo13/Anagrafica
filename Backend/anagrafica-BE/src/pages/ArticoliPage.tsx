import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import env from '../environments/env';

interface Articolo {
  id: number;
  nome: string;
  description: string;
  prezzo: number;
  immagine?: string;
}

interface FormData {
  nome: string;
  description: string;
  prezzo: string;
  immagine: string;
}

export default function ArticoliPage() {
  const [articoli, setArticoli] = useState<Articolo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // form aggiungi
  const [showAddForm, setShowAddForm] = useState(false);
  const [addData, setAddData] = useState<FormData>({ nome: '', description: '', prezzo: '', immagine: '' });
  const [addError, setAddError] = useState<string | null>(null);
  const [addSaving, setAddSaving] = useState(false);

  // form modifica
  const [editArticolo, setEditArticolo] = useState<Articolo | null>(null);
  const [editData, setEditData] = useState<FormData>({ nome: '', description: '', prezzo: '', immagine: '' });
  const [editError, setEditError] = useState<string | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    fetch(`${env.apiUrl}/api/articoli`)
      .then(res => {
        if (!res.ok) throw new Error('Errore nel caricamento');
        return res.json();
      })
      .then(data => setArticoli(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);
    setAddSaving(true);
    fetch(`${env.apiUrl}/api/articoli`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: addData.nome,
        description: addData.description,
        prezzo: parseFloat(addData.prezzo),
        immagine: addData.immagine || null,
      }),
    })
      .then(res => {
        if (!res.ok) throw new Error('Errore nel salvataggio');
        return res.json();
      })
      .then(nuovo => {
        setArticoli(prev => [...prev, nuovo]);
        setShowAddForm(false);
        setAddData({ nome: '', description: '', prezzo: '', immagine: '' });
      })
      .catch(err => setAddError(err.message))
      .finally(() => setAddSaving(false));
  }

  function openEdit(a: Articolo) {
    setEditArticolo(a);
    setEditData({ nome: a.nome, description: a.description, prezzo: String(a.prezzo), immagine: a.immagine ?? '' });
    setEditError(null);
  }

  function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editArticolo) return;
    setEditError(null);
    setEditSaving(true);
    fetch(`${env.apiUrl}/api/articoli/${editArticolo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: editData.nome,
        description: editData.description,
        prezzo: parseFloat(editData.prezzo),
        immagine: editData.immagine || null,
      }),
    })
      .then(res => {
        if (!res.ok) throw new Error('Errore nel salvataggio');
        return res.json();
      })
      .then(aggiornato => {
        setArticoli(prev => prev.map(a => a.id === aggiornato.id ? aggiornato : a));
        setEditArticolo(null);
      })
      .catch(err => setEditError(err.message))
      .finally(() => setEditSaving(false));
  }

  function handleDelete(id: number) {
    fetch(`${env.apiUrl}/api/articoli/${id}`, { method: 'DELETE' })
      .then(res => {
        if (!res.ok) throw new Error('Errore nella rimozione');
        setArticoli(prev => prev.filter(a => a.id !== id));
      })
      .catch(err => setError(err.message));
  }

  if (loading) return <p className="text-gray-500">Caricamento...</p>;
  if (error) return <p className="text-red-500">Errore: {error}</p>;

  return (
    <div>
      <div className='flex flex-row gap-10 items-start mb-7'>
        <h1 className="text-5xl font-bold text-gray-800">Articoli</h1>
        <a
          href="#"
          onClick={e => { e.preventDefault(); setShowAddForm(true); }}
          className='text-amber-50 font-bold bg-violet-500 rounded-2xl p-4'
        >
          Aggiungi Articolo
        </a>
      </div>

      {/* Modal aggiungi */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Nuovo Articolo</h2>
            <form onSubmit={handleAdd} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input
                  type="text"
                  required
                  value={addData.nome}
                  onChange={e => setAddData(prev => ({ ...prev, nome: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione</label>
                <input
                  type="text"
                  value={addData.description}
                  onChange={e => setAddData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prezzo (€)</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={addData.prezzo}
                  onChange={e => setAddData(prev => ({ ...prev, prezzo: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL Immagine</label>
                <input
                  type="url"
                  value={addData.immagine}
                  onChange={e => setAddData(prev => ({ ...prev, immagine: e.target.value }))}
                  placeholder="https://..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
              {addError && <p className="text-red-500 text-sm">{addError}</p>}
              <div className="flex gap-3 mt-2">
                <button
                  type="submit"
                  disabled={addSaving}
                  className="flex-1 bg-violet-500 text-white font-bold py-2 rounded-lg hover:bg-violet-600 disabled:opacity-50"
                >
                  {addSaving ? 'Salvataggio...' : 'Salva'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAddForm(false); setAddError(null); }}
                  className="flex-1 bg-gray-200 text-gray-700 font-bold py-2 rounded-lg hover:bg-gray-300"
                >
                  Annulla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal modifica */}
      {editArticolo && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Modifica Articolo</h2>
            <form onSubmit={handleEdit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input
                  type="text"
                  required
                  value={editData.nome}
                  onChange={e => setEditData(prev => ({ ...prev, nome: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrizione</label>
                <input
                  type="text"
                  value={editData.description}
                  onChange={e => setEditData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prezzo (€)</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={editData.prezzo}
                  onChange={e => setEditData(prev => ({ ...prev, prezzo: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL Immagine</label>
                <input
                  type="url"
                  value={editData.immagine}
                  onChange={e => setEditData(prev => ({ ...prev, immagine: e.target.value }))}
                  placeholder="https://..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
              {editError && <p className="text-red-500 text-sm">{editError}</p>}
              <div className="flex gap-3 mt-2">
                <button
                  type="submit"
                  disabled={editSaving}
                  className="flex-1 bg-blue-500 text-white font-bold py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
                >
                  {editSaving ? 'Salvataggio...' : 'Aggiorna'}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditArticolo(null); setEditError(null); }}
                  className="flex-1 bg-gray-200 text-gray-700 font-bold py-2 rounded-lg hover:bg-gray-300"
                >
                  Annulla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {articoli.length === 0 ? (
        <p className="text-violet-500 flex justify-center text-2xl">Nessun articolo presente.</p>
      ) : (
        <table className="w-full bg-white rounded shadow text-sm">
          <thead className="bg-gray-200 text-zinc-700">
            <tr>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Immagine</th>
              <th className="p-3 text-left">Nome</th>
              <th className="p-3 text-left">Descrizione</th>
              <th className="p-3 text-left">Prezzo</th>
              <th className="p-0.5 text-center">Aggiorna</th>
              <th className="p-0.5 text-center">Rimuovi</th>
            </tr>
          </thead>
          <tbody>
            {articoli.map(a => (
              <tr key={a.id} className="border-t hover:bg-gray-50">
                <td className="p-3">{a.id}</td>
                <td className="p-3">
                  {a.immagine
                    ? <img src={a.immagine} alt={a.nome} className="h-12 w-12 object-cover rounded" />
                    : <span className="text-gray-400 text-xs">—</span>
                  }
                </td>
                <td className="p-3">{a.nome}</td>
                <td className="p-3">{a.description}</td>
                <td className="p-3">€ {a.prezzo?.toFixed(2)}</td>
                <td className="p-3 text-blue-300">
                  <a
                    href="#"
                    onClick={e => { e.preventDefault(); openEdit(a); }}
                    className='flex justify-center'
                  >
                    <Pencil size={25} />
                  </a>
                </td>
                <td className="p-3 text-red-500">
                  <a
                    href="#"
                    onClick={e => { e.preventDefault(); handleDelete(a.id); }}
                    className='flex justify-center'
                  >
                    <Trash2 size={25} />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
