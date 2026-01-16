# 🎫 INTEGRAÇÃO DE PAGAMENTO - CARNAVRAU 2026
## Documentação para Empresa Terceirizada

---

## 📋 RESUMO EXECUTIVO

Sistema de venda de ingressos online para evento de Carnaval Open Bar em Pato Branco/PR.
- **Backend:** Node.js + Express + PostgreSQL + Prisma
- **Frontend:** Next.js 14 + React + TailwindCSS
- **Pagamento:** Mercado Pago (PIX + Cartão de Crédito/Débito)
- **Hospedagem:** VPS própria + IP público

---

## ✅ O QUE JÁ ESTÁ PRONTO

### Backend (100% implementado)
- ✅ Autenticação JWT (usuários e admins)
- ✅ CRUD completo de usuários
- ✅ Sistema de ingressos com códigos únicos e QR Code
- ✅ Controle de lotes (1º, 2º, 3º lote)
- ✅ Limitação de 2 ingressos por CPF
- ✅ Webhook do Mercado Pago para notificações
- ✅ Validação de ingressos na entrada do evento
- ✅ Sistema de comandas eletrônicas (garçom/caixa)
- ✅ Gerenciamento de produtos
- ✅ Relatórios e estatísticas

### Frontend (90% implementado)
- ✅ Landing page com informações do evento
- ✅ Cadastro e login de usuários
- ✅ Área "Meus Ingressos"
- ✅ Sistema de gerenciamento (garçom, caixa, admin)
- ✅ Validação de ingressos (PDV)
- ⚠️ **Página de compra (precisa finalizar integração PIX/Cartão)**

### Banco de Dados
- ✅ Schema Prisma completo e sincronizado
- ✅ Tabelas: users, tickets, payments, admins, comandas, products, etc.
- ✅ Relacionamentos configurados
- ✅ Indexes para performance

---

## 🎯 O QUE PRECISA SER FEITO

### 1. CONFIGURAÇÃO DO AMBIENTE DE PRODUÇÃO

#### 1.1. Servidor VPS
- [ ] Instalar Node.js LTS (v18 ou superior)
- [ ] Instalar PostgreSQL 14+
- [ ] Instalar PM2 para gerenciar processos Node
- [ ] Instalar Nginx como reverse proxy
- [ ] Configurar firewall (UFW)
- [ ] Configurar SSL/TLS com Let's Encrypt (Certbot)

#### 1.2. Domínio e DNS
- [ ] Configurar domínio principal (ex: carnavrau.com.br)
- [ ] Criar subdomínio para API (ex: api.carnavrau.com.br)
- [ ] Configurar registros DNS:
  - A record: domínio principal → IP público da VPS
  - A record: api.carnavrau.com.br → IP público da VPS
  - CNAME: www → domínio principal

#### 1.3. Banco de Dados PostgreSQL
- [ ] Criar database: `carnavrau_production`
- [ ] Criar usuário com senha forte
- [ ] Configurar permissões apropriadas
- [ ] Habilitar conexões remotas (se necessário)
- [ ] Configurar backup automático diário

#### 1.4. Variáveis de Ambiente (.env)

**Backend (.env):**
```bash
# Ambiente
NODE_ENV=production
PORT=3001

# Banco de Dados
DATABASE_URL="postgresql://usuario:senha@localhost:5432/carnavrau_production?schema=public"

# JWT
JWT_SECRET=<gerar_string_aleatoria_64_caracteres>
JWT_EXPIRES_IN=30d

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=<token_producao_mercadopago>
MERCADOPAGO_PUBLIC_KEY=<public_key_producao>

# URLs
BACKEND_URL=https://api.carnavrau.com.br
FRONTEND_URL=https://carnavrau.com.br

# Configurações de Ingresso
MAX_TICKETS_PER_CPF=2
LOTE1_PRICE=120.00
LOTE2_PRICE=140.00
LOTE3_PRICE=160.00

# Email (futuramente)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=contato@carnavrau.com.br
SMTP_PASS=<senha_app_gmail>
```

**Frontend (.env.production):**
```bash
NEXT_PUBLIC_API_URL=https://api.carnavrau.com.br/api
NEXT_PUBLIC_SITE_URL=https://carnavrau.com.br
```

---

### 2. INTEGRAÇÃO MERCADO PAGO - CHECKLIST TÉCNICO

