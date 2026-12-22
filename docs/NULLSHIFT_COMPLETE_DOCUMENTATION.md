# NULL//SHIFT (v3.0.0) — Documentação Completa Unificada

Este arquivo reúne toda a documentação oficial do projeto **NULL//SHIFT v3.0.0** em um único documento.

## Sumário
1. [Visão Geral e Comandos](#1-visão-geral-e-comandos)
2. [Relatório de Produção e Arquitetura](#2-relatório-de-produção-e-arquitetura)
3. [Documentação de Gameplay, Combos e Controles](#3-documentação-de-gameplay-combos-e-controles)
4. [Documentação do Sistema de Animação Esquelética](#4-documentação-do-sistema-de-animação-esquelética)
5. [Relatório de QA e Testes](#5-relatório-de-qa-e-testes)
6. [Auditoria Independente Final](#6-auditoria-independente-final)
7. [Problemas Conhecidos e Limitações](#7-problemas-conhecidos-e-limitações)

---

## 1. Visão Geral e Comandos

Jogo de luta sci-fi 1v1 & Arcade em TypeScript + HTML5 Canvas (renderização Full HD / HiDPI até `1920x1080` sobre espaço lógico `480x270`) com motor de animação esquelética articulada 2D, 4 lutadores únicos, 4 arenas cinematográficas, IA tática multi-dificuldade, sistema de Overdrive e áudio procedural adaptativo.

```bash
# Instalar dependências
npm install

# Executar em modo de desenvolvimento
npm run dev

# Executar suíte completa de testes (Vitest — 92 testes)
npm test

# Compilar TypeScript e gerar build de produção
npm run build

# Visualizar build de produção localmente
npm run preview
```

---

## 2. Relatório de Produção e Arquitetura

### Resumo Executivo
O **NULL//SHIFT** evoluiu de um protótipo de combate 1v1 para um jogo de luta sci-fi completo (v3.0.0), com motor de animação esquelética articulada 2D, 4 lutadores com identidades visuais e passivas distintas, 4 arenas cinematográficas (incluindo a arena de chefe `NULL SINGULARITY`), Modo Arcade de 4 estágios com chefe final `NULL//OMEGA` e finais narrativos exclusivos, IA tática multi-dificuldade, sistema de Overdrive com Super-Flash cut-in, áudio procedural adaptativo com 6 temas musicais, salvamento persistente com conquistas, painel permanente de controles no PC e validação automatizada + visual ao vivo no navegador.

### Sistemas Implementados
1. **Motor Esquelético Articulado 2D** (`src/animation/`): Forward Kinematics (`PoseEvaluator.ts`), proporções anatômicas individuais (`SkeletonTypes.ts`), biblioteca de clipes com overrides por personagem (`AnimationLibrary.ts`), cross-fade suave e ground-foot clamping (`AnimationController.ts`).
2. **Renderização Articulada HiDPI / Full HD** (`src/rendering/PixelCharacterRenderer.ts`, `SpriteGenerator.ts`, `GameEngine.ts`): membros articulados com contorno escuro `1px`, sombreamento metálico em 3 tons, armas ancoradas na mão, motion smear sincronizado e buffer de canvas nativo até `1920x1080`.
3. **Combate Profundo & Coreografia** (`src/combat/`): frame data real (`hitstunDuration`, `blockstunTicks`), 2-hit Light Target Chain (`light_chain_active`), lançadores com jump-cancel, finalizadores aéreos (`AERIAL_HEAVY`), Super-Armadura (BASTION), duplo salto/teleporte e Dodge-Cancel (PHASE), chip perfurante (ZERO), Momentum de Plasma (VANTA), Overdrives (100 energia) e Style Rank (`C` até `NULL//S`).
4. **Modo Arcade & Chefe Final** (`src/modes/ArcadeMode.ts`, `src/scenes/ArcadeEndingScene.ts`): 4 estágios progressivos culminando em `NULL//OMEGA` na arena `NULL SINGULARITY`, pontuação final, ranking e epílogos exclusivos por personagem.
5. **IA Tática Multi-Dificuldade** (`src/ai/CPUFighterAI.ts`): perfis `TÁTICO`, `VETERANO` e `PROTOCOLO ZERO` (mais Fase 2 Overclock para `NULL//OMEGA`) com espaçamento por personagem, parry, bloqueio, esquiva, anti-aéreo, punição de whiff, confirmação de combos terrestres/aéreos e escape por Ruptura.
6. **Persistência, Estatísticas & Conquistas** (`src/core/SaveManager.ts`, `src/scenes/ProfileScene.ts`): armazenamento sanitizado em `localStorage` para configurações, histórico de partidas, finais desbloqueados e 6 conquistas.
7. **Áudio Procedural Adaptativo** (`src/core/SoundSystem.ts`): 6 temas musicais (`menu`, `orbital`, `reactor`, `citadel`, `singularity`, `victory`) e 3 camadas dinâmicas de intensidade (`0` calmo, `1` combate, `2` clímax).
8. **Visibilidade de Controles PC vs Mobile** (`src/ui/KeyboardControlsOverlay.ts`, `src/ui/TouchOverlay.ts`): painel permanente de keycaps sci-fi no PC (`[C]` minimiza/restaura) e overlay touch responsivo no mobile (incluindo botão dedicado `ULT`), sem exibição simultânea indevida.

### Direção Artística & Concept Art
- Referência visual dos 4 lutadores produzida com Nano Banana 3, orientando os detalhes de silhueta, ombreiras de BASTION, conduítes de VANTA, cachecol energético duplo de PHASE e asas estabilizadoras em X de ZERO.

---

## 3. Documentação de Gameplay, Combos e Controles

### Mecânicas Fundamentais
- **Simulação 60Hz Determinística**: cada tick dura `16.666ms`, garantindo consistência de frame data, hitstop, input buffering e física.
- **Defesa & Parry**: segurar defesa bloqueia golpes (dano chip não-letal, mínimo `1 HP`); pressionar no timing exato (primeiros 8 ticks) ativa **PARRY** (0 dano, +25 energia, atordoamento de 26 ticks no atacante).
- **Ruptura (Burst — 50 Energia)**: onda de choque defensiva utilizável inclusive em hitstun para escapar de combos longos.
- **Overdrive (Supremo — 100 Energia)**: ativa o Super-Flash cinematográfico e golpe característico de alto impacto.
- **Combos & Cancelamentos**:
  - `F → F → G`: Cadeia Leve → Leve (Chain) → Pesado
  - `F → G → R → Q`: Leve → Pesado → Especial → Overdrive
  - `F → S+G → W → F → G`: Leve → Lançador → Jump-Cancel → Aéreo Leve → Aéreo Pesado (Finalizador com Hard Knockdown)
  - **PHASE (Exclusivo)**: `G → Espaço` (Dodge-Cancel em hit para pressão dimensional) e `F → S+G → W → F → W → G` (até 3 golpes aéreos com duplo salto)
  - **Anti-Infinito**: repetição do mesmo golpe dentro de um combo aplica penalidade adicional de dano (`-20%` por repetição) e redução de hitstun (`-3` ticks por repetição); combos aéreos limitados a 2 golpes por salto (`3` para PHASE) e finalizadores `AERIAL_HEAVY` causam Hard Knockdown.
- **Feedback de Combos**: exibe contagem de hits, dano acumulado, classificação (`C` até `NULL//S`), trilha de golpes conectados (`A → B → C`) e aviso visual de `COMBO INTERROMPIDO` ou `SEQUÊNCIA FINALIZADA`.
- **Painel Permanente de Controles no PC**: exibido automaticamente na base da tela durante partidas no desktop com os mapeamentos reais do `InputManager` em keycaps sci-fi (`[C]` oculta/restaura a qualquer momento). No mobile, o painel de teclado é ocultado automaticamente para preservar o `TouchOverlay`.
- **Guia de Combos na Pausa**: o menu de pausa (`Esc`/`P`) exibe 4 rotas reais e executáveis para o lutador ativo do P1.

### Elenco, Passivas e Overdrives
| Lutador | Estilo | Vida | Passiva | Overdrive (100 Energia) |
| :--- | :--- | :---: | :--- | :--- |
| **VANTA** | Duelista de Plasma | 1000 | **Momentum de Plasma**: avanço cinético e +20% energia em combos variados | **CORTE SINGULARIDADE** (340) |
| **BASTION** | Colosso Gravitacional | 1200 | **Blindagem Titã**: Super-Armadura absorve 1 golpe em Pesados/Especiais/Supremo | **COLAPSO GRAVITACIONAL** (390) |
| **PHASE** | Espectro Dimensional | 900 | **Salto Faseado**: teleporte na esquiva, Dodge-Cancel e duplo salto aéreo | **RUPTURA ESPACIAL** (325) |
| **ZERO** | Artilheiro Quântico | 950 | **Sobrecarga Quântica**: recuo tático e +35% chip damage em bloqueio | **PROTOCOLO ÔMEGA** (360) |
| **NULL//OMEGA** | Chefe Final (Arcade) | 1320 | **Protocolo Singularidade**: núcleo corrompido amplificado + Fase 2 Overclock | **COLAPSO NULL//OMEGA** (365) |

### Modos de Jogo
1. **Modo Arcade (4 Estágios + Chefe Final)**: 3 rivais progressivos em `NEON-09`, `AETHER CORE` e `VOID CITADEL`, culminando em `NULL//OMEGA` na arena `NULL SINGULARITY`, com epílogo exclusivo por lutador.
2. **Combate Rápido vs IA**: partida única contra IA (`TÁTICO`, `VETERANO`, `PROTOCOLO ZERO`) em qualquer uma das 4 arenas.
3. **Versus Local (1v1)**: 2 jogadores no mesmo teclado ou gamepads.
4. **Modo de Treino**: reinício rápido `[H]`, hitboxes `[B]`, alternância de manequim (`PARADO`/`BLOQUEIO`/`AGACHADO`/`IA`) `[N]`, energia máxima `[M]` e indicador ao vivo de janela `CANCEL: ABERTO!`.
5. **Perfil, Conquistas & Finais**: estatísticas persistentes, finais desbloqueados e 6 conquistas.

### Controles Reais (`InputManager.ts`)
- **P1**: `W, A, S, D` Mover | `F` Leve | `G` Pesado | `T` Bloqueio/Parry | `R` Especial | `Espaço` Esquiva | `E` Ruptura | `Q` ou `R+G` Overdrive | `C` Ocultar/Mostrar Painel de Controles | `Esc`/`P` Pausa
- **P2**: `Setas` Mover | `J` Leve | `K` Pesado | `L` Bloqueio/Parry | `U` Especial | `O` Esquiva | `I` Ruptura | `Y` ou `U+K` Overdrive
- **Touch / Mobile**: D-Pad virtual + botões `LEVE`, `PESADO`, `PARRY`, `ESP.`, `ESQ.`, `RUPTURA`, `ULT` e `PAUSA`.

---

## 4. Documentação do Sistema de Animação Esquelética

### Arquitetura Esquelética 2D
O sistema de animação está organizado em `src/animation/` e desacopla completamente a simulação determinística de 60Hz (`Fighter.ts`) da avaliação de poses e renderização (`PixelCharacterRenderer.ts`).

### Hierarquia de Articulações (`SkeletonTypes.ts`)
Cada lutador possui uma estrutura `SkeletalPose` avaliada por `solveSkeleton()` em `PoseEvaluator.ts`:
- **Raiz / Pelve**: `hipX`, `hipY`, `pelvisTilt`
- **Coluna / Tronco**: `torsoTilt`, `torsoTwist` (-1 a +1 para torção 2.5D dos ombros), `torsoSquash`
- **Cabeça**: `headTilt`, `headBob`
- **Braço Frontal e Traseiro**: `shoulderAngle -> elbowAngle -> wristAngle` (ancorando `weaponBase -> weaponTip`)
- **Perna Frontal e Traseira**: `hipAngle -> kneeAngle -> ankleAngle` (`hip -> knee -> ankle -> footTip`)
- **Movimento Secundário**: `capeSway`, `weaponAngleOffset`, `weaponGlow`, `weaponSmear`

### Ground-Foot Clamping & Cross-Fade
- **Ground-Foot Clamping**: quando o personagem está no solo (`isGrounded && state !== KNOCKDOWN/KNOCKOUT`), o solver ajusta o deslocamento vertical do esqueleto para que o pé mais baixo apoie exatamente em `y = 0`, impedindo flutuação ou afundamento.
- **Cross-Fade (`blendPose`)**: toda troca de clipe interpola a pose anterior até a pose alvo durante `clip.blendTicks` usando curvas de easing (`linear`, `easeIn`, `easeOut`, `easeInOut`, `overshoot`, `snap`).

### Biblioteca de Clipes (`AnimationLibrary.ts`)
- **Locomoção**: `idle`, `walk_forward`, `walk_backward`, `crouch`, `dodge`
- **Salto Multi-Fase**: `jump_rise` (impulsão/extensão/tuck), `jump_fall` (equilíbrio/queda), `jump_land` (absorção de impacto)
- **Combate Base**: `light_startup`, `light_active`, `light_chain_active` (follow-up kick/slash), `heavy_startup`, `heavy_active`, `crouch_light_active`, `launcher_active`, `aerial_active`, `aerial_heavy_active` (finalizador aéreo descendente), `special_active`, `overdrive_startup`, `attack_recovery`
- **Overrides por Personagem**: `heavy_active_bastion`, `special_active_bastion`, `heavy_active_phase`, `light_active_zero`, `special_active_zero`
- **Defesa & Reações**: `block`, `parry`, `burst`, `hit_face`, `hit_gut`, `hit_low`, `hit_air`, `knockdown`, `wakeup`, `victory`

---

## 5. Relatório de QA e Testes

### Resumo de Validação
- **Testes Automatizados (Vitest)**: **11 arquivos de teste, 92 testes executados, 92 aprovados (0 falhas)**.
- **Compilação & Build (`tsc && vite build`)**: **0 erros TypeScript**, bundle gerado em `dist/`.
- **Validação Visual Ao Vivo no Navegador (`http://localhost:5173`)**: validado em 4 viewports (`1280x800`, `1920x1080`, `360x640`, `390x844`) confirmando renderização Full HD, painel permanente de controles no PC (`[C]` minimizar/restaurar), guia de combos na pausa, HUD do chefe sem sobreposições, controles touch no mobile sem colisões e **0 erros de console**.

### Suítes de Teste Executadas
1. `src/tests/roster_and_rules.test.ts` (6 testes)
2. `src/tests/combat.test.ts` (7 testes)
3. `src/tests/overhaul_combat_systems.test.ts` (6 testes)
4. `src/tests/overhaul_visual_and_combat.test.ts` (9 testes)
5. `src/tests/animation_and_combat_reconstruction.test.ts` (19 testes)
6. `src/tests/touch_integration.test.ts` (10 testes)
7. `src/tests/production_v2_systems.test.ts` (11 testes — Overdrives, Passivas, Jump-Cancel, Style Rank, 4 Arenas, Estresse 600 ticks IA vs IA)
8. `src/tests/skeletal_animation.test.ts` (7 testes — Forward Kinematics, Ground-Foot Clamping, Cross-Fade, Multi-Phase Jump, Weapon Smear)
9. `src/tests/production_v3_complete.test.ts` (6 testes — Arcade 4 estágios + Chefe, SaveManager/Conquistas, Animações Específicas por Personagem, Light-Chain, 6 Temas Musicais, Estresse 400 ticks todos os lutadores vs NULL//OMEGA)
10. `src/tests/audit_extreme_stress.test.ts` (5 testes — Chip não-letal, Sanitização localStorage, Limite de Light-Chain, Fase 2 do Chefe, Simulação Round-Robin)
11. `src/tests/combat_evolution_and_controls.test.ts` (6 testes — Rotas terrestres e aéreas completas, Air Heavy Finisher, PHASE Dodge-Cancel, Escalonamento por repetição, Combo Interrompido e KeyboardControlsOverlay)

---

## 6. Auditoria Independente Final

### Problemas Reais Encontrados e Corrigidos na Auditoria
1. **Softlock silencioso de K.O. por Chip Damage** (`CombatSystem.ts`): corrigido tornando o dano chip em bloqueio não-letal (mínimo `1 HP`).
2. **Sanitização incompleta de `localStorage`** (`SaveManager.ts`): corrigida com validação estrita campo-a-campo e clamping (`masterVolume` em `[0, 1]`, inteiros finitos `>= 0`, deduplicação de arrays).
3. **Vazamento de `setTimeout` em trocas rápidas de cena** (`CharacterSelectScene.ts`, `MatchScene.ts`): timers cancelados em `destroy()`.
4. **Double K.O., K.O. no Modo Treino e inputs pós-K.O.** (`MatchScene.ts`): adicionado `DOUBLE K.O.!`, restauração automática de HP no Treino e neutralização de inputs durante `ROUND_ENDED`.
5. **Sobreposição no HUD do Chefe Final e barra fantasma sem reset** (`HUD.ts`): adicionado `hud.reset()` por round, tag de IA abaixo da barra de energia e reposicionamento exato das gemas de round P2.
6. **Diferenciação de comportamento do Chefe Final** (`CPUFighterAI.ts`): Fase 2 Overclock abaixo de 50% HP para `NULL//OMEGA`.
7. **Colisão de controles touch em telas estreitas (`360px`)** (`TouchOverlay.ts`): escala responsiva automática validada ao vivo com `81.8px` de folga limpa.
8. **Hitstun fixo de 20 ticks e clipping de parede no canto**: corrigidos em `Fighter.ts` e `CombatSystem.resolveBodyOverlap`.
9. **Baixa resolução da interface em monitores HD/Full HD**: buffer interno atualizado para renderização nativa HiDPI/Full HD (até `1920x1080`) em `GameEngine.ts`.

### Avaliação de Balanceamento & Estado Real
- Simulação round-robin entre os 4 lutadores confirmou trocas ativas de dano em todos os 6 confrontos, sem deadlocks passivos e sem loops infinitos.
- O **NULL//SHIFT v3.0.0** está estável, jogável de ponta a ponta em Desktop e Mobile, com todos os problemas críticos e altos resolvidos e comprovados por testes.

---

## 7. Problemas Conhecidos e Limitações

1. **Sobreposição pontual de ombros em distância zero (`minDistance = 28`)**: mantida intencionalmente para preservar o alcance exato dos testes de colisão existentes.
2. **Renderização Procedural em Canvas 2D**: o motor esquelético articulado desenha segmentos de armadura e armas proceduralmente em tempo real (em buffer Full HD), sem utilizar spritesheets pré-desenhados quadro a quadro.
3. **Áudio Procedural via Web Audio API**: todos os efeitos sonoros e os 6 temas musicais são sintetizados proceduralmente; a reprodução inicia após a primeira interação do usuário devido às políticas de autoplay dos navegadores.
4. **Multiplayer**: o modo Versus é local (mesmo dispositivo via teclado/gamepad); multiplayer online via WebRTC/WebSocket está fora do escopo atual.
5. **Barra inferior do Modo Treino no Mobile**: em telas mobile (`360x640` / `390x844`), a faixa de dicas interna do canvas no Modo Treino ainda lista atalhos de teclado (`[H]`, `[B]`, `[N]`, `[M]`), sem causar sobreposição visual.
