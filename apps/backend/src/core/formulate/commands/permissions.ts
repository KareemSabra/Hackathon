import { camelCase, snakeCase } from 'change-case'
import inquirer from 'inquirer'
import { singular } from 'pluralize'

import { formatSnippet } from '../helpers'
import { runCommand } from '../helpers/runCommand'
import program from '../program'
import { generatePermissionTemplate } from '../templates/generatePermissionTemplate'

import { logger } from '@/core/logger'

async function appendPermissionToPermissionsSeeder(feature: string, permissionName: string) {
	// Read the permissions seeder file
	const permissionsSeederPath = './src/features/permissions/seeders/PermissionsSeeder.ts'
	const permissionsSeeder = await Bun.file(permissionsSeederPath).text()

	// Create the import statement
	const importStatement = `import { ${camelCase(permissionName)}Permissions } from '@/features/${feature}/constants/permissions'\n`

	// Find the last import statement to place the new import after it
	const lastImportIndex = permissionsSeeder.lastIndexOf('import')
	const endOfLastImport = permissionsSeeder.indexOf('\n', lastImportIndex) + 1

	// Find the permissions array
	const permissionsArrayStart = permissionsSeeder.indexOf('const permissionsArray = [')
	const permissionsArrayEnd = permissionsSeeder.indexOf(']', permissionsArrayStart)

	if (permissionsArrayStart === -1 || permissionsArrayEnd === -1) {
		throw new Error('Could not find permissions array in seeder file')
	}

	// Construct the updated content
	const updatedContent = `${
		permissionsSeeder.slice(0, endOfLastImport) +
		importStatement +
		permissionsSeeder.slice(endOfLastImport, permissionsArrayEnd)
	} ...${camelCase(permissionName)}Permissions${permissionsSeeder.slice(permissionsArrayEnd)}`

	// Write the updated content back to the file
	await Bun.write(permissionsSeederPath, updatedContent)

	// Format the file using prettier
	await runCommand('bunx', ['prettier', '--write', permissionsSeederPath])
	await runCommand('bunx', ['eslint', permissionsSeederPath, '--fix'])
}

// Command
program
	.command('make:permission')
	.description('Create a new permission')
	.argument('<feature>', 'Name of the feature folder')
	.action(async (feature: string) => {
		const permissionName = snakeCase(singular(feature))
		const newPermissionPath = `./src/features/${feature}/constants/permissions.ts`

		const isFileExist = await Bun.file(newPermissionPath).exists()

		if (isFileExist) {
			await inquirer
				.prompt([
					{
						type: 'confirm',
						name: 'overwrite',
						message: `${permissionName} Permission Already Exists, Would you like to override it ?`,
					},
				])
				.then(async (answers) => {
					if (answers.overwrite) {
						const content = generatePermissionTemplate({ permissionName, feature })
						const formattedContent = await formatSnippet(content)
						Bun.write(newPermissionPath, formattedContent)

						await appendPermissionToPermissionsSeeder(feature, permissionName)

						logger.success(`${permissionName} Permission Created Successfully! 🎉`)
					} else {
						logger.info('Permission Creation Aborted! 🚨')
						return
					}
				})
				.catch((error: any) => {
					if (error.isTtyError) {
						logger.error('Prompt couldn\'t be rendered in the current environment')
					} else {
						logger.error(error)
					}
				})
			return
		}
		const content = generatePermissionTemplate({ permissionName, feature })
		const formattedContent = await formatSnippet(content)
		Bun.write(newPermissionPath, formattedContent)

		await appendPermissionToPermissionsSeeder(feature, permissionName)

		logger.success(`${permissionName} Permission Created Successfully! 🎉`)
	})
