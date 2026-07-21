import reactConfig from '@learnverse/config/eslint/react';
import globals from 'globals';

export default [
  ...reactConfig,
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
];
