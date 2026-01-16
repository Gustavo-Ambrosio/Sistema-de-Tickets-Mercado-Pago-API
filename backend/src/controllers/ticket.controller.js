/**
 * CONTROLLER DE INGRESSOS
 * Criação, listagem e visualização de ingressos
 */

const prisma = require('../config/database');
const { gerarQRCode } = require('../utils/qrcode');
const { gerarCodigoIngresso } = require('../utils/validators');

/**
 * Criar pedido de ingresso
 * POST /api/tickets/create
 */
async function createTicket(req, res) {
  try {
    const { quantidade, lote } = req.body;
    const userId = req.user.id;

    // Valida quantidade
    if (!quantidade || quantidade < 1 || quantidade > 2) {
      return res.status(400).json({
        error: 'Quantidade inválida',
        message: 'Você pode comprar de 1 a 2 ingressos por CPF'
      });
    }

    // Valida lote
    if (!lote || ![1, 2, 3].includes(parseInt(lote))) {
      return res.status(400).json({
        error: 'Lote inválido',
        message: 'Selecione um lote válido (1, 2 ou 3)'
      });
    }

    // Verifica quantos ingressos o usuário já tem
    const ingressosExistentes = await prisma.ticket.count({
      where: {
        userId,
        status: { in: ['PENDENTE', 'PAGO'] }
      }
    });

    const maxPorCpf = parseInt(process.env.MAX_TICKETS_PER_CPF) || 2;

    if (ingressosExistentes + quantidade > maxPorCpf) {
      return res.status(400).json({
        error: 'Limite excedido',
        message: `Você já atingiu o limite de ${maxPorCpf} ingressos por CPF`
      });
    }

    // Define preço por lote
    let valorUnitario;
    switch (parseInt(lote)) {
      case 1:
        valorUnitario = parseFloat(process.env.LOTE1_PRICE) || 120.00;
        break;
      case 2:
        valorUnitario = parseFloat(process.env.LOTE2_PRICE) || 140.00;
        break;
      case 3:
        valorUnitario = parseFloat(process.env.LOTE3_PRICE) || 160.00;
        break;
      default:
        valorUnitario = 120.00;
    }

    const valorTotal = valorUnitario * quantidade;

    // Cria pagamento PENDENTE (sem método definido ainda)
    const payment = await prisma.payment.create({
      data: {
        userId,
        valor: valorTotal,
        metodoPagamento: 'pendente', // Usuário escolherá depois
        status: 'PENDENTE'
      }
    });

    // Cria ingressos
    const ingressos = [];

    for (let i = 0; i < quantidade; i++) {
      // Gera código único
      let codigo;
      let codigoExiste = true;

      while (codigoExiste) {
        codigo = gerarCodigoIngresso();
        const existe = await prisma.ticket.findUnique({
          where: { codigo }
        });
        codigoExiste = !!existe;
      }

      // Cria ingresso
      const ticket = await prisma.ticket.create({
        data: {
          codigo,
          qrcodeData: '', // Será preenchido após geração do QR Code
          lote: parseInt(lote),
          valor: valorUnitario,
          userId,
          paymentId: payment.id,
          status: 'PENDENTE'
        }
      });

      ingressos.push(ticket);
    }

    return res.status(201).json({
      message: 'Ingressos criados com sucesso',
      payment: {
        id: payment.id,
        valor: valorTotal,
        status: payment.status
      },
      ingressos: ingressos.map(t => ({
        id: t.id,
        codigo: t.codigo,
        lote: t.lote,
        valor: t.valor,
        status: t.status
      }))
    });
  } catch (error) {
    console.error('Erro ao criar ingresso:', error);
    return res.status(500).json({
      error: 'Erro ao criar ingresso',
      message: 'Erro interno do servidor'
    });
  }
}

/**
 * Lista ingressos do usuário
 * GET /api/tickets/my-tickets
 */
