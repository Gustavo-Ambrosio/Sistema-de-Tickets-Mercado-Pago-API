require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Importar rotas
const authRoutes = require('./routes/auth.routes');
const ticketRoutes = require('./routes/ticket.routes');
const paymentRoutes = require('./routes/payment.routes');
const adminRoutes = require('./routes/admin.routes');
const pdvRoutes = require('./routes/pdv.routes');
const productRoutes = require('./routes/product.routes');
const comandaRoutes = require('./routes/comanda.routes');
const caixaRoutes = require('./routes/caixa.routes');
const exportRoutes = require('./routes/export.routes');

const app = express();
const PORT = process.env.PORT || 3001;

// =========== MIDDLEWARES DE SEGURANÇA ===========

// Helmet - Headers de segurança
app.use(helmet());

// CORS - Permitir requisições do frontend e rede local
app.use(cors({
  origin: function (origin, callback) {
    // Permite requisições sem origin (apps mobile, Postman, etc)
    if (!origin) return callback(null, true);

    // Lista de origens permitidas
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'http://localhost:3000',
    ];

    // Permite qualquer IP da rede local (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
    const localNetworkRegex = /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$/;

    if (allowedOrigins.includes(origin) || localNetworkRegex.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Rate Limiting - Proteção contra ataques DDoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // Máximo 100 requisições por IP
  message: 'Muitas requisições deste IP. Tente novamente em 15 minutos.'
});
app.use('/api/', limiter);

// Parser de JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger de requisições
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// =========== ROTAS DA API ===========

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'API Carnaval Open Bar - Ativa',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Rotas públicas
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);

// Rotas protegidas (requerem autenticação)
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);

// Rotas para PDV (validação de ingressos)
app.use('/api/pdv', pdvRoutes);

// Rotas para sistema de comandas
app.use('/api/products', productRoutes);
app.use('/api/comandas', comandaRoutes);
app.use('/api/caixa', caixaRoutes);

// Rotas de exportação de dados (apenas ADMIN e SUPER_ADMIN)
app.use('/api/export', exportRoutes);

// =========== TRATAMENTO DE ERROS ===========

// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    path: req.path
  });
});

// Handler de erros global
app.use((err, req, res, next) => {
  console.error('Erro:', err);

  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// =========== INICIAR SERVIDOR ===========

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🎉 API CARNAVAL OPEN BAR - PATO BRANCO/PR 🎉       ║
║                                                       ║
║   Servidor rodando em: http://localhost:${PORT}       ║
║   Ambiente: ${process.env.NODE_ENV}                             ║
║   Data/Hora: ${new Date().toLocaleString('pt-BR')}        ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
