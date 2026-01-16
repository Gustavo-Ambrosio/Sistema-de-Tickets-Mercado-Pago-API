/**
 * ZUSTAND STORE - Gerenciamento de estado global
 */

import { create } from 'zustand';
import { auth, admin, comandas, products, caixa } from './api';

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  /**
   * Login
   */
  login: async (email, senha) => {
    try {
      const data = await auth.login(email, senha);

      // Salva no localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
      });

      return { success: true, data };
    } catch (error) {
      console.error('Erro no login:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao fazer login',
      };
    }
  },

  /**
   * Cadastro
   */
  register: async (userData) => {
    try {
      const data = await auth.register(userData);

      // Salva no localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
      });

      return { success: true, data };
    } catch (error) {
      console.error('Erro no cadastro:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao cadastrar',
      };
    }
  },

  /**
   * Logout
   */
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  /**
   * Carrega dados do localStorage
   */
  loadFromStorage: () => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('token');
    const userString = localStorage.getItem('user');

    if (token && userString) {
      try {
        const user = JSON.parse(userString);
        set({
          user,
          token,
          isAuthenticated: true,
        });
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      }
    }
  },

  /**
   * Atualiza dados do usuário
   */
  refreshUser: async () => {
    try {
      const data = await auth.me();
      set({ user: data.user });
      localStorage.setItem('user', JSON.stringify(data.user));
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
    }
  },
}));

/**
 * STORE DO GARÇOM
 */
export const useGarcomStore = create((set, get) => ({
  admin: null,
  token: null,
  isAuthenticated: false,
  comandaAtual: null,
  produtos: [],
  comandas: [],

  /**
   * Login de garçom/admin
   */
  login: async (email, senha) => {
    try {
      const data = await admin.login(email, senha);

      // Salva no localStorage
      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('admin', JSON.stringify(data.admin));

      set({
        admin: data.admin,
        token: data.token,
        isAuthenticated: true,
      });

      return { success: true, data };
    } catch (error) {
      console.error('Erro no login:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao fazer login',
      };
    }
  },

  /**
   * Logout
   */
  logout: () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');

    set({
      admin: null,
      token: null,
      isAuthenticated: false,
      comandaAtual: null,
      produtos: [],
      comandas: [],
    });
  },

  /**
   * Carrega dados do localStorage
   */
  loadFromStorage: () => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('adminToken');
    const adminString = localStorage.getItem('admin');

    if (token && adminString) {
      try {
        const adminData = JSON.parse(adminString);
        set({
          admin: adminData,
          token,
          isAuthenticated: true,
        });
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      }
    }
  },

  /**
   * Carregar produtos do cardápio
   */
  carregarProdutos: async () => {
    try {
      const data = await products.getAll();
      set({ produtos: data.produtos || data });
      return { success: true, data };
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao carregar produtos',
      };
    }
  },

  /**
   * Criar nova comanda
   */
  criarComanda: async () => {
    try {
      const data = await comandas.create();

      // Atualiza lista de comandas
      const comandasAtualizadas = [data.comanda, ...(get().comandas || [])];
      set({
        comandas: comandasAtualizadas,
        comandaAtual: data.comanda
      });

      return { success: true, data };
    } catch (error) {
      console.error('Erro ao criar comanda:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao criar comanda',
      };
    }
  },

  /**
   * Buscar comanda por número
   */
  buscarComanda: async (numero) => {
    try {
      const data = await comandas.getByNumero(numero);
      set({ comandaAtual: data });
      return { success: true, data };
    } catch (error) {
      console.error('Erro ao buscar comanda:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Comanda não encontrada',
      };
    }
  },

  /**
   * Listar comandas
   */
  listarComandas: async (params = {}) => {
    try {
      const data = await comandas.getAll(params);
      set({ comandas: data.comandas || data });
      return { success: true, data };
    } catch (error) {
      console.error('Erro ao listar comandas:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao listar comandas',
      };
    }
  },

  /**
   * Adicionar item à comanda
   */
  adicionarItem: async (comandaId, itemData) => {
    try {
      const data = await comandas.addItem(comandaId, itemData);

      // Atualiza comanda atual
      if (get().comandaAtual?.id === comandaId) {
        const comandaAtualizada = await comandas.getByNumero(get().comandaAtual.numero);
        set({ comandaAtual: comandaAtualizada });
      }

      return { success: true, data };
    } catch (error) {
      console.error('Erro ao adicionar item:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao adicionar item',
      };
    }
  },

  /**
   * Remover item da comanda
   */
  removerItem: async (comandaId, itemId) => {
    try {
      const data = await comandas.removeItem(comandaId, itemId);

      // Atualiza comanda atual
      if (get().comandaAtual?.id === comandaId) {
        const comandaAtualizada = await comandas.getByNumero(get().comandaAtual.numero);
        set({ comandaAtual: comandaAtualizada });
      }

      return { success: true, data };
    } catch (error) {
      console.error('Erro ao remover item:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao remover item',
      };
    }
  },

  /**
   * Fechar comanda
   */
  fecharComanda: async (comandaId) => {
    try {
      const data = await comandas.close(comandaId);

      // Atualiza comanda atual
      if (get().comandaAtual?.id === comandaId) {
        set({ comandaAtual: data.comanda });
      }

      return { success: true, data };
    } catch (error) {
      console.error('Erro ao fechar comanda:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao fechar comanda',
      };
    }
  },

  /**
   * Limpar comanda atual
   */
  limparComandaAtual: () => {
    set({ comandaAtual: null });
  },
}));

