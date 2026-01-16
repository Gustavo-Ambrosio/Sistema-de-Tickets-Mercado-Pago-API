/**
 * CONTROLLER DO PDV (Ponto de Venda / Portaria)
 * Validação de ingressos na entrada do evento
 *
 * ATENÇÃO: Este módulo será usado pelo app PDV futuro
 */

const prisma = require('../config/database');
const { decodificarQRCode } = require('../utils/qrcode');

/**
 * Valida ingresso pelo QR Code
 * POST /api/pdv/validate-ticket
 *
 * Body: { qrcodeData: "string_do_qrcode" }
 */
async function validateTicket(req, res) {
  try {
    const { qrcodeData } = req.body;
    const operadorId = req.admin?.id || 'system'; // ID do operador do PDV

    if (!qrcodeData) {
      return res.status(400).json({
        valid: false,
        error: 'QR Code inválido',
        message: 'QR Code não fornecido'
      });
    }

    // Decodifica QR Code
    const dadosQRCode = decodificarQRCode(qrcodeData);

    if (!dadosQRCode) {
      return res.status(400).json({
        valid: false,
        error: 'QR Code inválido',
        message: 'Não foi possível decodificar o QR Code'
      });
    }

    const { ticketId, codigo } = dadosQRCode;

    // Busca ingresso no banco
    const ticket = await prisma.ticket.findFirst({
      where: {
        OR: [
          { id: ticketId },
          { codigo: codigo }
        ]
      },
      include: {
        user: {
          select: {
            nome: true,
            cpf: true,
            celular: true
          }
        },
        payment: {
          select: {
            status: true,
            valor: true
          }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({
        valid: false,
        error: 'Ingresso não encontrado',
        message: 'Este ingresso não existe no sistema'
      });
    }

    // ===== VALIDAÇÕES DE SEGURANÇA =====

    // 1. Verifica se pagamento foi aprovado
    if (ticket.payment.status !== 'APROVADO') {
      return res.status(403).json({
        valid: false,
        error: 'Pagamento não aprovado',
        message: `Status do pagamento: ${ticket.payment.status}`,
        ticket: {
          codigo: ticket.codigo,
          status: ticket.status,
          paymentStatus: ticket.payment.status
        }
      });
    }

    // 2. Verifica se ingresso está ativo
    if (ticket.status === 'CANCELADO') {
      return res.status(403).json({
        valid: false,
        error: 'Ingresso cancelado',
        message: 'Este ingresso foi cancelado',
        ticket: {
          codigo: ticket.codigo,
          status: ticket.status
        }
      });
    }

    if (ticket.status === 'BLOQUEADO') {
      return res.status(403).json({
        valid: false,
        error: 'Ingresso bloqueado',
        message: 'Este ingresso foi bloqueado por suspeita de fraude',
        ticket: {
          codigo: ticket.codigo,
          status: ticket.status
        }
      });
    }

    // 3. Verifica se já foi usado (ANTI-FRAUDE!)
    if (ticket.validado || ticket.status === 'USADO') {
      return res.status(403).json({
        valid: false,
        error: 'Ingresso já utilizado',
        message: `Este ingresso já foi validado em ${new Date(ticket.validadoEm).toLocaleString('pt-BR')}`,
        alerta: '⚠️ POSSÍVEL FRAUDE - Mesmo ingresso sendo usado novamente!',
        ticket: {
          codigo: ticket.codigo,
          status: ticket.status,
          validadoEm: ticket.validadoEm,
          validadoPor: ticket.validadoPor
        }
      });
    }

    // ===== INGRESSO VÁLIDO - REGISTRA ENTRADA =====

    const now = new Date();

    const ticketAtualizado = await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        validado: true,
        validadoEm: now,
        validadoPor: operadorId,
        status: 'USADO'
      },
      include: {
        user: {
          select: {
            nome: true,
            cpf: true
          }
        }
      }
    });

    // Registra log de auditoria
    await prisma.auditLog.create({
      data: {
        tipo: 'ticket_validated',
        descricao: `Ingresso ${ticket.codigo} validado na entrada`,
        userId: ticket.userId,
        adminId: operadorId,
        metadata: {
          ticketId: ticket.id,
          codigo: ticket.codigo,
          lote: ticket.lote,
          valor: ticket.valor
        }
      }
    });

    return res.json({
      valid: true,
      message: '✅ Ingresso válido - Entrada liberada',
      ticket: {
        codigo: ticketAtualizado.codigo,
        lote: ticketAtualizado.lote,
        valor: ticketAtualizado.valor,
        validadoEm: ticketAtualizado.validadoEm,
        user: {
          nome: ticketAtualizado.user.nome,
          cpf: ticketAtualizado.user.cpf
        }
      }
    });
  } catch (error) {
    console.error('Erro na validação de ingresso:', error);
    return res.status(500).json({
      valid: false,
      error: 'Erro interno',
      message: 'Erro ao validar ingresso. Contate o supervisor.'
    });
  }
}

