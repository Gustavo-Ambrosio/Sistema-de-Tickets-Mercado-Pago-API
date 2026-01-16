/**
 * CONTROLLER DE CAIXA
 * Gerenciamento de pagamentos e fechamento de caixa
 */

const prisma = require('../config/database');
const { MercadoPagoConfig, Payment } = require('mercadopago');

// Configurar Mercado Pago
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN
});
const paymentClient = new Payment(client);

/**
 * Listar comandas fechadas aguardando pagamento
 * GET /api/caixa/comandas-fechadas
 * Requer: CAIXA, ADMIN
 */
exports.listarComandasFechadas = async (req, res) => {
  try {
    const { limit, offset } = req.query;

    const comandas = await prisma.comanda.findMany({
      where: {
        status: 'FECHADA'
      },
      include: {
        itens: {
          include: {
            product: true
          }
        },
        _count: {
          select: {
            itens: true
          }
        }
      },
      orderBy: {
        fechadaEm: 'asc' // Mais antigas primeiro
      },
      take: limit ? parseInt(limit) : undefined,
      skip: offset ? parseInt(offset) : undefined
    });

    const total = await prisma.comanda.count({
      where: { status: 'FECHADA' }
    });

    // Calcular tempo de espera para cada comanda
    const comandasComEspera = comandas.map(comanda => ({
      ...comanda,
      tempoEspera: comanda.fechadaEm
        ? Math.floor((new Date() - new Date(comanda.fechadaEm)) / 60000) // minutos
        : 0
    }));

    return res.status(200).json({
      comandas: comandasComEspera,
      total
    });

  } catch (error) {
    console.error('Erro ao listar comandas fechadas:', error);
    return res.status(500).json({
      message: 'Erro ao listar comandas',
      error: error.message
    });
  }
};

/**
 * Buscar detalhes da comanda para pagamento
 * GET /api/caixa/comanda/:numero
 * Requer: CAIXA, ADMIN
 */
exports.buscarComandaParaPagamento = async (req, res) => {
  try {
    const { numero } = req.params;

    const comanda = await prisma.comanda.findUnique({
      where: {
        numero: parseInt(numero)
      },
      include: {
        itens: {
          include: {
            product: true
          },
          orderBy: {
            registradoEm: 'asc'
          }
        },
        pagamentos: true
      }
    });

    if (!comanda) {
      return res.status(404).json({
        message: 'Comanda não encontrada'
      });
    }

    if (comanda.status !== 'FECHADA') {
      return res.status(400).json({
        message: 'Comanda não está pronta para pagamento',
        status: comanda.status
      });
    }

    return res.status(200).json(comanda);

  } catch (error) {
    console.error('Erro ao buscar comanda:', error);
    return res.status(500).json({
      message: 'Erro ao buscar comanda',
      error: error.message
    });
  }
};

/**
 * Processar pagamento da comanda
 * POST /api/caixa/processar-pagamento
 * Requer: CAIXA, ADMIN
 */
