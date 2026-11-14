# 04 — Divisão de Tasks para 3 Programadores (Zero Conflito de Merge)

> **Contexto do time:** 3 programadores trabalhando em paralelo na reta final do **NASA Space Apps Goiânia** (branch isolada `feat/nasa-space-apps`, criada a partir de `v2.0`), usando *vibecoding* com modelos de fronteira.
> **Objetivo deste guia:** garantir que cada pessoa edite **apenas seus próprios arquivos**, evitando conflitos de Git, sem bloquear o ritmo das validações reais com produtores (`v1 → v2`).

---

## 1. Regra de Ouro — Matriz de Propriedade por Arquivo (Zero Conflito)

Antes de abrir um prompt ou editar qualquer linha, confira quem é dono de qual arquivo. **Ninguém edita arquivo de outro dono sem combinar antes no chat do time.**

| Desenvolvedor | Papel na Entrega | Arquivos Exclusivos (Dono) | O que NÃO deve editar |
| :--- | :--- | :--- | :--- |
| **Dev 1 — Dados NASA & Motor Agronômico** | Garantir dados frescos da NASA/Open-Meteo, consistência agronômica das pontuações, CSVs/JSONs limpos e testes automatizados | `src/services/rotation.js`<br>`src/services/communitySignals.js`<br>`scripts/fetch-nasa-goias.js`<br>`scripts/export-recursos-csv.js`<br>`scripts/test-rotacao-nasa.js`<br>`src/data/` (`nasa_goias_baseline.*`, `community_signals.json`)<br>`recursos-e-dados-nasa/` | `src/public/rotacao.html`<br>`src/server.js`<br>`src/services/ai.js`<br>`src/services/whatsapp.js` |
| **Dev 2 — Web `/rotacao`, Mapa NASA GIBS & Deploy Público** | Deixar a tela `/rotacao` impecável no celular, garantir visualização do satélite (NDVI/SMAP), publicar túnel HTTPS estável e aplicar ajustes de UI (`v1 → v2`) | `src/public/rotacao.html`<br>`src/server.js` | `src/services/rotation.js`<br>`src/services/ai.js`<br>`src/services/whatsapp.js`<br>`recursos-e-dados-nasa/` |
| **Dev 3 — WhatsApp Zé Agro, Validação em Campo & Pitch** | Garantir que a tool `planejar_rotacao_nasa` funcione no WhatsApp (`/qr`), conduzir os 5 testes de 5 min com produtores e liderar o pitch de 3 min | `src/services/ai.js`<br>`src/services/whatsapp.js`<br>`Fases Ideações/2.0/validacao-space-apps/02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md`<br>`Fases Ideações/2.0/validacao-space-apps/03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md` | `src/public/rotacao.html`<br>`src/server.js`<br>`src/services/rotation.js` |

### Contrato de Interface entre os 3 Devs (Não quebrar!)
Para o Dev 2 e o Dev 3 trabalharem sem precisar mexer no código do Dev 1:
- **`POST /api/rotacao/simular`** e **`avaliarRotacaoNasa(...)`** continuam recebendo município, textura do solo, cultura atual e objetivo do produtor, e devolvendo o ranking `#1/#2/#3`, comparativo de risco com monocultura, leitura NASA POWER/Open-Meteo e pulso regional anônimo.
- **`GET /api/rotacao/cidades`** e **`GET /api/rotacao/csv`** mantêm exatamente o contrato atual consumido por `src/public/rotacao.html`.
- Se uma validação em campo pedir mudança de regra agronômica (ex.: ajustar texto de manejo ou peso de pontuação), o Dev 3 anota na Ficha de Evidências, o Dev 1 ajusta `src/services/rotation.js` e avisa no grupo após o `git push`.

> [!IMPORTANT]
> **Princípio de Transparência na UI:** nenhum texto visível ao produtor (`/rotacao` ou WhatsApp) pode exibir jargões internos de engenharia (hashes, compressão, cache, pipeline). Mostre apenas linguagem clara do campo (umidade do solo, chuva prevista, ganho de resiliência, manejo prático).

---

## 2. Checklists Individuais Detalhados

### Dev 1 — Dados NASA, Motor Agronômico & Pacote de Dados

**Foco:** robustez técnica, dados atualizados de Goiás e confiança científica diante dos jurados.

- [ ] **1. Atualizar a base NASA POWER + Open-Meteo do dia:**
  ```powershell
  node scripts/fetch-nasa-goias.js
  ```
  Conferir se os 6 polos (`rio_verde`, `jatai`, `cristalina`, `itaguaru`, `anapolis`, `goiania`) atualizaram sem valores `-999` vazando para o cálculo.
