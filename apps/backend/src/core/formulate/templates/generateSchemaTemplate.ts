import { camelCase, snakeCase } from 'change-case'
import pluralize, { singular } from 'pluralize'

type GenerateSchemaTemplateParams = {
	className: string
	schemaName: string
	isPrimaryKeyUUID: boolean
}

export function generateSchemaTemplate({ className, schemaName, isPrimaryKeyUUID }: GenerateSchemaTemplateParams) {
	const variableName = snakeCase(schemaName)
	const pluralizedVariableName = pluralize(variableName)
	const primaryKeyColumn = isPrimaryKeyUUID ? 'uuidPrimaryColumn' : 'serialPrimaryColumn'

	return `
		// import { relations } from 'drizzle-orm'
		import { pgTable } from 'drizzle-orm/pg-core'

		import { ${primaryKeyColumn}, timestampsColumns } from '@/core/drizzle/columns'

		export const ${camelCase(pluralizedVariableName)} = pgTable('${pluralizedVariableName}', {
			...${primaryKeyColumn},
			// Remove this line and add the schema columns here
			...timestampsColumns,
		})

		// export const ${camelCase(pluralizedVariableName)}Relations = relations(${camelCase(pluralizedVariableName)}, ({}) => ({}))

		export const ${camelCase(singular(className))}Columns = Object.keys(${camelCase(pluralizedVariableName)})
    `
}
