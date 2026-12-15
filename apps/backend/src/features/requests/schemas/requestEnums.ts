import { pgEnum } from 'drizzle-orm/pg-core'

import { BusinessImpact } from '../enums/BusinessImpact'
import { RequestModule } from '../enums/RequestModule'
import { RequestStatus } from '../enums/RequestStatus'
import { RequestType } from '../enums/RequestType'

export const requestTypeEnum = pgEnum('request_type', RequestType)
export const requestStatusEnum = pgEnum('request_status', RequestStatus)
export const businessImpactEnum = pgEnum('business_impact', BusinessImpact)
export const requestModuleEnum = pgEnum('request_module', RequestModule)
