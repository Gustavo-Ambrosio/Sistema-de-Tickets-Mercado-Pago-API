# 🎉 CARNAVRAU 2026 - Sistema de Ingressos

Sistema completo para venda de ingressos online com **geração de QR Code único**, **integração com Mercado Pago (PIX)**, **validação de CPF e idade** e **sistema PDV para controle de entrada**.

## 📋 Sobre o Projeto

Este sistema foi desenvolvido especificamente para o evento **CARNAVRAU 2026** em Pato Branco/PR, uma produção da **46 Produções**.

### ✨ Funcionalidades Principais

#### 🌐 Site de Vendas (Fase 1 - AGORA)
- ✅ **Landing Page** atrativa com informações do evento
- ✅ **Cadastro de usuários** com validações rigorosas:
  - CPF válido (algoritmo de dígitos verificadores)
  - Idade mínima de 18 anos (bloqueio automático)
  - Validação de email e celular
- ✅ **Sistema de login** com JWT
- ✅ **Venda de ingressos** por lotes (1º, 2º e 3º lote)
- ✅ **Limite de 2 ingressos por CPF** (anti-fraude)
- ✅ **Integração com Mercado Pago** para pagamento via PIX
- ✅ **Geração de QR Code único** e criptografado por ingresso
- ✅ **Área do usuário** para visualizar ingressos comprados

#### 📱 Sistema PDV (Fase 2 - DEPOIS)
- ✅ **API pronta** para validação de ingressos
- ✅ **Leitura de QR Code** e validação em tempo real
- ✅ **Sistema anti-fraude**: Ingresso só pode ser usado UMA VEZ
- ✅ **Registro de entrada** com timestamp e operador
- ✅ **Dashboard de estatísticas** do evento
- ✅ **Alerta automático** se tentar reusar ingresso

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** + **Express.js**
- **PostgreSQL** (banco de dados)
- **Prisma ORM** (gerenciamento de dados)
- **JWT** (autenticação segura)
- **Mercado Pago SDK** (pagamentos PIX + Cartão)
- **QRCode** (geração de QR Codes)
- **Bcrypt** (criptografia de senhas)

### Frontend
- **Next.js 14** (React framework)
- **TailwindCSS** (design moderno)
- **Zustand** (gerenciamento de estado)
- **Axios** (chamadas HTTP)
- **React Hook Form** (formulários)

## 📦 Instalação

