import { spawn } from 'child_process'

export function runCommand(command: string, args: string[]) {
	return new Promise<void>((resolve, reject) => {
		const childProcess = spawn(command, args, { stdio: 'inherit' })

		childProcess.on('close', (code) => {
			if (code === 0) {
				resolve()
			} else {
				reject(new Error(`${command} failed with code ${code}`))
				process.exit(1)
			}
		})
	})
}
