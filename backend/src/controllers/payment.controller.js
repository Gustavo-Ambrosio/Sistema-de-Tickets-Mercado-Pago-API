/**
 * CONTROLLER DE PAGAMENTOS
 * Integração com Mercado Pago para PIX e Cartão
 */

const { MercadoPagoConfig, Payment } = require('mercadopago');
const prisma = require('../config/database');

// Configurar Mercado Pago - Sintaxe V2
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN
});

/**
 * Criar pagamento PIX
 * POST /api/payments/create-pix
 */
async function createPixPayment(req, res) {
  try {
    const { paymentId } = req.body;
    const userId = req.user.id;

    // Busca pagamento
    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
        status: 'PENDENTE'
      },
      include: {
        user: true,
        tickets: true
      }
    });

    if (!payment) {
      return res.status(404).json({
        error: 'Pagamento não encontrado',
        message: 'Pagamento inválido ou já processado'
      });
    }

    // Cria pagamento PIX no Mercado Pago
    const preference = {
      transaction_amount: Number(payment.valor), // Valor precisa ser numérico
      description: `Ingresso Carnaval Open Bar - ${payment.tickets.length}x`,
      payment_method_id: 'pix',
      payer: {
        email: payment.user.email,
        first_name: payment.user.nome.split(' ')[0],
        last_name: payment.user.nome.split(' ').slice(1).join(' ') || 'Silva',
        identification: {
          type: 'CPF',
          number: payment.user.cpf
        }
      },
      notification_url: `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/payments/webhook`,
      external_reference: payment.id
    };
    
    const paymentClient = new Payment(client);
    const response = await paymentClient.create({ body: preference });

    // Atualiza payment com dados do Mercado Pago
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        mercadopagoId: response.id.toString(),
        pixQrCode: response.point_of_interaction?.transaction_data?.qr_code_base64,
        pixCopiaECola: response.point_of_interaction?.transaction_data?.qr_code,
        metodoPagamento: 'pix'
      }
    });

    return res.json({
      message: 'PIX gerado com sucesso',
      payment: {
        id: payment.id,
        valor: payment.valor,
        status: 'PENDENTE',
        qrCode: response.point_of_interaction?.transaction_data?.qr_code_base64,
        pixCopiaECola: response.point_of_interaction?.transaction_data?.qr_code,
        expiresAt: response.date_of_expiration
      }
    });
  } catch (error) {
    console.error('Erro ao criar PIX:', error);
    // Tratar erros da API do Mercado Pago
    if (error.response?.data) {
        return res.status(error.response.data.status || 500).json(error.response.data);
    }
    return res.status(500).json({
      error: 'Erro ao gerar PIX',
      message: error.message || 'Erro interno do servidor'
    });
  }
}

/**
 * Webhook do Mercado Pago
 * POST /api/payments/webhook
 */
async function webhook(req, res) {
  try {
    const { type, data } = req.body;

    // Ignora notificações que não são de evento de pagamento
    if (type !== 'payment') {
      return res.status(200).send('OK');
    }
    
    const paymentClient = new Payment(client);
    const payment = await paymentClient.get({ id: data.id });
    
    if (!payment || !payment.external_reference) {
       console.warn('Webhook recebido para pagamento sem referência externa:', data.id);
       return res.status(400).send('Pagamento sem referência externa.');
    }

    const externalReference = payment.external_reference;
    const paymentStatus = payment.status;

    // Busca pagamento no banco
    const dbPayment = await prisma.payment.findUnique({
      where: { id: externalReference },
      include: { tickets: true }
    });

    if (!dbPayment) {
      console.error('Pagamento da webhook não encontrado no DB:', externalReference);
      return res.status(404).send('Payment not found in DB');
    }

    // Atualiza status do pagamento
    let newStatus = 'PENDENTE';

    switch (paymentStatus) {
      case 'approved':
        newStatus = 'APROVADO';
        break;
      case 'rejected':
      case 'cancelled':
        newStatus = 'REJEITADO';
        break;
      case 'refunded':
        newStatus = 'REEMBOLSADO';
        break;
      default:
        newStatus = 'PENDENTE';
    }

    // Atualiza pagamento somente se o status mudou
    if (dbPayment.status !== newStatus) {
        await prisma.payment.update({
          where: { id: dbPayment.id },
          data: { status: newStatus }
        });

        // Se aprovado, atualiza status dos ingressos para PAGO
        if (newStatus === 'APROVADO') {
          await prisma.ticket.updateMany({
            where: { paymentId: dbPayment.id },
            data: { status: 'PAGO' }
          });

          // TODO: Enviar email com QR Code

          console.log(`✅ Pagamento aprovado via webhook: ${dbPayment.id}`);
        }
    }

    return res.status(200).send('OK');
  } catch (error) {
    console.error('Erro no webhook:', error);
    if (error.response?.data) {
      console.error('Detalhes do erro da API MP:', error.response.data);
    }
    return res.status(500).send('Webhook Error');
  }
}

