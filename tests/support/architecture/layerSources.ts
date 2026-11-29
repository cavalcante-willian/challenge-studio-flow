import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type ts from 'typescript';

import { LAYERS, type Layer } from './layers';
import { listFiles } from './listFiles';
import { parseSource } from './parseSource';

export interface LayerSource {
  readonly layer: Layer;
  /** Caminho relativo a `src/`, com barras normais. */
  readonly file: string;
  readonly source: ts.SourceFile;
}

const isSource = (path: string): boolean => !path.endsWith('.d.ts');

const sourceOf = (srcRoot: string, layer: Layer, path: string): LayerSource => ({
  layer,
  file: relative(srcRoot, path),
  source: parseSource(path, readFileSync(path, 'utf8')),
});

/** Todo arquivo das cinco camadas de `src/`, já lido. O código legado fora delas não entra. */
export const layerSources = (srcRoot: string): LayerSource[] =>
  LAYERS.flatMap((layer) =>
    listFiles(join(srcRoot, layer))
      .filter(isSource)
      .map((path) => sourceOf(srcRoot, layer, path)),
  );
