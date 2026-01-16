/**
 * ROTAS DE PRODUTOS
 */

const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { autenticarAdmin, autorizarRole } = require('../middlewares/auth.middleware');

// Rotas públicas para garçons (ler cardápio)
router.get('/', productController.listarProdutos);
router.get('/category/:categoria', productController.listarPorCategoria);
router.get('/:id', productController.buscarProduto);

// Rotas administrativas (criar/editar/deletar produtos)
router.post('/',
  autenticarAdmin,
  autorizarRole('ADMIN', 'SUPER_ADMIN'),
  productController.criarProduto
);

router.put('/:id',
  autenticarAdmin,
  autorizarRole('ADMIN', 'SUPER_ADMIN'),
  productController.atualizarProduto
);

router.delete('/:id',
  autenticarAdmin,
  autorizarRole('ADMIN', 'SUPER_ADMIN'),
  productController.desativarProduto
);

router.get('/admin/stats',
  autenticarAdmin,
  autorizarRole('ADMIN', 'SUPER_ADMIN'),
  productController.estatisticasProdutos
);

module.exports = router;
