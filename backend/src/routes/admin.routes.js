/**
 * ROTAS ADMINISTRATIVAS
 * /api/admin/*
 */

const express = require('express');
const router = express.Router();
const prisma = require('../config/database');
const bcrypt = require('bcryptjs');
const { autenticarAdmin, autorizarRole } = require('../middlewares/auth.middleware');

// Todas as rotas requerem autenticação de admin
router.use(autenticarAdmin);

/**
 * Dashboard - Estatísticas gerais
 * GET /api/admin/dashboard
 */
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsuarios,
      totalIngressos,
      ingressosVendidos,
      ingressosPendentes,
      ingressosValidados,
      receitaTotal,
      receitaPendente
    ] = await Promise.all([
      prisma.user.count(),
      prisma.ticket.count(),
      prisma.ticket.count({ where: { status: 'PAGO' } }),
      prisma.ticket.count({ where: { status: 'PENDENTE' } }),
      prisma.ticket.count({ where: { validado: true } }),
      prisma.payment.aggregate({
        where: { status: 'APROVADO' },
        _sum: { valor: true }
      }),
      prisma.payment.aggregate({
        where: { status: 'PENDENTE' },
        _sum: { valor: true }
      })
    ]);

    res.json({
      dashboard: {
        usuarios: {
          total: totalUsuarios
        },
        ingressos: {
          total: totalIngressos,
          vendidos: ingressosVendidos,
          pendentes: ingressosPendentes,
          validados: ingressosValidados,
          disponiveis: (parseInt(process.env.EVENT_CAPACITY) || 400) - ingressosVendidos
        },
        receita: {
          total: receitaTotal._sum.valor || 0,
          pendente: receitaPendente._sum.valor || 0,
          confirmada: receitaTotal._sum.valor || 0
        },
        evento: {
          nome: process.env.EVENT_NAME,
          data: process.env.EVENT_DATE,
          capacidade: parseInt(process.env.EVENT_CAPACITY) || 400,
          ocupacao: ((ingressosVendidos / (parseInt(process.env.EVENT_CAPACITY) || 400)) * 100).toFixed(1) + '%'
        }
      }
    });
  } catch (error) {
    console.error('Erro no dashboard:', error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
});

/**
 * Listar todos os usuários
 * GET /api/admin/users
 */
router.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        nome: true,
        email: true,
        cpf: true,
        celular: true,
        createdAt: true,
        ativo: true,
        _count: {
          select: { ingressos: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ users });
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Erro ao listar usuários' });
  }
});

/**
 * Listar todos os ingressos
 * GET /api/admin/tickets
 */
router.get('/tickets', async (req, res) => {
  try {
    const tickets = await prisma.ticket.findMany({
      include: {
        user: {
          select: {
            nome: true,
            email: true,
            cpf: true
          }
        },
        payment: {
          select: {
            status: true,
            metodoPagamento: true,
            valor: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ tickets });
  } catch (error) {
    console.error('Erro ao listar ingressos:', error);
    res.status(500).json({ error: 'Erro ao listar ingressos' });
  }
});

// ========== GERENCIAMENTO DE USUÁRIOS ADMIN ==========

/**
 * Listar todos os admins (garçons, caixas, etc)
 * GET /api/admin/admins
 */
router.get('/admins', autorizarRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const admins = await prisma.admin.findMany({
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        ativo: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ admins });
  } catch (error) {
    console.error('Erro ao listar admins:', error);
    res.status(500).json({ error: 'Erro ao listar usuários admin' });
  }
});

/**
 * Criar novo admin (garçom, caixa, etc)
 * POST /api/admin/admins
 */
router.post('/admins', autorizarRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { nome, email, senha, role } = req.body;

    // Validações
    if (!nome || !email || !senha || !role) {
      return res.status(400).json({
        error: 'Dados incompletos',
        message: 'Nome, email, senha e role são obrigatórios'
      });
    }

    // Verifica se email já existe
    const emailExistente = await prisma.admin.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (emailExistente) {
      return res.status(409).json({
        error: 'Email já cadastrado',
        message: 'Este email já está em uso'
      });
    }

    // Valida role
    const rolesValidas = ['SUPER_ADMIN', 'ADMIN', 'OPERADOR', 'GARCOM', 'CAIXA'];
    if (!rolesValidas.includes(role)) {
      return res.status(400).json({
        error: 'Role inválida',
        message: 'Role deve ser: SUPER_ADMIN, ADMIN, OPERADOR, GARCOM ou CAIXA'
      });
    }

    // Hash da senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // Cria admin
    const admin = await prisma.admin.create({
      data: {
        nome,
        email: email.toLowerCase(),
        senha: senhaHash,
        role,
        ativo: true
      },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        ativo: true,
        createdAt: true
      }
    });

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      admin
    });
  } catch (error) {
    console.error('Erro ao criar admin:', error);
    res.status(500).json({ error: 'Erro ao criar usuário' });
  }
});

