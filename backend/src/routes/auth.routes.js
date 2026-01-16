/**
 * ROTAS DE AUTENTICAÇÃO
 * /api/auth/*
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { autenticarUsuario } = require('../middlewares/auth.middleware');

// Rotas públicas
router.post('/register', authController.register);
router.post('/login', authController.login);

// Login de admin (garçom, caixa, admin)
router.post('/admin/login', authController.adminLogin);

// Rotas protegidas (requerem autenticação)
router.get('/me', autenticarUsuario, authController.me);

module.exports = router;
