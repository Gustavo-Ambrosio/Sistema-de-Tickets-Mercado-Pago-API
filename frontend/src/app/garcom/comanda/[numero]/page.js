'use client';

import { useState, useEffect } from 'react';
import { useGarcomStore } from '@/lib/store';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ComandaDetalhesPage() {
  const router = useRouter();
  const params = useParams();
  const numero = params.numero;

  const { comandaAtual, buscarComanda, removerItem, fecharComanda } = useGarcomStore();
  const [loading, setLoading] = useState(true);
  const [fechando, setFechando] = useState(false);

  useEffect(() => {
    carregarComanda();
  }, [numero]);

  const carregarComanda = async () => {
    setLoading(true);
    const response = await buscarComanda(parseInt(numero));

    if (!response.success) {
      toast.error(response.error || 'Comanda não encontrada');
      router.push('/garcom/comandas');
    }

    setLoading(false);
  };

  const handleRemoverItem = async (itemId) => {
    if (!confirm('Tem certeza que deseja remover este item?')) {
      return;
    }

    const response = await removerItem(comandaAtual.id, itemId);

    if (response.success) {
      toast.success('Item removido com sucesso!');
      await carregarComanda();
    } else {
      toast.error(response.error || 'Erro ao remover item');
    }
  };

  const handleFecharComanda = async () => {
    if (!comandaAtual.itens || comandaAtual.itens.length === 0) {
      toast.error('Não é possível fechar uma comanda vazia');
      return;
    }

    if (!confirm(`Fechar comanda #${numero}?\n\nTotal: ${formatarReal(comandaAtual.valorTotal)}`)) {
      return;
    }

    setFechando(true);
    const response = await fecharComanda(comandaAtual.id);

    if (response.success) {
      toast.success('Comanda fechada com sucesso!');
      await carregarComanda();
    } else {
      toast.error(response.error || 'Erro ao fechar comanda');
    }

    setFechando(false);
  };

  const formatarReal = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  };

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

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        <p className="text-gray-400 mt-4">Carregando comanda...</p>
      </div>
    );
  }

  if (!comandaAtual) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-400 text-lg">Comanda não encontrada</p>
        <Link href="/garcom/comandas" className="text-primary-400 hover:underline mt-4 inline-block">
          Voltar para comandas
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href="/garcom/comandas"
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← Voltar
            </Link>
          </div>

          <h1 className="text-4xl font-bold font-display gradient-text mt-2">
            Comanda #{comandaAtual.numero}
          </h1>

          <div className="flex items-center gap-3 mt-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(comandaAtual.status)}`}>
              {comandaAtual.status}
            </span>
            <span className="text-sm text-gray-400">
              Aberta em {new Date(comandaAtual.abertaEm).toLocaleString('pt-BR')}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          {comandaAtual.status === 'ABERTA' && (
            <>
              <Link
                href={`/garcom/adicionar-item?comanda=${comandaAtual.id}&numero=${comandaAtual.numero}`}
                className="btn-primary"
              >
                + Adicionar Item
              </Link>

              <button
                onClick={handleFecharComanda}
                disabled={fechando || !comandaAtual.itens || comandaAtual.itens.length === 0}
                className="bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                {fechando ? 'Fechando...' : 'Fechar Comanda'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Total */}
      <div className="card p-6 bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-400">Total da Comanda</p>
            <p className="text-4xl font-bold font-display gradient-text">
              {formatarReal(comandaAtual.valorTotal)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Itens</p>
            <p className="text-3xl font-bold text-white">
              {comandaAtual.itens?.length || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Lista de Itens */}
      <div className="card p-6">
        <h2 className="text-xl font-bold text-white mb-4">Itens da Comanda</h2>

        {comandaAtual.itens && comandaAtual.itens.length > 0 ? (
          <div className="space-y-3">
            {comandaAtual.itens.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="flex-1">
                  <h3 className="text-white font-medium">{item.product.nome}</h3>
                  {item.observacao && (
                    <p className="text-sm text-gray-400 mt-1">
                      Obs: {item.observacao}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Registrado em {new Date(item.registradoEm).toLocaleString('pt-BR')}
                  </p>
                </div>

                <div className="text-right mr-4">
                  <p className="text-sm text-gray-400">Quantidade</p>
                  <p className="text-lg font-bold text-white">{item.quantidade}x</p>
                </div>

                <div className="text-right mr-4">
                  <p className="text-sm text-gray-400">Valor Unit.</p>
                  <p className="text-white">{formatarReal(item.valorUnit)}</p>
                </div>

                <div className="text-right mr-4">
                  <p className="text-sm text-gray-400">Subtotal</p>
                  <p className="text-lg font-bold text-primary-400">
                    {formatarReal(item.valorTotal)}
                  </p>
                </div>

                {comandaAtual.status === 'ABERTA' && (
                  <button
                    onClick={() => handleRemoverItem(item.id)}
                    className="text-red-400 hover:text-red-300 p-2 transition-colors"
                    title="Remover item"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-400">Nenhum item adicionado ainda</p>
            {comandaAtual.status === 'ABERTA' && (
              <Link
                href={`/garcom/adicionar-item?comanda=${comandaAtual.id}&numero=${comandaAtual.numero}`}
                className="text-primary-400 hover:underline mt-2 inline-block"
              >
                Adicionar primeiro item
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Informações adicionais */}
      {comandaAtual.fechadaEm && (
        <div className="card p-6">
          <h3 className="text-lg font-bold text-white mb-3">Informações de Fechamento</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Fechada em</p>
              <p className="text-white">{new Date(comandaAtual.fechadaEm).toLocaleString('pt-BR')}</p>
            </div>
            {comandaAtual.pagaEm && (
              <div>
                <p className="text-gray-400">Paga em</p>
                <p className="text-white">{new Date(comandaAtual.pagaEm).toLocaleString('pt-BR')}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
