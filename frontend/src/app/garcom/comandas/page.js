'use client';

import { useState, useEffect, useMemo } from 'react';
import { useGarcomStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ComandasPage() {
  const router = useRouter();
  const { comandas, listarComandas, criarComanda, buscarComanda } = useGarcomStore();
  const [loading, setLoading] = useState(true);
  const [criandoComanda, setCriandoComanda] = useState(false);
  const [buscaTexto, setBuscaTexto] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('ABERTA');
  const [ordenacao, setOrdenacao] = useState('recente'); // recente, antiga, maior, menor

  useEffect(() => {
    carregarComandas();
  }, [filtroStatus]);

  const carregarComandas = async () => {
    setLoading(true);
    const params = filtroStatus ? { status: filtroStatus } : {};
    await listarComandas(params);
    setLoading(false);
  };

  const handleCriarComanda = async () => {
    setCriandoComanda(true);
    const response = await criarComanda();

    if (response.success) {
      toast.success(`Comanda #${response.data.comanda.numero} criada!`);
      router.push(`/garcom/comanda/${response.data.comanda.numero}`);
    } else {
      toast.error(response.error || 'Erro ao criar comanda');
    }

    setCriandoComanda(false);
  };

  // Filtra e ordena comandas
  const comandasFiltradas = useMemo(() => {
    if (!comandas) return [];

    let resultado = [...comandas];

    // Filtro de busca por número
    if (buscaTexto) {
      resultado = resultado.filter(c =>
        c.numero.toString().includes(buscaTexto)
      );
    }

    // Ordenação
    switch (ordenacao) {
      case 'recente':
        resultado.sort((a, b) => new Date(b.abertaEm) - new Date(a.abertaEm));
        break;
      case 'antiga':
        resultado.sort((a, b) => new Date(a.abertaEm) - new Date(b.abertaEm));
        break;
      case 'maior':
        resultado.sort((a, b) => b.valorTotal - a.valorTotal);
        break;
      case 'menor':
        resultado.sort((a, b) => a.valorTotal - b.valorTotal);
        break;
    }

    return resultado;
  }, [comandas, buscaTexto, ordenacao]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'ABERTA':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'FECHADA':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'PAGA':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'CANCELADA':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const formatarReal = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display gradient-text">
            Comandas
          </h1>
          <p className="text-gray-400 mt-1">
            {comandasFiltradas.length} {comandasFiltradas.length === 1 ? 'comanda encontrada' : 'comandas encontradas'}
          </p>
        </div>

        <button
          onClick={handleCriarComanda}
          disabled={criandoComanda}
          className="btn-primary flex items-center gap-2"
        >
          {criandoComanda ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
              Criando...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nova Comanda
            </>
          )}
        </button>
      </div>

      {/* Barra de Busca e Filtros */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
        {/* Busca */}
        <div className="relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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

        {/* Filtros de Status e Ordenação */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Filtro de Status */}
          <div className="flex-1">
            <label className="text-xs font-medium text-gray-400 mb-2 block">Status</label>
            <div className="flex gap-2 flex-wrap">
              {['TODAS', 'ABERTA', 'FECHADA', 'PAGA'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFiltroStatus(status === 'TODAS' ? '' : status)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    filtroStatus === (status === 'TODAS' ? '' : status)
                      ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Ordenação */}
          <div className="sm:w-48">
            <label className="text-xs font-medium text-gray-400 mb-2 block">Ordenar por</label>
            <select
              value={ordenacao}
              onChange={(e) => setOrdenacao(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="recente">Mais recentes</option>
              <option value="antiga">Mais antigas</option>
              <option value="maior">Maior valor</option>
              <option value="menor">Menor valor</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de comandas */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-purple-500/30 border-t-purple-500"></div>
          <p className="text-gray-400 mt-4">Carregando comandas...</p>
        </div>
      ) : comandasFiltradas && comandasFiltradas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comandasFiltradas.map((comanda) => (
            <div
              key={comanda.id}
              onClick={() => router.push(`/garcom/comanda/${comanda.numero}`)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/50 rounded-2xl p-6 cursor-pointer transition-all duration-200 active:scale-95"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">
                    #{comanda.numero}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {new Date(comanda.abertaEm).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(comanda.status)}`}>
                  {comanda.status}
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
                    <span className="text-2xl font-bold text-purple-400">
                      {formatarReal(comanda.valorTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {comanda.status === 'ABERTA' && (
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-sm text-gray-400">Clique para abrir</span>
                  <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Nenhuma comanda encontrada
          </h3>
          <p className="text-gray-400 text-sm">
            {buscaTexto ? 'Tente ajustar sua busca ou filtros' : 'Crie uma nova comanda ou altere os filtros'}
          </p>
        </div>
      )}
    </div>
  );
}
