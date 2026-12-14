import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, lazyPlugins } from 'vite-plus';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-cloudflare';

export default defineConfig({
  fmt: {
    // non-defaults
    singleQuote: true,
    printWidth: 80,
    sortPackageJson: {
      sortScripts: true,
    },
    overrides: [
      {
        files: ['**/*.json', '**/*.jsonc'],
        options: {
          trailingComma: 'none',
        },
      },
    ],
  },
  lint: {
    jsPlugins: [
      { name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
      'eslint-plugin-svelte',
    ],
    plugins: ['typescript', 'import', 'jsx-a11y', 'unicorn'],
    env: {
      browser: true,
    },
    ignorePatterns: ['**/*.md', '**/*.mdx', '.svelte-kit/*'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
      'eslint/curly': ['error', 'all'],
      'eslint/no-duplicate-imports': 'error',
      'eslint/no-nested-ternary': 'error',
      'eslint/no-console': 'warn',
      'import/no-cycle': 'error',
      'typescript/no-explicit-any': 'error',
      'typescript/no-non-null-asserted-optional-chain': 'error',
      'typescript/no-unnecessary-condition': 'error',
      'typescript/consistent-type-imports': [
        'error',
        {
          disallowTypeAnnotations: false,
          fixStyle: 'inline-type-imports',
          prefer: 'type-imports',
        },
      ],
    },
    overrides: [
      {
        files: ['**/*.{ts,tsx}'],
        rules: {
          'eslint/no-shadow': 'warn',
        },
      },
      {
        files: ['**/*.svelte'],
        // coverage subset of eslint-plugin-svelte recommended ruleset that
        // flows through oxlint's js-plugin bridge
        rules: {
          'svelte/comment-directive': 'error',
          'svelte/no-dupe-else-if-blocks': 'error',
          'svelte/no-dupe-on-directives': 'error',
          'svelte/no-dupe-style-properties': 'error',
          'svelte/no-dupe-use-directives': 'error',
          'svelte/no-dynamic-slot-name': 'error',
          'svelte/no-extra-reactive-curlies': 'error',
          'svelte/no-immutable-reactive-statements': 'error',
          'svelte/no-inline-styles': 'off',
          'svelte/no-inner-declarations': 'error',
          'svelte/no-not-function-handler': 'error',
          'svelte/no-object-in-text-mustaches': 'error',
          'svelte/no-reactive-functions': 'warn',
          'svelte/no-reactive-literals': 'warn',
          'svelte/no-restricted-html-elements': 'off',
          'svelte/no-shorthand-style-property-overrides': 'error',
          'svelte/no-spaces-around-equal-signs-in-attribute': 'error',
          'svelte/no-target-blank': 'error',
          'svelte/no-unknown-style-directive-property': 'error',
          'svelte/no-unused-svelte-ignore': 'error',
          'svelte/no-useless-mustaches': 'error',
          'svelte/prefer-class-directive': 'off',
          'svelte/prefer-style-directive': 'warn',
          'svelte/require-each-key': 'warn',
          'svelte/require-optimized-style-attribute': 'off',
          'svelte/require-stores-init': 'error',
          'svelte/spaced-html-comment': 'error',
          'svelte/system': 'error',
          'svelte/valid-compile': 'error',
          'svelte/valid-each-key': 'error',
          'svelte/valid-prop-names-in-kit-pages': 'error',
        },
      },
    ],
  },
  plugins: lazyPlugins(() => [
    sveltekit({
      adapter: adapter(),
    }),
    tailwindcss(),
  ]),
});
