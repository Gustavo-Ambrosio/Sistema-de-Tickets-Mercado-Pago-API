/**
 * CONTROLLER DE COMANDAS
 * Gerenciamento de comandas eletrônicas para garçons
 */

const prisma = require('../config/database');

/**
 * Criar nova comanda
 * POST /api/comandas/create
 * Requer: GARCOM, ADMIN
 */
exports.criarComanda = async (req, res) => {
  try {
    // Buscar o próximo número disponível
    const ultimaComanda = await prisma.comanda.findFirst({
      orderBy: {
        numero: 'desc'
      }
    });

    const proximoNumero = ultimaComanda ? ultimaComanda.numero + 1 : 1;

    const comanda = await prisma.comanda.create({
      data: {
        numero: proximoNumero,
        status: 'ABERTA',
        valorTotal: 0,
        abertaPor: req.admin.id // ID do operador logado
      }
    });

    // Registrar no audit log
    await prisma.auditLog.create({
      data: {
        tipo: 'comanda_criada',
        descricao: `Comanda #${proximoNumero} aberta`,
        adminId: req.admin.id,
        metadata: { comandaId: comanda.id }
      }
    });

    return res.status(201).json({
      message: 'Comanda criada com sucesso',
      comanda
    });

  } catch (error) {
    console.error('Erro ao criar comanda:', error);
    return res.status(500).json({
      message: 'Erro ao criar comanda',
      error: error.message
    });
  }
};

/**
 * Buscar comanda por número
 * GET /api/comandas/:numero
 * Requer: GARCOM, CAIXA, ADMIN
 */
exports.buscarComanda = async (req, res) => {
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
 * Listar todas as comandas com filtros
 * GET /api/comandas/all
 * Requer: GARCOM, CAIXA, ADMIN
 */
exports.listarComandas = async (req, res) => {
  try {
    const { status, data, limit, offset } = req.query;

    const where = {};

    if (status) {
      where.status = status;
    }

    if (data) {
      // Filtrar por data específica
      const dataInicio = new Date(data);
      dataInicio.setHours(0, 0, 0, 0);

      const dataFim = new Date(data);
      dataFim.setHours(23, 59, 59, 999);

      where.abertaEm = {
        gte: dataInicio,
        lte: dataFim
      };
    }

    const comandas = await prisma.comanda.findMany({
      where,
      include: {
        itens: {
          include: {
            product: true
          }
        },
        _count: {
          select: {
            itens: true,
            pagamentos: true
          }
        }
      },
      orderBy: {
        numero: 'desc'
      },
      take: limit ? parseInt(limit) : undefined,
      skip: offset ? parseInt(offset) : undefined
    });

    const total = await prisma.comanda.count({ where });

    return res.status(200).json({
      comandas,
      total
    });

  } catch (error) {
    console.error('Erro ao listar comandas:', error);
    return res.status(500).json({
      message: 'Erro ao listar comandas',
      error: error.message
    });
  }
};

/**
 * Adicionar item à comanda
 * POST /api/comandas/:id/add-item
 * Requer: GARCOM, ADMIN
 */
exports.adicionarItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { productId, quantidade, observacao } = req.body;

    // Validações
    if (!productId || !quantidade) {
      return res.status(400).json({
        message: 'ProductId e quantidade são obrigatórios'
      });
    }

    if (quantidade <= 0) {
      return res.status(400).json({
        message: 'Quantidade deve ser maior que zero'
      });
    }

    // Buscar comanda
    const comanda = await prisma.comanda.findUnique({
      where: { id }
    });

    if (!comanda) {
      return res.status(404).json({
        message: 'Comanda não encontrada'
      });
    }

    // Verificar se está aberta
    if (comanda.status !== 'ABERTA') {
      return res.status(400).json({
        message: 'Comanda não está aberta. Não é possível adicionar itens.'
      });
    }

    // Buscar produto
    const produto = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!produto) {
      return res.status(404).json({
        message: 'Produto não encontrado'
      });
    }

    if (!produto.ativo) {
      return res.status(400).json({
        message: 'Produto não está disponível'
      });
    }

    // Verificar estoque (se controlado)
    if (produto.estoque !== null && produto.estoque < quantidade) {
      return res.status(400).json({
        message: 'Estoque insuficiente',
        estoqueDisponivel: produto.estoque
      });
    }

    // Calcular valores
    const valorUnit = produto.preco;
    const valorTotal = valorUnit * quantidade;

    // Criar item
    const item = await prisma.comandaItem.create({
      data: {
        comandaId: id,
        productId,
        quantidade: parseInt(quantidade),
        valorUnit,
        valorTotal,
        observacao,
        registradoPor: req.admin.id
      },
      include: {
        product: true
      }
    });

    // Atualizar valor total da comanda
    const novoValorTotal = comanda.valorTotal + valorTotal;

    await prisma.comanda.update({
      where: { id },
      data: {
        valorTotal: novoValorTotal
      }
    });

    // Atualizar estoque (se controlado)
    if (produto.estoque !== null) {
      await prisma.product.update({
        where: { id: productId },
        data: {
          estoque: produto.estoque - quantidade
        }
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        tipo: 'item_adicionado_comanda',
        descricao: `Item ${produto.nome} x${quantidade} adicionado à comanda #${comanda.numero}`,
        adminId: req.admin.id,
        metadata: { comandaId: id, itemId: item.id, productId }
      }
    });

    return res.status(201).json({
      message: 'Item adicionado com sucesso',
      item,
      comandaValorTotal: novoValorTotal
    });

  } catch (error) {
    console.error('Erro ao adicionar item:', error);
    return res.status(500).json({
      message: 'Erro ao adicionar item',
      error: error.message
    });
  }
};

