# 🎉 CARNAVRAU 2026 - Sistema de Comandas e Caixa

## 🚀 INÍCIO RÁPIDO NO DIA DO EVENTO

### 1️⃣ Iniciar os Servidores

**Linux/Mac:**
```bash
./start-event.sh
```

**Windows:**
```bash
start-event.bat
```

**OU manualmente:**
```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev:local
```

---

### 2️⃣ Descobrir o IP do Notebook

**Linux:**
```bash
hostname -I
```

**Windows:**
```bash
ipconfig
```

**Mac:**
```bash
ifconfig | grep "inet "
```

---

### 3️⃣ Acessar nos Tablets/Celulares

**URL para acessar:**
```
http://[SEU_IP]:3000/sistemas
```

**Exemplo:**
```
http://192.168.1.100:3000/sistemas
```

---

## 🔑 CREDENCIAIS

**Garçom:**
- Email: `garcom@carnavrau.com.br`
- Senha: `123456`

**Caixa:**
- Email: `caixa@carnavrau.com.br`
- Senha: `123456`

**Admin:**
- Email: `admin@carnavrau.com.br`
- Senha: `123456`

---

## ✅ CHECKLIST RÁPIDO

- [ ] Notebook no WiFi
- [ ] Backend rodando (porta 3001)
- [ ] Frontend rodando (porta 3000)
- [ ] Tablets no mesmo WiFi
- [ ] Acesso testado: `http://[IP]:3000/sistemas`

---

## 🆘 PROBLEMAS?

### Não acessa pelo tablet:
1. Mesmo WiFi? ✓
2. IP correto? ✓
3. Backend rodando? ✓
4. Tente: `http://[IP]:3001/health`

### Reiniciar Tudo:
```bash
Ctrl+C nos terminais
./start-event.sh
```

---

## 📖 INSTRUÇÕES COMPLETAS

Veja: `INSTRUCOES-DIA-DO-EVENTO.md`