exports.processarPagamento = async (req, res) => {
  try {
    const { comandaId, metodoPagamento, valorPago, bandeira, ultimos4 } = req.body;

    // Validações
    if (!comandaId || !metodoPagamento || !valorPago) {
      return res.status(400).json({
        message: 'ComandaId, metodoPagamento e valorPago são obrigatórios'
      });
    }

    // Buscar comanda
    const comanda = await prisma.comanda.findUnique({
      where: { id: comandaId },
      include: { itens: true }
    });

    if (!comanda) {
      return res.status(404).json({
        message: 'Comanda não encontrada'
      });
    }

    if (comanda.status !== 'FECHADA') {
      return res.status(400).json({
        message: 'Comanda não está pronta para pagamento',
        status: comanda.status
      });
    }

    if (parseFloat(valorPago) < comanda.valorTotal) {
      return res.status(400).json({
        message: 'Valor pago é menor que o total da comanda',
        valorTotal: comanda.valorTotal,
        valorPago: parseFloat(valorPago)
      });
    }

    // Processar conforme método de pagamento
    let pagamentoData = {
      comandaId,
      valor: parseFloat(valorPago),
      metodoPagamento,
      status: 'APROVADO', // Pagamentos presenciais são aprovados instantaneamente
      registradoPor: req.admin.id
    };

    // Se for PIX, gerar QR Code do Mercado Pago
    if (metodoPagamento === 'PIX') {
      try {
        const mpPayment = await paymentClient.create({
          body: {
            transaction_amount: comanda.valorTotal,
            payment_method_id: 'pix',
            payer: {
              email: 'evento@carnavrau.com.br'
            }
          }
        });

        pagamentoData.pixQrCode = mpPayment.point_of_interaction?.transaction_data?.qr_code_base64;
        pagamentoData.pixCopiaECola = mpPayment.point_of_interaction?.transaction_data?.qr_code;
        pagamentoData.status = 'PENDENTE'; // PIX fica pendente até confirmação

      } catch (mpError) {
        console.error('Erro ao gerar PIX:', mpError);
        // Continua mesmo se falhar (modo offline)
      }
    }

    // Se for cartão, registrar dados
    if (metodoPagamento === 'DEBITO' || metodoPagamento === 'CREDITO') {
      pagamentoData.bandeira = bandeira;
      pagamentoData.ultimos4 = ultimos4;
    }

    // Criar pagamento
    const pagamento = await prisma.comandaPagamento.create({
      data: pagamentoData
    });

    // Se pagamento aprovado (dinheiro ou cartão), atualizar comanda
    if (pagamento.status === 'APROVADO') {
      await prisma.comanda.update({
        where: { id: comandaId },
        data: {
          status: 'PAGA',
          pagaEm: new Date()
        }
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        tipo: 'pagamento_comanda',
        descricao: `Pagamento de comanda #${comanda.numero} - ${metodoPagamento} - R$ ${valorPago.toFixed(2)}`,
        adminId: req.admin.id,
        metadata: {
          comandaId,
          pagamentoId: pagamento.id,
          metodoPagamento,
          valor: valorPago
        }
      }
    });

    // Calcular troco (se dinheiro)
    const troco = metodoPagamento === 'DINHEIRO'
      ? parseFloat(valorPago) - comanda.valorTotal
      : 0;

    return res.status(201).json({
      message: 'Pagamento processado com sucesso',
      pagamento,
      troco,
      pixQrCode: pagamento.pixQrCode,
      pixCopiaECola: pagamento.pixCopiaECola,
      comandaStatus: pagamento.status === 'APROVADO' ? 'PAGA' : comanda.status
    });

  } catch (error) {
    console.error('Erro ao processar pagamento:', error);
    return res.status(500).json({
      message: 'Erro ao processar pagamento',
      error: error.message
    });
  }
};

/**
 * Relatório de vendas do dia
 * GET /api/caixa/relatorio-vendas
 * Requer: CAIXA, ADMIN
 */
exports.relatorioVendas = async (req, res) => {
  try {
    const { data } = req.query;

    // Definir período (hoje por padrão)
    const dataInicio = data ? new Date(data) : new Date();
    dataInicio.setHours(0, 0, 0, 0);

    const dataFim = data ? new Date(data) : new Date();
    dataFim.setHours(23, 59, 59, 999);

    // Comandas do período
    const comandasPagas = await prisma.comanda.findMany({
      where: {
        status: 'PAGA',
        pagaEm: {
          gte: dataInicio,
          lte: dataFim
        }
      },
      include: {
        pagamentos: true,
        itens: {
          include: {
            product: true
          }
        }
      }
    });

    // Agrupar pagamentos por método
    const pagamentosPorMetodo = await prisma.comandaPagamento.groupBy({
      by: ['metodoPagamento'],
      where: {
        registradoEm: {
          gte: dataInicio,
          lte: dataFim
        },
        status: 'APROVADO'
      },
      _sum: {
        valor: true
      },
      _count: {
        id: true
      }
    });

    // Produtos mais vendidos
    const itensPorProduto = {};
    comandasPagas.forEach(comanda => {
      comanda.itens.forEach(item => {
        if (!itensPorProduto[item.productId]) {
          itensPorProduto[item.productId] = {
            produto: item.product.nome,
            categoria: item.product.categoria,
            quantidade: 0,
            receita: 0
          };
        }
        itensPorProduto[item.productId].quantidade += item.quantidade;
        itensPorProduto[item.productId].receita += item.valorTotal;
      });
    });

    const produtosMaisVendidos = Object.values(itensPorProduto)
      .sort((a, b) => b.quantidade - a.quantidade)
      .slice(0, 10);

    // Calcular totais
    const receitaTotal = comandasPagas.reduce((sum, c) => sum + c.valorTotal, 0);
    const ticketMedio = comandasPagas.length > 0 ? receitaTotal / comandasPagas.length : 0;

    return res.status(200).json({
      periodo: {
        inicio: dataInicio,
        fim: dataFim
      },
      totais: {
        receitaTotal,
        ticketMedio,
        quantidadeComandas: comandasPagas.length
      },
      pagamentosPorMetodo: pagamentosPorMetodo.map(p => ({
        metodo: p.metodoPagamento,
        quantidade: p._count.id,
        valor: p._sum.valor
      })),
      produtosMaisVendidos,
      comandas: comandasPagas.map(c => ({
        numero: c.numero,
        valorTotal: c.valorTotal,
        pagaEm: c.pagaEm,
        metodoPagamento: c.pagamentos[0]?.metodoPagamento
      }))
    });

  } catch (error) {
    console.error('Erro ao gerar relatório:', error);
    return res.status(500).json({
      message: 'Erro ao gerar relatório',
      error: error.message
    });
  }
};