/**
 * Verifica status de um pagamento
 * GET /api/payments/:id/status
 */
async function checkPaymentStatus(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const payment = await prisma.payment.findFirst({
      where: {
        id,
        userId
      },
      include: {
        tickets: {
          select: {
            id: true,
            codigo: true,
            status: true,
            lote: true,
            valor: true
          }
        }
      }
    });

    if (!payment) {
      return res.status(404).json({
        error: 'Pagamento não encontrado'
      });
    }

    return res.json({
      payment: {
        id: payment.id,
        valor: payment.valor,
        status: payment.status,
        metodoPagamento: payment.metodoPagamento,
        createdAt: payment.createdAt,
        tickets: payment.tickets
      }
    });
  } catch (error) {
    console.error('Erro ao verificar pagamento:', error);
    return res.status(500).json({
      error: 'Erro ao verificar pagamento'
    });
  }
}

/**
 * Criar pagamento com Cartão de Crédito/Débito
 * POST /api/payments/create-card
 */
async function createCardPayment(req, res) {
  try {
    const { paymentId, token, paymentMethodId, issuerId, installments } = req.body;
    const userId = req.user.id;

    if (!token || !paymentMethodId) {
      return res.status(400).json({
        error: 'Dados do cartão incompletos',
        message: 'Token e método de pagamento são obrigatórios'
      });
    }

    // Busca pagamento
    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
        status: 'PENDENTE'
      },
      include: {
        user: true,
        tickets: true
      }
    });

    if (!payment) {
      return res.status(404).json({
        error: 'Pagamento não encontrado',
        message: 'Pagamento inválido ou já processado'
      });
    }

    // Cria pagamento no Mercado Pago
    const paymentBody = {
      transaction_amount: Number(payment.valor),
      token,
      description: `Ingresso Carnaval Open Bar - ${payment.tickets.length}x`,
      installments: Number(installments) || 1,
      payment_method_id: paymentMethodId,
      payer: {
        email: payment.user.email,
        identification: {
          type: 'CPF',
          number: payment.user.cpf
        }
      },
      external_reference: payment.id,
      notification_url: `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/payments/webhook`
    };

    // Adiciona issuer se fornecido
    if (issuerId) {
      paymentBody.issuer_id = issuerId;
    }

    const paymentClient = new Payment(client);
    const response = await paymentClient.create({ body: paymentBody });

    // Determina tipo de pagamento (crédito ou débito)
    const metodoPagamento = paymentMethodId.includes('debit') ? 'debit_card' : 'credit_card';

    // Atualiza payment no banco
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        mercadopagoId: response.id.toString(),
        metodoPagamento,
        status: response.status === 'approved' ? 'APROVADO' : 'PENDENTE'
      }
    });

    // Se aprovado instantaneamente, atualiza ingressos
    if (response.status === 'approved') {
      await prisma.ticket.updateMany({
        where: { paymentId: payment.id },
        data: { status: 'PAGO' }
      });

      console.log(`✅ Pagamento com cartão aprovado instantaneamente: ${payment.id}`);
    }

    return res.json({
      success: true,
      message: response.status === 'approved' ? 'Pagamento aprovado!' : 'Pagamento processado',
      payment: {
        id: payment.id,
        status: response.status,
        statusDetail: response.status_detail,
        approved: response.status === 'approved'
      }
    });
  } catch (error) {
    console.error('Erro ao processar cartão:', error);

    // Tratamento de erros específicos do Mercado Pago
    if (error.response?.data) {
      const mpError = error.response.data;
      return res.status(error.response.status || 400).json({
        error: 'Erro ao processar pagamento',
        message: mpError.message || 'Verifique os dados do cartão e tente novamente',
        details: mpError
      });
    }

    return res.status(500).json({
      error: 'Erro ao processar pagamento',
      message: error.message || 'Erro interno do servidor'
    });
  }
}

module.exports = {
  createPixPayment,
  createCardPayment,
  webhook,
  checkPaymentStatus
};