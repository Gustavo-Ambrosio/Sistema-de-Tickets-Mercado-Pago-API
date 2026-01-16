'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { payments } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';
import Script from 'next/script';
import {
  Loader2,
  Copy,
  CheckCircle2,
  Clock,
  QrCode,
  ArrowLeft,
  RefreshCw,
  CreditCard,
  Smartphone
} from 'lucide-react';

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated, loadFromStorage, user } = useAuthStore();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);

  // Método de pagamento selecionado
  const [metodoPagamento, setMetodoPagamento] = useState(null); // null, 'pix', 'card'
  const [processingCard, setProcessingCard] = useState(false);

  // Mercado Pago
  const [mpLoaded, setMpLoaded] = useState(false);
  const [cardForm, setCardForm] = useState(null);

  useEffect(() => {
    loadFromStorage();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      toast.error('Você precisa estar logado para ver este pagamento.');
      return;
    }

    fetchPaymentStatus();

    // Poll a cada 5 segundos para verificar se foi pago
    const interval = setInterval(() => {
      fetchPaymentStatus(true); // Silent check
    }, 5000);

    return () => clearInterval(interval);
  }, [params.id, isAuthenticated]);

  const fetchPaymentStatus = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);

    try {
      const response = await payments.checkStatus(params.id);
      setPayment(response.payment);

      // Se já tem método de pagamento definido COM DADOS (PIX com QR Code ou cartão processado)
      if (response.payment.metodoPagamento === 'pix' && response.payment.qrCode) {
        setMetodoPagamento('pix');
      } else if (response.payment.metodoPagamento === 'credit_card' || response.payment.metodoPagamento === 'debit_card') {
        // Cartão já foi processado, não permite tentar novamente
        // Deixa null para mostrar apenas o status
      }
      // Caso contrário, deixa null para mostrar seleção de método

      // Se foi aprovado, redireciona
      if (response.payment.status === 'APROVADO') {
        toast.success('Pagamento confirmado! 🎉');
        setTimeout(() => {
          router.push('/meus-ingressos');
        }, 2000);
      }
    } catch (err) {
      console.error('Erro ao buscar pagamento:', err);
      setError('Pagamento não encontrado ou você não tem permissão para visualizá-lo.');
      if (!silent) {
        toast.error('Erro ao carregar pagamento.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleSelectPaymentMethod = async (method) => {
    setMetodoPagamento(method);

    if (method === 'pix') {
      // Gera PIX
      toast.loading('Gerando QR Code PIX...');
      try {
        const response = await payments.createPix(params.id);
        toast.dismiss();
        toast.success('QR Code gerado!');
        // Recarrega payment com dados do PIX
        await fetchPaymentStatus();
      } catch (error) {
        toast.dismiss();
        toast.error('Erro ao gerar PIX');
        setMetodoPagamento(null);
      }
    }
    // Se cartão, só muda o estado, o formulário vai aparecer
  };

  const handleCopyPixCode = () => {
    if (!payment?.pixCopiaECola) {
      toast.error('Código PIX não disponível');
      return;
    }

    navigator.clipboard.writeText(payment.pixCopiaECola);
    toast.success('Código PIX copiado!');
  };

  const handleCheckPayment = async () => {
    setChecking(true);
    await fetchPaymentStatus();
    setChecking(false);
  };

  // Inicializar Mercado Pago SDK
  const handleMPLoad = () => {
    if (typeof window !== 'undefined' && window.MercadoPago && process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY) {
      setMpLoaded(true);
    }
  };

  // Criar formulário de cartão
  useEffect(() => {
    if (mpLoaded && metodoPagamento === 'card' && !cardForm && payment) {
      try {
        const mp = new window.MercadoPago(process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY);

        const form = mp.cardForm({
          amount: String(payment.valor),
          iframe: true,
          form: {
            id: 'form-checkout',
            cardNumber: { id: 'form-checkout__cardNumber', placeholder: 'Número do cartão' },
            expirationDate: { id: 'form-checkout__expirationDate', placeholder: 'MM/AA' },
            securityCode: { id: 'form-checkout__securityCode', placeholder: 'CVV' },
            cardholderName: { id: 'form-checkout__cardholderName', placeholder: 'Titular do cartão' },
            issuer: { id: 'form-checkout__issuer' },
            installments: { id: 'form-checkout__installments' },
            identificationType: { id: 'form-checkout__identificationType' },
            identificationNumber: { id: 'form-checkout__identificationNumber', placeholder: 'CPF' },
            cardholderEmail: { id: 'form-checkout__cardholderEmail', placeholder: 'Email' }
          },
          callbacks: {
            onFormMounted: error => {
              if (error) {
                console.error('Erro ao montar formulário:', error);
                toast.error('Erro ao carregar formulário de cartão');
              }
            },
            onSubmit: event => {
              event.preventDefault();
              handleCardSubmit();
            },
            onFetching: (resource) => {
              console.log('Buscando:', resource);
            }
          }
        });

        setCardForm(form);
      } catch (error) {
        console.error('Erro ao inicializar Mercado Pago:', error);
        toast.error('Erro ao carregar sistema de pagamento');
      }
    }
  }, [mpLoaded, metodoPagamento, payment, cardForm]);

  const handleCardSubmit = async () => {
    if (!cardForm) return;

    setProcessingCard(true);

    try {
      const cardData = cardForm.getCardFormData();

      const response = await payments.createCard(params.id, {
        token: cardData.token,
        paymentMethodId: cardData.paymentMethodId,
        issuerId: cardData.issuerId,
        installments: cardData.installments
      });

      if (response.payment.approved) {
        toast.success('Pagamento aprovado! 🎉');
        setTimeout(() => {
          router.push('/meus-ingressos');
        }, 2000);
      } else {
        toast.error(`Pagamento não aprovado: ${response.payment.statusDetail}`);
        // Recarrega para mostrar status atualizado
        await fetchPaymentStatus();
      }
    } catch (error) {
      console.error('Erro ao processar cartão:', error);
      const errorMessage = error.response?.data?.message || 'Erro ao processar pagamento';
      toast.error(errorMessage);
    } finally {
      setProcessingCard(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-20 px-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary-400" />
        <p className="mt-4 text-white/70">Carregando pagamento...</p>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-20 px-4">
        <div className="card max-w-md text-center">
          <div className="bg-red-400/10 border border-red-400/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Erro</h2>
          <p className="text-white/70 mb-6">{error || 'Pagamento não encontrado'}</p>
          <Link href="/comprar" className="btn-primary">
            Fazer Nova Compra
          </Link>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'APROVADO':
        return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'PENDENTE':
        return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'REJEITADO':
      case 'CANCELADO':
        return 'text-red-400 bg-red-400/10 border-red-400/30';
      default:
        return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'APROVADO':
        return 'Pagamento Aprovado';
      case 'PENDENTE':
        return 'Aguardando Pagamento';
      case 'REJEITADO':
        return 'Pagamento Rejeitado';
      case 'CANCELADO':
        return 'Pagamento Cancelado';
      case 'REEMBOLSADO':
        return 'Pagamento Reembolsado';
      default:
        return status;
    }
  };

  return (
    <>
      {/* SDK do Mercado Pago */}
      <Script
        src="https://sdk.mercadopago.com/js/v2"
        onLoad={handleMPLoad}
      />

      <div className="min-h-screen py-20 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Header */}
          <div className="mb-6">
            <Link href="/comprar" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-4">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Link>

            <h1 className="text-4xl font-bold font-display mb-2">
              Pagamento
            </h1>
            <p className="text-white/70">
              Complete o pagamento para garantir seus ingressos
            </p>
          </div>

          {/* Status */}
          <div className={`flex items-center gap-3 p-4 rounded-lg border mb-6 ${getStatusColor(payment.status)}`}>
            {payment.status === 'APROVADO' ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <Clock className="w-6 h-6" />
            )}
            <span className="font-semibold text-lg">{getStatusText(payment.status)}</span>
          </div>

          {/* Pagamento Pendente */}
          {payment.status === 'PENDENTE' && (
            <div className="card space-y-6">
              {/* Valor */}
              <div className="text-center">
                <p className="text-white/70 mb-2">Valor a Pagar</p>
                <p className="text-4xl font-bold gradient-text">
                  R$ {payment.valor.toFixed(2)}
                </p>
                <p className="text-white/50 text-sm mt-2">
                  {payment.tickets?.length || 0} ingresso(s)
                </p>
              </div>

              {/* Seleção de Método (se ainda não selecionou) */}
              {!metodoPagamento && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-center mb-4">Escolha a forma de pagamento</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* PIX */}
                    <button
                      onClick={() => handleSelectPaymentMethod('pix')}
                      className="bg-white/5 hover:bg-white/10 border-2 border-white/10 hover:border-purple-500 rounded-xl p-6 transition-all active:scale-95 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                          <Smartphone className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white mb-1">PIX</h4>
                          <p className="text-sm text-white/60">Pagamento instantâneo</p>
                        </div>
                      </div>
                    </button>

                    {/* Cartão */}
                    <button
                      onClick={() => handleSelectPaymentMethod('card')}
                      className="bg-white/5 hover:bg-white/10 border-2 border-white/10 hover:border-purple-500 rounded-xl p-6 transition-all active:scale-95 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                          <CreditCard className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white mb-1">Cartão</h4>
                          <p className="text-sm text-white/60">Crédito ou Débito</p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Interface PIX */}
              {metodoPagamento === 'pix' && payment.qrCode && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">Pagamento via PIX</h3>
                    <button
                      onClick={() => setMetodoPagamento(null)}
                      className="text-sm text-white/60 hover:text-white"
                    >
                      Trocar método
                    </button>
                  </div>

                  {/* QR Code */}
                  <div className="bg-white p-6 rounded-xl">
                    <div className="flex flex-col items-center">
                      <QrCode className="w-8 h-8 text-gray-600 mb-4" />
                      <img
                        src={`data:image/png;base64,${payment.qrCode}`}
                        alt="QR Code PIX"
                        className="w-64 h-64"
                      />
                      <p className="text-gray-600 text-sm mt-4 text-center">
                        Escaneie o QR Code com o app do seu banco
                      </p>
                    </div>
                  </div>

                  {/* Código Pix Copia e Cola */}
                  {payment.pixCopiaECola && (
                    <div>
                      <label className="label-field text-center block mb-2">
                        Ou copie o código PIX
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={payment.pixCopiaECola}
                          readOnly
                          className="input-field flex-1 text-sm font-mono"
                        />
                        <button
                          onClick={handleCopyPixCode}
                          className="btn-secondary flex items-center gap-2"
                        >
                          <Copy className="w-4 h-4" />
                          Copiar
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Instruções */}
                  <div className="bg-primary-400/10 border border-primary-400/30 p-4 rounded-lg">
                    <h4 className="font-semibold mb-3">📱 Como pagar:</h4>
                    <ol className="text-sm text-white/70 space-y-2 list-decimal list-inside">
                      <li>Abra o app do seu banco</li>
                      <li>Escolha a opção PIX</li>
                      <li>Escaneie o QR Code ou cole o código</li>
                      <li>Confirme o pagamento</li>
                      <li>Aguarde a confirmação (geralmente instantâneo)</li>
                    </ol>
                  </div>

                  {/* Botão Verificar */}
                  <button
                    onClick={handleCheckPayment}
                    disabled={checking}
                    className="btn-outline w-full flex items-center justify-center gap-2"
                  >
                    {checking ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Verificando...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-5 h-5" />
                        Já Paguei - Verificar Status
                      </>
                    )}
                  </button>

                  <p className="text-center text-white/50 text-sm">
                    ⏱️ Verificação automática a cada 5 segundos
                  </p>
                </div>
              )}

              {/* Interface Cartão */}
              {metodoPagamento === 'card' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">Pagamento com Cartão</h3>
                    <button
                      onClick={() => setMetodoPagamento(null)}
                      className="text-sm text-white/60 hover:text-white"
                    >
                      Trocar método
                    </button>
                  </div>

                  {!mpLoaded ? (
                    <div className="text-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary-400 mx-auto mb-4" />
                      <p className="text-white/70">Carregando formulário...</p>
                    </div>
                  ) : (
                    <form id="form-checkout" className="space-y-4">
                      <div>
                        <label className="label-field">Número do Cartão</label>
                        <div id="form-checkout__cardNumber" className="input-field"></div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="label-field">Validade</label>
                          <div id="form-checkout__expirationDate" className="input-field"></div>
                        </div>
                        <div>
                          <label className="label-field">CVV</label>
                          <div id="form-checkout__securityCode" className="input-field"></div>
                        </div>
                      </div>

                      <div>
                        <label className="label-field">Nome no Cartão</label>
                        <input
                          id="form-checkout__cardholderName"
                          className="input-field"
                          type="text"
                          placeholder="Como está no cartão"
                        />
                      </div>

                      <div>
                        <label className="label-field">Email</label>
                        <input
                          id="form-checkout__cardholderEmail"
                          className="input-field"
                          type="email"
                          defaultValue={user?.email || ''}
                          placeholder="seuemail@exemplo.com"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="label-field">Tipo de Documento</label>
                          <select id="form-checkout__identificationType" className="input-field"></select>
                        </div>
                        <div>
                          <label className="label-field">CPF</label>
                          <input
                            id="form-checkout__identificationNumber"
                            className="input-field"
                            type="text"
                            placeholder="000.000.000-00"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="label-field">Banco Emissor</label>
                        <select id="form-checkout__issuer" className="input-field"></select>
                      </div>

                      <div>
                        <label className="label-field">Parcelas</label>
                        <select id="form-checkout__installments" className="input-field"></select>
                      </div>

                      <button
                        type="submit"
                        disabled={processingCard}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                      >
                        {processingCard ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Processando...
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-5 h-5" />
                            Pagar R$ {payment.valor.toFixed(2)}
                          </>
                        )}
                      </button>

                      <p className="text-center text-white/50 text-xs">
                        🔒 Pagamento seguro via Mercado Pago
                      </p>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Pagamento Aprovado */}
          {payment.status === 'APROVADO' && (
            <div className="card text-center space-y-6">
              <div className="bg-green-400/10 border border-green-400/30 rounded-full w-20 h-20 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-12 h-12 text-green-400" />
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-2">Pagamento Confirmado!</h2>
                <p className="text-white/70">
                  Seus ingressos estão prontos
                </p>
              </div>

              <div className="text-3xl font-bold gradient-text">
                R$ {payment.valor.toFixed(2)}
              </div>

              <Link href="/meus-ingressos" className="btn-primary w-full">
                Ver Meus Ingressos
              </Link>
            </div>
          )}

          {/* Pagamento Rejeitado/Cancelado */}
          {(payment.status === 'REJEITADO' || payment.status === 'CANCELADO') && (
            <div className="card text-center space-y-6">
              <div className="bg-red-400/10 border border-red-400/30 rounded-full w-20 h-20 flex items-center justify-center mx-auto">
                <Clock className="w-12 h-12 text-red-400" />
              </div>

              <div>
                <h2 className="text-2xl font-bold mb-2">{getStatusText(payment.status)}</h2>
                <p className="text-white/70">
                  Este pagamento não pode ser processado
                </p>
              </div>

              <Link href="/comprar" className="btn-primary w-full">
                Fazer Nova Compra
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