/**
 * Atualizar item da comanda
 * PUT /api/comandas/:id/update-item/:itemId
 * Requer: GARCOM, ADMIN
 */
exports.atualizarItem = async (req, res) => {
  try {
    const { id, itemId } = req.params;
    const { quantidade, observacao } = req.body;

    if (quantidade && quantidade <= 0) {
      return res.status(400).json({
        message: 'Quantidade deve ser maior que zero'
      });
    }

    // Buscar item
    const item = await prisma.comandaItem.findUnique({
      where: { id: itemId },
      include: {
        comanda: true,
        product: true
      }
    });

    if (!item || item.comandaId !== id) {
      return res.status(404).json({
        message: 'Item não encontrado nesta comanda'
      });
    }

    if (item.comanda.status !== 'ABERTA') {
      return res.status(400).json({
        message: 'Comanda não está aberta. Não é possível editar itens.'
      });
    }

    const dadosAtualizacao = {};

    if (quantidade !== undefined) {
      const novaQuantidade = parseInt(quantidade);
      const novoValorTotal = item.valorUnit * novaQuantidade;

      dadosAtualizacao.quantidade = novaQuantidade;
      dadosAtualizacao.valorTotal = novoValorTotal;

      // Recalcular total da comanda
      const diferencaValor = novoValorTotal - item.valorTotal;
      await prisma.comanda.update({
        where: { id },
        data: {
          valorTotal: item.comanda.valorTotal + diferencaValor
        }
      });
    }

    if (observacao !== undefined) {
      dadosAtualizacao.observacao = observacao;
    }

    const itemAtualizado = await prisma.comandaItem.update({
      where: { id: itemId },
      data: dadosAtualizacao,
      include: {
        product: true
      }
    });

    return res.status(200).json({
      message: 'Item atualizado com sucesso',
      item: itemAtualizado
    });

  } catch (error) {
    console.error('Erro ao atualizar item:', error);
    return res.status(500).json({
      message: 'Erro ao atualizar item',
      error: error.message
    });
  }
};

/**
 * Remover item da comanda
 * DELETE /api/comandas/:id/remove-item/:itemId
 * Requer: GARCOM, ADMIN
 */
exports.removerItem = async (req, res) => {
  try {
    const { id, itemId } = req.params;

    // Buscar item
    const item = await prisma.comandaItem.findUnique({
      where: { id: itemId },
      include: {
        comanda: true,
        product: true
      }
    });

    if (!item || item.comandaId !== id) {
      return res.status(404).json({
        message: 'Item não encontrado nesta comanda'
      });
    }

    if (item.comanda.status !== 'ABERTA') {
      return res.status(400).json({
        message: 'Comanda não está aberta. Não é possível remover itens.'
      });
    }

    // Deletar item
    await prisma.comandaItem.delete({
      where: { id: itemId }
    });

    // Atualizar valor total da comanda
    const novoValorTotal = item.comanda.valorTotal - item.valorTotal;

    await prisma.comanda.update({
      where: { id },
      data: {
        valorTotal: Math.max(0, novoValorTotal) // Evitar valores negativos
      }
    });

    // Devolver estoque (se controlado)
    if (item.product.estoque !== null) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          estoque: item.product.estoque + item.quantidade
        }
      });
    }

    return res.status(200).json({
      message: 'Item removido com sucesso',
      comandaValorTotal: novoValorTotal
    });

  } catch (error) {
    console.error('Erro ao remover item:', error);
    return res.status(500).json({
      message: 'Erro ao remover item',
      error: error.message
    });
  }
};

/**
 * Fechar comanda
 * POST /api/comandas/:id/close
 * Requer: GARCOM, ADMIN
 */