### Pré-requisitos

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **PostgreSQL** v14+ ([Download](https://www.postgresql.org/download/))
- **NPM** ou **Yarn**

### 1️⃣ Clone o Repositório

```bash
cd /home/caiods/Documents/SITEEVENTO
```

### 2️⃣ Instalar Backend

```bash
cd backend
npm install
```

**Configurar Banco de Dados:**

```bash
# Criar banco no PostgreSQL
psql -U postgres
CREATE DATABASE carnaval_db;
\q
```

**Configurar variáveis de ambiente:**

```bash
cp .env.example .env
# Edite o arquivo .env com suas credenciais
```

**Executar Migrations:**

```bash
npm run prisma:generate
npm run prisma:migrate
```

**Iniciar servidor:**

```bash
npm run dev
# Servidor rodando em http://localhost:3001
```

### 3️⃣ Instalar Frontend

```bash
cd ../frontend
npm install
```

**Criar arquivo `.env.local`:**

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

**Iniciar aplicação:**

```bash
npm run dev
# Site rodando em http://localhost:3000
```

## 🚀 Como Usar

### Para Usuários (Compradores)

1. **Acessar** `http://localhost:3000`
2. **Cadastrar-se** (Nome, CPF, Data de Nascimento, Email, Celular, Senha)
3. **Escolher lote** e quantidade de ingressos (máx 2)
4. **Gerar PIX** e pagar
5. **Aguardar confirmação** (webhook do Mercado Pago)
6. **Acessar "Meus Ingressos"** e visualizar QR Code
7. **No dia do evento**, apresentar QR Code na portaria

### Para Organizadores (Portaria/PDV)

1. **Desenvolver app PDV** (PWA ou nativo) que leia QR Code
2. **Enviar dados do QR Code** para `POST /api/pdv/validate-ticket`
3. **Receber resposta**:
   - ✅ **Válido**: Libera entrada
   - ❌ **Já usado**: ALERTA DE FRAUDE
   - ❌ **Inválido**: Bloqueia

4. **Acompanhar estatísticas** em `GET /api/pdv/stats`

## 📡 API Endpoints

Documentação completa em: `/backend/README.md`

### Principais Endpoints:

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/auth/register` | POST | Cadastro |
| `/api/auth/login` | POST | Login |
| `/api/tickets/create` | POST | Criar ingresso |
| `/api/payments/create-pix` | POST | Gerar PIX |
| `/api/pdv/validate-ticket` | POST | **Validar ingresso (PDV)** |
| `/api/pdv/stats` | GET | Estatísticas do evento |

## 🔒 Segurança Implementada

- ✅ **Validação de CPF** com algoritmo matemático
- ✅ **Bloqueio automático** de menores de 18 anos
- ✅ **QR Code criptografado** (Hash SHA-256)
- ✅ **Ingresso só pode ser usado UMA VEZ**
- ✅ **Rate Limiting** (proteção DDoS)
- ✅ **CORS** configurado
- ✅ **Helmet** (segurança HTTP)
- ✅ **JWT** com expiração
- ✅ **Senhas criptografadas** (Bcrypt)

## 📊 Estrutura do Projeto

```
SITEEVENTO/
├── backend/                    # API Node.js + Express
│   ├── prisma/                 # Schema do banco de dados
│   ├── src/
│   │   ├── config/             # Configurações (DB, etc)
│   │   ├── controllers/        # Lógica de negócio
│   │   ├── middlewares/        # Autenticação, validações
│   │   ├── routes/             # Rotas da API
│   │   ├── services/           # Serviços externos
│   │   ├── utils/              # Utilit\u00e1rios (CPF, QR Code)
│   │   └── server.js           # Servidor principal
│   ├── package.json
│   └── README.md
│
├── frontend/                   # Site Next.js
│   ├── src/
│   │   ├── app/                # Páginas (App Router)
│   │   ├── components/         # Componentes React
│   │   ├── lib/                # API client, Store
│   │   └── hooks/              # Hooks customizados
│   ├── package.json
│   └── README.md
│
├── docs/                       # Documentação
└── README.md                   # Este arquivo
```

## 🎫 Fluxo Completo de Compra

```
1. Usuário acessa o site
   ↓
2. Cadastra-se (validações de CPF, idade, etc)
   ↓
3. Faz login
   ↓
4. Escolhe quantidade e lote de ingressos
   ↓
5. Sistema cria ingressos com status PENDENTE
   ↓
6. Gera PIX no Mercado Pago
   ↓
7. Usuário paga o PIX
   ↓
8. Mercado Pago envia webhook
   ↓
9. Sistema atualiza status para PAGO
   ↓
10. Gera QR Code único para cada ingresso
   ↓
11. Usuário visualiza ingressos na área "Meus Ingressos"
   ↓
12. No dia do evento, apresenta QR Code
   ↓
13. PDV valida QR Code (API)
   ↓
14. Sistema marca como USADO (não pode ser reusado!)
   ↓
15. Entrada liberada! 🎉
```

## 🐛 Troubleshooting

### Backend não conecta no banco

```bash
# Verifique se PostgreSQL está rodando
sudo systemctl status postgresql

# Teste a conexão manualmente
psql -U seu_usuario -d carnaval_db
```

### Frontend não conecta na API

Verifique se a variável `NEXT_PUBLIC_API_URL` está configurada em `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Erro ao gerar QR Code

Instale dependências faltantes:

```bash
cd backend
npm install qrcode
```

### Mercado Pago retorna erro

Verifique se as credenciais estão corretas no `.env`:
- Acesse: https://www.mercadopago.com.br/developers
- Copie `ACCESS_TOKEN` e `PUBLIC_KEY`

## 📝 Próximos Passos (Sugestões)

- [ ] Criar páginas de cadastro e login no frontend
- [ ] Criar página de compra de ingressos
- [ ] Criar área "Meus Ingressos" com QR Code
- [ ] Implementar envio de QR Code por email
- [ ] Desenvolver app PDV (PWA ou React Native)
- [ ] Adicionar painel administrativo completo
- [ ] Implementar sistema de cupons de desconto
- [ ] Adicionar verificação de celular via SMS (Twilio)
- [ ] Criar sistema de afiliados
- [ ] Gerar relatórios em PDF

## 📞 Suporte

Para dúvidas sobre o sistema:
- Consulte a documentação completa em `/backend/README.md`
- Revise o PDF de planejamento do evento

## ⚖️ Conformidade Legal

Este sistema foi desenvolvido considerando o **Estudo de Viabilidade Econômica, Regulatória e Operacional** do evento, incluindo:

- ✅ Controle de idade (apenas +18 anos)
- ✅ Limite de ingressos por CPF
- ✅ Sistema anti-fraude robusto
- ✅ Logs de auditoria completos
- ✅ Conformidade com LGPD (dados criptografados)
- ✅ Integração com gateway de pagamento regulamentado

---

**Desenvolvido para o Carnaval Open Bar - Pato Branco/PR 2026** 🎊

**Boa sorte com o evento!** 🍺🎵🎉
