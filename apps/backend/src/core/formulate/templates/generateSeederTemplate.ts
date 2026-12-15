type GenerateSeederTemplateParams = {
	className: string
	repositoryName: string
}

export function generateSeederTemplate({ className, repositoryName }: GenerateSeederTemplateParams) {
	return `
		import { ${repositoryName} } from '../schemas/${repositoryName}'

		import database from '@/core/database'

		export default class ${className} {
			static async seed() {
				await database.insert(${repositoryName}).values([
					{
						// Remove this comment and add your data here
					},
				])
			}
		}
    `
}
