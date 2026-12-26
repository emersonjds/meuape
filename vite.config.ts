import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const worker = 'service-worker.js';

const listOfflineFiles = (): Plugin => ({
  name: 'list-offline-files',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    async handler(_options, bundle) {
      const page = bundle['index.html'];
      const script = bundle[worker];
      if (page?.type !== 'asset' || script?.type !== 'chunk')
        throw new Error('The page or the service worker is missing from the build');
      const files = Object.keys(bundle)
        .filter((name) => name !== 'index.html' && name !== worker)
        .map((name) => `/${name}`);
      const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(`${page.source}`),
      );
      const version = new Uint8Array(digest).join('');
      script.code = `// ${version}\nconst __FILES__ = ${JSON.stringify(files)};\n${script.code}`;
    },
  },
});

export default defineConfig({
  plugins: [listOfflineFiles()],
  build: {
    target: 'es2023',
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      input: { index: 'index.html', 'service-worker': 'src/app/service-worker.ts' },
      output: {
        entryFileNames: ({ name }) =>
          name === 'service-worker' ? worker : 'assets/[name]-[hash].js',
        codeSplitting: { groups: [{ name: 'three', test: /node_modules/ }] },
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      include: ['src/{entities,features,shared}/**/*.ts'],
      exclude: [
        'src/shared/scene/stage.ts',
        'src/entities/apartment/city.ts',
        'src/entities/furniture/screens.ts',
      ],
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
});
