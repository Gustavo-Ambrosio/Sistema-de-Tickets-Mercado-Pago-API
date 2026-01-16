/**
 * Script para Limpar/Resetar o Banco de Dados
 * Execução: node scripts/limparBanco.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function limparBanco() {
  console.log('🗑️  LIMPANDO BANCO DE DADOS...\n');

  try {
    // Ordem importante por causa das foreign keys

    // 1. Limpar itens de comanda
    const comandaItems = await prisma.comandaItem.deleteMany();
    console.log(`✅ ComandaItem: ${comandaItems.count} registros removidos`);

    // 2. Limpar pagamentos de comanda
    const comandaPagamentos = await prisma.comandaPagamento.deleteMany();
    console.log(`✅ ComandaPagamento: ${comandaPagamentos.count} registros removidos`);

    // 3. Limpar comandas
    const comandas = await prisma.comanda.deleteMany();
    console.log(`✅ Comanda: ${comandas.count} registros removidos`);

    // 4. Limpar tickets
    const tickets = await prisma.ticket.deleteMany();
    console.log(`✅ Ticket: ${tickets.count} registros removidos`);

    // 5. Limpar pagamentos
    const payments = await prisma.payment.deleteMany();
    console.log(`✅ Payment: ${payments.count} registros removidos`);

    // 6. Limpar usuários
    const users = await prisma.user.deleteMany();
    console.log(`✅ User: ${users.count} registros removidos`);

    // 7. Limpar logs de auditoria
    const auditLogs = await prisma.auditLog.deleteMany();
    console.log(`✅ AuditLog: ${auditLogs.count} registros removidos`);

    // NÃO limpar: Admin, Product, Config (dados de configuração)
    console.log('\n⚠️  Mantidos: Admin, Product, Config (dados de configuração)\n');

    console.log('✨ Banco de dados limpo com sucesso!\n');

  } catch (error) {
    console.error('❌ Erro ao limpar banco:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar
limparBanco();
