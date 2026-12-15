import { pascalCase } from 'change-case'
import inquirer from 'inquirer'
import { singular } from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateTypeTemplate } from '../templates/generateTypeTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:type')
	.description('Create a new type')
	.argument('<feature>', 'Name of the feature folder')
	.argument('<name>', 'Name of the type')
	.action(async (feature: string, name: string) => {
		const typeName = pascalCase(singular(name))
		const newTypePath = `./src/features/${feature}/types/${typeName}.ts`

		const isFileExist = await Bun.file(newTypePath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${typeName} Type Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateTypeTemplate({ typeName })
						const formattedContent = await formatSnippet(content)
						Bun.write(newTypePath, formattedContent)
						logger.success(`${typeName} Type Created Successfully! 🎉`)
					} else {
						logger.info('Type Creation Aborted! 🚨')
						return
					}
				})
				.catch((error: any) => {
					if (error.isTtyError) {
						logger.error('Prompt couldn\'t be rendered in the current environment')
					} else {
						logger.error(error)
					}
				})
			return
		}
		const content = generateTypeTemplate({ typeName })
		const formattedContent = await formatSnippet(content)
		Bun.write(newTypePath, formattedContent)
		logger.success(`${typeName} Type Created Successfully! 🎉`)
	})
