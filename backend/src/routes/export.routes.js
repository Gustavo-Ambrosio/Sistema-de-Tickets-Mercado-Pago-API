/**
 * ROTAS DE EXPORTAÇÃO DE DADOS
 */

const express = require('express');
const router = express.Router();
const exportController = require('../controllers/export.controller');
const { autenticarAdmin, autorizarRole } = require('../middlewares/auth.middleware');

// Middleware: Todas as rotas requerem autenticação de admin e role ADMIN ou SUPER_ADMIN
router.use(autenticarAdmin);
router.use(autorizarRole('ADMIN', 'SUPER_ADMIN'));

/**
 * GET /api/export/usuarios
 * Query params: formato (json, xml, csv)
 */
router.get('/usuarios', exportController.exportarUsuarios);

/**
 * GET /api/export/ingressos
 * Query params: formato, dataInicio, dataFim, status
 */
router.get('/ingressos', exportController.exportarIngressos);

/**
 * GET /api/export/pagamentos
 * Query params: formato, dataInicio, dataFim, status
 */
router.get('/pagamentos', exportController.exportarPagamentos);

/**
 * GET /api/export/insights
 * Query params: dataInicio, dataFim
 * Retorna estatísticas e insights de vendas
 */
router.get('/insights', exportController.getInsightsVendas);

/**
 * GET /api/export/relatorio-completo
 * Query params: formato (json, xml)
 * Relatório completo do sistema
 */
router.get('/relatorio-completo', exportController.exportarRelatorioCompleto);

module.exports = router;
