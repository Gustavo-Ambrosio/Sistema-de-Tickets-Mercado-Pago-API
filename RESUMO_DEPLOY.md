# RESUMO RÁPIDO - Deploy VPS

## Pré-requisitos
- Ubuntu 20.04+ ou Debian 11+
- PostgreSQL já instalado
- Acesso root/sudo

## Comandos em Sequência

### 1. Instalar Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 2. Configurar PostgreSQL
```sql
-- Executar como postgres: sudo -u postgres psql
CREATE DATABASE carnavrau;
CREATE USER carnavrau_user WITH ENCRYPTED PASSWORD 'SENHA_FORTE_AQUI';
GRANT ALL PRIVILEGES ON DATABASE carnavrau TO carnavrau_user;
\c carnavrau
GRANT ALL ON SCHEMA public TO carnavrau_user;
\q
```

### 3. Clonar/Copiar projeto
```bash
cd /var/www
git clone [URL_DO_REPO] carnavrau
# OU copiar via SCP
```

### 4. Backend
```bash
cd /var/www/carnavrau/backend
npm install
cp .env.example .env
nano .env  # Editar com dados reais
npx prisma generate
npx prisma migrate deploy
```

### 5. Frontend
```bash
cd /var/www/carnavrau/frontend
npm install
echo 'NEXT_PUBLIC_API_URL=https://api.seudominio.com.br/api' > .env.local
npm run build
```

### 6. Iniciar com PM2
```bash
cd /var/www/carnavrau
pm2 start backend/src/server.js --name backend
pm2 start npm --name frontend -- start --prefix frontend
pm2 save && pm2 startup
```

### 7. Nginx + SSL
```bash
sudo apt install -y nginx certbot python3-certbot-nginx
# Configurar sites e gerar SSL
```

## Variáveis de Ambiente Obrigatórias

**Backend (.env):**
```
PORT=3001
NODE_ENV=production
DATABASE_URL="postgresql://carnavrau_user:SENHA@localhost:5432/carnavrau"
JWT_SECRET="[64 caracteres aleatórios]"
FRONTEND_URL="https://seudominio.com.br"
```

**Frontend (.env.local):**
```
NEXT_PUBLIC_API_URL=https://api.seudominio.com.br/api
```

## Verificação
```bash
pm2 status        # Ver se está rodando
pm2 logs          # Ver logs
curl localhost:3001/health   # Testar backend
curl localhost:3000          # Testar frontend
```
