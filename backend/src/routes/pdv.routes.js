/**
 * ROTAS DO PDV (Ponto de Venda / Portaria)
 * /api/pdv/*
 *
 * IMPORTANTE: Estas rotas serão usadas pelo app PDV futuro
 * para validar ingressos na entrada do evento
 */

const express = require('express');
const router = express.Router();
const pdvController = require('../controllers/pdv.controller');
const { autenticarAdmin, autorizarRole } = require('../middlewares/auth.middleware');

// Todas as rotas do PDV requerem autenticação de admin/operador
// router.use(autenticarAdmin); // Descomente quando tiver sistema de admin pronto

// Por enquanto, para facilitar desenvolvimento, rotas abertas
// Em produção, ATIVE a autenticação acima!

/**
 * Valida ingresso pelo QR Code (principal função do PDV)
 * POST /api/pdv/validate-ticket
 * Body: { qrcodeData: "dados_do_qrcode" }
 */
router.post('/validate-ticket', pdvController.validateTicket);

/**
 * Consulta ingresso sem validar (apenas verificação)
 * GET /api/pdv/check-ticket/:codigo
 */
router.get('/check-ticket/:codigo', pdvController.checkTicket);

/**
 * Lista ingressos já validados (pessoas que já entraram)
 * GET /api/pdv/validated-tickets
 */
router.get('/validated-tickets', pdvController.getValidatedTickets);

/**
 * Estatísticas do evento em tempo real
 * GET /api/pdv/stats
 */
router.get('/stats', pdvController.getStats);

module.exports = router;