/**
 * Atualizar admin
 * PUT /api/admin/admins/:id
 */
router.put('/admins/:id', autorizarRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, role, senha } = req.body;

    // Busca admin
    const admin = await prisma.admin.findUnique({
      where: { id }
    });

    if (!admin) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    // Prepara dados para atualização
    const dadosAtualizacao = {};

    if (nome) dadosAtualizacao.nome = nome;
    if (email) dadosAtualizacao.email = email.toLowerCase();
    if (role) {
      const rolesValidas = ['SUPER_ADMIN', 'ADMIN', 'OPERADOR', 'GARCOM', 'CAIXA'];
      if (!rolesValidas.includes(role)) {
        return res.status(400).json({
          error: 'Role inválida'
        });
      }
      dadosAtualizacao.role = role;
    }
    if (senha) {
      dadosAtualizacao.senha = await bcrypt.hash(senha, 10);
    }

    // Atualiza
    const adminAtualizado = await prisma.admin.update({
      where: { id },
      data: dadosAtualizacao,
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        ativo: true,
        createdAt: true
      }
    });

    res.json({
      message: 'Usuário atualizado com sucesso',
      admin: adminAtualizado
    });
  } catch (error) {
    console.error('Erro ao atualizar admin:', error);
    res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
});

/**
 * Ativar/Desativar admin
 * PATCH /api/admin/admins/:id/toggle
 */
router.patch('/admins/:id/toggle', autorizarRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await prisma.admin.findUnique({
      where: { id }
    });

    if (!admin) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    // Não permite desativar a si mesmo
    if (admin.id === req.admin.id) {
      return res.status(400).json({
        error: 'Você não pode desativar sua própria conta'
      });
    }

    const adminAtualizado = await prisma.admin.update({
      where: { id },
      data: { ativo: !admin.ativo },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        ativo: true
      }
    });

    res.json({
      message: `Usuário ${adminAtualizado.ativo ? 'ativado' : 'desativado'} com sucesso`,
      admin: adminAtualizado
    });
  } catch (error) {
    console.error('Erro ao ativar/desativar admin:', error);
    res.status(500).json({ error: 'Erro ao alterar status do usuário' });
  }
});

/**
 * Deletar admin (soft delete - apenas desativa)
 * DELETE /api/admin/admins/:id
 */
router.delete('/admins/:id', autorizarRole('SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await prisma.admin.findUnique({
      where: { id }
    });

    if (!admin) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    // Não permite deletar a si mesmo
    if (admin.id === req.admin.id) {
      return res.status(400).json({
        error: 'Você não pode deletar sua própria conta'
      });
    }

    await prisma.admin.update({
      where: { id },
      data: { ativo: false }
    });

    res.json({
      message: 'Usuário removido com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar admin:', error);
    res.status(500).json({ error: 'Erro ao remover usuário' });
  }
});

/**
 * Estatísticas por usuário (comandas e vendas)
 * GET /api/admin/admins/:id/stats
 */
router.get('/admins/:id/stats', autorizarRole('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await prisma.admin.findUnique({
      where: { id }
    });

    if (!admin) {
      return res.status(404).json({
        error: 'Usuário não encontrado'
      });
    }

    // Estatísticas de comandas (se for garçom)
    const comandasAbertas = await prisma.comanda.count({
      where: { abertaPor: id, status: 'ABERTA' }
    });

    const comandasFechadas = await prisma.comanda.count({
      where: { fechadaPor: id }
    });

    const itensRegistrados = await prisma.comandaItem.count({
      where: { registradoPor: id }
    });

    // Estatísticas de pagamentos (se for caixa)
    const pagamentosProcessados = await prisma.comandaPagamento.count({
      where: { registradoPor: id }
    });

    const valorTotalProcessado = await prisma.comandaPagamento.aggregate({
      where: { registradoPor: id, status: 'APROVADO' },
      _sum: { valor: true }
    });

    res.json({
      admin: {
        id: admin.id,
        nome: admin.nome,
        role: admin.role
      },
      stats: {
        comandas: {
          abertas: comandasAbertas,
          fechadas: comandasFechadas
        },
        itens: {
          registrados: itensRegistrados
        },
        pagamentos: {
          processados: pagamentosProcessados,
          valorTotal: valorTotalProcessado._sum.valor || 0
        }
      }
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
});

module.exports = router;
