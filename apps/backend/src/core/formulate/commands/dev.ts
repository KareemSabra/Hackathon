import { runCommand } from '../helpers/runCommand'
import program from '../program'

program
	.command('dev')
	.description('Start the application in development mode')
	.action(async () => {
		await runCommand('bun', ['run', 'dev'])
	})
