/**
 * MIDDLEWARES DE AUTENTICAÇÃO E AUTORIZAÇÃO
 */

const jwt = require('jsonwebtoken');
const prisma = require('../config/database');

/**
 * Middleware de autenticação JWT
 * Verifica se o usuário está autenticado
 */
async function autenticarUsuario(req, res, next) {
  try {
    // Pega o token do header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: 'Token não fornecido',
        message: 'Você precisa estar autenticado para acessar este recurso'
      });
    }

    // Formato esperado: "Bearer TOKEN"
    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        error: 'Formato de token inválido',
        message: 'Use o formato: Bearer {token}'
      });
    }

    const token = parts[1];

    // Verifica e decodifica o token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Busca o usuário no banco
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        nome: true,
        email: true,
        cpf: true,
        celular: true,
        ativo: true
      }
    });

    if (!user) {
      return res.status(401).json({
        error: 'Usuário não encontrado',
        message: 'Token inválido ou usuário removido'
      });
    }

    if (!user.ativo) {
      return res.status(403).json({
        error: 'Usuário inativo',
        message: 'Sua conta foi desativada. Entre em contato com o suporte.'
      });
    }

    // Adiciona os dados do usuário na requisição
    req.user = user;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Token inválido',
        message: 'O token fornecido não é válido'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expirado',
        message: 'Sua sessão expirou. Faça login novamente.'
      });
    }

    console.error('Erro na autenticação:', error);
    return res.status(500).json({
      error: 'Erro ao autenticar',
      message: 'Erro interno do servidor'
    });
  }
}

/**
 * Middleware de autenticação para Admin
 */
async function autenticarAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: 'Token não fornecido'
      });
    }

    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        error: 'Formato de token inválido'
      });
    }

    const token = parts[1];

    // Verifica token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Busca admin no banco
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        ativo: true
      }
    });

    if (!admin || !admin.ativo) {
      return res.status(403).json({
        error: 'Acesso negado'
      });
    }

    // Adiciona admin na requisição
    req.admin = admin;

    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Token inválido ou expirado'
    });
  }
}

/**
 * Middleware de autorização por role de admin
 * @param {Array<string>} rolesPermitidas - ['SUPER_ADMIN', 'ADMIN']
 */
function autorizarRole(...rolesPermitidas) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        error: 'Não autenticado'
      });
    }

    if (!rolesPermitidas.includes(req.admin.role)) {
      return res.status(403).json({
        error: 'Acesso negado',
        message: 'Você não tem permissão para acessar este recurso'
      });
    }

    next();
  };
}

module.exports = {
  autenticarUsuario,
  autenticarAdmin,
  autorizarRole
};
