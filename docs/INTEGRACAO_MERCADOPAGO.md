# Integração Mercado Pago - CARNAVRAU 2026

## Informações do Projeto

| Item | Valor |
|------|-------|
| **Site** | https://n8n.mhjti.com.br |
| **URL do Webhook** | https://n8n.mhjti.com.br/api/payments/webhook |
| **Banco de Dados** | PostgreSQL - 187.109.98.37:5432 (db: zyntro) |
| **Backend** | Node.js + Express.js |
| **ORM** | Prisma |
| **Servidor** | VPS Rocky Linux 9.6 |

---

## Checklist - Integração Mercado Pago

### 1. Criar Conta no Mercado Pago
- [ ] Acessar: https://www.mercadopago.com.br/developers
- [ ] Criar conta (ou usar conta existente)
- [ ] Verificar dados da conta (CPF/CNPJ, dados bancários para recebimento)

### 2. Obter Credenciais da API
- [ ] Acessar: https://www.mercadopago.com.br/developers/panel/app
- [ ] Criar uma nova aplicação (nome sugerido: "CARNAVRAU 2026")
- [ ] Copiar as credenciais:

| Credencial | Descrição |
|------------|-----------|
| **Access Token (Produção)** | Token para ambiente real |
| **Access Token (Sandbox)** | Token para testes |
| **Public Key (Produção)** | Chave pública para frontend |
| **Public Key (Sandbox)** | Chave pública para testes |

### 3. Configurar no Backend

Editar o arquivo `.env` no servidor:
```bash
ssh -p 10022 root@187.109.98.37
vi /var/www/carnavrau-2026/backend/.env
```

Adicionar as variáveis:
```env
# Mercado Pago - Produção
MERCADOPAGO_ACCESS_TOKEN=APP_USR-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
MERCADOPAGO_PUBLIC_KEY=APP_USR-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# Mercado Pago - Sandbox (para testes)
MERCADOPAGO_SANDBOX_ACCESS_TOKEN=TEST-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
MERCADOPAGO_SANDBOX_PUBLIC_KEY=TEST-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# Webhook
MERCADOPAGO_WEBHOOK_SECRET=uma_chave_secreta_qualquer
```

Após editar, reiniciar o backend:
```bash
pm2 restart backend
```

### 4. Configurar Webhook (Notificações)

No painel do Mercado Pago (https://www.mercadopago.com.br/developers/panel/app):

1. Selecionar sua aplicação
2. Ir em **Webhooks** ou **Notificações IPN**
3. Configurar:
   - **URL**: `https://n8n.mhjti.com.br/api/payments/webhook`
   - **Eventos**: Marcar `payment` (pagamentos)
4. Salvar

### 5. Instalar SDK do Mercado Pago (se necessário)

```bash
ssh -p 10022 root@187.109.98.37
cd /var/www/carnavrau-2026/backend
npm install mercadopago
pm2 restart backend
```

### 6. Arquivos do Backend para Revisar/Modificar

| Arquivo | Descrição |
|---------|-----------|
| `backend/src/routes/payment.routes.js` | Rotas de pagamento |
| `backend/src/controllers/payment.controller.js` | Lógica de criação de pagamento |
| `backend/src/services/mercadopago.service.js` | Serviço de integração com MP (criar se não existir) |

### 7. Fluxo de Pagamento PIX

```
┌─────────────────┐
│  1. Usuário     │
│  seleciona      │
│  ingresso       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  2. Frontend    │
│  envia pedido   │
│  ao Backend     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  3. Backend     │
│  cria pagamento │
│  no Mercado     │
│  Pago (PIX)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  4. MP retorna  │
│  QR Code PIX    │
│  e código       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  5. Frontend    │
│  exibe QR Code  │
│  para usuário   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  6. Usuário     │
│  paga via PIX   │
│  no app banco   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  7. MP envia    │
│  webhook para   │
│  o backend      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  8. Backend     │
│  atualiza       │
│  ingresso =     │
│  PAGO           │
└─────────────────┘
```

### 8. Testar em Sandbox (Ambiente de Teste)

1. **Usar credenciais de teste** (começam com TEST-)
2. **Criar usuários de teste** no painel do MP:
   - https://www.mercadopago.com.br/developers/panel/test-users
3. **Simular pagamentos** usando os usuários de teste
4. **Verificar** se os webhooks estão chegando (ver logs do backend)

```bash
# Ver logs do backend em tempo real
ssh -p 10022 root@187.109.98.37
pm2 logs backend
```

### 9. Ir para Produção

- [ ] Trocar credenciais de sandbox para produção no `.env`
- [ ] Atualizar URL do webhook no painel MP (se necessário)
- [ ] Reiniciar backend: `pm2 restart backend`
- [ ] Fazer um pagamento real de teste (valor baixo)
- [ ] Verificar se o ingresso foi liberado após confirmação

---

## Acesso ao Servidor

```bash
# Conectar via SSH
ssh -p 10022 root@187.109.98.37
# Senha: caLer0lRQQY3hr7

# Diretório do projeto
cd /var/www/carnavrau-2026

# Ver status dos serviços
pm2 status

# Ver logs
pm2 logs backend
pm2 logs frontend

# Reiniciar serviços
pm2 restart backend
pm2 restart frontend
```

---

## Contatos e Links Úteis

- **Documentação Mercado Pago**: https://www.mercadopago.com.br/developers/pt/docs
- **SDK Node.js**: https://github.com/mercadopago/sdk-nodejs
- **Painel de Desenvolvedores**: https://www.mercadopago.com.br/developers/panel
- **Testar Webhooks**: https://www.mercadopago.com.br/developers/panel/webhooks

---

## Exemplo de Código - Criar Pagamento PIX

```javascript
// backend/src/services/mercadopago.service.js
const { MercadoPagoConfig, Payment } = require('mercadopago');

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN
});

async function criarPagamentoPix(dados) {
  const payment = new Payment(client);

  const body = {
    transaction_amount: dados.valor,
    description: dados.descricao,
    payment_method_id: 'pix',
    payer: {
      email: dados.email,
      first_name: dados.nome,
      identification: {
        type: 'CPF',
        number: dados.cpf
      }
    }
  };

  const resultado = await payment.create({ body });

  return {
    id: resultado.id,
    status: resultado.status,
    qr_code: resultado.point_of_interaction.transaction_data.qr_code,
    qr_code_base64: resultado.point_of_interaction.transaction_data.qr_code_base64,
    ticket_url: resultado.point_of_interaction.transaction_data.ticket_url
  };
}

module.exports = { criarPagamentoPix };
```

---

*Documento gerado em: 20/01/2026*
*Projeto: CARNAVRAU 2026 - Sistema de Ingressos*
