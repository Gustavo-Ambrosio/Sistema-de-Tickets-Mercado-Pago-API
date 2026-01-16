# 🚀 GUIA RÁPIDO - Primeiros Passos (Arch Linux)

## ✅ O que foi desenvolvido

### Backend (100% funcional)
- ✅ **API REST completa** com Node.js + Express
- ✅ **Banco de dados PostgreSQL** estruturado (Prisma ORM)
- ✅ **Sistema de autenticação** (JWT)
- ✅ **Cadastro de usuários** com validações:
  - CPF válido
  - Idade mínima 18 anos
  - Limite de 2 ingressos por CPF
- ✅ **Geração de QR Code** único e criptografado
- ✅ **Integração Mercado Pago** (PIX + Cartão)
- ✅ **API para PDV** (validação de ingressos)
- ✅ **Sistema anti-fraude** (ingresso usado apenas 1x)
- ✅ **Logs de auditoria**

### Frontend (Base criada)
- ✅ **Next.js 14** configurado
- ✅ **TailwindCSS** com tema personalizado
- ✅ **Landing page** moderna
- ✅ **Sistema de autenticação** (Zustand store)
- ✅ **Cliente API** (Axios)
- ⚠️ **Páginas faltantes** (cadastro, login, compra) - estrutura pronta

## 🎯 Para começar AGORA (Arch Linux)

### 1. Instalar e Configurar PostgreSQL

```bash
# Instalar o PostgreSQL
sudo pacman -S postgresql

# Inicializar o cluster do banco de dados
# O diretório /var/lib/postgres/data deve estar vazio
sudo -u postgres initdb -D /var/lib/postgres/data

# Iniciar e habilitar o serviço do PostgreSQL
sudo systemctl start postgresql.service
sudo systemctl enable postgresql.service
```

### 2. Criar Banco de Dados

```bash
# Acessar o shell do PostgreSQL
sudo -u postgres psql
```

No psql (dentro do shell do passo anterior):
```sql
CREATE DATABASE carnaval_db;
CREATE USER seu_usuario WITH PASSWORD 'sua_senha';
GRANT ALL PRIVILEGES ON DATABASE carnaval_db TO seu_usuario;
\q
```

### 3. Configurar Backend

```bash
cd /home/caiods/Documents/SITEEVENTO/backend

# Instalar dependências
npm install

# Copiar arquivo de exemplo
cp .env.example .env

# EDITAR .env com suas credenciais:
nano .env
```

**Arquivo .env mínimo para funcionar:**
```env
DATABASE_URL="postgresql://seu_usuario:sua_senha@localhost:5432/carnaval_db?schema=public"
JWT_SECRET=minha_chave_super_secreta_123456789
PORT=3001
FRONTEND_URL=http://localhost:3000
```

```bash
# Gerar Prisma Client
npm run prisma:generate

# Criar tabelas no banco
npm run prisma:migrate

# Iniciar servidor
npm run dev
```

✅ Backend rodando em: `http://localhost:3001`

### 4. Configurar Frontend

```bash
cd /home/caiods/Documents/SITEEVENTO/frontend

# Instalar dependências
npm install

# Criar arquivo .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3001/api" > .env.local

# Iniciar aplicação
npm run dev
```

✅ Site rodando em: `http://localhost:3000`

## 🧪 Testar a API

### Health Check
```bash
curl http://localhost:3001/health
```

### Cadastrar usuário
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "cpf": "12345678900",
    "dataNascimento": "1995-05-15",
    "email": "joao@test.com",
    "celular": "46999999999",
    "senha": "SenhaForte123"
  }'
```

---
O restante do guia original continua válido. As seções sobre Mercado Pago, Próximas Tarefas, Ajuda Rápida e etc. não mudam.

```