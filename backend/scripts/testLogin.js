const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log('=== USUARIOS NO BANCO ===');
  users.forEach(u => console.log('- Email:', u.email, '| Ativo:', u.ativo));

  const email = 'kaiozoombi906@gmail.com';
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const senhaCorreta = await bcrypt.compare('Senha123!', user.senha);
    console.log('\n=== TESTE DE SENHA ===');
    console.log('Usuario encontrado:', user.email);
    console.log('Senha Senha123! correta?', senhaCorreta);
    console.log('Usuario ativo?', user.ativo);

    if (!senhaCorreta) {
      const novoHash = await bcrypt.hash('Senha123!', 10);
      await prisma.user.update({
        where: { email },
        data: { senha: novoHash }
      });
      console.log('\n>>> Senha foi resetada para Senha123!');
    }
  } else {
    console.log('\nUsuario nao encontrado com email:', email);
  }
}

main().then(() => prisma.$disconnect());
