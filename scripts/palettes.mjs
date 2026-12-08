/**
 * Loader for `tokens.json`, the single source of truth for brand metadata,
 * rendering options, export size matrices, portal settings, and theme palettes.
 * `tokens.schema.json` requires every setting, so there are no hidden code
 * defaults; the checks below add the cross-references a schema cannot express.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv';

/**
 * Returns every problem in a parsed tokens object: JSON Schema violations, then
 * duplicate theme slugs and references to slugs that do not exist. Empty means valid.
 */
export function tokenErrors(tokens, schema) {
  const validate = new Ajv({ allErrors: true, strict: true }).compile(schema);
  if (!validate(tokens)) {
    return validate.errors.map((err) => {
      const extra = err.params?.additionalProperty ? ` ("${err.params.additionalProperty}")` : '';
      return `tokens.json${err.instancePath || ''} ${err.message}${extra}`;
    });
  }

  const errors = [];
  const slugs = new Set();
  for (const theme of tokens.themes) {
    if (slugs.has(theme.slug)) errors.push(`tokens.json/themes has duplicate slug "${theme.slug}"`);
    slugs.add(theme.slug);
  }
  if (!slugs.has(tokens.meta.defaultTheme)) {
    errors.push(`tokens.json/meta/defaultTheme "${tokens.meta.defaultTheme}" does not match any theme slug`);
  }
  const updaterStyles = new Set();
  for (const bg of tokens.rendering.updater.backgrounds) {
    if (updaterStyles.has(bg.style)) {
      errors.push(`tokens.json/rendering/updater/backgrounds has duplicate style "${bg.style}"`);
    }
    updaterStyles.add(bg.style);
  }
  const installerScenes = new Set();
  for (const scene of tokens.rendering.installer.scenes) {
    if (installerScenes.has(scene.name)) {
      errors.push(`tokens.json/rendering/installer/scenes has duplicate name "${scene.name}"`);
    }
    installerScenes.add(scene.name);
  }
  const storeThemes = tokens.rendering.microsoftStore.themes;
  if (Array.isArray(storeThemes)) {
    for (const slug of storeThemes) {
      if (!slugs.has(slug)) errors.push(`tokens.json/rendering/microsoftStore/themes has unknown slug "${slug}"`);
    }
  }
  return errors;
}

/** Loads and validates `tokens.json` from `rootDir`; throws listing every problem found. */
export function loadTokensConfig(rootDir) {
  const tokens = JSON.parse(readFileSync(join(rootDir, 'tokens.json'), 'utf8'));
  const schema = JSON.parse(readFileSync(join(rootDir, 'tokens.schema.json'), 'utf8'));
  const errors = tokenErrors(tokens, schema);
  if (errors.length > 0) {
    throw new Error(`Invalid tokens.json:\n  - ${errors.join('\n  - ')}`);
  }
  return {
    schema: tokens.$schema,
    meta: tokens.meta,
    rendering: tokens.rendering,
    themes: tokens.themes,
  };
}
