// eslint-disable-next-line import/default
import prettier from 'prettier'

export async function formatSnippet(codeSnippet: string) {
	return await prettier.format(codeSnippet, {
		parser: 'babel-ts',
		trailingComma: 'es5',
		semi: false,
		singleQuote: true,
		useTabs: true,
		quoteProps: 'consistent',
		arrowParens: 'always',
		printWidth: 120,
		tabWidth: 4,
	})
}
