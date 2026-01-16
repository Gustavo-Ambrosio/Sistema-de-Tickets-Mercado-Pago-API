# 🐙 GUIA: SUBIR PROJETO NO GITHUB

## ✅ SIM! Use GitHub

**Benefícios:**
- ✅ Equipe acessa o código facilmente
- ✅ Controle de versão (histórico)
- ✅ Backup seguro do código
- ✅ Colaboração facilitada
- ✅ CI/CD no futuro (automação)

---

## 🔐 PASSO A PASSO SEGURO

### 1. Criar `.gitignore` (ANTES de qualquer commit!)

Já está criado no projeto, mas verifique:

```bash
# No diretório raiz do projeto
cat .gitignore
```

Se não existir, crie:

```bash
# Backend
cd /home/caiods/Documents/SITEEVENTO/backend
cat > .gitignore << 'EOF'
# Dependências
node_modules/

# Ambiente (NUNCA COMITAR)
.env
.env.local
.env.production
.env.development

# Logs
logs/
*.log
npm-debug.log*

# Sistema
.DS_Store

# PM2
ecosystem.config.js
EOF

# Frontend
cd /home/caiods/Documents/SITEEVENTO/frontend
cat > .gitignore << 'EOF'
# Dependências
node_modules/

# Next.js
.next/
out/

# Ambiente (NUNCA COMITAR)
.env
.env.local
.env.production
.env*.local

# Logs
*.log

# Sistema
.DS_Store
EOF
```

### 2. Criar arquivo `.env.example` (Template)

**Backend:** `/backend/.env.example`
```bash
cd backend
cat > .env.example << 'EOF'
# Ambiente
NODE_ENV=production
PORT=3001

# Banco de Dados
DATABASE_URL="postgresql://usuario:senha@localhost:5432/database?schema=public"

# JWT
JWT_SECRET=seu_jwt_secret_aqui_64_caracteres_aleatorios
JWT_EXPIRES_IN=30d

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=seu_access_token_aqui
MERCADOPAGO_PUBLIC_KEY=sua_public_key_aqui

# URLs
BACKEND_URL=https://api.seudominio.com.br
FRONTEND_URL=https://seudominio.com.br

# Configurações
MAX_TICKETS_PER_CPF=2
LOTE1_PRICE=120.00
LOTE2_PRICE=140.00
LOTE3_PRICE=160.00

# Email (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu_email@gmail.com
SMTP_PASS=sua_senha_de_app
EOF
```

**Frontend:** `/frontend/.env.example`
```bash
cd frontend
cat > .env.example << 'EOF'
# API
NEXT_PUBLIC_API_URL=https://api.seudominio.com.br/api

# Mercado Pago
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=sua_public_key_aqui

# Site
NEXT_PUBLIC_SITE_URL=https://seudominio.com.br
EOF
```

### 3. Inicializar Git (se ainda não fez)

```bash
cd /home/caiods/Documents/SITEEVENTO

# Inicializar
git init

# Verificar status
git status
```

### 4. Adicionar arquivos (exceto .env!)

```bash
# Adicionar tudo (menos o que está no .gitignore)
git add .

# Verificar o que vai ser commitado
git status

# IMPORTANTE: Verificar se .env NÃO aparece na lista!
# Se aparecer, pare e remova:
git rm --cached backend/.env
git rm --cached frontend/.env.local
```

### 5. Fazer primeiro commit

```bash
git commit -m "Initial commit - Sistema CARNAVRAU 2026

- Sistema completo de venda de ingressos
- Sistema de comandas eletrônicas
- Validação de entrada com QR Code
- Integração Mercado Pago (PIX + Cartão)
- Frontend Next.js 14
- Backend Node.js + PostgreSQL + Prisma
- Documentação completa"
```

### 6. Criar repositório no GitHub

1. Acesse: https://github.com
2. Clique em "New repository"
3. Nome: `carnavrau-2026` (ou outro)
4. **IMPORTANTE:** Marque como **PRIVATE** (segurança!)
5. Não adicione README, .gitignore ou licença (já temos)
6. Clique em "Create repository"

### 7. Conectar ao GitHub

```bash
# Copie a URL do repositório (vai aparecer na tela)
# Exemplo: https://github.com/seu-usuario/carnavrau-2026.git

# Adicionar remote
git remote add origin https://github.com/seu-usuario/carnavrau-2026.git

# Verificar
git remote -v

# Enviar código
git branch -M main
git push -u origin main
```

