import { camelCase, snakeCase } from 'change-case'

type GenerateRouterTemplateParams = {
	controllerName: string
	scope: string
	featureName: string
}
export function generateRouterTemplate({ controllerName, scope, featureName }: GenerateRouterTemplateParams) {
	return `
        import { Elysia } from 'elysia'

		import ${controllerName} from '../controllers/${scope}/${controllerName}'

		export const ${camelCase(featureName)}Routes = new Elysia({ prefix: '/${snakeCase(featureName)}' })
			.get('/', ${controllerName}.index)
			.get('/:id', ${controllerName}.show)
			.post('/', ${controllerName}.create)
			.put('/:id', ${controllerName}.update)
			.delete('/:id', ${controllerName}.delete)
        `
}
