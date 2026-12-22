# NULL//SHIFT v3.0.0 — QA Report

## Resumo de Validação
- **Testes Automatizados (Vitest)**: **11 arquivos de teste, 92 testes executados, 92 aprovados (0 falhas)**.
- **Compilação & Build (`tsc && vite build`)**: **0 erros TypeScript**, bundle gerado em `dist/`.
- **Validação Visual Ao Vivo no Navegador (`http://localhost:5173`)**: validado em 4 viewports (`1280x800`, `1920x1080`, `360x640`, `390x844`) confirmando renderização Full HD, painel permanente de controles no PC (`[C]` minimizar/restaurar), guia de combos na pausa, HUD do chefe sem sobreposições, controles touch no mobile sem colisões e **0 erros de console**.
- **Auditoria Independente Completa**: documentada em [FINAL_AUDIT.md](./FINAL_AUDIT.md).

## Suítes de Teste Executadas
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

## Bugs Encontrados e Corrigidos Durante o Ciclo de QA
1. **Hitstun fixo de 20 ticks**: corrigido em `Fighter.ts` para respeitar `move.hitstunTicks` + bônus de Counter-Hit/Parry.
2. **Clipping de parede no canto sob colisão de corpos**: descoberto pelo teste de estresse de 600 ticks (`670.30 > 670`); corrigido com clamp de borda e transferência de pushback em `CombatSystem.resolveBodyOverlap`.
3. **Sobreposição no ápice do salto com barra de vida**: ajustado rastreamento vertical e limite de zoom aéreo em `Renderer.ts`.
4. **Sobreposição do rótulo do Chefe Final no HUD (`NULL//OMEGA [IA: PROTOCOLO ZERO]`)**: descoberto na validação visual ao vivo de `?scene=boss`; corrigido em `HUD.ts` movendo a tag de dificuldade da IA para abaixo da barra de energia.
5. **Katana de VANTA em Idle cruzando atrás da mão traseira**: ângulo inicial ajustado em `AnimationLibrary.ts`.
