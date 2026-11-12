# 🚜 Nota de Boas-Vindas & Onboarding — PersonalAgro 2.0

Seja muito bem-vindo(a) ao time de desenvolvimento do **PersonalAgro 2.0**! 

Aqui você vai encontrar tudo o que precisa para entender o projeto, rodar a aplicação no seu computador e começar a contribuir com código limpo, seguro e eficiente.

---

## 🌾 Nossa Missão

O produtor rural brasileiro — principalmente o pequeno e médio agricultor familiar — enfrenta diariamente dúvidas cruciais sobre pragas, adubação, época de plantio e clima, muitas vezes sem acesso a um agrônomo em tempo real.

O **PersonalAgro (Zé Agro)** foi criado para democratizar a consultoria agronômica via WhatsApp. A IA conversa como um parceiro de confiança da roça: acolhedor, objetivo, preciso e sem complicação técnica.

Nosso código resolve problemas reais no campo:
- Salva plantações com diagnóstico rápido por foto.
- Orienta sobre a melhor época de adubação e plantio com base no clima e na lua.
- Responde por áudio para facilitar a vida de quem está com as mãos na terra.

---

## 🛠️ Pré-requisitos Técnicos

Antes de começar, certifique-se de ter instalado em sua máquina:
1. **Node.js** (versão 18.x ou superior recomendada, Node 20 LTS ideal).
2. **Git** configurado com seu usuário e e-mail do GitHub.
3. **Gerenciador de Pacotes**: npm (já vem com o Node).
4. **Celular secundário ou chip de testes** (para conectar o WhatsApp via QR Code sem arriscar seu número pessoal).

---

## ⚡ Passo a Passo: Setup do Ambiente de Desenvolvimento

### 1. Clonar o Repositório
```bash
git clone https://github.com/cauacreis/PersonalAgro.git
cd PersonalAgro
```

### 2. Acessar a Branch da Versão 2.0
Todo o desenvolvimento da nova versão acontece a partir da branch `v2.0`:
```bash
git checkout v2.0
```
> [!IMPORTANT]
> Certifique-se de que está na branch `v2.0` antes de iniciar qualquer trabalho. Nunca envie código diretamente para a branch `main`.

### 3. Instalar as Dependências
```bash
npm install
```

### 4. Configurar as Variáveis de Ambiente
Copie o arquivo de exemplo para criar seu `.env` local:
```bash
cp .env.example .env
```
Abra o arquivo `.env` e preencha as credenciais necessárias. Peça ao líder do projeto (`@cauacreis`) as chaves de desenvolvimento caso não as tenha:
- `SUPABASE_URL` e `SUPABASE_KEY`: Banco de dados e perfis dos usuários.
- `GROQ_API_KEY`: Modelos de linguagem rápida (Llama 3) e transcrição de áudio (Whisper).
- `GEMINI_API_KEY`: Visão computacional multimodal para análise de fotos de folhas e pragas.
- `OWNER_NUMBER`: Seu número de telefone no formato internacional (ex: `5562999999999`) para testar comandos de administrador.
- `QR_TOKEN`: Token secreto definido por você para proteger a rota do QR code de conexão.
- `PORT`: Porta do servidor Express (padrão: `3000`).

### 5. Iniciar o Bot
```bash
npm start
```
Após iniciar:
1. Abra seu navegador em: `http://localhost:3000/qr?token=SEU_QR_TOKEN` (ou visualize o QR Code impresso no terminal).
2. No WhatsApp do seu aparelho de testes: vá em **Aparelhos conectados > Conectar um aparelho**.
3. Aponte a câmera para o QR Code para parear.
4. Quando o console exibir `Conectado ao WhatsApp com sucesso!`, o Zé Agro estará ativo e pronto para responder!

---

## 📂 Mapa do Código-Fonte

Para você não se perder, aqui está como o projeto está estruturado:

```
PersonalAgro/
├── src/
│   ├── index.js             # Ponto de entrada principal
│   ├── server.js            # Servidor HTTP Express (health check /ping e /qr)
│   ├── middlewares/         # Middlewares (controle de cotas, validações)
│   └── services/
│       ├── ai/              # Agentes de IA, prompts e roteador por cultura
│       ├── database/        # Conexão com Supabase e consultas SQL
│       ├── whatsapp/        # Conexão e listeners do Baileys
│       ├── weather/         # Consulta de clima (Open-Meteo / wttr.in)
│       ├── moon/            # Cálculo das fases da lua
│       ├── broadcast/       # Sistema de aviso matinal automático
│       └── backup/          # Rotina de backup da sessão
├── docs/                    # Documentação do projeto e da v2.0
│   └── v2.0/                # Documentos específicos da versão 2.0
├── scratch/                 # Scripts auxiliares e migrações SQL
├── .env.example             # Modelo das variáveis de ambiente
├── CONTRIBUTING.md          # Padrão de contribuição e Git Flow
└── package.json             # Dependências e scripts
```

---

## 🛡️ Regras de Ouro e Segurança

> [!CAUTION]
> **1. NUNCA suba arquivos sensíveis ao Git!**
> - O arquivo `.env` contém credenciais e chaves pagas.
> - A pasta `auth_info_baileys/` armazena as chaves de sessão do WhatsApp. Se essa pasta vazar, qualquer pessoa assume o número do bot.
> - O arquivo `.gitignore` já está configurado para ignorá-los. Sempre execute `git status` antes de commitar para garantir que nenhum segredo esteja sendo rastreado.

> [!WARNING]
> **2. Cuidado com o WhatsApp e Baileys:**
> - O Baileys utiliza a conexão WebSocket simulando o WhatsApp Web.
> - **Nunca** utilize seu número de telefone principal para testes. Use um chip secundário.
> - **Nunca** implemente disparos em massa sem intervalo de tempo humano. Mantenha os delays e a simulação de "digitando..." já existentes no código.

> [!NOTE]
> **3. Princípio da Transparência da UI:**
> - O produtor rural quer saber a resposta prática para o problema dele.
> - Nunca exiba na mensagem de resposta dados técnicos de backend (ex: *"Consultando Supabase..."*, *"Processado via Groq Llama-3-70b com 450 tokens"*). Mantenha a comunicação humana, acolhedora e direta.

---

## 🤝 Como Trabalhar no Dia a Dia

1. **Atualize sua branch local** sempre antes de começar uma tarefa:
   ```bash
   git checkout v2.0
   git pull origin v2.0
   ```
2. **Crie uma branch específica** para sua tarefa:
   ```bash
   git checkout -b feature/nome-da-sua-tarefa
   # ou
   git checkout -b fix/nome-do-bug
   ```
3. **Faça commits atômicos e claros**:
   ```bash
   git commit -m "feat(ai): adiciona especialista na cultura do cafe"
   ```
4. **Suba sua branch e abra um Pull Request**:
   ```bash
   git push -u origin feature/nome-da-sua-tarefa
   ```
   No GitHub, abra o PR apontando como base a branch **`v2.0`**.

---

## 💬 Dúvidas ou Ajuda?

Se tiver qualquer dificuldade no setup, dúvidas de regras de negócio agronômicas ou problemas com credenciais de teste, entre em contato diretamente com:
- **Líder do Repositório**: Cauã Felype ([@cauacreis](https://github.com/cauacreis))
- Abra uma issue no GitHub: [PersonalAgro Issues](https://github.com/cauacreis/PersonalAgro/issues)

Bons códigos e vamos juntos transformar o agronegócio familiar! 🚀🌾
