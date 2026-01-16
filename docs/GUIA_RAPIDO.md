# 🚀 GUIA RÁPIDO - Primeiros Passos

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

## 🎯 Para começar AGORA

### 1. Instalar PostgreSQL

```bash
# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib

# Fedora/RHEL
sudo dnf install postgresql postgresql-server

# macOS
brew install postgresql
```

### 2. Criar Banco de Dados

```bash
sudo -u postgres psql
```

No psql:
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

## 🔑 Obter Credenciais do Mercado Pago

1. Acesse: https://www.mercadopago.com.br/developers
2. Crie uma aplicação
3. Copie:
   - `ACCESS_TOKEN`
   - `PUBLIC_KEY`
4. Adicione no `.env` do backend:

```env
MERCADOPAGO_ACCESS_TOKEN=seu_token_aqui
MERCADOPAGO_PUBLIC_KEY=sua_chave_aqui
```

## 📝 Próximas Tarefas (em ordem de prioridade)

### URGENTE (Evento em menos de 30 dias)

1. **Criar páginas faltantes do frontend**:
   - `/cadastro` - Formulário de cadastro
   - `/login` - Formulário de login
   - `/comprar` - Escolha de ingressos e pagamento
   - `/meus-ingressos` - Lista de ingressos do usuário
   - `/ingresso/[id]` - Detalhes + QR Code

2. **Configurar Mercado Pago** (produção)
   - Obter credenciais reais
   - Configurar webhook público (ngrok ou servidor)
   - Testar pagamento PIX

3. **Deploy**:
   - Backend: Railway, Render ou VPS
   - Frontend: Vercel (gratuito)
   - Banco: Supabase ou servidor próprio

### IMPORTANTE (Antes do evento)

4. **Criar primeiro admin** no banco:
   ```sql
   INSERT INTO admins (id, nome, email, senha, role, ativo)
   VALUES (
     gen_random_uuid(),
     'Admin',
     'admin@evento.com',
     '$2a$10$hash_da_senha', -- Use bcrypt para gerar
     'SUPER_ADMIN',
     true
   );
   ```

5. **Desenvolver App PDV** (ou PWA):
   - Scanner de QR Code (biblioteca: `html5-qrcode`)
   - Interface simples para portaria
   - Chamar `POST /api/pdv/validate-ticket`

6. **Envio de email** com QR Code:
   - Configurar NodeMailer no backend
   - Template HTML do email
   - Enviar automaticamente após pagamento

### OPCIONAL (Melhorias)

7. Painel administrativo web
8. Relatórios de vendas
9. Sistema de cupons
10. Verificação de celular (SMS)

## 🆘 Ajuda Rápida

### Ver estrutura do banco
```bash
cd backend
npm run prisma:studio
# Abre interface visual em http://localhost:5555
```

### Limpar banco e recriar
```bash
cd backend
npm run prisma:migrate reset
npm run prisma:migrate
```

### Ver logs do backend
```bash
cd backend
npm run dev
# Logs aparecem no terminal
```

## 📂 Arquivos Importantes

| Arquivo | O que faz |
|---------|-----------|
| `backend/src/server.js` | Servidor principal |
| `backend/prisma/schema.prisma` | Estrutura do banco |
| `backend/src/controllers/pdv.controller.js` | **Validação de ingressos (PDV)** |
| `frontend/src/app/page.js` | Landing page |
| `frontend/src/lib/api.js` | Cliente da API |

## 💡 Dicas

- Use **Prisma Studio** para visualizar dados: `npm run prisma:studio`
- Teste a API com **Postman** ou **Insomnia**
- Para deploy rápido do frontend: **Vercel** (conecta com GitHub)
- Para deploy do backend: **Railway** ou **Render** (gratuito com limites)

## ⚡ Atalhos

```bash
# Rodar tudo de uma vez (em terminais separados)

# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev

# Terminal 3 - Prisma Studio (opcional)
cd backend && npm run prisma:studio
```

---

**Dúvidas?** Leia o `README.md` principal ou a documentação em `backend/README.md`

**Bom desenvolvimento! 🚀**
