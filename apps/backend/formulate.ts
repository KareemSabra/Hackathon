#!/usr/bin/env bun

import program from '@/core/formulate/program'

import '@/core/formulate/commands/controllers'
import '@/core/formulate/commands/seeders'
import '@/core/formulate/commands/services'
import '@/core/formulate/commands/serializers'
import '@/core/formulate/commands/policies'
import '@/core/formulate/commands/middlewares'
import '@/core/formulate/commands/localization'
import '@/core/formulate/commands/schemas'
import '@/core/formulate/commands/validators'
import '@/core/formulate/commands/repositories'
import '@/core/formulate/commands/env'
import '@/core/formulate/commands/enum'
import '@/core/formulate/commands/type'
import '@/core/formulate/commands/schemaType'
import '@/core/formulate/commands/features'
import '@/core/formulate/commands/database'
import '@/core/formulate/commands/build'
import '@/core/formulate/commands/dev'
import '@/core/formulate/commands/permissions'
import '@/core/formulate/commands/router'

program.parse()
