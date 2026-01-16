/**
 * ROTAS DE PAGAMENTO
 * /api/payments/*
 */

const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { autenticarUsuario } = require('../middlewares/auth.middleware');

// Webhook do Mercado Pago (rota pública)
router.post('/webhook', paymentController.webhook);

// Rotas protegidas
router.post('/create-pix', autenticarUsuario, paymentController.createPixPayment);
router.post('/create-card', autenticarUsuario, paymentController.createCardPayment);
router.get('/:id/status', autenticarUsuario, paymentController.checkPaymentStatus);

module.exports = router;
