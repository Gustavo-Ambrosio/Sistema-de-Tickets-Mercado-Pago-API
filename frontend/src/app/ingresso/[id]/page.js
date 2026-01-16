'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';
import { tickets } from '@/lib/api';
import { Loader2, ArrowLeft, Download } from 'lucide-react';
import { toPng } from 'html-to-image';

export default function TicketDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { id: ticketId } = params;
  const { isAuthenticated, user, token, loadFromStorage } = useAuthStore();
  const [ticket, setTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isInitialised, setIsInitialised] = useState(false);
  const ticketRef = useRef(null);

  useEffect(() => {
    loadFromStorage();
    setIsInitialised(true);
  }, []);

  useEffect(() => {
    if (!isInitialised) return;

    if (!isAuthenticated) {
      router.push('/login');
      toast.error('Você precisa estar logado para ver seu ingresso.');
      return;
    }

    const fetchTicket = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await tickets.getById(ticketId);
        const apiTicket = response.ticket;

        // Mapeia dados da API para formato esperado
        const mappedTicket = {
          id: apiTicket.id,
          code: apiTicket.codigo,
          status: apiTicket.status,
          lot: `${apiTicket.lote}º LOTE`,
          price: apiTicket.valor,
          createdAt: new Date(apiTicket.createdAt),
          ownerName: apiTicket.user?.nome || user?.nome || 'Usuário',
          ownerCpf: apiTicket.user?.cpf ? apiTicket.user.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '',
          qrCodeData: apiTicket.qrcodeData || `TICKET:${apiTicket.id}`,
          qrCodeImage: apiTicket.qrcodeImage
        };

        setTicket(mappedTicket);
      } catch (err) {
        console.error('Erro ao buscar ingresso:', err);
        setError('Erro ao carregar seu ingresso. Verifique se ele pertence a você.');
        toast.error('Erro ao carregar ingresso.');
      } finally {
        setIsLoading(false);
      }
    };

    if (ticketId) {
      fetchTicket();
    }
  }, [isAuthenticated, isInitialised, ticketId, token, user, router]);

  const handleDownload = () => {
    if (ticketRef.current === null) return;
    toPng(ticketRef.current, { cacheBust: true })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `ingresso-carnaval-${ticket?.code}.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error(err);
        toast.error('Erro ao baixar o ingresso.');
      });
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-theme(spacing.20))]">
          <Loader2 className="w-10 h-10 animate-spin text-primary-400" />
          <p className="mt-2 text-white/70">Carregando ingresso...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-theme(spacing.20))] text-center">
          <p className="text-red-500">{error}</p>
          <Link href="/meus-ingressos" className="btn-secondary mt-4">Voltar</Link>
        </div>
      );
    }
    if (ticket) {
      return (
        <div className="w-full max-w-sm">
          <div ref={ticketRef} className="card bg-gradient-to-br from-gray-800 via-gray-900 to-black p-6 space-y-4 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary-500 to-secondary-500"></div>
            <div className="text-center">
              <h2 className="text-2xl font-bold font-display gradient-text">Carnaval Open Bar</h2>
              <p className="text-sm text-white/80">Pato Branco/PR - 2026</p>
            </div>
            <div className="flex justify-center">
              {ticket.qrCodeImage ? (
                <img
                  src={ticket.qrCodeImage}
                  alt="QR Code do Ingresso"
                  className="rounded-lg border-4 border-white w-48 h-48"
                />
              ) : (
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(ticket.qrCodeData)}`}
                  alt="QR Code do Ingresso"
                  className="rounded-lg border-4 border-white"
                />
              )}
            </div>
            <div className="text-center">
              <p className="text-sm text-white/70">Código do Ingresso</p>
              <p className="text-2xl font-bold tracking-widest">{ticket.code}</p>
            </div>
            <div className="border-t border-dashed border-white/30 my-4"></div>
            <div>
              <p className="text-xs text-white/70">Nome</p>
              <p className="font-semibold">{ticket.ownerName}</p>
            </div>
            <div>
              <p className="text-xs text-white/70">CPF</p>
              <p className="font-semibold">{ticket.ownerCpf}</p>
            </div>
            <div className="text-center pt-4">
              <p className="text-lg font-bold text-green-400">{ticket.status}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <Link href="/meus-ingressos" className="btn-outline w-full flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </Link>
            <button onClick={handleDownload} className="btn-primary w-full flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> Baixar
            </button>
          </div>
        </div>
      );
    }
    return null; // No ticket data yet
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
      {renderContent()}
    </div>
  );
}