# NULL//SHIFT — Animation System Documentation

## Arquitetura Esquelética 2D
O sistema de animação está organizado em `src/animation/` e desacopla completamente a simulação determinística de 60Hz (`Fighter.ts`) da avaliação de poses e renderização (`PixelCharacterRenderer.ts`).

### 1. Hierarquia de Articulações (`SkeletonTypes.ts`)
Cada lutador possui uma estrutura `SkeletalPose` avaliada por `solveSkeleton()` em `PoseEvaluator.ts`:
- **Raiz / Pelve**: `hipX`, `hipY`, `pelvisTilt`
- **Coluna / Tronco**: `torsoTilt`, `torsoTwist` (-1 a +1 para torção 2.5D dos ombros), `torsoSquash`
- **Cabeça**: `headTilt`, `headBob`
- **Braço Frontal e Traseiro**: `shoulderAngle -> elbowAngle -> wristAngle` (ancorando `weaponBase -> weaponTip`)
- **Perna Frontal e Traseira**: `hipAngle -> kneeAngle -> ankleAngle` (`hip -> knee -> ankle -> footTip`)
- **Movimento Secundário**: `capeSway`, `weaponAngleOffset`, `weaponGlow`, `weaponSmear`

### 2. Ground-Foot Clamping & Cross-Fade
- **Ground-Foot Clamping**: quando o personagem está no solo (`isGrounded && state !== KNOCKDOWN/KNOCKOUT`), o solver ajusta o deslocamento vertical do esqueleto para que o pé mais baixo apoie exatamente em `y = 0`, impedindo flutuação ou afundamento.
- **Cross-Fade (`blendPose`)**: toda troca de clipe interpola a pose anterior até a pose alvo durante `clip.blendTicks` usando curvas de easing (`linear`, `easeIn`, `easeOut`, `easeInOut`, `overshoot`, `snap`).

### 3. Biblioteca de Clipes (`AnimationLibrary.ts`)
- **Locomoção**: `idle`, `walk_forward`, `walk_backward`, `crouch`, `dodge`
- **Salto Multi-Fase**: `jump_rise` (impulsão/extensão/tuck), `jump_fall` (equilíbrio/queda), `jump_land` (absorção de impacto)
- **Combate Base**: `light_startup`, `light_active`, `light_chain_active` (follow-up kick/slash), `heavy_startup`, `heavy_active`, `crouch_light_active`, `launcher_active`, `aerial_active`, `aerial_heavy_active` (finalizador aéreo descendente), `special_active`, `overdrive_startup`, `attack_recovery`
- **Overrides por Personagem**: `heavy_active_bastion`, `special_active_bastion`, `heavy_active_phase`, `light_active_zero`, `special_active_zero`
- **Defesa & Reações**: `block`, `parry`, `burst`, `hit_face`, `hit_gut`, `hit_low`, `hit_air`, `knockdown`, `wakeup`, `victory`
