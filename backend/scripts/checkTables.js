const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const tables = await prisma.$queryRaw`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name
  `;
  console.log('=== TODAS AS TABELAS (' + tables.length + ') ===');
  tables.forEach(t => console.log('  ✓', t.table_name));
}

main().then(() => prisma.$disconnect());
