# Changelog

Todas as mudanças notáveis do **NULL//SHIFT** são documentadas neste arquivo.
O formato segue o padrão [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto adota [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [4.0.0] - 2026-12-22

### Adicionado
- **Triângulo de Defesa (Leitura de Bloqueio):** bloqueio em pé e agachado, golpes `HIGH`, `MID`, `LOW` (rasteira) e `OVERHEAD`, além de agarrão (`Throw`) com quebra de agarrão (`Throw Tech`, janela de 10 ticks) e Barra de Guarda (`Guard Gauge`) com *Guard Break*.
- **Parry de Precisão:** janela reduzida para 6 ticks (`PARRY_WINDOW_TICKS = 6`), punição por erro de timing (*whiff recovery*), dano zero no parry perfeito e feedback audiovisual exclusivo.
- **Ataques Básicos Completos:** ataque aéreo descendente (`AERIAL_DOWN`), agachado leve e pesado (rasteira), overhead em pé por lutador e aéreos direcionais.
- **Game Feel & Impacto v4.0:** hitstop em escala por tipo de golpe, screen shake direcional configurável, flash de impacto no corpo, números flutuantes de dano, câmera dinâmica com zoom/slow-mo no K.O., rastros de arma e indicadores de Counter-Hit e Punish.
- **Áudio em Camadas (Web Audio API):** síntese multicamada (transiente, corpo, sub grave), sons distintos por tipo de impacto/defesa/parry/agarrão, compressor no bus principal, ducking no Super-Flash/K.O. e controles separados de volume (música, SFX e interface).
- **HUD & Interface Renovados:** barras de vida com perda atrasada, barra de guarda contextual, barra de energia com pulso em 50/100, transições estilizadas entre cenas e suporte a tela cheia (`F11` / `Alt+Enter`).
- **Créditos, Autoria & Empacotamento:** `src/core/Credits.ts` (fonte única), `CreditsScene` no menu e ao final do Arcade, licença MIT (`LICENSE`), `CREDITS.md`, favicon/OG image, empacotamento web portável (`release/web/`), executável desktop via Electron e pipelines GitHub Actions (CI e Release).

### Alterado
- IA tática (`CPUFighterAI`) atualizada para utilizar e se defender de rasteiras, overheads e agarrões em todas as dificuldades, incluindo a Fase 2 do chefe **NULL//OMEGA**.
- Painel permanente de controles no PC e overlay touch atualizados com agarrão e ataque aéreo descendente.
- Documentação técnica organizada na pasta `docs/`.

## [3.0.0] - 2026-12-22

### Adicionado
- Sistema de combos expandido (rotas terrestres, launchers, combos aéreos, rotas exclusivas por lutador e proteção anti-infinito).
- Painel permanente de controles no PC (com opção de minimizar/ocultar) e guia de combos no menu de pausa.
- Modo Arcade completo com 4 estágios, chefe final **NULL//OMEGA**, epílogos desbloqueáveis e salvamento local de progresso.
- Modo Treino interativo com visualização de hitboxes, dano, combo e comportamento do manequim.
- Motor de animação esquelética 2D com 4 lutadores distintos (**VANTA**, **BASTION**, **PHASE**, **ZERO**) e 4 arenas sci-fi.
- Suíte de testes automatizados em Vitest garantindo determinismo a 60 Hz.
