import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { logger } from '../../logger'
import { formatSnippet } from '../helpers'
import program from '../program'
import { generateRepositoryTemplate } from '../templates/generateRepositoryTemplate'

program
	.command('make:repository')
	.description('Create a new repository')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the repository')
	.action(async (feature, name) => {
		const repositoryName = name.split('/').at(-1).replace('Repository', '')
		const schemaName = pluralize(repositoryName)
		const capitalizedRepositoryName = `${repositoryName.charAt(0).toUpperCase()}${repositoryName.slice(1)}`
		const repositoryPath = name.split('/').slice(0, -1).join('/')
		const newRepositoryName = pluralize(capitalizedRepositoryName)
		const newRepositoryPath = `./src/features/${feature}/repositories/${repositoryPath}/${newRepositoryName}.ts`

		const isFileExist = await Bun.file(newRepositoryPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newRepositoryName} Repository Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateRepositoryTemplate({
							className: newRepositoryName,
							schemaName,
						})
						const formattedContent = await formatSnippet(content)
						Bun.write(newRepositoryPath, formattedContent)
						logger.success(`${newRepositoryName} Repository Created Successfully! 🎉`)
					} else {
						logger.info('Repository Creation Aborted! 🚨')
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
			const content = generateRepositoryTemplate({
				className: newRepositoryName,
				schemaName,
			})
			const formattedContent = await formatSnippet(content)
			Bun.write(newRepositoryPath, formattedContent)
			logger.success(`${newRepositoryName} Repository Created Successfully! 🎉`)
		}
	})