/**
 * Fechamento de caixa
 * GET /api/caixa/fechamento
 * Requer: CAIXA, ADMIN
 */
exports.fechamentoCaixa = async (req, res) => {
  try {
    const { data } = req.query;

    // Definir período
    const dataInicio = data ? new Date(data) : new Date();
    dataInicio.setHours(0, 0, 0, 0);

    const dataFim = data ? new Date(data) : new Date();
    dataFim.setHours(23, 59, 59, 999);

    // Buscar todos os pagamentos do dia
    const pagamentos = await prisma.comandaPagamento.findMany({
      where: {
        registradoEm: {
          gte: dataInicio,
          lte: dataFim
        },
        status: 'APROVADO'
      },
      include: {
        comanda: true
      }
    });

    // Agrupar por método
    const resumoPorMetodo = {};
    const metodos = ['DINHEIRO', 'PIX', 'DEBITO', 'CREDITO'];

    metodos.forEach(metodo => {
      const pagamentosMetodo = pagamentos.filter(p => p.metodoPagamento === metodo);
      resumoPorMetodo[metodo] = {
        quantidade: pagamentosMetodo.length,
        valor: pagamentosMetodo.reduce((sum, p) => sum + p.valor, 0)
      };
    });

    // Total geral
    const totalGeral = pagamentos.reduce((sum, p) => sum + p.valor, 0);

    // Comandas pagas vs abertas
    const comandasPagas = await prisma.comanda.count({
      where: {
        status: 'PAGA',
        pagaEm: {
          gte: dataInicio,
          lte: dataFim
        }
      }
    });

    const comandasAbertas = await prisma.comanda.count({
      where: { status: 'ABERTA' }
    });

    const comandasFechadas = await prisma.comanda.count({
      where: { status: 'FECHADA' }
    });

    // Produtos vendidos
    const totalItensVendidos = await prisma.comandaItem.count({
      where: {
        comanda: {
          status: 'PAGA',
          pagaEm: {
            gte: dataInicio,
            lte: dataFim
          }
        }
      }
    });

    return res.status(200).json({
      periodo: {
        inicio: dataInicio,
        fim: dataFim
      },
      resumo: {
        totalGeral,
        comandasPagas,
        totalItensVendidos,
        situacaoAtual: {
          abertas: comandasAbertas,
          fechadas: comandasFechadas
        }
      },
      porMetodoPagamento: resumoPorMetodo,
      pagamentos: pagamentos.map(p => ({
        id: p.id,
        comanda: p.comanda.numero,
        valor: p.valor,
        metodo: p.metodoPagamento,
        horario: p.registradoEm
      }))
    });

  } catch (error) {
    console.error('Erro ao gerar fechamento:', error);
    return res.status(500).json({
      message: 'Erro ao gerar fechamento',
      error: error.message
    });
  }
};

/**
 * Cancelar comanda
 * POST /api/caixa/cancelar-comanda/:id
 * Requer: ADMIN
 */
exports.cancelarComanda = async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;

    const comanda = await prisma.comanda.findUnique({
      where: { id }
    });

    if (!comanda) {
      return res.status(404).json({
        message: 'Comanda não encontrada'
      });
    }

    if (comanda.status === 'PAGA') {
      return res.status(400).json({
        message: 'Não é possível cancelar uma comanda já paga'
      });
    }

    await prisma.comanda.update({
      where: { id },
      data: {
        status: 'CANCELADA'
      }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        tipo: 'comanda_cancelada',
        descricao: `Comanda #${comanda.numero} cancelada. Motivo: ${motivo || 'Não informado'}`,
        adminId: req.admin.id,
        metadata: { comandaId: id, motivo }
      }
    });

    return res.status(200).json({
      message: 'Comanda cancelada com sucesso'
    });

  } catch (error) {
    console.error('Erro ao cancelar comanda:', error);
    return res.status(500).json({
      message: 'Erro ao cancelar comanda',
      error: error.message
    });
  }
};
