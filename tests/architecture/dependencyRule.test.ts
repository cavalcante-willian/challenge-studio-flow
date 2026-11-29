// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { dependencyViolations } from '@tests/support/architecture/dependencyViolations';
import { importsOf } from '@tests/support/architecture/importsOf';
import { layerSources } from '@tests/support/architecture/layerSources';
import { parseSource } from '@tests/support/architecture/parseSource';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

describe('arquitetura · regra de dependência', () => {
  it('acusa o domínio importando a infraestrutura', () => {
    expect(dependencyViolations('domain', ['@/infrastructure/http/httpClient'])).toEqual([
      'domain não pode importar de infrastructure: @/infrastructure/http/httpClient',
    ]);
  });

  it('acusa a apresentação importando a infraestrutura', () => {
    expect(dependencyViolations('presentation', ['@/infrastructure/log/consoleLog'])).toEqual([
      'presentation não pode importar de infrastructure: @/infrastructure/log/consoleLog',
    ]);
  });

  it('acusa a aplicação importando a apresentação', () => {
    expect(dependencyViolations('application', ['@/presentation/board/BoardColumn'])).toHaveLength(
      1,
    );
  });

  it('acusa o código legado importado por uma camada', () => {
    expect(dependencyViolations('domain', ['@/components/button'])).toHaveLength(1);
  });

  it('acusa pacote proibido no domínio', () => {
    expect(dependencyViolations('domain', ['react'])).toEqual([
      'domain não pode importar o pacote react',
    ]);
  });

  it('acusa módulo do Node no domínio', () => {
    expect(dependencyViolations('domain', ['node:fs'])).toHaveLength(1);
  });

  it('acusa pacote de interface na infraestrutura', () => {
    expect(dependencyViolations('infrastructure', ['react'])).toHaveLength(1);
  });

  it('aceita a mesma camada, as camadas internas e o caminho relativo', () => {
    expect(
      dependencyViolations('application', ['@/application/scene/x', '@/domain/step/StepId', './x']),
    ).toEqual([]);
  });

  it('aceita os pacotes de interface na apresentação, e os escopados também', () => {
    expect(
      dependencyViolations('presentation', ['react', 'react-dom/client', '@dnd-kit/core']),
    ).toEqual([]);
  });

  it('aceita qualquer camada e pacote na composição', () => {
    expect(
      dependencyViolations('composition', ['@/infrastructure/http/httpClient', 'qualquer-pacote']),
    ).toEqual([]);
  });

  it('lê os imports e os re-exports de um arquivo', () => {
    const source = parseSource('x.ts', "import { a } from 'a';\nexport { b } from 'b';\n");
    expect(importsOf(source)).toEqual(['a', 'b']);
  });

  it('as camadas de src/ respeitam a regra', () => {
    const violations = layerSources(SRC).flatMap(({ layer, file, source }) =>
      dependencyViolations(layer, importsOf(source)).map((violation) => `${file}: ${violation}`),
    );
    expect(violations).toEqual([]);
  });
});
