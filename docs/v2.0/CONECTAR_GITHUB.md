# 🔗 Como Conectar Colaboradores no GitHub — PersonalAgro

Este guia explica detalhadamente o passo a passo para conectar novos colaboradores ao repositório do **PersonalAgro** no GitHub (`https://github.com/cauacreis/PersonalAgro`).

O guia é dividido em duas partes:
1. **[Para o Dono do Repositório](#-parte-1-para-o-dono-do-repositório-cauã)**: como convidar pessoas e gerenciar acessos.
2. **[Para o Colaborador Convidado](#-parte-2-para-o-colaborador-convidado)**: como aceitar o convite, configurar o Git e clonar o projeto.

---

## 👑 Parte 1: Para o Dono do Repositório (Cauã)

Para liberar acesso de escrita a um novo membro da equipe:

### 1.1 Acessar a página de colaboradores
1. Abra o repositório no navegador: [github.com/cauacreis/PersonalAgro](https://github.com/cauacreis/PersonalAgro)
2. No menu superior direito do repositório, clique na aba **⚙️ Settings** (Configurações).
3. Na barra lateral esquerda, na seção **Access**, clique em **Collaborators** (Colaboradores).
   *(O GitHub pode solicitar que você confirme sua senha ou autenticação 2FA).*

### 1.2 Convidar o colaborador
1. Na caixa "Manage access", clique no botão verde **"Add people"**.
2. No campo de busca, digite:
   - O **nome de usuário do GitHub** do colaborador (ex: `fulanodev`); ou
   - O **e-mail** vinculado à conta do GitHub da pessoa.
3. Selecione o usuário correto na lista e clique em **"Add [usuário] to this repository"**.
4. Por padrão, em repositórios pessoais, o colaborador receberá permissão de **Write** (Push/Pull direto e criação de branches).

> [!TIP]
> **Link direto para o colaborador:**
> Assim que você enviar o convite, além de receber um e-mail do GitHub, o colaborador pode aceitar imediatamente acessando o link direto:
> `https://github.com/cauacreis/PersonalAgro/invitations`

---

### 1.3 (Recomendado) Proteger as branches `main` e `v2.0`
Para evitar que alguém sobrescreva o código principal sem querer ou dê force push:
1. No menu **Settings** do repositório, vá em **Branches**.
2. Clique em **Add branch protection rule**.
3. Em **Branch name pattern**, digite `v2.0` (e repita depois para `main`).
4. Marque as opções recomendadas:
   - ✅ **Require a pull request before merging** (Exigir PR para integrar código).
   - ✅ **Require review from code owners or peers** (opcional: exige aprovação de 1 membro).
   - ✅ **Do not allow bypassing the above settings** (aplica a regra a todos).
5. Clique em **Create** / **Save changes**.

---

## 💻 Parte 2: Para o Colaborador Convidado

Se você acabou de ser convidado para colaborar no PersonalAgro, siga estes passos:

### 2.1 Aceitar o convite no GitHub
Você tem duas formas de aceitar o convite:
- **Forma 1 (E-mail)**: Verifique sua caixa de entrada do e-mail cadastrado no GitHub. Procure por um e-mail com o título *"cauacreis invited you to cauacreis/PersonalAgro"* e clique em **View invitation** > **Accept invitation**.
- **Forma 2 (Link direto)**: Estando logado no seu GitHub, acesse diretamente:
  👉 [https://github.com/cauacreis/PersonalAgro/invitations](https://github.com/cauacreis/PersonalAgro/invitations)
  Clique em **Accept invitation**.

---

### 2.2 Configurar sua autenticação Git (se ainda não tiver)

O GitHub **não aceita mais a senha da conta** via terminal para dar push. Você deve usar **SSH** (recomendado) ou **Personal Access Token (PAT)**.

#### Opção A: Usando Chave SSH (Mais simples e definitiva)
1. Verifique se você tem uma chave SSH gerada no terminal:
   ```bash
   cat ~/.ssh/id_ed25519.pub || cat ~/.ssh/id_rsa.pub
   ```
2. Se não tiver, gere uma:
   ```bash
   ssh-keygen -t ed25519 -C "seu-email@exemplo.com"
   # Pressione Enter para confirmar o local padrão
   ```
3. Copie o conteúdo da chave pública gerada:
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```
4. No GitHub, vá em **Settings** (seu perfil) > **SSH and GPG keys** > **New SSH key**.
5. Cole a chave e salve.

#### Opção B: Usando Personal Access Token (HTTPS)
1. No GitHub, vá no seu perfil > **Settings** > **Developer Settings** > **Personal access tokens** > **Tokens (classic)**.
2. Clique em **Generate new token (classic)**.
3. Dê um nome (ex: `Meu Note - PersonalAgro`), defina a validade e marque a caixa **`repo`** (Full control of private repositories).
4. Clique em **Generate token** e copie o código gerado (`ghp_xxxxxxxxxxxx`).
5. Quando o Git pedir senha no terminal, cole esse token.

---

### 2.3 Clonar o Repositório na sua Máquina

Abra o terminal na pasta onde você guarda seus projetos e execute:

**Se configurou SSH (recomendado):**
```bash
git clone git@github.com:cauacreis/PersonalAgro.git
cd PersonalAgro
```

**Se preferir HTTPS:**
```bash
git clone https://github.com/cauacreis/PersonalAgro.git
cd PersonalAgro
```

---

### 2.4 Acessar a branch `v2.0`

O desenvolvimento ativo da versão 2.0 ocorre na branch `v2.0`:
```bash
# Busca as branches do servidor
git fetch origin

# Troca para a branch v2.0
git checkout v2.0
```

Para verificar se está tudo certo:
```bash
git branch
# Deve mostrar: * v2.0
```

---

### 2.5 Como enviar suas alterações (Fluxo de Trabalho)

Nunca envie commits diretamente na `main` ou na `v2.0`. Sempre use branches de funcionalidade:

1. **Crie sua branch a partir da `v2.0`:**
   ```bash
   git checkout v2.0
   git pull origin v2.0
   git checkout -b feature/minha-melhoria
   ```

2. **Faça suas alterações e commit:**
   ```bash
   git status
   git add .
   git commit -m "feat: descricao clara do que foi feito"
   ```

3. **Envie sua branch para o GitHub:**
   ```bash
   git push -u origin feature/minha-melhoria
   ```

4. **Abra um Pull Request:**
   - Acesse o GitHub em [github.com/cauacreis/PersonalAgro](https://github.com/cauacreis/PersonalAgro).
   - Clique em **Compare & pull request**.
   - **IMPORTANTE:** Certifique-se de que a **base branch** está definida como `v2.0` (e não `main`).
   - Descreva o que você fez e solicite o review do `@cauacreis`.

---

## ❓ Resolução de Problemas Frequentes

| Problema | Causa | Como Resolver |
|---|---|---|
| `fatal: repository not found` ou `access denied` | O colaborador ainda não aceitou o convite ou a URL está errada | Acesse `https://github.com/cauacreis/PersonalAgro/invitations` e clique em aceitar |
| `Support for password authentication was removed` | Tentou usar a senha comum do GitHub no terminal | Crie um **Personal Access Token** em Developer Settings ou configure uma chave SSH |
| `Permission denied (publickey)` | Chave SSH não está associada à sua conta do GitHub | Adicione sua chave pública em **Settings > SSH and GPG keys** no GitHub |
| `remote: Protected branch hook declined` | Tentou dar `git push` direto em `main` ou `v2.0` protegidas | Crie uma branch (`git checkout -b feature/...`) e envie via Pull Request |
