'use client';

import { useState, useEffect } from 'react';
import { admin } from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function GerenciarUsuariosPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [usuarios, setUsuarios] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    role: 'GARCOM'
  });

  useEffect(() => {
    // Verifica se está autenticado
    const token = localStorage.getItem('adminToken');
    const adminData = localStorage.getItem('admin');

    if (!token || !adminData) {
      toast.error('Você precisa estar autenticado');
      router.push('/sistemas');
      return;
    }

    const adminObj = JSON.parse(adminData);
    if (!['ADMIN', 'SUPER_ADMIN'].includes(adminObj.role)) {
      toast.error('Você não tem permissão para acessar esta página');
      router.push('/sistemas');
      return;
    }

    carregarUsuarios();
  }, []);

  const carregarUsuarios = async () => {
    setLoading(true);
    try {
      const response = await admin.getAdmins();
      setUsuarios(response.admins);
    } catch (error) {
      toast.error('Erro ao carregar usuários');
      console.error(error);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editando) {
        // Atualizar
        const dataToSend = { ...formData };
        if (!dataToSend.senha) delete dataToSend.senha; // Não enviar senha se estiver vazia

        await admin.updateAdmin(editando, dataToSend);
        toast.success('Usuário atualizado com sucesso!');
      } else {
        // Criar
        await admin.createAdmin(formData);
        toast.success('Usuário criado com sucesso!');
      }

      setModalAberto(false);
      setEditando(null);
      setFormData({ nome: '', email: '', senha: '', role: 'GARCOM' });
      carregarUsuarios();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao salvar usuário');
    }
  };

  const handleEditar = (usuario) => {
    setEditando(usuario.id);
    setFormData({
      nome: usuario.nome,
      email: usuario.email,
      senha: '', // Não preenche a senha por segurança
      role: usuario.role
    });
    setModalAberto(true);
  };

  const handleToggle = async (id) => {
    try {
      await admin.toggleAdmin(id);
      toast.success('Status alterado com sucesso!');
      carregarUsuarios();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao alterar status');
    }
  };

  const getRoleLabel = (role) => {
    const labels = {
      'SUPER_ADMIN': 'Super Admin',
      'ADMIN': 'Administrador',
      'OPERADOR': 'Operador',
      'GARCOM': 'Garçom',
      'CAIXA': 'Caixa'
    };
    return labels[role] || role;
  };

  const getRoleColor = (role) => {
    const colors = {
      'SUPER_ADMIN': 'bg-red-500/20 text-red-400 border-red-500/30',
      'ADMIN': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      'OPERADOR': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'GARCOM': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'CAIXA': 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    };
    return colors[role] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Voltar ao Painel */}
            <Link
              href="/sistemas/painel"
              className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Painel</span>
            </Link>

            <div className="border-l border-white/10 pl-3 sm:pl-4">
              <h1 className="text-lg sm:text-2xl font-bold text-white">
                Usuários
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                Garçons, Caixas e Administradores
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setEditando(null);
              setFormData({ nome: '', email: '', senha: '', role: 'GARCOM' });
              setModalAberto(true);
            }}
            className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-medium transition-all active:scale-95 text-sm"
          >
            <span className="hidden sm:inline">+ Novo Usuário</span>
            <span className="sm:hidden">+ Novo</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Lista de Usuários */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-500/30 border-t-purple-500"></div>
          </div>
        ) : (
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="text-left py-4 px-6 text-sm font-semibold text-gray-300">
                      Nome
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-gray-300 hidden sm:table-cell">
                      Email
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-semibold text-gray-300">
                      Função
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-semibold text-gray-300">
                      Status
                    </th>
                    <th className="text-right py-4 px-6 text-sm font-semibold text-gray-300">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6">
                        <div>
                          <p className="text-white font-medium">{usuario.nome}</p>
                          <p className="text-xs text-gray-500 sm:hidden">{usuario.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-gray-300 hidden sm:table-cell">
                        {usuario.email}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(usuario.role)}`}>
                          {getRoleLabel(usuario.role)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          usuario.ativo
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}>
                          {usuario.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditar(usuario)}
                            className="p-2 hover:bg-white/10 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
                            title="Editar"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          <button
                            onClick={() => handleToggle(usuario.id)}
                            className={`p-2 hover:bg-white/10 rounded-lg transition-colors ${
                              usuario.ativo
                                ? 'text-yellow-400 hover:text-yellow-300'
                                : 'text-green-400 hover:text-green-300'
                            }`}
                            title={usuario.ativo ? 'Desativar' : 'Ativar'}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {usuarios.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-400">Nenhum usuário cadastrado</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de Criar/Editar */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 sm:p-8 max-w-md w-full">
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">
              {editando ? 'Editar Usuário' : 'Novo Usuário'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome Completo
                </label>
                <input
                  type="text"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: João da Silva"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@exemplo.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Senha {editando && <span className="text-gray-500">(deixe em branco para manter)</span>}
                </label>
                <input
                  type="password"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={formData.senha}
                  onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                  required={!editando}
                  placeholder={editando ? '••••••••' : 'Digite a senha'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Função
                </label>
                <select
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                >
                  <option value="GARCOM">Garçom</option>
                  <option value="CAIXA">Caixa</option>
                  <option value="OPERADOR">Operador</option>
                  <option value="ADMIN">Administrador</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white py-3 rounded-xl font-semibold transition-all active:scale-95"
                >
                  {editando ? 'Atualizar' : 'Criar'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalAberto(false);
                    setEditando(null);
                    setFormData({ nome: '', email: '', senha: '', role: 'GARCOM' });
                  }}
                  className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white py-3 rounded-xl font-semibold transition-all active:scale-95"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
