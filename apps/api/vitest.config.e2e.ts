import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

// Load environment variables for the test environment
// If .env.test is not present, he ignore it and does not override existing environment variables.
const testEnv = loadEnv('test', process.cwd(), '');
for (const [key, value] of Object.entries(testEnv)) {
  process.env[key] ??= value;
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    fileParallelism: false,
  },
});
