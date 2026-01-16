# ✅ CHECKLIST PARA PRODUÇÃO - CARNAVRAU 2026

## 🎯 O QUE FALTA PARA DEIXAR ONLINE

---

## 1. 🔐 SEGURANÇA (CRÍTICO)

### Backend:
- [ ] **Variáveis de ambiente (.env)** - NUNCA comitar no GitHub
  - JWT_SECRET com 64+ caracteres aleatórios
  - DATABASE_URL com senha forte
  - MERCADOPAGO_ACCESS_TOKEN

- [ ] **Rate Limiting** - Prevenir ataques
  - Instalar: `npm install express-rate-limit`
  - Limitar requisições por IP

- [ ] **Helmet.js** - Headers de segurança
  - Instalar: `npm install helmet`
  - Protege contra XSS, clickjacking, etc

- [ ] **CORS configurado** corretamente
  - Apenas domínios autorizados

- [ ] **Validação de inputs** - Sanitização
  - Prevenir SQL Injection (Prisma já ajuda)
  - Validar todos os dados de entrada

- [ ] **HTTPS obrigatório** em produção
  - SSL/TLS (Let's Encrypt)

- [ ] **Logs de segurança**
  - Registrar tentativas de login falhadas
  - Alertas de atividades suspeitas

### Frontend:
- [ ] **Sanitização de HTML** - Prevenir XSS
- [ ] **Tokens expiram** após inatividade
- [ ] **Logout automático** após X minutos
- [ ] **HTTPS obrigatório**

---

## 2. 🗄️ BANCO DE DADOS

- [ ] **Backup automático diário**
  - Script cron para backup
  - Armazenar em local seguro (fora da VPS)

- [ ] **Senha forte** do PostgreSQL
- [ ] **Conexões limitadas** - max_connections
- [ ] **Índices otimizados** (já tem no schema)
- [ ] **Pool de conexões** configurado
- [ ] **PostgreSQL não exposto** publicamente

---

## 3. 🚀 DEPLOY E INFRAESTRUTURA

### VPS:
- [ ] **Firewall (UFW)**
  - Apenas portas 80, 443, 22 abertas
  - Bloquear acesso direto PostgreSQL (porta 5432)

- [ ] **SSH seguro**
  - Chave SSH ao invés de senha
  - Desabilitar login root direto
  - Mudar porta padrão 22 (opcional)

- [ ] **PM2 configurado**
  - Restart automático se cair
  - Modo cluster (múltiplos processos)
  - Logs organizados

- [ ] **Nginx configurado**
  - Reverse proxy
  - Compressão gzip
  - Cache de assets estáticos
  - Rate limiting

- [ ] **SSL/TLS (Let's Encrypt)**
  - Certificado instalado
  - Renovação automática
  - HTTPS obrigatório (redirect)

- [ ] **Swap configurado** (caso RAM baixa)

### Domínio:
- [ ] DNS configurado corretamente
  - A record: domínio → IP VPS
  - A record: api.dominio → IP VPS
- [ ] Propagação completa (24-48h)

---

## 4. 📊 MONITORAMENTO E LOGS

- [ ] **Logs estruturados**
  - Winston ou similar
  - Separar por nível (error, warn, info)

- [ ] **Monitoramento de uptime**
  - PM2 Plus (grátis até certo ponto)
  - UptimeRobot ou similar

- [ ] **Alertas configurados**
  - Email/SMS se sistema cair
  - Alertas de erro 500

- [ ] **Métricas de performance**
  - Tempo de resposta
  - Taxa de erro
  - Uso de CPU/RAM

- [ ] **Analytics** (opcional)
  - Google Analytics
  - Hotjar ou similar

---

## 5. 💳 MERCADO PAGO (ESSENCIAL)

- [ ] **Conta empresarial criada**
- [ ] **Documentos verificados**
- [ ] **Credenciais de PRODUÇÃO** obtidas
  - Access Token
  - Public Key

- [ ] **Webhook configurado**
  - URL: `https://api.seudominio.com.br/api/payments/webhook`
  - Testado e funcionando

- [ ] **Conta bancária** para recebimento
- [ ] **Testado com pagamento real** (R$ 1,00)

---

## 6. 📧 EMAIL (IMPORTANTE)

- [ ] **SMTP configurado**
  - Gmail, SendGrid, ou outro
  - Senha de aplicativo (não usar senha normal)

- [ ] **Template de email** pronto
  - QR Code do ingresso
  - Código de 6 dígitos
  - Instruções de uso

- [ ] **Envio automático** após pagamento
- [ ] **Email de confirmação** de cadastro (opcional)
- [ ] **Email de recuperação** de senha (futuro)

---

## 7. 🧪 TESTES

### Testes Funcionais:
- [ ] Fluxo completo de compra (PIX)
- [ ] Fluxo completo de compra (Cartão)
- [ ] Webhook Mercado Pago funcionando
- [ ] Validação de ingresso na entrada
- [ ] Sistema de comandas completo
- [ ] Múltiplos usuários simultâneos

### Testes de Segurança:
- [ ] Testar SQL Injection
- [ ] Testar XSS
- [ ] Testar CSRF
- [ ] Testar rate limiting
- [ ] Testar acesso não autorizado

### Testes de Performance:
- [ ] Simular 50+ usuários simultâneos
- [ ] Tempo de resposta < 500ms
- [ ] Testar em mobile/tablet/desktop
- [ ] Testar em diferentes navegadores

---

## 8. 📱 UX E USABILIDADE

- [ ] **Responsivo** em todos dispositivos
- [ ] **Loading states** em todas ações
- [ ] **Mensagens de erro** claras
- [ ] **Validação de formulários** client-side
- [ ] **Acessibilidade básica** (alt em imagens, labels, etc)

---

## 9. 📄 COMPLIANCE E LEGAL

- [ ] **Termos de Uso**
- [ ] **Política de Privacidade** (LGPD)
- [ ] **Política de Cancelamento/Reembolso**
- [ ] **CNPJ** cadastrado no Mercado Pago
- [ ] **Nota fiscal** (se aplicável)

---

## 10. 🔄 PROCESSOS E DOCUMENTAÇÃO

- [ ] **Documentação de API** atualizada
- [ ] **Manual de uso** para operadores
- [ ] **Treinamento da equipe**
  - Garçons
  - Caixas
  - Portaria (validação)

- [ ] **Plano de contingência**
  - O que fazer se sistema cair
  - Backup manual de vendas

- [ ] **Suporte no dia do evento**
  - Pessoa técnica disponível
  - Contato direto

---

## 📦 GITHUB - COMO SUBIR (SEGURO)

### SIM! Use GitHub:
✅ Controle de versão
✅ Equipe acessa facilmente
✅ Backup do código
✅ Histórico de mudanças

### ⚠️ NUNCA COMITAR:
- ❌ Arquivos `.env` (backend e frontend)
- ❌ Credenciais (senhas, tokens, chaves)
- ❌ `node_modules/`
- ❌ `.next/` (build do Next.js)
- ❌ Dados do banco de dados

### ✅ USAR `.gitignore`:
```
# Dependências
node_modules/
.pnp
.pnp.js

# Builds
.next/
out/
build/
dist/

# Ambiente
.env
.env.local
.env.production
.env*.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Sistema
.DS_Store
*.pem

# Outros
.idea/
.vscode/
*.swp
*.swo
*~
```

---

## 🎯 PRIORIDADES

### 🔴 CRÍTICO (Fazer ANTES de lançar):
1. Segurança básica (HTTPS, Helmet, Rate Limiting)
2. Mercado Pago produção configurado
3. Webhook funcionando
4. Backup do banco
5. Firewall VPS
6. Testes de fluxo completo

### 🟡 IMPORTANTE (Fazer logo após lançar):
1. Monitoramento e alertas
2. Email automático
3. Logs estruturados
4. Testes de carga
5. Política de privacidade

### 🟢 DESEJÁVEL (Pode fazer depois):
1. Analytics
2. Melhoria de performance
3. Features extras
4. Otimizações

---

## 📊 ESTIMATIVA DE TEMPO

**Para deixar 100% pronto para produção:**
- Segurança: 2-3 horas
- Deploy VPS: 2-3 horas
- Mercado Pago: 1 hora
- Email: 1 hora
- Testes: 2-3 horas
- Ajustes finais: 1-2 horas

**TOTAL: 1-2 dias de trabalho**

---

## 🚦 CHECKLIST PRÉ-LANÇAMENTO

No dia antes do evento:
- [ ] Backup completo do banco
- [ ] Teste completo de ponta a ponta
- [ ] Verificar se webhook está respondendo
- [ ] Verificar se emails estão enviando
- [ ] Teste de validação de ingressos
- [ ] Equipe treinada e pronta
- [ ] Número de suporte técnico disponível

No dia do evento:
- [ ] Monitorar sistema constantemente
- [ ] Estar disponível para suporte
- [ ] Ter backup manual preparado

---

Criado em: 09/01/2026
Sistema: CARNAVRAU 2026
