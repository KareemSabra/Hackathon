import inquirer from 'inquirer'
import pluralize, { singular } from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateValidatorTemplate } from '../templates/generateValidatorTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:validator')
	.description('Create a new validator')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the validator')
	.option('--uuid', 'Make the primary key uuid')
	.action(async (feature, name, options) => {
		const validatorName = name.split('/').at(-1).replace('Validator', '')
		const capitalizedValidatorName = `${validatorName.charAt(0).toUpperCase()}${validatorName.slice(1)}`
		const validatorPath = name.split('/').slice(0, -1).join('/')
		const newValidatorName = `${pluralize(capitalizedValidatorName)}Validator`
		const newValidatorPath = `./src/features/${feature}/validators/${validatorPath}/${newValidatorName}.ts`

		const isFileExist = await Bun.file(newValidatorPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newValidatorName} Validator Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateValidatorTemplate({
							className: newValidatorName,
							modelName: singular(capitalizedValidatorName),
							isPrimaryKeyUUID: options.uuid,
						})
						const formattedContent = await formatSnippet(content)
						Bun.write(newValidatorPath, formattedContent)
						logger.success(`${newValidatorName} Validator Created Successfully! 🎉`)
					} else {
						logger.info('Validator Creation Aborted! 🚨')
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
			const content = generateValidatorTemplate({
				className: newValidatorName,
				modelName: singular(capitalizedValidatorName),
				isPrimaryKeyUUID: options.uuid,
			})
			const formattedContent = await formatSnippet(content)
			Bun.write(newValidatorPath, formattedContent)
			logger.success(`${newValidatorName} Validator Created Successfully! 🎉`)
		}
	})
