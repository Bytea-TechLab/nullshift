<div align="center">

<img src="public/og-share.svg" alt="NULL//SHIFT Banner" width="760" />

# NULL//SHIFT

**Jogo de luta sci-fi 1v1 com simulação determinística a 60 Hz, animação esquelética 2D procedural e áudio sintetizado via Web Audio API.**

[![CI](https://github.com/Bytea-TechLab/nullshift/actions/workflows/ci.yml/badge.svg)](https://github.com/Bytea-TechLab/nullshift/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-00e5ff.svg)](LICENSE)
[![Versão](https://img.shields.io/badge/Vers%C3%A3o-4.0.0-ff1744.svg)](CHANGELOG.md)
[![Bytea TechLab](https://img.shields.io/badge/Bytea%20TechLab-byteatechlab.com.br-7c4dff.svg)](https://byteatechlab.com.br)

</div>

---

## Sobre o Projeto

**NULL//SHIFT** é um jogo de luta 1v1 sci-fi desenvolvido em **TypeScript + HTML5 Canvas** sem spritesheets externos ou arquivos de áudio pesados — toda a renderização pixel art esquelética e toda a trilha sonora/SFX são geradas proceduralmente em tempo real.

- **Jogue Online:** Em breve em [byteatechlab.com.br](https://byteatechlab.com.br) *(pacote web portável disponível em [Releases](https://github.com/Bytea-TechLab/nullshift/releases))*
- **Download Desktop (Windows / Linux / macOS):** [Releases no GitHub](https://github.com/Bytea-TechLab/nullshift/releases)
- **Estúdio:** [Bytea TechLab](https://byteatechlab.com.br)

### Capturas de Tela

<p align="center">
  <img src="press/screenshot-combat-desktop.png" alt="NULL//SHIFT Combate Desktop" width="48%" />
  <img src="press/screenshot-hud-v4.png" alt="NULL//SHIFT HUD v4.0" width="48%" />
</p>

Mais materiais de divulgação e concept art estão disponíveis em [`press/`](press/).

---

## Recursos Principais

- **Simulação Determinística a 60 Hz:** lógica de combate 100% isolada em ticks fixos, com frame data rigorosa e 106 testes automatizados em Vitest.
- **4 Lutadores Únicos + Chefe Final:**
  - **VANTA** — Duelista de plasma, alta velocidade e pressão de katana.
  - **BASTION** — Colosso gravitacional, ataques pesados com Super-Armadura e alto impacto.
  - **PHASE** — Espectro dimensional, mobilidade aérea e teleporte ofensivo.
  - **ZERO** — Artilheiro quântico, controle de espaço e ataques de longo alcance.
  - **NULL//OMEGA** — Chefe final com duas fases no Modo Arcade.
- **4 Arenas Sci-Fi:** cenários paralaxe com iluminação dinâmica, atmosfera e reações a impactos.
- **Sistema de Combate Profundo:**
  - Triângulo de defesa: bloqueio em pé/agachado, rasteira (`LOW`), `OVERHEAD`, agarrão (`Throw` / `Throw Tech`) e barra de guarda (`Guard Break`).
  - Parry de precisão (janela de 6 ticks, dano zero, ganho de energia e punição por erro).
  - Combos terrestres, launchers, combos aéreos, *Ruptura* (burst) e *Overdrive*.
- **Áudio Procedural em Camadas:** trilha sonora adaptativa + SFX multicamada via Web Audio API com compressor e mixagem dinâmica.
- **Multiplataforma:** teclado (1P e 2P local), gamepad e controles touch responsivos no mobile.

---

## Modos de Jogo

1. **Modo Arcade:** 4 estágios progressivos culminando no chefe **NULL//OMEGA**, com epílogos desbloqueáveis e créditos finais.
2. **Combate Rápido vs IA:** escolha seu lutador, arena e nível de dificuldade da IA tática.
3. **Versus Local (1v1):** dois jogadores no mesmo teclado ou com gamepads.
4. **Modo de Treino:** prática livre com visualização de hitboxes, dano, combos e comportamento do manequim.
5. **Perfil, Conquistas & Finais:** estatísticas, troféus e galeria de epílogos salvos localmente.

---

## Controles

### Jogador 1 (Teclado)

| Ação | Tecla |
| :--- | :--- |
| Mover Esquerda / Direita | `A` / `D` |
| Pular / Agachar | `W` / `S` |
| Ataque Leve / Pesado | `J` / `K` |
| Especial / Overdrive | `L` / `O` |
| Bloqueio / Parry | `Shift` / `U` |
| Esquiva / Agarrão | `I` / `J + K` (ou tecla dedicada no HUD) |
| Ataque Aéreo Descendente | No ar: `S + J` ou `S + K` |
| Tela Cheia | `F11` ou `Alt + Enter` |
| Pausar | `Esc` |

> **Jogador 2 (Versus Local):** setas direcionais + teclas numéricas/lado direito (exibidas no painel de controles e configuráveis em **Configurações**).
> **Gamepad:** compatível automaticamente via Gamepad API padrão.
> **Mobile:** controles touch automáticos com botão ULT dedicado.

---

## Como Rodar o Projeto Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 20+ e npm

### Comandos

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento (http://localhost:5173)
npm run dev

# 3. Executar a suíte de testes automatizados (Vitest)
npm test -- --run

# 4. Gerar build de produção (TypeScript + Vite)
npm run build

# 5. Gerar pacote web portável (release/web/ e .zip)
npm run build:web

# 6. Rodar versão desktop Electron em desenvolvimento
npm run desktop:dev

# 7. Empacotar executável Windows (instalador NSIS + portátil)
npm run package:win

# 8. Atualizar versão semântica (package.json + src/core/Credits.ts)
npm run version:bump -- 4.0.1
```

---

## Aviso sobre Executáveis Desktop (Windows / macOS)

Os instaladores gerados na página de Releases não possuem certificado digital pago (*code signing*), o que é comum em projetos independentes e open-source.
- **Windows:** o SmartScreen pode exibir *"O Windows protegeu o computador"*. Clique em **Mais informações** → **Executar assim mesmo**.
- **macOS:** caso utilize o build de macOS, clique com o botão direito no app → **Abrir** para autorizar na primeira execução.
- Todos os artefatos oficiais acompanham um arquivo `SHA256SUMS.txt` para verificação de integridade.

---

## Estrutura de Pastas

```text
NULLSHIFT/
├── .github/            # Workflows de CI/Release e modelos de issue
├── docs/               # Documentação técnica completa (combate, animação, QA, auditoria)
├── electron/           # Wrapper desktop Electron (main.cjs e preload.cjs)
├── press/              # Material de divulgação e PRESENTATION.md
├── public/             # Favicon e imagem Open Graph (1200x630)
├── scripts/            # Scripts de empacotamento web e bump de versão
├── src/
│   ├── ai/             # IA tática e comportamento do chefe
│   ├── animation/      # Motor de animação esquelética 2D
│   ├── app/            # Ponto de entrada e bootstrap
│   ├── arenas/         # Definições e cenários das 4 arenas
│   ├── characters/     # Dados e frame data dos lutadores
│   ├── combat/         # Simulação determinística, hitboxes, combos e defesa
│   ├── core/           # GameEngine, InputManager, SoundSystem, Credits e Save
│   ├── rendering/      # Renderizador pixel art esquelético, efeitos e HUD
│   └── scenes/         # Telas (Title, ModeSelect, Select, Match, Credits, etc.)
├── CHANGELOG.md        # Histórico de versões
├── CREDITS.md          # Créditos completos e licenças de terceiros
├── DEPLOY.md           # Guia de deploy (InfinityFree, Cloudflare Pages, Netlify)
├── GUIA-PUBLICACAO.md  # Passo a passo de publicação no GitHub e hospedagem
└── LICENSE             # Licença MIT
```

---

## Documentação Adicional

- [Créditos e Licenças de Terceiros](CREDITS.md)
- [Guia de Deploy Web e Desktop](DEPLOY.md)
- [Guia Passo a Passo de Publicação](GUIA-PUBLICACAO.md)
- [Material de Apresentação (Portfólio)](press/PRESENTATION.md)
- [Documentação de Gameplay](docs/GAMEPLAY_DOCUMENTATION.md)
- [Documentação de Animação](docs/ANIMATION_DOCUMENTATION.md)
- [Relatório de QA](docs/QA_REPORT.md) e [Auditoria Final](docs/FINAL_AUDIT.md)
- [Problemas Conhecidos](docs/KNOWN_ISSUES.md)

---

## Roadmap Curto

- [ ] Especiais por comandos direcionais (motions: meia-lua, DP) e sistema dedicado de projéteis (v4.1).
- [ ] Modo Sobrevivência e gravação/reprodução no Modo Treino.
- [ ] Ranking local de Time Attack no Arcade.

---

## Licença, Créditos e Contato

- **Licença:** [MIT License](LICENSE) — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab).
- **Autor:** Mateus Felipe Mendes Cordeiro (Mateus Mendes) — [Bytea TechLab](https://byteatechlab.com.br)
- **Desenvolvimento:** criado por Mateus Mendes / Bytea TechLab com desenvolvimento assistido por IA (Antigravity e Claude). Concept art dos lutadores produzida com Nano Banana 3. Veja [CREDITS.md](CREDITS.md).
- **Contato:** [byteatechlab.com.br](https://byteatechlab.com.br) | [GitHub Issues](https://github.com/Bytea-TechLab/nullshift/issues)

---

## English Summary

**NULL//SHIFT** is a 1v1 sci-fi fighting game built with TypeScript, HTML5 Canvas, a deterministic 60 Hz simulation engine, procedural 2D skeletal pixel art animation, and layered Web Audio API synthesis.

- **Features:** 4 unique fighters (VANTA, BASTION, PHASE, ZERO) + final boss NULL//OMEGA, 4 sci-fi arenas, Arcade/Versus/Training/Quick Match modes, standing/crouching guard triangle (lows, overheads, throws, throw tech, guard break), 6-tick precision parry, and keyboard/gamepad/touch support.
- **Run locally:** `npm install` → `npm run dev` (or `npm test -- --run` and `npm run build`).
- **License:** MIT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro ([Bytea TechLab](https://byteatechlab.com.br)).
