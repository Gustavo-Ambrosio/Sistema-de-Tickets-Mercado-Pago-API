'use client';

import { useState, useEffect } from 'react';
import { admin } from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold font-display gradient-text">
              Gerenciar Usuários
            </h1>
            <p className="text-gray-400 mt-1">
              Garçons, Caixas e Administradores
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/sistemas"
              className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              ← Voltar
            </Link>

            <button
              onClick={() => {
                setEditando(null);
                setFormData({ nome: '', email: '', senha: '', role: 'GARCOM' });
                setModalAberto(true);
              }}
              className="btn-primary"
            >
              + Novo Usuário
            </button>
          </div>
        </div>

        {/* Lista de Usuários */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            <p className="text-gray-400 mt-4">Carregando usuários...</p>
          </div>
        ) : (
          <div className="card p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                      Nome
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                      Email
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                      Função
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-400">
                      Status
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-3 px-4 text-white font-medium">
                        {usuario.nome}
                      </td>
                      <td className="py-3 px-4 text-gray-300">
                        {usuario.email}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(usuario.role)}`}>
                          {getRoleLabel(usuario.role)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          usuario.ativo
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {usuario.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditar(usuario)}
                            className="text-blue-400 hover:text-blue-300 p-2 transition-colors"
                            title="Editar"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          <button
                            onClick={() => handleToggle(usuario.id)}
                            className={`p-2 transition-colors ${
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
                <p className="text-center text-gray-400 py-8">
                  Nenhum usuário cadastrado
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de Criar/Editar */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-white mb-6">
              {editando ? 'Editar Usuário' : 'Novo Usuário'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-field">Nome Completo</label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label-field">Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label-field">
                  Senha {editando && '(deixe em branco para manter a atual)'}
                </label>
                <input
                  type="password"
                  className="input-field"
                  value={formData.senha}
                  onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                  required={!editando}
                  placeholder={editando ? '••••••••' : ''}
                />
              </div>

              <div>
                <label className="label-field">Função</label>
                <select
                  className="input-field"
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
                <button type="submit" className="btn-primary flex-1">
                  {editando ? 'Atualizar' : 'Criar'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalAberto(false);
                    setEditando(null);
                    setFormData({ nome: '', email: '', senha: '', role: 'GARCOM' });
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors flex-1"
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
