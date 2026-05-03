// Public API for the @company/design-tokens package
// Consumers can import utilities and types from this entry point.

export { resolveOptions } from './build/options.js';
export { validateTokenFiles } from './lint/validator.js';
export type { BuildOptions, TokensConfig, Theme } from './types/config.types.js';
export type { LintError, ValidationResult } from './lint/validator.js';
export type { Token, TokenType, RootCategory } from './types/token.types.js';
