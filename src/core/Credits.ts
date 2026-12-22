/**
 * NULL//SHIFT — Single Source of Truth for Authorship, Licensing & Credits
 * Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
 */

export const PROJECT_CREDITS = {
  projectName: 'NULL//SHIFT',
  version: '4.0.0',
  year: 2026,
  authorFullName: 'Mateus Felipe Mendes Cordeiro',
  authorDisplayName: 'Mateus Mendes',
  studioName: 'Bytea TechLab',
  websiteDisplay: 'byteatechlab.com.br',
  websiteUrl: 'https://byteatechlab.com.br',
  repositoryUrl: 'https://github.com/Bytea-TechLab/nullshift',
  contactEmail: 'https://byteatechlab.com.br',
  licenseName: 'MIT',
  aiDevelopmentNote: 'Desenvolvido por Mateus Mendes / Bytea TechLab com desenvolvimento assistido por IA (Antigravity e Claude).',
  conceptArtNote: 'Concept art dos lutadores produzida com Nano Banana 3.',
  copyrightLine: '© 2026 Mateus Felipe Mendes Cordeiro — Bytea TechLab (MIT)',
  thanks: [
    'Comunidade indie de jogos de luta e testadores iniciais.',
    'Projetos open-source TypeScript, Vite, Vitest e Electron.'
  ]
} as const;

export function openExternalUrlSafely(url: string): void {
  if (typeof window === 'undefined' || !url || url.startsWith('TODO_')) return;
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  } catch {
    // Fallback ignored in restricted environments
  }
}
