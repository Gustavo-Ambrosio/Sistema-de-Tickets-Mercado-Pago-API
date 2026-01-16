/**
 * SEED DO BANCO DE DADOS
 * Popula o banco com dados iniciais para teste
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...\n');

  // ========== ADMINS ==========
  console.log('👤 Criando admins...');

  const senhaHash = await bcrypt.hash('123456', 10);

  // Admin SUPER_ADMIN
  const superAdmin = await prisma.admin.upsert({
    where: { email: 'admin@carnavrau.com.br' },
    update: {},
    create: {
      nome: 'Super Admin',
      email: 'admin@carnavrau.com.br',
      senha: senhaHash,
      role: 'SUPER_ADMIN',
      ativo: true,
    },
  });
  console.log(`   ✓ Super Admin criado: ${superAdmin.email}`);

  // Admin GARCOM
  const garcom = await prisma.admin.upsert({
    where: { email: 'garcom@carnavrau.com.br' },
    update: {},
    create: {
      nome: 'João Garçom',
      email: 'garcom@carnavrau.com.br',
      senha: senhaHash,
      role: 'GARCOM',
      ativo: true,
    },
  });
  console.log(`   ✓ Garçom criado: ${garcom.email}`);

  // Admin CAIXA
  const caixa = await prisma.admin.upsert({
    where: { email: 'caixa@carnavrau.com.br' },
    update: {},
    create: {
      nome: 'Maria Caixa',
      email: 'caixa@carnavrau.com.br',
      senha: senhaHash,
      role: 'CAIXA',
      ativo: true,
    },
  });
  console.log(`   ✓ Caixa criado: ${caixa.email}`);

  console.log('\n🍹 Criando produtos do cardápio...\n');

  // ========== BEBIDAS PAGAS ==========
  console.log('💰 Bebidas Pagas:');

  const bebidasPagas = [
    {
      nome: 'Caipirinha de Limão',
      descricao: 'Cachaça, limão, açúcar e gelo',
      categoria: 'BEBIDA_PAGA',
      preco: 15.0,
      ordem: 1,
    },
    {
      nome: 'Caipirinha de Morango',
      descricao: 'Cachaça, morango, açúcar e gelo',
      categoria: 'BEBIDA_PAGA',
      preco: 18.0,
      ordem: 2,
    },
    {
      nome: 'Vodka com Energético',
      descricao: 'Vodka Smirnoff + Red Bull',
      categoria: 'BEBIDA_PAGA',
      preco: 20.0,
      ordem: 3,
    },
    {
      nome: 'Gin Tônica',
      descricao: 'Gin Gordon + água tônica + limão',
      categoria: 'BEBIDA_PAGA',
      preco: 22.0,
      ordem: 4,
    },
    {
      nome: 'Whisky Dose',
      descricao: 'Whisky Red Label - 50ml',
      categoria: 'BEBIDA_PAGA',
      preco: 25.0,
      ordem: 5,
    },
    {
      nome: 'Tequila Dose',
      descricao: 'Tequila Jose Cuervo - 50ml',
      categoria: 'BEBIDA_PAGA',
      preco: 20.0,
      ordem: 6,
    },
  ];

  for (const produto of bebidasPagas) {
    const created = await prisma.product.upsert({
      where: { nome: produto.nome },
      update: {},
      create: produto,
    });
    console.log(`   ✓ ${created.nome} - R$ ${created.preco.toFixed(2)}`);
  }

  // ========== BEBIDAS LIVRES (OPEN BAR) ==========
  console.log('\n🍺 Bebidas Open Bar (Livres):');

  const bebidasLivres = [
    {
      nome: 'Cerveja Lata',
      descricao: 'Brahma ou Skol - 350ml',
      categoria: 'BEBIDA_LIVRE',
      preco: 0.0,
      ordem: 10,
    },
    {
      nome: 'Refrigerante Lata',
      descricao: 'Coca-Cola, Guaraná, Fanta - 350ml',
      categoria: 'BEBIDA_LIVRE',
      preco: 0.0,
      ordem: 11,
    },
    {
      nome: 'Água Mineral',
      descricao: 'Água mineral sem gás - 500ml',
      categoria: 'BEBIDA_LIVRE',
      preco: 0.0,
      ordem: 12,
    },
  ];

  for (const produto of bebidasLivres) {
    const created = await prisma.product.upsert({
      where: { nome: produto.nome },
      update: {},
      create: produto,
    });
    console.log(`   ✓ ${created.nome} - GRÁTIS (Open Bar)`);
  }

  // ========== COMIDAS ==========
  console.log('\n🍕 Comidas:');

  const comidas = [
    {
      nome: 'Porção de Batata Frita',
      descricao: 'Batata frita crocante (serve 2 pessoas)',
      categoria: 'COMIDA',
      preco: 25.0,
      ordem: 20,
    },
    {
      nome: 'Porção de Frango à Passarinho',
      descricao: 'Frango frito temperado (serve 2 pessoas)',
      categoria: 'COMIDA',
      preco: 30.0,
      ordem: 21,
    },
    {
      nome: 'Porção de Calabresa Acebolada',
      descricao: 'Calabresa com cebola (serve 2 pessoas)',
      categoria: 'COMIDA',
      preco: 28.0,
      ordem: 22,
    },
    {
      nome: 'X-Burger',
      descricao: 'Hambúrguer, queijo, alface, tomate',
      categoria: 'COMIDA',
      preco: 18.0,
      ordem: 23,
    },
    {
      nome: 'X-Bacon',
      descricao: 'Hambúrguer, queijo, bacon, alface, tomate',
      categoria: 'COMIDA',
      preco: 22.0,
      ordem: 24,
    },
    {
      nome: 'Cachorro-Quente',
      descricao: 'Salsicha, milho, ervilha, batata palha',
      categoria: 'COMIDA',
      preco: 12.0,
      ordem: 25,
    },
  ];

  for (const produto of comidas) {
    const created = await prisma.product.upsert({
      where: { nome: produto.nome },
      update: {},
      create: produto,
    });
    console.log(`   ✓ ${created.nome} - R$ ${created.preco.toFixed(2)}`);
  }

  // ========== COMBOS ==========
  console.log('\n🎁 Combos:');

  const combos = [
    {
      nome: 'Combo Casal',
      descricao: '2 Caipirinhas + 1 Porção de Batata',
      categoria: 'COMBO',
      preco: 40.0,
      ordem: 30,
    },
    {
      nome: 'Combo Galera',
      descricao: '4 Bebidas + 2 Porções à escolha',
      categoria: 'COMBO',
      preco: 80.0,
      ordem: 31,
    },
  ];

  for (const produto of combos) {
    const created = await prisma.product.upsert({
      where: { nome: produto.nome },
      update: {},
      create: produto,
    });
    console.log(`   ✓ ${created.nome} - R$ ${created.preco.toFixed(2)}`);
  }

  console.log('\n✅ Seed concluído com sucesso!\n');
  console.log('📝 Credenciais de acesso:');
  console.log('   Super Admin: admin@carnavrau.com.br / 123456');
  console.log('   Garçom:      garcom@carnavrau.com.br / 123456');
  console.log('   Caixa:       caixa@carnavrau.com.br / 123456\n');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
