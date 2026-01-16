/**
 * API CLIENT - Configuração do Axios para chamadas à API
 */

import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Instância do axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
  (config) => {
    // Tenta pegar token de admin primeiro, depois token de usuário
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de resposta para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido ou expirado - redireciona para login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ===== AUTENTICAÇÃO =====

export const auth = {
  /**
   * Cadastro de novo usuário
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Login
   */
  login: async (email, senha) => {
    const response = await api.post('/auth/login', { email, senha });
    return response.data;
  },

  /**
   * Buscar dados do usuário autenticado
   */
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// ===== INGRESSOS =====

export const tickets = {
  /**
   * Criar pedido de ingresso
   */
  create: async (quantidade, lote) => {
    const response = await api.post('/tickets/create', { quantidade, lote });
    return response.data;
  },

  /**
   * Listar meus ingressos
   */
  getMyTickets: async () => {
    const response = await api.get('/tickets/my-tickets');
    return response.data;
  },

  /**
   * Detalhes de um ingresso
   */
  getById: async (id) => {
    const response = await api.get(`/tickets/${id}`);
    return response.data;
  },
};

// ===== PAGAMENTOS =====

export const payments = {
  /**
   * Gerar PIX
   */
  createPix: async (paymentId) => {
    const response = await api.post('/payments/create-pix', { paymentId });
    return response.data;
  },

  /**
   * Processar pagamento com Cartão
   */
  createCard: async (paymentId, cardData) => {
    const response = await api.post('/payments/create-card', {
      paymentId,
      ...cardData
    });
    return response.data;
  },

  /**
   * Verificar status do pagamento
   */
  checkStatus: async (paymentId) => {
    const response = await api.get(`/payments/${paymentId}/status`);
    return response.data;
  },
};

// ===== ADMIN (futuro) =====

export const admin = {
  /**
   * Dashboard
   */
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  /**
   * Listar usuários
   */
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  /**
   * Listar ingressos
   */
  getTickets: async () => {
    const response = await api.get('/admin/tickets');
    return response.data;
  },

  /**
   * Login de admin (garçom, caixa, admin)
   */
  login: async (email, senha) => {
    const response = await api.post('/auth/admin/login', { email, senha });
    return response.data;
  },

  /**
   * Listar todos os admins
   */
  getAdmins: async () => {
    const response = await api.get('/admin/admins');
    return response.data;
  },

  /**
   * Criar novo admin
   */
  createAdmin: async (data) => {
    const response = await api.post('/admin/admins', data);
    return response.data;
  },

  /**
   * Atualizar admin
   */
  updateAdmin: async (id, data) => {
    const response = await api.put(`/admin/admins/${id}`, data);
    return response.data;
  },

  /**
   * Ativar/Desativar admin
   */
  toggleAdmin: async (id) => {
    const response = await api.patch(`/admin/admins/${id}/toggle`);
    return response.data;
  },

  /**
   * Deletar admin
   */
  deleteAdmin: async (id) => {
    const response = await api.delete(`/admin/admins/${id}`);
    return response.data;
  },

  /**
   * Estatísticas por admin
   */
  getAdminStats: async (id) => {
    const response = await api.get(`/admin/admins/${id}/stats`);
    return response.data;
  },
};

// ===== PRODUTOS =====

export const products = {
  /**
   * Listar todos os produtos
   */
  getAll: async () => {
    const response = await api.get('/products');
    return response.data;
  },

  /**
   * Listar produtos por categoria
   */
  getByCategory: async (categoria) => {
    const response = await api.get(`/products/category/${categoria}`);
    return response.data;
  },

  /**
   * Buscar produto por ID
   */
  getById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  /**
   * Criar produto (ADMIN)
   */
  create: async (data) => {
    const response = await api.post('/products', data);
    return response.data;
  },

  /**
   * Atualizar produto (ADMIN)
   */
  update: async (id, data) => {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  },

  /**
   * Desativar produto (ADMIN)
   */
  deactivate: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

// ===== COMANDAS =====

export const comandas = {
  /**
   * Criar nova comanda
   */
  create: async () => {
    const response = await api.post('/comandas/create');
    return response.data;
  },

  /**
   * Buscar comanda por número
   */
  getByNumero: async (numero) => {
    const response = await api.get(`/comandas/${numero}`);
    return response.data;
  },

  /**
   * Listar todas as comandas
   */
  getAll: async (params = {}) => {
    const response = await api.get('/comandas/all/list', { params });
    return response.data;
  },

  /**
   * Adicionar item à comanda
   */
  addItem: async (comandaId, itemData) => {
    const response = await api.post(`/comandas/${comandaId}/add-item`, itemData);
    return response.data;
  },

  /**
   * Atualizar item da comanda
   */
  updateItem: async (comandaId, itemId, itemData) => {
    const response = await api.put(`/comandas/${comandaId}/update-item/${itemId}`, itemData);
    return response.data;
  },

  /**
   * Remover item da comanda
   */
  removeItem: async (comandaId, itemId) => {
    const response = await api.delete(`/comandas/${comandaId}/remove-item/${itemId}`);
    return response.data;
  },

  /**
   * Fechar comanda
   */
  close: async (comandaId) => {
    const response = await api.post(`/comandas/${comandaId}/close`);
    return response.data;
  },

  /**
   * Reabrir comanda (ADMIN)
   */
  reopen: async (comandaId) => {
    const response = await api.post(`/comandas/${comandaId}/reopen`);
    return response.data;
  },

  /**
   * Calcular total da comanda
   */
  getTotal: async (comandaId) => {
    const response = await api.get(`/comandas/${comandaId}/total`);
    return response.data;
  },
};

// ===== CAIXA =====

export const caixa = {
  /**
   * Listar comandas fechadas
   */
  getComandasFechadas: async (params = {}) => {
    const response = await api.get('/caixa/comandas-fechadas', { params });
    return response.data;
  },

  /**
   * Buscar comanda para pagamento
   */
  getComandaParaPagamento: async (numero) => {
    const response = await api.get(`/caixa/comanda/${numero}`);
    return response.data;
  },

  /**
   * Processar pagamento
   */
  processarPagamento: async (pagamentoData) => {
    const response = await api.post('/caixa/processar-pagamento', pagamentoData);
    return response.data;
  },

  /**
   * Relatório de vendas
   */
  relatorioVendas: async (data = null) => {
    const response = await api.get('/caixa/relatorio-vendas', {
      params: data ? { data } : {},
    });
    return response.data;
  },

  /**
   * Fechamento de caixa
   */
  fechamento: async (data = null) => {
    const response = await api.get('/caixa/fechamento', {
      params: data ? { data } : {},
    });
    return response.data;
  },

  /**
   * Cancelar comanda (ADMIN)
   */
  cancelarComanda: async (comandaId, motivo) => {
    const response = await api.post(`/caixa/cancelar-comanda/${comandaId}`, { motivo });
    return response.data;
  },
};

// ===== EXPORTAÇÃO DE DADOS =====

export const exportData = {
  /**
   * Exportar usuários
   */
  usuarios: async (formato = 'json') => {
    const response = await api.get('/export/usuarios', { params: { formato } });
    return response.data;
  },

  /**
   * Exportar ingressos
   */
  ingressos: async (params = {}) => {
    const response = await api.get('/export/ingressos', { params });
    return response.data;
  },

  /**
   * Exportar pagamentos
   */
  pagamentos: async (params = {}) => {
    const response = await api.get('/export/pagamentos', { params });
    return response.data;
  },

  /**
   * Obter insights de vendas
   */
  insights: async (params = {}) => {
    const response = await api.get('/export/insights', { params });
    return response.data;
  },

  /**
   * Exportar relatório completo
   */
  relatorioCompleto: async (formato = 'json') => {
    const response = await api.get('/export/relatorio-completo', { params: { formato } });
    return response.data;
  },

  /**
   * Download de arquivo (XML/CSV)
   */
  download: async (endpoint, formato) => {
    const response = await api.get(endpoint, {
      params: { formato },
      responseType: 'blob'
    });
    return response;
  }
};

export default api;
