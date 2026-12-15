import { snakeCase } from 'change-case'
import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { appendToFeatureEnum } from '../helpers/appendToFeatureEnum'
import { runCommand } from '../helpers/runCommand'
import program from '../program'

import { i18nConfig } from '@/config/i18nConfig'
import { logger } from '@/core/logger'

// Command
program
	.command('make:feature')
	.description('Create a new feature and its related files')
	.argument('<feature>', 'The name of the feature folder')
	.action(async (feature) => {
		await inquirer
			.prompt([
				{
					type: 'list',
					name: 'scope',
					message: 'What feature files would you like to create?',
					choices: ['all', 'some'],
				},
				{
					type: 'list',
					name: 'primaryKey',
					message: 'What primary key would you like to use?',
					choices: ['uuid', 'integer'],
				},
				{
					type: 'checkbox',
					name: 'files',
					message: 'What files would you like to create?',
					choices: [
						'controller',
						'serializer',
						'validator',
						'repository',
						'schema',
						'seeder',
						'localization',
						'type',
						'permission',
						'router',
					],
					when: (answers) => answers.scope === 'some',
					validate: (input) => {
						if (input.length === 0) {
							return 'You must select at least one file to create.'
						}
						return true
					},
				},
			])
			.then(async (answers) => {
				if (answers.scope === 'all' || answers.files.includes('controller')) {
					await runCommand('bun', ['formulate', 'make:controller', feature, `app/${feature}`])
					await runCommand('bun', ['formulate', 'make:controller', feature, `dashboard/${feature}`])
				}

				if (answers.scope === 'all' || answers.files.includes('serializer')) {
					await runCommand('bun', ['formulate', 'make:serializer', feature, `app/${feature}`])
					await runCommand('bun', ['formulate', 'make:serializer', feature, `dashboard/${feature}`])
				}

				if (answers.scope === 'all' || answers.files.includes('validator')) {
					await runCommand('bun', [
						'formulate',
						'make:validator',
						feature,
						`app/${feature}`,
						answers.primaryKey === 'uuid' ? '--uuid' : '',
					])
					await runCommand('bun', [
						'formulate',
						'make:validator',
						feature,
						`app/${feature}`,
						answers.primaryKey === 'uuid' ? '--uuid' : '',
					])
					await runCommand('bun', [
						'formulate',
						'make:validator',
						feature,
						`app/${feature}`,
						answers.primaryKey === 'uuid' ? '--uuid' : '',
					])
					await runCommand('bun', [
						'formulate',
						'make:validator',
						feature,
						`app/${feature}`,
						answers.primaryKey === 'uuid' ? '--uuid' : '',
					])
				}

				if (answers.scope === 'all' || answers.files.includes('repository')) {
					await runCommand('bun', ['formulate', 'make:repository', feature, feature])
				}

				if (answers.scope === 'all' || answers.files.includes('schema')) {
					await runCommand('bun', [
						'formulate',
						'make:schema',
						feature,
						feature,
						answers.primaryKey === 'uuid' ? '--uuid' : '',
					])
				}

				if (answers.scope === 'all' || answers.files.includes('seeder')) {
					await runCommand('bun', ['formulate', 'make:seeder', feature, feature])
				}

				if (answers.scope === 'all' || answers.files.includes('localization')) {
					await runCommand('bun', ['formulate', 'make:localization', feature])
				}

				if (answers.scope === 'all' || answers.files.includes('type')) {
					await runCommand('bun', ['formulate', 'make:schema-types', feature, feature])
					await runCommand('bun', ['formulate', 'make:type', feature, 'DefaultConfig'])
				}

				if (answers.scope === 'all' || answers.files.includes('permission')) {
					await runCommand('bun', ['formulate', 'make:permission', feature])
				}

				if (answers.scope === 'all' || answers.files.includes('router')) {
					await runCommand('bun', ['formulate', 'make:router', feature, 'app', '--scope', 'app'])
					await runCommand('bun', ['formulate', 'make:router', feature, 'dashboard', '--scope', 'dashboard'])
				}

				await appendToFeatureEnum(feature)
			})
	})

program
	.command('drop:feature')
	.description('Drop a feature and its related files')
	.argument('<feature>', 'The name of the feature folder')
	.action(async (feature) => {
		await runCommand('rm', ['-rf', `./src/features/${feature}`])

		const locales = i18nConfig.supportedLocales ?? []
		const localizationName = snakeCase(pluralize(feature))

		for (const locale of locales) {
			await runCommand('rm', ['-rf', `./src/locales/${locale}/${localizationName}.json`])
		}

		logger.success(`Feature ${feature} dropped successfully! 🎉`)
	})
