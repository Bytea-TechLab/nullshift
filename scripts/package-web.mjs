#!/usr/bin/env node
/**
 * Empacota a versão web portável do NULL//SHIFT em release/web/ e release/NULL-SHIFT-v<versao>-web.zip.
 * Gera relatório de tamanho por arquivo, verifica limites do InfinityFree e calcula SHA-256.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8'));
const version = pkg.version;

const distDir = path.join(root, 'dist');
const releaseDir = path.join(root, 'release');
const webDir = path.join(releaseDir, 'web');
const zipName = `NULL-SHIFT-v${version}-web.zip`;
const zipPath = path.join(releaseDir, zipName);

if (!process.argv.includes('--skip-build')) {
  console.log('Executando build de produção (npm run build)...');
  execSync('npm run build', { stdio: 'inherit', cwd: root });
}

if (!fs.existsSync(distDir)) {
  console.error('Erro: pasta dist/ não encontrada.');
  process.exit(1);
}

// Limpa e recria release/web
fs.rmSync(webDir, { recursive: true, force: true });
fs.mkdirSync(webDir, { recursive: true });
fs.cpSync(distDir, webDir, { recursive: true });

// Lista arquivos e gera relatório de tamanho
function listFilesRecursive(dir, base = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full, base));
    } else {
      const stat = fs.statSync(full);
      results.push({
        rel: path.relative(base, full).replace(/\\/g, '/'),
        size: stat.size
      });
    }
  }
  return results;
}

const files = listFilesRecursive(webDir);
const totalBytes = files.reduce((acc, f) => acc + f.size, 0);

console.log('\n=== RELATÓRIO DO PACOTE WEB (release/web/) ===');
let hasInfinityFreeWarning = false;
for (const f of files) {
  const kb = (f.size / 1024).toFixed(2);
  const ext = path.extname(f.rel).toLowerCase();
  const limitBytes = (ext === '.html' || ext === '.js' || ext === '.php') ? 1024 * 1024 : 10 * 1024 * 1024;
  const ok = f.size <= limitBytes;
  if (!ok) hasInfinityFreeWarning = true;
  console.log(`  ${ok ? '[OK]' : '[AVISO]'} ${f.rel.padEnd(36)} ${kb.padStart(8)} KB`);
}
console.log(`  TOTAL: ${files.length} arquivos | ${(totalBytes / 1024).toFixed(2)} KB`);
if (!hasInfinityFreeWarning) {
  console.log('  Compatibilidade InfinityFree: TODOS os arquivos estão bem abaixo do limite de 1 MB (HTML/JS) e 10 MB (outros).');
}

// Cria ZIP
if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
if (process.platform === 'win32') {
  const psCmd = `Compress-Archive -Path "${path.join(webDir, '*')}" -DestinationPath "${zipPath}" -Force`;
  execSync(`powershell -NoProfile -Command "${psCmd}"`, { stdio: 'inherit' });
} else {
  execSync(`zip -r "${zipPath}" .`, { cwd: webDir, stdio: 'inherit' });
}

const zipSize = fs.statSync(zipPath).size;
const zipHash = crypto.createHash('sha256').update(fs.readFileSync(zipPath)).digest('hex');

const checksumPath = path.join(releaseDir, 'web-SHA256SUMS.txt');
fs.writeFileSync(checksumPath, `${zipHash}  ${zipName}\n`, 'utf-8');

console.log(`\nPacote ZIP gerado: release/${zipName} (${(zipSize / 1024).toFixed(2)} KB)`);
console.log(`SHA-256: ${zipHash}`);
