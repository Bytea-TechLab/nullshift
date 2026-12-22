# NULL//SHIFT — Gameplay Documentation

## Mecânicas Fundamentais
- **Simulação 60Hz Determinística**: cada tick dura `16.666ms`, garantindo consistência de frame data, hitstop, input buffering e física.
- **Defesa & Parry**: segurar defesa bloqueia golpes (dano chip); pressionar no timing exato (primeiros 8 ticks) ativa **PARRY** (0 dano, +25 energia, atordoamento de 26 ticks no atacante).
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

## Elenco, Passivas e Overdrives
| Lutador | Estilo | Vida | Passiva | Overdrive (100 Energia) |
| :--- | :--- | :---: | :--- | :--- |
| **VANTA** | Duelista de Plasma | 1000 | **Momentum de Plasma**: avanço cinético e +20% energia em combos variados | **CORTE SINGULARIDADE** (340) |
| **BASTION** | Colosso Gravitacional | 1200 | **Blindagem Titã**: Super-Armadura absorve 1 golpe em Pesados/Especiais/Supremo | **COLAPSO GRAVITACIONAL** (390) |
| **PHASE** | Espectro Dimensional | 900 | **Salto Faseado**: teleporte na esquiva e duplo salto aéreo | **RUPTURA ESPACIAL** (325) |
| **ZERO** | Artilheiro Quântico | 950 | **Sobrecarga Quântica**: recuo tático e +35% chip damage em bloqueio | **PROTOCOLO ÔMEGA** (360) |
| **NULL//OMEGA** | Chefe Final (Arcade) | 1320 | **Protocolo Singularidade**: núcleo corrompido amplificado | **COLAPSO NULL//OMEGA** (365) |

## Modos de Jogo
1. **Modo Arcade (4 Estágios + Chefe Final)**: 3 rivais progressivos em `NEON-09`, `AETHER CORE` e `VOID CITADEL`, culminando em `NULL//OMEGA` na arena `NULL SINGULARITY`, com epílogo exclusivo por lutador.
2. **Combate Rápido vs IA**: partida única contra IA (`TÁTICO`, `VETERANO`, `PROTOCOLO ZERO`) em qualquer uma das 4 arenas.
3. **Versus Local (1v1)**: 2 jogadores no mesmo teclado ou gamepads.
4. **Modo de Treino**: reinício rápido `[H]`, hitboxes `[B]`, alternância de manequim (`PARADO`/`BLOQUEIO`/`AGACHADO`/`IA`) `[N]` e energia máxima `[M]`.
5. **Perfil, Conquistas & Finais**: estatísticas persistentes, finais desbloqueados e 6 conquistas.

## Controles
- **P1**: `W,A,S,D` Mover | `F` Leve | `G` Pesado | `T` Bloqueio/Parry | `R` Especial | `Space` Esquiva | `E` Ruptura | `Q` ou `R+G` Overdrive
- **P2**: `Setas` Mover | `J` Leve | `K` Pesado | `L` Bloqueio/Parry | `U` Especial | `O` Esquiva | `I` Ruptura | `Y` ou `U+K` Overdrive
- **Touch / Mobile**: D-Pad virtual + botões `LEVE`, `PESADO`, `PARRY`, `ESP.`, `ESQ.`, `RUPTURA`, `ULT` e `PAUSA`.