/**
 * STORE DO CAIXA
 */
export const useCaixaStore = create((set, get) => ({
  admin: null,
  token: null,
  isAuthenticated: false,
  comandasFechadas: [],
  comandaAtual: null,
  relatorioVendas: null,
  fechamentoCaixa: null,

  /**
   * Login de caixa/admin (usa o mesmo do garçom)
   */
  login: async (email, senha) => {
    try {
      const data = await admin.login(email, senha);

      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('admin', JSON.stringify(data.admin));

      set({
        admin: data.admin,
        token: data.token,
        isAuthenticated: true,
      });

      return { success: true, data };
    } catch (error) {
      console.error('Erro no login:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao fazer login',
      };
    }
  },

  /**
   * Logout
   */
  logout: () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');

    set({
      admin: null,
      token: null,
      isAuthenticated: false,
      comandasFechadas: [],
      comandaAtual: null,
      relatorioVendas: null,
      fechamentoCaixa: null,
    });
  },

  /**
   * Carrega dados do localStorage
   */
  loadFromStorage: () => {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('adminToken');
    const adminString = localStorage.getItem('admin');

    if (token && adminString) {
      try {
        const adminData = JSON.parse(adminString);
        set({
          admin: adminData,
          token,
          isAuthenticated: true,
        });
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      }
    }
  },

  /**
   * Listar comandas fechadas
   */
  listarComandasFechadas: async (params = {}) => {
    try {
      const data = await caixa.getComandasFechadas(params);
      set({ comandasFechadas: data.comandas || data });
      return { success: true, data };
    } catch (error) {
      console.error('Erro ao listar comandas fechadas:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao listar comandas',
      };
    }
  },

  /**
   * Buscar comanda para pagamento
   */
  buscarComandaParaPagamento: async (numero) => {
    try {
      const data = await caixa.getComandaParaPagamento(numero);
      set({ comandaAtual: data });
      return { success: true, data };
    } catch (error) {
      console.error('Erro ao buscar comanda:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Comanda não encontrada',
      };
    }
  },

  /**
   * Processar pagamento
   */
  processarPagamento: async (pagamentoData) => {
    try {
      const data = await caixa.processarPagamento(pagamentoData);

      // Atualiza lista de comandas fechadas
      await get().listarComandasFechadas();

      return { success: true, data };
    } catch (error) {
      console.error('Erro ao processar pagamento:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao processar pagamento',
      };
    }
  },

  /**
   * Gerar relatório de vendas
   */
  gerarRelatorioVendas: async (data = null) => {
    try {
      const relatorio = await caixa.relatorioVendas(data);
      set({ relatorioVendas: relatorio });
      return { success: true, data: relatorio };
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao gerar relatório',
      };
    }
  },

  /**
   * Gerar fechamento de caixa
   */
  gerarFechamento: async (data = null) => {
    try {
      const fechamento = await caixa.fechamento(data);
      set({ fechamentoCaixa: fechamento });
      return { success: true, data: fechamento };
    } catch (error) {
      console.error('Erro ao gerar fechamento:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao gerar fechamento',
      };
    }
  },

  /**
   * Limpar comanda atual
   */
  limparComandaAtual: () => {
    set({ comandaAtual: null });
  },
}));
