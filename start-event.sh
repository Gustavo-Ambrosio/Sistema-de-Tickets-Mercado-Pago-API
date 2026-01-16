#!/bin/bash

# Script para iniciar o sistema no dia do evento
# CARNAVRAU 2026 - Sistema de Comandas e Caixa

echo "=========================================="
echo "  CARNAVRAU 2026 - Iniciando Sistemas"
echo "=========================================="
echo ""

# Pega o IP local
IP=$(hostname -I | awk '{print $1}')

echo "📡 IP Local detectado: $IP"
echo ""
echo "URLs de Acesso:"
echo "  Portal:  http://$IP:3000/sistemas"
echo "  Garçom:  http://$IP:3000/garcom/login"
echo "  Caixa:   http://$IP:3000/caixa/login"
echo ""
echo "=========================================="
echo ""

# Verifica se PostgreSQL está rodando
echo "🔍 Verificando PostgreSQL..."
if ! pg_isready -q; then
  echo "⚠️  PostgreSQL não está rodando!"
  echo "   Iniciando PostgreSQL..."
  sudo systemctl start postgresql
  sleep 2
fi

echo "✅ PostgreSQL OK"
echo ""

# Inicia Backend
echo "🚀 Iniciando Backend..."
cd backend
gnome-terminal --tab --title="Backend (API)" -- bash -c "npm run dev; exec bash" &
sleep 3

# Inicia Frontend
echo "🚀 Iniciando Frontend..."
cd ../frontend
gnome-terminal --tab --title="Frontend (Next.js)" -- bash -c "npm run dev:local; exec bash" &
sleep 5

echo ""
echo "=========================================="
echo "✅ SISTEMAS INICIADOS COM SUCESSO!"
echo "=========================================="
echo ""
echo "📱 Configure os tablets/celulares:"
echo "   1. Conecte no WiFi: [NOME_DO_WIFI]"
echo "   2. Acesse: http://$IP:3000/sistemas"
echo ""
echo "⚠️  NÃO FECHE OS TERMINAIS!"
echo ""
echo "Pressione Ctrl+C para encerrar este script"
echo "(Os servidores continuarão rodando)"
echo ""

# Mantém o script rodando
while true; do
  sleep 60
done
