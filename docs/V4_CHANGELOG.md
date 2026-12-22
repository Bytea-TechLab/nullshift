# NULL//SHIFT v4.0.0 — Changelog & Design Decisions

## Resumo das Fases Entregues

### Fase 1: Game Feel e Impacto Visual
- **Screen Shake Direcional & Intensidade Configurável** (`EffectsManager.ts`, `SettingsScene.ts`, `SaveManager.ts`): `triggerScreenShake(intensity, dirX, dirY)` com opção de `0% (Desligado)`, `50%` e `100%` persistida.
- **Partículas Continuam Durante Hitstop**: partículas e shake direcional mantêm movimento durante freeze frames de impacto.
- **VFX Distintos por Resultado**: `spawnParryFlash` (cruz cristalina + anel duplo), `spawnBlockImpact` (azul/chip), `spawnArmorAbsorb` (âmbar) e poeira em Hard Knockdown.
- **Flash de Silhueta Clara (2 frames) + Feedback de Estado no Corpo** (`SpriteGenerator.ts`): silhueta branca curta no impacto + auras corporais para Overdrive Pronto (`100` energia), Vida Crítica (`< 25%`), Super-Armadura ativa e Blockstun.
- **Detecção de `PUNISH!` + Números de Dano por Categoria** (`CombatSystem.ts`, `MatchScene.ts`): cores distintas para dano normal (`#ff4444`), dano escalonado (`#ff9966`), chip (`#66ccff`), `COUNTER!` (`#ffcc00`) e `PUNISH!` (`#00ffaa`).

### Fase 2: Áudio com Peso (Web Audio API)
- **Mixagem com Compressor no Bus Principal + Music Ducking** (`SoundSystem.ts`): `DynamicsCompressorNode` previne saturação/clipping e `duckMusic()` reduz suavemente a música durante Super-Flash e K.O.
- **Volumes Separados Persistentes**: `Geral`, `Música`, `Efeitos` e `Interface` configuráveis em `SettingsScene.ts` e salvos em `SaveManager.ts`.
- **Novos SFX + Variação Orgânica de Pitch + Escalonamento por Combo**: `whoosh_light`, `whoosh_heavy`, `throw_grab`, `throw_tech`, `punish_impact`, `ui_back`, além de leve elevação de tom conforme o combo cresce.
- **Decisão registrada (Vocalizações)**: vocalizações humanas sintetizadas por osciladores simples foram intencionalmente deixadas de fora para não comprometer a qualidade sonora com timbres robóticos, conforme diretiva da Fase 2.

### Fase 3: Mecânicas de Combate e Profundidade
- **Agarrão (`THROW`, tecla `V` P1 / `B` P2) e Quebra de Agarrão (`THROW TECH`)**: agarrão de 6 frames de startup (115 dano, ignora bloqueio e parry, 18 frames de recovery punível em whiff) com janela de tech (`throwTechWindowTicks`) que anula o dano e afasta os lutadores.
- **Guarda Alta/Baixa (`Overhead` vs `Low`)**: `crouch_light` (`low`) abre bloqueio em pé (`ABERTO (BAIXO)!`); ataques aéreos (`overhead`) abrem bloqueio agachado (`ABERTO (AÉREO)!`).
- **Custo de Risco do Ruptura em Hitstun**: elevado de `50` para `65` energia durante `HITSTUN` (mantendo `50` em neutro) para que escapar de combos tenha risco estratégico real.
  - *Justificativa de atualização de 2 testes legados* (`combat.test.ts:147` e `animation_and_combat_reconstruction.test.ts:375`): atualizados para iniciar com `65` e `75` energia em `HITSTUN` refletindo a nova regra de balanceamento.
- **Remapeamento de Teclas P1** (`InputManager.ts`, `SettingsScene.ts`, `SaveManager.ts`): permite remapear o comando de Agarrão P1 com persistência automática.
- **Ghosting em Teclados Comuns (Nota Técnica)**: em teclados de membrana 2KRO/3KRO, segurar `W+A+F+G` ou `S+D+R+G` simultaneamente pode sofrer bloqueio de matriz; por isso Overdrive possui tecla dedicada (`Q` P1 / `Y` P2) e Agarrão possui tecla dedicada (`V` P1 / `B` P2), evitando dependência de acordes de 3+ teclas.

### Fase 4: Interface Baseada nas Referências Visuais
- **TitleScene** (Ref. 1): layout heroico assimétrico com título à esquerda, botão cápsula `[ ▶ INICIAR COMBATE → ]`, preview animado de VANTA à direita e faixa inferior com cards das 4 arenas.
- **CharacterSelectScene** (Ref. 3): preview ampliado de P1 (esquerda) e P2/IA (direita) com placas chanfradas, grade central 2x2 e seletor de arena centralizado.
- **HUD de Combate** (Ref. 4): retratos estilizados nos cantos superiores, barras de vida chanfradas com ghost bar, timer central com moldura dupla e pulso na barra de energia em 50 e 100.
- **Transições de Cena** (`GameEngine.ts`): corte estilizado com linha de varredura ciano (`transitionTicks`) em vez de cortes secos.

### Fase 5 & Escopo Conservador
- **Implementado**: leitura ao vivo de **Frame Advantage (`ADV: +Xf / -Xf`)** no Modo Treino (`MatchScene.ts`), além de benchmark de balanceamento de 18 rounds em `v4_championship_systems.test.ts`.
- **Intencionalmente deixado fora desta entrega** (para preservar estabilidade e foco sem inflar escopo): Tutorial interativo guiado, Modo Sobrevivência, Gravação/Reprodução de Manequim, Time Attack e 5º lutador (marcados como opcionais na Fase 5).

## Resultados de Validação
- **Vitest**: **12/12 suítes, 99/99 testes aprovados**.
- **Build (`tsc && vite build`)**: 0 erros TypeScript (`dist/assets/index-*.js`, ~208 kB / 52.5 kB gzip).
