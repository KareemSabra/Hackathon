type GenerateRepositoryTemplateParams = {
	className: string
	schemaName: string
}
export function generateRepositoryTemplate({ className, schemaName }: GenerateRepositoryTemplateParams) {
	return `
		import type { DBQueryConfig } from 'drizzle-orm'
		
		import { ${schemaName} } from '../schemas/${schemaName}'

		import BaseRepository from '@/core/drizzle/BaseRepository'

		export default class ${className} extends BaseRepository {
			static table = ${schemaName}

			static get basePreload(): DBQueryConfig['with'] {
				return {
					// Add your base preload here
				}
			}
		}
    `
}
