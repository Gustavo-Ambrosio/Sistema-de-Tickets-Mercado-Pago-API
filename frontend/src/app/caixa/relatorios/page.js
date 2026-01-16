'use client';

import { useState, useEffect } from 'react';
import { useCaixaStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function RelatoriosPage() {
  const { relatorioVendas, gerarRelatorioVendas } = useCaixaStore();
  const [loading, setLoading] = useState(false);
  const [dataFiltro, setDataFiltro] = useState('');

  useEffect(() => {
    carregarRelatorio();
  }, []);

  const carregarRelatorio = async (data = null) => {
    setLoading(true);
    const response = await gerarRelatorioVendas(data);

    if (!response.success) {
      toast.error(response.error || 'Erro ao carregar relatório');
    }

    setLoading(false);
  };

  const handleFiltrarData = () => {
    if (dataFiltro) {
      carregarRelatorio(dataFiltro);
    } else {
      carregarRelatorio();
    }
  };

  const formatarReal = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  };

  const formatarData = (data) => {
    return new Date(data).toLocaleDateString('pt-BR', {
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display gradient-text">
            Relatórios de Vendas
          </h1>
          <p className="text-gray-400 mt-1">
            Análise de vendas e métodos de pagamento
          </p>
        </div>

        <button
          onClick={() => carregarRelatorio(dataFiltro || null)}
          disabled={loading}
          className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Atualizar
        </button>
      </div>

      {/* Filtro de Data */}
      <div className="card p-6">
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
              carregarRelatorio();
            }}
            className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Limpar
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <p className="text-gray-400 mt-4">Carregando relatório...</p>
        </div>
      ) : relatorioVendas ? (
        <>
          {/* Cards de Resumo */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-6">
              <p className="text-sm text-gray-400 mb-2">Total de Comandas</p>
              <p className="text-3xl font-bold text-white">
                {relatorioVendas.totalComandas || 0}
              </p>
            </div>

            <div className="card p-6">
              <p className="text-sm text-gray-400 mb-2">Comandas Pagas</p>
              <p className="text-3xl font-bold text-green-400">
                {relatorioVendas.comandasPagas || 0}
              </p>
            </div>

            <div className="card p-6">
              <p className="text-sm text-gray-400 mb-2">Comandas Pendentes</p>
              <p className="text-3xl font-bold text-yellow-400">
                {relatorioVendas.comandasPendentes || 0}
              </p>
            </div>

            <div className="card p-6">
              <p className="text-sm text-gray-400 mb-2">Valor Total</p>
              <p className="text-3xl font-bold gradient-text">
                {formatarReal(relatorioVendas.valorTotal || 0)}
              </p>
            </div>
          </div>

          {/* Vendas por Método de Pagamento */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-white mb-6">
              Vendas por Método de Pagamento
            </h2>

            {relatorioVendas.porMetodoPagamento && relatorioVendas.porMetodoPagamento.length > 0 ? (
              <div className="space-y-4">
                {relatorioVendas.porMetodoPagamento.map((metodo) => (
                  <div key={metodo.metodoPagamento} className="p-4 bg-white/5 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {metodo.metodoPagamento}
                        </h3>
                        <p className="text-sm text-gray-400">
                          {metodo.quantidade} transaç{metodo.quantidade === 1 ? 'ão' : 'ões'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary-400">
                          {formatarReal(metodo.total)}
                        </p>
                        <p className="text-sm text-gray-400">
                          {((metodo.total / (relatorioVendas.valorTotal || 1)) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    {/* Barra de Progresso */}
                    <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full transition-all"
                        style={{
                          width: `${(metodo.total / (relatorioVendas.valorTotal || 1)) * 100}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-400 py-8">
                Nenhuma venda registrada no período
              </p>
            )}
          </div>

          {/* Produtos Mais Vendidos */}
          {relatorioVendas.produtosMaisVendidos && relatorioVendas.produtosMaisVendidos.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-6">
                Produtos Mais Vendidos
              </h2>

              <div className="space-y-3">
                {relatorioVendas.produtosMaisVendidos.map((produto, index) => (
                  <div key={produto.productId} className="flex items-center gap-4 p-4 bg-white/5 rounded-lg">
                    <div className="flex-shrink-0 w-8 h-8 bg-primary-500/20 rounded-full flex items-center justify-center">
                      <span className="text-primary-400 font-bold">#{index + 1}</span>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-white font-medium">{produto.nome}</h3>
                      <p className="text-sm text-gray-400">
                        {produto.quantidade} unidade(s) vendida(s)
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold text-primary-400">
                        {formatarReal(produto.total)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Últimas Transações */}
          {relatorioVendas.ultimasTransacoes && relatorioVendas.ultimasTransacoes.length > 0 && (
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-6">
                Últimas Transações
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                        Comanda
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                        Método
                      </th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                        Data/Hora
                      </th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                        Valor
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorioVendas.ultimasTransacoes.map((transacao) => (
                      <tr key={transacao.id} className="border-b border-white/5 hover:bg-white/5">
                        <td className="py-3 px-4 text-white">
                          #{transacao.comanda?.numero || 'N/A'}
                        </td>
                        <td className="py-3 px-4 text-gray-300">
                          {transacao.metodoPagamento}
                        </td>
                        <td className="py-3 px-4 text-gray-400 text-sm">
                          {formatarData(transacao.registradoEm)}
                        </td>
                        <td className="py-3 px-4 text-right text-primary-400 font-medium">
                          {formatarReal(transacao.valor)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="card p-12 text-center">
          <p className="text-gray-400 text-lg">
            Nenhum dado disponível para relatório
          </p>
        </div>
      )}
    </div>
  );
}
