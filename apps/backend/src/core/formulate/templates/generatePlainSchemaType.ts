import { camelCase } from 'change-case'
import pluralize from 'pluralize'

type GeneratePlainSchemaTypeParams = {
	typeName: string
}

export function generatePlainSchemaType({ typeName }: GeneratePlainSchemaTypeParams): string {
	const schemaName = camelCase(pluralize(typeName))
	return `
        import type { ${schemaName} } from '../schemas/${schemaName}'

		export type Plain${typeName} = typeof ${schemaName}.$inferSelect
    `
}
