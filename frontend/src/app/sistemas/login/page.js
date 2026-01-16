'use client';

import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useGarcomStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function SistemasLoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const router = useRouter();
  const { login, isAuthenticated, loadFromStorage } = useGarcomStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFromStorage();
    if (isAuthenticated) {
      router.push('/sistemas/painel');
    }
  }, [isAuthenticated, loadFromStorage, router]);

  const onSubmit = async (data) => {
    setLoading(true);
    toast.dismiss();

    const response = await login(data.email, data.senha);

    if (response.success) {
      toast.success('Login realizado!');
      router.push('/sistemas/painel');
    } else {
      toast.error(response.error || 'Email ou senha incorretos');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/10 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Entrar no Sistema
          </h1>
          <p className="text-gray-400 text-sm">
            CARNAVRAU 2026
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              placeholder="seu@email.com"
              autoFocus
              disabled={loading}
              {...register('email', { required: 'Email é obrigatório' })}
            />
            {errors.email && (
              <p className="text-red-400 text-sm mt-2">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="senha" className="block text-sm font-medium text-gray-300 mb-2">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              placeholder="••••••••"
              disabled={loading}
              {...register('senha', { required: 'Senha é obrigatória' })}
            />
            {errors.senha && (
              <p className="text-red-400 text-sm mt-2">{errors.senha.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 disabled:from-purple-600/50 disabled:to-purple-500/50 text-white text-lg font-semibold py-4 rounded-xl shadow-lg shadow-purple-500/25 transition-all duration-200 active:scale-95 disabled:active:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                Entrando...
              </>
            ) : (
              'Entrar'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 mb-4">
            Acesso restrito a funcionários autorizados
          </p>
          <Link href="/sistemas" className="text-sm text-gray-500 hover:text-gray-400 transition-colors">
            ← Voltar
          </Link>
        </div>
      </div>
    </div>
  );
}
