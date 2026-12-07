import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'scripts'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/text-\\[([0-9]|1[01])px\\]/]',
          message:
            'Do not use arbitrary text-[Npx] sizes below 12px. Use the 6-role typography scale (text-display, text-h2, text-h3, text-body-lg, text-body, text-caption).',
        },
        {
          selector: 'JSXAttribute Literal[value=/#[0-9a-fA-F]{3,8}/]',
          message:
            'Do not hardcode hex colors in JSX attributes. Use semantic design tokens from tokens.css.',
        },
      ],
    },
  }
);
