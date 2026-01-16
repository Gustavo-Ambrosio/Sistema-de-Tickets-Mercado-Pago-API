/**
 * CONTROLLER DE PRODUTOS
 * Gerenciamento do cardápio de produtos para o sistema de comanda
 */

const prisma = require('../config/database');

/**
 * Listar produtos ativos (para cardápio)
 * GET /api/products
 */
exports.listarProdutos = async (req, res) => {
  try {
    const { categoria, ativo } = req.query;

    const where = {};

    if (categoria) {
      where.categoria = categoria;
    }

    if (ativo !== undefined) {
      where.ativo = ativo === 'true';
    } else {
      // Por padrão, listar apenas produtos ativos
      where.ativo = true;
    }

    const produtos = await prisma.product.findMany({
      where,
      orderBy: [
        { ordem: 'asc' },
        { nome: 'asc' }
      ]
    });

    return res.status(200).json({
      produtos,
      total: produtos.length
    });

  } catch (error) {
    console.error('Erro ao listar produtos:', error);
    return res.status(500).json({
      message: 'Erro ao listar produtos',
      error: error.message
    });
  }
};

/**
 * Listar produtos por categoria
 * GET /api/products/category/:categoria
 */
exports.listarPorCategoria = async (req, res) => {
  try {
    const { categoria } = req.params;

    const produtos = await prisma.product.findMany({
      where: {
        categoria,
        ativo: true
      },
      orderBy: [
        { ordem: 'asc' },
        { nome: 'asc' }
      ]
    });

    return res.status(200).json({
      categoria,
      produtos,
      total: produtos.length
    });

  } catch (error) {
    console.error('Erro ao listar produtos por categoria:', error);
    return res.status(500).json({
      message: 'Erro ao listar produtos',
      error: error.message
    });
  }
};

/**
 * Buscar produto por ID
 * GET /api/products/:id
 */
exports.buscarProduto = async (req, res) => {
  try {
    const { id } = req.params;

    const produto = await prisma.product.findUnique({
      where: { id }
    });

    if (!produto) {
      return res.status(404).json({
        message: 'Produto não encontrado'
      });
    }

    return res.status(200).json(produto);

  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    return res.status(500).json({
      message: 'Erro ao buscar produto',
      error: error.message
    });
  }
};

/**
 * Criar novo produto
 * POST /api/products
 * Requer: ADMIN
 */
exports.criarProduto = async (req, res) => {
  try {
    const { nome, descricao, categoria, preco, estoque, imagemUrl, ordem } = req.body;

    // Validações
    if (!nome || !categoria || !preco) {
      return res.status(400).json({
        message: 'Nome, categoria e preço são obrigatórios'
      });
    }

    if (preco <= 0) {
      return res.status(400).json({
        message: 'Preço deve ser maior que zero'
      });
    }

    // Validar categoria
    const categoriasValidas = ['BEBIDA_PAGA', 'BEBIDA_LIVRE', 'COMIDA', 'COMBO', 'SOBREMESA'];
    if (!categoriasValidas.includes(categoria)) {
      return res.status(400).json({
        message: 'Categoria inválida',
        categoriasValidas
      });
    }

    const produto = await prisma.product.create({
      data: {
        nome,
        descricao,
        categoria,
        preco: parseFloat(preco),
        estoque: estoque ? parseInt(estoque) : null,
        imagemUrl,
        ordem: ordem ? parseInt(ordem) : 0,
        ativo: true
      }
    });

    return res.status(201).json({
      message: 'Produto criado com sucesso',
      produto
    });

  } catch (error) {
    console.error('Erro ao criar produto:', error);
    return res.status(500).json({
      message: 'Erro ao criar produto',
      error: error.message
    });
  }
};

/**
 * Atualizar produto
 * PUT /api/products/:id
 * Requer: ADMIN
 */
exports.atualizarProduto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao, categoria, preco, estoque, imagemUrl, ordem, ativo } = req.body;

    // Verificar se produto existe
    const produtoExistente = await prisma.product.findUnique({
      where: { id }
    });

    if (!produtoExistente) {
      return res.status(404).json({
        message: 'Produto não encontrado'
      });
    }

    const dadosAtualizacao = {};

    if (nome !== undefined) dadosAtualizacao.nome = nome;
    if (descricao !== undefined) dadosAtualizacao.descricao = descricao;
    if (categoria !== undefined) dadosAtualizacao.categoria = categoria;
    if (preco !== undefined) dadosAtualizacao.preco = parseFloat(preco);
    if (estoque !== undefined) dadosAtualizacao.estoque = estoque ? parseInt(estoque) : null;
    if (imagemUrl !== undefined) dadosAtualizacao.imagemUrl = imagemUrl;
    if (ordem !== undefined) dadosAtualizacao.ordem = parseInt(ordem);
    if (ativo !== undefined) dadosAtualizacao.ativo = ativo;

    const produto = await prisma.product.update({
      where: { id },
      data: dadosAtualizacao
    });

    return res.status(200).json({
      message: 'Produto atualizado com sucesso',
      produto
    });

  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    return res.status(500).json({
      message: 'Erro ao atualizar produto',
      error: error.message
    });
  }
};

/**
 * Desativar produto (soft delete)
 * DELETE /api/products/:id
 * Requer: ADMIN
 */
exports.desativarProduto = async (req, res) => {
  try {
    const { id } = req.params;

    const produto = await prisma.product.update({
      where: { id },
      data: { ativo: false }
    });

    return res.status(200).json({
      message: 'Produto desativado com sucesso',
      produto
    });

  } catch (error) {
    console.error('Erro ao desativar produto:', error);
    return res.status(500).json({
      message: 'Erro ao desativar produto',
      error: error.message
    });
  }
};

/**
 * Estatísticas de vendas de produtos
 * GET /api/products/stats
 * Requer: ADMIN
 */
exports.estatisticasProdutos = async (req, res) => {
  try {
    // Produtos mais vendidos (baseado em ComandaItem)
    const produtosMaisVendidos = await prisma.comandaItem.groupBy({
      by: ['productId'],
      _sum: {
        quantidade: true,
        valorTotal: true
      },
      _count: {
        id: true
      },
      orderBy: {
        _sum: {
          quantidade: 'desc'
        }
      },
      take: 10
    });

    // Buscar detalhes dos produtos
    const produtosDetalhados = await Promise.all(
      produtosMaisVendidos.map(async (item) => {
        const produto = await prisma.product.findUnique({
          where: { id: item.productId }
        });

        return {
          produto,
          quantidadeVendida: item._sum.quantidade,
          receitaTotal: item._sum.valorTotal,
          numeroPedidos: item._count.id
        };
      })
    );

    // Total de produtos cadastrados
    const totalProdutos = await prisma.product.count();
    const produtosAtivos = await prisma.product.count({ where: { ativo: true } });

    return res.status(200).json({
      totalProdutos,
      produtosAtivos,
      produtosMaisVendidos: produtosDetalhados
    });

  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return res.status(500).json({
      message: 'Erro ao buscar estatísticas',
      error: error.message
    });
  }
};