exports.fecharComanda = async (req, res) => {
  try {
    const { id } = req.params;

    const comanda = await prisma.comanda.findUnique({
      where: { id },
      include: {
        itens: true
      }
    });

    if (!comanda) {
      return res.status(404).json({
        message: 'Comanda não encontrada'
      });
    }

    if (comanda.status !== 'ABERTA') {
      return res.status(400).json({
        message: 'Comanda já está fechada'
      });
    }

    if (comanda.itens.length === 0) {
      return res.status(400).json({
        message: 'Não é possível fechar uma comanda vazia'
      });
    }

    const comandaFechada = await prisma.comanda.update({
      where: { id },
      data: {
        status: 'FECHADA',
        fechadaEm: new Date(),
        fechadaPor: req.admin.id
      },
      include: {
        itens: {
          include: {
            product: true
          }
        }
      }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        tipo: 'comanda_fechada',
        descricao: `Comanda #${comanda.numero} fechada. Total: R$ ${comanda.valorTotal.toFixed(2)}`,
        adminId: req.admin.id,
        metadata: { comandaId: id }
      }
    });

    return res.status(200).json({
      message: 'Comanda fechada com sucesso',
      comanda: comandaFechada
    });

  } catch (error) {
    console.error('Erro ao fechar comanda:', error);
    return res.status(500).json({
      message: 'Erro ao fechar comanda',
      error: error.message
    });
  }
};

/**
 * Reabrir comanda (se necessário)
 * POST /api/comandas/:id/reopen
 * Requer: ADMIN
 */
exports.reabrirComanda = async (req, res) => {
  try {
    const { id } = req.params;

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
        message: 'Não é possível reabrir uma comanda que já foi paga'
      });
    }

    const comandaReaberta = await prisma.comanda.update({
      where: { id },
      data: {
        status: 'ABERTA',
        fechadaEm: null,
        fechadaPor: null
      }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        tipo: 'comanda_reaberta',
        descricao: `Comanda #${comanda.numero} reaberta`,
        adminId: req.admin.id,
        metadata: { comandaId: id }
      }
    });

    return res.status(200).json({
      message: 'Comanda reaberta com sucesso',
      comanda: comandaReaberta
    });

  } catch (error) {
    console.error('Erro ao reabrir comanda:', error);
    return res.status(500).json({
      message: 'Erro ao reabrir comanda',
      error: error.message
    });
  }
};

/**
 * Calcular total da comanda
 * GET /api/comandas/:id/total
 * Requer: GARCOM, CAIXA, ADMIN
 */
exports.calcularTotal = async (req, res) => {
  try {
    const { id } = req.params;

    const comanda = await prisma.comanda.findUnique({
      where: { id },
      include: {
        itens: {
          include: {
            product: true
          }
        }
      }
    });

    if (!comanda) {
      return res.status(404).json({
        message: 'Comanda não encontrada'
      });
    }

    return res.status(200).json({
      comandaId: id,
      numero: comanda.numero,
      status: comanda.status,
      quantidadeItens: comanda.itens.length,
      valorTotal: comanda.valorTotal,
      itens: comanda.itens.map(item => ({
        produto: item.product.nome,
        quantidade: item.quantidade,
        valorUnitario: item.valorUnit,
        valorTotal: item.valorTotal,
        observacao: item.observacao
      }))
    });

  } catch (error) {
    console.error('Erro ao calcular total:', error);
    return res.status(500).json({
      message: 'Erro ao calcular total',
      error: error.message
    });
  }
};

/**
 * Estatísticas gerais de comandas
 * GET /api/comandas/stats
 * Requer: ADMIN
 */
exports.estatisticasComandas = async (req, res) => {
  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const totalComandas = await prisma.comanda.count();
    const comandasAbertas = await prisma.comanda.count({ where: { status: 'ABERTA' } });
    const comandasFechadas = await prisma.comanda.count({ where: { status: 'FECHADA' } });
    const comandasPagas = await prisma.comanda.count({ where: { status: 'PAGA' } });

    const comandasHoje = await prisma.comanda.count({
      where: {
        abertaEm: {
          gte: hoje
        }
      }
    });

    const receitaTotal = await prisma.comanda.aggregate({
      where: {
        status: 'PAGA'
      },
      _sum: {
        valorTotal: true
      }
    });

    const ticketMedio = await prisma.comanda.aggregate({
      where: {
        status: 'PAGA'
      },
      _avg: {
        valorTotal: true
      }
    });

    return res.status(200).json({
      totalComandas,
      comandasAbertas,
      comandasFechadas,
      comandasPagas,
      comandasHoje,
      receitaTotal: receitaTotal._sum.valorTotal || 0,
      ticketMedio: ticketMedio._avg.valorTotal || 0
    });

  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return res.status(500).json({
      message: 'Erro ao buscar estatísticas',
      error: error.message
    });
  }
};
