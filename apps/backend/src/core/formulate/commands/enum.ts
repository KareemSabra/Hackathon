import { pascalCase } from 'change-case'
import inquirer from 'inquirer'
import { singular } from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateEnumTemplate } from '../templates/generateEnumTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:enum')
	.description('Create a new enum')
	.argument('<feature>', 'Name of the feature folder')
	.argument('<name>', 'Name of the enum')
	.action(async (feature: string, name: string) => {
		const enumName = pascalCase(singular(name))
		const newEnumPath = `./src/features/${feature}/enums/${enumName}.ts`

		const isFileExist = await Bun.file(newEnumPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${enumName} Enum Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateEnumTemplate({ enumName })
						const formattedContent = await formatSnippet(content)
						Bun.write(newEnumPath, formattedContent)
						logger.success(`${enumName} Enum Created Successfully! 🎉`)
					} else {
						logger.info('Enum Creation Aborted! 🚨')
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
		const content = generateEnumTemplate({ enumName })
		const formattedContent = await formatSnippet(content)
		Bun.write(newEnumPath, formattedContent)
		logger.success(`${enumName} Enum Created Successfully! 🎉`)
	})
