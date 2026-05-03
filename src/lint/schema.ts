import { z } from 'zod';
import { ALLOWED_ROOT_CATEGORIES } from '../types/token.types.js';

// Allows any key that starts with a letter or digit, uses only alphanumerics and hyphens,
// and does not start/end with a hyphen or have consecutive hyphens.
// Examples: "color", "font-size", "50", "100", "2xl", "3xl", "0-5", "1-5"
export const TOKEN_NAME_SEGMENT_RE = /^[a-z0-9][a-z0-9]*(-[a-z0-9]+)*$/;

export const tokenNameSegmentSchema = z
  .string()
  .regex(
    TOKEN_NAME_SEGMENT_RE,
    'Must be kebab-case (e.g. "brand", "font-size") or a numeric scale key (e.g. "50", "100").'
  );

const referenceValueSchema = z.string().regex(
  /^\{[\w][\w.-]*\}$/,
  'References must use {dot.path.notation}'
);

const colorValueSchema = z.union([
  z.string().regex(/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/),
  z.string().regex(/^rgba?\([\d\s,.%/]+\)$/),
  z.string().regex(/^hsla?\([\d\s,.%/]+\)$/),
  referenceValueSchema,
]);

const dimensionValueSchema = z.union([
  z.string().regex(/^-?[\d.]+(%|px|rem|em|vh|vw|vmin|vmax|ch|ex|in|cm|mm|pt|pc|dvh|svh|lvh|cqw|cqh)$/),
  z.literal('0'),
  z.literal('0px'),
  referenceValueSchema,
]);

const fontFamilyValueSchema = z.union([
  z.string(),
  z.array(z.string()),
  referenceValueSchema,
]);

const fontWeightValueSchema = z.union([
  z.string().regex(/^\d{3}$/),
  z.string(),
  z.number().min(1).max(1000),
  referenceValueSchema,
]);

const shadowValueSchema = z.union([
  z.object({
    offsetX: z.string(),
    offsetY: z.string(),
    blur: z.string(),
    spread: z.string(),
    color: z.string(),
    inset: z.boolean().optional(),
  }),
  z.array(
    z.object({
      offsetX: z.string(),
      offsetY: z.string(),
      blur: z.string(),
      spread: z.string(),
      color: z.string(),
      inset: z.boolean().optional(),
    })
  ),
  referenceValueSchema,
]);

const typographyCompositeSchema = z.union([
  z.object({
    fontFamily: z.union([z.string(), referenceValueSchema]).optional(),
    fontSize: z.union([z.string(), referenceValueSchema]).optional(),
    fontWeight: z.union([z.string(), z.number(), referenceValueSchema]).optional(),
    lineHeight: z.union([z.string(), z.number(), referenceValueSchema]).optional(),
    letterSpacing: z.union([z.string(), referenceValueSchema]).optional(),
  }),
  referenceValueSchema,
]);

export const tokenSchema = z.discriminatedUnion('$type', [
  z.object({ $type: z.literal('color'), $value: colorValueSchema, $description: z.string().optional() }),
  z.object({ $type: z.literal('dimension'), $value: dimensionValueSchema, $description: z.string().optional() }),
  z.object({ $type: z.literal('fontFamily'), $value: fontFamilyValueSchema, $description: z.string().optional() }),
  z.object({ $type: z.literal('fontWeight'), $value: fontWeightValueSchema, $description: z.string().optional() }),
  z.object({ $type: z.literal('number'), $value: z.union([z.number(), referenceValueSchema]), $description: z.string().optional() }),
  z.object({ $type: z.literal('shadow'), $value: shadowValueSchema, $description: z.string().optional() }),
  z.object({ $type: z.literal('typography'), $value: typographyCompositeSchema, $description: z.string().optional() }),
  z.object({ $type: z.literal('duration'), $value: z.union([z.string(), referenceValueSchema]), $description: z.string().optional() }),
  z.object({ $type: z.literal('cubicBezier'), $value: z.union([z.string(), referenceValueSchema]), $description: z.string().optional() }),
]);

export const allowedRootCategories = ALLOWED_ROOT_CATEGORIES;
