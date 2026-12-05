// Gera o artefato (`pnpm build`) e o confere (`pnpm check:build`).
import { execFileSync } from 'node:child_process';

const run = (script) => execFileSync('pnpm', [script], { stdio: 'inherit' });

run('build');
run('check:build');
