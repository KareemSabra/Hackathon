import { snakeCase } from 'change-case'
import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generateLocalizationTemplate } from '../templates/generateLocalizationTemplate'

import { i18nConfig } from '@/config/i18nConfig'
import { logger } from '@/core/logger'

// Command
program
	.command('make:localization')
	.description('Create a new localization')
	.argument('<name>', 'Name of the localization')
	.action(async (name) => {
		const locales = i18nConfig.supportedLocales ?? []
		for (const locale of locales) {
			const fileName = name.split('/').at(-1).replace('Localization', '')
			const localizationName = snakeCase(pluralize(fileName))
			const localizationPath = name.split('/').slice(0, -1).join('/')
			const newLocalizationPath = `./src/locales/${locale}/${localizationPath}/${localizationName}.json`

			const isFileExist = await Bun.file(newLocalizationPath).exists()

			if (isFileExist) {
				await inquirer
					.prompt([
						{
							type: 'confirm',
							name: 'overwrite',
							message: `${locale}/${localizationName} Localization Already Exists, Would you like to override it ?`,
						},
					])
					.then(async (answers) => {
						if (answers.overwrite) {
							const content = generateLocalizationTemplate()
							const formattedContent = await formatSnippet(content)
							Bun.write(newLocalizationPath, formattedContent)
							logger.success(`${locale}/${localizationName} Localization Created Successfully! 🎉`)
						} else {
							logger.info('Localization Creation Aborted! 🚨')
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
			} else {
				const content = generateLocalizationTemplate()
				const formattedContent = await formatSnippet(content)
				Bun.write(newLocalizationPath, formattedContent)
				logger.success(`${locale}/${localizationName} Localization Created Successfully! 🎉`)
			}
		}
	})
