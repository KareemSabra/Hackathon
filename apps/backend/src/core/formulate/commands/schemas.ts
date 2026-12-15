import { camelCase } from 'change-case'
import inquirer from 'inquirer'
import pluralize from 'pluralize'

import { formatSnippet } from '../helpers'
import { runCommand } from '../helpers/runCommand'
import program from '../program'
import { generateSchemaTemplate } from '../templates/generateSchemaTemplate'

import { logger } from '@/core/logger'

// Command
program
	.command('make:schema')
	.description('Create a new schema')
	.argument('<feature>', 'Name of the feature')
	.argument('<name>', 'Name of the schema')
	.option('--uuid', 'Make the primary key uuid')
	.action(async (feature, name, options) => {
		const schemaName = name.split('/').at(-1).replace('Schema', '')
		const capitalizedSchemaName = `${schemaName.charAt(0).toUpperCase()}${schemaName.slice(1)}`
		const schemaPath = name.split('/').slice(0, -1).join('/')
		const newSchemaName = pluralize(capitalizedSchemaName)
		const newSchemaPath = `./src/features/${feature}/schemas/${schemaPath}/${camelCase(newSchemaName)}.ts`

		const isFileExist = await Bun.file(newSchemaPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${newSchemaName} Schema Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generateSchemaTemplate({
							className: newSchemaName,
							schemaName: capitalizedSchemaName,
							isPrimaryKeyUUID: options.uuid,
						})
						const formattedContent = await formatSnippet(content)
						Bun.write(newSchemaPath, formattedContent)

						// Append schema to database config
						const databaseConfigPath = './src/schemas/databaseSchema.ts'
						const databaseConfig = await Bun.file(databaseConfigPath).text()

						// Find the schemas array
						const schemasArrayStart = databaseConfig.indexOf('export const databaseSchema = {')
						if (schemasArrayStart === -1) {
							logger.error('Could not find schemas array in database config')
						} else {
							// Find the end of the array
							const schemasArrayEnd = databaseConfig.indexOf('}', schemasArrayStart)

							// Insert the new schema
							const updatedContent = `${databaseConfig.slice(0, schemasArrayEnd)}\t${camelCase(newSchemaName)},\n\t//${camelCase(newSchemaName)}Relations,\n${databaseConfig.slice(schemasArrayEnd)}`

							await Bun.write(databaseConfigPath, updatedContent)

							// Import the schema at the beginning of the file
							const databaseFileContent = await Bun.file(databaseConfigPath).text()
							const importStatement = `import { ${camelCase(newSchemaName)} } from '@/features/${feature}/schemas/${camelCase(newSchemaName)}'\n`

							// Add import at the beginning of the file
							const updatedDatabaseContent = importStatement + databaseFileContent

							await Bun.write(databaseConfigPath, updatedDatabaseContent)

							// Format the file using prettier
							await runCommand('bunx', ['prettier', '--write', databaseConfigPath])
							await runCommand('bunx', ['eslint', databaseConfigPath, '--fix'])

							logger.success('Schema added to database config successfully!')
						}
						logger.success(`${newSchemaName} Schema Created Successfully! 🎉`)
					} else {
						logger.info('Schema Creation Aborted! 🚨')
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
			const content = generateSchemaTemplate({
				className: newSchemaName,
				schemaName: capitalizedSchemaName,
				isPrimaryKeyUUID: options.uuid,
			})
			const formattedContent = await formatSnippet(content)
			Bun.write(newSchemaPath, formattedContent)

			// Append schema to database config
			const databaseConfigPath = './src/schemas/databaseSchema.ts'
			const databaseConfig = await Bun.file(databaseConfigPath).text()

			// Find the schemas array
			const schemasArrayStart = databaseConfig.indexOf('export const databaseSchema = {')
			if (schemasArrayStart === -1) {
				logger.error('Could not find schemas array in database config')
			} else {
				// Find the end of the array
				const schemasArrayEnd = databaseConfig.indexOf('}', schemasArrayStart)

				// Insert the new schema
				const updatedContent = `${databaseConfig.slice(0, schemasArrayEnd)}\t${camelCase(newSchemaName)},\n\t//${camelCase(newSchemaName)}Relations,\n${databaseConfig.slice(schemasArrayEnd)}`

				await Bun.write(databaseConfigPath, updatedContent)

				// Import the schema at the beginning of the file
				const databaseFileContent = await Bun.file(databaseConfigPath).text()
				const importStatement = `import { ${camelCase(newSchemaName)} } from '@/features/${feature}/schemas/${camelCase(newSchemaName)}'\n`

				// Add import at the beginning of the file
				const updatedDatabaseContent = importStatement + databaseFileContent

				await Bun.write(databaseConfigPath, updatedDatabaseContent)

				// Format the file using prettier
				await runCommand('bunx', ['prettier', '--write', databaseConfigPath])
				await runCommand('bunx', ['eslint', databaseConfigPath, '--fix'])

				logger.success('Schema added to database config successfully!')
			}

			logger.success(`${newSchemaName} Schema Created Successfully! 🎉`)
		}
	})
