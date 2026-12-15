import { constantCase } from 'change-case'
import inquirer from 'inquirer'

import program from '../program'

import { logger } from '@/core/logger'

// Command
program
	.command('make:env')
	.description('Create a new environment variable')
	.action(async () => {
		await inquirer
			.prompt([
				{
					type: 'input',
					name: 'key',
					message: 'What is the environment variable key?',
					validate: (input) => {
						if (!input) {
							return 'The environment variable key is required.'
						}
						return true
					},
				},
				{
					type: 'input',
					name: 'value',
					message: 'What is the environment variable value?',
					validate: (input) => {
						if (!input) {
							return 'The environment variable value is required.'
						}
						return true
					},
				},
				{
					type: 'list',
					name: 'type',
					message: 'What is the environment variable value?',
					choices: ['string', 'number', 'boolean'],
				},
			])
			.then(async (answers) => {
				const envFilesPaths = ['.env.example', '.env']

				let newText = null

				const key = constantCase(answers.key)
				const value = answers.value
				const type = answers.type

				switch (type) {
					case 'string': {
						newText = `\n${key}='${value}'`
						break
					}
					case 'number': {
						newText = `\n${key}=${value}`
						break
					}
					case 'boolean': {
						newText = `\n${key}=${value}`
						break
					}
				}

				for (const envFilePath of envFilesPaths) {
					// Read the current content of the file
					let existingContent = ''

					try {
						const fileContent = Bun.file(envFilePath)
						existingContent = await fileContent.text()
					} catch (error: any) {
						logger.error(`Error reading file: ${error}`)
						process.exit(1)
					}

					// Append the new text to the existing content
					const updatedContent = `${existingContent}${newText ?? ''}`

					// Write the updated content back to the file
					try {
						Bun.write(envFilePath, updatedContent)
						logger.success(`Environment Variable Added to ${envFilePath} Successfully! 🎉`)
					} catch (error: any) {
						logger.error(`Error writing to file: ${error} 🚨`)
						process.exit(1)
					}
				}

				const envSchemaFile = Bun.file('src/schemas/envSchema.ts')
				const envSchemaFileContent = await envSchemaFile.text()

				const newProperty =
					type === 'string'
						? `	${key}: ${type}(),\n`
						: (type === 'number'
							? `	${key}: z.preprocess((val) => Number(val), z.number().int().positive()),\n`
							: `	${key}: z.preprocess((val) => val === 'true' || val === 'false', boolean()),\n`)

				const insertionPoint = envSchemaFileContent.lastIndexOf('})')
				if (insertionPoint !== -1) {
					const updatedContent =
						envSchemaFileContent.slice(0, insertionPoint) +
						newProperty +
						envSchemaFileContent.slice(insertionPoint)

					Bun.write(envSchemaFile, updatedContent)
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
	})
