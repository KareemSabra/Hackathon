import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { logger } from '../../logger'
import { formatSnippet } from '../helpers'
import program from '../program'
import { generateSeederTemplate } from '../templates/generateSeederTemplate'

program
	.command('make:seeder')
	.description('Create a new seeder')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the seeder')
	.action(async (feature, name) => {
		const seederName = name.split('/').at(-1).replace('Seeder', '')
		const repositoryName = pluralize(seederName)
		const capitalizedSeederName = `${seederName.charAt(0).toUpperCase()}${seederName.slice(1)}`
		const seederPath = name.split('/').slice(0, -1).join('/')
		const newSeederName = `${pluralize(capitalizedSeederName)}Seeder`
		const newSeederPath = `./src/features/${feature}/seeders/${seederPath}/${newSeederName}.ts`

		const isFileExist = await Bun.file(newSeederPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newSeederName} Seeder Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateSeederTemplate({
							className: newSeederName,
							repositoryName,
						})
						const formattedContent = await formatSnippet(content)
						Bun.write(newSeederPath, formattedContent)
						logger.success(`${newSeederName} Seeder Created Successfully! 🎉`)
					} else {
						logger.info('Seeder Creation Aborted! 🚨')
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
			const content = generateSeederTemplate({
				className: newSeederName,
				repositoryName,
			})
			const formattedContent = await formatSnippet(content)
			Bun.write(newSeederPath, formattedContent)
			logger.success(`${newSeederName} Seeder Created Successfully! 🎉`)
		}
	})
