export type TokenType =
  | 'color'
  | 'dimension'
  | 'fontFamily'
  | 'fontWeight'
  | 'number'
  | 'shadow'
  | 'typography'
  | 'duration'
  | 'cubicBezier';

export interface BaseToken {
  $type: TokenType;
  $value: unknown;
  $description?: string;
}

export interface ColorToken extends BaseToken {
  $type: 'color';
  $value: string;
}

export interface DimensionToken extends BaseToken {
  $type: 'dimension';
  $value: string;
}

export interface FontFamilyToken extends BaseToken {
  $type: 'fontFamily';
  $value: string | string[];
}

export interface FontWeightToken extends BaseToken {
  $type: 'fontWeight';
  $value: string | number;
}

export interface NumberToken extends BaseToken {
  $type: 'number';
  $value: number;
}

export interface ShadowValue {
  offsetX: string;
  offsetY: string;
  blur: string;
  spread: string;
  color: string;
  inset?: boolean;
}

export interface ShadowToken extends BaseToken {
  $type: 'shadow';
  $value: ShadowValue | ShadowValue[];
}

export interface TypographyValue {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string | number;
  lineHeight?: string | number;
  letterSpacing?: string;
}

export interface TypographyToken extends BaseToken {
  $type: 'typography';
  $value: TypographyValue;
}

export type Token =
  | ColorToken
  | DimensionToken
  | FontFamilyToken
  | FontWeightToken
  | NumberToken
  | ShadowToken
  | TypographyToken;

export type TokenGroup = {
  [key: string]: Token | TokenGroup;
};

export type TokenFile = {
  [category: string]: TokenGroup;
};

export const ALLOWED_ROOT_CATEGORIES = [
  'color',
  'typography',
  'spacing',
  'font-style',
  'elevation',
  'semantic',
] as const;

export type RootCategory = (typeof ALLOWED_ROOT_CATEGORIES)[number];

export const TOKEN_TYPES: TokenType[] = [
  'color',
  'dimension',
  'fontFamily',
  'fontWeight',
  'number',
  'shadow',
  'typography',
  'duration',
  'cubicBezier',
];