### 8. Adicionar colaboradores (sua equipe)

1. No GitHub, vá em: **Settings → Collaborators**
2. Clique em "Add people"
3. Digite o username ou email da pessoa
4. Envie convite

---

## 🔒 SEGURANÇA: O QUE NUNCA COMITAR

### ❌ NUNCA comite:
- `.env` (qualquer variação)
- Senhas
- Tokens de API
- Chaves privadas
- `node_modules/`
- Arquivos de build (`.next/`, `dist/`)
- Logs

### ✅ SEMPRE comite:
- `.env.example` (template sem valores reais)
- Código-fonte
- Documentação
- Schema do banco (Prisma)
- `.gitignore`

---

## 👥 COMO SUA EQUIPE USA

### Primeira vez (clonar):
```bash
# Clonar repositório
git clone https://github.com/seu-usuario/carnavrau-2026.git
cd carnavrau-2026

# Backend
cd backend
npm install
cp .env.example .env
# Editar .env com valores reais
npm run dev

# Frontend
cd ../frontend
npm install
cp .env.example .env.local
# Editar .env.local com valores reais
npm run dev
```

### Atualizações (pegar mudanças):
```bash
# Pegar últimas mudanças
git pull origin main

# Instalar novas dependências (se houver)
cd backend && npm install
cd ../frontend && npm install
```

### Enviar mudanças:
```bash
# Ver o que mudou
git status

# Adicionar arquivos
git add .

# Comitar
git commit -m "Descrição da mudança"

# Enviar
git push origin main
```

---

## 🚨 SE VOCÊ COMITOU .ENV POR ENGANO

**ATENÇÃO:** Se comitou `.env` com credenciais reais, elas estão expostas!

### Solução:
1. **Remover do histórico:**
```bash
git rm --cached backend/.env
git commit -m "Remove .env do repositório"
git push origin main
```

2. **TROCAR TODAS AS CREDENCIAIS:**
   - Nova senha do banco
   - Novo JWT_SECRET
   - Novas chaves do Mercado Pago (gerar novas)

3. **Verificar histórico:**
```bash
# O arquivo ainda está no histórico!
# Para limpar completamente, use:
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch backend/.env" \
  --prune-empty --tag-name-filter cat -- --all

git push origin --force --all
```

---

## 📋 CHECKLIST PRÉ-PUSH

Antes de fazer `git push`, sempre verificar:

- [ ] `.env` não está sendo commitado
- [ ] `node_modules/` não está sendo commitado
- [ ] Não há senhas ou tokens no código
- [ ] `.gitignore` está correto
- [ ] Código está funcionando localmente
- [ ] Commit tem mensagem descritiva

---

## 💡 DICAS

### Branches (Organização):
```bash
# Branch para produção (estável)
git checkout -b production

# Branch para desenvolvimento
git checkout -b development

# Branch para features
git checkout -b feature/nova-funcionalidade
```

### README.md (Criar):
```markdown
# CARNAVRAU 2026 🎉

Sistema completo de venda de ingressos e gerenciamento de evento.

## Tecnologias
- Backend: Node.js + Express + PostgreSQL + Prisma
- Frontend: Next.js 14 + React + TailwindCSS
- Pagamento: Mercado Pago (PIX + Cartão)

## Setup
Ver documentação em `/SETUP_PAGAMENTO.md`

## Deploy
Ver checklist em `/CHECKLIST_PRODUCAO.md`
```

### .gitattributes (Opcional):
```bash
# Para garantir line endings corretas
cat > .gitattributes << 'EOF'
* text=auto
*.js text eol=lf
*.jsx text eol=lf
*.json text eol=lf
*.md text eol=lf
EOF
```

---

## 🎯 RESULTADO

Após seguir este guia:
- ✅ Código no GitHub (seguro)
- ✅ Equipe pode acessar
- ✅ Credenciais protegidas
- ✅ Histórico de versões
- ✅ Backup automático

---

## ⚠️ AVISOS FINAIS

1. **GitHub PRIVATE:** Sempre use repositório privado para projetos comerciais
2. **Credenciais:** NUNCA compartilhe credenciais reais pelo GitHub
3. **Backup:** GitHub é backup de código, NÃO de banco de dados
4. **Acesso:** Só adicione pessoas confiáveis
5. **2FA:** Ative autenticação de dois fatores no GitHub

---

Criado em: 09/01/2026
Sistema: CARNAVRAU 2026