- [ ] **2. Regerar os CSVs e o catálogo consolidado após qualquer ajuste agronômico:**
  ```powershell
  node scripts/export-recursos-csv.js
  ```
- [ ] **3. Revisar e calibrar cenários extremos no motor (`src/services/rotation.js`):**
  - Testar mentalmente e via script cenários típicos de Goiás: solo arenoso + seca + objetivo *segurança hídrica*, solo argiloso + objetivo *lucro/caixa*, e *saúde do solo*.
  - Confirmar que nenhum plano retorna score fora de `25..97` e que as explicações fazem sentido agronômico para soja/milho/sorgo/feijão/braquiária/crotalária no Cerrado.
- [ ] **4. Garantir privacidade absoluta em `src/services/communitySignals.js`:**
  - Confirmar que nenhum número de telefone, JID, nome ou identificador pessoal é gravado em `src/data/community_signals.json` — apenas agregados por município/cultura/objetivo.
- [ ] **5. Rodar a suíte completa de testes sempre antes de cada `git push`:**
  ```powershell
  node scripts/test-rotacao-nasa.js
  node scripts/test_operacional.mjs
  ```
- [ ] **6. Preparar o backup offline da demo:**
  - Garantir que `src/data/nasa_goias_baseline.json` e `recursos-e-dados-nasa/` estejam comitados para o sistema responder em milissegundos mesmo se o Wi-Fi do evento falhar.

---

### Dev 2 — Simulador Web (`/rotacao`), Satélite NASA GIBS & Túnel Público

**Foco:** zero fricção no celular do produtor (regra dos 3 cliques) e visual digno de finalista no telão.

- [ ] **1. Subir o servidor web isolado em modo rápido e inspecionar no celular real:**
  ```powershell
  node -e "import('./src/server.js').then(m => m.startServer())"
  ```
  Abrir no navegador em modo responsivo (390px) em `http://localhost:3000/rotacao`.
- [ ] **2. Expor link público HTTPS temporário para enviar aos produtores de teste:**
  ```powershell
  npx cloudflared tunnel --url http://localhost:3000
  ```
  *(Alternativa caso não use Cloudflare Tunnel: `npx localtunnel --port 3000`)*
  Enviar a URL `https://.../rotacao` imediatamente para o Dev 3 testar no WhatsApp.
- [ ] **3. Validar o mapa NASA GIBS e as camadas visuais em `src/public/rotacao.html`:**
  - Conferir alternância entre `MODIS_Terra_NDVI_8Day` (`Level9`) e `SMAP_L4_Analyzed_Surface_Soil_Moisture` (`Level6`).
  - Conferir troca rápida dos 6 polos goianos no mapa e carregamento sem tela quebrada caso o tile demore.
- [ ] **4. Validar os fluxos críticos da tela `/rotacao`:**
  - Preencher município, solo, cultura atual e objetivo -> clicar em simular -> verificar ranking `#1`, `#2`, `#3` e quadro comparativo com monocultura.
  - Testar botão de baixar CSV (`GET /api/rotacao/csv`) e botão de compartilhar/enviar plano no WhatsApp.
- [ ] **5. Implementar a iteração `v1 → v2` pós-testes (Sprint 3):**
  - Receber os top 2 pontos de confusão observados pelo Dev 3 nas entrevistas de 5 minutos (ex.: rótulo de solo técnico demais, botão pouco visível, ordem da leitura do cartão `#1`).
  - Aplicar melhoria focada apenas em `src/public/rotacao.html` sem alterar contratos de API.

---

### Dev 3 — WhatsApp Zé Agro, Condução da Validação (Thaynara) & Pitch

**Foco:** prova real com produtores goianos e narrativa campeã nos 3 minutos de palco.

- [ ] **1. Conectar o Zé Agro ao WhatsApp de testes:**
  ```powershell
  npm start
  ```
  Abrir `http://localhost:3000/qr` no navegador e parear o aparelho de testes.
- [ ] **2. Validar o fluxo conversacional da tool `planejar_rotacao_nasa` (`src/services/ai.js`):**
  - Enviar áudios e mensagens reais simulando produtor de Rio Verde / Cristalina / Itaguaru (ex.: *"Zé, plantei soja em Rio Verde no solo argiloso e quero proteger a umidade na safrinha, o que eu coloco na rotação?"*).
  - Conferir se a resposta vem em linguagem acessível de WhatsApp, sem jargões técnicos e com indicação clara de sequência de culturas.
- [ ] **3. Executar o Roteiro de 5 Minutos com 3 a 5 produtores/agrônomos reais:**
  - Seguir exatamente o script de [`02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md`](02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md) **sem defender a ideia** — apenas observar onde o produtor trava e fazer perguntas abertas sobre o passado real dele.
  - Enviar o link HTTPS gerado pelo Dev 2 e pedir que a pessoa use por 2 minutos compartilhando a tela ou narrando em voz alta.
