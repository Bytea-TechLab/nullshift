# NULL//SHIFT — Official Promotional Website

Website promocional oficial do **NULL//SHIFT**, desenvolvido de forma totalmente independente em `website/` para apresentação comercial e portfólio da **Bytea TechLab** ([byteatechlab.com.br](https://byteatechlab.com.br)).

---

## 1. Arquitetura do Projeto

```text
website/
├── index.html                        # Metadados SEO, Open Graph, Twitter Card, favicon e fontes
├── package.json                      # Dependências isoladas (React 19, TypeScript, Vite, lucide-react)
├── tsconfig.json                     # Configuração TypeScript strict
├── vite.config.ts                    # Build portável com base: './'
├── public/media/                     # Mídias reais do jogo (capturas, concept art, SVG/PNG)
└── src/
    ├── main.tsx                      # Bootstrap React
    ├── App.tsx                       # Composição principal + Lightbox global
    ├── data/gameData.ts              # Fonte única sincronizada com roster.ts, neon09.ts e CHANGELOG.md
    ├── styles/
    │   ├── tokens.css                # Tokens de cor, tipografia e clip-paths chanfrados
    │   └── global.css                # Sistema visual tático, responsividade e prefers-reduced-motion
    ├── components/
    │   ├── Navbar.tsx                # Navegação fixa + menu drawer mobile acessível
    │   ├── HudSectionHeader.tsx      # Cabeçalhos com identificadores diagnósticos (SEC-01..07)
    │   ├── LightboxModal.tsx         # Visualizador ampliado com fechamento por ESC e clique fora
    │   └── Footer.tsx                # Rodapé completo em 4 colunas + créditos Bytea TechLab
    └── sections/
        ├── HeroSection.tsx           # Hero cinematográfico com captura real e telemetria
        ├── OverviewSection.tsx       # Visão geral e pilares técnicos
        ├── FightersSection.tsx       # Dossiê interativo dos 4 lutadores + chefe NULL//OMEGA
        ├── CombatSystemSection.tsx   # Triângulo de defesa, parry de 6 ticks, combos e controles
        ├── GameModesSection.tsx      # 5 modos reais do jogo
        ├── ShowcaseSection.tsx       # Galeria filtrável com Lightbox
        ├── VisualUniverseSection.tsx # As 4 arenas oficiais com paletas reais
        ├── DownloadCenterSection.tsx # Releases, GitHub, build local e Changelog expansível
        └── FinalTransmissionSection.tsx # Chamada final com links oficiais
```

---

## 2. Instalação, Desenvolvimento e Build

```bash
# Entrar na pasta independente do website
cd website

# Instalar dependências
npm install

# Rodar servidor de desenvolvimento (http://localhost:5174)
npm run dev

# Gerar build de produção otimizado (website/dist/)
npm run build

# Pré-visualizar o build de produção (http://localhost:4174)
npm run preview
```

---

## 3. Publicação Independente

O `vite.config.ts` utiliza `base: './'`, permitindo publicar a pasta `website/dist/` em qualquer hospedagem estática (raiz de domínio ou subpasta):
- **Cloudflare Pages / Netlify:** configurar *Root directory* como `website`, *Build command* como `npm run build` e *Output directory* como `dist`.
- **InfinityFree / Hospedagem tradicional:** enviar o conteúdo de `website/dist/` para `htdocs/` (ou subpasta desejada).

---

## 4. Recursos Reais Utilizados (`public/media/`)

- `concept-art-roster.jpg` — Concept art oficial do elenco (VANTA, BASTION, PHASE, ZERO).
- `concept-art-null-omega.jpg` — Concept art exclusiva do chefe final NULL//OMEGA.
- `screenshot-combat-desktop.png` — Captura real de combate desktop com painel de controles.
- `screenshot-hud-v4.png` — Captura real do HUD v4.0 em partida.
- `screenshot-arena-action.png` — Captura real de ação em arena.
- `screenshot-match-duel.png` — Captura real de duelo.
- `favicon.svg`, `og-share.svg` (1200×630) e `icon-256.png` — Identidade visual vetorial e PNG do NULL//SHIFT.

---

## 5. Funcionalidades Implementadas

- Navegação responsiva fixa com drawer mobile e link de acessibilidade *Skip to Content*.
- Dossiê interativo de lutadores com troca de paleta em tempo real, barras segmentadas, passiva, frame data real e Overdrive.
- Seção de Sistema de Combate com Triângulo de Defesa, Parry de 6 ticks, Combos e matriz real de controles.
- Galeria filtrável (*Todos*, *Combate Real*, *Interface & HUD*, *Arte & Identidade*) com modal Lightbox acessível por teclado (`ESC`).
- Seção *Visual Universe* com as 4 arenas reais (`NEON-09`, `AETHER CORE`, `VOID CITADEL`, `NULL SINGULARITY`).
- Download Center conectado ao repositório oficial (`https://github.com/Bytea-TechLab/nullshift`), com tamanhos reais, instruções de build local e Changelog expansível.
- Suporte completo a `prefers-reduced-motion`, navegação por teclado e metadados Open Graph / Twitter Card.

---

## 6. Relatório de Testes e Correções Realizadas

- **Build de produção (`tsc && vite build`):** 0 erros de TypeScript/Vite.
- **Auditoria Visual e Funcional (Navegador Real em `http://localhost:4174/`):**
  - **Desktop (1280×800):** PASS — 0 erros de console, 0 requisições falhas, 10/10 imagens carregadas (HTTP 200), troca dos 5 lutadores validada, filtro e Lightbox validados, acordeão de Changelog validado, links do Footer verificados.
  - **Tablet (768×1024):** PASS — 0 overflow horizontal.
  - **Mobile (390×844) — Defeito encontrado e corrigido:**
    - *Problema detectado:* na primeira auditoria mobile, os cards de `#download` expandiram para `510,5px` devido ao bloco `<pre>` sem `min-width: 0` nos filhos do CSS Grid, e o título `.hero-title` ultrapassou levemente a largura útil de `375px`.
    - *Correção aplicada:* adicionado `min-width: 0` a todos os itens de grid e `.tech-card`, ajustado `clamp(2.15rem, 6.2vw, 5.2rem)` no `.hero-title`, e refinado padding mobile (`.container`, `.download-card`, `.fighter-dossier`). Revalidado após novo build.

---

*NULL//SHIFT — Developed by [Bytea TechLab](https://byteatechlab.com.br). MIT License.*
