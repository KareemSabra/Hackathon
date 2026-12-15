import { pascalCase } from 'change-case'
import pluralize from 'pluralize'

type GenerateControllerTemplateParams = {
	className: string
	featureName: string
}
export function generateControllerTemplate({ className, featureName }: GenerateControllerTemplateParams) {
	return `
        import type { HTTPContext } from '@/core/http/types/HTTPContext'

        export default class ${className} {
			// ----------------------------------------------------------------------------------------------------
			// MARK: List ${pascalCase(pluralize(featureName), { delimiter: ' ' })}
			// ----------------------------------------------------------------------------------------------------
			public static async index({ request, response }: HTTPContext) {
                // Add your code here
            }

			// ----------------------------------------------------------------------------------------------------
			// MARK: Show ${pascalCase(featureName, { delimiter: ' ' })}
			// ----------------------------------------------------------------------------------------------------
			public static async show({ request, response }: HTTPContext) {
				// Add your code here
            }

			// ----------------------------------------------------------------------------------------------------
			// MARK: Create ${pascalCase(featureName, { delimiter: ' ' })}
			// ----------------------------------------------------------------------------------------------------
			public static async create({ request, response }: HTTPContext) {
				// Add your code here
            }

			// ----------------------------------------------------------------------------------------------------
			// MARK: Update ${pascalCase(featureName, { delimiter: ' ' })}
			// ----------------------------------------------------------------------------------------------------
			public static async update({ request, response }: HTTPContext) {
				// Add your code here
            }

			// ----------------------------------------------------------------------------------------------------
			// MARK: Delete ${pascalCase(featureName, { delimiter: ' ' })}
			// ----------------------------------------------------------------------------------------------------
			public static async delete({ request, response }: HTTPContext) {
				// Add your code here
            }
        }
        `
}
