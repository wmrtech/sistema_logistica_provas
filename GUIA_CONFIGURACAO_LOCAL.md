# 🚀 Guia de Configuração Local - Sistema de Logística de Provas

Este guia explica como configurar e executar o sistema na sua máquina local.

---

## 📋 Pré-requisitos

Antes de começar, instale:

1. **Node.js** (versão 18 ou superior) - [Download aqui](https://nodejs.org/)
2. **pnpm** - Após instalar o Node.js, execute no terminal:
   ```bash
   npm install -g pnpm
   ```
3. **MySQL ou PostgreSQL** - Banco de dados (escolha um):
   - MySQL: [Download aqui](https://dev.mysql.com/downloads/)
   - PostgreSQL: [Download aqui](https://www.postgresql.org/download/)

---

## 🔧 Passo a Passo para Executar

### 1️⃣ Extrair o Projeto

Extraia o arquivo `sistema_logistica_provas_codigo.zip` em uma pasta de sua preferência.

### 2️⃣ Abrir o Terminal

Abra o terminal/prompt de comando e navegue até a pasta do projeto:

```bash
cd caminho/para/sistema_logistica_provas
```

### 3️⃣ Instalar Dependências

Execute:

```bash
pnpm install
```

Aguarde alguns minutos enquanto todas as bibliotecas são baixadas.

### 4️⃣ Configurar Variáveis de Ambiente

Crie um arquivo chamado `.env` na **raiz do projeto** (mesma pasta onde está o `package.json`).

**No Windows:**
- Clique com botão direito na pasta do projeto
- Novo → Arquivo de Texto
- Nomeie como `.env` (sem extensão .txt)

**No Mac/Linux:**
```bash
touch .env
```

Abra o arquivo `.env` com um editor de texto e adicione as seguintes variáveis:

```env
# ============================================
# BANCO DE DADOS (OBRIGATÓRIO)
# ============================================
DATABASE_URL=mysql://root:sua_senha@localhost:3306/logistica_provas

# ============================================
# SEGURANÇA (OBRIGATÓRIO)
# ============================================
JWT_SECRET=chave_secreta_muito_longa_e_aleatoria_com_pelo_menos_32_caracteres

# ============================================
# INFORMAÇÕES DO SISTEMA (OBRIGATÓRIO)
# ============================================
VITE_APP_TITLE=Sistema de Logística de Provas
VITE_APP_LOGO=/logo.png
OWNER_NAME=Seu Nome Completo
OWNER_OPEN_ID=admin-local

# ============================================
# OAUTH MANUS (OPCIONAL - pode deixar em branco)
# ============================================
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im
VITE_APP_ID=
```

### 5️⃣ Configurar o Banco de Dados

#### Opção A: MySQL

1. Abra o MySQL Workbench ou terminal do MySQL
2. Crie o banco de dados:
   ```sql
   CREATE DATABASE logistica_provas;
   ```
3. No arquivo `.env`, configure a `DATABASE_URL`:
   ```
   DATABASE_URL=mysql://root:SUA_SENHA_MYSQL@localhost:3306/logistica_provas
   ```
   Substitua `SUA_SENHA_MYSQL` pela senha do seu MySQL.

#### Opção B: PostgreSQL

1. Abra o pgAdmin ou terminal do PostgreSQL
2. Crie o banco de dados:
   ```sql
   CREATE DATABASE logistica_provas;
   ```
3. No arquivo `.env`, configure a `DATABASE_URL`:
   ```
   DATABASE_URL=postgresql://postgres:SUA_SENHA_POSTGRES@localhost:5432/logistica_provas
   ```
   Substitua `SUA_SENHA_POSTGRES` pela senha do seu PostgreSQL.

### 6️⃣ Gerar Chave JWT Segura

Execute este comando no terminal para gerar uma chave segura:

**No Windows (PowerShell):**
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**No Mac/Linux:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copie o resultado e cole no `.env` na variável `JWT_SECRET`.

### 7️⃣ Executar Migrações do Banco

Execute para criar todas as tabelas:

```bash
pnpm db:push
```

Você verá mensagens indicando que as tabelas foram criadas com sucesso.

### 8️⃣ Iniciar o Servidor

Execute:

```bash
pnpm dev
```

Aguarde até ver a mensagem:
```
Server running on http://localhost:3000/
```

### 9️⃣ Acessar o Sistema

Abra seu navegador e acesse:

```
http://localhost:3000
```

---

## 🎯 Exemplo Completo de Arquivo `.env`

Aqui está um exemplo completo e funcional (substitua os valores conforme sua configuração):

```env
# Banco de dados MySQL local
DATABASE_URL=mysql://root:minhasenha123@localhost:3306/logistica_provas

# Chave JWT (gerada com o comando acima)
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6

# Informações do sistema
VITE_APP_TITLE=Sistema de Logística de Provas
VITE_APP_LOGO=/logo.png
OWNER_NAME=João Silva
OWNER_OPEN_ID=admin-local

# OAuth Manus (pode deixar vazio para uso local)
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im
VITE_APP_ID=
```

---

## 📍 Onde Fica o Arquivo `.env`?

O arquivo `.env` deve estar na **raiz do projeto**, no mesmo nível que o arquivo `package.json`:

```
sistema_logistica_provas/
├── .env                    ← AQUI!
├── package.json
├── client/
├── server/
├── drizzle/
└── ...
```

---

## ✅ Verificando se Está Funcionando

Após executar `pnpm dev`, você deve ver no terminal:

```
[13:00:00] Server running on http://localhost:3000/
[13:00:01] [OAuth] Initialized with baseURL: https://api.manus.im
```

Se aparecer algum erro, verifique:

1. ✅ O banco de dados está rodando?
2. ✅ A senha do banco está correta no `.env`?
3. ✅ O arquivo `.env` está na raiz do projeto?
4. ✅ Você executou `pnpm db:push`?

---

## 🔑 Primeiro Acesso

O sistema usa autenticação OAuth do Manus. Para uso local sem OAuth:

1. O primeiro usuário que acessar será automaticamente criado como **admin**
2. O `OWNER_OPEN_ID` no `.env` define quem é o administrador principal

---

## 🆘 Problemas Comuns

### Erro: "Cannot connect to database"
- Verifique se o MySQL/PostgreSQL está rodando
- Confirme usuário e senha no `DATABASE_URL`

### Erro: "JWT_SECRET is required"
- Adicione a variável `JWT_SECRET` no arquivo `.env`

### Erro: "Port 3000 is already in use"
- Outra aplicação está usando a porta 3000
- Feche a aplicação ou mude a porta no código

### Página em branco ao acessar
- Aguarde o build terminar (pode demorar na primeira vez)
- Verifique o console do navegador (F12) para erros

---

## 📞 Comandos Úteis

```bash
# Instalar dependências
pnpm install

# Iniciar servidor de desenvolvimento
pnpm dev

# Executar migrações do banco
pnpm db:push

# Executar testes
pnpm test

# Build para produção
pnpm build

# Iniciar em produção
pnpm start
```

---

## 🎓 Estrutura do Projeto

```
sistema_logistica_provas/
├── client/              # Frontend React
│   └── src/
│       ├── pages/       # Páginas da aplicação
│       └── components/  # Componentes reutilizáveis
├── server/              # Backend Node.js/Express
│   ├── routers.ts       # Rotas tRPC
│   └── db.ts            # Funções do banco
├── drizzle/             # Schema e migrações do banco
│   └── schema.ts        # Definição das tabelas
└── .env                 # Variáveis de ambiente (você cria)
```

---

**Pronto! Agora você tem tudo para rodar o sistema localmente.** 🚀

Se tiver dúvidas, consulte a documentação do Node.js, MySQL/PostgreSQL ou entre em contato!
