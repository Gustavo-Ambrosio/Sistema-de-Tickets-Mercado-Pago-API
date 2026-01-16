'use client';

import { useState, useEffect, useMemo } from 'react';
import { useCaixaStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function CaixaPainelPage() {
  const router = useRouter();
  const { comandasFechadas, listarComandasFechadas, buscarComandaParaPagamento } = useCaixaStore();
  const [loading, setLoading] = useState(true);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [ordenacao, setOrdenacao] = useState('recente'); // recente, antiga, maior, menor, espera

  useEffect(() => {
    carregarComandas();

    // Auto-refresh a cada 30 segundos
    const interval = setInterval(() => {
      carregarComandas();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const carregarComandas = async () => {
    setLoading(true);
    await listarComandasFechadas();
    setLoading(false);
  };

  const formatarReal = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  };

  const calcularTempoEspera = (fechadaEm) => {
    const minutos = Math.floor((new Date() - new Date(fechadaEm)) / 60000);
    if (minutos < 1) return 'Agora';
    if (minutos < 60) return `${minutos} min`;
    const horas = Math.floor(minutos / 60);
    return `${horas}h ${minutos % 60}min`;
  };

  const calcularTempoEsperaMinutos = (fechadaEm) => {
    return Math.floor((new Date() - new Date(fechadaEm)) / 60000);
  };

  // Filtra e ordena comandas
  const comandasFiltradas = useMemo(() => {
    if (!comandasFechadas) return [];

    let resultado = [...comandasFechadas];

    // Filtro de busca por número
    if (buscaTexto) {
      resultado = resultado.filter(c =>
        c.numero.toString().includes(buscaTexto)
      );
    }

    // Ordenação
    switch (ordenacao) {
      case 'recente':
        resultado.sort((a, b) => new Date(b.fechadaEm) - new Date(a.fechadaEm));
        break;
      case 'antiga':
        resultado.sort((a, b) => new Date(a.fechadaEm) - new Date(b.fechadaEm));
        break;
      case 'maior':
        resultado.sort((a, b) => b.valorTotal - a.valorTotal);
        break;
      case 'menor':
        resultado.sort((a, b) => a.valorTotal - b.valorTotal);
        break;
      case 'espera':
        resultado.sort((a, b) => new Date(a.fechadaEm) - new Date(b.fechadaEm));
        break;
    }

    return resultado;
  }, [comandasFechadas, buscaTexto, ordenacao]);

  const tempoEsperaMedio = useMemo(() => {
    if (!comandasFechadas || comandasFechadas.length === 0) return 0;
    const totalMinutos = comandasFechadas.reduce((acc, c) => {
      return acc + calcularTempoEsperaMinutos(c.fechadaEm);
    }, 0);
    return Math.floor(totalMinutos / comandasFechadas.length);
  }, [comandasFechadas]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display gradient-text">
            Aguardando Pagamento
          </h1>
          <p className="text-gray-400 mt-1">
            {comandasFiltradas.length} {comandasFiltradas.length === 1 ? 'comanda' : 'comandas'} •
            Tempo médio de espera: {tempoEsperaMedio} min
          </p>
        </div>

        <button
          onClick={carregarComandas}
          disabled={loading}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white px-4 py-2.5 rounded-xl transition-all active:scale-95"
        >
          <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Atualizar
        </button>
      </div>

      {/* Barra de Busca e Ordenação */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
        {/* Busca */}
        <div className="relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Buscar comanda por número..."
            value={buscaTexto}
            onChange={(e) => setBuscaTexto(e.target.value)}
          />
          {buscaTexto && (
            <button
              onClick={() => setBuscaTexto('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Ordenação */}
        <div>
          <label className="text-xs font-medium text-gray-400 mb-2 block">Ordenar por</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { value: 'espera', label: 'Mais tempo esperando' },
              { value: 'recente', label: 'Mais recentes' },
              { value: 'antiga', label: 'Mais antigas' },
              { value: 'maior', label: 'Maior valor' },
              { value: 'menor', label: 'Menor valor' }
            ].map((opcao) => (
              <button
                key={opcao.value}
                onClick={() => setOrdenacao(opcao.value)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  ordenacao === opcao.value
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                }`}
              >
                {opcao.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista de comandas */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-500/30 border-t-blue-500"></div>
          <p className="text-gray-400 mt-4">Carregando comandas...</p>
        </div>
      ) : comandasFiltradas && comandasFiltradas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comandasFiltradas.map((comanda) => {
            const minutosEspera = calcularTempoEsperaMinutos(comanda.fechadaEm);
            const urgente = minutosEspera > 15;

            return (
              <div
                key={comanda.id}
                onClick={() => router.push(`/caixa/pagamento/${comanda.numero}`)}
                className={`bg-white/5 hover:bg-white/10 border ${
                  urgente ? 'border-red-500/50 hover:border-red-500' : 'border-white/10 hover:border-blue-500/50'
                } rounded-2xl p-6 cursor-pointer transition-all duration-200 active:scale-95 relative overflow-hidden`}
              >
                {urgente && (
                  <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                    URGENTE
                  </div>
                )}

                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      #{comanda.numero}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Há {calcularTempoEspera(comanda.fechadaEm)}
                    </p>
                  </div>

                  <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                    AGUARDANDO
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <span className="text-sm">Itens</span>
                    </div>
                    <span className="text-white font-semibold">
                      {comanda._count?.itens || comanda.itens?.length || 0}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Total</span>
                      <span className="text-2xl font-bold text-blue-400">
                        {formatarReal(comanda.valorTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-sm text-gray-400">Processar pagamento</span>
                  <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Nenhuma comanda aguardando
          </h3>
          <p className="text-gray-400 text-sm">
            {buscaTexto ? 'Tente ajustar sua busca' : 'As comandas fechadas pelos garçons aparecerão aqui'}
          </p>
        </div>
      )}
    </div>
  );
}
