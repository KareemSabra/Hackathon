import js from '@eslint/js'
import json from '@eslint/json'
import stylistic from '@stylistic/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import importPlugin from 'eslint-plugin-import'
import eslintPluginUnicorn from 'eslint-plugin-unicorn'
import unusedImports from 'eslint-plugin-unused-imports'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
	globalIgnores([ 'tsconfig.json', '.vscode/*', 'node_modules', 'build/*' ]),
	{ files: [ '**/*.{js,mjs,cjs,ts,mts,cts}' ], plugins: { js }, extends: [ 'js/recommended' ] },
	{ files: [ '**/*.{js,mjs,cjs,ts,mts,cts}' ], languageOptions: { globals: globals.browser } },
	tseslint.configs.recommended,
	eslintConfigPrettier,
	importPlugin.flatConfigs.recommended,
	{
		files: [ '**/*.{js,mjs,cjs,ts,mts,cts}' ],
		languageOptions: {
			globals: globals.builtin,
		},
		plugins: {
			unicorn: eslintPluginUnicorn,
		},
		rules: {
			'unicorn/better-regex': 'error',
			'unicorn/catch-error-name': 'error',
			'unicorn/consistent-date-clone': 'error',
			'unicorn/consistent-empty-array-spread': 'error',
			'unicorn/consistent-existence-index-check': 'error',
			'unicorn/consistent-function-scoping': 'error',
			// 'unicorn/custom-error-definition': 'error',
			'unicorn/empty-brace-spaces': 'error',
			'unicorn/error-message': 'error',
			// 'unicorn/expiring-todo-comments': 'error',
			'unicorn/explicit-length-check': 'error',
			'unicorn/new-for-builtins': 'error',
			'unicorn/no-anonymous-default-export': 'error',
			'unicorn/no-array-callback-reference': 'error',
			'unicorn/no-array-for-each': 'error',
			// 'unicorn/no-await-expression-member': 'error',
			'unicorn/no-await-in-promise-methods': 'error',
			'unicorn/no-console-spaces': 'error',
			'unicorn/no-document-cookie': 'error',
			'unicorn/no-empty-file': 'error',
			'unicorn/no-for-loop': 'error',
			'unicorn/no-hex-escape': 'error',
			'unicorn/no-instanceof-array': 'error',
			'unicorn/no-invalid-remove-event-listener': 'error',
			// 'unicorn/no-keyword-prefix': 'error', //TODO: Enable later
			'unicorn/no-nested-ternary': 'error',
			'unicorn/no-new-array': 'error',
			'unicorn/no-new-buffer': 'error',
			'unicorn/no-object-as-default-parameter': 'error',
			'unicorn/no-lonely-if': 'error',
			'unicorn/no-named-default': 'error',
			'unicorn/no-negated-condition': 'error',
			'unicorn/no-negation-in-equality-check': 'error',
			// 'unicorn/no-null': 'error',
			'unicorn/no-single-promise-in-promise-methods': 'error',
			// 'unicorn/no-static-only-class': 'error',
			'unicorn/no-typeof-undefined': 'error',
			'unicorn/no-unnecessary-await': 'error',
			'unicorn/no-unreadable-iife': 'error',
			'unicorn/no-unused-properties': 'error',
			'unicorn/no-useless-fallback-in-spread': 'error',
			'unicorn/no-useless-length-check': 'error',
			'unicorn/no-useless-spread': 'error',
			'unicorn/no-useless-switch-case': 'error',
			'unicorn/no-useless-undefined': 'error',
			'unicorn/no-zero-fractions': 'error',
			'unicorn/numeric-separators-style': 'error',
			'unicorn/prefer-array-find': 'error',
			'unicorn/prefer-array-flat-map': 'error',
			'unicorn/prefer-array-index-of': 'error',
			'unicorn/prefer-array-some': 'error',
			'unicorn/prefer-at': 'error',
			'unicorn/prefer-date-now': 'error',
			'unicorn/prefer-default-parameters': 'error',
			'unicorn/prefer-export-from': 'error',
			'unicorn/prefer-includes': 'error',
			'unicorn/prefer-logical-operator-over-ternary': 'error',
			'unicorn/prefer-math-min-max': 'error',
			'unicorn/prefer-negative-index': 'error',
			'unicorn/prefer-optional-catch-binding': 'error',
			'unicorn/prefer-prototype-methods': 'error',
			'unicorn/prefer-switch': 'error',
			'unicorn/require-number-to-fixed-digits-argument': 'error',
			'unicorn/string-content': 'error',
			'unicorn/switch-case-braces': 'error',
			'unicorn/throw-new-error': 'error',
		}
	},
	{ files: [ '**/*.json' ], plugins: { json }, language: 'json/json', extends: [ 'json/recommended' ] },
	{
		plugins: {
			'unused-imports': unusedImports,
		},
		rules: {
			'no-unused-vars': 'off', // or "@typescript-eslint/no-unused-vars": "off",
			'unused-imports/no-unused-imports': 'error',
			'unused-imports/no-unused-vars': [
				'warn',
				{
					'vars': 'all',
					'varsIgnorePattern': '^_',
					'args': 'after-used',
					'argsIgnorePattern': '^_',
				},
			],
		}
	},
	{
		files: [ '**/*.{js,mjs,cjs,ts,mts,cts}' ],
		languageOptions: {
			ecmaVersion: 'latest',
			sourceType: 'module',
		},
		rules: {
			'no-unused-vars': 'off',
			'import/no-dynamic-require': 'warn',
			'import/no-named-as-default': 'off',
			'import/order': [
				'error',
				{
					'groups': [
						'external',
						'builtin',
						'internal',
						'parent',
						'sibling',
						'index'
					],
					'newlines-between': 'always',
					'alphabetize': {
						'order': 'asc',
						'caseInsensitive': true
					}
				}
			],
			'@typescript-eslint/consistent-type-imports': 'error',
		},
	},
	{
		files: [ '**/*.{js,mjs,cjs,ts,mts,cts}' ],
		plugins: { '@stylistic': stylistic },
		rules: {
			'@stylistic/eol-last': 'error',
			'@stylistic/no-extra-semi': 'error',
			'@stylistic/no-multi-spaces': 'error',
			'@stylistic/no-multiple-empty-lines': 'error'
		}
	},
	{
		rules: {

			// "@typescript-eslint/no-extraneous-class": "off",
			// "@typescript-eslint/unbound-method": "off",
			// "@typescript-eslint/require-await": "off",
			// "@typescript-eslint/no-unsafe-enum-comparison": "off",
			// "@typescript-eslint/no-unsafe-assignment": "off", // TODO: Remove this rule later
			// "@typescript-eslint/no-non-null-assertion": "off", // TODO: Remove this rule later
			// "@typescript-eslint/no-unsafe-call": "off", // TODO: Remove this rule later
			// "@typescript-eslint/no-unsafe-member-access": "off", // TODO: Remove this rule later
			// "@typescript-eslint/no-unsafe-return": "off", // TODO: Remove this rule later
			// "@typescript-eslint/no-unsafe-argument": "off", // TODO: Remove this rule later
			// "@typescript-eslint/no-floating-promises": "off", // TODO: Remove this rule later
			// "@typescript-eslint/use-unknown-in-catch-callback-variable": "off", // TODO: Remove this rule later
			// "@typescript-eslint/no-useless-constructor": "off", // TODO: Remove this rule later
			// "@typescript-eslint/restrict-template-expressions": [
			//     "error",
			//     {
			//         "allowNumber": true,
			//         "allowBoolean": true
			//     }
			// ],
			// "@typescript-eslint/no-unused-vars": "off",
			// "@typescript-eslint/ban-types": "error",
			'import/no-unresolved': 'off',
			'@typescript-eslint/no-explicit-any': 'off',
			'quotes': [
				'error',
				'single'
			],
			'no-console': 'warn',
			// 'indent': [
			// 	'error',
			// 	'tab',
			// 	{
			// 		'SwitchCase': 1
			// 	}
			// ],
			'prefer-const': 'error',
			'prefer-template': 'error',
			'semi': [
				'error',
				'never'
			],
			'no-multiple-empty-lines': [
				'error',
				{
					'max': 1,
					'maxEOF': 1,
					'maxBOF': 0
				}
			],
			'object-shorthand': [
				'error',
				'always'
			],
			'object-curly-spacing': [
				'error',
				'always'
			],
			'object-curly-newline': [
				'error',
				{
					'multiline': true,
					'consistent': true
				}
			],
			'camelcase': [
				'error',
				{
					'properties': 'never',
					'ignoreDestructuring': false
				}
			],
		}
	}
])
