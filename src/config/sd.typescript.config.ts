import type { Config } from 'style-dictionary/types';
import type { BuildOptions } from '../types/config.types.js';

export function createTypescriptConfig(options: BuildOptions): Config {
  const { tokensDir, outputDir, prefix } = options;

  return {
    // Primitives only for the TypeScript constants export
    source: [`${tokensDir}/primitive/**/*.json`],
    platforms: {
      typescript: {
        // Use 'css' transform group to get kebab-case token names so var(--ds-color-gray-50) is correct
        transformGroup: 'css',
        prefix,
        buildPath: `${outputDir}/typescript/`,
        files: [
          {
            destination: 'tokens.ts',
            format: 'custom/typescript-constants',
          },
        ],
      },
    },
  };
}
