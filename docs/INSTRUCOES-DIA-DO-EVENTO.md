# 📱 Instruções para o Dia do Evento - CARNAVRAU 2026

## 🎯 Objetivo
Permitir que garçons (tablets/celulares) e caixa (notebook) acessem os sistemas pela rede WiFi local.

---

## ⚙️ Configuração ANTES do Evento

### 1. Preparar o Notebook Servidor

#### No Linux/Mac:
```bash
cd /home/caiods/Documents/SITEEVENTO

# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend (em outra aba)
cd frontend
npm run dev:local
```

#### No Windows:
```bash
cd C:\Users\seu_usuario\SITEEVENTO

# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend (em outra aba/janela)
cd frontend
npm run dev:local
```

### 2. Descobrir o IP Local do Notebook

#### No Windows:
```bash
ipconfig
```
Procure por **"Adaptador de Rede sem Fio Wi-Fi"** e veja o **IPv4**
Exemplo: `192.168.1.100`

#### No Linux:
```bash
ip addr show
# ou
hostname -I
```
Procure pelo IP que começa com `192.168.x.x` ou `10.x.x.x`

#### No Mac:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

### 3. Anotar as Informações

**IP do Notebook:** `_________________` (ex: 192.168.1.100)

**URLs de Acesso:**
- Portal: `http://[SEU_IP]:3000/sistemas`
- Garçom: `http://[SEU_IP]:3000/garcom/login`
- Caixa: `http://[SEU_IP]:3000/caixa/login`

---

## 📱 NO DIA DO EVENTO

### Passo 1: Conectar o Notebook ao WiFi
1. Conecte o notebook à rede WiFi do local
2. **IMPORTANTE:** Anote o IP novamente (pode ter mudado)
3. Inicie os servidores (backend e frontend)

### Passo 2: Conectar os Tablets/Celulares
1. Conecte todos os dispositivos **na mesma rede WiFi**
2. Abra o navegador (Chrome, Safari, Firefox)
3. Acesse: `http://[IP_DO_NOTEBOOK]:3000/sistemas`
4. Escolha "Sistema de Garçom" ou "Sistema de Caixa"

### Passo 3: Fazer Login

**Garçons:**
- Email: `garcom@carnavrau.com.br`
- Senha: `123456`

**Caixa:**
- Email: `caixa@carnavrau.com.br`
- Senha: `123456`

**Admin (se precisar):**
- Email: `admin@carnavrau.com.br`
- Senha: `123456`

---

## ✅ Checklist do Dia do Evento

### Antes de Começar:
- [ ] Notebook com bateria carregada
- [ ] Notebook conectado na tomada (não confiar só na bateria)
- [ ] WiFi do local funcionando
- [ ] PostgreSQL rodando no notebook
- [ ] Backend rodando (`npm run dev`)
- [ ] Frontend rodando (`npm run dev:local`)
- [ ] IP do notebook anotado
- [ ] Tablets/celulares carregados
- [ ] Todos dispositivos conectados no mesmo WiFi

### Durante o Evento:
- [ ] Manter o notebook ligado e conectado
- [ ] Não fechar os terminais do backend/frontend
- [ ] Verificar periodicamente se os sistemas estão respondendo

---

## 🔧 Solução de Problemas

### "Não consigo acessar pelo tablet"
1. Verifique se o tablet está no **mesmo WiFi** que o notebook
2. Verifique se o **IP está correto**
3. Tente acessar pelo IP diretamente: `http://192.168.1.100:3000/sistemas`
4. Reinicie o navegador do tablet
5. Tente com outro navegador

### "Erro de CORS" ou "Conexão recusada"
1. Verifique se o backend está rodando
2. Verifique se o frontend foi iniciado com `npm run dev:local` (com o `:local`)
3. Reinicie ambos os servidores

### "Página carrega mas não faz login"
1. Verifique se o backend está rodando (`http://[IP]:3001/health`)
2. Verifique no console do navegador se há erros
3. Limpe o cache do navegador (Ctrl+Shift+Del)

### "WiFi caiu durante o evento"
1. Reconecte o notebook ao WiFi
2. **Verifique se o IP mudou!**
3. Atualize o IP nos tablets (F5 e acesse o novo IP)

---

## 📊 URLs Úteis

**Portal Inicial:**
```
http://[SEU_IP]:3000/sistemas
```

**Sistema de Garçom:**
```
http://[SEU_IP]:3000/garcom/login
```

**Sistema de Caixa:**
```
http://[SEU_IP]:3000/caixa/login
```

**Health Check (verificar se backend está ok):**
```
http://[SEU_IP]:3001/health
```

---

## 💡 Dicas Importantes

1. **Mantenha o notebook plugado na tomada** - A bateria pode não durar o evento todo
2. **Não feche os terminais** - Isso desliga os servidores
3. **Anote o IP do notebook** em um papel grande visível
4. **Teste ANTES do evento** - Faça um teste completo alguns dias antes
5. **Tenha um plano B** - Papel e caneta para anotar comandas manualmente se der problema
6. **WiFi estável** - Se possível, use um roteador dedicado só para o sistema

---

## 🚀 Comandos Rápidos

**Iniciar Tudo (Linux/Mac):**
```bash
cd /home/caiods/Documents/SITEEVENTO
./start-event.sh
```

**Iniciar Tudo (Windows):**
```bash
cd C:\Users\seu_usuario\SITEEVENTO
start-event.bat
```

**Ver IP rapidamente (Linux):**
```bash
hostname -I | awk '{print $1}'
```

**Ver IP rapidamente (Windows):**
```bash
ipconfig | findstr IPv4
```

---

## 📞 Suporte Durante o Evento

Em caso de problemas graves:
1. Reinicie o backend e frontend
2. Reinicie o navegador nos tablets
3. Reinicie o WiFi do notebook
4. Como último recurso: reinicie o notebook

**Tempo estimado para reiniciar tudo:** ~2-3 minutos

---

## ✨ Recursos Disponíveis

### Sistema de Garçom:
- ✅ Criar comandas
- ✅ Adicionar produtos (21 produtos no cardápio)
- ✅ Remover itens
- ✅ Fechar comandas
- ✅ Busca rápida por número

### Sistema de Caixa:
- ✅ Ver comandas fechadas
- ✅ Processar pagamentos (Dinheiro, PIX, Débito, Crédito)
- ✅ Gerar QR Code PIX
- ✅ Calcular troco automático
- ✅ Relatórios de vendas
- ✅ Fechamento de caixa

---

## 🎉 Boa Sorte no Evento!

Qualquer dúvida, consulte este guia ou entre em contato com o desenvolvedor.
