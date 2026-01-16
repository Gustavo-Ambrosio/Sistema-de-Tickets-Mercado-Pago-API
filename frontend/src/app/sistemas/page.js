'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGarcomStore } from '@/lib/store';
import Link from 'next/link';

export default function SistemasPage() {
  const router = useRouter();
  const { isAuthenticated, loadFromStorage } = useGarcomStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFromStorage();
    setLoading(false);
  }, [loadFromStorage]);

  useEffect(() => {
    if (isAuthenticated && !loading) {
      router.push('/sistemas/painel');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-purple-500/30 border-t-purple-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-500/10 rounded-2xl mb-6">
            <svg className="w-10 h-10 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>

          <h1 className="text-4xl font-bold text-white mb-3">
            CARNAVRAU 2026
          </h1>
          <p className="text-gray-400">
            Sistema de Comandas e Caixa
          </p>
        </div>

        {/* Botão de Login */}
        <Link href="/sistemas/login">
          <button className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white text-lg font-semibold py-5 rounded-xl shadow-lg shadow-purple-500/25 transition-all duration-200 active:scale-95">
            Fazer Login
          </button>
        </Link>

        {/* Link para site de ingressos */}
        <div className="mt-8 text-center">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-400 transition-colors">
            ← Voltar para o site
          </Link>
        </div>
      </div>
    </div>
  );
}
