# Guia de Deploy — NULL//SHIFT

Este documento explica como hospedar a versão online do **NULL//SHIFT** (InfinityFree, Cloudflare Pages e Netlify) e como lidar com a distribuição dos executáveis desktop.

---

## 1. Gerando o Pacote Web Portável

O projeto usa `base: './'` no Vite (`vite.config.ts`), portanto o build funciona tanto na **raiz de um domínio**, quanto em uma **subpasta** (ex.: `/nullshift/`) ou aberto localmente.

```bash
npm run build:web
```

Esse comando gera:
- `release/web/` — pasta pronta para envio direto.
- `release/NULL-SHIFT-v4.0.0-web.zip` — pacote compactado para backup ou Release.
- `release/web-SHA256SUMS.txt` — hash SHA-256 para verificação de integridade.

---

## 2. Deploy no InfinityFree (Hospedagem Gratuita)

### Limites confirmados na documentação oficial do InfinityFree
- **Tamanho máximo por arquivo:** **1 MB** para arquivos `.html`, `.php` e `.js`; **10 kB** para `.htaccess`; **10 MB** para demais arquivos. Arquivos maiores são removidos automaticamente pelo servidor.
- **Pasta obrigatória:** todos os arquivos devem ser enviados para dentro da pasta **`htdocs/`** (ex.: `htdocs/` ou `seusite.com/htdocs/`). Arquivos fora de `htdocs/` são deletados automaticamente.
- **Limite de inodes (arquivos + pastas):** cerca de **30.000 a 80.000** dependendo do servidor.
- **Compatibilidade do NULL//SHIFT:** o build completo possui cerca de 5 arquivos e ~225 KB no total (bundle JS ~217 KB), ficando muito abaixo de todos os limites e dispensando `.htaccess` ou banco de dados.
- **Não confirmado na documentação consultada:** detalhes sobre injeção de scripts/anúncios em subdomínios gratuitos podem variar conforme o plano/período da conta; teste a URL final em aba anônima após publicar.

### Passo a passo via Gerenciador de Arquivos (ou FTP / FileZilla)
1. Gere o pacote localmente com `npm run build:web`.
2. Acesse o painel do InfinityFree → sua conta de hospedagem → **File Manager** (ou conecte via FileZilla usando os dados FTP da conta).
3. Abra a pasta **`htdocs/`**.
   - Se quiser hospedar na raiz do domínio/subdomínio, envie o conteúdo de `release/web/` diretamente para `htdocs/`.
   - Se quiser hospedar em uma subpasta (ex.: `/nullshift/`), crie `htdocs/nullshift/` e envie para lá.
4. **Importante:** envie os arquivos **descompactados** (`index.html`, `favicon.svg`, `og-share.svg` e a pasta `assets/`). Não dependa de extrair `.zip` no servidor.
5. Acesse a URL no navegador e valide:
   - Tela de carregamento aparece e some automaticamente.
   - Ao clicar ou pressionar qualquer tecla na tela inicial, o áudio Web Audio API ativa normalmente.
   - Menu, partida, tela cheia (`F11`) e links de créditos funcionam.

---

## 3. Plano B: Cloudflare Pages ou Netlify (Recomendado se quiser HTTPS + CI automático)

### Opção A — Cloudflare Pages
1. Crie uma conta em [pages.cloudflare.com](https://pages.cloudflare.com).
2. Clique em **Workers & Pages** → **Create** → **Pages** → **Connect to Git** (ou **Direct Upload** enviando a pasta `release/web/`).
3. Se conectar ao GitHub:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** `20` (variável `NODE_VERSION=20`)
4. Clique em **Save and Deploy**. A cada `git push`, o site atualiza sozinho com HTTPS automático.

### Opção B — Netlify
1. Acesse [app.netlify.com](https://app.netlify.com).
2. **Arrastar e soltar (mais rápido):** vá em **Sites** → arraste a pasta `release/web/` para a área de upload.
3. **Ou via GitHub:** **Add new site** → **Import an existing project** → selecione o repositório:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`

---

## 4. Executáveis Desktop (Electron) e Avisos de Segurança

Os executáveis são gerados com **Electron + electron-builder** (`npm run package:win` localmente ou via workflow `.github/workflows/release.yml` para Windows, Linux e macOS).

### Aviso importante sobre assinatura de código (Code Signing)
Instaladores independentes sem certificado digital pago disparam avisos de segurança do sistema operacional — isso é esperado:

- **Windows (SmartScreen):** exibe *"O Windows protegeu o computador / Aplicativo não reconhecido"*.
  - Como prosseguir: clique em **Mais informações** → **Executar assim mesmo**.
- **macOS (Gatekeeper):** exibe *"não pode ser aberto porque o desenvolvedor não pôde ser verificado"*.
  - Como prosseguir: clique com o botão direito no aplicativo → **Abrir** → confirmar **Abrir**.

### Verificando integridade com SHA-256
No Windows PowerShell:
```powershell
Get-FileHash .\NULL-SHIFT-v4.0.0-windows-setup.exe -Algorithm SHA256
```
Compare o valor retornado com o arquivo `SHA256SUMS.txt` anexado na página da Release no GitHub.
