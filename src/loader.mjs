import { pathToFileURL } from 'url';
import { resolve as resolvePath, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const baseDir = resolvePath(__dirname, '..');

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@/')) {
    const path = specifier.replace('@/', '');
    return {
      shortCircuit: true,
      url: pathToFileURL(resolvePath(baseDir, 'src', path)).href,
    };
  }
  if (specifier.startsWith('@tests/')) {
    const path = specifier.replace('@tests/', '');
    return {
      shortCircuit: true,
      url: pathToFileURL(resolvePath(baseDir, 'tests', path)).href,
    };
  }
  return nextResolve(specifier, context);
}
