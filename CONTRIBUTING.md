# Contribuindo com o NULL//SHIFT

Obrigado pelo interesse em contribuir com o **NULL//SHIFT** (Bytea TechLab)!

## Como relatar um bug

1. Verifique se já não existe uma issue aberta descrevendo o mesmo problema.
2. Abra uma nova issue usando o modelo **Relatório de Bug**.
3. Inclua:
   - Navegador ou sistema operacional (Windows/Linux/macOS/Mobile).
   - Modo de jogo e lutadores envolvidos.
   - Passos exatos para reproduzir o bug.
   - Captura de tela ou mensagens do console, se houver.

## Como sugerir melhorias

1. Abra uma issue usando o modelo **Sugestão de Melhoria**.
2. Explique qual problema a ideia resolve ou como ela melhora a experiência de combate.

## Enviando alterações (Pull Requests)

1. Faça um *fork* do repositório e crie uma branch a partir da `main`:
   ```bash
   git checkout -b feat/minha-melhoria
   ```
2. Mantenha a simulação determinística (60 Hz fixo, sem `Math.random()` em lógica de combate).
3. Rode os testes e o build antes de abrir o PR:
   ```bash
   npm test -- --run
   npm run build
   ```
4. Escreva mensagens de commit claras seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
5. Abra o Pull Request descrevendo o que mudou e por quê.

---

*NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — Licença MIT.*
