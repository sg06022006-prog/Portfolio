import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { asset } from '../i18n/paths';

// Changed files get new URLs so browsers reload them.
export function versionedAsset(path: string) {
  if (/^(https?:|data:|\/\/)/i.test(path)) return path;
  const file = resolve(process.cwd(), 'public', decodeURIComponent(path.replace(/^\//, '')));
  const version = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
  return `${asset(path)}?v=${version}`;
}

export function assetSize(path: string) {
  const file = resolve(process.cwd(), 'public', decodeURIComponent(path.replace(/^\//, '')));
  return statSync(file).size;
}
