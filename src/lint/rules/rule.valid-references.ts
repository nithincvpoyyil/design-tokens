import type { LintError } from '../validator.js';

const REFERENCE_RE = /\{([\w][\w.-]*)\}/g;

function collectAllPaths(
  node: Record<string, unknown>,
  prefix: string[] = [],
  paths: Set<string> = new Set()
): Set<string> {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    const currentPath = [...prefix, key];
    paths.add(currentPath.join('.'));
    if (typeof value === 'object' && value !== null) {
      collectAllPaths(value as Record<string, unknown>, currentPath, paths);
    }
  }
  return paths;
}

function collectReferences(
  node: Record<string, unknown>,
  prefix: string[] = [],
  refs: Array<{ refPath: string; tokenPath: string }> = []
): Array<{ refPath: string; tokenPath: string }> {
  for (const [key, value] of Object.entries(node)) {
    if (key === '$description') continue;
    const currentPath = [...prefix, key];

    if (key === '$value') {
      const valueStr = typeof value === 'string' ? value : JSON.stringify(value);
      const matches = valueStr.matchAll(REFERENCE_RE);
      for (const match of matches) {
        const refPath = match[1];
        if (refPath !== undefined) {
          refs.push({ refPath, tokenPath: prefix.join('.') });
        }
      }
    } else if (typeof value === 'object' && value !== null) {
      collectReferences(value as Record<string, unknown>, currentPath, refs);
    }
  }
  return refs;
}

export function checkValidReferences(
  fileTokens: Array<{ file: string; tokens: Record<string, unknown> }>
): LintError[] {
  const errors: LintError[] = [];

  // Collect all defined token paths across all files
  const allPaths = new Set<string>();
  for (const { tokens } of fileTokens) {
    collectAllPaths(tokens, [], allPaths);
  }

  // Check each reference resolves to a known path
  for (const { file, tokens } of fileTokens) {
    const refs = collectReferences(tokens);
    for (const { refPath, tokenPath } of refs) {
      if (!allPaths.has(refPath)) {
        errors.push({
          rule: 'valid-references',
          file,
          message: `Token "${tokenPath}" references "{${refPath}}" which does not exist.`,
        });
      }
    }
  }

  return errors;
}
