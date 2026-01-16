'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { tickets, payments } from '@/lib/api';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

// Dados dos lotes de ingresso (hardcoded, como na landing page)
const ticketLots = [
  { id: 'lote1', name: '1º LOTE', price: 120.00, quantity: 150, soldOut: true },
  { id: 'lote2', name: '2º LOTE', price: 140.00, quantity: 150, soldOut: false },
  { id: 'lote3', name: '3º LOTE', price: 160.00, quantity: 100, soldOut: false },
];

export default function BuyTicketsPage() {
  const router = useRouter();
  const { isAuthenticated, loadFromStorage } = useAuthStore();
  const [isInitialised, setIsInitialised] = useState(false);
  const [selectedLotId, setSelectedLotId] = useState(ticketLots.find(lot => !lot.soldOut)?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const maxTicketsPerCpf = 2; // Hardcoded limit as per backend rule

  useEffect(() => {
    loadFromStorage();
    setIsInitialised(true);
  }, []); // Executa apenas uma vez para carregar o estado inicial

  useEffect(() => {
    // Roda apenas depois do estado ter sido inicializado
    if (isInitialised && !isAuthenticated) {
      router.push('/login');
      toast.error('Você precisa estar logado para comprar ingressos.');
    }
  }, [isAuthenticated, isInitialised, router]);

  const selectedLot = ticketLots.find(lot => lot.id === selectedLotId);
  const totalPrice = selectedLot ? selectedLot.price * quantity : 0;
  
  const handleQuantityChange = (e) => {
    const value = Math.max(1, Math.min(maxTicketsPerCpf, parseInt(e.target.value) || 1));
    setQuantity(value);
  };

  const handlePurchase = async () => {
    toast.dismiss();
    if (!isAuthenticated) {
      toast.error('Você precisa estar logado para finalizar a compra.');
      router.push('/login');
      return;
    }
    if (!selectedLot) {
      toast.error('Selecione um lote de ingresso válido.');
      return;
    }
    if (quantity <= 0) {
      toast.error('A quantidade deve ser de pelo menos 1 ingresso.');
      return;
    }

    setLoading(true);

    try {
      // Converte ID do lote para número (1, 2 ou 3)
      const loteNumero = selectedLotId === 'lote1' ? 1 :
                         selectedLotId === 'lote2' ? 2 : 3;

      // Criar pedido de ingressos
      const response = await tickets.create(quantity, loteNumero);

      toast.success(`${quantity} ingresso(s) criado(s)! Escolha a forma de pagamento.`);

      // Redirecionar para página de pagamento (usuário escolhe método lá)
      router.push(`/pagamento/${response.payment.id}`);

    } catch (error) {
      console.error('Erro ao criar pedido:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Erro ao criar pedido. Tente novamente.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isInitialised || !isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-theme(spacing.20))]">
        <Loader2 className="w-10 h-10 animate-spin text-primary-400" />
        <p className="mt-2 text-white/70">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-theme(spacing.20))] py-12 px-4">
      <div className="card w-full max-w-2xl p-8 space-y-6">
        <h2 className="text-3xl font-bold font-display text-center gradient-text">Comprar Ingressos</h2>
        
        <div className="space-y-4">
          <label htmlFor="lot" className="label-field">Selecione o Lote</label>
          <select
            id="lot"
            className="input-field"
            value={selectedLotId}
            onChange={(e) => setSelectedLotId(e.target.value)}
          >
            {ticketLots.map(lot => (
              <option key={lot.id} value={lot.id} disabled={lot.soldOut}>
                {lot.name} - R$ {lot.price.toFixed(2)} {lot.soldOut ? '(Esgotado)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-4">
          <label htmlFor="quantity" className="label-field">Quantidade (máx. {maxTicketsPerCpf})</label>
          <input
            id="quantity"
            type="number"
            min="1"
            max={maxTicketsPerCpf}
            value={quantity}
            onChange={handleQuantityChange}
            className="input-field"
            disabled={!selectedLot || selectedLot.soldOut}
          />
        </div>

        <div className="text-center text-xl font-bold font-display mt-6">
          Total: <span className="gradient-text">R$ {totalPrice.toFixed(2)}</span>
        </div>

        <button
          onClick={handlePurchase}
          className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!selectedLot || selectedLot.soldOut || quantity <= 0 || loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processando...
            </>
          ) : (
            'Finalizar Compra'
          )}
        </button>

        <p className="text-center text-sm text-white/70">
          Você será redirecionado para o pagamento após finalizar.
        </p>
      </div>
    </div>
  );
}