#### 2.1. Conta Mercado Pago
- [ ] Criar conta empresarial no Mercado Pago
- [ ] Verificar identidade e documentos
- [ ] Configurar conta bancária para recebimento
- [ ] Obter credenciais de PRODUÇÃO:
  - `Access Token` (privado - backend)
  - `Public Key` (público - frontend)
- [ ] Configurar webhook URL: `https://api.carnavrau.com.br/api/payments/webhook`
- [ ] Testar webhook no painel do Mercado Pago

#### 2.2. Implementação PIX (Backend já pronto)

**✅ O que já funciona:**
- Endpoint: `POST /api/payments/create-pix`
- Gera QR Code base64 e código Pix Copia e Cola
- Retorna dados do pagamento
- Webhook processa aprovação automaticamente

**⚠️ O que precisa ser testado:**
- [ ] Gerar PIX em produção com credenciais reais
- [ ] Validar que QR Code está sendo gerado corretamente
- [ ] Testar pagamento completo (criar → pagar → webhook → aprovar)
- [ ] Verificar se ingresso muda para status PAGO após aprovação

#### 2.3. Implementação Cartão de Crédito/Débito

**❌ O que precisa ser implementado:**

**Frontend - Página de Checkout:**

```javascript
// /frontend/src/app/comprar/checkout/page.js

'use client';

import { useState } from 'react';
import { loadMercadoPago } from '@mercadopago/sdk-js';

export default function CheckoutPage() {
  const [metodoPagamento, setMetodoPagamento] = useState('pix'); // 'pix' ou 'card'

  // Carregar SDK do Mercado Pago
  useEffect(() => {
    loadMercadoPago();
    const mp = new window.MercadoPago(process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY);

    // Criar elementos do formulário de cartão
    const cardForm = mp.cardForm({
      amount: '120.00',
      iframe: true,
      form: {
        id: 'form-checkout',
        cardNumber: { id: 'form-checkout__cardNumber' },
        expirationDate: { id: 'form-checkout__expirationDate' },
        securityCode: { id: 'form-checkout__securityCode' },
        cardholderName: { id: 'form-checkout__cardholderName' },
        issuer: { id: 'form-checkout__issuer' },
        installments: { id: 'form-checkout__installments' },
        identificationType: { id: 'form-checkout__identificationType' },
        identificationNumber: { id: 'form-checkout__identificationNumber' },
        cardholderEmail: { id: 'form-checkout__cardholderEmail' }
      },
      callbacks: {
        onFormMounted: error => {
          if (error) console.warn('Form Mounted handling error: ', error);
        },
        onSubmit: event => {
          event.preventDefault();

          const { paymentMethodId, issuerId, cardholderEmail, amount, token, installments, identificationNumber, identificationType } = cardForm.getCardFormData();

          // Enviar para backend
          fetch('/api/payments/create-card', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              token,
              paymentMethodId,
              issuerId,
              installments,
              amount,
              email: cardholderEmail,
              identification: {
                type: identificationType,
                number: identificationNumber
              }
            })
          })
          .then(response => response.json())
          .then(result => {
            // Processar resultado
          });
        }
      }
    });
  }, []);

  return (
    <div>
      {/* UI do formulário */}
    </div>
  );
}
```

**Backend - Controller de Cartão:**

```javascript
// /backend/src/controllers/payment.controller.js

/**
 * Criar pagamento com Cartão
 * POST /api/payments/create-card
 */
async function createCardPayment(req, res) {
  try {
    const { paymentId, token, paymentMethodId, issuerId, installments } = req.body;
    const userId = req.user.id;

    // Busca pagamento
    const payment = await prisma.payment.findFirst({
      where: { id: paymentId, userId, status: 'PENDENTE' },
      include: { user: true, tickets: true }
    });

    if (!payment) {
      return res.status(404).json({ error: 'Pagamento não encontrado' });
    }

    // Cria pagamento no Mercado Pago
    const paymentClient = new Payment(client);
    const response = await paymentClient.create({
      body: {
        transaction_amount: Number(payment.valor),
        token,
        description: `Ingresso Carnaval Open Bar - ${payment.tickets.length}x`,
        installments: Number(installments),
        payment_method_id: paymentMethodId,
        issuer_id: issuerId,
        payer: {
          email: payment.user.email,
          identification: {
            type: 'CPF',
            number: payment.user.cpf
          }
        },
        external_reference: payment.id,
        notification_url: `${process.env.BACKEND_URL}/api/payments/webhook`
      }
    });

    // Atualiza payment
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        mercadopagoId: response.id.toString(),
        metodoPagamento: 'credito',
        status: response.status === 'approved' ? 'APROVADO' : 'PENDENTE'
      }
    });

    // Se aprovado instantaneamente
    if (response.status === 'approved') {
      await prisma.ticket.updateMany({
        where: { paymentId: payment.id },
        data: { status: 'PAGO' }
      });
    }

    return res.json({
      message: 'Pagamento processado',
      payment: {
        id: payment.id,
        status: response.status,
        statusDetail: response.status_detail
      }
    });
  } catch (error) {
    console.error('Erro ao processar cartão:', error);
    return res.status(500).json({
      error: 'Erro ao processar pagamento',
      message: error.message
    });
  }
}

module.exports = {
  createPixPayment,
  createCardPayment, // ← NOVO
  webhook,
  checkPaymentStatus
};
```

