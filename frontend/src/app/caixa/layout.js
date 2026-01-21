'use client';

import { useCaixaStore } from '@/lib/store';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X, ArrowLeft } from 'lucide-react';

export default function CaixaLayout({ children }) {
  const { isAuthenticated, admin, logout, loadFromStorage } = useCaixaStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    loadFromStorage();

    // Redireciona para login se não estiver autenticado (exceto na página de login)
    if (!isAuthenticated && pathname !== '/caixa/login') {
      router.push('/caixa/login');
    }
  }, [isAuthenticated, pathname, router, loadFromStorage]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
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

  const navLinks = [
    { href: '/caixa/painel', label: 'Painel' },
    { href: '/caixa/relatorios', label: 'Relatórios' },
    { href: '/caixa/fechamento', label: 'Fechamento' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Navbar */}
      <nav className="bg-gray-900/80 backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4 md:space-x-8">
              {/* Voltar ao Painel */}
              <Link
                href="/sistemas/painel"
                className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Painel</span>
              </Link>

              <Link href="/caixa/painel" className="text-lg sm:text-xl font-bold font-display text-blue-400">
                Caixa
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden md:flex space-x-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      pathname === link.href
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Desktop User Info */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="text-sm text-gray-400">
                <span className="text-white font-medium">{admin?.nome?.split(' ')[0]}</span>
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

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-white p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-4 border-t border-white/10 mt-2">
              <div className="flex flex-col space-y-1 pt-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      pathname === link.href
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="border-t border-white/10 pt-4 mt-2 px-3">
                  <p className="text-sm text-gray-400 mb-3">
                    <span className="text-white font-medium">{admin?.nome}</span>
                    {' '}
                    <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                      {admin?.role}
                    </span>
                  </p>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left text-gray-300 hover:text-white py-2 text-sm font-medium"
                  >
                    Sair
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Conteúdo */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
