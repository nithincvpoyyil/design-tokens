import type { Config } from 'style-dictionary/types';
import type { BuildOptions } from '../types/config.types.js';

export function createCssBaseConfig(options: BuildOptions): Config {
  const { tokensDir, outputDir, prefix } = options;

  return {
    // Primitives + shared semantic (elevation, typography) — not theme-specific
    source: [
      `${tokensDir}/primitive/**/*.json`,
      `${tokensDir}/semantic/**/*.json`,
    ],
    platforms: {
      css: {
        transformGroup: 'css',
        prefix,
        buildPath: `${outputDir}/css/`,
        files: [
          {
            destination: 'base.css',
            format: 'custom/css-root-host',
            options: {
              outputReferences: true,
              primitivesOnly: true, // use :root, :host selectors
            },
          },
        ],
      },
    },
  };
}
