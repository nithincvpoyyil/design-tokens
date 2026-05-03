import type { Config } from 'style-dictionary/types';
import type { BuildOptions } from '../types/config.types.js';

export function createTailwindConfigConfig(options: BuildOptions): Config {
  const { tokensDir, outputDir, prefix } = options;

  return {
    // Primitives for Tailwind's design scale
    source: [`${tokensDir}/primitive/**/*.json`],
    platforms: {
      tailwindConfig: {
        transformGroup: 'css',
        prefix,
        buildPath: `${outputDir}/tailwind/`,
        files: [
          {
            destination: 'tailwind.config.css',
            format: 'custom/tailwind-config',
          },
        ],
      },
    },
  };
}
