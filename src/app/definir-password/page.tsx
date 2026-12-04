'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, CheckCircle2, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';

function DefinirPasswordForm() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);
  const [nome, setNome] = useState('');
  const [statusError, setStatusError] = useState('');

  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function checkLink() {
      if (!id) {
        setStatusError('Link de definição de palavra-passe inválido ou incompleto.');
        setChecking(false);
        return;
      }

      try {
        const res = await fetch(`/api/password/define?id=${encodeURIComponent(id)}`);
        const data = await res.json();
        if (data.valid) {
          setValid(true);
          setNome(data.nome || '');
        } else {
          setStatusError(data.error || 'Não foi possível validar este link.');
        }
      } catch {
        setStatusError('Erro ao verificar a validade do link.');
      } finally {
        setChecking(false);
      }
    }

    checkLink();
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (senha.length < 8) {
      setError('A palavra-passe deve ter pelo menos 8 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setError('As palavras-passe não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/password/define', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, senha, confirmarSenha }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao definir palavra-passe.');

      setSuccess(data.message || 'Palavra-passe definida com sucesso!');
      setValid(false);
    } catch (err: any) {
      setError(err.message || 'Erro de comunicação.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl p-8 space-y-6">
        <div className="text-center space-y-3">
          <div className="relative w-16 h-16 mx-auto">
            <Image src="/assets/banda.png" alt="Logo" fill className="object-contain" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Definir Palavra-passe</h1>
          <p className="text-xs text-neutral-400">
            Sociedade Musical 1º de Agosto — Banda de Coimbrões
          </p>
        </div>

        {checking ? (
          <div className="py-10 text-center space-y-3 text-neutral-400">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-red-600" />
            <p className="text-sm">A validar o acesso...</p>
          </div>
        ) : success ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-950/60 border border-emerald-700/50 rounded-xl text-emerald-200 text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
            <Link
              href="/"
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ir para a Página Inicial e Iniciar Sessão</span>
            </Link>
          </div>
        ) : !valid ? (
          <div className="space-y-4">
            <div className="p-4 bg-red-950/60 border border-red-700/50 rounded-xl text-red-200 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{statusError}</span>
            </div>
            <Link
              href="/"
              className="w-full py-3 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao Início</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {nome && (
              <div className="p-3 bg-neutral-800/70 border border-neutral-700 rounded-xl text-xs text-neutral-300 text-center">
                Bem-vindo(a), <strong className="text-white">{nome}</strong>! Escolha a sua palavra-passe de acesso.
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-950/60 border border-red-700/50 rounded-xl text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase mb-1.5">
                Nova Palavra-passe (mín. 8 caracteres)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-sm text-white focus:border-red-600 focus:outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase mb-1.5">
                Confirmar Palavra-passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-sm text-white focus:border-red-600 focus:outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'A guardar...' : 'Definir Palavra-passe'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function DefinirPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-950" />}>
      <DefinirPasswordForm />
    </Suspense>
  );
}
