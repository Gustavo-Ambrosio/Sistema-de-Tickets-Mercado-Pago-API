'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { Ticket, DollarSign, Calendar, Info, Loader2, CreditCard, AlertCircle } from 'lucide-react';
import { tickets as ticketsAPI } from '@/lib/api';

export default function MyTicketsPage() {
  const router = useRouter();
  const { isAuthenticated, token, loadFromStorage } = useAuthStore();
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isInitialised, setIsInitialised] = useState(false);

  useEffect(() => {
    loadFromStorage();
    setIsInitialised(true);
  }, []);

  useEffect(() => {
    if (!isInitialised) return;

    if (!isAuthenticated) {
      router.push('/login');
      toast.error('Você precisa estar logado para ver seus ingressos.');
      return;
    }

    const fetchTickets = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await ticketsAPI.getMyTickets();

        // Mapeia os dados da API para o formato esperado
        const mappedTickets = response.ingressos.map(ticket => ({
          id: ticket.id,
          code: ticket.codigo,
          status: ticket.status,
          lot: `${ticket.lote}º LOTE`,
          price: ticket.valor,
          createdAt: new Date(ticket.createdAt),
          payment: ticket.payment
        }));

        setTickets(mappedTickets);
      } catch (err) {
        console.error('Erro ao buscar ingressos:', err);
        setError('Erro ao carregar seus ingressos. Tente novamente mais tarde.');
        toast.error('Erro ao carregar ingressos.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTickets();
  }, [isAuthenticated, isInitialised, token, router]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary-400" />
          <p className="mt-2 text-white/70">Carregando ingressos...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-red-500 text-center">
          <p>{error}</p>
        </div>
      );
    }

    if (tickets.length === 0) {
      return (
        <div className="text-center text-white/70">
          <p>Você ainda não possui ingressos.</p>
          <Link href="/comprar" className="text-primary-400 hover:underline mt-2 inline-block">Compre seu ingresso agora!</Link>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {tickets.map(ticket => {
          const getStatusColor = (status) => {
            switch (status) {
              case 'PAGO':
                return 'text-green-400 bg-green-400/10 border-green-400/30';
              case 'USADO':
                return 'text-blue-400 bg-blue-400/10 border-blue-400/30';
              case 'PENDENTE':
                return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
              case 'CANCELADO':
                return 'text-red-400 bg-red-400/10 border-red-400/30';
              default:
                return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
            }
          };

          const getStatusText = (status) => {
            switch (status) {
              case 'PAGO':
                return '✓ Pago';
              case 'USADO':
                return '✓ Usado';
              case 'PENDENTE':
                return '⏳ Aguardando Pagamento';
              case 'CANCELADO':
                return '✗ Cancelado';
              default:
                return status;
            }
          };

          return (
            <div key={ticket.id} className="card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold font-display mb-2">{ticket.code}</h3>
                  <div className="space-y-1">
                    <p className="text-white/70 text-sm flex items-center gap-2">
                      <Ticket className="w-4 h-4" /> {ticket.lot}
                    </p>
                    <p className="text-white/70 text-sm flex items-center gap-2">
                      <DollarSign className="w-4 h-4" /> R$ {ticket.price.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className={`px-4 py-2 rounded-lg border font-semibold text-sm ${getStatusColor(ticket.status)}`}>
                  {getStatusText(ticket.status)}
                </div>
              </div>

              {/* Alerta e Botões para PENDENTE */}
              {ticket.status === 'PENDENTE' && ticket.payment && (
                <div className="space-y-3">
                  <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-lg p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-yellow-400 font-semibold mb-1">Pagamento Pendente</p>
                      <p className="text-sm text-white/70">
                        Complete o pagamento para garantir seu ingresso!
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      href={`/pagamento/${ticket.payment.id}`}
                      className="btn-primary flex items-center justify-center gap-2 flex-1"
                    >
                      <CreditCard className="w-4 h-4" />
                      Pagar Agora
                    </Link>
                    <Link
                      href={`/ingresso/${ticket.id}`}
                      className="btn-secondary text-sm flex items-center justify-center gap-2"
                    >
                      <Info className="w-4 h-4" />
                      Ver Detalhes
                    </Link>
                  </div>
                </div>
              )}

              {/* Botão para PAGO */}
              {ticket.status === 'PAGO' && (
                <Link
                  href={`/ingresso/${ticket.id}`}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Ticket className="w-4 h-4" />
                  Ver Ingresso com QR Code
                </Link>
              )}

              {/* Botão para USADO */}
              {ticket.status === 'USADO' && (
                <Link
                  href={`/ingresso/${ticket.id}`}
                  className="btn-secondary w-full flex items-center justify-center gap-2"
                >
                  <Info className="w-4 h-4" />
                  Ver Detalhes
                </Link>
              )}

              {/* Botão para CANCELADO */}
              {ticket.status === 'CANCELADO' && (
                <div className="bg-red-400/10 border border-red-400/30 rounded-lg p-4 text-center">
                  <p className="text-red-400 text-sm">Este ingresso foi cancelado</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (!isInitialised || !isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-theme(spacing.20))]">
        <Loader2 className="w-10 h-10 animate-spin text-primary-400" />
        <p className="mt-2 text-white/70">Verificando autenticação...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-theme(spacing.20))] py-12 px-4">
      <div className="card w-full max-w-3xl p-8 space-y-6">
        <h2 className="text-3xl font-bold font-display text-center gradient-text">Meus Ingressos</h2>
        {renderContent()}
      </div>
    </div>
  );
}