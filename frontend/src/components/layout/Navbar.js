'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const Navbar = () => {
  const router = useRouter();
  const { isAuthenticated, user, logout, loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="bg-white/10 backdrop-blur-md w-full fixed top-0 left-0 z-50 border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold font-display gradient-text">CARNAVRAU</span>
            </Link>
          </div>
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
          <div className="flex items-center">
            {isAuthenticated ? (
              <>
                <span className="text-white/80 text-sm mr-4">Olá, {user?.nome?.split(' ')[0]}</span>
                <Link href="/meus-ingressos" className="text-white/80 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Meus Ingressos
                </Link>
                <button onClick={handleLogout} className="btn-outline text-sm">
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-outline text-sm mr-4">
                  Entrar
                </Link>
                <Link href="/cadastro" className="btn-primary text-sm">
                  Comprar Ingresso
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