**Rota do Cartão:**

```javascript
// /backend/src/routes/payment.routes.js

router.post('/create-card', autenticarUsuario, paymentController.createCardPayment);
```

#### 2.4. Testes de Integração

**Checklist de Testes:**

- [ ] **PIX:**
  - [ ] Gerar QR Code
  - [ ] Pagar com conta teste do Mercado Pago
  - [ ] Verificar se webhook é chamado
  - [ ] Confirmar mudança de status PENDENTE → APROVADO
  - [ ] Verificar se ingresso muda para PAGO
  - [ ] Confirmar geração de QR Code do ingresso

- [ ] **Cartão de Crédito:**
  - [ ] Preencher formulário com dados de teste
  - [ ] Processar pagamento aprovado
  - [ ] Processar pagamento rejeitado (testar mensagens de erro)
  - [ ] Testar parcelamento (1x, 2x, 3x...)
  - [ ] Verificar webhook de aprovação

- [ ] **Fluxo Completo:**
  - [ ] Usuário cria conta
  - [ ] Escolhe quantidade de ingressos (1 ou 2)
  - [ ] Seleciona lote
  - [ ] Escolhe método de pagamento
  - [ ] Realiza pagamento
  - [ ] Recebe confirmação
  - [ ] Visualiza ingressos em "Meus Ingressos"
  - [ ] Download/visualização do QR Code

---

### 3. GERAÇÃO E ENVIO DE QR CODE DO INGRESSO

#### 3.1. QR Code do Ingresso (já implementado)

**✅ O que já funciona:**
- Biblioteca: `qrcode` (já instalada)
- Função utilitária: `/backend/src/utils/qrcode.js`
- Formato: Base64 data URL
- Conteúdo: JSON com id, código, userId, cpf, nome

**⚠️ O que precisa ser implementado:**

```javascript
// /backend/src/controllers/payment.controller.js

// Adicionar no webhook após aprovar pagamento:

if (newStatus === 'APROVADO') {
  // Atualiza tickets
  const tickets = await prisma.ticket.findMany({
    where: { paymentId: dbPayment.id },
    include: { user: true }
  });

  for (const ticket of tickets) {
    // Gera QR Code
    const qrcodeDataUrl = await gerarQRCode({
      id: ticket.id,
      codigo: ticket.codigo,
      userId: ticket.userId,
      cpf: ticket.user.cpf,
      nome: ticket.user.nome
    }, 'url');

    // Atualiza ticket
    await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        status: 'PAGO',
        qrcodeImage: qrcodeDataUrl,
        qrcodeData: ticket.codigo // ou hash criptografado
      }
    });
  }

  // Enviar email
  await enviarEmailIngressos(dbPayment.user, tickets);
}
```

#### 3.2. Envio de Email com Ingressos

**❌ Precisa implementar:**

**Instalar dependências:**
```bash
npm install nodemailer
```

**Configurar email:**
```javascript
// /backend/src/config/email.js

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function enviarEmailIngressos(user, tickets) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .ticket { border: 2px solid #9333ea; border-radius: 10px; padding: 20px; margin: 20px 0; }
        .qrcode { text-align: center; margin: 20px 0; }
        .qrcode img { max-width: 200px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🎉 Seus ingressos para o CARNAVRAU 2026!</h1>
        <p>Olá ${user.nome},</p>
        <p>Seu pagamento foi aprovado! Veja abaixo seus ingressos:</p>

        ${tickets.map(ticket => `
          <div class="ticket">
            <h3>Ingresso #${ticket.codigo}</h3>
            <p><strong>Lote:</strong> ${ticket.lote}º Lote</p>
            <p><strong>Valor:</strong> R$ ${ticket.valor.toFixed(2)}</p>
            <div class="qrcode">
              <img src="${ticket.qrcodeImage}" alt="QR Code" />
              <p>Código: <strong>${ticket.codigo}</strong></p>
            </div>
          </div>
        `).join('')}

        <p><strong>IMPORTANTE:</strong></p>
        <ul>
          <li>Apresente este QR Code na entrada do evento</li>
          <li>Cada ingresso só pode ser usado uma vez</li>
          <li>Traga um documento com foto</li>
        </ul>

        <p>Nos vemos no CARNAVRAU 2026! 🎊</p>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"CARNAVRAU 2026" <${process.env.SMTP_USER}>`,
    to: user.email,
    subject: '🎫 Seus ingressos para o CARNAVRAU 2026',
    html
  });
}

