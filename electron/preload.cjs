// NULL//SHIFT — Copyright (c) 2026 Mateus Felipe Mendes Cordeiro (Bytea TechLab) — MIT License
const { contextBridge } = require('electron');

// Exposes only minimal read-only metadata to renderer (no Node APIs exposed)
contextBridge.exposeInMainWorld('nullshiftDesktop', {
  isDesktop: true,
  platform: process.platform
});
