import type { Config } from 'style-dictionary/types';
import type { BuildOptions } from '../types/config.types.js';

export function createSassConfig(options: BuildOptions): Config {
  const { tokensDir, outputDir, prefix } = options;

  return {
    // Primitives only — SASS vars are compile-time constants
    source: [`${tokensDir}/primitive/**/*.json`],
    platforms: {
      sass: {
        transformGroup: 'css',
        prefix,
        buildPath: `${outputDir}/sass/`,
        files: [
          {
            destination: '_tokens.scss',
            format: 'custom/sass-vars',
          },
        ],
      },
    },
  };
}
