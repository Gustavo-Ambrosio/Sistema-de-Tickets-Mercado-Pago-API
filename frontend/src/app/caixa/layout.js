'use client';

import { useCaixaStore } from '@/lib/store';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function CaixaLayout({ children }) {
  const { isAuthenticated, admin, logout, loadFromStorage } = useCaixaStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    loadFromStorage();

    // Redireciona para login se não estiver autenticado (exceto na página de login)
    if (!isAuthenticated && pathname !== '/caixa/login') {
      router.push('/caixa/login');
    }
  }, [isAuthenticated, pathname, router, loadFromStorage]);

  const handleLogout = () => {
    logout();
    router.push('/caixa/login');
  };

  // Se estiver na página de login, não mostra o navbar
  if (pathname === '/caixa/login') {
    return <>{children}</>;
  }

  // Se não estiver autenticado, não renderiza nada (vai redirecionar)
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Navbar */}
      <nav className="bg-gray-900/80 backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/caixa/painel" className="text-xl font-bold font-display gradient-text">
                Sistema de Caixa
              </Link>

              <div className="hidden md:flex space-x-4">
                <Link
                  href="/caixa/painel"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === '/caixa/painel'
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  Painel
                </Link>

                <Link
                  href="/caixa/relatorios"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === '/caixa/relatorios'
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  Relatórios
                </Link>

                <Link
                  href="/caixa/fechamento"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === '/caixa/fechamento'
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  Fechamento
                </Link>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-400">
                <span className="text-white font-medium">{admin?.nome}</span>
                {' '}
                <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                  {admin?.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="text-gray-300 hover:text-white text-sm font-medium transition-colors"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Conteúdo */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
