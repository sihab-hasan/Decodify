import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readText(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function identityErrors(): string[] {
  const errors: string[] = [];
  const pkg = JSON.parse(readText('package.json')) as { name?: string };

  if (!pkg.name?.toLowerCase().includes('decodify')) {
    errors.push('package.json "name" must keep "decodify".');
  }

  const index = readText('index.html');
  const title = /<title>(.*?)<\/title>/is.exec(index);
  if (!title || !title[1].toLowerCase().includes('decodify')) {
    errors.push('index.html <title> must keep "Decodify".');
  }

  const readme = readText('README.md');
  const heading = readme.split(/\r?\n/).find((line) => line.trim().startsWith('#'));
  if (!heading?.toLowerCase().includes('decodify')) {
    errors.push('README.md first heading must keep "Decodify".');
  }

  const boot = readText('src/scenes/BootScene.ts');
  if (!boot.includes('DECODIFY')) {
    errors.push('src/scenes/BootScene.ts must keep "DECODIFY".');
  }

  return errors;
}

function scanForSecrets(directory: string): string[] {
  const hits: string[] = [];
  const keyPattern =
    /\b(?:sk-[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,})\b/;

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      hits.push(...scanForSecrets(fullPath));
    } else if (/\.(ts|tsx|js|json)$/i.test(entry.name)) {
      if (keyPattern.test(fs.readFileSync(fullPath, 'utf8'))) {
        hits.push(path.relative(ROOT, fullPath));
      }
    }
  }
  return hits;
}

function runScript(script: string): void {
  const command = process.platform === 'win32'
    ? spawnSync('cmd.exe', ['/d', '/s', '/c', 'npm.cmd', 'run', script], {
        cwd: ROOT,
        stdio: 'inherit',
      })
    : spawnSync('npm', ['run', script], {
        cwd: ROOT,
        stdio: 'inherit',
      });

  if (command.status !== 0) {
    console.error(`[FAIL] npm run ${script} exited with code ${command.status ?? 1}`);
    process.exit(command.status ?? 1);
  }
}

const errors = identityErrors();
if (errors.length > 0) {
  console.error('[FAIL] Decodify naming check failed:');
  errors.forEach((error) => console.error(`  - ${error}`));
  process.exit(1);
}
console.log('[PASS] Identity check passed ("Decodify" preserved).');

if (fs.existsSync(path.join(ROOT, '.env.local'))) {
  console.warn('[WARN] .env.local exists locally. Do not commit it.');
}

const secretHits = [
  ...scanForSecrets(path.join(ROOT, 'src')),
  ...scanForSecrets(path.join(ROOT, 'api')),
];
if (secretHits.length > 0) {
  console.error(`[FAIL] Possible API key found in: ${secretHits.join(', ')}`);
  process.exit(1);
}
console.log('[PASS] No hardcoded API keys detected in src/ or api/.');

for (const script of ['validate', 'typecheck', 'test', 'build']) {
  runScript(script);
}

console.log('\n[PASS] All submission checks passed.');
