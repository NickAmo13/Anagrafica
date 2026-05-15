import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import env from '../environments/env';

interface Articolo {
  id: number;
  nome: string;
  description: string;
  prezzo: number;
  iva: number;
}

interface ArticoloOrdine {
  id: number;
  articolo: Articolo;
  quantita: number;
  prezzoUnitario: number;
  ivaUnitaria: number;
}

interface Ordine {
  id: number;
  data: string;
  corriere: string,
  metodoPagamento: string;
  totale: number;
  articoli: ArticoloOrdine[];
}

export default function OrdiniPage() {
  const [ordini, setOrdini] = useState<Ordine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${env.apiUrl}/api/ordini`)
      .then(res => {
        if (!res.ok) throw new Error('Errore nel caricamento');
        return res.json();
      })
      .then(data => setOrdini(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function formatData(data: string) {
    const d = new Date(data);
    const ora = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    const data_ = d.toLocaleDateString('it-IT');
    return `${ora} - ${data_}`;
  }

  function toggleExpand(id: number) {
    setExpandedId(prev => (prev === id ? null : id));
  }

  function handleDelete(id: number) {
    fetch(`${env.apiUrl}/api/ordini/${id}`, { method: 'DELETE' })
      .then(res => {
        if (!res.ok) throw new Error('Errore nella rimozione');
        setOrdini(prev => prev.filter(a => a.id !== id));
      })
      .catch(err => setError(err.message));
  }

  if (loading) return <p className="text-gray-500">Caricamento...</p>;
  if (error) return <p className="text-red-500">Errore: {error}</p>;

  return (
    <div>
      <h1 className="text-5xl font-bold text-gray-800 mb-7">Ordini</h1>

      {ordini.length === 0 ? (
        <p className="text-violet-500 flex justify-center text-2xl">Nessun ordine ancora presente!</p>
      ) : (
        <table className="w-full bg-white rounded shadow text-sm">
          <thead className="bg-gray-200 text-zinc-700">
            <tr>
              <th className="p-3 w-8"></th>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Data</th>
              <th className="p-3 text-left">Spedizione</th>
              <th className="p-3 text-left">Metodo di pagamento</th>
              <th className="p-3 text-right">Totale</th>
              <th className="w-20 text-center">Annulla</th>
            </tr>
          </thead>
          <tbody>
            {ordini.map(o => (
              <>
                <tr
                  key={o.id}
                  className="border-t hover:bg-gray-50 cursor-pointer select-none"
                  onClick={() => toggleExpand(o.id)}
                >
                  <td className="p-3 text-gray-400">
                    {expandedId === o.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </td>
                  <td className="p-3">{o.id}</td>
                  <td className="p-3">{formatData(o.data)}</td>
                  <td className="p-3">
                    {o.corriere}
                    {
                      parseFloat(o.totale?.toFixed(2)) > 99.99 &&
                        <span className='text-green-500 ml-3'>GRATUITA</span>
                    }
                  </td>
                  <td className="p-3">{o.metodoPagamento}</td>
                  <td className="p-3 text-right font-medium">€ {o.totale?.toFixed(2)}</td>
                  <td className="p-3 text-red-500">
                    <a
                    href="#"
                    onClick={e => { e.preventDefault(); handleDelete(o.id); }}
                    className='flex justify-center'
                    >
                      <Trash2 size={22} />
                    </a>
                  </td>
                </tr>

                {expandedId === o.id && (
                  <tr key={`${o.id}-detail`} className="bg-violet-50">
                    <td colSpan={5} className="px-10 py-4">
                      {(!o.articoli || o.articoli.length === 0) ? (
                        <p className="text-gray-400 text-xs">Nessun articolo in questo ordine.</p>
                      ) : (
                        <table className="w-full text-sm border border-violet-200 rounded">
                          <thead className="bg-violet-100 text-violet-800">
                            <tr>
                              <th className="p-2 text-left">Articolo</th>
                              <th className="p-2 text-right">Prezzo unitario</th>
                              <th className="p-2 text-right">Quantità</th>
                              <th className="p-2 text-right">IVA Inclusa</th>
                              <th className="p-2 text-right">Subtotale</th>
                            </tr>
                          </thead>
                          <tbody>
                            {o.articoli.map(ao => (
                              <tr key={ao.id} className="border-t border-violet-100">
                                <td className="p-2">{ao.articolo?.nome}</td>
                                <td className="p-2 text-right">€ {ao.prezzoUnitario?.toFixed(2)}</td>
                                <td className="p-2 text-right">{ao.quantita}</td>
                                <td className="p-2 text-right">€ {ao.ivaUnitaria?.toFixed(2)}</td>
                                <td className="p-2 text-right font-medium">
                                  € {(ao.prezzoUnitario * ao.quantita).toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
