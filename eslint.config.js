import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'creative-store/admin/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
