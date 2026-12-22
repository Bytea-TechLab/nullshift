# NULL//SHIFT — v2.0.0 Production Notes

## Arquitetura Técnica
- **Simulação Determinística 60Hz**: `GameEngine.ts` mantém fixed timestep de `16.666ms` com proteção contra tab-unfocus.
- **Engine de Combate**: `Fighter.ts`, `CombatSystem.ts`, `FighterState.ts`, `HitboxSystem.ts` com frame data dinâmico (`hitstunTicks`, `blockstunTicks`, cancelamento de combos, jump-cancel em lançadores, super-armadura e ultimates).
- **IA Tática Multi-Dificuldade**: `src/ai/CPUFighterAI.ts` com 3 níveis (`TÁTICO`, `VETERANO`, `PROTOCOLO ZERO`), espaçamento específico por personagem, defesa reativa (bloqueio/parry/esquiva), anti-aéreo, punição de whiff, confirmação de combos e escape por Ruptura.
- **Renderização Cinematográfica**: `Renderer.ts`, `SpriteGenerator.ts`, `EffectsManager.ts` com câmera dinâmica, zoom de impacto, Super-Flash cut-in com speedlines e letterbox, reflexo 2.5D no piso, pulso de onda de choque na arena, squash & stretch, micro-vibração em hitstop e câmera lenta de K.O.
- **Áudio Procedural Adaptativo**: `SoundSystem.ts` com Web Audio API e 3 camadas dinâmicas de intensidade musical (`0` menu, `1` combate, `2` clímax em combos altos / vida crítica / round final).

## Elenco, Passivas e Overdrives (100 Energia)
- **VANTA** (*Duelista de Plasma*): Passiva **Momentum de Plasma** (+20% energia em combos variados e avanço cinético). Overdrive: **CORTE SINGULARIDADE** (340 dano).
- **BASTION** (*Colosso Gravitacional*): Passiva **Blindagem Titã** (Super-Armadura absorve 1 golpe durante Pesados, Especiais e Supremo). Overdrive: **COLAPSO GRAVITACIONAL** (390 dano + pilares sísmicos).
- **PHASE** (*Espectro Dimensional*): Passiva **Salto Faseado** (Esquiva de teleporte dimensional e duplo salto aéreo). Overdrive: **RUPTURA ESPACIAL** (325 dano + teleporte atrás do oponente).
- **ZERO** (*Artilheiro Quântico*): Passiva **Sobrecarga Quântica** (Recuo tático e +35% dano perfurante em defesa). Overdrive: **PROTOCOLO ÔMEGA** (360 dano + feixe railgun de 320px).

## Arenas Selecionáveis
1. **NEON-09** — Estação orbital de processamento em baixa altitude (Ciano / Espaço profundo).
2. **AETHER CORE** — Reator quântico subterrâneo de alta pressão (Âmbar / Turbinas rotativas e brasas).
3. **VOID CITADEL** — Torre cibernética sob tempestade eletromagnética (Violeta / Chuva neon e relâmpagos).

## Controles
- **P1**: `W,A,S,D` Mover | `F` Leve | `G` Pesado | `T` Bloqueio/Parry | `R` Especial | `Space` Esquiva | `E` Ruptura (50) | `Q` ou `R+G` Overdrive (100)
- **P2**: `Setas` Mover | `J` Leve | `K` Pesado | `L` Bloqueio/Parry | `U` Especial | `O` Esquiva | `I` Ruptura (50) | `Y` ou `U+K` Overdrive (100)
- **Treino**: `H` Reiniciar Posições | `B` Hitboxes | `N` Alternar Manequim (Parado / Bloqueio / Agachado / IA) | `M` Energia Máxima