module.exports = { enviarEmailIngressos };
```

---

### 4. DEPLOY E CONFIGURAÇÃO NGINX

#### 4.1. Build do Frontend

```bash
cd /caminho/para/frontend
npm run build
```

#### 4.2. Configuração PM2 (Backend)

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'carnavrau-api',
    script: './src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env_production: {
      NODE_ENV: 'production',
      PORT: 3001
    }
  }]
};
```

**Iniciar:**
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

#### 4.3. Nginx Configuration

```nginx
# /etc/nginx/sites-available/carnavrau

# Backend API
server {
    listen 80;
    server_name api.carnavrau.com.br;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Frontend Next.js
server {
    listen 80;
    server_name carnavrau.com.br www.carnavrau.com.br;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Ativar e testar:**
```bash
sudo ln -s /etc/nginx/sites-available/carnavrau /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 4.4. SSL com Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d carnavrau.com.br -d www.carnavrau.com.br
sudo certbot --nginx -d api.carnavrau.com.br
```

---

### 5. SEGURANÇA

#### 5.1. Checklist de Segurança

- [ ] Firewall configurado (apenas portas 80, 443, 22)
- [ ] PostgreSQL não aceita conexões externas (bind localhost)
- [ ] Senhas fortes para banco de dados
- [ ] JWT_SECRET com 64+ caracteres aleatórios
- [ ] Rate limiting configurado
- [ ] CORS configurado corretamente
- [ ] Headers de segurança (Helmet.js)
- [ ] Logs de acesso e erros
- [ ] Backup automático do banco

#### 5.2. Rate Limiting (Backend)

```javascript
// /backend/src/middlewares/rateLimiter.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requisições por IP
  message: 'Muitas requisições. Tente novamente mais tarde.'
});

module.exports = limiter;
```

```javascript
// /backend/src/server.js
const limiter = require('./middlewares/rateLimiter');
app.use('/api/', limiter);
```

---

### 6. MONITORAMENTO E LOGS

#### 6.1. Logs do Sistema

**PM2 Logs:**
```bash
pm2 logs carnavrau-api
pm2 logs carnavrau-api --err
```

**Nginx Logs:**
```bash
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

#### 6.2. Monitoramento de Pagamentos

Criar dashboard admin para:
- [ ] Total de vendas em tempo real
- [ ] Pagamentos pendentes
- [ ] Taxa de aprovação
- [ ] Ingressos vendidos por lote
- [ ] Alertas de webhooks falhados

---

### 7. TESTES FINAIS PRÉ-LANÇAMENTO

#### 7.1. Checklist de Testes Completos

- [ ] **Cadastro e Login:**
  - [ ] Criar conta nova
  - [ ] Validação de CPF único
  - [ ] Validação de email único
  - [ ] Login funcional
  - [ ] Recuperação de senha (se implementado)

- [ ] **Compra de Ingressos:**
  - [ ] Selecionar quantidade (1 ou 2)
  - [ ] Selecionar lote
  - [ ] Ver resumo do pedido
  - [ ] Validação do limite de 2 ingressos por CPF
  - [ ] Pagamento via PIX (completo)
  - [ ] Pagamento via Cartão (completo)
  - [ ] Receber email de confirmação
  - [ ] Visualizar ingressos na área do usuário

- [ ] **Validação na Entrada:**
  - [ ] Login como operador
  - [ ] Escanear/digitar código do ingresso
  - [ ] Ver informações do comprador
  - [ ] Validar ingresso (mudar status para USADO)
  - [ ] Bloquear segunda entrada com mesmo ingresso
  - [ ] Ver estatísticas em tempo real

