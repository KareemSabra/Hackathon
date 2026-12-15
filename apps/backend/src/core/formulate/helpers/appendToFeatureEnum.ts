import { pascalCase, snakeCase } from 'change-case'

import { runCommand } from './runCommand'

import { logger } from '@/core/logger'

export async function appendToFeatureEnum(feature: string) {
	// Append schema to database config
	const featureEnumPath = './src/features/permissions/enums/PermissionGroups.ts'
	const featureEnum = await Bun.file(featureEnumPath).text()

	// Find the schemas array
	const featureEnumStart = featureEnum.indexOf('export enum PermissionGroups {')
	if (featureEnumStart !== -1) {
		// Find the end of the array
		const featureEnumEnd = featureEnum.indexOf('}', featureEnumStart)

		// Insert the new feature
		const updatedContent = `${featureEnum.slice(0, featureEnumEnd)}\t${pascalCase(feature)} = '${snakeCase(feature)}',\n${featureEnum.slice(featureEnumEnd)}`

		// Write the updated content
		await Bun.write(featureEnumPath, updatedContent)

		await runCommand('bunx', ['prettier', '--write', featureEnumPath])
		await runCommand('bunx', ['eslint', featureEnumPath, '--fix'])

		logger.success(`The new feature ${feature} added to Feature enum successfully! 🎉`)
	}
}
