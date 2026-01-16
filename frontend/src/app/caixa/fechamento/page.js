'use client';

import { useState, useEffect } from 'react';
import { useCaixaStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function FechamentoPage() {
  const { fechamentoCaixa, gerarFechamento } = useCaixaStore();
  const [loading, setLoading] = useState(false);
  const [dataFiltro, setDataFiltro] = useState('');

  useEffect(() => {
    carregarFechamento();
  }, []);

  const carregarFechamento = async (data = null) => {
    setLoading(true);
    const response = await gerarFechamento(data);

    if (!response.success) {
      toast.error(response.error || 'Erro ao carregar fechamento');
    }

    setLoading(false);
  };

  const handleFiltrarData = () => {
    if (dataFiltro) {
      carregarFechamento(dataFiltro);
    } else {
      carregarFechamento();
    }
  };

  const handleImprimir = () => {
    window.print();
  };

  const formatarReal = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  };

  const formatarDataHora = (data) => {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold font-display gradient-text">
            Fechamento de Caixa
          </h1>
          <p className="text-gray-400 mt-1">
            Resumo consolidado de vendas e recebimentos
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => carregarFechamento(dataFiltro || null)}
            disabled={loading}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Atualizar
          </button>

          {fechamentoCaixa && (
            <button
              onClick={handleImprimir}
              className="btn-primary flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Imprimir
            </button>
          )}
        </div>
      </div>

      {/* Filtro de Data */}
      <div className="card p-6 print:hidden">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="label-field">Filtrar por data</label>
            <input
              type="date"
              className="input-field"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
            />
          </div>
          <button
            onClick={handleFiltrarData}
            className="btn-primary"
          >
            Filtrar
          </button>
          <button
            onClick={() => {
              setDataFiltro('');
              carregarFechamento();
            }}
            className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Hoje
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 print:hidden">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <p className="text-gray-400 mt-4">Gerando fechamento...</p>
        </div>
      ) : fechamentoCaixa ? (
        <div className="space-y-6">
          {/* Cabeçalho do Relatório (para impressão) */}
          <div className="hidden print:block text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              CARNAVRAU 2026
            </h1>
            <h2 className="text-xl font-semibold text-gray-700 mb-4">
              Fechamento de Caixa
            </h2>
            <p className="text-gray-600">
              {dataFiltro
                ? `Data: ${new Date(dataFiltro).toLocaleDateString('pt-BR')}`
                : `Gerado em: ${formatarDataHora(new Date())}`}
            </p>
          </div>

          {/* Resumo Geral */}
          <div className="card p-8 print:border print:border-gray-300">
            <h2 className="text-2xl font-bold text-white print:text-gray-900 mb-6">
              Resumo Geral
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-white/5 print:bg-gray-50 rounded-lg print:border print:border-gray-200">
                <p className="text-sm text-gray-400 print:text-gray-600 mb-2">
                  Total de Comandas
                </p>
                <p className="text-3xl font-bold text-white print:text-gray-900">
                  {fechamentoCaixa.totalComandas || 0}
                </p>
              </div>

              <div className="p-4 bg-white/5 print:bg-gray-50 rounded-lg print:border print:border-gray-200">
                <p className="text-sm text-gray-400 print:text-gray-600 mb-2">
                  Comandas Pagas
                </p>
                <p className="text-3xl font-bold text-green-400 print:text-green-600">
                  {fechamentoCaixa.comandasPagas || 0}
                </p>
              </div>

              <div className="p-4 bg-white/5 print:bg-gray-50 rounded-lg print:border print:border-gray-200">
                <p className="text-sm text-gray-400 print:text-gray-600 mb-2">
                  Total Recebido
                </p>
                <p className="text-3xl font-bold gradient-text print:text-blue-600">
                  {formatarReal(fechamentoCaixa.valorTotal || 0)}
                </p>
              </div>
            </div>
          </div>

          {/* Detalhamento por Método de Pagamento */}
          <div className="card p-8 print:border print:border-gray-300 print:mt-6">
            <h2 className="text-2xl font-bold text-white print:text-gray-900 mb-6">
              Recebimentos por Método
            </h2>

            {fechamentoCaixa.porMetodoPagamento && fechamentoCaixa.porMetodoPagamento.length > 0 ? (
              <div className="space-y-4">
                {fechamentoCaixa.porMetodoPagamento.map((metodo) => (
                  <div
                    key={metodo.metodoPagamento}
                    className="p-6 bg-white/5 print:bg-gray-50 rounded-lg print:border print:border-gray-200"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-xl font-bold text-white print:text-gray-900">
                          {metodo.metodoPagamento}
                        </h3>
                        <p className="text-sm text-gray-400 print:text-gray-600 mt-1">
                          {metodo.quantidade} transaç{metodo.quantidade === 1 ? 'ão' : 'ões'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-primary-400 print:text-blue-600">
                          {formatarReal(metodo.total)}
                        </p>
                        <p className="text-sm text-gray-400 print:text-gray-600 mt-1">
                          {((metodo.total / (fechamentoCaixa.valorTotal || 1)) * 100).toFixed(1)}%
                          do total
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-400 print:text-gray-600 py-8">
                Nenhum recebimento no período
              </p>
            )}
          </div>

          {/* Tabela de Totais */}
          <div className="card p-8 print:border print:border-gray-300 print:mt-6">
            <h2 className="text-2xl font-bold text-white print:text-gray-900 mb-6">
              Resumo Financeiro
            </h2>

            <div className="space-y-3">
              <div className="flex justify-between items-center py-3 border-b border-white/10 print:border-gray-300">
                <span className="text-gray-400 print:text-gray-700">
                  Total Bruto
                </span>
                <span className="text-xl font-bold text-white print:text-gray-900">
                  {formatarReal(fechamentoCaixa.valorTotal || 0)}
                </span>
              </div>

              {fechamentoCaixa.descontos > 0 && (
                <div className="flex justify-between items-center py-3 border-b border-white/10 print:border-gray-300">
                  <span className="text-gray-400 print:text-gray-700">
                    Descontos
                  </span>
                  <span className="text-xl font-bold text-red-400 print:text-red-600">
                    - {formatarReal(fechamentoCaixa.descontos)}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center py-4 bg-primary-500/10 print:bg-blue-50 rounded-lg px-4 mt-4">
                <span className="text-lg font-bold text-white print:text-gray-900">
                  TOTAL LÍQUIDO
                </span>
                <span className="text-3xl font-bold gradient-text print:text-blue-600">
                  {formatarReal(
                    (fechamentoCaixa.valorTotal || 0) - (fechamentoCaixa.descontos || 0)
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Observações */}
          <div className="card p-8 print:border print:border-gray-300 print:mt-6 print:page-break-before">
            <h2 className="text-2xl font-bold text-white print:text-gray-900 mb-4">
              Observações
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-yellow-500/10 print:bg-yellow-50 border border-yellow-500/20 print:border-yellow-300 rounded-lg">
                <p className="text-sm text-yellow-200 print:text-yellow-800">
                  ⚠️ Confira se todos os valores conferem antes de finalizar o fechamento
                </p>
              </div>

              {fechamentoCaixa.comandasPendentes > 0 && (
                <div className="p-4 bg-red-500/10 print:bg-red-50 border border-red-500/20 print:border-red-300 rounded-lg">
                  <p className="text-sm text-red-200 print:text-red-800">
                    ⚠️ Existem {fechamentoCaixa.comandasPendentes} comanda(s) ainda não paga(s)
                  </p>
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-white/10 print:border-gray-300">
                <p className="text-sm text-gray-400 print:text-gray-600">
                  Data/Hora do Fechamento: {formatarDataHora(new Date())}
                </p>
              </div>

              {/* Assinaturas */}
              <div className="hidden print:block mt-12 pt-8 border-t border-gray-300">
                <div className="grid grid-cols-2 gap-12">
                  <div>
                    <div className="border-t border-gray-400 pt-2 mt-16">
                      <p className="text-center text-gray-700">Operador de Caixa</p>
                    </div>
                  </div>
                  <div>
                    <div className="border-t border-gray-400 pt-2 mt-16">
                      <p className="text-center text-gray-700">Responsável/Gerente</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-12 text-center print:hidden">
          <p className="text-gray-400 text-lg">
            Nenhum dado disponível para fechamento
          </p>
        </div>
      )}
    </div>
  );
}
