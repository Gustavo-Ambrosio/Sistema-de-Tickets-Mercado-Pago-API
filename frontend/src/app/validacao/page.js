'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function ValidacaoIngressosPage() {
  const router = useRouter();
  const inputRef = useRef(null);

  const [admin, setAdmin] = useState(null);
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [ultimaValidacao, setUltimaValidacao] = useState(null);
  const [estatisticas, setEstatisticas] = useState(null);
  const [feedbackVisual, setFeedbackVisual] = useState(null); // 'success', 'error'

  useEffect(() => {
    // Verifica autenticação
    const token = localStorage.getItem('adminToken');
    const adminData = localStorage.getItem('admin');

    if (!token || !adminData) {
      toast.error('Você precisa estar autenticado');
      router.push('/sistemas');
      return;
    }

    const adminObj = JSON.parse(adminData);
    setAdmin(adminObj);

    // Carrega estatísticas
    carregarEstatisticas();

    // Auto-foca no input
    if (inputRef.current) {
      inputRef.current.focus();
    }

    // Atualiza estatísticas a cada 30 segundos
    const interval = setInterval(() => {
      carregarEstatisticas();
    }, 30000);

    return () => clearInterval(interval);
  }, [router]);

  const carregarEstatisticas = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_URL}/tickets/validacao/estatisticas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEstatisticas(response.data.estatisticas);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const handleValidar = async (e) => {
    e.preventDefault();

    if (!codigo.trim()) {
      toast.error('Digite o código do ingresso');
      return;
    }

    setLoading(true);
    setFeedbackVisual(null);
    setUltimaValidacao(null);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.post(
        `${API_URL}/tickets/validacao/validar`,
        { codigo: codigo.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Sucesso!
      setFeedbackVisual('success');
      setUltimaValidacao(response.data.ticket);
      toast.success(`✓ Ingresso validado! Bem-vindo(a) ${response.data.ticket.usuario.nome}!`);

      // Recarrega estatísticas
      carregarEstatisticas();

      // Limpa input e refoca após 2 segundos
      setCodigo('');
      setTimeout(() => {
        setFeedbackVisual(null);
        setUltimaValidacao(null);
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 3000);
    } catch (error) {
      // Erro
      setFeedbackVisual('error');

      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Erro ao validar ingresso';
      toast.error(errorMessage);

      // Se retornou informações do ticket no erro (ex: já validado)
      if (error.response?.data?.ticket) {
        setUltimaValidacao(error.response.data.ticket);
      }

      // Limpa após 3 segundos
      setTimeout(() => {
        setFeedbackVisual(null);
        setUltimaValidacao(null);
        setCodigo('');
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    toast.success('Logout realizado');
    router.push('/sistemas');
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
                Validação
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
                Controle de entrada
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all active:scale-95 text-sm"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Estatísticas */}
        {estatisticas && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="text-gray-400 text-sm mb-2">Total Pagos</div>
              <div className="text-3xl font-bold text-white">{estatisticas.totalPagos}</div>
            </div>

            <div className="bg-white/5 border border-green-500/20 rounded-2xl p-6">
              <div className="text-gray-400 text-sm mb-2">Já Entraram</div>
              <div className="text-3xl font-bold text-green-400">{estatisticas.totalValidados}</div>
            </div>

            <div className="bg-white/5 border border-yellow-500/20 rounded-2xl p-6">
              <div className="text-gray-400 text-sm mb-2">Aguardando</div>
              <div className="text-3xl font-bold text-yellow-400">{estatisticas.totalAguardando}</div>
            </div>

            <div className="bg-white/5 border border-blue-500/20 rounded-2xl p-6">
              <div className="text-gray-400 text-sm mb-2">% Entrada</div>
              <div className="text-3xl font-bold text-blue-400">{estatisticas.percentualEntrada}%</div>
            </div>
          </div>
        )}

        {/* Formulário de Validação */}
        <div className={`bg-white/5 border-2 rounded-3xl p-8 transition-all duration-300 ${
          feedbackVisual === 'success' ? 'border-green-500 bg-green-500/10' :
          feedbackVisual === 'error' ? 'border-red-500 bg-red-500/10' :
          'border-white/10'
        }`}>
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">
              Digite o Código do Ingresso
            </h2>
            <p className="text-gray-400 text-sm">
              Código de 6 dígitos impresso no ingresso
            </p>
          </div>

          <form onSubmit={handleValidar} className="space-y-6">
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                maxLength={6}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                className="w-full bg-white/10 border-2 border-white/20 rounded-2xl px-8 py-8 text-center text-4xl font-mono font-bold text-white placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-purple-500 focus:border-purple-500 transition-all tracking-widest"
                placeholder="000000"
                disabled={loading}
                autoComplete="off"
                autoFocus
              />
              {codigo && (
                <button
                  type="button"
                  onClick={() => {
                    setCodigo('');
                    if (inputRef.current) inputRef.current.focus();
                  }}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !codigo}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 disabled:from-purple-600/50 disabled:to-purple-500/50 text-white text-xl font-bold py-6 rounded-2xl shadow-lg shadow-purple-500/25 transition-all active:scale-95 disabled:active:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-white/30 border-t-white"></div>
                  Validando...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Validar Ingresso
                </>
              )}
            </button>
          </form>
        </div>

        {/* Resultado da Validação */}
        {ultimaValidacao && (
          <div className={`rounded-3xl p-8 border-2 ${
            feedbackVisual === 'success'
              ? 'bg-green-500/10 border-green-500'
              : 'bg-red-500/10 border-red-500'
          }`}>
            <div className="flex items-center gap-4 mb-6">
              {feedbackVisual === 'success' ? (
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              ) : (
                <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              )}

              <div className="flex-1">
                <h3 className={`text-2xl font-bold mb-1 ${
                  feedbackVisual === 'success' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {feedbackVisual === 'success' ? 'Ingresso Validado!' : 'Erro na Validação'}
                </h3>
                {ultimaValidacao.codigo && (
                  <p className="text-gray-300 font-mono text-lg">#{ultimaValidacao.codigo}</p>
                )}
              </div>
            </div>

            {ultimaValidacao.usuario && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Nome</span>
                  <span className="text-white font-semibold text-lg">{ultimaValidacao.usuario.nome || ultimaValidacao.usuario}</span>
                </div>
                {ultimaValidacao.lote && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Lote</span>
                    <span className="text-white font-semibold">{ultimaValidacao.lote}º Lote</span>
                  </div>
                )}
                {ultimaValidacao.validadoEm && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Validado em</span>
                    <span className="text-white font-semibold">
                      {new Date(ultimaValidacao.validadoEm).toLocaleString('pt-BR')}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
