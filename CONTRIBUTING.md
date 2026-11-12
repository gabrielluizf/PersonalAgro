# 🤝 Guia de Contribuição — PersonalAgro

Obrigado pelo interesse em contribuir com o **PersonalAgro**! Este documento estabelece os padrões e o fluxo de trabalho para que nossa colaboração seja organizada, produtiva e segura.

---

## 📌 Estado Atual do Projeto: PersonalAgro 2.0

Estamos desenvolvendo ativamente a versão **2.0** do projeto na branch **`v2.0`**.
- Se você é novo no time, leia primeiro o **[Manual de Onboarding](docs/v2.0/ONBOARDING.md)** e o **[Guia de Conexão no GitHub](docs/v2.0/CONECTAR_GITHUB.md)**.
- Todas as novas features e melhorias da v2 devem ser baseadas e enviadas para a branch **`v2.0`**.

---

## 🌿 Estrutura de Branches (Git Flow Simplificado)

| Branch | Propósito | Regra |
|---|---|---|
| `main` | Código estável em produção (v1.x) | Apenas merges autorizados. Nunca commitar diretamente. |
| `v2.0` | Linha principal de desenvolvimento da versão 2.0 | Base para todas as novas branches e PRs. |
| `feature/<nome>` | Nova funcionalidade (ex: `feature/especialista-soja`) | Criada a partir de `v2.0` e mesclada via Pull Request. |
| `fix/<nome>` | Correção de bug (ex: `fix/audio-transcription-delay`) | Criada a partir de `v2.0` e mesclada via Pull Request. |
| `docs/<nome>` | Atualizações e adições na documentação | Criada a partir de `v2.0`. |

---

## 🚀 Como Contribuir em 5 Passos

1. **Sincronize com a branch `v2.0`:**
   ```bash
   git checkout v2.0
   git pull origin v2.0
   ```

2. **Crie uma branch descritiva:**
   ```bash
   git checkout -b feature/sua-feature
   ```

3. **Desenvolva e faça commits seguindo o padrão Conventional Commits:**
   - `feat:` Nova funcionalidade
   - `fix:` Correção de bug
   - `docs:` Alterações na documentação
   - `refactor:` Refatoração de código sem alteração de comportamento
   - `perf:` Melhoria de performance
   - `chore:` Atualizações de dependências, configs ou ferramentas

   *Exemplo:*
   ```bash
   git commit -m "feat(ai): melhora prompt de diagnostico de ferrugem na soja"
   ```

4. **Envie sua branch para o repositório:**
   ```bash
   git push -u origin feature/sua-feature
   ```

5. **Abra um Pull Request no GitHub:**
   - Base branch: **`v2.0`** ⚠️ (não selecione `main` a menos que seja um hotfix da v1).
   - Preencha a descrição do PR detalhando o que foi feito e como testar.
   - Solicite review do `@cauacreis`.

---

## 🛡️ Regras Inegociáveis de Segurança

1. **Credenciais e Chaves de API**:
   - Nunca, sob hipótese alguma, envie chaves da Groq, Gemini, Supabase ou senhas no código.
   - Utilize sempre variáveis de ambiente através do arquivo `.env` (ignorado pelo `.gitignore`).
2. **Sessão do WhatsApp (`auth_info_baileys/`)**:
   - As credenciais de sessão do WhatsApp nunca devem ser commitadas. Elas dão controle total sobre o número conectado.
3. **Privacidade e LGPD**:
   - Números de telefone de produtores e histórico de mensagens são dados sensíveis. Nunca exponha logs ou dados reais em branches públicas.
4. **Respeito aos limites do WhatsApp**:
   - Evite disparos em rajada ou remoção dos delays programados no Baileys para evitar banimentos de número.

---

## 💡 Princípio da Transparência na Interface

Ao desenvolver respostas do bot ou interfaces:
- Mantenha a comunicação com o agricultor natural, empática e acolhedora.
- Nunca exiba termos técnicos ou mensagens internas de infraestrutura para o usuário final (como nomes de modelos, tempos de inferência ou códigos de erro do banco). O feedback deve ser sempre claro e humano.

---

## 📬 Dúvidas?

Converse com a equipe abrindo uma [Issue no GitHub](https://github.com/cauacreis/PersonalAgro/issues) ou fale diretamente com o mantenedor `@cauacreis`.
