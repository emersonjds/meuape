import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    target: 'es2023',
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules/ }] } },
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