async function getMyTickets(req, res) {
  try {
    const userId = req.user.id;

    const ingressos = await prisma.ticket.findMany({
      where: { userId },
      include: {
        payment: {
          select: {
            id: true,
            valor: true,
            status: true,
            metodoPagamento: true,
            createdAt: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ ingressos });
  } catch (error) {
    console.error('Erro ao buscar ingressos:', error);
    return res.status(500).json({
      error: 'Erro ao buscar ingressos'
    });
  }
}

/**
 * Detalhes de um ingresso específico
 * GET /api/tickets/:id
 */
async function getTicketById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const ticket = await prisma.ticket.findFirst({
      where: {
        id,
        userId // Garante que só vê o próprio ingresso
      },
      include: {
        user: {
          select: {
            nome: true,
            cpf: true,
            email: true,
            celular: true
          }
        },
        payment: true
      }
    });

    if (!ticket) {
      return res.status(404).json({
        error: 'Ingresso não encontrado'
      });
    }

    // Se ingresso está PAGO e não tem QR Code, gera agora
    if (ticket.status === 'PAGO' && !ticket.qrcodeImage) {
      const qrcodeDataUrl = await gerarQRCode({
        id: ticket.id,
        codigo: ticket.codigo,
        userId: ticket.userId,
        cpf: ticket.user.cpf,
        nome: ticket.user.nome
      }, 'url');

      // Atualiza ticket com QR Code
      const ticketAtualizado = await prisma.ticket.update({
        where: { id: ticket.id },
        data: {
          qrcodeImage: qrcodeDataUrl,
          qrcodeData: qrcodeDataUrl // Simplificado
        }
      });

      ticket.qrcodeImage = ticketAtualizado.qrcodeImage;
    }

    return res.json({ ticket });
  } catch (error) {
    console.error('Erro ao buscar ingresso:', error);
    return res.status(500).json({
      error: 'Erro ao buscar ingresso'
    });
  }
}

/**
 * Buscar ingresso para validação (PDV)
 * POST /api/tickets/validacao/buscar
 */
async function buscarIngressoParaValidacao(req, res) {
  try {
    const { codigo } = req.body;

    if (!codigo) {
      return res.status(400).json({
        error: 'Código do ingresso é obrigatório'
      });
    }

    // Busca por código de 6 dígitos ou qrcodeData
    const ticket = await prisma.ticket.findFirst({
      where: {
        OR: [
          { codigo: codigo.trim() },
          { qrcodeData: codigo.trim() }
        ]
      },
      include: {
        user: {
          select: {
            nome: true,
            cpf: true,
            email: true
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
        error: 'Ingresso não encontrado',
        message: 'Código inválido ou ingresso inexistente'
      });
    }

    // Retorna informações do ingresso
    return res.json({
      ticket: {
        id: ticket.id,
        codigo: ticket.codigo,
        lote: ticket.lote,
        valor: ticket.valor,
        status: ticket.status,
        validado: ticket.validado,
        validadoEm: ticket.validadoEm,
        usuario: {
          nome: ticket.user.nome,
          cpf: ticket.user.cpf,
          email: ticket.user.email
        },
        pagamento: {
          status: ticket.payment?.status,
          valor: ticket.payment?.valor
        }
      }
    });
  } catch (error) {
    console.error('Erro ao buscar ingresso:', error);
    return res.status(500).json({
      error: 'Erro ao buscar ingresso',
      message: 'Erro interno do servidor'
    });
  }
}

/**
 * Validar ingresso na entrada (PDV)
 * POST /api/tickets/validacao/validar
 */
async function validarIngresso(req, res) {
  try {
    const { codigo } = req.body;
    const operadorId = req.admin.id;

    if (!codigo) {
      return res.status(400).json({
        error: 'Código do ingresso é obrigatório'
      });
    }

    // Busca ingresso
    const ticket = await prisma.ticket.findFirst({
      where: {
        OR: [
          { codigo: codigo.trim() },
          { qrcodeData: codigo.trim() }
        ]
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

    if (!ticket) {
      return res.status(404).json({
        error: 'Ingresso não encontrado',
        message: 'Código inválido ou ingresso inexistente'
      });
    }

    // Verifica se pagamento foi aprovado
    if (ticket.status !== 'PAGO' && ticket.status !== 'USADO') {
      return res.status(400).json({
        error: 'Ingresso não está pago',
        message: `Status atual: ${ticket.status}`,
        ticket: {
          codigo: ticket.codigo,
          status: ticket.status,
          usuario: ticket.user.nome
        }
      });
    }

    // Verifica se já foi validado
    if (ticket.validado || ticket.status === 'USADO') {
      return res.status(400).json({
        error: 'Ingresso já foi validado',
        message: `Validado em ${new Date(ticket.validadoEm).toLocaleString('pt-BR')}`,
        ticket: {
          codigo: ticket.codigo,
          usuario: ticket.user.nome,
          validadoEm: ticket.validadoEm
        }
      });
    }

    // Valida ingresso
    const ticketValidado = await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        validado: true,
        validadoEm: new Date(),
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

    // Registra no log de auditoria
    await prisma.auditLog.create({
      data: {
        tipo: 'ticket_validated',
        descricao: `Ingresso ${ticket.codigo} validado na entrada`,
        userId: ticket.userId,
        adminId: operadorId,
        metadata: {
          ticketId: ticket.id,
          codigo: ticket.codigo,
          lote: ticket.lote
        }
      }
    });

    return res.json({
      success: true,
      message: 'Ingresso validado com sucesso!',
      ticket: {
        codigo: ticketValidado.codigo,
        lote: ticketValidado.lote,
        usuario: {
          nome: ticketValidado.user.nome,
          cpf: ticketValidado.user.cpf
        },
        validadoEm: ticketValidado.validadoEm
      }
    });
  } catch (error) {
    console.error('Erro ao validar ingresso:', error);
    return res.status(500).json({
      error: 'Erro ao validar ingresso',
      message: 'Erro interno do servidor'
    });
  }
}

/**
 * Estatísticas de entrada (PDV)
 * GET /api/tickets/validacao/estatisticas
 */
async function getEstatisticasEntrada(req, res) {
  try {
    // Total de ingressos pagos
    const totalPagos = await prisma.ticket.count({
      where: {
        status: { in: ['PAGO', 'USADO'] }
      }
    });

    // Total de ingressos validados (que entraram)
    const totalValidados = await prisma.ticket.count({
      where: {
        validado: true
      }
    });

    // Total aguardando entrada
    const totalAguardando = totalPagos - totalValidados;

    // Validações por lote
    const porLote = await prisma.ticket.groupBy({
      by: ['lote'],
      where: {
        validado: true
      },
      _count: {
        id: true
      }
    });

    // Últimas validações
    const ultimasValidacoes = await prisma.ticket.findMany({
      where: {
        validado: true
      },
      include: {
        user: {
          select: {
            nome: true
          }
        }
      },
      orderBy: {
        validadoEm: 'desc'
      },
      take: 10
    });

    return res.json({
      estatisticas: {
        totalPagos,
        totalValidados,
        totalAguardando,
        percentualEntrada: totalPagos > 0 ? ((totalValidados / totalPagos) * 100).toFixed(1) : 0,
        porLote: porLote.map(l => ({
          lote: l.lote,
          validados: l._count.id
        }))
      },
      ultimasValidacoes: ultimasValidacoes.map(t => ({
        codigo: t.codigo,
        usuario: t.user.nome,
        validadoEm: t.validadoEm,
        lote: t.lote
      }))
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return res.status(500).json({
      error: 'Erro ao buscar estatísticas'
    });
  }
}

module.exports = {
  createTicket,
  getMyTickets,
  getTicketById,
  buscarIngressoParaValidacao,
  validarIngresso,
  getEstatisticasEntrada
};
