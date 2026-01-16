'use client';

import { useState, useEffect } from 'react';
import { useGarcomStore } from '@/lib/store';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function AdicionarItemPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const comandaId = searchParams.get('comanda');
  const numeroComanda = searchParams.get('numero');

  const { produtos, carregarProdutos, adicionarItem } = useGarcomStore();
  const [loading, setLoading] = useState(true);
  const [adicionando, setAdicionando] = useState(false);
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [quantidade, setQuantidade] = useState(1);
  const [observacao, setObservacao] = useState('');

  useEffect(() => {
    if (!comandaId || !numeroComanda) {
      toast.error('Comanda não especificada');
      router.push('/garcom/comandas');
      return;
    }

    carregarCardapio();
  }, [comandaId, numeroComanda]);

  const carregarCardapio = async () => {
    setLoading(true);
    await carregarProdutos();
    setLoading(false);
  };

  const handleSelecionarProduto = (produto) => {
    setProdutoSelecionado(produto);
    setQuantidade(1);
    setObservacao('');
  };

  const handleAdicionarItem = async () => {
    if (!produtoSelecionado) {
      toast.error('Selecione um produto');
      return;
    }

    if (quantidade < 1) {
      toast.error('Quantidade deve ser maior que zero');
      return;
    }

    setAdicionando(true);

    const response = await adicionarItem(comandaId, {
      productId: produtoSelecionado.id,
      quantidade: parseInt(quantidade),
      observacao: observacao.trim() || null,
    });

    if (response.success) {
      toast.success(`${produtoSelecionado.nome} adicionado!`);
      setProdutoSelecionado(null);
      setQuantidade(1);
      setObservacao('');
    } else {
      toast.error(response.error || 'Erro ao adicionar item');
    }

    setAdicionando(false);
  };

  const handleAdicionarEVoltar = async () => {
    await handleAdicionarItem();
    if (!adicionando) {
      router.push(`/garcom/comanda/${numeroComanda}`);
    }
  };

  const formatarReal = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(valor);
  };

  const getCategoriaLabel = (categoria) => {
    const labels = {
      'BEBIDA_PAGA': 'Bebidas Pagas',
      'BEBIDA_LIVRE': 'Bebidas Open Bar',
      'COMIDA': 'Comidas',
      'COMBO': 'Combos',
      'SOBREMESA': 'Sobremesas',
    };
    return labels[categoria] || categoria;
  };

  const categorias = ['BEBIDA_PAGA', 'BEBIDA_LIVRE', 'COMIDA', 'COMBO', 'SOBREMESA'];

  const produtosFiltrados = produtos.filter((produto) => {
    if (!categoriaFiltro) return produto.ativo;
    return produto.ativo && produto.categoria === categoriaFiltro;
  });

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        <p className="text-gray-400 mt-4">Carregando cardápio...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href={`/garcom/comanda/${numeroComanda}`}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← Voltar para Comanda #{numeroComanda}
            </Link>
          </div>

          <h1 className="text-3xl font-bold font-display gradient-text mt-2">
            Adicionar Item
          </h1>
          <p className="text-gray-400 mt-1">
            Selecione o produto do cardápio
          </p>
        </div>
      </div>

      {/* Filtros de categoria */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setCategoriaFiltro('')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
            categoriaFiltro === ''
              ? 'bg-primary-500 text-white'
              : 'bg-white/5 text-gray-400 hover:bg-white/10'
          }`}
        >
          Todos
        </button>
        {categorias.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoriaFiltro(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              categoriaFiltro === cat
                ? 'bg-primary-500 text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {getCategoriaLabel(cat)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de Produtos */}
        <div className="lg:col-span-2">
          {produtosFiltrados.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {produtosFiltrados.map((produto) => (
                <div
                  key={produto.id}
                  onClick={() => handleSelecionarProduto(produto)}
                  className={`card p-6 cursor-pointer transition-all ${
                    produtoSelecionado?.id === produto.id
                      ? 'ring-2 ring-primary-500 scale-105'
                      : 'hover:scale-105'
                  }`}
                >
                  {produto.imagemUrl && (
                    <div className="mb-4 rounded-lg overflow-hidden h-40 bg-gray-800">
                      <img
                        src={produto.imagemUrl}
                        alt={produto.nome}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-white">{produto.nome}</h3>
                    {produto.categoria === 'BEBIDA_LIVRE' && (
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded">
                        Open Bar
                      </span>
                    )}
                  </div>

                  {produto.descricao && (
                    <p className="text-sm text-gray-400 mb-3">{produto.descricao}</p>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold gradient-text">
                      {formatarReal(produto.preco)}
                    </span>

                    {produto.estoque !== null && (
                      <span className="text-xs text-gray-500">
                        Estoque: {produto.estoque}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <p className="text-gray-400">Nenhum produto encontrado nesta categoria</p>
            </div>
          )}
        </div>

        {/* Painel de Adicionar */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            {produtoSelecionado ? (
              <>
                <h3 className="text-xl font-bold text-white mb-4">
                  {produtoSelecionado.nome}
                </h3>

                <div className="space-y-4">
                  {/* Quantidade */}
                  <div>
                    <label className="label-field">Quantidade</label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuantidade(Math.max(1, quantidade - 1))}
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={quantidade}
                        onChange={(e) => setQuantidade(parseInt(e.target.value) || 1)}
                        className="input-field text-center flex-1"
                      />
                      <button
                        onClick={() => setQuantidade(quantidade + 1)}
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Observação */}
                  <div>
                    <label className="label-field">Observação (opcional)</label>
                    <textarea
                      value={observacao}
                      onChange={(e) => setObservacao(e.target.value)}
                      placeholder="Ex: Sem gelo, bem gelado..."
                      className="input-field resize-none"
                      rows={3}
                    />
                  </div>

                  {/* Total */}
                  <div className="p-4 bg-primary-500/10 rounded-lg border border-primary-500/20">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Subtotal:</span>
                      <span className="text-2xl font-bold gradient-text">
                        {formatarReal(produtoSelecionado.preco * quantidade)}
                      </span>
                    </div>
                  </div>

                  {/* Botões */}
                  <div className="space-y-2">
                    <button
                      onClick={handleAdicionarItem}
                      disabled={adicionando}
                      className="btn-primary w-full"
                    >
                      {adicionando ? 'Adicionando...' : 'Adicionar'}
                    </button>

                    <button
                      onClick={handleAdicionarEVoltar}
                      disabled={adicionando}
                      className="w-full bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                    >
                      Adicionar e Voltar
                    </button>

                    <button
                      onClick={() => setProdutoSelecionado(null)}
                      className="w-full text-gray-400 hover:text-white text-sm transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400">Selecione um produto para adicionar</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
