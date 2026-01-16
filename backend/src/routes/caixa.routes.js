/**
 * ROTAS DE CAIXA
 */

const express = require('express');
const router = express.Router();
const caixaController = require('../controllers/caixa.controller');
const { autenticarAdmin, autorizarRole } = require('../middlewares/auth.middleware');

// Todas as rotas requerem autenticação de caixa ou admin

// Listar comandas fechadas
router.get('/comandas-fechadas',
  autenticarAdmin,
  autorizarRole('CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  caixaController.listarComandasFechadas
);

// Buscar comanda para pagamento
router.get('/comanda/:numero',
  autenticarAdmin,
  autorizarRole('CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  caixaController.buscarComandaParaPagamento
);

// Processar pagamento
router.post('/processar-pagamento',
  autenticarAdmin,
  autorizarRole('CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  caixaController.processarPagamento
);

// Relatório de vendas
router.get('/relatorio-vendas',
  autenticarAdmin,
  autorizarRole('CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  caixaController.relatorioVendas
);

// Fechamento de caixa
router.get('/fechamento',
  autenticarAdmin,
  autorizarRole('CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  caixaController.fechamentoCaixa
);

// Cancelar comanda
router.post('/cancelar-comanda/:id',
  autenticarAdmin,
  autorizarRole('ADMIN', 'SUPER_ADMIN'),
  caixaController.cancelarComanda
);

module.exports = router;
