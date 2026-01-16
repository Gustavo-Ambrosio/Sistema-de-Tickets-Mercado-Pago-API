# GUIA DE DEPLOY - CARNAVRAU 2026

## Requisitos da VPS

### Software Necessário
| Software | Versão Mínima | Comando de Verificação |
|----------|---------------|------------------------|
| Node.js | 18.x ou superior | `node --version` |
| npm | 9.x ou superior | `npm --version` |
| PostgreSQL | 14.x ou superior | `psql --version` |
| Git | 2.x | `git --version` |
| PM2 (opcional) | Latest | `pm2 --version` |
| Nginx (opcional) | Latest | `nginx -v` |

### Instalação no Ubuntu/Debian
```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar instalação
node --version
npm --version

# Instalar PM2 (gerenciador de processos)
sudo npm install -g pm2

# Instalar Nginx (proxy reverso)
sudo apt install -y nginx
```

---

## 1. Configuração do PostgreSQL

### Criar banco e usuário
```bash
# Acessar PostgreSQL como superusuário
sudo -u postgres psql

# Dentro do psql, executar:
CREATE DATABASE carnavrau;
CREATE USER carnavrau_user WITH ENCRYPTED PASSWORD 'SUA_SENHA_SEGURA_AQUI';
GRANT ALL PRIVILEGES ON DATABASE carnavrau TO carnavrau_user;
\c carnavrau
GRANT ALL ON SCHEMA public TO carnavrau_user;
\q
```

### String de conexão
```
DATABASE_URL="postgresql://carnavrau_user:SUA_SENHA_SEGURA_AQUI@localhost:5432/carnavrau"
```

---

## 2. Clonar o Projeto

```bash
# Clonar do GitHub (após subir)
cd /var/www
git clone https://github.com/SEU_USUARIO/carnavrau.git
cd carnavrau

# OU copiar via SCP
scp -r ./SITEEVENTO usuario@IP_VPS:/var/www/carnavrau
```

---

## 3. Configurar Backend

### 3.1. Instalar dependências
```bash
cd /var/www/carnavrau/backend
npm install
```

### 3.2. Criar arquivo .env
```bash
nano .env
```

Conteúdo do `.env`:
```env
# Servidor
PORT=3001
NODE_ENV=production

# Banco de Dados
DATABASE_URL="postgresql://carnavrau_user:SUA_SENHA@localhost:5432/carnavrau"

# JWT (gere uma chave segura)
JWT_SECRET="GERAR_CHAVE_SEGURA_COM_64_CARACTERES_ALEATORIOS"
JWT_EXPIRES_IN="7d"

# Mercado Pago (preencher depois)
MERCADOPAGO_ACCESS_TOKEN=""
MERCADOPAGO_PUBLIC_KEY=""

# Frontend URL (para CORS)
FRONTEND_URL="https://seudominio.com.br"
```

### 3.3. Gerar JWT_SECRET seguro
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3.4. Executar migrations do Prisma
```bash
# Gerar cliente Prisma
npx prisma generate

# Aplicar migrations no banco
npx prisma migrate deploy

# (Opcional) Ver dados no banco
npx prisma studio
```

### 3.5. Criar admin inicial
```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('SenhaAdmin123!', 10);
  await prisma.admin.create({
    data: {
      nome: 'Administrador',
      email: 'admin@carnavrau.com.br',
      senha: hash,
      role: 'SUPER_ADMIN'
    }
  });
  console.log('Admin criado com sucesso!');
}
main().then(() => prisma.\$disconnect());
"
```

### 3.6. Testar backend
```bash
# Teste rápido
node src/server.js

# Se funcionar, Ctrl+C para parar
```

---

## 4. Configurar Frontend

### 4.1. Instalar dependências
```bash
cd /var/www/carnavrau/frontend
npm install
```

### 4.2. Criar arquivo .env.local
```bash
nano .env.local
```

Conteúdo:
```env
NEXT_PUBLIC_API_URL=https://api.seudominio.com.br/api
```

