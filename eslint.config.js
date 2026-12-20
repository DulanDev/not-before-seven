import vue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'

const noSkippedTests = {
  selector: "MemberExpression[object.name=/^(it|test|describe)$/][property.name=/^(skip|only|todo)$/]",
  message: 'Every test runs. Fix the code or report the mismatch.',
}

export default tseslint.config(
  { ignores: ['dist'] },
  // A rule can't be switched off from inside a file.
  { linterOptions: { noInlineConfig: true } },
  ...tseslint.configs.recommended,
  ...vue.configs['flat/essential'],
  { files: ['**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } } },
  {
    rules: {
      'no-console': 'error',
      'vue/no-v-html': 'error',
      'no-restricted-globals': ['error', { name: 'fetch', message: 'This version makes no network calls.' }],
      'no-restricted-syntax': ['error', noSkippedTests],
    },
  },
  {
    // The logic knows nothing about the page or the recordings.
    files: ['src/domain/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['vue', '**/ui/**', '**/*.vue'], message: 'src/domain must not depend on the page.' },
          { group: ['**/data/**'], message: 'Pass data in as a parameter.' },
        ],
      }],
      'no-restricted-globals': ['error', 'window', 'document', 'fetch', 'localStorage'],
    },
  },
  {
    // Only tests may know the expected results.
    files: ['src/ui/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['**/expected-plans.json'], message: 'Calculate the plan. Expected results are for tests.' }],
      }],
    },
  },
)
