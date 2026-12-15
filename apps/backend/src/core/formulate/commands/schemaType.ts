import { pascalCase } from 'change-case'
import { singular } from 'pluralize'

import { formatSnippet } from '../helpers'
import program from '../program'
import { generatePlainSchemaType } from '../templates/generatePlainSchemaType'
import { generateSchemaType } from '../templates/generateSchemaType'

import { logger } from '@/core/logger'

// Command
program
	.command('make:schema-types')
	.description('Create a new schema types')
	.argument('<feature>', 'Name of the feature folder')
	.argument('<name>', 'Name of the schema type')
	.action(async (feature: string, name: string) => {
		const schemaContent = generateSchemaType({ typeName: singular(pascalCase(name)) })
		const formattedSchemaContent = await formatSnippet(schemaContent)
		Bun.write(`./src/features/${feature}/types/${singular(pascalCase(name))}.ts`, formattedSchemaContent)

		const plainContent = generatePlainSchemaType({ typeName: singular(pascalCase(name)) })
		const formattedPlainContent = await formatSnippet(plainContent)
		Bun.write(`./src/features/${feature}/types/Plain${singular(pascalCase(name))}.ts`, formattedPlainContent)

		logger.success(`${name} Types Created Successfully! 🎉`)
	})
