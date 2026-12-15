import inquirer from 'inquirer'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateServiceTemplate } from '../templates/generateServiceTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:service')
	.description('Create a new service')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the service')
	.action(async (feature, name) => {
		const serviceName = name.split('/').at(-1).replace('Service', '')
		const capitalizedServiceName = `${serviceName.charAt(0).toUpperCase()}${serviceName.slice(1)}`
		const servicePath = name.split('/').slice(0, -1).join('/')
		const newServiceName = `${capitalizedServiceName}Service`
		const newServicePath = `./src/features/${feature}/services/${servicePath}/${newServiceName}.ts`

		const isFileExist = await Bun.file(newServicePath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newServiceName} Service Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateServiceTemplate({ className: newServiceName })
						const formattedContent = await formatSnippet(content)
						Bun.write(newServicePath, formattedContent)
						logger.success(`${newServiceName} Service Created Successfully! 🎉`)
					} else {
						logger.info('Service Creation Aborted! 🚨')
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
			const content = generateServiceTemplate({ className: newServiceName })
			const formattedContent = await formatSnippet(content)
			Bun.write(newServicePath, formattedContent)
			logger.success(`${newServiceName} Service Created Successfully! 🎉`)
		}
	})
