// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
import '../styles/main.css';
import { GameEngine } from '../core/GameEngine';

window.addEventListener('DOMContentLoaded', () => {
  const loadingEl = document.getElementById('loading-screen');
  const statusEl = document.getElementById('loading-status');
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;

  if (!canvas || !canvas.getContext || !canvas.getContext('2d')) {
    if (statusEl) {
      statusEl.textContent = 'Seu navegador não suporta HTML5 Canvas 2D. Atualize para um navegador moderno (Chrome, Firefox, Edge ou Safari).';
      statusEl.style.color = '#ff4466';
    }
    return;
  }

  try {
    const engine = new GameEngine(canvas);
    engine.start();
    if (loadingEl) {
      loadingEl.style.opacity = '0';
      loadingEl.style.transition = 'opacity 0.2s ease';
      setTimeout(() => loadingEl.remove(), 220);
    }
  } catch (err) {
    if (statusEl) {
      statusEl.textContent = `Erro ao inicializar NULL//SHIFT: ${err instanceof Error ? err.message : 'erro desconhecido'}`;
      statusEl.style.color = '#ff4466';
    }
  }
});
