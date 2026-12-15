import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateMiddlewareTemplate } from '../templates/generateMiddlewareTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:middleware')
	.description('Create a new middleware')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the middleware')
	.action(async (feature, name) => {
		const middlewareName = name.split('/').at(-1).replace('Middleware', '')
		const capitalizedMiddlewareName = `${middlewareName.charAt(0).toUpperCase()}${middlewareName.slice(1)}`
		const middlewarePath = name.split('/').slice(0, -1).join('/')
		const newMiddlewareName = `${pluralize(capitalizedMiddlewareName)}Middleware`
		const newMiddlewarePath = `./src/features/${feature}/middlewares/${middlewarePath}/${newMiddlewareName}.ts`

		const isFileExist = await Bun.file(newMiddlewarePath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newMiddlewareName} Middleware Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateMiddlewareTemplate(newMiddlewareName)
						const formattedContent = await formatSnippet(content)
						Bun.write(newMiddlewarePath, formattedContent)
						logger.success(`${newMiddlewareName} Middleware Created Successfully! 🎉`)
					} else {
						logger.info('Middleware Creation Aborted! 🚨')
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
			const content = generateMiddlewareTemplate(newMiddlewareName)
			const formattedContent = await formatSnippet(content)
			Bun.write(newMiddlewarePath, formattedContent)
			logger.success(`${newMiddlewareName} Middleware Created Successfully! 🎉`)
		}
	})
