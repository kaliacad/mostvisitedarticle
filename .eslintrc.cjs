module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs', 'test-results', 'playwright-report', 'blob-report'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: 'detect' } },
  plugins: ['react-refresh'],
  rules: {
    'react/jsx-no-target-blank': 'off',
    "no-unused-vars": "error",
    "no-console": "error",
    "react/prop-types": "off",
    "prefer-const": ["error", { "ignoreReadBeforeAssign": true }],
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
  overrides: [
    {
      // Playwright tests and config run in Node, not in the browser
      files: ['test/e2e/**/*.js', 'playwright.config.js'],
      env: { node: true },
    },
  ],
}
