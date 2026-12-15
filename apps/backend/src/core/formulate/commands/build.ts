import { runCommand } from '../helpers/runCommand'
import program from '../program'

import { logger } from '@/core/logger'

program
  .command('build')
  .description('Build the application')
  .action(async () => {
    await runCommand('bun', ['formulate', 'build:clean'])

    await Bun.build({
      entrypoints: ['./src/server.ts'],
      outdir: './build',
      sourcemap: 'linked',
      minify: { whitespace: true, syntax: true, identifiers: true },
      target: 'bun',
      env: 'inline',
      drop: ['console', 'debugger'],
      throw: true,
    })

    logger.success('The application has been built successfully! 🎉')
  })

program
  .command('build:clean')
  .description('Clean the build directory')
  .action(async () => {
    await runCommand('rm', ['-rf', './build'])

    logger.success('The build directory has been cleaned successfully! 🎉')
  })

program
  .command('build:start')
  .description('Start the application')
  .action(async () => {
    await runCommand('bun', ['run', 'start'])
  })
