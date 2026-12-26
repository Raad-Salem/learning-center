import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import type { Plugin } from 'vite';

const RUNTIMES: Record<string, string> = {
  'virtual:sandbox/react': 'sandbox/react.ts',
  'virtual:sandbox/native': 'sandbox/native.ts',
};
const TS_LIBS = 'virtual:ts-libs';

/**
 * Lessons run React code inside a sandboxed iframe with no access to this site.
 * That iframe cannot import modules, so React is bundled here into one inline script.
 */
export function sandboxPlugin(): Plugin {
  let root = '';
  const cache = new Map<string, string>();
  return {
    name: 'learning-center:sandbox',
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      return id in RUNTIMES || id === TS_LIBS ? `\0${id}` : undefined;
    },
    async load(id) {
      if (id === `\0${TS_LIBS}`) {
        const dir = dirname(createRequire(import.meta.url).resolve('typescript'));
        const libs: Record<string, string> = {};
        for (const file of readdirSync(dir)) {
          if (/^lib\.(es(5|20\d\d)|decorators).*\.d\.ts$/.test(file) && !file.includes('.full.')) {
            libs[file] = readFileSync(join(dir, file), 'utf8');
          }
        }
        return `export default ${JSON.stringify(libs)};`;
      }
      const entry = RUNTIMES[id.slice(1)];
      if (!entry) return;
      let code = cache.get(entry);
      if (!code) {
        const result = await build({
          entryPoints: [resolve(root, entry)],
          bundle: true,
          write: false,
          minify: true,
          format: 'iife',
          target: 'es2022',
          legalComments: 'none',
          resolveExtensions: ['.web.js', '.js', '.ts', '.tsx', '.json'],
          alias: { 'react-native': 'react-native-web' },
          // The development build keeps React's readable error messages.
          define: { 'process.env.NODE_ENV': '"development"', global: 'globalThis', __DEV__: 'true' },
        });
        code = result.outputFiles[0]!.text.replaceAll('</script', '<\\/script');
        cache.set(entry, code);
      }
      return `export default ${JSON.stringify(code)};`;
    },
  };
}
