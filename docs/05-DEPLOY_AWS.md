# Guia de Deploy na AWS (Amazon EC2)

Este documento detalha o passo a passo para colocar o bot Personal Agro em produção na nuvem da AWS, utilizando uma instância EC2 do Free Tier e o gerenciador de processos PM2.

## A) Criar uma instância EC2 Ubuntu (t2.micro - Free Tier)
1. Acesse o painel da AWS (Console).
2. Vá em **EC2** e clique em **Launch Instance**.
3. Escolha um nome (ex: `personal-agro-bot`).
4. Em **AMI (Amazon Machine Image)**, selecione **Ubuntu Server 24.04 LTS** (ou similar).
5. Em **Instance Type**, certifique-se de que está como `t2.micro` (elegível para o nível gratuito).
6. Em **Key pair (login)**, crie ou selecione uma chave `.pem` e baixe para o seu computador (muito importante para acessar o servidor).
7. Em **Network Settings**, permita tráfego SSH (Porta 22) de qualquer lugar e crie a instância.

## B) Conectar via SSH
No seu terminal (Linux/Mac) ou CMD/PowerShell (Windows), navegue até a pasta onde baixou o arquivo `.pem`:
```bash
chmod 400 sua-chave.pem
ssh -i "sua-chave.pem" ubuntu@IP_DA_SUA_INSTANCIA_AWS
```

## C) Instalar Node.js e Git no Ubuntu Linux
Uma vez dentro da EC2, atualize os pacotes e instale as dependências essenciais:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install curl git build-essential -y

# Instalando o Node.js v22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

## D) Clonar o repositório
```bash
git clone https://github.com/cauacreis/PersonalAgro.git
cd PersonalAgro
```

## E) Criar o arquivo .env no servidor
Crie o arquivo de configuração para inserir suas credenciais de produção:
```bash
nano .env
```
Cole o conteúdo do seu `.env` com todas as chaves (Supabase, Groq, Gemini, Mercado Pago).
Pressione `CTRL + O`, `Enter` para salvar e `CTRL + X` para sair.

## F) Instalar as dependências
```bash
npm install
```

## G) Instalar o PM2 globalmente
O PM2 vai garantir que o bot fique rodando em background 24/7 e que reinicie automaticamente em caso de falha.
```bash
sudo npm install -g pm2
```

## H) Rodar o projeto a primeira vez SÓ PARA LER O QR CODE
Para autenticar o WhatsApp no servidor, precisamos rodar o bot manualmente:
```bash
node index.js
```
1. O terminal vai exibir o QR Code.
2. Abra o WhatsApp no celular que vai ser o Bot > Aparelhos Conectados > Conectar um aparelho.
3. Escaneie o QR Code exibido na tela do seu terminal do computador.
4. Quando aparecer `✅ WhatsApp conectado com sucesso!`, pare o servidor apertando `CTRL + C`.
*(Os dados de autenticação agora estão salvos na pasta `auth_info_baileys/`)*

## I) Iniciar com PM2
Agora que o WhatsApp está autenticado, inicie o projeto em modo produção contínua com o PM2:
```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```
(O comando `pm2 startup` exibirá um último script na tela. Copie ele e rode no terminal para habilitar a inicialização automática do PM2 com o Linux).

Pronto! Seu bot do Personal Agro está 100% hospedado na nuvem! ☁️🌾
