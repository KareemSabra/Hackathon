import { camelCase, pascalCase } from 'change-case'
import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateRouterTemplate } from '../templates/generateRouterTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:router')
	.description('Create a new router for a feature')
	.argument('<feature>', 'The name of the feature folder')
	.argument('<name>', 'The name of the router')
	.option('-s, --scope <scope>', 'The scope of the router')
	.action(async (feature, name, option) => {
		const scope = option.scope
		const routerName = name.split('/').at(-1).replace('Router', '')
		const capitalizedRouterName = pascalCase(routerName)
		const newRouterName = `${camelCase(capitalizedRouterName)}Routes`
		const controllerName = `${pascalCase(pluralize(feature))}Controller`
		const newRouterFileName = `${scope}Routes`
		const newRouterPath = `./src/features/${feature}/routes/${newRouterFileName}.ts`

		const isFileExist = await Bun.file(newRouterPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newRouterName} Router Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateRouterTemplate({
							controllerName,
							scope,
							featureName: capitalizedRouterName,
						})
						const formattedContent = await formatSnippet(content)
						Bun.write(newRouterPath, formattedContent)
						logger.success(`${newRouterName} Router Created Successfully! 🎉`)
					} else {
						logger.info('Router Creation Aborted! 🚨')
						return
					}
				})
				.catch((error) => {
					if (error.isTtyError) {
						logger.error('Prompt couldn\'t be rendered in the current environment')
					} else {
						logger.error(error)
					}
				})
			return
		} else {
			const content = generateRouterTemplate({
				controllerName,
				scope,
				featureName: capitalizedRouterName,
			})
			const formattedContent = await formatSnippet(content)
			Bun.write(newRouterPath, formattedContent)
			logger.success(`${newRouterName} Router Created Successfully! 🎉`)
		}
	})
