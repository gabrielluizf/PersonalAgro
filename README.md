# Personal Agro — "Zé Agro" 🌾

> 🚀 **PersonalAgro 2.0 em Desenvolvimento!**
> Estamos construindo a versão 2.0 na branch [`v2.0`](https://github.com/cauacreis/PersonalAgro/tree/v2.0).
> - 📖 **Novo no projeto?** Leia o [Manual de Onboarding para Colaboradores](docs/v2.0/ONBOARDING.md).
> - 🔗 **Como conectar no GitHub?** Veja o [Passo a Passo de Acesso e Convite](docs/v2.0/CONECTAR_GITHUB.md).
> - 🤝 **Vai contribuir com código?** Confira o [Guia de Contribuição (CONTRIBUTING.md)](CONTRIBUTING.md).
> - 🗺️ **Roadmap da V2:** Veja os planos em [Visão e Roadmap V2.0](docs/v2.0/README.md).

Bot de WhatsApp com IA para consultoria agronômica de pequenos produtores rurais. Especialistas por cultura (banana, milho, feijão, soja, café, tomate, mandioca e citros), diagnóstico de plantas por foto, respostas em áudio, clima com 7 dias de previsão, fase da lua em tempo real e busca de produtos com link de compra.

## Stack
- **Backend:** Node.js (ES Modules)
- **WhatsApp:** Baileys (não-oficial)
- **IA:** Groq (gpt-oss-120b/20b + Whisper) e Gemini (visão)
- **Banco:** Supabase (Postgres)
- **Clima:** Open-Meteo (fallback wttr.in) | **TTS:** Google Translate (fetch direto)
- **Processo:** PM2 (`ecosystem.config.cjs`) com crons de aviso matinal e backup

## Rodando
```bash
npm install
cp .env.example .env   # preencha com suas credenciais
npm start              # escaneie o QR em /qr?token=SEU_QR_TOKEN
```
Produção: `pm2 start ecosystem.config.cjs`

## Comandos do usuário (no WhatsApp)
| Comando | Efeito |
|---|---|
| `MENU` / `AJUDA` | Lista tudo que o bot faz (não gasta cota) |
| `QUERO AVISO` | Aviso matinal de clima às 6h (BRT) |
| `PARAR AVISO` | Desativa o aviso |
| Foto de planta | Diagnóstico técnico + manejo |
| Áudio | Transcrito e respondido em áudio |

## Comandos do dono (só o `OWNER_NUMBER`, começam com `/`)
`/stats` · `/vip <num>` · `/free <num>` · `/zerar <num>` · `/apagar <num>` · `/avisos`

## Modelo de negócio
20 consultas grátis/mês com experiência VIP completa. Estourou → **modo econômico** (respostas simples, sem foto/áudio/clima) com convite variado pro Premium (R$ 84,99). Teto anti-abuso de +30 respostas simples por ciclo. Renovação automática a cada 30 dias.

## Segurança (resumo)
- `.env`, `auth_info_baileys/` e `backups/` fora do git (verificar `.gitignore`)
- Rota `/qr` protegida por `QR_TOKEN` (o QR vincula o número do bot a quem escanear!)
- RLS habilitado no Supabase (ver `scratch/enable_rls.sql`) — sem policies públicas: só a service_role do servidor acessa
- `service_role` apenas server-side; nunca no front
- Limite de 1000 caracteres por mensagem (anti-abuso de tokens)
- Baileys é não-oficial: risco de ban do número — use número secundário, evite volume alto, aqueça o número novo
- Veja o checklist completo em `docs/06-SECURITY.md`

## Estrutura
```
src/
  services/    whatsapp, ai (agentes por cultura), weather, moon, database,
               subscription (planos), broadcast (aviso 6h), backup (sessão), admin
  middlewares/ subscription (cota mensal)
  server.js    /ping (health) e /qr?token= (pareamento)
docs/          planejamento e changelog | docs/knowledge_base/ dossiês Embrapa
scratch/       migrações SQL e scripts de teste
```
