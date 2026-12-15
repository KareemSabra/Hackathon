import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateSerializerTemplate } from '../templates/generateSerializerTemplate'

import { logger } from '@/core/logger'

// File Content

// Command
program
	.command('make:serializer')
	.description('Create a new serializer')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the serializer')
	.action(async (feature, name) => {
		const serializerName = name.split('/').at(-1).replace('Serializer', '')
		const capitalizedSerializerName = `${serializerName.charAt(0).toUpperCase()}${serializerName.slice(1)}`
		const serializerPath = name.split('/').slice(0, -1).join('/')
		const newSerializerName = `${pluralize(capitalizedSerializerName)}Serializer`
		const newSerializerPath = `./src/features/${feature}/serializers/${serializerPath}/${newSerializerName}.ts`

		const isFileExist = await Bun.file(newSerializerPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newSerializerName} Serializer Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateSerializerTemplate({
							className: newSerializerName,
							modelName: capitalizedSerializerName,
						})
						const formattedContent = await formatSnippet(content)
						Bun.write(newSerializerPath, formattedContent)
						logger.success(`${newSerializerName} Serializer Created Successfully! 🎉`)
					} else {
						logger.info('Serializer Creation Aborted! 🚨')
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
			const content = generateSerializerTemplate({
				className: newSerializerName,
				modelName: capitalizedSerializerName,
			})
			const formattedContent = await formatSnippet(content)
			Bun.write(newSerializerPath, formattedContent)
			logger.success(`${newSerializerName} Serializer Created Successfully! 🎉`)
		}
	})
