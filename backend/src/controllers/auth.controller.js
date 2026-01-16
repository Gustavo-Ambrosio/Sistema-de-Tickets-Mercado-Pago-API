/**
 * CONTROLLER DE AUTENTICAÇÃO
 * Cadastro, login e recuperação de senha
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const {
  validarCPF,
  validarEmail,
  validarTelefone,
  validarIdade,
  validarSenha
} = require('../utils/validators');

/**
 * Cadastro de novo usuário
 * POST /api/auth/register
 */
async function register(req, res) {
  try {
    const { nome, cpf, dataNascimento, email, celular, senha } = req.body;

    // ===== VALIDAÇÕES =====

    // Valida campos obrigatórios
    if (!nome || !cpf || !dataNascimento || !email || !celular || !senha) {
      return res.status(400).json({
        error: 'Dados incompletos',
        message: 'Todos os campos são obrigatórios'
      });
    }

    // Valida CPF
    if (!validarCPF(cpf)) {
      return res.status(400).json({
        error: 'CPF inválido',
        message: 'O CPF fornecido não é válido'
      });
    }

    // Remove caracteres especiais do CPF
    const cpfLimpo = cpf.replace(/[^\d]/g, '');

    // Valida idade (18+)
    if (!validarIdade(dataNascimento)) {
      return res.status(400).json({
        error: 'Idade insuficiente',
        message: 'Você precisa ter 18 anos ou mais para se cadastrar'
      });
    }

    // Valida email
    if (!validarEmail(email)) {
      return res.status(400).json({
        error: 'Email inválido',
        message: 'O email fornecido não é válido'
      });
    }

    // Valida celular
    if (!validarTelefone(celular)) {
      return res.status(400).json({
        error: 'Celular inválido',
        message: 'O celular fornecido não é válido'
      });
    }

    // Valida força da senha
    const senhaValidacao = validarSenha(senha);
    if (!senhaValidacao.valida) {
      return res.status(400).json({
        error: 'Senha fraca',
        message: senhaValidacao.erros.join(', ')
      });
    }

    // ===== VERIFICA DUPLICIDADE =====

    // Verifica se CPF já existe
    const cpfExistente = await prisma.user.findUnique({
      where: { cpf: cpfLimpo }
    });

    if (cpfExistente) {
      return res.status(409).json({
        error: 'CPF já cadastrado',
        message: 'Este CPF já está cadastrado no sistema'
      });
    }

    // Verifica se email já existe
    const emailExistente = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (emailExistente) {
      return res.status(409).json({
        error: 'Email já cadastrado',
        message: 'Este email já está cadastrado no sistema'
      });
    }

    // ===== CRIA USUÁRIO =====

    // Hash da senha
    const senhaHash = await bcrypt.hash(senha, 10);

    // Cria usuário no banco
    const user = await prisma.user.create({
      data: {
        nome,
        cpf: cpfLimpo,
        dataNascimento: new Date(dataNascimento),
        email: email.toLowerCase(),
        celular: celular.replace(/[^\d]/g, ''),
        senha: senhaHash
      },
      select: {
        id: true,
        nome: true,
        email: true,
        cpf: true,
        celular: true,
        createdAt: true
      }
    });

    // Gera token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso',
      user,
      token
    });
  } catch (error) {
    console.error('Erro no cadastro:', error);
    return res.status(500).json({
      error: 'Erro ao cadastrar usuário',
      message: 'Erro interno do servidor'
    });
  }
}

/**
 * Login de usuário
 * POST /api/auth/login
 */
async function login(req, res) {
  try {
    const { email, senha } = req.body;

    // Valida campos
    if (!email || !senha) {
      return res.status(400).json({
        error: 'Dados incompletos',
        message: 'Email e senha são obrigatórios'
      });
    }

    // Busca usuário
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (!user) {
      return res.status(401).json({
        error: 'Credenciais inválidas',
        message: 'Email ou senha incorretos'
      });
    }

    // Verifica se está ativo
    if (!user.ativo) {
      return res.status(403).json({
        error: 'Conta inativa',
        message: 'Sua conta foi desativada. Entre em contato com o suporte.'
      });
    }

    // Verifica senha
    const senhaValida = await bcrypt.compare(senha, user.senha);

    if (!senhaValida) {
      return res.status(401).json({
        error: 'Credenciais inválidas',
        message: 'Email ou senha incorretos'
      });
    }

    // Gera token
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    // Remove senha do retorno
    const { senha: _, ...userData } = user;

    return res.json({
      message: 'Login realizado com sucesso',
      user: userData,
      token
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({
      error: 'Erro ao fazer login',
      message: 'Erro interno do servidor'
    });
  }
}

/**
 * Retorna dados do usuário autenticado
 * GET /api/auth/me
 */
async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        nome: true,
        email: true,
        cpf: true,
        celular: true,
        dataNascimento: true,
        emailVerificado: true,
        celularVerificado: true,
        createdAt: true,
        _count: {
          select: {
            ingressos: true
          }
        }
      }
    });

    return res.json({ user });
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    return res.status(500).json({
      error: 'Erro ao buscar dados do usuário'
    });
  }
}

/**
 * Login de admin (garçom, caixa, admin)
 * POST /api/auth/admin/login
 */
async function adminLogin(req, res) {
  try {
    const { email, senha } = req.body;

    // Valida campos
    if (!email || !senha) {
      return res.status(400).json({
        error: 'Dados incompletos',
        message: 'Email e senha são obrigatórios'
      });
    }

    // Busca admin
    const admin = await prisma.admin.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (!admin) {
      return res.status(401).json({
        error: 'Credenciais inválidas',
        message: 'Email ou senha incorretos'
      });
    }

    // Verifica se está ativo
    if (!admin.ativo) {
      return res.status(403).json({
        error: 'Conta inativa',
        message: 'Sua conta foi desativada. Entre em contato com o administrador.'
      });
    }

    // Verifica senha
    const senhaValida = await bcrypt.compare(senha, admin.senha);

    if (!senhaValida) {
      return res.status(401).json({
        error: 'Credenciais inválidas',
        message: 'Email ou senha incorretos'
      });
    }

    // Gera token
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Remove senha do retorno
    const { senha: _, ...adminData } = admin;

    return res.json({
      message: 'Login realizado com sucesso',
      admin: adminData,
      token
    });
  } catch (error) {
    console.error('Erro no login de admin:', error);
    return res.status(500).json({
      error: 'Erro ao fazer login',
      message: 'Erro interno do servidor'
    });
  }
}

module.exports = {
  register,
  login,
  me,
  adminLogin
};
