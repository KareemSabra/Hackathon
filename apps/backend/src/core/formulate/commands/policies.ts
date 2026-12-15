import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generatePolicyTemplate } from '../templates/generatePolicyTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:policy')
	.description('Create a new policy')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the policy')
	.option('--feature', 'Create a feature policy')
	.action(async (feature, name, options) => {
		const policyName = name.split('/').at(-1).replace('Policy', '')
		const capitalizedPolicyName = `${policyName.charAt(0).toUpperCase()}${policyName.slice(1)}`
		const policyPath = name.split('/').slice(0, -1).join('/')
		const newPolicyName = `${pluralize(capitalizedPolicyName)}Policy`
		const newPolicyPath = `./src/features/${feature}/policies/${policyPath}/${newPolicyName}.ts`

		const isFileExist = await Bun.file(newPolicyPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newPolicyName} Policy Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generatePolicyTemplate({ className: newPolicyName, feature: options.feature })
						const formattedContent = await formatSnippet(content)
						Bun.write(newPolicyPath, formattedContent)
						logger.success(`${newPolicyName} Policy Created Successfully! 🎉`)
					} else {
						logger.info('Policy Creation Aborted! 🚨')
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
			const content = generatePolicyTemplate({ className: newPolicyName, feature: options.feature })
			const formattedContent = await formatSnippet(content)
			Bun.write(newPolicyPath, formattedContent)
			logger.success(`${newPolicyName} Policy Created Successfully! 🎉`)
		}
	})
