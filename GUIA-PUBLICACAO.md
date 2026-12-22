# Guia Passo a Passo de Publicação — NULL//SHIFT

Este guia foi escrito para acompanhar você do zero até ter o **NULL//SHIFT** publicado no **GitHub**, com **executáveis para download** e **versão online jogável**.

---

## 1. Preparação Inicial (GitHub, Git e Segurança)

### 1.1. Criar conta no GitHub e ativar 2FA
1. Acesse [github.com](https://github.com) e crie sua conta (ou entre na existente).
2. Ative a **Autenticação em Dois Fatores (2FA)**:
   - Vá em **Settings** → **Password and authentication** → **Two-factor authentication**.
   - Use um aplicativo autenticador (Google Authenticator, Microsoft Authenticator ou Authy) e salve os códigos de recuperação em local seguro.

### 1.2. Verificar Git e Node.js no Windows
Abra o **PowerShell** e confirme se estão instalados:
```powershell
git --version
node -v
npm -v
```
Se algum comando não existir, instale por [git-scm.com](https://git-scm.com/download/win) e [nodejs.org](https://nodejs.org/) (versão LTS).

### 1.3. Configurar nome e e-mail privado (noreply) no Git
Para não expor seu e-mail pessoal no histórico público de commits:
1. No GitHub, vá em **Settings** → **Emails**.
2. Marque **"Keep my email addresses private"** e copie o endereço no formato `12345678+seuusuario@users.noreply.github.com`.
3. Configure no PowerShell:
```powershell
git config --global user.name "Mateus Mendes"
git config --global user.email "SEU_EMAIL_NOREPLY@users.noreply.github.com"
git config --global init.defaultBranch main
```

---

## 2. Autenticação Segura no GitHub (Windows)

### Opção Recomendada: GitHub CLI (`gh`)
1. Instale o GitHub CLI em [cli.github.com](https://cli.github.com/) (ou via `winget install --id GitHub.cli`).
2. Faça login de forma segura pelo navegador:
```powershell
gh auth login
```
Escolha: **GitHub.com** → **HTTPS** → **Yes** (autenticar Git com credenciais do GitHub) → **Login with a web browser**.

### Alternativa: Git Credential Manager (já vem com o Git para Windows)
Ao rodar `git push` pela primeira vez, uma janela oficial do GitHub abrirá no navegador para você autorizar sem precisar digitar senhas no terminal.

### Regras de Ouro sobre Tokens (PAT)
- **Nunca** cole tokens ou senhas em arquivos do projeto, no código, no README ou em mensagens de chat.
- Se precisar criar um *Personal Access Token* (Fine-grained), dê permissão apenas ao repositório do NULL//SHIFT e defina data de expiração.
- **Como revogar acesso a qualquer momento:** GitHub → **Settings** → **Developer settings** → **Personal access tokens** (ou **Applications → Authorized OAuth Apps**) → **Revoke**.

---

## 3. Enviar o Código para o GitHub (Primeiro Push)

> As URLs do repositório `https://github.com/Bytea-TechLab/nullshift` já estão configuradas em `package.json`, `README.md`, `src/core/Credits.ts`, `CREDITS.md` e `press/PRESENTATION.md`. Assim que publicar a hospedagem online, basta atualizar o link de "Jogue Online" nesses arquivos.

### Opção A — Usando o GitHub CLI (`gh`, mais simples)
Na pasta `c:\Users\freef\Pastas\NULLSHIFT`:
```powershell
git status
gh repo create nullshift --public --source=. --remote=origin --push
```

### Opção B — Criando o repositório pelo site do GitHub
1. No GitHub, clique em **+** → **New repository**.
2. Nome: `nullshift` | Visibilidade: **Public**.
3. **Não** marque "Add a README", ".gitignore" ou "license" (eles já existem no projeto!).
4. Clique em **Create repository** e rode no PowerShell:
```powershell
git remote add origin https://github.com/SEU_USUARIO/nullshift.git
git branch -M main
git push -u origin main
```

---

## 4. Segurança Recomendada no Repositório

Depois do primeiro push, acesse o repositório no GitHub → **Settings**:
1. **Branches → Branch protection rules** (para `main`): exija que os checks do workflow `CI` passem antes de fazer merge de Pull Requests.
2. **Code security and analysis**: ative **Dependabot alerts** e **Secret scanning** (gratuitos para repositórios públicos).

---

## 5. Publicar a Primeira Release (Web ZIP + Executáveis Windows/Linux/macOS)

O repositório já possui automação em `.github/workflows/release.yml`. Quando você envia uma tag começando com `v`, o GitHub compila automaticamente o pacote web e os executáveis para Windows, Linux e macOS, gera `SHA256SUMS.txt` e cria a página de Release:

```powershell
git tag v4.0.0
git push origin v4.0.0
```

Acompanhe o progresso na aba **Actions** do seu repositório. Ao terminar, a Release aparecerá na aba **Releases** com todos os downloads prontos.

---

## 6. Publicar a Versão Online

### 6.1. No InfinityFree
1. Rode localmente:
   ```powershell
   npm run build:web
   ```
2. Acesse o painel do InfinityFree → **File Manager** (ou conecte via FileZilla).
3. Entre na pasta **`htdocs/`** (nunca envie fora de `htdocs/`, pois o servidor apaga automaticamente).
4. Envie todo o conteúdo **descompactado** de `release/web/` (`index.html`, `favicon.svg`, `og-share.svg` e a pasta `assets/`).

### 6.2. Configurando um Subdomínio (`nullshift.byteatechlab.com.br`)
Se o domínio `byteatechlab.com.br` estiver gerenciado no Cloudflare, Registro.br ou painel da hospedagem:
- **No Cloudflare Pages / Netlify:** adicione `nullshift.byteatechlab.com.br` como *Custom Domain* e crie o registro DNS **CNAME** apontando `nullshift` para o endereço fornecido pela plataforma (ex.: `nullshift.pages.dev`).
- **No InfinityFree:** adicione o subdomínio no painel do InfinityFree e crie o registro DNS **CNAME** ou **A** conforme o IP/destino informado pelo painel deles. A propagação DNS costuma levar de alguns minutos a algumas horas.

### 6.3. Plano B (Cloudflare Pages ou Netlify)
Consulte o passo a passo completo em [`DEPLOY.md`](DEPLOY.md) — ambos oferecem HTTPS gratuito e atualização automática a cada `git push`.

---

## 7. Checklist Pós-Publicação

- [ ] Link da versão online atualizado no `README.md` e em `press/PRESENTATION.md` após o deploy.
- [ ] A aba **Actions** do GitHub mostrou o workflow `CI` verde (testes + build).
- [ ] A Release `v4.0.0` contém o `.zip` web, os executáveis e o `SHA256SUMS.txt`.
- [ ] A versão online abre em aba anônima no PC e no celular sem erros no console (`F12`).
- [ ] O áudio inicia ao clicar/teclar na tela inicial e o link `byteatechlab.com.br` abre em nova aba.
- [ ] O link da versão online e do GitHub foram adicionados na página de apresentação em `byteatechlab.com.br`.

---

## 8. Como Atualizar o Jogo no Futuro

Sempre que fizer melhorias e quiser lançar uma nova versão (ex.: `4.0.1` ou `4.1.0`):

```powershell
# 1. Atualizar a versão automaticamente no package.json e em src/core/Credits.ts
npm run version:bump -- 4.0.1

# 2. Adicionar as novidades no CHANGELOG.md
# 3. Rodar testes e build
npm test -- --run
npm run build

# 4. Commitar e enviar
git add .
git commit -m "chore(release): v4.0.1"
git push origin main

# 5. Criar a tag para disparar a nova Release automática
git tag v4.0.1
git push origin v4.0.1
```
