'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const router = useRouter();
  const { isAuthenticated, user, logout, loadFromStorage } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    loadFromStorage();
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white/10 backdrop-blur-md w-full fixed top-0 left-0 z-50 border-b border-white/20">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center">
              <span className="text-xl sm:text-2xl font-bold font-title gradient-text">CARNAVRAU</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <Link href="/#sobre" className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Sobre
              </Link>
              <Link href="/#ingressos" className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Ingressos
              </Link>
              <Link href="/#local" className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Local
              </Link>
            </div>
          </div>

          {/* Desktop Buttons */}
          <div className="hidden sm:flex items-center gap-2 sm:gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-white/80 text-xs sm:text-sm">Olá, {user?.nome?.split(' ')[0]}</span>
                <Link href="/meus-ingressos" className="text-white/80 hover:text-white px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors">
                  Meus Ingressos
                </Link>
                <button onClick={handleLogout} className="btn-outline text-xs sm:text-sm px-3 sm:px-5 py-1.5 sm:py-2">
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-outline text-xs sm:text-sm px-3 sm:px-5 py-1.5 sm:py-2">
                  Entrar
                </Link>
                <Link href="/cadastro" className="btn-primary text-xs sm:text-sm px-3 sm:px-5 py-1.5 sm:py-2">
                  Comprar
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex sm:hidden items-center gap-2">
            <Link href="/cadastro" className="btn-primary text-xs px-3 py-1.5">
              Comprar
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden pb-4 border-t border-white/10 mt-2">
            <div className="flex flex-col space-y-2 pt-4">
              <Link
                href="/#sobre"
                className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sobre
              </Link>
              <Link
                href="/#ingressos"
                className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Ingressos
              </Link>
              <Link
                href="/#local"
                className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Local
              </Link>

              <div className="border-t border-white/10 pt-4 mt-2">
                {isAuthenticated ? (
                  <>
                    <p className="text-white/80 text-sm px-3 mb-2">Olá, {user?.nome?.split(' ')[0]}</p>
                    <Link
                      href="/meus-ingressos"
                      className="block text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Meus Ingressos
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Sair
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="block text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Entrar na conta
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
