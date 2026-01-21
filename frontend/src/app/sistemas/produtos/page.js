'use client';

import { useState, useEffect } from 'react';
import { products } from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const CATEGORIAS = [
  { value: 'BEBIDA_PAGA', label: 'Bebida Paga' },
  { value: 'BEBIDA_LIVRE', label: 'Bebida Livre (Open Bar)' },
  { value: 'COMIDA', label: 'Comida' },
  { value: 'COMBO', label: 'Combo' },
];

export default function GerenciarProdutosPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [produtos, setProdutos] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    categoria: 'BEBIDA_PAGA',
    preco: '',
    estoque: '',
    descricao: ''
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
      router.push('/sistemas/painel');
      return;
    }

    carregarProdutos();
  }, [router]);

  const carregarProdutos = async () => {
    setLoading(true);
    try {
      const response = await products.getAll();
      setProdutos(response.products || []);
    } catch (error) {
      toast.error('Erro ao carregar produtos');
      console.error(error);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const dataToSend = {
        nome: formData.nome,
        categoria: formData.categoria,
        preco: parseFloat(formData.preco),
        descricao: formData.descricao || null,
        estoque: formData.estoque ? parseInt(formData.estoque) : null
      };

      if (editando) {
        await products.update(editando, dataToSend);
        toast.success('Produto atualizado com sucesso!');
      } else {
        await products.create(dataToSend);
        toast.success('Produto criado com sucesso!');
      }

      setModalAberto(false);
      setEditando(null);
      setFormData({ nome: '', categoria: 'BEBIDA_PAGA', preco: '', estoque: '', descricao: '' });
      carregarProdutos();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao salvar produto');
    }
  };

  const handleEditar = (produto) => {
    setEditando(produto.id);
    setFormData({
      nome: produto.nome,
      categoria: produto.categoria,
      preco: produto.preco.toString(),
      estoque: produto.estoque?.toString() || '',
      descricao: produto.descricao || ''
    });
    setModalAberto(true);
  };

  const handleDesativar = async (id) => {
    if (!confirm('Tem certeza que deseja desativar este produto?')) return;

    try {
      await products.deactivate(id);
      toast.success('Produto desativado com sucesso!');
      carregarProdutos();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao desativar produto');
    }
  };

  const getCategoriaLabel = (categoria) => {
    return CATEGORIAS.find(c => c.value === categoria)?.label || categoria;
  };

  const getCategoriaColor = (categoria) => {
    const colors = {
      'BEBIDA_PAGA': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      'BEBIDA_LIVRE': 'bg-green-500/10 text-green-400 border-green-500/30',
      'COMIDA': 'bg-orange-500/10 text-orange-400 border-orange-500/30',
      'COMBO': 'bg-blue-500/10 text-blue-400 border-blue-500/30'
    };
    return colors[categoria] || 'bg-gray-500/10 text-gray-400 border-gray-500/30';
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
                Produtos
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                Cardápio e itens para venda
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setEditando(null);
              setFormData({ nome: '', categoria: 'BEBIDA_PAGA', preco: '', estoque: '', descricao: '' });
              setModalAberto(true);
            }}
            className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-medium transition-all active:scale-95 text-sm"
          >
            <span className="hidden sm:inline">+ Novo Produto</span>
            <span className="sm:hidden">+ Novo</span>
          </button>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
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
                    <th className="text-left py-4 px-6 text-sm font-semibold text-gray-300">
                      Categoria
                    </th>
                    <th className="text-right py-4 px-6 text-sm font-semibold text-gray-300">
                      Preço
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-semibold text-gray-300">
                      Estoque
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
                  {produtos.map((produto) => (
                    <tr key={produto.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6">
                        <div>
                          <p className="text-white font-medium">{produto.nome}</p>
                          {produto.descricao && (
                            <p className="text-xs text-gray-500 mt-0.5">{produto.descricao}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getCategoriaColor(produto.categoria)}`}>
                          {getCategoriaLabel(produto.categoria)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className="text-white font-semibold">
                          {produto.preco === 0 ? 'GRÁTIS' : `R$ ${produto.preco.toFixed(2)}`}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-gray-400 text-sm">
                          {produto.estoque !== null ? produto.estoque : '∞'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          produto.ativo
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}>
                          {produto.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditar(produto)}
                            className="p-2 hover:bg-white/10 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
                            title="Editar"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          {produto.ativo && (
                            <button
                              onClick={() => handleDesativar(produto.id)}
                              className="p-2 hover:bg-white/10 rounded-lg text-red-400 hover:text-red-300 transition-colors"
                              title="Desativar"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {produtos.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-400">Nenhum produto cadastrado</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de Criar/Editar */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-white mb-6">
              {editando ? 'Editar Produto' : 'Novo Produto'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome do Produto
                </label>
                <input
                  type="text"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="Ex: Caipirinha de Limão"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descrição (Opcional)
                </label>
                <input
                  type="text"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  placeholder="Ex: Cachaça, limão, açúcar e gelo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Categoria
                </label>
                <select
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                  required
                >
                  {CATEGORIAS.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Preço (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    value={formData.preco}
                    onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Estoque
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    value={formData.estoque}
                    onChange={(e) => setFormData({ ...formData, estoque: e.target.value })}
                    placeholder="Ilimitado"
                  />
                </div>
              </div>

              <div className="text-xs text-gray-500 bg-white/5 border border-white/10 rounded-lg p-3">
                💡 Deixe o estoque em branco para produtos ilimitados (ex: bebidas open bar)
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
                    setFormData({ nome: '', categoria: 'BEBIDA_PAGA', preco: '', estoque: '', descricao: '' });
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
