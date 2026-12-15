import { camelCase } from 'change-case'
import pluralize, { singular } from 'pluralize'

type GenerateSerializerTemplateParams = {
	className: string
	modelName: string
}

export function generateSerializerTemplate({ className, modelName }: GenerateSerializerTemplateParams) {
	const variableName = camelCase(modelName)
	const pluralizedVariableName = pluralize(variableName)
	const singularizedVariableName = singular(pluralizedVariableName)
	const singularizedModelName = singular(modelName)

	return `
	import type { ${singularizedModelName} } from '../../types/${singularizedModelName}'

	import type { SerializerContext } from '@/core/serializer/types/SerializerContext'

	export default class ${className} {
	constructor(protected context: SerializerContext) {}
	
		// ----------------------------------------------------------------------------------------------------
		// MARK: Summary
		// ----------------------------------------------------------------------------------------------------
		async summary(${singularizedVariableName}: ${singularizedModelName} | null) {
			if (!${singularizedVariableName}) return null

			return {
				id: ${singularizedVariableName}.id,
				// Add your code here
				created_at: ${singularizedVariableName}.createdAt,
				updated_at: ${singularizedVariableName}.updatedAt,
			}
		}
	
		// ----------------------------------------------------------------------------------------------------
		// MARK: Brief
		// ----------------------------------------------------------------------------------------------------
		async brief(${singularizedVariableName}: ${singularizedModelName} | null) {
			if (!${singularizedVariableName}) return null

			return {
				id: ${singularizedVariableName}.id,
				// Add your code here
				created_at: ${singularizedVariableName}.createdAt,
				updated_at: ${singularizedVariableName}.updatedAt,
			}
		}
	
		// ----------------------------------------------------------------------------------------------------
		// MARK: Full Details
		// ----------------------------------------------------------------------------------------------------
		async full(${singularizedVariableName}: ${singularizedModelName} | null) {
			if (!${singularizedVariableName}) return null

			return {
				id: ${singularizedVariableName}.id,
				// Add your code here
				created_at: ${singularizedVariableName}.createdAt,
				updated_at: ${singularizedVariableName}.updatedAt,
			}
		}
	
		// ----------------------------------------------------------------------------------------------------
		// MARK: Upserted
		// ----------------------------------------------------------------------------------------------------
		async upserted(${singularizedVariableName}: ${singularizedModelName} | null) {
			if (!${singularizedVariableName}) return null

			return {
				id: ${singularizedVariableName}.id,
				// Add your code here
				created_at: ${singularizedVariableName}.createdAt,
				updated_at: ${singularizedVariableName}.updatedAt,
			}
		}
	}
    `
}
