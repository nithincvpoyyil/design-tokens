import { TOKEN_NAME_SEGMENT_RE, allowedRootCategories } from '../schema.js';
import type { LintError } from '../validator.js';

const MAX_DEPTH = 5;

function isTokenNode(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    '$type' in value &&
    '$value' in value
  );
}

function walk(
  node: Record<string, unknown>,
  path: string[],
  file: string,
  errors: LintError[]
): void {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue; // skip $type, $value, $description

    if (!TOKEN_NAME_SEGMENT_RE.test(key)) {
      errors.push({
        rule: 'naming-convention',
        file,
        message: `Key "${key}" at path "${[...path, key].join('.')}" violates naming convention. Use kebab-case with lowercase letters and numbers only.`,
      });
    }

    if (path.length >= MAX_DEPTH) {
      errors.push({
        rule: 'naming-convention',
        file,
        message: `Token path "${[...path, key].join('.')}" exceeds maximum depth of ${MAX_DEPTH}.`,
      });
      continue;
    }

    if (typeof value === 'object' && value !== null && !isTokenNode(value)) {
      walk(value as Record<string, unknown>, [...path, key], file, errors);
    }
  }
}

export function checkNamingConvention(
  tokenFile: Record<string, unknown>,
  file: string
): LintError[] {
  const errors: LintError[] = [];

  for (const rootKey of Object.keys(tokenFile)) {
    if (!allowedRootCategories.includes(rootKey as (typeof allowedRootCategories)[number])) {
      errors.push({
        rule: 'naming-convention',
        file,
        message: `Root category "${rootKey}" is not allowed. Must be one of: ${allowedRootCategories.join(', ')}.`,
      });
    }
    if (!TOKEN_NAME_SEGMENT_RE.test(rootKey)) {
      errors.push({
        rule: 'naming-convention',
        file,
        message: `Root key "${rootKey}" violates naming convention.`,
      });
    }
    const value = tokenFile[rootKey];
    if (typeof value === 'object' && value !== null) {
      walk(value as Record<string, unknown>, [rootKey], file, errors);
    }
  }

  return errors;
}
