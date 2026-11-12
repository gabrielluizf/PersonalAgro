# 🌾 PersonalAgro 2.0 — Visão, Arquitetura e Roadmap

Bem-vindo à fase **2.0** do **PersonalAgro (Zé Agro)**!

---

## 🎯 O que é o PersonalAgro?

O **PersonalAgro** é uma plataforma de consultoria agronômica digital via WhatsApp impulsionada por Inteligência Artificial especializada. Seu objetivo é levar assistência técnica de alto nível para pequenos e médios produtores rurais no Brasil, cobrindo culturas como milho, feijão, soja, café, banana, tomate, mandioca e citros.

### O que o "Zé Agro" faz:
- 🌿 **Diagnóstico fitopatológico por imagem**: Identificação de pragas, deficiências nutricionais e doenças a partir de fotos da lavoura.
- 🎙️ **Atendimento multissensorial por áudio e texto**: O produtor manda áudio na roça e recebe orientações em áudio e texto com linguagem acolhedora e contextualizada.
- 🌦️ **Inteligência climática e lunar**: Previsão de 7 dias, probabilidade de chuva regionalizada e melhores fases lunares para plantio e poda.
- 📚 **RAG Agronômico (Embrapa)**: Respostas embasadas nas melhores práticas da pesquisa agrícola nacional.
- 🛒 **Recomendações e compras**: Localização de insumos e produtos agrícolas compatíveis com as necessidades da cultura.

---

## 🚀 Por que a Versão 2.0?

A versão 1.0 validou com sucesso a tração, a adesão dos produtores e a viabilidade da inteligência agronômica conversacional. 

A versão **2.0** surge para transformar o MVP em uma plataforma robusta, escalável e colaborativa:

| Pilar | PersonalAgro 1.0 (MVP) | PersonalAgro 2.0 (Objetivo) |
|---|---|---|
| **Arquitetura** | Monolito com scripts acoplados | Modular, desacoplado e orientado a serviços de mensageria |
| **Mensageria** | Apenas Baileys (não-oficial) | Adaptador multi-canal (Baileys + suporte a Cloud API / Waba oficial) |
| **Painel & Gestão** | Apenas comandos de texto no WhatsApp (`/stats`, `/vip`) | Dashboard Web administrativo para métricas, CRM e acompanhamento agronômico |
| **Memória & RAG** | Anamnese básica no Supabase | Vetorização avançada de dossiês da Embrapa e memória contínua do talhão/produtor |
| **Qualidade de Código** | Desenvolvimento solo | Time colaborativo, Git Flow estruturado, CI/CD e testes automatizados |

---

## 🗺️ Roadmap de Evolução da V2.0

### Fase 1: Padronização e Onboarding de Colaboradores (Atual)
- [x] Criação da branch dedicada `v2.0`
- [x] Estruturação da documentação de boas-vindas e onboarding (`ONBOARDING.md`)
- [x] Guia passo a passo de conexão de colaboradores no GitHub (`CONECTAR_GITHUB.md`)
- [x] Guia oficial de contribuição (`CONTRIBUTING.md`)

### Fase 2: Modularização e Refatoração do Core
- [ ] Separação clara da camada de transporte (WhatsApp) da camada de domínio agronômico
- [ ] Interface padronizada para provedores de mensageria (evitando dependência exclusiva de uma lib)
- [ ] Sistema unificado de tratamento de eventos e filas de processamento de mensagens

### Fase 3: RAG e Inteligência Agronômica Avançada
- [ ] Pipeline automatizado de ingestão de boletins técnicos da Embrapa
- [ ] Aprimoramento da persona do "Zé Agro" com calibragem de respostas técnicas e práticas
- [ ] Suporte a mais culturas e especificidades de cultivares regionais

### Fase 4: Painel Web de Gestão (Dashboard)
- [ ] Interface web para acompanhamento de métricas de uso e cotas de produtores
- [ ] Gestão de assinaturas e integrações de pagamento
- [ ] Histórico estruturado de diagnósticos por produtor e talhão

---

## 👥 Navegação Rápida para Colaboradores

- 📖 **[Guia de Onboarding e Boas-Vindas](ONBOARDING.md)**: Tudo o que você precisa saber para configurar seu ambiente local e começar a codar.
- 🔗 **[Como Conectar Colaboradores no GitHub](CONECTAR_GITHUB.md)**: Passo a passo para o dono do repositório adicionar pessoas e para os convidados aceitarem e clonarem.
- 🤝 **[Diretrizes de Contribuição](../../CONTRIBUTING.md)**: Padrão de commits, fluxo de branches e checklist antes de abrir PRs.
- 🛡️ **[Diretrizes de Segurança](../06-SECURITY.md)**: Normas inegociáveis sobre credenciais, sessões e proteção de dados.
