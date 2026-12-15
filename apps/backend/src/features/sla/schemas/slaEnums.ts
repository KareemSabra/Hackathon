import { pgEnum } from 'drizzle-orm/pg-core'

import { SlaClockOutcome } from '../enums/SlaClockOutcome'
import { SlaStage } from '../enums/SlaStage'

export const slaStageEnum = pgEnum('sla_stage', SlaStage)
export const slaClockOutcomeEnum = pgEnum('sla_clock_outcome', SlaClockOutcome)
