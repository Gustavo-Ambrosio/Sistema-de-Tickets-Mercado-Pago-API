# 🎉 Backend - Sistema de Ingressos Carnaval Open Bar

API REST desenvolvida com Node.js + Express + PostgreSQL para gerenciamento completo de vendas de ingressos do evento Carnaval Open Bar em Pato Branco/PR.

## 🚀 Tecnologias

- **Node.js** v18+
- **Express.js** - Framework web
- **Prisma ORM** - Gerenciamento de banco de dados
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **Mercado Pago API** - Pagamentos (PIX + Cartão)
- **QRCode** - Geração de QR Codes únicos
- **Bcrypt** - Criptografia de senhas

## 📋 Pré-requisitos

Antes de começar, você precisa ter instalado:

- **Node.js** (v18 ou superior) - [Download](https://nodejs.org/)
- **PostgreSQL** (v14 ou superior) - [Download](https://www.postgresql.org/download/)
- **NPM** ou **Yarn** (gerenciador de pacotes)

## ⚙️ Instalação

### 1. Instalar dependências

```bash
cd backend
npm install
```

### 2. Configurar banco de dados PostgreSQL

Crie um banco de dados no PostgreSQL:

```sql
CREATE DATABASE carnaval_db;
```

### 3. Configurar variáveis de ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` e configure suas credenciais:

```env
# Banco de Dados
DATABASE_URL="postgresql://seu_usuario:sua_senha@localhost:5432/carnaval_db?schema=public"

# JWT
JWT_SECRET=sua_chave_secreta_super_forte_aqui_12345678

# Mercado Pago (obtenha em https://www.mercadopago.com.br/developers)
MERCADOPAGO_ACCESS_TOKEN=seu_access_token
MERCADOPAGO_PUBLIC_KEY=sua_public_key

# Email (opcional - para envio de ingressos)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=seu_email@gmail.com
EMAIL_PASS=sua_senha_de_app

# URL do Frontend
FRONTEND_URL=http://localhost:3000
```

### 4. Executar migrations do Prisma

```bash
# Gera o Prisma Client
npm run prisma:generate

# Cria as tabelas no banco de dados
npm run prisma:migrate

# (Opcional) Abrir Prisma Studio para visualizar dados
npm run prisma:studio
```

### 5. Iniciar servidor de desenvolvimento

```bash
npm run dev
```

O servidor estará rodando em: `http://localhost:3001`

## 📡 Endpoints da API

### Autenticação (`/api/auth`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| POST | `/api/auth/register` | Cadastro de usuário | Não |
| POST | `/api/auth/login` | Login | Não |
| GET | `/api/auth/me` | Dados do usuário logado | Sim |

### Ingressos (`/api/tickets`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| POST | `/api/tickets/create` | Criar pedido de ingresso | Sim |
| GET | `/api/tickets/my-tickets` | Listar meus ingressos | Sim |
| GET | `/api/tickets/:id` | Detalhes de um ingresso | Sim |

### Pagamentos (`/api/payments`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| POST | `/api/payments/create-pix` | Gerar PIX para pagamento | Sim |
| GET | `/api/payments/:id/status` | Verificar status do pagamento | Sim |
| POST | `/api/payments/webhook` | Webhook Mercado Pago | Não |

### PDV - Validação de Ingressos (`/api/pdv`)

**🔒 IMPORTANTE: Em produção, ative autenticação admin nestas rotas!**

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| POST | `/api/pdv/validate-ticket` | Validar ingresso pelo QR Code | Admin* |
| GET | `/api/pdv/check-ticket/:codigo` | Consultar ingresso | Admin* |
| GET | `/api/pdv/validated-tickets` | Ingressos já validados | Admin* |
| GET | `/api/pdv/stats` | Estatísticas do evento | Admin* |

\* *Atualmente desabilitado para facilitar desenvolvimento. Ativar em produção!*

### Admin (`/api/admin`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| GET | `/api/admin/dashboard` | Dashboard com estatísticas | Admin* |
| GET | `/api/admin/users` | Listar todos os usuários | Admin* |
| GET | `/api/admin/tickets` | Listar todos os ingressos | Admin* |

## 🔒 Segurança Implementada

✅ **Validação de CPF** - Algoritmo de dígitos verificadores
✅ **Bloqueio de menores de 18 anos** - Validação de data de nascimento
✅ **Limite de ingressos por CPF** - Máximo 2 ingressos
✅ **QR Code criptografado** - Hash SHA-256 único por ingresso
✅ **Anti-fraude** - Ingresso só pode ser usado uma vez
✅ **Rate Limiting** - Proteção contra DDoS
✅ **Helmet.js** - Headers de segurança HTTP
✅ **CORS** - Controle de origem
✅ **Senhas criptografadas** - Bcrypt com salt
✅ **JWT** - Autenticação stateless

## 🎫 Fluxo de Compra de Ingresso

1. **Usuário se cadastra** → `POST /api/auth/register`
2. **Cria pedido de ingresso** → `POST /api/tickets/create`
3. **Gera PIX para pagamento** → `POST /api/payments/create-pix`
4. **Usuário paga o PIX**
5. **Mercado Pago notifica via webhook** → `POST /api/payments/webhook`
6. **Sistema atualiza status para PAGO** e gera QR Code
7. **Usuário acessa ingresso** → `GET /api/tickets/:id`
8. **No dia do evento, QR Code é validado** → `POST /api/pdv/validate-ticket`

## 🛡️ Sistema PDV (Futuro)

O sistema PDV (Comanda Eletrônica) irá:

1. **Ler QR Code** do ingresso via câmera
2. **Enviar para API** → `POST /api/pdv/validate-ticket`
3. **Receber resposta**:
   - ✅ **Válido** → Libera entrada + marca como USADO
   - ❌ **Já usado** → ALERTA DE FRAUDE
   - ❌ **Inválido** → Bloqueia entrada

## 📊 Banco de Dados (Prisma Schema)

Principais tabelas:

- **users** - Usuários/Compradores
- **tickets** - Ingressos
- **payments** - Pagamentos
- **admins** - Administradores
- **audit_logs** - Logs de auditoria
- **configs** - Configurações do sistema

## 🧪 Testando a API

### Cadastro de usuário

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "cpf": "123.456.789-00",
    "dataNascimento": "1995-05-15",
    "email": "joao@example.com",
    "celular": "(46) 99999-9999",
    "senha": "SenhaForte123"
  }'
```

### Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "senha": "SenhaForte123"
  }'
```

### Criar ingresso (com token)

```bash
curl -X POST http://localhost:3001/api/tickets/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{
    "quantidade": 2,
    "lote": 1
  }'
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento (com auto-reload)
npm run dev

# Produção
npm start

# Gerar Prisma Client
npm run prisma:generate

# Criar migration
npm run prisma:migrate

# Visualizar banco (Prisma Studio)
npm run prisma:studio
```

## 📝 Próximos Passos

- [ ] Implementar envio de email com QR Code
- [ ] Criar sistema de admin completo
- [ ] Adicionar verificação de celular via SMS
- [ ] Implementar sistema de cupons de desconto
- [ ] Criar relatórios de vendas em PDF
- [ ] Adicionar programa de afiliados

## 🐛 Troubleshooting

### Erro ao conectar no PostgreSQL

Verifique se o PostgreSQL está rodando:
```bash
sudo systemctl status postgresql
```

Teste a conexão:
```bash
psql -U seu_usuario -d carnaval_db
```

### Erro no Prisma

Apague o Prisma Client e regenere:
```bash
rm -rf node_modules/.prisma
npm run prisma:generate
```

### Porta 3001 já em uso

Mate o processo:
```bash
kill -9 $(lsof -t -i:3001)
```

Ou mude a porta no `.env`:
```env
PORT=3002
```

## 📞 Suporte

Em caso de dúvidas, consulte a documentação ou entre em contato com a equipe de desenvolvimento.

---

**Desenvolvido para o Carnaval Open Bar - Pato Branco/PR 2026** 🎊
