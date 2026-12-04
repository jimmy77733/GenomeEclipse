import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      '.vite/**',
      'node_modules/**',
      'data/**',
      'concept/**',
      'reference/**',
      'taxonomy.json',
      'build.py',
      'scripts/**',
      'review/**',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
);
