'use client';

import { useEffect, useState } from 'react';
import { useGarcomStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportData } from '@/lib/api';

export default function InsightsPage() {
  const router = useRouter();
  const { admin, isAuthenticated, loadFromStorage, logout } = useGarcomStore();
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  useEffect(() => {
    loadFromStorage();

    if (!isAuthenticated) {
      router.push('/sistemas/login');
    } else {
      setLoading(false);
      carregarInsights();
    }
  }, [isAuthenticated, router, loadFromStorage]);

  // Verifica se o admin pode acessar essa página
  const podeAcessar = ['ADMIN', 'SUPER_ADMIN'].includes(admin?.role);

  useEffect(() => {
    if (!loading && !podeAcessar) {
      toast.error('Você não tem permissão para acessar esta página');
      router.push('/sistemas/painel');
    }
  }, [loading, podeAcessar, router]);

  const carregarInsights = async () => {
    setLoadingInsights(true);
    try {
      const params = {};
      if (dataInicio) params.dataInicio = dataInicio;
      if (dataFim) params.dataFim = dataFim;

      const data = await exportData.insights(params);
      setInsights(data);
    } catch (error) {
      console.error('Erro ao carregar insights:', error);
      toast.error('Erro ao carregar insights');
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleFiltrar = () => {
    carregarInsights();
  };

  const handleExportar = async (tipo, formato) => {
    setExportando(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
      const token = localStorage.getItem('adminToken');

      const params = new URLSearchParams({ formato });
      if (dataInicio) params.append('dataInicio', dataInicio);
      if (dataFim) params.append('dataFim', dataFim);

      const response = await fetch(`${API_URL}/export/${tipo}?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('Erro ao exportar');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${tipo}_${new Date().toISOString().split('T')[0]}.${formato}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success(`${tipo} exportado com sucesso!`);
    } catch (error) {
      console.error('Erro ao exportar:', error);
      toast.error('Erro ao exportar dados');
    } finally {
      setExportando(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logout realizado com sucesso');
    router.push('/sistemas');
  };

  if (loading || !podeAcessar) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-500/30 border-t-purple-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header fixo */}
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Voltar ao Painel */}
            <Link
              href="/sistemas/painel"
              className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Painel</span>
            </Link>

            <div className="border-l border-white/10 pl-3 sm:pl-4">
              <h1 className="text-lg sm:text-2xl font-bold text-white">
                Insights
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                Relatórios e exportação
              </p>
            </div>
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
        {/* Filtros */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-white mb-4">Filtros</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Data Início</label>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Data Fim</label>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleFiltrar}
                disabled={loadingInsights}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3 rounded-xl transition-all active:scale-95 disabled:opacity-50"
              >
                {loadingInsights ? 'Carregando...' : 'Filtrar'}
              </button>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => { setDataInicio(''); setDataFim(''); carregarInsights(); }}
                className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-semibold py-3 rounded-xl transition-all active:scale-95"
              >
                Limpar Filtros
              </button>
            </div>
          </div>
        </div>

        {/* Cards de Resumo */}
        {insights && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-400">Usuários</span>
                </div>
                <div className="text-3xl font-bold text-white">{insights.resumo.totalUsuarios}</div>
                <div className="text-sm text-purple-400 mt-1">+{insights.resumo.novosUsuarios} novos</div>
              </div>

              <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-400">Ingressos Vendidos</span>
                </div>
                <div className="text-3xl font-bold text-white">{insights.resumo.totalIngressosVendidos}</div>
                <div className="text-sm text-green-400 mt-1">{insights.resumo.ingressosValidados} validados</div>
              </div>

              <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-400">Total Vendido</span>
                </div>
                <div className="text-3xl font-bold text-white">R$ {insights.resumo.totalVendido}</div>
                <div className="text-sm text-blue-400 mt-1">Ticket Médio: R$ {insights.resumo.ticketMedio}</div>
              </div>

              <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-400">Taxa de Conversão</span>
                </div>
                <div className="text-3xl font-bold text-white">{insights.resumo.taxaConversao}</div>
                <div className="text-sm text-orange-400 mt-1">R$ {insights.resumo.totalPendente} pendente</div>
              </div>
            </div>

            {/* Detalhamento */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Por Status */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Ingressos por Status</h3>
                <div className="space-y-3">
                  {insights.detalhamento.porStatus.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          item.status === 'PAGO' ? 'bg-green-500' :
                          item.status === 'USADO' ? 'bg-blue-500' :
                          item.status === 'PENDENTE' ? 'bg-yellow-500' :
                          item.status === 'CANCELADO' ? 'bg-red-500' :
                          'bg-gray-500'
                        }`}></div>
                        <span className="text-white">{item.status}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-semibold">{item.quantidade}</div>
                        <div className="text-sm text-gray-400">R$ {item.valorTotal}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Por Lote */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Ingressos por Lote</h3>
                <div className="space-y-3">
                  {insights.detalhamento.porLote.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          item.lote === 1 ? 'bg-green-500/20 text-green-400' :
                          item.lote === 2 ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {item.lote}
                        </div>
                        <span className="text-white">Lote {item.lote}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-semibold">{item.quantidade} ingressos</div>
                        <div className="text-sm text-gray-400">R$ {item.valorTotal}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Métodos de Pagamento */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Pagamentos por Método</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {insights.detalhamento.porMetodoPagamento.map((item, index) => (
                  <div key={index} className="p-4 bg-white/5 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        item.metodo === 'pix' ? 'bg-green-500/20' :
                        item.metodo === 'credit_card' ? 'bg-blue-500/20' :
                        item.metodo === 'debit_card' ? 'bg-purple-500/20' :
                        'bg-gray-500/20'
                      }`}>
                        {item.metodo === 'pix' && (
                          <svg className="w-5 h-5 text-green-400" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M15.45 14.31l-2.87-2.87a.75.75 0 00-1.06 0l-2.87 2.87a.75.75 0 001.06 1.06l2.34-2.34 2.34 2.34a.75.75 0 001.06-1.06z"/>
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
                          </svg>
                        )}
                        {(item.metodo === 'credit_card' || item.metodo === 'debit_card') && (
                          <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <div className="text-white font-semibold capitalize">
                          {item.metodo === 'pix' ? 'PIX' :
                           item.metodo === 'credit_card' ? 'Cartão de Crédito' :
                           item.metodo === 'debit_card' ? 'Cartão de Débito' :
                           item.metodo}
                        </div>
                        <div className="text-sm text-gray-400">{item.quantidade} pagamentos</div>
                      </div>
                    </div>
                    <div className="text-xl font-bold text-white">R$ {item.valorTotal}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Seção de Exportação */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Exportar Dados</h3>
          <p className="text-gray-400 text-sm mb-6">
            Exporte os dados do sistema nos formatos JSON, XML ou CSV para análise externa.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Usuários */}
            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-white font-semibold mb-3">Usuários Cadastrados</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExportar('usuarios', 'json')}
                  disabled={exportando}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  JSON
                </button>
                <button
                  onClick={() => handleExportar('usuarios', 'xml')}
                  disabled={exportando}
                  className="flex-1 bg-green-600 hover:bg-green-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  XML
                </button>
                <button
                  onClick={() => handleExportar('usuarios', 'csv')}
                  disabled={exportando}
                  className="flex-1 bg-orange-600 hover:bg-orange-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  CSV
                </button>
              </div>
            </div>

            {/* Ingressos */}
            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-white font-semibold mb-3">Ingressos/Vendas</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExportar('ingressos', 'json')}
                  disabled={exportando}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  JSON
                </button>
                <button
                  onClick={() => handleExportar('ingressos', 'xml')}
                  disabled={exportando}
                  className="flex-1 bg-green-600 hover:bg-green-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  XML
                </button>
                <button
                  onClick={() => handleExportar('ingressos', 'csv')}
                  disabled={exportando}
                  className="flex-1 bg-orange-600 hover:bg-orange-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  CSV
                </button>
              </div>
            </div>

            {/* Pagamentos */}
            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-white font-semibold mb-3">Pagamentos</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExportar('pagamentos', 'json')}
                  disabled={exportando}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  JSON
                </button>
                <button
                  onClick={() => handleExportar('pagamentos', 'xml')}
                  disabled={exportando}
                  className="flex-1 bg-green-600 hover:bg-green-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  XML
                </button>
                <button
                  onClick={() => handleExportar('pagamentos', 'csv')}
                  disabled={exportando}
                  className="flex-1 bg-orange-600 hover:bg-orange-500 text-white text-sm py-2 rounded-lg transition-all disabled:opacity-50"
                >
                  CSV
                </button>
              </div>
            </div>
          </div>

          {/* Relatório Completo */}
          <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-xl">
            <h4 className="text-white font-semibold mb-3">Relatório Completo</h4>
            <p className="text-gray-400 text-sm mb-4">
              Exporta todos os dados (usuários, ingressos, pagamentos) em um único arquivo.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handleExportar('relatorio-completo', 'json')}
                disabled={exportando}
                className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
              >
                {exportando ? 'Exportando...' : 'Exportar JSON'}
              </button>
              <button
                onClick={() => handleExportar('relatorio-completo', 'xml')}
                disabled={exportando}
                className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-3 rounded-xl font-semibold transition-all disabled:opacity-50"
              >
                {exportando ? 'Exportando...' : 'Exportar XML'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
