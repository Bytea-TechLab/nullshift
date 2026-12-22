#!/usr/bin/env node
/**
 * Atualiza a versão do NULL//SHIFT simultaneamente no package.json e em src/core/Credits.ts.
 * Uso: node scripts/bump-version.mjs <nova-versao>
 * Exemplo: node scripts/bump-version.mjs 4.0.1
 */
import fs from 'node:fs';
import path from 'node:path';

const newVersion = process.argv[2];
if (!newVersion || !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(newVersion)) {
  console.error('Uso: node scripts/bump-version.mjs <versao-semver>');
  console.error('Exemplo: node scripts/bump-version.mjs 4.0.1');
  process.exit(1);
}

const root = process.cwd();
const pkgPath = path.join(root, 'package.json');
const creditsPath = path.join(root, 'src', 'core', 'Credits.ts');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
const oldVersion = pkg.version;
pkg.version = newVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');

const creditsSrc = fs.readFileSync(creditsPath, 'utf-8');
const updatedCredits = creditsSrc.replace(
  /version:\s*'[^']+'/,
  `version: '${newVersion}'`
);
fs.writeFileSync(creditsPath, updatedCredits, 'utf-8');

console.log(`NULL//SHIFT atualizado: v${oldVersion} -> v${newVersion}`);
console.log('Lembre-se de atualizar o CHANGELOG.md antes de criar a tag git.');
