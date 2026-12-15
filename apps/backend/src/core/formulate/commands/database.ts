import inquirer from 'inquirer'

import { runCommand } from '../helpers/runCommand'
import program from '../program'

import { seedersList } from '@/constants/seedersList'
import { env } from '@/core/env'
import { logger } from '@/core/logger'
import seed from '@/database/seeders/seed'

const databaseName = env.variables.DATABASE_URL.split('/').pop()
const databaseURL = env.variables.DATABASE_URL.split('/')
  .slice(0, -1)
  .join('/')
const databaseMaintenanceURL = `${databaseURL}/postgres`

program
  .command('db:seed')
  .option('--all', 'Run all seeders at once')
  .description(
    'Runs some seed files or all seed files for the current environment.'
  )
  .action(async (options) => {
    if (options.all) {
      await seed(seedersList)
    } else {
      await inquirer
        .prompt([
          {
            type: 'list',
            name: 'seed',
            message: 'Would you like to run all seeders or some seeders?',
            choices: ['all', 'some'],
          },
          {
            type: 'checkbox',
            name: 'seeders',
            message: 'What seeders would you like to run?',
            choices: ['all', new inquirer.Separator(), ...seedersList],
            when: (answers) => answers.seed === 'some',
            validate: (input) => {
              if (input.length === 0) {
                return 'You must select at least one seeder or all seeders to run.'
              }
              return true
            },
          },
        ])
        .then(async (answers) => {
          const finalAnswers =
            answers.seed === 'all' || answers.seeders.includes('all')
              ? [...seedersList]
              : answers.seeders

          // Run the seeders
          await seed(finalAnswers)
            .then(() => {
              logger.success(
                `Seeders [${finalAnswers}] ran successfully! Kindly check your database tables now 🎉`
              )
              process.exit(0)
            })
            .catch((error) => {
              logger.error(
                'Seeder Run Failed! Check the error below and try again 🚨'
              )
              logger.error(error)
              process.exit(1)
            })
        })
    }
  })

// Command
program
  .command('db:generate')
  .description('Generate a new database migration files')
  .action(async () => {
    await runCommand('drizzle-kit', ['generate'])
  })

program
  .command('db:migrate')
  .description('Migrate the new changes to the database')
  .action(async () => {
    await runCommand('drizzle-kit', ['migrate'])
  })

program
  .command('db:migration')
  .description('Generate and migrate the new changes to the database')
  .action(async () => {
    await runCommand('drizzle-kit', ['generate'])
    await runCommand('drizzle-kit', ['migrate'])
  })

program
  .command('db:push')
  .description(
    'Push the new changes to the database without generating new migration files'
  )
  .action(async () => {
    await runCommand('drizzle-kit', ['push'])
  })

// TODO: Not released yet in drizzle
program
  .command('db:rollback')
  .description('Rollback the last migration')
  .action(async () => {
    await runCommand('drizzle-kit', ['drop'])
  })

program
  .command('db:create')
  .description('Create the database if it does not exist')
  .action(async () => {
    await runCommand('psql', [
      databaseMaintenanceURL,
      '-c',
      `CREATE DATABASE ${databaseName};`,
    ])
  })

program
  .command('db:drop')
  .description('Drop the database if it exists')
  .action(async () => {
    await runCommand('psql', [
      databaseMaintenanceURL,
      '-c',
      `DROP DATABASE IF EXISTS ${databaseName} WITH (FORCE);`,
    ])
  })

program
  .command('db:reset')
  .description(
    'Reset the database by dropping and creating it again and running migrations'
  )
  .action(async () => {
    await runCommand('psql', [
      databaseMaintenanceURL,
      '-c',
      `DROP DATABASE IF EXISTS ${databaseName} WITH (FORCE);`,
    ])
    await runCommand('psql', [
      databaseMaintenanceURL,
      '-c',
      `CREATE DATABASE ${databaseName};`,
    ])
    await runCommand('drizzle-kit', ['generate'])
    await runCommand('drizzle-kit', ['migrate'])
    await runCommand('bun', ['formulate', 'db:seed', '--all'])
  })

program
  .command('db:studio')
  .description('Open the database studio')
  .action(async () => {
    await runCommand('drizzle-kit', ['studio'])
  })

program
  .command('db:check')
  .description('Check the database schema')
  .action(async () => {
    await runCommand('drizzle-kit', ['check'])
  })

program
  .command('db:export')
  .description('Export the database schema to the console')
  .action(async () => {
    await runCommand('drizzle-kit', ['export'])
  })
