'use client';

import { useState, useEffect } from 'react';
import { useCaixaStore } from '@/lib/store';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function PagamentoPage() {
  const router = useRouter();
  const params = useParams();
  const numero = params.numero;

  const { comandaAtual, buscarComandaParaPagamento, processarPagamento } = useCaixaStore();
  const [loading, setLoading] = useState(true);
  const [processando, setProcessando] = useState(false);

  const [metodoPagamento, setMetodoPagamento] = useState('DINHEIRO');
  const [valorPago, setValorPago] = useState('');
  const [bandeira, setBandeira] = useState('');
  const [ultimos4, setUltimos4] = useState('');

  const [pixGerado, setPixGerado] = useState(null);

  useEffect(() => {
    carregarComanda();
  }, [numero]);

  const carregarComanda = async () => {
    setLoading(true);
    const response = await buscarComandaParaPagamento(parseInt(numero));

    if (!response.success) {
      toast.error(response.error || 'Comanda não encontrada');
      router.push('/caixa/painel');
    } else {
      // Preenche valor pago com o total da comanda
      setValorPago(response.data.valorTotal.toFixed(2));
    }

    setLoading(false);
  };

  const calcularTroco = () => {
    if (metodoPagamento !== 'DINHEIRO') return 0;
    const pago = parseFloat(valorPago) || 0;
    const total = comandaAtual?.valorTotal || 0;
    return Math.max(0, pago - total);
  };

  const handleProcessarPagamento = async () => {
    if (!comandaAtual) return;

    // Validações
    if (!metodoPagamento) {
      toast.error('Selecione um método de pagamento');
      return;
    }

    const valorPagoNum = parseFloat(valorPago);
    if (!valorPagoNum || valorPagoNum <= 0) {
      toast.error('Valor pago inválido');
      return;
    }

    if (valorPagoNum < comandaAtual.valorTotal) {
      toast.error('Valor pago é menor que o total da comanda');
      return;
    }

    if ((metodoPagamento === 'DEBITO' || metodoPagamento === 'CREDITO') && (!bandeira || !ultimos4)) {
      toast.error('Preencha a bandeira e os últimos 4 dígitos do cartão');
      return;
    }

    setProcessando(true);

    const pagamentoData = {
      comandaId: comandaAtual.id,
      metodoPagamento,
      valorPago: valorPagoNum,
    };

    if (metodoPagamento === 'DEBITO' || metodoPagamento === 'CREDITO') {
      pagamentoData.bandeira = bandeira;
      pagamentoData.ultimos4 = ultimos4;
    }

    const response = await processarPagamento(pagamentoData);

    if (response.success) {
      if (metodoPagamento === 'PIX' && response.data.pixQrCode) {
        setPixGerado(response.data);
        toast.success('QR Code PIX gerado! Aguarde o pagamento...');
      } else {
        const troco = calcularTroco();
        if (troco > 0) {
          toast.success(`Pagamento processado! Troco: ${formatarReal(troco)}`);
        } else {
          toast.success('Pagamento processado com sucesso!');
        }

        setTimeout(() => {
          router.push('/caixa/painel');
        }, 2000);
      }
    } else {
      toast.error(response.error || 'Erro ao processar pagamento');
    }

    setProcessando(false);
  };

  const formatarReal = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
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
        <Link href="/caixa/painel" className="text-primary-400 hover:underline mt-4 inline-block">
          Voltar ao painel
        </Link>
      </div>
    );
  }

  if (pixGerado) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">QR Code PIX Gerado</h2>

          {pixGerado.pixQrCode && (
            <div className="bg-white p-6 rounded-lg inline-block mb-4">
              <img
                src={`data:image/png;base64,${pixGerado.pixQrCode}`}
                alt="QR Code PIX"
                className="w-64 h-64"
              />
            </div>
          )}

          {pixGerado.pixCopiaECola && (
            <div className="mb-6">
              <p className="text-sm text-gray-400 mb-2">Código Copia e Cola:</p>
              <div className="bg-gray-800 p-3 rounded-lg">
                <p className="text-xs text-gray-300 font-mono break-all">{pixGerado.pixCopiaECola}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={() => {
                setPixGerado(null);
                router.push('/caixa/painel');
              }}
              className="btn-primary w-full"
            >
              Confirmar Pagamento Recebido
            </button>

            <button
              onClick={() => setPixGerado(null)}
              className="w-full bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Voltar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/caixa/painel"
          className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 mb-4"
        >
          ← Voltar ao painel
        </Link>

        <h1 className="text-3xl font-bold font-display gradient-text">
          Processar Pagamento - Comanda #{comandaAtual.numero}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resumo da Comanda */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-white mb-4">Resumo da Comanda</h2>

          {comandaAtual.itens && comandaAtual.itens.length > 0 ? (
            <div className="space-y-2 mb-4">
              {comandaAtual.itens.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-400">
                    {item.quantidade}x {item.product.nome}
                  </span>
                  <span className="text-white">{formatarReal(item.valorTotal)}</span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="pt-4 border-t border-white/10">
            <div className="flex justify-between items-center">
              <span className="text-lg text-gray-400">Total:</span>
              <span className="text-3xl font-bold gradient-text">
                {formatarReal(comandaAtual.valorTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Método de Pagamento */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-white mb-4">Método de Pagamento</h2>

          <div className="space-y-4">
            {/* Seletor de Método */}
            <div className="grid grid-cols-2 gap-3">
              {['DINHEIRO', 'PIX', 'DEBITO', 'CREDITO'].map((metodo) => (
                <button
                  key={metodo}
                  onClick={() => setMetodoPagamento(metodo)}
                  className={`p-4 rounded-lg font-medium transition-all ${
                    metodoPagamento === metodo
                      ? 'bg-primary-500 text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {metodo}
                </button>
              ))}
            </div>

            {/* Valor Pago */}
            <div>
              <label className="label-field">Valor Pago</label>
              <input
                type="number"
                step="0.01"
                className="input-field text-2xl font-bold text-center"
                value={valorPago}
                onChange={(e) => setValorPago(e.target.value)}
              />
            </div>

            {/* Campos específicos para Cartão */}
            {(metodoPagamento === 'DEBITO' || metodoPagamento === 'CREDITO') && (
              <>
                <div>
                  <label className="label-field">Bandeira</label>
                  <select
                    className="input-field"
                    value={bandeira}
                    onChange={(e) => setBandeira(e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    <option value="Visa">Visa</option>
                    <option value="Mastercard">Mastercard</option>
                    <option value="Elo">Elo</option>
                    <option value="American Express">American Express</option>
                    <option value="Hipercard">Hipercard</option>
                  </select>
                </div>

                <div>
                  <label className="label-field">Últimos 4 dígitos</label>
                  <input
                    type="text"
                    maxLength="4"
                    className="input-field text-center text-xl"
                    placeholder="****"
                    value={ultimos4}
                    onChange={(e) => setUltimos4(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </>
            )}

            {/* Troco (Dinheiro) */}
            {metodoPagamento === 'DINHEIRO' && calcularTroco() > 0 && (
              <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                <div className="flex justify-between items-center">
                  <span className="text-green-400">Troco:</span>
                  <span className="text-2xl font-bold text-green-400">
                    {formatarReal(calcularTroco())}
                  </span>
                </div>
              </div>
            )}

            {/* Botão de Processar */}
            <button
              onClick={handleProcessarPagamento}
              disabled={processando}
              className="btn-primary w-full text-lg py-4"
            >
              {processando ? 'Processando...' : 'Confirmar Pagamento'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
