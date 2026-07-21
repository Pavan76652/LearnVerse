import reactConfig from '@learnverse/config/eslint/react';
import globals from 'globals';

export default [
  ...reactConfig,
  {
    files: ['src/hooks/**/*.ts', 'src/lib/**/*.ts', 'src/stores/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
];
