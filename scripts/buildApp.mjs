// Gera o artefato (`pnpm build`) e o confere (`pnpm check:build`), quando a aplicação está sob
// verificação. Enquanto a entrada da aplicação estiver em `.legacyignore`, o artefato seria o do
// código herdado, que não é verificado e ainda não compila: a etapa avisa e não falha.
import { execFileSync } from 'node:child_process';

import { legacyEntries } from './legacyIgnore.mjs';

const APP_ENTRY = 'src/main.tsx';

const run = (script) => execFileSync('pnpm', [script], { stdio: 'inherit' });

if (legacyEntries().includes(APP_ENTRY)) {
  console.log(
    `${APP_ENTRY} está em .legacyignore: o artefato é do código herdado, e não é gerado.`,
  );
} else {
  run('build');
  run('check:build');
}
