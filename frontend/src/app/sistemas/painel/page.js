'use client';

import { useEffect, useState } from 'react';
import { useGarcomStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function PainelSistemasPage() {
  const router = useRouter();
  const { admin, isAuthenticated, loadFromStorage, logout } = useGarcomStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFromStorage();

    if (!isAuthenticated) {
      router.push('/sistemas/login');
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, router, loadFromStorage]);

  const handleLogout = () => {
    logout();
    toast.success('Logout realizado com sucesso');
    router.push('/sistemas');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
          <p className="text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  const podeAcessarGarcom = ['GARCOM', 'ADMIN', 'SUPER_ADMIN'].includes(admin?.role);
  const podeAcessarCaixa = ['CAIXA', 'ADMIN', 'SUPER_ADMIN'].includes(admin?.role);
  const podeGerenciarUsuarios = ['ADMIN', 'SUPER_ADMIN'].includes(admin?.role);
  const podeGerenciarProdutos = ['ADMIN', 'SUPER_ADMIN'].includes(admin?.role);
  const podeValidarIngressos = ['OPERADOR', 'ADMIN', 'SUPER_ADMIN'].includes(admin?.role);
  const podeAcessarInsights = ['ADMIN', 'SUPER_ADMIN'].includes(admin?.role);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header fixo */}
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold text-white">
              {admin?.nome?.split(' ')[0]}
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
              {admin?.role === 'GARCOM' && 'Garçom'}
              {admin?.role === 'CAIXA' && 'Caixa'}
              {admin?.role === 'ADMIN' && 'Administrador'}
              {admin?.role === 'SUPER_ADMIN' && 'Super Admin'}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all active:scale-95 text-sm"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Título da seção */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-1">
            Escolha o sistema
          </h2>
          <p className="text-gray-400 text-sm">
            Selecione qual módulo você deseja acessar
          </p>
        </div>

        {/* Grid de Sistemas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Sistema de Garçom */}
          {podeAcessarGarcom && (
            <Link href="/garcom/comandas">
              <div className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/50 rounded-2xl p-6 transition-all duration-200 cursor-pointer active:scale-95">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                    <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      Garçom
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      Comandas e pedidos
                    </p>
                  </div>

                  <svg className="w-5 h-5 text-gray-600 group-hover:text-purple-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          )}

          {/* Sistema de Caixa */}
          {podeAcessarCaixa && (
            <Link href="/caixa/painel">
              <div className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-200 cursor-pointer active:scale-95">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                    <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      Caixa
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      Pagamentos e relatórios
                    </p>
                  </div>

                  <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          )}

          {/* Gerenciar Usuários */}
          {podeGerenciarUsuarios && (
            <Link href="/sistemas/usuarios">
              <div className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-500/50 rounded-2xl p-6 transition-all duration-200 cursor-pointer active:scale-95">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center group-hover:bg-orange-500/20 transition-colors">
                    <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      Usuários
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      Gerenciar equipe
                    </p>
                  </div>

                  <svg className="w-5 h-5 text-gray-600 group-hover:text-orange-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          )}

          {/* Gerenciar Produtos */}
          {podeGerenciarProdutos && (
            <Link href="/sistemas/produtos">
              <div className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/50 rounded-2xl p-6 transition-all duration-200 cursor-pointer active:scale-95">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                    <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      Produtos
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      Gerenciar cardápio
                    </p>
                  </div>

                  <svg className="w-5 h-5 text-gray-600 group-hover:text-emerald-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          )}

          {/* Validação de Ingressos */}
          {podeValidarIngressos && (
            <Link href="/validacao">
              <div className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-pink-500/50 rounded-2xl p-6 transition-all duration-200 cursor-pointer active:scale-95">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-pink-500/10 rounded-xl flex items-center justify-center group-hover:bg-pink-500/20 transition-colors">
                    <svg className="w-6 h-6 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      Validação de Ingressos
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      Controle de entrada
                    </p>
                  </div>

                  <svg className="w-5 h-5 text-gray-600 group-hover:text-pink-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          )}

          {/* Insights e Relatórios */}
          {podeAcessarInsights && (
            <Link href="/sistemas/insights">
              <div className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/50 rounded-2xl p-6 transition-all duration-200 cursor-pointer active:scale-95">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors">
                    <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      Insights e Exportação
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      Relatórios e dados
                    </p>
                  </div>

                  <svg className="w-5 h-5 text-gray-600 group-hover:text-cyan-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Mensagem se não tiver acesso a nada */}
        {!podeAcessarGarcom && !podeAcessarCaixa && !podeGerenciarUsuarios && !podeGerenciarProdutos && !podeValidarIngressos && !podeAcessarInsights && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Sem Permissões
            </h3>
            <p className="text-gray-400 text-sm">
              Sua conta não possui permissões para acessar nenhum sistema.
              Entre em contato com o administrador.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
