# 07 — Deploy 24/7 na Oracle Cloud (Always Free) + Migração

Guia passo a passo pra tirar o Zé Agro do seu PC e rodar 24h numa VM **grátis pra sempre** da Oracle.

> **Pré-requisitos (bloqueantes no Brasil):** a Oracle BR exige **cartão de crédito** (só verificação) **e CNPJ** no cadastro. Sem os dois, pule para o **Plano B sem burocracia** no final deste guia.
>
> **Por que Oracle:** a Always Free dá 4 vCPUs ARM + 24GB RAM + 200GB disco — a maior VM grátis do mercado, sem expiração (diferente da AWS que é 12 meses).
> **Atenção (risco de ban):** IP de datacenter tem reputação menor que IP residencial pro WhatsApp. Após migrar, mantenha volume baixo nas 2 primeiras semanas (aquecimento do número).

## 1. Criar a conta e a VM (só você pode fazer)
1. Acesse `cloud.oracle.com` → **Start for free** (pede cartão só pra verificar; não cobra no Always Free)
2. Crie uma instância: Compute → Instances → Create
   - **Image:** Ubuntu 22.04 (ou 24.04)
   - **Shape:** `VM.Standard.A1.Flex` (ARM) — 2 OCPU / 12GB RAM já sobra
   - **SSH keys:** gere no site e **baixe a chave privada (.key)** — é seu acesso root
3. Networking: marque "Assign a public IPv4"
4. Anote o **IP público**

## 2. Abrir as portas (2 lugares!)
- **No painel Oracle:** Instance → Subnet → Security List → Add Ingress Rule: Source `0.0.0.0/0`, TCP port `3000`
- **Na VM (firewall do Ubuntu):**
```bash
sudo iptables -I INPUT -p tcp --dport 3000 -j ACCEPT
sudo netfilter-persistent save
```

## 3. Acessar a VM
```bash
ssh -i caminho/da/chave.key ubuntu@IP_PUBLICO
```

## 4. Instalar tudo na VM
```bash
# Node 22 (ARM)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git

# PM2
sudo npm i -g pm2
```

## 5. Subir o bot
```bash
git clone https://github.com/cauacreis/PersonalAgro.git
cd PersonalAgro
npm install
nano .env   # cole TODAS as chaves do .env do seu PC:
            # SUPABASE_URL, SUPABASE_KEY, GROQ_API_KEY, GEMINI_API_KEY,
            # OWNER_NUMBER, QR_TOKEN, BRAVE_API_KEY, CEREBRAS_API_KEY,
            # MP_ACCESS_TOKEN, PIX_CHAVE (e VIP_PRECO/MP_PREFERENCE_LINK se usar)
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup   # sobe sozinho se a VM reiniciar
```

## 6. Conectar o WhatsApp (2 opções)
**Opção A — QR novo:** abra `http://IP_PUBLICO:3000/qr?token=SEU_QR_TOKEN` e escaneie.
**Opção B — SEM rescanear (recomendado):** copie o backup da sessão do seu PC pra VM (o `.tar.gz` já leva `auth_info_baileys/` + `data/` com caderno, lembretes e contas):
```bash
# no seu PC (PowerShell), com a chave da VM — use o backup MAIS RECENTE de backups\:
scp -i chave.key backups\auth_AAAA-MM-DD.tar.gz ubuntu@IP_PUBLICO:~/
# na VM:
cd ~/PersonalAgro && pm2 stop personal-agro
tar -xzf ~/auth_AAAA-MM-DD.tar.gz -C .    # extrai sessão + dados
pm2 start personal-agro                    # conecta sozinho, sem QR!
```

## 7. Checklist pós-migração
- [ ] `pm2 logs personal-agro` mostra "WhatsApp conectado"
- [ ] `curl http://IP:3000/ping` → pong
- [ ] Mandar "oi" pro bot e receber resposta
- [ ] Aviso matinal das 6h chegando (aguardar 1 dia)
- [ ] Backup diário das 3h rodando (`ls backups/`)
- [ ] **Aquecimento:** volume baixo de mensagens por 2 semanas (risco de ban em IP de datacenter)

## 8. Manutenção
```bash
pm2 logs personal-agro --lines 50   # ver logs
pm2 restart personal-agro           # reiniciar
git pull && npm install && pm2 restart personal-agro   # atualizar o código
```

## 9. Atualizar o bot do PC pra VM (rotina)
No PC: `git push` → na VM: `git pull && npm install && pm2 restart personal-agro`

## 10. Plano B sem burocracia (sem cartão, sem CNPJ)
Se a Oracle travar no cadastro, dois caminhos funcionam hoje:

**B1 — PC de casa + Cloudflare Tunnel (recomendado: IP residencial = menor risco de ban):**
```bash
# Baixa o cloudflared (https://developers.cloudflare.com/cloudflare-one/downloads/)
cloudflared tunnel --url http://localhost:3000
# Gera https://xxx.trycloudflare.com → usa pra abrir o /qr de longe e pro /ping
```
Deixa o PC ligado com o PM2 rodando. Pra expor de forma fixa, crie túnel nomeado (conta Cloudflare grátis, sem cartão).

**B2 — Koyeb/Render free (deploy pelo GitHub):**
Suba o repo, cadastre as 10 chaves do `.env` como variáveis de ambiente e use o comando `node index.js`. O plano grátis dorme sem tráfego — configure um ping gratuito (ex: UptimeRobot a cada 5min no `/ping`) pra manter acordado. IP de datacenter: aqueça o número por 2 semanas.