- [ ] **Sistema de Comandas:**
  - [ ] Garçom: criar comanda
  - [ ] Garçom: adicionar itens
  - [ ] Garçom: fechar comanda
  - [ ] Caixa: processar pagamento
  - [ ] Caixa: ver relatórios

- [ ] **Performance:**
  - [ ] Tempo de resposta < 500ms
  - [ ] Testar carga simultânea (50+ usuários)
  - [ ] Testar em diferentes dispositivos (mobile, tablet, desktop)
  - [ ] Testar em diferentes navegadores (Chrome, Firefox, Safari, Edge)

---

## 📦 ESTRUTURA DE PASTAS DO PROJETO

```
SITEEVENTO/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── email.js (criar)
│   │   ├── controllers/
│   │   │   ├── auth.controller.js ✅
│   │   │   ├── ticket.controller.js ✅
│   │   │   ├── payment.controller.js ⚠️ (adicionar cartão)
│   │   │   ├── comanda.controller.js ✅
│   │   │   └── admin.controller.js ✅
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js ✅
│   │   │   └── rateLimiter.js (criar)
│   │   ├── routes/
│   │   │   ├── auth.routes.js ✅
│   │   │   ├── ticket.routes.js ✅
│   │   │   ├── payment.routes.js ⚠️
│   │   │   └── ...
│   │   ├── utils/
│   │   │   ├── qrcode.js ✅
│   │   │   └── validators.js ✅
│   │   └── server.js ✅
│   ├── prisma/
│   │   └── schema.prisma ✅
│   ├── .env (criar em produção)
│   ├── ecosystem.config.js (criar)
│   └── package.json ✅
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.js ✅ (landing page)
│   │   │   ├── cadastro/page.js ✅
│   │   │   ├── login/page.js ✅
│   │   │   ├── comprar/
│   │   │   │   └── page.js ⚠️ (finalizar)
│   │   │   ├── meus-ingressos/page.js ✅
│   │   │   ├── validacao/page.js ✅
│   │   │   └── sistemas/... ✅
│   │   └── lib/
│   │       └── api.js ✅
│   ├── .env.production (criar)
│   └── package.json ✅
│
└── INTEGRACAO_PAGAMENTO.md (este arquivo)
```

---

## 🔑 CREDENCIAIS NECESSÁRIAS

### Para solicitar/configurar:

1. **Mercado Pago:**
   - Access Token (produção)
   - Public Key (produção)
   - Configurar webhook

2. **Email:**
   - Conta Gmail ou SMTP
   - Senha de aplicativo (se Gmail)

3. **VPS:**
   - IP público
   - Acesso root/sudo
   - Domínio configurado

4. **PostgreSQL:**
   - Host: localhost (produção)
   - Database: carnavrau_production
   - User: carnavrau_user
   - Password: (senha forte)

---

## 📞 INFORMAÇÕES DE CONTATO E SUPORTE

### Documentações Oficiais:
- **Mercado Pago:** https://www.mercadopago.com.br/developers/pt/docs
- **Next.js:** https://nextjs.org/docs
- **Prisma:** https://www.prisma.io/docs
- **PM2:** https://pm2.keymetrics.io/docs

### Endpoints Importantes (produção):
- Frontend: `https://carnavrau.com.br`
- API: `https://api.carnavrau.com.br`
- Webhook: `https://api.carnavrau.com.br/api/payments/webhook`

---

## ✨ PRÓXIMOS PASSOS APÓS DEPLOY

1. [ ] Testar todas as funcionalidades em produção
2. [ ] Monitorar logs e erros nos primeiros dias
3. [ ] Configurar alertas (email/SMS) para vendas
4. [ ] Preparar suporte para dia do evento
5. [ ] Treinar operadores de entrada
6. [ ] Fazer soft launch (venda teste para amigos)
7. [ ] Marketing e divulgação

---

## 🎉 CONSIDERAÇÕES FINAIS

O sistema está **90% pronto**. As principais tarefas restantes são:

1. ✅ Backend de pagamento PIX: **PRONTO**
2. ⚠️ Implementar pagamento com cartão: **30 min - 1h**
3. ⚠️ Configurar envio de email: **30 min**
4. ⚠️ Deploy na VPS: **2-3 horas**
5. ⚠️ Configurar SSL: **30 min**
6. ⚠️ Testes completos: **2-3 horas**

**Total estimado: 1 dia de trabalho para empresa especializada**

---

**Documento criado em:** 09/01/2026
**Sistema:** CARNAVRAU 2026 - Pato Branco/PR
**Versão:** 1.0
