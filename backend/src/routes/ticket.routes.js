/**
 * ROTAS DE INGRESSOS
 * /api/tickets/*
 */

const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticket.controller');
const { autenticarUsuario, autenticarAdmin } = require('../middlewares/auth.middleware');

// ========== ROTAS PARA USUÁRIOS (comprador) ==========
// Criar pedido de ingresso
router.post('/create', autenticarUsuario, ticketController.createTicket);

// Listar meus ingressos
router.get('/my-tickets', autenticarUsuario, ticketController.getMyTickets);

// Detalhes de um ingresso específico
router.get('/:id', autenticarUsuario, ticketController.getTicketById);

// ========== ROTAS PARA OPERADOR DE ENTRADA (PDV) ==========
// Buscar informações de um ingresso
router.post('/validacao/buscar', autenticarAdmin, ticketController.buscarIngressoParaValidacao);

// Validar ingresso na entrada
router.post('/validacao/validar', autenticarAdmin, ticketController.validarIngresso);

// Estatísticas de entrada
router.get('/validacao/estatisticas', autenticarAdmin, ticketController.getEstatisticasEntrada);

module.exports = router;
