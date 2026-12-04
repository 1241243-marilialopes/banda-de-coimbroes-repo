'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  UserPlus,
  Trash2,
  Mail,
  Phone,
  Music,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
} from 'lucide-react';

interface InscricaoRow {
  id_inscricao: number;
  nome: string;
  telemovel?: string;
  numero_cc?: string;
  nif?: string;
  data_nascimento?: string;
  email: string;
  nome_instrumento?: string;
  genero?: string;
}

export default function VerInscricoesClient({
  initialInscricoes,
}: {
  initialInscricoes: InscricaoRow[];
}) {
  const router = useRouter();
  const [inscricoes, setInscricoes] = useState<InscricaoRow[]>(initialInscricoes);
  const [search, setSearch] = useState('');
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  function showToast(type: 'success' | 'error', message: string) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  }

  async function handleAprovar(item: InscricaoRow) {
    if (!confirm(`Aprovar a inscrição de ${item.nome}? Será criada uma conta de sócio e enviado um e-mail para definir a palavra-passe.`)) {
      return;
    }

    setLoadingId(item.id_inscricao);
    try {
      const res = await fetch('/api/admin/inscricoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_inscricao: item.id_inscricao }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao aprovar inscrição.');

      setInscricoes((prev) => prev.filter((i) => i.id_inscricao !== item.id_inscricao));
      showToast('success', data.message || 'Inscrição aprovada com sucesso!');
      router.refresh();
    } catch (err: any) {
      showToast('error', err.message || 'Erro de comunicação.');
    } finally {
      setLoadingId(null);
    }
  }

  async function handleEliminar(item: InscricaoRow) {
    if (!confirm(`Tem a certeza que deseja eliminar a inscrição de ${item.nome}?`)) {
      return;
    }

    setLoadingId(item.id_inscricao);
    try {
      const res = await fetch(`/api/admin/inscricoes?id=${item.id_inscricao}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao eliminar inscrição.');

      setInscricoes((prev) => prev.filter((i) => i.id_inscricao !== item.id_inscricao));
      showToast('success', 'Inscrição eliminada com sucesso.');
      router.refresh();
    } catch (err: any) {
      showToast('error', err.message || 'Erro de comunicação.');
    } finally {
      setLoadingId(null);
    }
  }

  const filtered = inscricoes.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (item.nome || '').toLowerCase().includes(q) ||
      (item.email || '').toLowerCase().includes(q) ||
      (item.telemovel || '').toLowerCase().includes(q) ||
      (item.nif || '').toLowerCase().includes(q) ||
      (item.numero_cc || '').toLowerCase().includes(q) ||
      (item.nome_instrumento || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="opacity-60 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900">Candidaturas de Novos Sócios</h2>
          <p className="text-sm text-neutral-500">
            {inscricoes.length} candidatura(s) submetida(s) através do formulário do website
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Pesquisar candidato..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-neutral-200 rounded-xl text-xs sm:text-sm focus:border-red-500 focus:outline-none transition shadow-2xs"
          />
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 space-y-2">
            <UserCheck className="w-12 h-12 mx-auto text-neutral-400" />
            <p className="font-bold text-neutral-800">Sem inscrições pendentes</p>
            <p className="text-xs text-neutral-500">
              {search ? 'Nenhuma candidatura corresponde à pesquisa.' : 'Todas as candidaturas submetidas já foram analisadas.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-neutral-700">
              <thead className="bg-neutral-50 text-xs uppercase font-extrabold text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="py-3.5 px-4">Candidato</th>
                  <th className="py-3.5 px-4">Contactos</th>
                  <th className="py-3.5 px-4">Documentação</th>
                  <th className="py-3.5 px-4">Instrumento</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((item) => {
                  const isLoading = loadingId === item.id_inscricao;
                  return (
                    <tr key={item.id_inscricao} className="hover:bg-neutral-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-neutral-900">{item.nome}</div>
                        <div className="text-xs text-neutral-500">Género: {item.genero || '—'}</div>
                      </td>

                      <td className="py-3.5 px-4 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-neutral-700">
                          <Mail className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{item.email}</span>
                        </div>
                        {item.telemovel && (
                          <div className="flex items-center gap-1.5 text-neutral-500">
                            <Phone className="w-3.5 h-3.5 text-neutral-400" />
                            <span>{item.telemovel}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-neutral-600">
                        <div>CC: {item.numero_cc || '—'}</div>
                        <div>NIF: {item.nif || '—'}</div>
                        <div>Nasc.: {item.data_nascimento || '—'}</div>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold text-neutral-800">
                        <div className="flex items-center gap-1.5">
                          <Music className="w-3.5 h-3.5 text-red-600" />
                          <span>{item.nome_instrumento || 'Geral'}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleAprovar(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-xs disabled:opacity-50"
                            title="Aprovar Inscrição e Criar Sócio"
                          >
                            {isLoading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <UserPlus className="w-3.5 h-3.5" />
                            )}
                            <span>Aprovar</span>
                          </button>

                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleEliminar(item)}
                            className="p-1.5 text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition disabled:opacity-50"
                            title="Eliminar Inscrição"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
