import reactConfig from '@learnverse/config/eslint/react';
import globals from 'globals';

export default [
  ...reactConfig,
  {
    files: ['src/lib/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
];