- [ ] **4. Registrar as evidências e decidir o corte `v1 → v2`:**
  - Preencher a **Ficha de Evidências** no arquivo `02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md` com citações literais, taxa de entendimento e 1 a 2 fricções reais para o Dev 2/Dev 1 corrigirem.
- [ ] **5. Atualizar e ensaiar o Pitch cronometrado de 3 minutos:**
  - Inserir os números reais da validação no arquivo [`03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md`](03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md) (ex.: *"Validamos com X produtores entre v1 e v2..."*).
  - Cronometrar o ensaio completo: fala + demonstração ao vivo no `/rotacao` + fallback gravado/offline caso o telão caia.

---

## 3. Cronograma Sincronizado em 4 Sprints Curtos

| Sprint | Duração Sugerida | Dev 1 (Dados & Motor) | Dev 2 (Web `/rotacao` & Túnel) | Dev 3 (WhatsApp, Testes & Pitch) | Ponto de Sincronia (Check de 5 min) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Sprint 1 — Base Viva** | 0h – 1h30 | Roda `fetch-nasa-goias.js` + `export-recursos-csv.js` + testes | Sobe `/rotacao` + abre túnel HTTPS público | Pareia WhatsApp em `/qr` + valida fluxo no chat | Link `/rotacao` online + Zé Agro respondendo + testes `EXIT=0` |
| **Sprint 2 — Validação `v1`** | 1h30 – 4h | Revisa pesos e textos agronômicos em `rotation.js` | Monitora logs de acesso/erros e responsividade mobile | Executa 3 a 5 entrevistas de 5 min usando o Kit 02 | Lista priorizada com as top 2 fricções observadas em campo |
| **Sprint 3 — Ajuste `v2`** | 4h – 6h | Ajusta regra/mensagem de manejo se evidenciado + retesta | Aplica melhorias de UI/copy `v1 → v2` em `rotacao.html` | Revalida `v2` com 1–2 produtores e fecha Ficha de Evidências | Commit `v2` testado + números reais preenchidos |
| **Sprint 4 — Ensaio & Entrega** | Últimas 2h | Gera snapshot final offline + checklist técnico NASA | Deixa tela `/rotacao` pronta pro telão + modo backup local | Finaliza texto de `03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md` + 3 ensaios cronometrados | Branch `feat/nasa-space-apps` limpa, empurrada e demo ensaiada em <= 3 min |

---

## 4. Fluxo Git em PowerShell (Para os 3 Trabalharem na Mesma Branch Sem Dor)

Todos trabalham na branch `feat/nasa-space-apps`, sempre **puxando com `--rebase` antes de empurrar** e **comitando apenas os próprios arquivos**.

### Passo inicial (para quem acabou de clonar ou estava em outra branch)
```powershell
git fetch origin
git checkout feat/nasa-space-apps
git pull --rebase origin feat/nasa-space-apps
npm install
```

### Ciclo rápido antes de cada entrega parcial (obrigatório em PowerShell)
> **Atenção:** no PowerShell do Windows, use `;` entre comandos (não use `&&`).

**Exemplo Dev 1:**
```powershell
node scripts/test-rotacao-nasa.js
git pull --rebase origin feat/nasa-space-apps; git add src/services/rotation.js src/services/communitySignals.js scripts/ src/data/ recursos-e-dados-nasa/; git commit -m "feat(motor): calibra pontuacao e atualiza base nasa goias"; git push origin feat/nasa-space-apps
```

**Exemplo Dev 2:**
```powershell
git pull --rebase origin feat/nasa-space-apps; git add src/public/rotacao.html src/server.js; git commit -m "feat(web): melhora clareza do ranking v2 no simulador rotacao"; git push origin feat/nasa-space-apps
```

**Exemplo Dev 3:**
```powershell
git pull --rebase origin feat/nasa-space-apps; git add src/services/ai.js src/services/whatsapp.js "Fases Ideações/2.0/validacao-space-apps/"; git commit -m "docs(validacao): registra evidencias v1-v2 e atualiza roteiro de pitch"; git push origin feat/nasa-space-apps
```

### Regra de Emergência (se 2 pessoas precisarem mexer no mesmo arquivo)
1. Avise no grupo antes de começar (*"Trava rápida em `rotation.js` por 10 min"*).
2. Quem estiver com a trava faz um commit pequeno e dá `git push origin feat/nasa-space-apps`.
3. O outro roda `git pull --rebase origin feat/nasa-space-apps` antes de abrir o prompt no editor.
