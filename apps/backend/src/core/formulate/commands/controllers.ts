import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateControllerTemplate } from '../templates/generateControllerTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:controller')
	.description('Create a new controller for a feature')
	.argument('<feature>', 'The name of the feature folder')
	.argument('<name>', 'The name of the controller')
	.action(async (feature, name) => {
		const controllerName = name.split('/').at(-1).replace('Controller', '')
		const capitalizedControllerName = `${controllerName.charAt(0).toUpperCase()}${controllerName.slice(1)}`
		const controllerPath = name.split('/').slice(0, -1).join('/')
		const newControllerName = `${pluralize(capitalizedControllerName)}Controller`
		const newControllerPath = `./src/features/${feature}/controllers/${controllerPath}/${newControllerName}.ts`

		const isFileExist = await Bun.file(newControllerPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newControllerName} Controller Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateControllerTemplate({
							className: newControllerName,
							featureName: capitalizedControllerName,
						})
						const formattedContent = await formatSnippet(content)
						Bun.write(newControllerPath, formattedContent)
						logger.success(`${newControllerName} Controller Created Successfully! 🎉`)
					} else {
						logger.info('Controller Creation Aborted! 🚨')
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
			const content = generateControllerTemplate({
				className: newControllerName,
				featureName: capitalizedControllerName,
			})
			const formattedContent = await formatSnippet(content)
			Bun.write(newControllerPath, formattedContent)
			logger.success(`${newControllerName} Controller Created Successfully! 🎉`)
		}
	})