/**
 * Lista todos os ingressos validados (entrada realizada)
 * GET /api/pdv/validated-tickets
 */
async function getValidatedTickets(req, res) {
  try {
    const tickets = await prisma.ticket.findMany({
      where: {
        validado: true,
        status: 'USADO'
      },
      include: {
        user: {
          select: {
            nome: true,
            cpf: true
          }
        }
      },
      orderBy: {
        validadoEm: 'desc'
      },
      take: 100 // Últimos 100
    });

    return res.json({
      total: tickets.length,
      tickets: tickets.map(t => ({
        codigo: t.codigo,
        lote: t.lote,
        validadoEm: t.validadoEm,
        validadoPor: t.validadoPor,
        user: t.user
      }))
    });
  } catch (error) {
    console.error('Erro ao listar ingressos validados:', error);
    return res.status(500).json({
      error: 'Erro ao listar ingressos'
    });
  }
}

/**
 * Consulta ingresso por código (sem validar/usar)
 * GET /api/pdv/check-ticket/:codigo
 */
async function checkTicket(req, res) {
  try {
    const { codigo } = req.params;

    const ticket = await prisma.ticket.findUnique({
      where: { codigo },
      include: {
        user: {
          select: {
            nome: true,
            cpf: true,
            celular: true
          }
        },
        payment: {
          select: {
            status: true,
            valor: true,
            metodoPagamento: true
          }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({
        found: false,
        error: 'Ingresso não encontrado'
      });
    }

    return res.json({
      found: true,
      ticket: {
        codigo: ticket.codigo,
        lote: ticket.lote,
        valor: ticket.valor,
        status: ticket.status,
        validado: ticket.validado,
        validadoEm: ticket.validadoEm,
        payment: ticket.payment,
        user: ticket.user
      }
    });
  } catch (error) {
    console.error('Erro ao consultar ingresso:', error);
    return res.status(500).json({
      error: 'Erro ao consultar ingresso'
    });
  }
}

/**
 * Estatísticas do evento (para dashboard do PDV)
 * GET /api/pdv/stats
 */
async function getStats(req, res) {
  try {
    const [totalIngressos, ingressosValidados, ingressosPendentes, ingressosPagos] = await Promise.all([
      prisma.ticket.count(),
      prisma.ticket.count({ where: { validado: true } }),
      prisma.ticket.count({ where: { status: 'PENDENTE' } }),
      prisma.ticket.count({ where: { status: 'PAGO' } })
    ]);

    const receita = await prisma.payment.aggregate({
      where: { status: 'APROVADO' },
      _sum: { valor: true }
    });

    return res.json({
      stats: {
        totalIngressos,
        ingressosValidados,
        ingressosPagos,
        ingressosPendentes,
        pessoasNoEvento: ingressosValidados,
        capacidade: parseInt(process.env.EVENT_CAPACITY) || 400,
        ocupacao: ((ingressosValidados / (parseInt(process.env.EVENT_CAPACITY) || 400)) * 100).toFixed(1),
        receitaTotal: receita._sum.valor || 0
      }
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return res.status(500).json({
      error: 'Erro ao buscar estatísticas'
    });
  }
}

module.exports = {
  validateTicket,
  getValidatedTickets,
  checkTicket,
  getStats
};