### 4.3. Build de produção
```bash
npm run build
```

---

## 5. Configurar PM2 (Gerenciador de Processos)

### 5.1. Criar arquivo ecosystem
```bash
nano /var/www/carnavrau/ecosystem.config.js
```

Conteúdo:
```javascript
module.exports = {
  apps: [
    {
      name: 'carnavrau-backend',
      cwd: '/var/www/carnavrau/backend',
      script: 'src/server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    },
    {
      name: 'carnavrau-frontend',
      cwd: '/var/www/carnavrau/frontend',
      script: 'npm',
      args: 'start',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    }
  ]
};
```

### 5.2. Iniciar com PM2
```bash
cd /var/www/carnavrau
pm2 start ecosystem.config.js

# Salvar configuração para reinício automático
pm2 save
pm2 startup
```

### 5.3. Comandos úteis PM2
```bash
pm2 status              # Ver status dos processos
pm2 logs                # Ver logs em tempo real
pm2 restart all         # Reiniciar tudo
pm2 stop all            # Parar tudo
pm2 delete all          # Remover processos
```

---

## 6. Configurar Nginx (Proxy Reverso + SSL)

### 6.1. Instalar Certbot (SSL gratuito)
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### 6.2. Criar configuração do site
```bash
sudo nano /etc/nginx/sites-available/carnavrau
```

Conteúdo:
```nginx
# Frontend (site principal)
server {
    listen 80;
    server_name seudominio.com.br www.seudominio.com.br;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Backend (API)
server {
    listen 80;
    server_name api.seudominio.com.br;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 6.3. Ativar site
```bash
sudo ln -s /etc/nginx/sites-available/carnavrau /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6.4. Gerar certificado SSL
```bash
sudo certbot --nginx -d seudominio.com.br -d www.seudominio.com.br -d api.seudominio.com.br
```

---

## 7. Firewall

```bash
# Permitir HTTP, HTTPS e SSH
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

---

## 8. Checklist Final

- [ ] PostgreSQL instalado e configurado
- [ ] Banco de dados criado
- [ ] Node.js 18+ instalado
- [ ] Backend: dependências instaladas
- [ ] Backend: arquivo .env configurado
- [ ] Backend: migrations executadas
- [ ] Backend: admin inicial criado
- [ ] Frontend: dependências instaladas
- [ ] Frontend: arquivo .env.local configurado
- [ ] Frontend: build de produção executado
- [ ] PM2 configurado e rodando
- [ ] Nginx configurado
- [ ] SSL/HTTPS ativado
- [ ] Firewall configurado
- [ ] Testar login no site
- [ ] Testar compra de ingresso

---

## Comandos de Manutenção

```bash
# Ver logs do backend
pm2 logs carnavrau-backend

# Ver logs do frontend
pm2 logs carnavrau-frontend

# Reiniciar após atualização
cd /var/www/carnavrau
git pull
cd backend && npm install && npx prisma migrate deploy
cd ../frontend && npm install && npm run build
pm2 restart all

# Limpar banco (CUIDADO - apaga todos os dados)
cd /var/www/carnavrau/backend
node scripts/limparBanco.js

# Backup do banco
pg_dump -U carnavrau_user carnavrau > backup_$(date +%Y%m%d).sql
```

---

## Portas Utilizadas

| Serviço | Porta | Acesso |
|---------|-------|--------|
| Frontend (Next.js) | 3000 | Via Nginx |
| Backend (Express) | 3001 | Via Nginx |
| PostgreSQL | 5432 | Apenas local |
| Nginx HTTP | 80 | Público |
| Nginx HTTPS | 443 | Público |

---

## Contato para Dúvidas

Se houver problemas durante o deploy, verificar:
1. Logs do PM2: `pm2 logs`
2. Logs do Nginx: `sudo tail -f /var/log/nginx/error.log`
3. Status do PostgreSQL: `sudo systemctl status postgresql`
