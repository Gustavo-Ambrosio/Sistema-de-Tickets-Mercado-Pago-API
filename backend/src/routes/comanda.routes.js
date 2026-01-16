/**
 * ROTAS DE COMANDAS
 */

const express = require('express');
const router = express.Router();
const comandaController = require('../controllers/comanda.controller');
const { autenticarAdmin, autorizarRole } = require('../middlewares/auth.middleware');

// Todas as rotas de comanda requerem autenticação de admin (garçom, caixa ou admin)

// Criar comanda
router.post('/create',
  autenticarAdmin,
  autorizarRole('GARCOM', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.criarComanda
);

// Buscar comanda
router.get('/:numero',
  autenticarAdmin,
  autorizarRole('GARCOM', 'CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.buscarComanda
);

// Listar comandas
router.get('/all/list',
  autenticarAdmin,
  autorizarRole('GARCOM', 'CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.listarComandas
);

// Adicionar item
router.post('/:id/add-item',
  autenticarAdmin,
  autorizarRole('GARCOM', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.adicionarItem
);

// Atualizar item
router.put('/:id/update-item/:itemId',
  autenticarAdmin,
  autorizarRole('GARCOM', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.atualizarItem
);

// Remover item
router.delete('/:id/remove-item/:itemId',
  autenticarAdmin,
  autorizarRole('GARCOM', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.removerItem
);

// Fechar comanda
router.post('/:id/close',
  autenticarAdmin,
  autorizarRole('GARCOM', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.fecharComanda
);

// Reabrir comanda
router.post('/:id/reopen',
  autenticarAdmin,
  autorizarRole('ADMIN', 'SUPER_ADMIN'),
  comandaController.reabrirComanda
);

// Calcular total
router.get('/:id/total',
  autenticarAdmin,
  autorizarRole('GARCOM', 'CAIXA', 'ADMIN', 'SUPER_ADMIN'),
  comandaController.calcularTotal
);

// Estatísticas
router.get('/admin/stats',
  autenticarAdmin,
  autorizarRole('ADMIN', 'SUPER_ADMIN'),
  comandaController.estatisticasComandas
);

module.exports = router;
