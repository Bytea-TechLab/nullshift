# NULL//SHIFT v3.0.0 — Known Issues & Limitations

## Limitações Atuais Conhecidas
1. **Sobreposição pontual de ombros em distância zero (`minDistance = 28`)**: quando dois lutadores ficam encostados no limite mínimo de separação corporal, o braço frontal de um personagem pode sobrepor visualmente parte do tronco do adversário. O valor `28` foi mantido para preservar o alcance exato dos testes de colisão existentes.
2. **Renderização Procedural em Canvas 2D (`480x270`)**: o motor esquelético articulado desenha segmentos de armadura e armas proceduralmente em tempo real. Embora proporcione 60fps constantes e articulação real, não utiliza spritesheets pré-desenhados quadro a quadro de alta resolução.
3. **Áudio Procedural via Web Audio API**: todos os efeitos sonoros e os 6 temas musicais são sintetizados proceduralmente para evitar dependência de arquivos externos quebrados; a reprodução inicia após a primeira interação do usuário devido às políticas de autoplay dos navegadores.
4. **Multiplayer**: o modo Versus é local (mesmo dispositivo via teclado/gamepad); multiplayer online via WebRTC/WebSocket está fora do escopo atual.
5. **Barra inferior do Modo Treino no Mobile**: em telas mobile (`360x640` / `390x844`), a faixa de dicas interna do canvas no Modo Treino ainda lista atalhos de teclado (`[H]`, `[B]`, `[N]`, `[M]`), sem causar sobreposição visual.
