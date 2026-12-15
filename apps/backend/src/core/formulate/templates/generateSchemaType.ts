type GenerateSchemaTypeParams = {
	typeName: string
}

export function generateSchemaType({ typeName }: GenerateSchemaTypeParams): string {
	// const schemaName = camelCase(pluralize(typeName))
	return `
		import type { Plain${typeName} } from './Plain${typeName}'

		export type ${typeName} = Plain${typeName}
    `
}
